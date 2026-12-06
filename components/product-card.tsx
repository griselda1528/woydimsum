import Link from '@/components/link';
import { type CSSProperties, ViewTransition } from 'react';
import { rupiah } from '@/lib/format';
import type { ProductCard as Product } from '@/lib/store';
import { QuantityControl } from './quantity-control';

/** Nama transisinya sama di kartu dan halaman detail, jadi foto yang diklik membesar ke tempat barunya. */
export function ProductPhoto({ product, eager = false }: { product: Product; eager?: boolean }) {
    return (
        <ViewTransition name={`photo-${product.id}`} share="morph" default="none">
            <div data-photo className="photo aspect-square overflow-hidden rounded-2xl bg-brand-tint">
                {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} loading={eager ? 'eager' : 'lazy'} width="800" height="800" className="h-full w-full object-cover" />
                ) : (
                    <div className="grid h-full w-full place-items-center p-2 text-center text-sm font-bold text-brand">{product.name}</div>
                )}
            </div>
        </ViewTransition>
    );
}

/** `list`: baris ringkas di HP (foto di kiri) dan kartu biasa di layar lebar. */
export function ProductCard({ product, index = 0, list = false, heading: Heading = 'h3' }: { product: Product; index?: number; list?: boolean; heading?: 'h2' | 'h3' }) {
    const href = `/menu/${product.slug}`;

    return (
        <article
            data-product
            style={{ '--i': index } as CSSProperties}
            className={`card-in min-w-0 ${list ? 'grid grid-cols-[6.5rem_1fr] gap-3 sm:flex sm:flex-col sm:gap-0' : 'flex flex-col'}`}
        >
            <Link href={href} className="block" tabIndex={-1} aria-hidden="true"><ProductPhoto product={product} eager={index < 4} /></Link>
            <div className={`flex min-w-0 flex-1 flex-col ${list ? 'sm:pt-3' : 'pt-3'}`}>
                <Heading className="text-base font-bold leading-snug"><Link href={href} className="hover:text-brand">{product.name}</Link></Heading>
                {list && <p className="mt-1 line-clamp-2 text-sm leading-snug text-plum-soft">{product.description}</p>}
                <div className={`mt-auto pt-2 ${list ? 'flex flex-wrap items-center justify-between gap-2 sm:block' : ''}`}>
                    <p className="whitespace-nowrap text-base font-extrabold tabular-nums">{rupiah(product.price)}</p>
                    <QuantityControl product={product} className={list ? 'w-28 shrink-0 sm:mt-3 sm:w-full' : 'mt-3'} />
                </div>
            </div>
        </article>
    );
}
