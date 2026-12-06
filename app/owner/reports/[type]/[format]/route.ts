import { getDb } from '@/db';
import { getSettings } from '@/lib/business';
import { isValidDate } from '@/lib/format';
import { PDF_MAX_ROWS, reportToPdf } from '@/lib/report-pdf';
import { reportToXlsx } from '@/lib/report-xlsx';
import { requireOwner } from '@/lib/session';
import { countReportRows, getReport, REPORT_TYPES, type ReportType } from '@/lib/store';

const FILE_NAMES = { all: 'laporan-keuangan', sales: 'laporan-penjualan', expenses: 'laporan-pengeluaran' };
const CONTENT_TYPES = {
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    pdf: 'application/pdf',
};

export async function GET(request: Request, { params }: { params: Promise<{ type: string; format: string }> }) {
    await requireOwner();
    const { type, format } = await params;
    if (!REPORT_TYPES.includes(type as ReportType) || !(format in CONTENT_TYPES)) return Response.json({ error: 'Laporan tidak ditemukan.' }, { status: 404 });

    const query = new URL(request.url).searchParams;
    const [from, to] = [query.get('from'), query.get('to')];
    if (!isValidDate(from) || !isValidDate(to) || from > to) return Response.json({ error: 'Periodenya tidak benar.' }, { status: 422 });

    const db = await getDb();
    const reportType = type as ReportType;
    if (format === 'pdf' && (await countReportRows(db, reportType, from, to)) > PDF_MAX_ROWS) {
        return Response.json({ error: 'Datanya terlalu banyak untuk PDF. Pilih periode lebih pendek atau pakai Excel.' }, { status: 422 });
    }

    const [report, { businessName }] = await Promise.all([getReport(db, reportType, from, to), getSettings()]);
    const file = await (format === 'pdf' ? reportToPdf(report, businessName) : reportToXlsx(report, businessName));

    return new Response(new Uint8Array(file), {
        headers: {
            'Content-Type': CONTENT_TYPES[format as keyof typeof CONTENT_TYPES],
            'Content-Disposition': `attachment; filename="${FILE_NAMES[reportType]}-${from}-sampai-${to}.${format}"`,
            'Cache-Control': 'private, no-store',
        },
    });
}
