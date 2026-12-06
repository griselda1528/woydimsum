'use client';

import Link from '@/components/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { logout } from '@/app/actions';

const icons = {
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    sale: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
    expense: 'M3 7h18v12H3zM3 11h18M7 15h4',
    product: 'M4 9h16l-2 11H6zM8 9a4 4 0 018 0',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
};

const main = [
    { href: '/owner', label: 'Ringkasan', icon: 'home' },
    { href: '/owner/sales', label: 'Penjualan', icon: 'sale' },
    { href: '/owner/expenses', label: 'Pengeluaran', icon: 'expense' },
    { href: '/owner/products', label: 'Produk', icon: 'product' },
] as const;

const more = [
    { href: '/owner/categories', label: 'Kategori menu' },
    { href: '/owner/settings', label: 'Pengaturan toko' },
    { href: '/owner/account', label: 'Akun saya' },
];

const Icon = ({ name }: { name: keyof typeof icons }) => (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? 3.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>
);

/** Menu di atas (laptop) dan di bawah layar (HP), plus satu panel "Lainnya" untuk keduanya. */
export function OwnerNav({ userName }: { userName: string }) {
    const pathname = usePathname();
    const [openOn, setOpenOn] = useState<string | null>(null);
    const open = openOn === pathname; // pindah halaman otomatis menutup panel
    const root = useRef<HTMLDivElement>(null);
    const isActive = (href: string) => (href === '/owner' ? pathname === href : pathname.startsWith(href));
    const current = (href: string) => (isActive(href) ? 'page' as const : undefined);
    const moreActive = more.some((item) => isActive(item.href));

    useEffect(() => {
        if (!open) return;
        const close = (event: Event) => {
            if (event instanceof KeyboardEvent ? event.key === 'Escape' : !(event.target as Element).closest('[data-more]')) setOpenOn(null);
        };
        document.addEventListener('pointerdown', close);
        document.addEventListener('keydown', close);
        return () => {
            document.removeEventListener('pointerdown', close);
            document.removeEventListener('keydown', close);
        };
    }, [open]);

    const toggle = { type: 'button' as const, 'data-more': '', 'aria-expanded': open, 'aria-controls': 'owner-more', onClick: () => setOpenOn(open ? null : pathname) };

    return (
        <div ref={root} className="contents">
            <header className="on-brand sticky top-0 z-40 bg-brand text-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
                    <Link href="/owner" aria-label="Ringkasan toko" className="shrink-0">
                        <img src="/images/branding/logo-nav.webp" alt="" width="215" height="176" className="h-14 w-auto" />
                    </Link>
                    <nav aria-label="Menu owner" className="hidden items-center gap-1 text-sm font-bold lg:flex">
                        {main.map((item) => (
                            <Link key={item.href} href={item.href} aria-current={current(item.href)} className={`inline-flex min-h-11 items-center rounded-full px-3 hover:text-mustard ${isActive(item.href) ? 'text-mustard' : ''}`}>{item.label}</Link>
                        ))}
                    </nav>
                    <div className="ml-auto flex items-center gap-2 text-sm font-bold">
                        <a href="/" target="_blank" rel="noreferrer" className="btn inline-flex min-h-11 items-center rounded-full bg-white px-4 text-brand">Lihat toko</a>
                        <button {...toggle} className={`hidden min-h-11 items-center rounded-full px-3 hover:text-mustard lg:inline-flex ${moreActive ? 'text-mustard' : ''}`}>Lainnya</button>
                    </div>
                </div>
            </header>

            <div
                id="owner-more"
                data-more
                data-open={open}
                className="owner-more fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 rounded-2xl bg-white p-2 text-plum shadow-xl shadow-plum/25 ring-1 ring-line lg:bottom-auto lg:left-auto lg:right-6 lg:top-[4.5rem] lg:w-64"
            >
                <p className="truncate px-4 py-2 text-sm text-plum-soft">{userName}</p>
                {more.map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setOpenOn(null)} aria-current={current(item.href)} className={`flex min-h-12 items-center rounded-xl px-4 font-bold hover:bg-brand-tint ${isActive(item.href) ? 'text-brand' : ''}`}>{item.label}</Link>
                ))}
                <form action={logout}><button className="flex min-h-12 w-full items-center rounded-xl px-4 font-bold hover:bg-brand-tint">Keluar</button></form>
            </div>

            <nav aria-label="Menu owner" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
                <div className="mx-auto grid h-16 max-w-lg grid-cols-5 text-[0.6875rem] font-bold min-[360px]:text-xs">
                    {main.map((item) => (
                        <Link key={item.href} href={item.href} aria-current={current(item.href)} className={`flex flex-col items-center justify-center gap-0.5 ${isActive(item.href) ? 'text-brand' : 'text-plum-soft'}`}>
                            <Icon name={item.icon} />
                            {item.label}
                        </Link>
                    ))}
                    <button {...toggle} className={`flex flex-col items-center justify-center gap-0.5 ${moreActive || open ? 'text-brand' : 'text-plum-soft'}`}>
                        <Icon name="more" />
                        Lainnya
                    </button>
                </div>
            </nav>
        </div>
    );
}
