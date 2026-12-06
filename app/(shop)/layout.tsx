import type { ReactNode } from 'react';
import { CartProvider } from '@/components/cart-context';
import { CartBar, ShopHeader } from '@/components/shop-chrome';
import { getBusiness } from '@/lib/business';

// Harga, ketersediaan, dan pengaturan toko harus selalu yang terbaru.
export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: ReactNode }) {
    const business = await getBusiness();

    return (
        <CartProvider>
            <div className="shop flex min-h-screen flex-col overflow-x-clip selection:bg-mustard selection:text-plum">
                <ShopHeader name={business.name} />
                <main className="flex-1">{children}</main>

                <footer id="lokasi" className="on-brand scroll-mt-16 bg-plum pb-32 pt-12 text-white">
                    <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 sm:px-6">
                        <div>
                            <h2 className="font-display text-3xl text-mustard">Mampir ke outlet</h2>
                            {business.address && <p className="mt-3 text-lg font-semibold">{business.address}</p>}
                            {business.operatingHours && <p className="mt-1 text-white/80">{business.operatingHours}</p>}
                            {business.mapsUrl && (
                                <a href={business.mapsUrl} target="_blank" rel="noreferrer" className="btn mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-bold text-plum">Buka di Google Maps</a>
                            )}
                        </div>
                        <div className="space-y-2 text-white/80 sm:pt-12">
                            {business.inquiryUrl && (
                                <p>
                                    WhatsApp{' '}
                                    <a href={business.inquiryUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">{business.waDisplay}</a>
                                </p>
                            )}
                            {business.serviceArea && <p>{business.serviceArea}</p>}
                            {business.fulfillmentInfo && <p>{business.fulfillmentInfo}</p>}
                            <p className="pt-4 text-sm text-white/70">© {new Date().getFullYear()} {business.name}</p>
                        </div>
                    </div>
                </footer>

                <CartBar />
            </div>
        </CartProvider>
    );
}
