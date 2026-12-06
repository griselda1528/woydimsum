import writeXlsxFile from 'write-excel-file/node';
import { formatPeriod, paymentLabel, sourceLabel } from './format';
import type { Report } from './store';

export const REPORT_TITLES = { all: 'Laporan keuangan', sales: 'Laporan penjualan', expenses: 'Laporan pengeluaran' };

type Value = string | number | Date | null;
const MONEY = '#,##0';

/** Excel tidak mengenal zona waktu, jadi jam WIB ditulis apa adanya. */
const wallClock = (date: Date) => new Date(date.getTime() + 7 * 60 * 60 * 1000);

/** Teks selalu bertipe String: catatan yang diawali "=" tidak boleh dijalankan Excel sebagai rumus. */
function cell(value: Value, bold = false, dateFormat = 'dd/mm/yyyy hh:mm') {
    const style = bold ? { fontWeight: 'bold' as const } : {};
    if (value === null || value === '') return null;
    if (value instanceof Date) return { ...style, value, type: Date, format: dateFormat };
    if (typeof value === 'number') return { ...style, value, type: Number, format: MONEY };
    return { ...style, value, type: String };
}

const header = (labels: string[]) => labels.map((value) => ({ value, type: String, fontWeight: 'bold' as const, textColor: '#FFFFFF', backgroundColor: '#BE009E' }));

export async function reportToXlsx(report: Report, business: string): Promise<Buffer> {
    const sheet = (name: string, widths: number[], rows: unknown[][]) => ({
        sheet: name,
        columns: widths.map((width) => ({ width })),
        data: [
            [{ value: `${business} - ${REPORT_TITLES[report.type]}`, type: String, fontWeight: 'bold' as const, fontSize: 14 }],
            [{ value: formatPeriod(report.from, report.to, true), type: String }],
            [null],
            ...rows,
        ],
    });
    const sheets = [];

    if (report.sales && report.expenses) {
        sheets.push(sheet('Ringkasan', [24, 20], [
            [cell('Omzet'), cell(report.revenue)],
            [cell('Pengeluaran'), cell(report.spending)],
            [cell('Perkiraan laba', true), cell(report.revenue - report.spending, true)],
            [cell('Jumlah transaksi'), cell(report.sales.length)],
        ]));
    }

    if (report.sales) {
        const total = (key: 'subtotal' | 'discount' | 'additionalCost') => report.sales!.reduce((sum, sale) => sum + sale[key], 0);
        sheets.push(sheet('Penjualan', [28, 18, 48, 14, 18, 14, 12, 16, 14, 32], [
            header(['Nomor', 'Waktu', 'Pesanan', 'Dari', 'Dibayar dengan', 'Subtotal', 'Diskon', 'Biaya tambahan', 'Total', 'Catatan']),
            ...report.sales.map((sale) => [
                sale.transactionNumber, wallClock(sale.soldAt), sale.items.map((item) => `${item.productName} x${item.quantity}`).join(', '),
                sourceLabel(sale.source), paymentLabel(sale.paymentMethod), sale.subtotal, sale.discount, sale.additionalCost, sale.total, sale.notes,
            ].map((value) => cell(value))),
            ['Total', null, null, null, null, total('subtotal'), total('discount'), total('additionalCost'), report.revenue, null].map((value) => cell(value, true)),
        ]));
        sheets.push(sheet('Produk terjual', [40, 12, 18], [
            header(['Produk', 'Jumlah', 'Subtotal']),
            ...report.products.map((product) => [product.name, product.quantity, product.subtotal].map((value) => cell(value))),
            ['Total', report.products.reduce((sum, product) => sum + product.quantity, 0), total('subtotal')].map((value) => cell(value, true)),
        ]));
    }

    if (report.expenses) {
        sheets.push(sheet('Pengeluaran', [14, 22, 44, 18, 16, 32], [
            header(['Tanggal', 'Kategori', 'Untuk apa', 'Dibayar dengan', 'Jumlah', 'Catatan']),
            ...report.expenses.map((expense) => [
                new Date(`${expense.spentAt}T00:00:00Z`), expense.categoryName, expense.description, paymentLabel(expense.paymentMethod), expense.amount, expense.notes,
            ].map((value) => cell(value, false, 'dd/mm/yyyy'))),
            ['Total', null, null, null, report.spending, null].map((value) => cell(value, true)),
        ]));
    }

    return writeXlsxFile(sheets as any, { fontFamily: 'Calibri', fontSize: 11 }).toBuffer();
}

