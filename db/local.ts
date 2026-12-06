import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import type { Db } from './index';
import * as schema from './schema';
import { seed } from './seed';

/** Postgres tertanam untuk development dan tes. Tanpa `dir`, data hanya di memori. */
export async function connectLocal(dir?: string): Promise<Db> {
    if (dir) mkdirSync(dir, { recursive: true });
    const db = drizzle(new PGlite(dir), { schema });
    await migrate(db, { migrationsFolder: 'db/migrations' });
    await seed(db as unknown as Db, { email: 'owner@example.com', password: 'password' });
    return db as unknown as Db;
}
