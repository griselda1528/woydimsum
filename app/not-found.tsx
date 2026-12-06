import Link from '@/components/link';

export default function NotFound() {
    return (
        <main className="shop grid min-h-screen place-items-center px-4 text-center">
            <div>
                <h1 className="font-display text-4xl">Halamannya tidak ada</h1>
                <p className="mt-2 text-plum-soft">Mungkin menunya sedang habis atau alamatnya berubah.</p>
                <Link href="/menu" className="btn mt-6 inline-flex min-h-13 items-center rounded-full bg-brand px-8 font-bold text-white">Lihat menu</Link>
            </div>
        </main>
    );
}
