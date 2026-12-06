import { and, asc, count, desc, eq, gte, inArray, lt, lte, min, ne, sql, sum } from 'drizzle-orm';
import type { z } from 'zod';
import type { Db } from '../db';
import { categories, expenseCategories, expenses, files, products, saleItems, sales } from '../db/schema';
import { fromDateTimeInput, shiftDate, startOfDay, toDateTimeInput } from './format';
import type { saleSchema } from './validation';

export const PAGE_SIZE = 20;

export class FieldError extends Error {
    constructor(public field: string, message: string) {
        super(message);
    }
}

// ---------------------------------------------------------------- Katalog

const card = {
    id: products.id,
    name: products.name,
    slug: products.slug,
    description: products.description,
    price: products.price,
    imageUrl: products.imageUrl,
    isAvailable: products.isAvailable,
    isBestSeller: products.isBestSeller,
    categoryId: products.categoryId,
    categoryName: categories.name,
    categorySlug: categories.slug,
    categoryOrder: categories.sortOrder,
    categoryActive: categories.isActive,
};

const catalog = (db: Db) => db.select(card).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).$dynamic();

export type ProductCard = Awaited<ReturnType<typeof listMenu>>[number];

export const listMenu = (db: Db) => catalog(db).where(eq(products.isAvailable, true)).orderBy(desc(products.isBestSeller), asc(products.name));

export async function listHome(db: Db) {
    const [best, sharing, [lowest]] = await Promise.all([
        catalog(db).where(and(eq(products.isAvailable, true), eq(products.isBestSeller, true))).orderBy(asc(products.name)).limit(4),
        catalog(db).where(and(eq(products.isAvailable, true), eq(products.isBestSeller, false))).orderBy(asc(products.price)).limit(4),
        db.select({ price: min(products.price) }).from(products).where(eq(products.isAvailable, true)),
    ]);
    return { best, sharing, startingPrice: lowest.price };
}

export async function findMenuProduct(db: Db, slug: string) {
    const [product] = await catalog(db).where(and(eq(products.slug, slug), eq(products.isAvailable, true))).limit(1);
    return product;
}

export const listOthers = (db: Db, product: { id: number; categoryId: number }) =>
    catalog(db)
        .where(and(eq(products.isAvailable, true), ne(products.id, product.id)))
        .orderBy(desc(eq(products.categoryId, product.categoryId)), desc(products.isBestSeller), asc(products.name))
        .limit(4);

/** Harga terbaru untuk isi keranjang; produk yang habis atau dihapus tidak dikembalikan. */
export const findCartProducts = (db: Db, ids: number[]) =>
    ids.length === 0
        ? Promise.resolve([])
        : db.select({ id: products.id, name: products.name, slug: products.slug, price: products.price, imageUrl: products.imageUrl })
            .from(products).where(and(inArray(products.id, ids), eq(products.isAvailable, true)));

export const listAllProducts = (db: Db) => catalog(db).orderBy(asc(categories.sortOrder), asc(categories.name), asc(products.name));

export async function findProduct(db: Db, id: number) {
    const [product] = await catalog(db).where(eq(products.id, id)).limit(1);
    return product;
}

export const slugify = (value: string) => value.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** "dimsum-keju", "dimsum-keju-2", dst. */
export async function uniqueSlug(db: Db, table: typeof products | typeof categories, name: string, fallback: string) {
    const base = slugify(name) || fallback;
    const taken = new Set((await db.select({ slug: table.slug }).from(table)).map((row) => row.slug));
    let slug = base;
    for (let counter = 2; taken.has(slug); counter++) slug = `${base}-${counter}`;
    return slug;
}

/** Hapus file unggahan di balik "/files/<id>"; foto bawaan di /images dibiarkan. */
export async function deleteUpload(db: Db, url: string | null) {
    const id = url?.match(/^\/files\/([0-9a-f-]{36})$/)?.[1];
    if (id) await db.delete(files).where(eq(files.id, id));
}

// ---------------------------------------------------------------- Penjualan

/** Harga selalu diambil dari database, bukan dari browser. */
export async function createSale(db: Db, input: z.output<typeof saleSchema>) {
    return db.transaction(async (tx) => {
        const rows = await tx.select().from(products).where(inArray(products.id, input.items.map((item) => item.productId)));
        const items = input.items.map(({ productId, quantity }, index) => {
            const product = rows.find((row) => row.id === productId);
            if (!product?.isAvailable) throw new FieldError(`items.${index}.productId`, 'Produk ini sedang tidak tersedia.');
            return { productId, productName: product.name, quantity, unitPrice: product.price, subtotal: product.price * quantity };
        });
        const subtotal = items.reduce((total, item) => total + item.subtotal, 0);
        if (input.discount > subtotal) throw new FieldError('discount', 'Diskon lebih besar dari total pesanan.');
        const total = subtotal - input.discount + input.additionalCost;
        if (total > 2_000_000_000) throw new FieldError('form', 'Total transaksinya terlalu besar.');

        const stamp = toDateTimeInput().replace(/[-:]/g, '').replace('T', '-');
        const [sale] = await tx.insert(sales).values({
            transactionNumber: `WD-${stamp}-${crypto.randomUUID().slice(0, 5).toUpperCase()}`,
            soldAt: fromDateTimeInput(input.soldAt),
            source: input.source,
            paymentMethod: input.paymentMethod,
            notes: input.notes,
            subtotal,
            discount: input.discount,
            additionalCost: input.additionalCost,
            total,
        }).returning();
        await tx.insert(saleItems).values(items.map((item) => ({ ...item, saleId: sale.id })));
        return sale;
    });
}

