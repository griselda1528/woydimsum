'use server';

import { and, eq, ne } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDb } from '@/db';
import { categories, expenseCategories, expenses, files, products, settings, users } from '@/db/schema';
import { hashPassword, verifyPassword } from '@/lib/password';
import { clearLoginAttempts, endOtherSessions, endSession, requireOwner, startSession, takeLoginAttempt } from '@/lib/session';
import { createSale, deleteUpload, FieldError, uniqueSlug } from '@/lib/store';
import { MAX_PHOTO, MAX_RECEIPT, storeUpload } from '@/lib/upload';
import { categorySchema, type Errors, expenseSchema, loginSchema, passwordSchema, productSchema, profileSchema, saleSchema, settingsSchema, toErrors } from '@/lib/validation';

/** `errors` untuk isian form, `problem` untuk pesan gagal, `message` untuk pesan berhasil. */
export type Result = { errors?: Errors; problem?: string; message?: string; redirectTo?: string };

const recordId = z.number().int().positive();

/** Pola semua aksi owner: cek login, validasi, kerjakan, segarkan halaman. */
async function asOwner<S extends z.ZodType>(schema: S, input: unknown, work: (data: z.output<S>, ownerId: number) => Promise<Result>): Promise<Result> {
    const owner = await requireOwner();
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { errors: toErrors(parsed.error) };
    try {
        const result = await work(parsed.data, owner.id);
        revalidatePath('/', 'layout');
        return result;
    } catch (error) {
        if (error instanceof FieldError) return error.field === 'form' ? { problem: error.message } : { errors: { [error.field]: error.message } };
        throw error;
    }
}

// ---------------------------------------------------------------- Masuk dan akun

export async function login(input: unknown): Promise<Result> {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return { errors: toErrors(parsed.error) };
    const { email, password, remember } = parsed.data;

    const attempt = await takeLoginAttempt(email);
    if (!attempt) return { errors: { email: 'Terlalu banyak percobaan. Coba lagi satu menit lagi.' } };

    const [user] = await (await getDb()).select().from(users).where(eq(users.email, email));
    if (!(await verifyPassword(password, user?.passwordHash))) return { errors: { email: 'Email atau password salah.' } };

    await clearLoginAttempts(attempt);
    await startSession(user.id, remember);
    redirect('/owner');
}

export async function logout() {
    await endSession();
    redirect('/login');
}

export const saveProfile = async (input: unknown) =>
    asOwner(profileSchema, input, async (data, ownerId) => {
        const db = await getDb();
        const [taken] = await db.select({ id: users.id }).from(users).where(and(eq(users.email, data.email), ne(users.id, ownerId)));
        if (taken) throw new FieldError('email', 'Email ini sudah dipakai akun lain.');
        await db.update(users).set(data).where(eq(users.id, ownerId));
        return { message: 'Akun tersimpan.' };
    });

export const changePassword = async (input: unknown) =>
    asOwner(passwordSchema, input, async (data, ownerId) => {
        const db = await getDb();
        const [user] = await db.select().from(users).where(eq(users.id, ownerId));
        if (!(await verifyPassword(data.currentPassword, user.passwordHash))) throw new FieldError('currentPassword', 'Password sekarang salah.');
        await db.update(users).set({ passwordHash: await hashPassword(data.password) }).where(eq(users.id, ownerId));
        await endOtherSessions(ownerId);
        return { message: 'Password diganti.' };
    });

// ---------------------------------------------------------------- Penjualan dan pengeluaran

export const saveSale = async (input: unknown) =>
    asOwner(saleSchema, input, async (data) => {
        await createSale(await getDb(), data);
        return { message: 'Penjualan tercatat.', redirectTo: '/owner/sales' };
    });

export const saveExpense = async (form: FormData) =>
    asOwner(expenseSchema, Object.fromEntries(form), async (data) => {
        const db = await getDb();
        const [category] = await db.select().from(expenseCategories).where(eq(expenseCategories.id, data.expenseCategoryId));
        if (!category) throw new FieldError('expenseCategoryId', 'Pilih kategorinya.');
        await db.transaction(async (tx) => {
            const receiptFileId = await storeUpload(tx, form.get('receipt'), 'receipt', { maxBytes: MAX_RECEIPT, allowPdf: true, isPrivate: true });
            await tx.insert(expenses).values({ ...data, receiptFileId });
        });
        return { message: 'Pengeluaran tercatat.', redirectTo: '/owner/expenses' };
    });

