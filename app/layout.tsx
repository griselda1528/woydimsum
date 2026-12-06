import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const fredoka = Fredoka({ subsets: ['latin'], weight: '700', variable: '--font-fredoka' });
const nunito = Nunito({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-nunito' });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
    metadataBase: new URL(host ? `https://${host}` : 'http://localhost:8085'),
    title: { default: 'WOYY !! Dimsum Mentai - Gemboel, Endoel & Mantoel', template: '%s - WOYY !! Dimsum Mentai' },
    description: 'Dimsum mentai Surabaya yang di-torch saat kamu pesan. Pilih menu, lalu pesan lewat WhatsApp.',
};

export const viewport: Viewport = { themeColor: '#be009e' };

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="id" data-scroll-behavior="smooth" className={`${fredoka.variable} ${nunito.variable}`}>
            <body>{children}</body>
        </html>
    );
}
