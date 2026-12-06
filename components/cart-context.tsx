'use client';

import { createContext, type ReactNode, useContext, useMemo, useSyncExternalStore } from 'react';
import { type CartItem, type CartProduct, cartTotals, clampQuantity, parseCart, reconcileCart } from '@/lib/cart';

const KEY = 'woy-cart';
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let items: CartItem[] | null = null;

/** Isi keranjang hidup di localStorage, jadi tetap ada setelah halaman ditutup. */
const store = {
    get() {
        if (items === null) {
            try {
                items = parseCart(localStorage.getItem(KEY));
            } catch {
                items = [];
            }
        }
        return items;
    },
    set(update: (current: CartItem[]) => CartItem[]) {
        items = update(store.get());
        try {
            localStorage.setItem(KEY, JSON.stringify(items));
        } catch {
            // Mode privat: keranjang tetap jalan selama tab terbuka.
        }
        listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
        // Sinkron antar-tab.
        const onStorage = (event: StorageEvent) => {
            if (event.key !== KEY && event.key !== null) return;
            items = null;
            listener();
        };
        listeners.add(listener);
        window.addEventListener('storage', onStorage);
        return () => {
            listeners.delete(listener);
            window.removeEventListener('storage', onStorage);
        };
    },
};

const actions = {
    add({ id, name, slug, price, imageUrl }: CartProduct, quantity = 1) {
        store.set((current) =>
            current.some((item) => item.id === id)
                ? current.map((item) => (item.id === id ? { ...item, quantity: clampQuantity(item.quantity + quantity) } : item))
                : [...current, { id, name, slug, price, imageUrl, quantity: clampQuantity(quantity) }]);
    },
    setQuantity(id: number, quantity: number) {
        store.set((current) => current.map((item) => (item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item)));
    },
    remove(id: number) {
        store.set((current) => current.filter((item) => item.id !== id));
    },
    clear() {
        store.set(() => []);
    },
    /** Terapkan harga dan ketersediaan terbaru, lalu kembalikan apa saja yang berubah. */
    reconcile(fresh: CartProduct[]) {
        const { next, changes } = reconcileCart(store.get(), fresh);
        store.set(() => next);
        return changes;
    },
};

type Cart = typeof actions & { items: CartItem[]; count: number; total: number; loaded: boolean };
const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const current = useSyncExternalStore(store.subscribe, store.get, () => EMPTY);
    // Di server isi keranjang belum diketahui; `loaded` mencegah tulisan "kosong" berkedip.
    const loaded = useSyncExternalStore(() => () => {}, () => true, () => false);
    const value = useMemo(() => ({ ...actions, ...cartTotals(current), items: current, loaded }), [current, loaded]);

    return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
    const cart = useContext(CartContext);
    if (!cart) throw new Error('useCart harus di dalam CartProvider');
    return cart;
}
