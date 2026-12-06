import type { Metadata } from 'next';
import Link from '@/components/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ProductCard, ProductPhoto } from '@/components/product-card';
import { QuantityControl } from '@/components/quantity-control';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { getDb } from '@/db';
import { getBusiness } from '@/lib/business';
import { rupiah } from '@/lib/format';
import { findMenuProduct, listOthers } from '@/lib/store';
import { waLink } from '@/lib/whatsapp';

const getProduct = cache(async (slug: string) => (await findMenuProduct(await getDb(), slug)) ?? notFound());

export async function generateMetadata({ params }: PageProps<'/menu/[slug]'>): Promise<Metadata> {
    const product = await getProduct((await params).slug);
    const description = product.description ?? undefined;
    return { title: product.name, description, openGraph: { title: `${product.name} ${rupiah(product.price)}`, description, images: product.imageUrl ?? undefined } };
}

export default async function ProductPage({ params }: PageProps<'/menu/[slug]'>) {
    const product = await getProduct((await params).slug);
    const [business, others] = await Promise.all([getBusiness(), listOthers(await getDb(), product)]);
    const askUrl = waLink(business.waNumber, `Halo ${business.name}, saya mau tanya ${product.name} (${rupiah(product.price)}).`);

    return (
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-2 sm:px-6 sm:pb-16">
            <Link href="/menu" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-plum-soft hover:text-brand"><span aria-hidden="true">←</span> Semua menu</Link>

            <div data-product className="mt-1 grid gap-5 md:grid-cols-2 md:items-center md:gap-12">
                <ProductPhoto product={product} eager />
                <div>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
                    <p className="mt-2 text-2xl font-extrabold tabular-nums">{rupiah(product.price)}</p>
                    {product.description && <p className="mt-4 max-w-prose leading-relaxed text-plum-soft">{product.description}</p>}
                    <div className="mt-6 max-w-sm space-y-2">
                        <QuantityControl product={product} label="Tambah ke keranjang" />
                        {askUrl && (
                            <a href={askUrl} target="_blank" rel="noreferrer" className="btn flex min-h-12 items-center justify-center gap-2 rounded-full text-sm font-bold text-plum hover:text-brand">
                                <WhatsAppIcon />
                                Tanya menu ini
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {others.length > 0 && (
                <section className="mt-12 sm:mt-20">
                    <h2 className="font-display text-3xl">Sekalian ini?</h2>
                    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
                        {others.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}
                    </div>
                </section>
            )}
        </div>
    );
}
