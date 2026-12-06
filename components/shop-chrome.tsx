'use client';

import Link from '@/components/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { rupiah } from '@/lib/format';
import { useCart } from './cart-context';

export function ShopHeader({ name }: { name: string }) {
    const pathname = usePathname();
    const { count } = useCart();
    const navLink = 'min-h-11 items-center rounded-full px-3 hover:text-mustard';

    return (
        <header className="vt-header on-brand sticky top-0 z-40 bg-brand text-white">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                <Link href="/" className="shrink-0" aria-label={`${name}, beranda`}>
                    <img src="/images/branding/logo-nav.webp" alt="" width="215" height="176" className="h-14 w-auto" />
                </Link>
                <nav aria-label="Navigasi utama" className="flex items-center gap-1 text-sm font-semibold">
                    <Link href="/menu" className={`${navLink} inline-flex ${pathname.startsWith('/menu') ? 'text-mustard' : ''}`} aria-current={pathname === '/menu' ? 'page' : undefined}>Menu</Link>
                    <Link href="/#cara-pesan" className={`${navLink} hidden sm:inline-flex`}>Cara pesan</Link>
                    <a href="#lokasi" className={`${navLink} inline-flex`}>Lokasi</a>
                    <Link href="/cart" className="btn ml-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-bold text-brand" aria-label={`Keranjang, ${count} item`}>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                        <span className="hidden sm:inline">Keranjang</span>
                        {count > 0 && <span key={count} className="tick tabular-nums">{count}</span>}
                    </Link>
                </nav>
            </div>
        </header>
    );
}

export function CartBar() {
    const { count, total } = useCart();
    const open = count > 0 && usePathname() !== '/cart';

    // Saat keranjang dikosongkan, angka terakhir tetap tampil selama bar turun.
    const [shown, setShown] = useState({ count, total });
    if (count > 0 && (shown.count !== count || shown.total !== total)) setShown({ count, total });

    return (
        <aside aria-label="Ringkasan keranjang" className="vt-cart pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-lg">
            <div className="cart-bar" data-open={open}>
                <Link href="/cart" className="btn pointer-events-auto flex min-h-16 items-center gap-3 rounded-full bg-plum py-2 pl-16 pr-2 text-white shadow-xl shadow-plum/30">
                    <span className="sr-only">{shown.count} item, total</span>
                    <span className="text-lg font-extrabold tabular-nums">{rupiah(shown.total)}</span>
                    <span className="ml-auto flex min-h-12 items-center rounded-full bg-brand px-5 text-sm font-bold">Lihat pesanan</span>
                </Link>
            </div>
            {/* Titik mendarat foto: di luar elemen yang bergeser, supaya posisinya selalu tepat. */}
            <span
                data-cart-target
                aria-hidden="true"
                className={`absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-mustard text-sm font-extrabold tabular-nums text-plum transition-opacity ${open ? 'opacity-100 delay-200 duration-200' : 'opacity-0 duration-100'}`}
            >
                <span key={shown.count} className="tick">{shown.count}</span>
            </span>
        </aside>
    );
}
