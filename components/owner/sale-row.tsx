import Link from '@/components/link';
import { formatDateTime, paymentLabel, rupiah, sourceLabel } from '@/lib/format';
import type { SaleWithItems } from '@/lib/store';

/** Satu transaksi: isi pesanan lebih mudah dikenali daripada nomor transaksinya. */
export const SaleRow = ({ sale }: { sale: SaleWithItems }) => (
    <li>
        <Link href={`/owner/sales/${sale.id}`} className="flex items-start justify-between gap-4 py-4 hover:text-brand">
            <span className="min-w-0">
                <span className="line-clamp-2 font-bold">{sale.items.map((item) => `${item.productName} x${item.quantity}`).join(', ')}</span>
                <span className="mt-0.5 block text-sm text-plum-soft">{formatDateTime(sale.soldAt)} · {sourceLabel(sale.source)} · {paymentLabel(sale.paymentMethod)}</span>
            </span>
            <span className="whitespace-nowrap font-extrabold tabular-nums">{rupiah(sale.total)}</span>
        </Link>
    </li>
);
