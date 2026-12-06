/**
 * Buat akun owner, atau ganti passwordnya kalau lupa.
 * Pakai: OWNER_EMAIL=... OWNER_PASSWORD=... npm run owner   (tambahkan DATABASE_URL untuk database online)
 */
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { sessions, users } from '../db/schema';
import { hashPassword } from '../lib/password';
import { ownerSchema, toErrors } from '../lib/validation';

async function main() {
    const parsed = ownerSchema.safeParse({ email: process.env.OWNER_EMAIL ?? '', password: process.env.OWNER_PASSWORD ?? '' });
    if (!parsed.success) throw new Error(`Isi OWNER_EMAIL dan OWNER_PASSWORD. ${Object.values(toErrors(parsed.error)).join(' ')}`);

    const { email, password } = parsed.data;
    const db = await getDb();
    const passwordHash = await hashPassword(password);
    const [user] = await db.insert(users).values({ name: 'Owner', email, passwordHash })
        .onConflictDoUpdate({ target: users.email, set: { passwordHash } }).returning();
    await db.delete(sessions).where(eq(sessions.userId, user.id));
    console.log(`Akun owner siap: ${email}`);
}

main().then(() => process.exit(0), (error) => {
    console.error(error.message);
    process.exit(1);
});
