import type { Metadata } from 'next';
import { getBusiness } from '@/lib/business';
import { CartView } from './cart-view';

export const metadata: Metadata = { title: 'Keranjang', robots: { index: false } };

export default async function CartPage() {
    return <CartView business={await getBusiness()} />;
}
