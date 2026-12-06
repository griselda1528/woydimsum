'use client';

import { saveCategory } from '@/app/actions';
import { useForm } from '@/components/owner/form';
import { Field, FormFooter, inputClass, Switch } from '@/components/owner/ui';

type Category = { id: number; name: string; description: string | null; sortOrder: number; isActive: boolean };

export function CategoryForm({ category }: { category: Category | null }) {
    const { data, set, errors, pending, submit } = useForm(
        { name: category?.name ?? '', description: category?.description ?? '', sortOrder: String(category?.sortOrder ?? 0), isActive: category?.isActive ?? true },
        (values) => saveCategory(category?.id ?? null, values),
    );

    return (
        <form onSubmit={submit}>
            <div className="space-y-5">
                <Field label="Nama kategori" error={errors.name}>
                    <input type="text" required maxLength={100} placeholder="Dimsum Mentai" className={inputClass} value={data.name} onChange={(event) => set('name', event.target.value)} />
                </Field>
                <Field label="Deskripsi" optional error={errors.description}>
                    <textarea rows={2} className={inputClass} value={data.description} onChange={(event) => set('description', event.target.value)} />
                </Field>
                <Field label="Urutan tampil" hint="Angka kecil tampil lebih dulu di menu." error={errors.sortOrder}>
                    <input type="number" inputMode="numeric" min="0" className={inputClass} value={data.sortOrder} onChange={(event) => set('sortOrder', event.target.value)} />
                </Field>
                <Switch checked={data.isActive} onChange={(value) => set('isActive', value)} label="Tampilkan di pilihan kategori">Tampilkan di pilihan kategori</Switch>
            </div>
            <FormFooter cancelHref="/owner/categories" pending={pending} label="Simpan kategori" />
        </form>
    );
}
