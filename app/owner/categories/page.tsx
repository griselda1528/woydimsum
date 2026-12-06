import { asc } from 'drizzle-orm';
import type { Metadata } from 'next';
import Link from '@/components/link';
import { deleteCategory } from '@/app/actions';
import { DeleteButton } from '@/components/owner/delete-button';
import { ButtonLink, Empty, OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { categories } from '@/db/schema';
import { requireOwner } from '@/lib/session';

export const metadata: Metadata = { title: 'Kategori menu' };

export default async function CategoriesPage() {
    await requireOwner();
    const rows = await (await getDb()).select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));

    return (
        <OwnerPage title="Kategori menu" narrow actions={<ButtonLink href="/owner/categories/new">Tambah kategori</ButtonLink>}>
            {rows.length === 0 ? <Empty title="Belum ada kategori" /> : (
                <ul className="divide-y divide-line border-y border-line">
                    {rows.map((category) => (
                        <li key={category.id} className="flex items-center justify-between gap-3 py-2">
                            <div className="min-w-0">
                                <p className="font-bold">{category.name}</p>
                                {!category.isActive && <p className="text-sm text-plum-soft">Disembunyikan</p>}
                            </div>
                            <div className="flex shrink-0 text-sm">
                                <Link href={`/owner/categories/${category.id}`} aria-label={`Ubah ${category.name}`} className="inline-flex min-h-11 items-center px-3 font-bold text-brand underline underline-offset-4">Ubah</Link>
                                <DeleteButton action={deleteCategory.bind(null, category.id)} question={`Hapus kategori ${category.name}?`} label={`Hapus ${category.name}`} className="-mr-3 px-3 font-semibold text-plum-soft hover:text-red-700" />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </OwnerPage>
    );
}
