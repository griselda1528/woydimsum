'use client';

import NextLink, { useLinkStatus } from 'next/link';
import type { ComponentProps } from 'react';
import { createPortal } from 'react-dom';

/**
 * Link Next.js dengan garis kemajuan di atas layar selama halaman tujuan belum siap.
 * Sengaja bukan loading.tsx: kerangka sementara memutus animasi foto ke halaman detail.
 */
export default function Link({ children, ...props }: ComponentProps<typeof NextLink>) {
    return <NextLink {...props}>{children}<Progress /></NextLink>;
}

function Progress() {
    const { pending } = useLinkStatus();
    // Di body, supaya posisinya tidak ikut elemen yang sedang bergeser.
    return pending && createPortal(<div role="status" className="nav-progress"><span className="sr-only">Memuat halaman</span></div>, document.body);
}
