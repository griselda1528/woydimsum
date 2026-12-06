import Link from '@/components/link';
import { ProductCard } from '@/components/product-card';
import { TorchedTray } from '@/components/torched-tray';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { getDb } from '@/db';
import { getBusiness } from '@/lib/business';
import { rupiah } from '@/lib/format';
import { listHome } from '@/lib/store';
import { waLink } from '@/lib/whatsapp';

const steps = [
    ['Pilih menu', 'Tekan Tambah di dimsum yang kamu mau. Totalnya langsung kelihatan.'],
    ['Take away atau makan di tempat', 'Pilih salah satu, lalu isi namamu. Mau diantar? Tanya dulu lewat WhatsApp.'],
    ['Pesan lewat WhatsApp', 'Pesanannya sudah tertulis rapi, kamu tinggal tekan Kirim. Stok dan pembayaran dikonfirmasi di chat.'],
];

export default async function HomePage() {
    const [business, { best, sharing, startingPrice }] = await Promise.all([getBusiness(), listHome(await getDb())]);
    const customUrl = waLink(business.waNumber, `Halo ${business.name}, saya mau tanya dimsum custom untuk acara.`);

    return (
        <>
            <section className="on-brand overflow-hidden bg-brand text-white">
                <div className="mx-auto grid max-w-6xl items-center gap-x-12 px-4 pb-10 pt-4 sm:px-6 md:grid-cols-[1.1fr_1fr] md:py-14">
                    <div className="relative z-10 order-2 mt-6 md:order-1 md:mt-0">
                        <h1 className="font-display text-[clamp(3rem,18vw,4.75rem)] leading-[1.02] md:text-[clamp(4.5rem,8.4vw,7rem)]">
                            Gemboel, <br />
                            Endoel <br />
                            <span className="whitespace-nowrap text-mustard">&amp; Mantoel</span>
                        </h1>
                        <p className="mt-4 max-w-md text-base leading-relaxed sm:text-lg">
                            Dimsum mentai yang di-torch saat kamu pesan.
                            {startingPrice !== null && <> Mulai <strong className="whitespace-nowrap">{rupiah(startingPrice)}</strong>.</>}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link href="/menu" className="btn inline-flex min-h-13 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-mustard px-8 text-base font-extrabold text-plum sm:flex-none">Pilih menu</Link>
                            {business.inquiryUrl && (
                                <a href={business.inquiryUrl} target="_blank" rel="noreferrer" className="btn inline-flex min-h-13 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-base font-bold ring-2 ring-inset ring-white/60 hover:ring-white sm:flex-none">
                                    <WhatsAppIcon />
                                    Tanya dulu
                                </a>
                            )}
                        </div>
                    </div>
                    <div className="order-1 mx-auto w-[68%] max-w-72 md:order-2 md:w-full md:max-w-none"><TorchedTray /></div>
                </div>
            </section>

            {best.length > 0 && (
                <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
                    <div className="flex items-baseline justify-between gap-4">
                        <h2 className="font-display text-3xl sm:text-4xl">Menu andalan</h2>
                        <Link href="/menu" className="inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4">Semua menu</Link>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
                        {best.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
                    </div>
                </section>
            )}

            {sharing.length > 0 && (
                <section className="bg-mustard py-10 sm:py-16">
                    <div className="mx-auto max-w-6xl sm:px-6">
                        <div className="px-4 sm:flex sm:items-end sm:justify-between sm:gap-8 sm:px-0">
                            <div>
                                <h2 className="font-display text-3xl sm:text-4xl">Buat rame-rame</h2>
                                <p className="mt-2 max-w-md leading-relaxed">Tray untuk kumpul keluarga dan arisan, sampai tart dimsum ulang tahun dengan namamu.</p>
                            </div>
                            {customUrl && (
                                <a href={customUrl} target="_blank" rel="noreferrer" className="btn mt-4 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-plum px-5 text-sm font-bold text-white sm:mt-0">
                                    <WhatsAppIcon />
                                    Tanya pesanan custom
                                </a>
                            )}
                        </div>
                        {/* HP: geser ke samping. Layar lebar: empat kolom. */}
                        <div className="no-scrollbar mt-6 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 sm:px-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
                            {sharing.map((product, index) => (
                                <div key={product.id} className="flex w-[64%] shrink-0 snap-start sm:w-64 lg:w-auto [&>article]:w-full"><ProductCard product={product} index={index} /></div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-16">
                <div>
                    <h2 className="font-display text-3xl leading-tight sm:text-4xl">Dimsum sederhana, dibikin heboh sama mentai</h2>
                    <p className="mt-4 max-w-md leading-relaxed text-plum-soft">
                        Saus mentai dan kejunya menutup dimsum sampai ke pinggir, lalu di-torch ketika pesananmu dibuat. Jadi wangi bakarannya masih terasa waktu kamu buka.
                    </p>
                </div>
                <div id="cara-pesan" className="scroll-mt-24">
                    <h2 className="font-display text-3xl leading-tight sm:text-4xl">Cara pesan</h2>
                    <ol className="mt-6 space-y-6">
                        {steps.map(([title, text], index) => (
                            <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-3">
                                <span className="font-display text-4xl leading-none text-brand" aria-hidden="true">{index + 1}</span>
                                <div>
                                    <h3 className="text-lg font-bold">{title}</h3>
                                    <p className="mt-1 leading-relaxed text-plum-soft">{text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        </>
    );
}
