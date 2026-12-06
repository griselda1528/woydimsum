'use client';

import { saveExpense } from '@/app/actions';
import { toFormData, useForm } from '@/components/owner/form';
import { Choice, Field, FormFooter, inputClass } from '@/components/owner/ui';
import { PAYMENTS } from '@/lib/format';
import { shrinkPhoto } from '@/lib/shrink-photo';

export function ExpenseForm({ categories, today }: { categories: { id: number; name: string }[]; today: string }) {
    const { data, set, errors, pending, submit } = useForm(
        { amount: '', description: '', expenseCategoryId: '', spentAt: today, paymentMethod: 'cash', notes: '', receipt: null as File | null },
        async ({ receipt, ...values }) => saveExpense(toFormData({ ...values, receipt: receipt && (await shrinkPhoto(receipt, 1600)) })),
    );

    return (
        <form onSubmit={submit}>
            <div className="space-y-5">
                <Field label="Jumlah (Rp)" error={errors.amount}>
                    <input type="number" inputMode="numeric" min="1" required placeholder="0" className={`${inputClass} !text-2xl font-extrabold tabular-nums`} value={data.amount} onChange={(event) => set('amount', event.target.value)} />
                </Field>
                <Field label="Untuk apa" error={errors.description}>
                    <input type="text" required maxLength={200} placeholder="Keju slice dan bahan mentai" className={inputClass} value={data.description} onChange={(event) => set('description', event.target.value)} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Kategori" error={errors.expenseCategoryId}>
                        <select required className={inputClass} value={data.expenseCategoryId} onChange={(event) => set('expenseCategoryId', event.target.value)}>
                            <option value="">Pilih kategori</option>
                            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </select>
                    </Field>
                    <Field label="Tanggal" error={errors.spentAt} className="min-w-0">
                        <input type="date" required className={inputClass} value={data.spentAt} onChange={(event) => set('spentAt', event.target.value)} />
                    </Field>
                </div>
                <Choice legend="Dibayar dengan" name="paymentMethod" options={PAYMENTS} value={data.paymentMethod} onChange={(value) => set('paymentMethod', value)} error={errors.paymentMethod} />
                <Field label="Foto nota" optional hint="Foto dikecilkan otomatis. PDF maksimal 3,5 MB." error={errors.receipt}>
                    <input type="file" accept="image/*,application/pdf" className="file-input" onChange={(event) => set('receipt', event.target.files?.[0] ?? null)} />
                </Field>
                <Field label="Catatan" optional error={errors.notes}>
                    <textarea rows={2} className={inputClass} value={data.notes} onChange={(event) => set('notes', event.target.value)} />
                </Field>
            </div>
            <FormFooter cancelHref="/owner/expenses" pending={pending} label="Simpan pengeluaran" />
        </form>
    );
}
