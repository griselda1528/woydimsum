'use client';

import { useEffect, useState } from 'react';
import { deleteProduct, saveProduct } from '@/app/actions';
import { DeleteButton } from '@/components/owner/delete-button';
import { toFormData, useForm } from '@/components/owner/form';
import { Field, FormFooter, inputClass, Switch } from '@/components/owner/ui';
import { shrinkPhoto } from '@/lib/shrink-photo';
import type { ProductCard } from '@/lib/store';

export function ProductForm({ product, categories }: { product: ProductCard | null; categories: { id: number; name: string }[] }) {
    const { data, set, errors, pending, submit } = useForm(
        {
            name: product?.name ?? '',
            price: product ? String(product.price) : '',
            categoryId: product ? String(product.categoryId) : '',
            description: product?.description ?? '',
            isAvailable: product?.isAvailable ?? true,
            isBestSeller: product?.isBestSeller ?? false,
            image: null as File | null,
        },
        async ({ image, ...values }) => saveProduct(product?.id ?? null, toFormData({ ...values, image: image && (await shrinkPhoto(image, 1000)) })),
    );
    const [preview, setPreview] = useState<string | null>(null);
    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
    const photo = preview ?? product?.imageUrl;

    return (
        <form onSubmit={submit}>
            <div className="space-y-5">
                <div className="flex items-center gap-4">
                    {photo
                        ? <img src={photo} alt={preview ? 'Foto baru' : 'Foto saat ini'} className="h-28 w-28 shrink-0 rounded-2xl bg-brand-tint object-cover" />
                        : <span className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl bg-brand-tint text-center text-sm font-bold text-brand">Belum ada foto</span>}
                    <Field label={product?.imageUrl ? 'Ganti foto' : 'Foto'} optional hint="Paling bagus persegi dan dekat. Dikecilkan otomatis." error={errors.image} className="min-w-0 flex-1">
                        <input
                            type="file"
                            accept="image/*"
                            className="file-input"
                            onChange={(event) => {
                                const file = event.target.files?.[0] ?? null;
                                set('image', file);
                                setPreview(file && URL.createObjectURL(file));
                            }}
                        />
                    </Field>
                </div>
                <Field label="Nama produk" error={errors.name}>
                    <input type="text" required maxLength={150} placeholder="Dimsum Keju Mentai" className={inputClass} value={data.name} onChange={(event) => set('name', event.target.value)} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Harga (Rp)" error={errors.price}>
                        <input type="number" inputMode="numeric" min="0" required placeholder="30000" className={inputClass} value={data.price} onChange={(event) => set('price', event.target.value)} />
                    </Field>
                    <Field label="Kategori" error={errors.categoryId}>
                        <select required className={inputClass} value={data.categoryId} onChange={(event) => set('categoryId', event.target.value)}>
                            <option value="">Pilih kategori</option>
                            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </select>
                    </Field>
                </div>
                <Field label="Deskripsi" optional error={errors.description}>
                    <textarea rows={3} placeholder="Isi, rasa, dan topping" className={inputClass} value={data.description} onChange={(event) => set('description', event.target.value)} />
                </Field>
                <div className="flex flex-col items-start gap-1">
                    <Switch checked={data.isAvailable} onChange={(value) => set('isAvailable', value)} label="Tersedia untuk dipesan">Tersedia untuk dipesan</Switch>
                    <Switch checked={data.isBestSeller} onChange={(value) => set('isBestSeller', value)} label="Tampilkan di Menu andalan">Tampilkan di &quot;Menu andalan&quot;</Switch>
                </div>
                {product && (
                    <DeleteButton action={deleteProduct.bind(null, product.id)} question={`Hapus ${product.name} untuk selamanya? Kalau hanya habis, cukup matikan "Tersedia".`} text="Hapus produk ini" className="text-sm font-bold text-red-700 underline underline-offset-4" />
                )}
            </div>
            <FormFooter cancelHref="/owner/products" pending={pending} label="Simpan produk" />
        </form>
    );
}
