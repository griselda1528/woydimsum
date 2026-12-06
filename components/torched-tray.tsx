'use client';

import { useCallback, useState } from 'react';

const TRAY = '/images/branding/hero-tray.webp';

/** Tray mentai yang "di-torch" sekali saat halaman dibuka. */
export function TorchedTray() {
    const [ready, setReady] = useState(false);
    // Foto dari cache bisa sudah selesai sebelum onLoad terpasang.
    const ref = useCallback((image: HTMLImageElement | null) => {
        if (image?.complete) setReady(true);
    }, []);

    return (
        <div className="tray mx-auto w-full" data-ready={ready}>
            <img
                ref={ref}
                src={TRAY}
                alt="Satu tray dimsum mentai dengan keju dan nori, sausnya kecokelatan habis di-torch"
                width="900"
                height="912"
                fetchPriority="high"
                onLoad={() => setReady(true)}
                onError={() => setReady(true)}
                className="block h-auto w-full"
            />
            <img src={TRAY} alt="" aria-hidden="true" className="tray-raw h-full w-full" />
            <div className="tray-flame" aria-hidden="true" />
        </div>
    );
}
