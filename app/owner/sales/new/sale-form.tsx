'use client';

import { useState } from 'react';
import { saveSale } from '@/app/actions';
import { useForm } from '@/components/owner/form';
import { Choice, Empty, Field, FormFooter, inputClass } from '@/components/owner/ui';
import { PAYMENTS, rupiah, SOURCES } from '@/lib/format';
import type { ProductCard } from '@/lib/store';

const MAX = 1000;

export function SaleForm({ products, now }: { products: ProductCard[]; now: string }) {
    const { data, set, errors, pending, submit } = useForm(
        { soldAt: now, source: 'offline', paymentMethod: 'cash', discount: '', additionalCost: '', notes: '', items: [] as { productId: number; quantity: number }[] },
        saveSale,
    );
    const [detailsOpen, setDetailsOpen] = useState(false);
    const detailsError = Boolean(errors.soldAt || errors.discount || errors.additionalCost || errors.notes);

    const setQuantity = (productId: number, value: number) => {
        const quantity = Math.min(MAX, Math.max(0, Math.floor(value) || 0));
        const others = data.items.filter((item) => item.productId !== productId);
        if (quantity === 0) set('items', others);
        else if (others.length === data.items.length) set('items', [...others, { productId, quantity }]);
        else set('items', data.items.map((item) => (item.productId === productId ? { productId, quantity } : item)));
    };

    const count = data.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = data.items.reduce((sum, item) => sum + (products.find((product) => product.id === item.productId)?.price ?? 0) * item.quantity, 0);
    const discountTooLarge = count > 0 && Number(data.discount) > subtotal;
    const total = Math.max(0, subtotal - Number(data.discount) + Number(data.additionalCost));

    if (products.length === 0) return <Empty title="Tidak ada produk yang tersedia">Aktifkan dulu produknya di halaman Produk.</Empty>;

    return (
        <form onSubmit={submit}>
            <ul className="divide-y divide-line border-y border-line">
                {products.map((product) => {
                    const index = data.items.findIndex((item) => item.productId === product.id);
                    const quantity = data.items[index]?.quantity ?? 0;
                    // Error server memakai urutan item yang dikirim.
                    const error = index >= 0 && (errors[`items.${index}.productId`] || errors[`items.${index}.quantity`]);
                    return (
                        <li key={product.id} className="py-3">
                            <div className="flex items-center gap-3">
                                {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl bg-brand-tint object-cover" /> : <span className="h-12 w-12 shrink-0 rounded-xl bg-brand-tint" />}
                                <span className="min-w-0 flex-1">
                                    <span className="block font-bold leading-snug">{product.name}</span>
                                    <span className="text-sm tabular-nums text-plum-soft">{rupiah(product.price)}</span>
                                </span>
                                <span className={`flex shrink-0 items-center rounded-full ${quantity ? 'bg-brand-tint' : ''}`}>
                                    {quantity > 0 && (
                                        <>
                                            <button type="button" onClick={() => setQuantity(product.id, quantity - 1)} aria-label={`Kurangi ${product.name}`} className="grid h-11 w-11 place-items-center rounded-full text-xl font-bold text-brand">−</button>
                                            <input
                                                type="number"
                                                inputMode="numeric"
                                                min="0"
                                                max={MAX}
                                                value={quantity}
                                                onFocus={(event) => event.target.select()}
                                                onChange={(event) => event.target.value !== '' && setQuantity(product.id, Number(event.target.value))}
                                                aria-label={`Jumlah ${product.name}`}
                                                className="no-spin h-11 w-11 rounded-lg border-0 bg-transparent p-0 text-center text-base font-extrabold tabular-nums focus:ring-2 focus:ring-inset focus:ring-plum"
                                            />
                                        </>
                                    )}
                                    <button type="button" onClick={() => setQuantity(product.id, quantity + 1)} aria-label={`Tambah ${product.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-brand text-xl font-bold text-white hover:bg-brand-deep">+</button>
                                </span>
                            </div>
                            {error && <p className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
                        </li>
                    );
                })}
            </ul>

            <div className="mt-6 space-y-5">
                <Choice legend="Pesanan dari" name="source" options={SOURCES} value={data.source} onChange={(value) => set('source', value)} error={errors.source} />
                <Choice legend="Dibayar dengan" name="paymentMethod" options={PAYMENTS} value={data.paymentMethod} onChange={(value) => set('paymentMethod', value)} error={errors.paymentMethod} />

                <details open={detailsOpen || detailsError} onToggle={(event) => setDetailsOpen(event.currentTarget.open)}>
                    <summary className="flex min-h-11 w-fit items-center text-sm font-bold text-brand underline underline-offset-4">Waktu, diskon, dan catatan</summary>
                    <div className="mt-3 grid gap-5 sm:grid-cols-2">
                        <Field label="Waktu transaksi" error={errors.soldAt} className="min-w-0 sm:col-span-2">
                            <input type="datetime-local" required className={inputClass} value={data.soldAt} onChange={(event) => set('soldAt', event.target.value)} />
                        </Field>
                        <Field label="Diskon (Rp)" optional error={errors.discount || (discountTooLarge ? 'Diskon lebih besar dari total pesanan.' : undefined)}>
                            <input type="number" inputMode="numeric" min="0" className={inputClass} value={data.discount} onChange={(event) => set('discount', event.target.value)} />
                        </Field>
                        <Field label="Biaya tambahan (Rp)" optional error={errors.additionalCost}>
                            <input type="number" inputMode="numeric" min="0" className={inputClass} value={data.additionalCost} onChange={(event) => set('additionalCost', event.target.value)} />
                        </Field>
                        <Field label="Catatan" optional error={errors.notes} className="sm:col-span-2">
                            <textarea rows={2} placeholder="Nama pembeli, saus dipisah" className={inputClass} value={data.notes} onChange={(event) => set('notes', event.target.value)} />
                        </Field>
                    </div>
                </details>
            </div>

            <FormFooter pending={pending} disabled={count === 0 || discountTooLarge} label="Simpan penjualan">
                <p className="mb-2 flex items-baseline justify-between" aria-live="polite">
                    <span className="font-semibold">{count ? `${count} item` : 'Belum ada item'}</span>
                    <span className="text-2xl font-extrabold tabular-nums">{rupiah(total)}</span>
                </p>
            </FormFooter>
        </form>
    );
}
