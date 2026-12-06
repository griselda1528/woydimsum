import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, lt, ne, sql } from 'drizzle-orm';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getDb } from '@/db';
import { loginAttempts, sessions, users } from '@/db/schema';

const COOKIE = 'woy_session';
const DAY = 24 * 60 * 60;
const MAX_ATTEMPTS = 5;

// Yang disimpan di database hanya hash-nya, jadi isi tabel sessions tidak bisa dipakai untuk masuk.
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export const getUser = cache(async () => {
    const token = (await cookies()).get(COOKIE)?.value;
    if (!token) return null;
    const db = await getDb();
    const [user] = await db.select({ id: users.id, name: users.name, email: users.email })
        .from(sessions).innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date())));
    return user ?? null;
});

/** Wajib dipanggil di setiap halaman, aksi, dan route owner. */
export async function requireOwner() {
    return (await getUser()) ?? redirect('/login');
}

export async function startSession(userId: number, remember: boolean) {
    const db = await getDb();
    const token = randomBytes(32).toString('base64url');
    const maxAge = remember ? 30 * DAY : DAY / 2;
    await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
    await db.insert(sessions).values({ tokenHash: hash(token), userId, expiresAt: new Date(Date.now() + maxAge * 1000) });
    (await cookies()).set(COOKIE, token, {
        httpOnly: true,
        secure: Boolean(process.env.VERCEL),
        sameSite: 'lax',
        path: '/',
        ...(remember && { maxAge }),
    });
}

export async function endSession() {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (token) await (await getDb()).delete(sessions).where(eq(sessions.tokenHash, hash(token)));
    jar.delete(COOKIE);
}

/** Setelah ganti password, perangkat lain harus masuk lagi. */
export async function endOtherSessions(userId: number) {
    const token = (await cookies()).get(COOKIE)?.value ?? '';
    await (await getDb()).delete(sessions).where(and(eq(sessions.userId, userId), ne(sessions.tokenHash, hash(token))));
}

/** Batasi percobaan login per email dan alamat IP. Mengembalikan kunci, atau null kalau sudah terlalu sering. */
export async function takeLoginAttempt(email: string) {
    const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
    const key = hash(`${email}|${ip}`);
    const now = new Date();
    const resetAt = new Date(now.getTime() + 60_000);
    const db = await getDb();
    await db.delete(loginAttempts).where(lt(loginAttempts.resetAt, now));
    const [attempt] = await db.insert(loginAttempts).values({ key, count: 1, resetAt })
        .onConflictDoUpdate({ target: loginAttempts.key, set: { count: sql`${loginAttempts.count} + 1` } })
        .returning();
    return attempt.count > MAX_ATTEMPTS ? null : key;
}

export const clearLoginAttempts = async (key: string) => (await getDb()).delete(loginAttempts).where(eq(loginAttempts.key, key));
