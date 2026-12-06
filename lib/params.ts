import { notFound } from 'next/navigation';

const toInt = (value: unknown) => (typeof value === 'string' && /^\d{1,9}$/.test(value) ? Number(value) : 0);

export const toPage = (value: unknown) => toInt(value) || 1;

/** Id dari alamat; yang bukan angka langsung dianggap halaman tidak ada. */
export const toId = (value: string) => toInt(value) || notFound();
