import type { Metadata } from 'next';
import { OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { toDateTimeInput } from '@/lib/format';
import { requireOwner } from '@/lib/session';
import { listMenu } from '@/lib/store';
import { SaleForm } from './sale-form';

export const metadata: Metadata = { title: 'Catat penjualan' };

export default async function NewSalePage() {
    await requireOwner();

    return (
        <OwnerPage title="Catat penjualan" back={{ href: '/owner/sales', label: 'Penjualan' }} narrow>
            <SaleForm products={await listMenu(await getDb())} now={toDateTimeInput()} />
        </OwnerPage>
    );
}
