import { z } from 'zod';
import { isValidDate, PAYMENTS, SOURCES } from './format';
import { toWaNumber } from './whatsapp';

export type Errors = Record<string, string>;

const MAX_RUPIAH = 1_000_000_000;
const text = (max: number, required: string) => z.string().trim().min(1, required).max(max, `Maksimal ${max} huruf.`);
const optionalText = (max: number) => z.string().trim().max(max, `Maksimal ${max} huruf.`).nullish().transform((value) => value || null);
const money = (required = 'Isi jumlahnya dulu.') =>
    z.preprocess((value) => (value === '' || value == null ? undefined : Number(value)),
        z.number({ error: required }).int('Isi angka bulat tanpa koma.').min(0, 'Tidak boleh kurang dari 0.').max(MAX_RUPIAH, 'Angkanya terlalu besar.'));
const optionalMoney = z.preprocess((value) => (value === '' || value == null ? 0 : value), money());
const id = (required: string) => z.preprocess((value) => Number(value) || 0, z.number().int().positive(required));
const flag = z.preprocess((value) => value === true || value === 'true', z.boolean());
const payment = z.enum(Object.keys(PAYMENTS) as [keyof typeof PAYMENTS], 'Pilih cara bayarnya.');
const password = z.string().min(8, 'Minimal 8 karakter.').max(200, 'Maksimal 200 karakter.');

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().min(1, 'Isi emailnya dulu.').max(255),
    password: z.string().min(1, 'Isi passwordnya dulu.').max(200),
    remember: flag,
});

export const saleSchema = z.object({
    soldAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, 'Isi waktunya dulu.').refine((value) => isValidDate(value.slice(0, 10)), 'Tanggalnya tidak benar.'),
    source: z.enum(Object.keys(SOURCES) as [keyof typeof SOURCES], 'Pilih asal pesanannya.'),
    paymentMethod: payment,
    discount: optionalMoney,
    additionalCost: optionalMoney,
    notes: optionalText(1000),
    items: z.array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(1000) })).min(1, 'Pilih minimal satu produk.').max(200)
        .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, 'Ada produk yang tercatat dua kali.'),
});

export const expenseSchema = z.object({
    expenseCategoryId: id('Pilih kategorinya.'),
    spentAt: z.string().refine(isValidDate, 'Tanggalnya tidak benar.'),
    description: text(200, 'Isi untuk apa pengeluarannya.'),
    amount: money().refine((value) => value > 0, 'Jumlahnya harus lebih dari 0.'),
    paymentMethod: payment,
    notes: optionalText(1000),
});

export const productSchema = z.object({
    categoryId: id('Pilih kategorinya.'),
    name: text(150, 'Isi nama produknya.'),
    description: optionalText(2000),
    price: money('Isi harganya dulu.'),
    isAvailable: flag,
    isBestSeller: flag,
});

export const categorySchema = z.object({
    name: text(100, 'Isi nama kategorinya.'),
    description: optionalText(1000),
    sortOrder: z.preprocess((value) => (value === '' || value == null ? 0 : Number(value)), z.number('Isi dengan angka.').int('Isi angka bulat.').min(0, 'Tidak boleh kurang dari 0.').max(9999, 'Maksimal 9999.')),
    isActive: flag,
});

export const settingsSchema = z.object({
    businessName: text(150, 'Isi nama tokonya.'),
    whatsappNumber: z.string().transform((value, context) => {
        const number = toWaNumber(value);
        if (!number) context.addIssue({ code: 'custom', message: 'Nomor WhatsApp belum benar. Contoh: 0858 1234 5678.' });
        return number ?? '';
    }),
    whatsappMessage: optionalText(500),
    address: optionalText(1000),
    serviceArea: optionalText(500),
    operatingHours: optionalText(500),
    fulfillmentInfo: optionalText(1000),
});

export const profileSchema = z.object({
    name: text(100, 'Isi namanya dulu.'),
    email: z.string().trim().toLowerCase().max(255).pipe(z.email('Alamat email belum benar.')),
});

export const passwordSchema = z.object({
    currentPassword: z.string().min(1, 'Isi password yang sekarang.').max(200),
    password,
    passwordConfirmation: z.string(),
}).refine((value) => value.password === value.passwordConfirmation, { path: ['passwordConfirmation'], message: 'Password barunya tidak sama.' });

export const ownerSchema = z.object({ email: profileSchema.shape.email, password });

/** Satu pesan per isian, dengan kunci seperti "name" atau "items.0.quantity". */
export function toErrors(error: z.ZodError): Errors {
    const errors: Errors = {};
    for (const issue of error.issues) errors[issue.path.join('.') || 'form'] ??= issue.message;
    return errors;
}
