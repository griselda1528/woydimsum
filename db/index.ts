import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';
import { databaseUrl } from './url';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const store = globalThis as unknown as { woyDb?: Promise<Db> };

async function connect(): Promise<Db> {
    const url = databaseUrl();
    if (url) {
        const [{ default: postgres }, { drizzle }] = await Promise.all([import('postgres'), import('drizzle-orm/postgres-js')]);
        // prepare: false wajib untuk pooler (Supabase/Neon) yang dipakai di Vercel.
        return drizzle(postgres(url, { prepare: false, max: 5, idle_timeout: 20 }), { schema }) as unknown as Db;
    }
    if (process.env.VERCEL) {
        throw new Error('DATABASE_URL atau POSTGRES_URL belum diatur di Vercel (Settings > Environment Variables).');
    }
    // Di laptop tanpa DATABASE_URL: Postgres tertanam, datanya di folder .data.
    const { connectLocal } = await import('./local');
    return connectLocal(process.env.LOCAL_DB_DIR ?? '.data/db');
}

/** Satu koneksi per proses; kalau gagal, percobaan berikutnya menyambung ulang. */
export function getDb(): Promise<Db> {
    store.woyDb ??= connect().catch((error) => {
        store.woyDb = undefined;
        throw error;
    });
    return store.woyDb;
}
