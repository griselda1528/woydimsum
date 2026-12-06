import type { Metadata } from 'next';
import { getDb } from '@/db';
import { listMenu } from '@/lib/store';
import { MenuBrowser } from './menu-browser';

export const metadata: Metadata = { title: 'Menu' };

export default async function MenuPage({ searchParams }: PageProps<'/menu'>) {
    const { q, kategori } = await searchParams;
    const products = await listMenu(await getDb());

    return <MenuBrowser products={products} initialSearch={typeof q === 'string' ? q : ''} initialCategory={typeof kategori === 'string' ? kategori : ''} />;
}
