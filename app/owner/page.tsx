import type { Metadata } from 'next';
import Link from '@/components/link';
import { ReportLinks } from '@/components/owner/period';
import { SaleRow } from '@/components/owner/sale-row';
import { ButtonLink, Empty, OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { formatPeriod, isValidDate, rupiah, shiftDate, toDateInput } from '@/lib/format';
import { requireOwner } from '@/lib/session';
import { getSummary } from '@/lib/store';
import { SummaryPeriod } from './summary-period';

export const metadata: Metadata = { title: 'Ringkasan' };

export default async function SummaryPage({ searchParams }: PageProps<'/owner'>) {
    await requireOwner();
    const query = await searchParams;
    const today = toDateInput();
    const valid = isValidDate(query.from) && isValidDate(query.to) && query.from <= query.to;
    const from = valid ? (query.from as string) : shiftDate(today, { firstOfMonth: true });
    const to = valid ? (query.to as string) : today;
    const summary = await getSummary(await getDb(), from, to);

    return (
        <OwnerPage title="Ringkasan" actions={<><ButtonLink href="/owner/sales/new">Catat penjualan</ButtonLink><ButtonLink href="/owner/expenses/new" secondary>Catat pengeluaran</ButtonLink></>}>
            <SummaryPeriod from={from} to={to} today={today} />

            <section aria-label="Ringkasan keuangan" className="mt-5 rounded-3xl bg-plum p-5 text-white sm:p-8">
                <p className="text-sm text-white/80">{formatPeriod(from, to)}</p>
                <dl className="mt-3 grid gap-5 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end">
                    <div>
                        <dt className="font-bold">Omzet</dt>
                        <dd className="text-4xl font-extrabold tabular-nums text-mustard sm:text-5xl">{rupiah(summary.revenue)}</dd>
                        <dd className="mt-1 text-sm text-white/80">dari {summary.salesCount} transaksi</dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-white/20 pt-3 sm:block sm:border-0 sm:pt-0">
                        <dt className="text-white/80">Pengeluaran</dt>
                        <dd className="text-xl font-extrabold tabular-nums">{rupiah(summary.spending)}</dd>
                    </div>
                    <div className="flex items-baseline justify-between sm:block">
                        <dt className="text-white/80">{summary.profit < 0 ? 'Perkiraan rugi' : 'Perkiraan laba'}</dt>
                        <dd className="text-xl font-extrabold tabular-nums">{rupiah(Math.abs(summary.profit))}</dd>
                    </div>
                </dl>
            </section>

            <div className="mt-3 sm:flex sm:justify-end"><ReportLinks type="all" from={from} to={to} /></div>

            <section className="mt-8">
                <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-xl font-extrabold">Transaksi terakhir</h2>
                    <Link href="/owner/sales" className="inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4">Lihat semua</Link>
                </div>
                {summary.recentSales.length === 0
                    ? <Empty title="Belum ada transaksi di periode ini">Pesanan dari WhatsApp perlu dicatat dulu supaya masuk ke omzet.</Empty>
                    : <ul className="divide-y divide-line">{summary.recentSales.map((sale) => <SaleRow key={sale.id} sale={sale} />)}</ul>}
            </section>
        </OwnerPage>
    );
}
