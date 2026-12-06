/** Alamat Postgres: DATABASE_URL, atau POSTGRES_URL yang diisi otomatis oleh integrasi Supabase di Vercel. */
export function databaseUrl(): string | undefined {
    const value = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!value) return undefined;
    const url = new URL(value);
    // Penanda dari Vercel; postgres.js akan meneruskannya ke server sebagai pengaturan yang tidak dikenal.
    url.searchParams.delete('supa');
    return url.toString();
}
