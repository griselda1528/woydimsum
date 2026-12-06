import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { files } from '@/db/schema';
import { getUser } from '@/lib/session';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const notFound = () => new Response('Tidak ditemukan', { status: 404 });
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return notFound();

    const [file] = await (await getDb()).select().from(files).where(eq(files.id, id));
    // Nota hanya untuk owner.
    if (!file || (file.isPrivate && !(await getUser()))) return notFound();

    return new Response(new Uint8Array(file.data), {
        headers: {
            'Content-Type': file.contentType,
            'Content-Disposition': 'inline',
            'Cache-Control': file.isPrivate ? 'private, no-store' : 'public, max-age=31536000, s-maxage=31536000, immutable',
        },
    });
}
