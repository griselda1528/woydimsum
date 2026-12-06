import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../db';
import { connectLocal } from '../db/local';
import { categories, expenseCategories, expenses, files, products, saleItems, sales, settings, users } from '../db/schema';
import { seed } from '../db/seed';
import { hashPassword, verifyPassword } from '../lib/password';
import { reportToPdf } from '../lib/report-pdf';
import { reportToXlsx } from '../lib/report-xlsx';
import { countReportRows, createSale, findCartProducts, findMenuProduct, getReport, getSummary, listHome, listMenu, uniqueSlug } from '../lib/store';
import { storeUpload } from '../lib/upload';
import { saleSchema } from '../lib/validation';

let db: Db;
beforeEach(async () => {
    db = await connectLocal();
}, 60_000);

const product = async (slug: string) => (await db.select().from(products).where(eq(products.slug, slug)))[0];
const sale = (input: object) => createSale(db, saleSchema.parse({ soldAt: '2026-11-30T22:15', source: 'whatsapp', paymentMethod: 'cash', ...input }));
const expense = async (spentAt: string, amount: number) => {
    const [category] = await db.select().from(expenseCategories).limit(1);
    await db.insert(expenses).values({ expenseCategoryId: category.id, spentAt, amount, description: 'Keju slice', paymentMethod: 'cash' });
};

describe('katalog', () => {
    it('menyembunyikan produk habis di semua halaman pelanggan', async () => {
        const goreng = await product('dimsum-goreng-keju');
        await db.update(products).set({ isAvailable: false }).where(eq(products.id, goreng.id));

        expect((await listMenu(db)).map((item) => item.slug)).not.toContain('dimsum-goreng-keju');
        expect((await listHome(db)).startingPrice).toBe(25000);
        expect(await findMenuProduct(db, 'dimsum-goreng-keju')).toBeUndefined();
        expect(await findCartProducts(db, [goreng.id])).toEqual([]);
    });

    it('memberi slug unik untuk nama yang sama', async () => {
        expect(await uniqueSlug(db, products, 'Dimsum Keju Mentai', 'produk')).toBe('dimsum-keju-mentai-2');
        expect(await uniqueSlug(db, products, '点心', 'produk')).toBe('produk');
    });
});

describe('data awal', () => {
    it('tidak menimpa perubahan owner dan tidak memunculkan lagi produk yang dihapus', async () => {
        await db.delete(products).where(eq(products.slug, 'dimsum-party-tray'));
        await db.update(settings).set({ whatsappNumber: '6281234567890' });
        const [before] = await db.select().from(users);
        await seed(db, { email: 'lain@example.com', password: 'password-lain' });

        expect(await product('dimsum-party-tray')).toBeUndefined();
        expect((await db.select().from(settings))[0].whatsappNumber).toBe('6281234567890');
        expect(await db.select().from(users)).toEqual([before]);
        expect(await db.select().from(categories)).toHaveLength(4);
    });
});

describe('penjualan', () => {
    it('memakai harga dari database dan menyimpan salinannya', async () => {
        const keju = await product('dimsum-keju-mentai');
        const saved = await sale({ items: [{ productId: keju.id, quantity: 2, price: 1 }], discount: '5000', additionalCost: '2000' });
        expect(saved).toMatchObject({ subtotal: 60000, discount: 5000, additionalCost: 2000, total: 57000 });
        expect(saved.soldAt.toISOString()).toBe('2026-11-30T15:15:00.000Z');

        await db.delete(products).where(eq(products.id, keju.id));
        expect(await db.select().from(saleItems)).toMatchObject([{ productId: null, productName: 'Dimsum Keju Mentai', unitPrice: 30000 }]);
    });

    it('menolak diskon berlebih dan produk habis tanpa menyimpan apa pun', async () => {
        const keju = await product('dimsum-keju-mentai');
        const items = [{ productId: keju.id, quantity: 1 }];
        await expect(sale({ items, discount: 30001 })).rejects.toMatchObject({ field: 'discount' });
        await db.update(products).set({ isAvailable: false }).where(eq(products.id, keju.id));
        await expect(sale({ items })).rejects.toMatchObject({ field: 'items.0.productId' });
        expect(await db.select().from(sales)).toEqual([]);
    });
});

