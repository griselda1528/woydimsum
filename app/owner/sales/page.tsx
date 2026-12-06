import type { Metadata } from 'next';
import { ReportPanel } from '@/components/owner/period';
import { SaleRow } from '@/components/owner/sale-row';
import { ButtonLink, Empty, OwnerPage, Pagination } from '@/components/owner/ui';
import { getDb } from '@/db';
import { toDateInput } from '@/lib/format';
import { toPage } from '@/lib/params';
import { requireOwner } from '@/lib/session';
import { listSales } from '@/lib/store';

export const metadata: Metadata = { title: 'Penjualan' };

export default async function SalesPage({ searchParams }: PageProps<'/owner/sales'>) {
    await requireOwner();
    const page = toPage((await searchParams).page);
    const { sales, pages } = await listSales(await getDb(), page);

    return (
        <OwnerPage title="Penjualan" actions={<ButtonLink href="/owner/sales/new">Catat penjualan</ButtonLink>}>
            {sales.length === 0 ? (
                <Empty title="Belum ada penjualan">Catat pesanan pertama dari outlet atau WhatsApp.</Empty>
            ) : (
                <>
                    <ReportPanel type="sales" today={toDateInput()} />
                    <ul className="divide-y divide-line border-y border-line">{sales.map((sale) => <SaleRow key={sale.id} sale={sale} />)}</ul>
                </>
            )}
            <Pagination path="/owner/sales" page={page} pages={pages} />
        </OwnerPage>
    );
}
