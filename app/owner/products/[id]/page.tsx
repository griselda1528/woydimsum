import { asc } from 'drizzle-orm';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { categories } from '@/db/schema';
import { toId } from '@/lib/params';
import { requireOwner } from '@/lib/session';
import { findProduct } from '@/lib/store';
import { ProductForm } from './product-form';

export const metadata: Metadata = { title: 'Produk' };

/** /owner/products/new untuk menambah, /owner/products/<id> untuk mengubah. */
export default async function ProductPage({ params }: PageProps<'/owner/products/[id]'>) {
    await requireOwner();
    const { id } = await params;
    const db = await getDb();
    const product = id === 'new' ? null : ((await findProduct(db, toId(id))) ?? notFound());
    const options = await db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));

    return (
        <OwnerPage title={product ? 'Ubah produk' : 'Tambah produk'} back={{ href: '/owner/products', label: 'Produk' }} narrow>
            <ProductForm product={product} categories={options} />
        </OwnerPage>
    );
}
