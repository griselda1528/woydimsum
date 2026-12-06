'use client';

import Link from '@/components/link';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { useCart } from '@/components/cart-context';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { type CartChange, type CartItem, MAX_QUANTITY } from '@/lib/cart';
import { rupiah } from '@/lib/format';
import { collapseRow } from '@/lib/motion';
import { type Business, waLink } from '@/lib/whatsapp';

const inputClass = 'mt-1.5 block w-full rounded-xl border bg-white px-4 py-3 text-base placeholder:text-plum-soft focus:border-brand focus:ring-1 focus:ring-brand';
const LINE = '----------------------------------------';

export function CartView({ business }: { business: Business }) {
    const { items, total, loaded, add, setQuantity, remove, clear, reconcile } = useCart();
    const [customer, setCustomer] = useState('');
    const [dineIn, setDineIn] = useState(false);
    const [notes, setNotes] = useState('');
    const [nameMissing, setNameMissing] = useState(false);
    const [sent, setSent] = useState(false);
    const [finished, setFinished] = useState(false);
    const [sync, setSync] = useState<'loading' | 'done' | 'failed'>('loading');
    const [changes, setChanges] = useState<CartChange[]>([]);
    const [removed, setRemoved] = useState<CartItem | null>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const customerRef = useRef<HTMLInputElement>(null);

    // Cek harga dan ketersediaan terbaru sekali saat halaman dibuka.
    useEffect(() => {
        if (!loaded) return;
        const controller = new AbortController();
        (async () => {
            try {
                if (items.length > 0) {
                    const response = await fetch(`/api/cart?ids=${items.map((item) => item.id)}`, { signal: controller.signal });
                    if (!response.ok) throw new Error();
                    setChanges(reconcile((await response.json()).products));
                }
                setSync('done');
            } catch {
                if (!controller.signal.aborted) setSync('failed');
            }
        })();
        return () => controller.abort();
    }, [loaded]);

    // Pemberitahuan muncul di atas daftar; di HP posisinya bisa di luar layar.
    useEffect(() => {
        if (sent || removed || finished) titleRef.current?.scrollIntoView({ block: 'nearest' });
    }, [sent, removed, finished]);

    const checkoutUrl = waLink(business.waNumber, [
        `*${business.orderGreeting}*`,
        LINE,
        ...items.map((item) => `• ${item.name} x${item.quantity} = ${rupiah(item.price * item.quantity)}`),
        LINE,
        `*Total:* ${rupiah(total)}`,
        `*Nama Pemesan:* ${customer.trim()}`,
        `*Metode:* ${dineIn ? 'Makan di tempat' : 'Take away'}`,
        ...(notes.trim() ? [`*Catatan:* ${notes.trim()}`] : []),
        '',
        'Mohon info ketersediaan stok & nomor rekening pembayaran ya kak. Terima kasih!',
    ].join('\n'));
    // Tidak ada layanan antar khusus: pelanggan bertanya dulu ke toko, isi keranjang ikut terbawa.
    const deliveryUrl = waLink(business.waNumber, [
        `Halo ${business.name}, pesanan ini bisa diantar?`,
        ...items.map((item) => `• ${item.name} x${item.quantity}`),
        `Total: ${rupiah(total)}`,
        'Alamat saya: ',
    ].join('\n'));
    const canCheckout = Boolean(checkoutUrl) && sync !== 'loading';

    const handleCheckout = (event: MouseEvent) => {
        const missing = !customer.trim();
        setNameMissing(missing);
        if (missing || !canCheckout) {
            event.preventDefault();
            // Ke tengah layar, supaya pesan error tidak tertutup bar total di HP.
            customerRef.current?.focus({ preventScroll: true });
            customerRef.current?.scrollIntoView({ block: 'center' });
            return;
        }
        // WhatsApp terbuka di tab baru; tanyakan dulu sebelum mengosongkan keranjang.
        setSent(true);
    };

    const finishOrder = () => {
        clear();
        setSent(false);
        setRemoved(null);
        setFinished(true);
        setCustomer('');
        setNotes('');
    };

    const handleRemove = (event: MouseEvent, item: CartItem) =>
        collapseRow(event.currentTarget.closest('li'), () => {
            remove(item.id);
            setRemoved(item);
        });

    return (
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
            <h1 ref={titleRef} className="scroll-mt-20 font-display text-4xl sm:text-5xl">Pesananmu</h1>

            {sent && (
                <div role="status" className="card-in mt-5 rounded-2xl bg-emerald-50 p-5 text-emerald-950">
                    <p className="text-lg font-bold">WhatsApp sudah dibuka di tab baru.</p>
                    <p className="mt-1">Chat pesanannya sudah kamu kirim? Kosongkan keranjang supaya pesanan berikutnya mulai dari awal.</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" onClick={finishOrder} className="min-h-12 rounded-full bg-emerald-800 px-5 text-sm font-bold text-white">Sudah, kosongkan keranjang</button>
                        <button type="button" onClick={() => setSent(false)} className="min-h-12 rounded-full bg-white px-5 text-sm font-bold">Belum</button>
                    </div>
                </div>
            )}

            {changes.length > 0 && (
                <div role="alert" className="mt-5 rounded-2xl bg-amber-50 p-4 text-amber-950">
                    <div className="flex items-start justify-between gap-3">
                        <p className="font-bold">Isi keranjang disesuaikan dengan menu terbaru:</p>
                        <button type="button" onClick={() => setChanges([])} aria-label="Tutup pemberitahuan" className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center">✕</button>
                    </div>
                    <ul className="list-disc space-y-0.5 pl-5">
                        {changes.map((change) => (
                            <li key={change.type + change.name}>
                                {change.type === 'removed'
                                    ? `${change.name} sedang tidak tersedia, jadi dihapus dari keranjang.`
                                    : `Harga ${change.name} berubah dari ${rupiah(change.from)} menjadi ${rupiah(change.to)}.`}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {removed && (
                <div role="status" className="card-in mt-5 flex items-center justify-between gap-3 rounded-2xl bg-brand-tint py-1.5 pl-4 pr-2 text-sm">
                    <span>{removed.name} dihapus.</span>
                    <button type="button" onClick={() => { add(removed, removed.quantity); setRemoved(null); }} className="min-h-11 shrink-0 rounded-full px-3 font-bold text-brand underline underline-offset-4">Urungkan</button>
                </div>
            )}

            {!loaded ? <div className="min-h-[50vh]" /> : items.length === 0 ? (
                !sent && (
                    <div className="py-12 text-center">
                        <p className="text-lg font-bold">{finished ? 'Makasih sudah pesan!' : 'Keranjangnya masih kosong'}</p>
                        <p className="mt-1 text-plum-soft">
                            {finished ? 'Cek WhatsApp ya. Kami balas di sana soal stok, pembayaran, dan kapan pesananmu siap.' : 'Pilih dimsum dulu, nanti muncul di sini.'}
                        </p>
                        <Link href="/menu" className="btn mt-6 inline-flex min-h-13 items-center rounded-full bg-brand px-8 font-bold text-white">{finished ? 'Pesan lagi' : 'Pilih menu'}</Link>
                    </div>
                )
            ) : (
                <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
                    <div>
                        <ul className="divide-y divide-line">
                            {items.map((item) => (
                                <li key={item.id} className="grid grid-cols-[5rem_1fr] gap-4 py-4">
                                    {item.imageUrl
                                        ? <img src={item.imageUrl} alt="" className="h-20 w-20 rounded-xl bg-brand-tint object-cover" />
                                        : <div className="h-20 w-20 rounded-xl bg-brand-tint" />}
                                    <div className="min-w-0">
                                        <div className="flex items-start justify-between gap-3">
                                            <h2 className="font-bold leading-snug">{item.name}</h2>
                                            <p className="whitespace-nowrap font-extrabold tabular-nums">{rupiah(item.price * item.quantity)}</p>
                                        </div>
                                        <div className="mt-2 flex items-center justify-between">
                                            <div className="flex items-center rounded-full bg-brand-tint">
                                                <button
                                                    type="button"
                                                    onClick={(event) => (item.quantity > 1 ? setQuantity(item.id, item.quantity - 1) : handleRemove(event, item))}
                                                    className="grid h-11 w-11 place-items-center rounded-full text-xl font-bold text-brand"
                                                    aria-label={item.quantity > 1 ? `Kurangi jumlah ${item.name}` : `Hapus ${item.name} dari keranjang`}
                                                >−</button>
                                                <span className="w-7 text-center font-extrabold tabular-nums" aria-live="polite"><span key={item.quantity} className="tick">{item.quantity}</span></span>
                                                <button type="button" onClick={() => setQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= MAX_QUANTITY} className="grid h-11 w-11 place-items-center rounded-full text-xl font-bold text-brand disabled:opacity-35" aria-label={`Tambah jumlah ${item.name}`}>+</button>
                                            </div>
                                            <button type="button" onClick={(event) => handleRemove(event, item)} className="-mr-2 min-h-11 rounded-full px-3 text-sm font-semibold text-plum-soft hover:text-brand" aria-label={`Hapus ${item.name} dari keranjang`}>Hapus</button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <Link href="/menu" className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4">Tambah menu lain</Link>
                    </div>

                    <div className="lg:sticky lg:top-24 lg:self-start">
                        <div className="space-y-5">
                            <fieldset>
                                <legend className="text-sm font-bold">Take away atau makan di tempat?</legend>
                                <div className="relative mt-2 grid grid-cols-2 rounded-full bg-brand-tint p-1">
                                    <span aria-hidden="true" className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-plum transition-transform duration-[240ms] ease-[var(--ease-ui)]" style={{ transform: dineIn ? 'translateX(100%)' : 'none' }} />
                                    {([[false, 'Take away'], [true, 'Makan di tempat']] as const).map(([value, text]) => (
                                        <label key={text} className={`relative grid min-h-11 cursor-pointer place-items-center rounded-full text-sm font-bold transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plum ${dineIn === value ? 'text-white' : 'text-plum'}`}>
                                            <input type="radio" name="fulfillment" value={value ? 'dinein' : 'takeaway'} checked={dineIn === value} onChange={() => setDineIn(value)} className="sr-only" />
                                            {text}
                                        </label>
                                    ))}
                                </div>
                                {business.address && <p className="mt-2 text-sm text-plum-soft">{business.address}</p>}
                                {deliveryUrl && (
                                    <a href={deliveryUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand underline underline-offset-4">
                                        <WhatsAppIcon className="h-4 w-4" />
                                        Mau diantar? Tanya lewat WhatsApp
                                    </a>
                                )}
                            </fieldset>

                            <div>
                                <label htmlFor="cart-customer" className="text-sm font-bold">Nama pemesan</label>
                                <input
                                    id="cart-customer"
                                    ref={customerRef}
                                    type="text"
                                    autoComplete="name"
                                    aria-required="true"
                                    aria-invalid={nameMissing}
                                    aria-describedby={nameMissing ? 'cart-customer-error' : undefined}
                                    className={`${inputClass} ${nameMissing ? 'border-red-600' : 'border-field'}`}
                                    value={customer}
                                    onChange={(event) => { setCustomer(event.target.value); setNameMissing(false); }}
                                />
                                {nameMissing && <p id="cart-customer-error" className="mt-1 text-sm font-semibold text-red-700">Isi nama pemesan dulu ya.</p>}
                            </div>

                            <div>
                                <label htmlFor="cart-notes" className="text-sm font-bold">Catatan <span className="font-medium text-plum-soft">(boleh kosong)</span></label>
                                <textarea id="cart-notes" rows={2} className={`${inputClass} border-field`} placeholder="Saus dipisah, tulisan ulang tahun" value={notes} onChange={(event) => setNotes(event.target.value)} />
                            </div>
                        </div>

                        {/* Di HP total dan tombol pesan selalu terlihat di bawah layar. */}
                        <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-line bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:mx-0 sm:px-0 lg:static">
                            <div className="flex items-baseline justify-between">
                                <span className="font-semibold">Total</span>
                                <span className="text-2xl font-extrabold tabular-nums"><span key={total} className="tick">{rupiah(total)}</span></span>
                            </div>
                            <a
                                href={checkoutUrl ?? undefined}
                                target="_blank"
                                rel="noreferrer"
                                onClick={handleCheckout}
                                aria-disabled={!canCheckout}
                                className={`btn mt-2 flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-5 font-bold text-white ${canCheckout ? 'bg-brand hover:bg-brand-deep' : 'cursor-not-allowed bg-plum-soft'}`}
                            >
                                <WhatsAppIcon />
                                {sync === 'loading' ? 'Mengecek harga terbaru…' : 'Pesan lewat WhatsApp'}
                            </a>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-plum-soft">
                            {!business.waNumber
                                ? 'Nomor WhatsApp toko belum diatur. Silakan hubungi toko secara langsung.'
                                : sync === 'failed'
                                    ? `Harga terbaru gagal dicek. Harga akhir dikonfirmasi admin di WhatsApp ${business.waDisplay}.`
                                    : `Pesanan sudah tertulis otomatis ke ${business.waDisplay}. Kamu tinggal tekan Kirim.`}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
