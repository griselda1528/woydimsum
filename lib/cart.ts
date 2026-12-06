export const MAX_QUANTITY = 99;

export type CartProduct = { id: number; name: string; slug: string; price: number; imageUrl: string | null };
export type CartItem = CartProduct & { quantity: number };
export type CartChange = { type: 'removed'; name: string } | { type: 'price'; name: string; from: number; to: number };

export const clampQuantity = (value: unknown) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(Number(value)) || 1));

/** Isi localStorage bisa rusak atau dari versi lama, jadi yang tidak lengkap dibuang. */
export function parseCart(raw: string | null): CartItem[] {
    try {
        const stored = JSON.parse(raw ?? '[]');
        if (!Array.isArray(stored)) return [];
        return stored
            .filter((item) => Number.isInteger(item?.id) && typeof item?.name === 'string' && Number(item?.price) >= 0)
            .map(({ id, name, slug, price, imageUrl, quantity }) => ({ id, name, slug: String(slug ?? ''), price: Number(price), imageUrl: typeof imageUrl === 'string' ? imageUrl : null, quantity: clampQuantity(quantity) }));
    } catch {
        return [];
    }
}

/** Cocokkan keranjang dengan data terbaru. Produk yang dihapus atau habis dibuang. */
export function reconcileCart(items: CartItem[], fresh: CartProduct[]) {
    const latest = new Map(fresh.map((product) => [product.id, product]));
    const changes: CartChange[] = [];
    const next: CartItem[] = [];

    for (const item of items) {
        const product = latest.get(item.id);
        if (!product) {
            changes.push({ type: 'removed', name: item.name });
            continue;
        }
        if (product.price !== item.price) changes.push({ type: 'price', name: product.name, from: item.price, to: product.price });
        next.push({ ...product, quantity: item.quantity });
    }

    return { next, changes };
}

export const cartTotals = (items: CartItem[]) => ({
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
});
