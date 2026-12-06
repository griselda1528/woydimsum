import { describe, expect, it } from 'vitest';
import { parseCart, reconcileCart } from '../lib/cart';
import { formatDateTime, formatPeriod, fromDateTimeInput, isValidDate, rupiah, shiftDate, toDateInput, toDateTimeInput } from '../lib/format';
import { categorySchema, expenseSchema, passwordSchema, productSchema, saleSchema, settingsSchema, toErrors } from '../lib/validation';
import { toBusiness, toWaNumber, waLink } from '../lib/whatsapp';

describe('tanggal dan uang', () => {
    it('selalu memakai jam WIB', () => {
        const date = new Date('2026-12-02T17:12:00Z');
        expect(toDateInput(date)).toBe('2026-12-03');
        expect(toDateTimeInput(date)).toBe('2026-12-03T00:12');
        expect(formatDateTime(date)).toBe('3 Des 2026, 00.12');
        expect(fromDateTimeInput('2026-12-03T00:12')).toEqual(date);
    });

    it('menggeser tanggal melewati bulan dan tahun', () => {
        expect(shiftDate('2026-03-01', { days: -1 })).toBe('2026-02-28');
        expect(shiftDate('2026-01-31', { months: -1, firstOfMonth: true })).toBe('2025-12-01');
        expect(shiftDate('2026-03-31', { firstOfMonth: true, days: -1 })).toBe('2026-02-28');
    });

    it('menolak tanggal yang tidak ada', () => {
        expect(isValidDate('2026-02-29')).toBe(false);
        expect(isValidDate('2028-02-29')).toBe(true);
        expect(isValidDate(['2026-01-01'])).toBe(false);
    });

    it('menulis rupiah dan periode', () => {
        expect([0, 999, 25000, 1234567, -3000].map(rupiah)).toEqual(['Rp 0', 'Rp 999', 'Rp 25.000', 'Rp 1.234.567', '-Rp 3.000']);
        expect(formatPeriod('2026-11-01', '2026-11-01')).toBe('1 Nov 2026');
        expect(formatPeriod('2026-11-01', '2026-12-03', true)).toBe('1 November 2026 sampai 3 Desember 2026');
    });
});

describe('WhatsApp', () => {
    it.each([['0858-5510-3259'], ['+62 858 5510 3259'], ['85855103259'], ['6285855103259']])('menyamakan format %s', (raw) => {
        expect(toWaNumber(raw)).toBe('6285855103259');
    });

    it('tidak membuat link kalau nomornya salah', () => {
        expect(toWaNumber('123')).toBeNull();
        expect(waLink(null, 'halo')).toBeNull();
        const business = toBusiness({ businessName: 'Toko', whatsappNumber: '', whatsappMessage: null, address: ' ', serviceArea: null, operatingHours: null, fulfillmentInfo: null });
        expect(business).toMatchObject({ inquiryUrl: null, mapsUrl: null, orderGreeting: 'Halo Toko, saya mau pesan:' });
    });

    it('menulis pesan dengan aman di alamat', () => {
        expect(new URL(waLink('6285855103259', 'Saus & sambal #1\nya')!).searchParams.get('text')).toBe('Saus & sambal #1\nya');
    });
});

describe('keranjang', () => {
    const item = { id: 1, name: 'Keju', slug: 'keju', price: 30000, imageUrl: null, quantity: 2 };

    it('tahan terhadap isi localStorage yang rusak', () => {
        expect(parseCart('{rusak')).toEqual([]);
        expect(parseCart('{"a":1}')).toEqual([]);
        expect(parseCart(null)).toEqual([]);
        expect(parseCart(JSON.stringify([{ ...item, quantity: 500 }, { id: 'x' }, null]))).toEqual([{ ...item, quantity: 99 }]);
    });

    it('memperbarui harga dan membuang yang habis', () => {
        const { next, changes } = reconcileCart([item, { ...item, id: 2, name: 'Mix' }], [{ ...item, price: 32000 }]);
        expect(next).toEqual([{ ...item, price: 32000 }]);
        expect(changes).toEqual([{ type: 'price', name: 'Keju', from: 30000, to: 32000 }, { type: 'removed', name: 'Mix' }]);
    });
});

describe('validasi', () => {
    const errors = (schema: typeof productSchema | typeof saleSchema | typeof expenseSchema | typeof settingsSchema | typeof categorySchema | typeof passwordSchema, input: unknown) => {
        const result = schema.safeParse(input);
        return result.success ? {} : toErrors(result.error);
    };

    it('memberi pesan berbahasa Indonesia per isian', () => {
        expect(errors(productSchema, { name: ' ', price: '', categoryId: '', isAvailable: 'true', isBestSeller: 'false' })).toEqual({
            name: 'Isi nama produknya.', price: 'Isi harganya dulu.', categoryId: 'Pilih kategorinya.',
        });
        expect(errors(expenseSchema, { expenseCategoryId: '1', spentAt: '2026-02-30', description: 'Gas', amount: '0', paymentMethod: 'cash' })).toEqual({
            spentAt: 'Tanggalnya tidak benar.', amount: 'Jumlahnya harus lebih dari 0.',
        });
        expect(errors(settingsSchema, { businessName: 'Toko', whatsappNumber: '123' })).toEqual({ whatsappNumber: 'Nomor WhatsApp belum benar. Contoh: 0858 1234 5678.' });
        expect(errors(passwordSchema, { currentPassword: 'a', password: 'panjang-sekali', passwordConfirmation: 'beda' })).toEqual({ passwordConfirmation: 'Password barunya tidak sama.' });
    });

    it('menolak penjualan kosong, dobel, atau jumlah aneh', () => {
        const base = { soldAt: '2026-12-01T10:00', source: 'offline', paymentMethod: 'cash' };
        expect(errors(saleSchema, { ...base, items: [] })).toEqual({ items: 'Pilih minimal satu produk.' });
        expect(errors(saleSchema, { ...base, items: [{ productId: 1, quantity: 1 }, { productId: 1, quantity: 2 }] })).toEqual({ items: 'Ada produk yang tercatat dua kali.' });
        expect(Object.keys(errors(saleSchema, { ...base, items: [{ productId: 1, quantity: 0 }], discount: -1 }))).toEqual(['discount', 'items.0.quantity']);
    });

    it('mengubah isian form menjadi tipe yang benar', () => {
        expect(productSchema.parse({ name: ' Keju ', price: '30000', categoryId: '2', description: '', isAvailable: 'false', isBestSeller: 'true' })).toEqual({
            name: 'Keju', price: 30000, categoryId: 2, description: null, isAvailable: false, isBestSeller: true,
        });
        expect(categorySchema.parse({ name: 'Kukus', sortOrder: '', isActive: true }).sortOrder).toBe(0);
    });
});