export const deleteExpense = async (id: number) =>
    asOwner(recordId, id, async () => {
        await (await getDb()).transaction(async (tx) => {
            const [expense] = await tx.delete(expenses).where(eq(expenses.id, id)).returning();
            if (expense?.receiptFileId) await tx.delete(files).where(eq(files.id, expense.receiptFileId));
        });
        return { message: 'Pengeluaran dihapus.' };
    });

// ---------------------------------------------------------------- Produk dan kategori

export const saveProduct = async (id: number | null, form: FormData) =>
    asOwner(productSchema, Object.fromEntries(form), async (data) => {
        const db = await getDb();
        const [category] = await db.select().from(categories).where(eq(categories.id, data.categoryId));
        if (!category) throw new FieldError('categoryId', 'Pilih kategorinya.');

        await db.transaction(async (tx) => {
            const fileId = await storeUpload(tx, form.get('image'), 'image', { maxBytes: MAX_PHOTO });
            const imageUrl = fileId ? `/files/${fileId}` : undefined;
            if (id === null) {
                await tx.insert(products).values({ ...data, imageUrl, slug: await uniqueSlug(tx, products, data.name, 'produk') });
                return;
            }
            const [current] = await tx.select().from(products).where(eq(products.id, recordId.parse(id)));
            if (!current) throw new FieldError('form', 'Produk ini sudah dihapus.');
            // Slug tidak ikut berubah, supaya link yang sudah dibagikan tetap jalan.
            await tx.update(products).set({ ...data, ...(imageUrl && { imageUrl }) }).where(eq(products.id, id));
            if (imageUrl) await deleteUpload(tx, current.imageUrl);
        });
        return { message: 'Produk tersimpan.', redirectTo: '/owner/products' };
    });

export const setAvailability = async (id: number, available: boolean) =>
    asOwner(z.object({ id: recordId, available: z.boolean() }), { id, available }, async () => {
        const [product] = await (await getDb()).update(products).set({ isAvailable: available }).where(eq(products.id, id)).returning();
        return product ? { message: `${product.name} ${available ? 'tersedia lagi' : 'ditandai habis'}.` } : { problem: 'Produk ini sudah dihapus.' };
    });

export const deleteProduct = async (id: number) =>
    asOwner(recordId, id, async () => {
        await (await getDb()).transaction(async (tx) => {
            const [product] = await tx.delete(products).where(eq(products.id, id)).returning();
            if (product) await deleteUpload(tx, product.imageUrl);
        });
        return { message: 'Produk dihapus.', redirectTo: '/owner/products' };
    });

export const saveCategory = async (id: number | null, input: unknown) =>
    asOwner(categorySchema, input, async (data) => {
        const db = await getDb();
        if (id === null) await db.insert(categories).values({ ...data, slug: await uniqueSlug(db, categories, data.name, 'kategori') });
        else await db.update(categories).set(data).where(eq(categories.id, recordId.parse(id)));
        return { message: 'Kategori tersimpan.', redirectTo: '/owner/categories' };
    });

export const deleteCategory = async (id: number) =>
    asOwner(recordId, id, async () => {
        const db = await getDb();
        const [used] = await db.select({ id: products.id }).from(products).where(eq(products.categoryId, id)).limit(1);
        if (used) return { problem: 'Kategori ini masih punya produk.' };
        await db.delete(categories).where(eq(categories.id, id));
        return { message: 'Kategori dihapus.' };
    });

// ---------------------------------------------------------------- Pengaturan

export const saveSettings = async (input: unknown) =>
    asOwner(settingsSchema, input, async (data) => {
        await (await getDb()).update(settings).set(data).where(eq(settings.id, 1));
        return { message: 'Pengaturan tersimpan.' };
    });
