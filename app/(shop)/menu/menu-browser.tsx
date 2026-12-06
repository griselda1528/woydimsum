'use client';

import { type MouseEvent, useRef, useState } from 'react';
import { ProductCard } from '@/components/product-card';
import type { ProductCard as Product } from '@/lib/store';

/** Semua menu sudah ada di browser, jadi mencari dan memfilter langsung tanpa menunggu server. */
export function MenuBrowser({ products, initialSearch, initialCategory }: { products: Product[]; initialSearch: string; initialCategory: string }) {
    // Hanya kategori yang punya produk dan tidak disembunyikan owner.
    const categories = [...new Map(products.filter((product) => product.categoryActive).map((product) => [product.categorySlug, product])).values()]
        .sort((a, b) => a.categoryOrder - b.categoryOrder || a.categoryName.localeCompare(b.categoryName, 'id'))
        .map((product) => [product.categorySlug, product.categoryName]);
    const [search, setSearch] = useState(initialSearch);
    const [category, setCategory] = useState(categories.some(([slug]) => slug === initialCategory) ? initialCategory : '');
    const topRef = useRef<HTMLDivElement>(null);

    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    const shown = products.filter((product) => {
        const text = `${product.name} ${product.description ?? ''} ${product.categoryName}`.toLowerCase();
        return (!category || product.categorySlug === category) && words.every((word) => text.includes(word));
    });

    const update = (next: { search: string; category: string }) => {
        setSearch(next.search);
        setCategory(next.category);
        // Alamat ikut berubah supaya hasil filter bisa dibagikan.
        const query = new URLSearchParams();
        if (next.search.trim()) query.set('q', next.search.trim());
        if (next.category) query.set('kategori', next.category);
        window.history.replaceState(null, '', query.size ? `/menu?${query}` : '/menu');
    };

    const selectCategory = (event: MouseEvent<HTMLButtonElement>, slug: string) => {
        event.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' });
        // Kalau sudah jauh di bawah, kembali ke awal daftar supaya hasilnya langsung terlihat.
        if (topRef.current && topRef.current.getBoundingClientRect().top < 0) topRef.current.scrollIntoView();
        update({ search, category: slug });
    };

    return (
        <>
            <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
                <div className="gap-8 sm:flex sm:items-center sm:justify-between">
                    <h1 className="font-display text-4xl sm:text-5xl">Mau yang mana?</h1>
                    <form role="search" className="relative mt-4 sm:mt-0 sm:w-80" onSubmit={(event) => { event.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
                        <label htmlFor="menu-search" className="sr-only">Cari menu</label>
                        <svg className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-plum-soft" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" /></svg>
                        <input
                            id="menu-search"
                            type="search"
                            enterKeyHint="search"
                            autoComplete="off"
                            value={search}
                            onChange={(event) => update({ search: event.target.value, category })}
                            placeholder="Cari keju, tray, ulang tahun"
                            className="h-12 w-full rounded-full border border-field bg-white pl-12 pr-4 text-base placeholder:text-plum-soft focus:border-brand focus:ring-1 focus:ring-brand"
                        />
                    </form>
                </div>
            </div>

            <div ref={topRef} className="scroll-mt-16" />
            <div className="sticky top-16 z-30 mt-3 border-b border-line bg-white">
                <div role="group" aria-label="Kategori" className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
                    {[['', 'Semua'], ...categories].map(([slug, name]) => (
                        <button key={slug} type="button" aria-pressed={category === slug} onClick={(event) => selectCategory(event, slug)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ${category === slug ? 'bg-plum text-white' : 'bg-brand-tint text-plum'}`}>{name}</button>
                    ))}
                </div>
            </div>

            <div className="mx-auto min-h-[60vh] max-w-6xl px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
                <p className="sr-only" role="status">{shown.length} menu ditampilkan</p>
                {shown.length === 0 ? (
                    <div className="py-12 text-center">
                        <p className="text-lg font-bold">Belum ada menu yang cocok</p>
                        <p className="mt-1 text-plum-soft">Coba kata lain, atau lihat semua menu.</p>
                        <button type="button" onClick={() => update({ search: '', category: '' })} className="mt-5 min-h-12 rounded-full bg-brand px-6 text-sm font-bold text-white">Lihat semua menu</button>
                    </div>
                ) : (
                    <div className="grid gap-y-6 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                        {shown.map((product, index) => <ProductCard key={product.id} product={product} index={index} list heading="h2" />)}
                    </div>
                )}
            </div>
        </>
    );
}
