import { getDb } from '@/db';
import { findCartProducts } from '@/lib/store';

/** Harga dan ketersediaan terbaru untuk isi keranjang (keranjangnya sendiri disimpan di browser). */
export async function GET(request: Request) {
    const ids = (new URL(request.url).searchParams.get('ids') ?? '').split(',').map(Number);
    if (ids.length > 100 || ids.some((id) => !Number.isInteger(id) || id < 1 || id > 2_147_483_647)) {
        return Response.json({ error: 'ids tidak valid' }, { status: 422 });
    }
    return Response.json({ products: await findCartProducts(await getDb(), ids) }, { headers: { 'Cache-Control': 'no-store' } });
}
