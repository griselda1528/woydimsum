import 'server-only';
import { cache } from 'react';
import { getDb } from '@/db';
import { settings } from '@/db/schema';
import { toBusiness } from './whatsapp';

export const getSettings = cache(async () => {
    const [row] = await (await getDb()).select().from(settings).limit(1);
    if (!row) throw new Error('Database belum diisi. Jalankan: npm run db:setup');
    return row;
});

export const getBusiness = cache(async () => toBusiness(await getSettings()));
