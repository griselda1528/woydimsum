import type { Metadata } from 'next';
import Link from '@/components/link';
import { ButtonLink, Empty, OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { rupiah } from '@/lib/format';
import { requireOwner } from '@/lib/session';
import { listAllProducts } from '@/lib/store';
import { AvailabilitySwitch } from './availability-switch';

export const metadata: Metadata = { title: 'Produk' };

export default async function ProductsPage() {
    await requireOwner();
    const products = await listAllProducts(await getDb());
    const soldOut = products.filter((product) => !product.isAvailable).length;

    return (
        <OwnerPage title="Produk" actions={<ButtonLink href="/owner/products/new">Tambah produk</ButtonLink>}>
            {products.length === 0 ? (
                <Empty title="Belum ada produk">Tambah produk pertama supaya muncul di menu pelanggan.</Empty>
            ) : (
                <>
                    <p className="mb-4 text-plum-soft">{products.length} produk{soldOut > 0 && `, ${soldOut} habis`}. Produk yang habis tidak tampil di menu pelanggan.</p>
                    <ul className="divide-y divide-line border-y border-line">
                        {products.map((product) => {
                            const href = `/owner/products/${product.id}`;
                            return (
                                <li key={product.id} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 py-4 sm:grid-cols-[4.5rem_1fr_auto]">
                                    <Link href={href} tabIndex={-1} aria-hidden="true">
                                        {product.imageUrl
                                            ? <img src={product.imageUrl} alt="" loading="lazy" className={`h-18 w-18 rounded-xl bg-brand-tint object-cover ${product.isAvailable ? '' : 'opacity-50 grayscale'}`} />
                                            : <span className="grid h-18 w-18 place-items-center rounded-xl bg-brand-tint text-center text-xs font-bold text-brand">Belum ada foto</span>}
                                    </Link>
                                    <div className="min-w-0">
                                        <h2 className="font-bold leading-snug"><Link href={href} className="hover:text-brand">{product.name}</Link></h2>
                                        <p className="font-extrabold tabular-nums">{rupiah(product.price)}</p>
                                        <p className="text-sm text-plum-soft">{product.categoryName}{product.isBestSeller && ' · Menu andalan'}</p>
                                    </div>
                                    <div className="col-start-2 mt-1 flex items-center justify-between gap-6 sm:col-start-3 sm:mt-0">
                                        <AvailabilitySwitch id={product.id} name={product.name} available={product.isAvailable} />
                                        <Link href={href} aria-label={`Ubah ${product.name}`} className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-brand underline underline-offset-4">Ubah</Link>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </OwnerPage>
    );
}
