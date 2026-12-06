import { eq } from 'drizzle-orm';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { categories } from '@/db/schema';
import { toId } from '@/lib/params';
import { requireOwner } from '@/lib/session';
import { CategoryForm } from './category-form';

export const metadata: Metadata = { title: 'Kategori menu' };

/** /owner/categories/new untuk menambah, /owner/categories/<id> untuk mengubah. */
export default async function CategoryPage({ params }: PageProps<'/owner/categories/[id]'>) {
    await requireOwner();
    const { id } = await params;
    const category = id === 'new' ? null : ((await (await getDb()).select().from(categories).where(eq(categories.id, toId(id))))[0] ?? notFound());

    return (
        <OwnerPage title={category ? 'Ubah kategori' : 'Tambah kategori'} back={{ href: '/owner/categories', label: 'Kategori menu' }} narrow>
            <CategoryForm category={category} />
        </OwnerPage>
    );
}
