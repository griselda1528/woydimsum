import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { formatDateTime, paymentLabel, rupiah, sourceLabel } from '@/lib/format';
import { toId } from '@/lib/params';
import { requireOwner } from '@/lib/session';
import { findSale } from '@/lib/store';

export const metadata: Metadata = { title: 'Detail penjualan' };

export default async function SalePage({ params }: PageProps<'/owner/sales/[id]'>) {
    await requireOwner();
    const sale = (await findSale(await getDb(), toId((await params).id))) ?? notFound();
    const adjustments = [['Diskon', -sale.discount], ['Biaya tambahan', sale.additionalCost]].filter(([, value]) => value !== 0) as [string, number][];

    return (
        <OwnerPage title="Detail penjualan" back={{ href: '/owner/sales', label: 'Penjualan' }} narrow>
            <p className="font-bold">{formatDateTime(sale.soldAt)}</p>
            <p className="mt-0.5 text-plum-soft">{sourceLabel(sale.source)} · {paymentLabel(sale.paymentMethod)}</p>
            <p className="mt-0.5 break-all text-sm text-plum-soft">{sale.transactionNumber}</p>

            <ul className="mt-5 divide-y divide-line border-y border-line">
                {sale.items.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                        <span>
                            <span className="block font-bold">{item.productName}</span>
                            <span className="text-sm text-plum-soft">{item.quantity} x {rupiah(item.unitPrice)}</span>
                        </span>
                        <span className="whitespace-nowrap font-bold tabular-nums">{rupiah(item.subtotal)}</span>
                    </li>
                ))}
            </ul>

            <dl className="mt-4 space-y-1">
                {adjustments.length > 0 && [['Subtotal', sale.subtotal] as [string, number], ...adjustments].map(([label, value]) => (
                    <div key={label} className="flex justify-between text-plum-soft"><dt>{label}</dt><dd className="tabular-nums">{rupiah(value)}</dd></div>
                ))}
                <div className="flex items-baseline justify-between pt-1"><dt className="font-bold">Total</dt><dd className="text-3xl font-extrabold tabular-nums">{rupiah(sale.total)}</dd></div>
            </dl>

            {sale.notes && (
                <div className="mt-6 rounded-2xl bg-brand-tint p-4">
                    <p className="text-sm font-bold">Catatan</p>
                    <p className="mt-1 whitespace-pre-line">{sale.notes}</p>
                </div>
            )}
        </OwnerPage>
    );
}
