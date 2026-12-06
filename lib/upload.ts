import type { Db } from '@/db';
import { files } from '@/db/schema';
import { FieldError } from './store';

export const MAX_PHOTO = 2 * 1024 * 1024;
export const MAX_RECEIPT = 3.5 * 1024 * 1024;

/** Jenis file dilihat dari isinya, bukan dari nama atau klaim browser. */
export function detectType(bytes: Uint8Array) {
    const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
    if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png';
    if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
    if (ascii(0, 5) === '%PDF-') return 'application/pdf';
    return null;
}

/** Simpan file dari form. Null kalau tidak ada file yang dipilih. */
export async function storeUpload(db: Db, value: FormDataEntryValue | null, field: string, { maxBytes, allowPdf = false, isPrivate = false }: { maxBytes: number; allowPdf?: boolean; isPrivate?: boolean }) {
    if (!(value instanceof File) || value.size === 0) return null;
    if (value.size > maxBytes) throw new FieldError(field, `File terlalu besar, maksimal ${(maxBytes / 1024 / 1024).toLocaleString('id-ID')} MB.`);
    const data = new Uint8Array(await value.arrayBuffer());
    const contentType = detectType(data);
    if (!contentType || (contentType === 'application/pdf' && !allowPdf)) {
        throw new FieldError(field, allowPdf ? 'File harus berupa JPG, PNG, WebP, atau PDF.' : 'File harus berupa foto JPG, PNG, atau WebP.');
    }
    const [file] = await db.insert(files).values({ contentType, data, isPrivate }).returning({ id: files.id });
    return file.id;
}
