import type { Metadata } from 'next';
import Link from '@/components/link';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/session';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Masuk', robots: { index: false } };

export default async function LoginPage() {
    if (await getUser()) redirect('/owner');

    return (
        <div className="shop min-h-screen !bg-brand px-4 py-8 sm:grid sm:place-items-center">
            <div className="mx-auto w-full max-w-md">
                <Link href="/" className="on-brand mx-auto block w-fit" aria-label="Ke halaman toko">
                    <img src="/images/branding/logo-nav.webp" alt="" width="215" height="176" className="h-28 w-auto" />
                </Link>
                <main className="mt-6 rounded-3xl bg-white p-6 sm:p-8">
                    <h1 className="mb-5 font-display text-3xl">Masuk</h1>
                    <LoginForm />
                </main>
            </div>
        </div>
    );
}