describe('ringkasan dan laporan', () => {
    beforeEach(async () => {
        const keju = await product('dimsum-keju-mentai');
        const items = [{ productId: keju.id, quantity: 2 }];
        await sale({ items, notes: '=1+1 😀' });
        await sale({ items, soldAt: '2026-12-01T00:05' }); // masih 30 November menurut UTC
        await sale({ items, soldAt: '2026-11-01T00:00' });
        await sale({ items, soldAt: '2026-10-31T23:59' });
        const [cancelled] = await sale({ items, soldAt: '2026-11-10T10:00' }).then((row) => [row]);
        await db.update(sales).set({ status: 'cancelled' }).where(eq(sales.id, cancelled.id));
        await expense('2026-11-30', 20000);
        await expense('2026-12-01', 999);
    });

    it('menghitung tepat di batas hari WIB', async () => {
        expect(await getSummary(db, '2026-11-01', '2026-11-30')).toMatchObject({ revenue: 120000, spending: 20000, profit: 100000, salesCount: 2 });
        expect(await getSummary(db, '2025-01-01', '2025-01-31')).toMatchObject({ revenue: 0, spending: 0, salesCount: 0 });
        expect(await countReportRows(db, 'all', '2026-11-01', '2026-11-30')).toBe(3);
        expect(await countReportRows(db, 'sales', '2026-11-01', '2026-11-30')).toBe(2);
    });

    it('angka laporan sama dengan ringkasan', async () => {
        const report = await getReport(db, 'all', '2026-11-01', '2026-11-30');
        expect(report).toMatchObject({ revenue: 120000, spending: 20000, products: [{ name: 'Dimsum Keju Mentai', quantity: 4, subtotal: 120000 }] });
        expect((await getReport(db, 'sales', '2026-11-01', '2026-11-30')).expenses).toBeNull();
    });

    it.each(['all', 'sales', 'expenses'] as const)('membuat Excel dan PDF (%s), juga saat kosong', async (type) => {
        for (const [from, to] of [['2026-11-01', '2026-11-30'], ['2025-01-01', '2025-01-31']]) {
            const report = await getReport(db, type, from, to);
            expect((await reportToXlsx(report, 'Toko')).subarray(0, 2).toString()).toBe('PK');
            expect((await reportToPdf(report, 'Toko')).subarray(0, 5).toString()).toBe('%PDF-');
        }
    }, 60_000);
});

describe('password', () => {
    it('hanya cocok dengan password yang benar', async () => {
        const stored = await hashPassword('rahasia-123');
        expect(await verifyPassword('rahasia-123', stored)).toBe(true);
        expect(await verifyPassword('rahasia-124', stored)).toBe(false);
        expect(await verifyPassword('rahasia-123', undefined)).toBe(false);
    });
});

describe('unggahan', () => {
    const options = { maxBytes: 100 };
    const file = (bytes: number[], type: string) => new File([new Uint8Array(bytes)], 'foto.jpg', { type });

    it('melihat isi file, bukan nama atau klaim browser', async () => {
        const id = await storeUpload(db, file([0xff, 0xd8, 0xff, 1], 'text/html'), 'image', options);
        expect(await db.select().from(files).where(eq(files.id, id!))).toMatchObject([{ contentType: 'image/jpeg', isPrivate: false }]);
        const html = [...'<script>'].map((letter) => letter.charCodeAt(0));
        await expect(storeUpload(db, file(html, 'image/jpeg'), 'image', options)).rejects.toMatchObject({ field: 'image' });
        const pdf = [...'%PDF-1.7'].map((letter) => letter.charCodeAt(0));
        await expect(storeUpload(db, file(pdf, 'image/jpeg'), 'image', options)).rejects.toMatchObject({ field: 'image' });
        expect(await storeUpload(db, file(pdf, 'application/pdf'), 'receipt', { ...options, allowPdf: true })).toBeTruthy();
    });

    it('menolak file terlalu besar dan mengabaikan isian kosong', async () => {
        await expect(storeUpload(db, file(Array(101).fill(0xff), 'image/jpeg'), 'image', options)).rejects.toMatchObject({ field: 'image' });
        expect(await storeUpload(db, null, 'image', options)).toBeNull();
        expect(await storeUpload(db, new File([], ''), 'image', options)).toBeNull();
    });
});
