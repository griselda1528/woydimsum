import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const derive = (password: string, salt: Buffer) =>
    new Promise<Buffer>((resolve, reject) => {
        scrypt(password.normalize('NFKC'), salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => (error ? reject(error) : resolve(key)));
    });

export async function hashPassword(password: string) {
    const salt = randomBytes(16);
    return `${salt.toString('hex')}:${(await derive(password, salt)).toString('hex')}`;
}

// Dipakai saat email tidak terdaftar, supaya lama prosesnya sama dan email tidak bisa ditebak.
const DUMMY = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

export async function verifyPassword(password: string, stored: string | undefined) {
    const [salt, key] = (stored ?? DUMMY).split(':');
    const matches = timingSafeEqual(await derive(password, Buffer.from(salt, 'hex')), Buffer.from(key, 'hex'));
    return Boolean(stored) && matches;
}
