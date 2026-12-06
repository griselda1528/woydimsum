'use client';

import { type MouseEvent, useRef, useState } from 'react';
import { type CartProduct, MAX_QUANTITY } from '@/lib/cart';
import { flyToCart } from '@/lib/motion';
import { useCart } from './cart-context';

/** Satu kontrol untuk semua: "Tambah" berubah jadi − jumlah + begitu produk masuk keranjang. */
export function QuantityControl({ product, label = 'Tambah', className = '' }: { product: CartProduct; label?: string; className?: string }) {
    const { items, add, setQuantity, remove } = useCart();
    const addRef = useRef<HTMLButtonElement>(null);
    const [direction, setDirection] = useState(8);
    const quantity = items.find((item) => item.id === product.id)?.quantity ?? 0;
    const active = quantity > 0;

    const increase = (event: MouseEvent<HTMLButtonElement>) => {
        setDirection(8);
        add(product);
        if (!active) flyToCart(event.currentTarget.closest('[data-product]')?.querySelector<HTMLImageElement>('[data-photo] img'));
    };

    const decrease = () => {
        setDirection(-8);
        if (quantity > 1) {
            setQuantity(product.id, quantity - 1);
            return;
        }
        remove(product.id);
        addRef.current?.focus({ preventScroll: true });
    };

    return (
        <div className={`qty text-sm ${className}`} data-active={active}>
            <div className="qty-rest">
                <button type="button" onClick={decrease} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl font-bold text-brand" aria-label={`Kurangi ${product.name}`}>−</button>
                <span className="flex-1 text-center text-base font-extrabold tabular-nums" aria-live="polite">
                    <span key={quantity} className="tick" style={{ '--tick': `${direction}px` } as React.CSSProperties}>{quantity || ''}</span>
                </span>
            </div>
            <button ref={addRef} type="button" onClick={increase} disabled={quantity >= MAX_QUANTITY} className="qty-add" aria-label={active ? `Tambah satu ${product.name}` : `${label} ${product.name}`}>
                <span className="qty-add-label">{label}</span>
                <svg className="qty-add-plus" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M22 16v12M16 22h12" /></svg>
            </button>
        </div>
    );
}
