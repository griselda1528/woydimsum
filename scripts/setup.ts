/**
 * Siapkan database online: buat/ubah tabel, isi data awal kalau masih kosong, dan buat akun owner pertama.
 * Aman dijalankan berulang. Di Vercel jalan otomatis setiap deploy (script "vercel-build").
 */
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import type { Db } from '../db';
import * as schema from '../db/schema';
import { seed } from '../db/seed';
import { databaseUrl } from '../db/url';
import { ownerSchema, toErrors } from '../lib/validation';

async function main() {
    const url = databaseUrl();
    if (!url) throw new Error('DATABASE_URL atau POSTGRES_URL belum diatur.');

    let owner;
    if (process.env.OWNER_EMAIL || process.env.OWNER_PASSWORD) {
        const parsed = ownerSchema.safeParse({ email: process.env.OWNER_EMAIL ?? '', password: process.env.OWNER_PASSWORD ?? '' });
        if (!parsed.success) throw new Error(`OWNER_EMAIL / OWNER_PASSWORD: ${Object.values(toErrors(parsed.error)).join(' ')}`);
        owner = parsed.data;
    }

    const client = postgres(url, { prepare: false, max: 1, onnotice: () => {} });
    try {
        const db = drizzle(client, { schema });
        await migrate(db, { migrationsFolder: 'db/migrations' });
        await seed(db as unknown as Db, owner);
        const [{ count }] = await client`select count(*)::int as count from users`;
        console.log('Database siap.');
        if (count === 0) console.warn('PERHATIAN: belum ada akun owner. Isi OWNER_EMAIL dan OWNER_PASSWORD lalu deploy ulang.');
    } finally {
        await client.end();
    }
}

main().catch((error) => {
    console.error(`Gagal menyiapkan database: ${error.message}`);
    process.exit(1);
});