async function withItems(db: Db, rows: (typeof sales.$inferSelect)[]) {
    const items = rows.length ? await db.select().from(saleItems).where(inArray(saleItems.saleId, rows.map((row) => row.id))).orderBy(asc(saleItems.id)) : [];
    const bySale = Map.groupBy(items, (item) => item.saleId);
    return rows.map((row) => ({ ...row, items: bySale.get(row.id) ?? [] }));
}

export type SaleWithItems = Awaited<ReturnType<typeof withItems>>[number];

export async function listSales(db: Db, page: number) {
    const [rows, [{ total }]] = await Promise.all([
        db.select().from(sales).orderBy(desc(sales.soldAt), desc(sales.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
        db.select({ total: count() }).from(sales),
    ]);
    return { sales: await withItems(db, rows), pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function findSale(db: Db, id: number) {
    const [sale] = await withItems(db, await db.select().from(sales).where(eq(sales.id, id)));
    return sale;
}

// ---------------------------------------------------------------- Pengeluaran

const expenseRow = {
    id: expenses.id,
    spentAt: expenses.spentAt,
    description: expenses.description,
    amount: expenses.amount,
    paymentMethod: expenses.paymentMethod,
    receiptFileId: expenses.receiptFileId,
    notes: expenses.notes,
    categoryName: expenseCategories.name,
};

export async function listExpenses(db: Db, page: number) {
    const [rows, [{ total }]] = await Promise.all([
        db.select(expenseRow).from(expenses).innerJoin(expenseCategories, eq(expenseCategories.id, expenses.expenseCategoryId))
            .orderBy(desc(expenses.spentAt), desc(expenses.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
        db.select({ total: count() }).from(expenses),
    ]);
    return { expenses: rows, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

// ---------------------------------------------------------------- Periode (Ringkasan dan laporan memakai syarat yang sama)

const salesIn = (from: string, to: string) =>
    and(eq(sales.status, 'completed'), gte(sales.soldAt, startOfDay(from)), lt(sales.soldAt, startOfDay(shiftDate(to, { days: 1 }))));
const expensesIn = (from: string, to: string) => and(gte(expenses.spentAt, from), lte(expenses.spentAt, to));

export async function getSummary(db: Db, from: string, to: string) {
    const [[sold], [spent], recent] = await Promise.all([
        db.select({ revenue: sum(sales.total).mapWith(Number), count: count() }).from(sales).where(salesIn(from, to)),
        db.select({ total: sum(expenses.amount).mapWith(Number) }).from(expenses).where(expensesIn(from, to)),
        db.select().from(sales).where(salesIn(from, to)).orderBy(desc(sales.soldAt), desc(sales.id)).limit(5),
    ]);
    const revenue = sold.revenue ?? 0;
    const spending = spent.total ?? 0;
    return { revenue, spending, profit: revenue - spending, salesCount: sold.count, recentSales: await withItems(db, recent) };
}

export const REPORT_TYPES = ['all', 'sales', 'expenses'] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

export async function countReportRows(db: Db, type: ReportType, from: string, to: string) {
    const [[a], [b]] = await Promise.all([
        db.select({ total: count() }).from(sales).where(and(salesIn(from, to), type === 'expenses' ? sql`false` : undefined)),
        db.select({ total: count() }).from(expenses).where(and(expensesIn(from, to), type === 'sales' ? sql`false` : undefined)),
    ]);
    return a.total + b.total;
}

export async function getReport(db: Db, type: ReportType, from: string, to: string) {
    const [soldRows, spentRows] = await Promise.all([
        type === 'expenses' ? null : db.select().from(sales).where(salesIn(from, to)).orderBy(asc(sales.soldAt), asc(sales.id)).then((rows) => withItems(db, rows)),
        type === 'sales' ? null : db.select(expenseRow).from(expenses).innerJoin(expenseCategories, eq(expenseCategories.id, expenses.expenseCategoryId))
            .where(expensesIn(from, to)).orderBy(asc(expenses.spentAt), asc(expenses.id)),
    ]);

    const sold = new Map<string, { name: string; quantity: number; subtotal: number }>();
    for (const item of soldRows?.flatMap((sale) => sale.items) ?? []) {
        const entry = sold.get(item.productName) ?? { name: item.productName, quantity: 0, subtotal: 0 };
        entry.quantity += item.quantity;
        entry.subtotal += item.subtotal;
        sold.set(item.productName, entry);
    }

    return {
        type, from, to,
        sales: soldRows,
        expenses: spentRows,
        products: [...sold.values()].sort((a, b) => b.quantity - a.quantity),
        revenue: soldRows?.reduce((total, sale) => total + sale.total, 0) ?? 0,
        spending: spentRows?.reduce((total, expense) => total + expense.amount, 0) ?? 0,
    };
}

export type Report = Awaited<ReturnType<typeof getReport>>;
