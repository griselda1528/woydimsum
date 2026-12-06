'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
    return (
        <main className="shop grid min-h-screen place-items-center px-4 text-center">
            <div>
                <h1 className="font-display text-4xl">Ada yang macet</h1>
                <p className="mt-2 text-plum-soft">Halaman ini gagal dimuat. Coba sekali lagi ya.</p>
                <button type="button" onClick={reset} className="mt-6 min-h-13 rounded-full bg-brand px-8 font-bold text-white">Coba lagi</button>
            </div>
        </main>
    );
}
