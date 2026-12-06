import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Document, Image, Page, renderToBuffer, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { ReactNode } from 'react';
import { formatDate, formatDateTime, formatPeriod, paymentLabel, rupiah, sourceLabel } from './format';
import { REPORT_TITLES } from './report-xlsx';
import type { Report } from './store';

/** PDF disusun di memori; di atas jumlah baris ini lebih cocok Excel. */
export const PDF_MAX_ROWS = 1000;

const plum = '#2e0a28';
const soft = '#6d5068';

const s = StyleSheet.create({
    page: { paddingTop: 36, paddingBottom: 48, paddingHorizontal: 36, fontFamily: 'Helvetica', fontSize: 9, lineHeight: 1.35, color: plum },
    band: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, backgroundColor: '#be009e', color: '#ffffff' },
    title: { fontFamily: 'Helvetica-Bold', fontSize: 17, lineHeight: 1.25 },
    summary: { flexDirection: 'row', marginTop: 16 },
    value: { marginVertical: 2, fontFamily: 'Helvetica-Bold', fontSize: 15, lineHeight: 1.3 },
    h2: { marginTop: 20, marginBottom: 4, fontFamily: 'Helvetica-Bold', fontSize: 12.5, lineHeight: 1.3 },
    row: { flexDirection: 'row', gap: 10, paddingVertical: 5, borderBottomWidth: 0.5, borderBottomColor: '#ecdfe9' },
    head: { flexDirection: 'row', gap: 10, paddingVertical: 5, borderBottomWidth: 1.2, borderBottomColor: plum, fontFamily: 'Helvetica-Bold' },
    total: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, marginTop: -0.5, borderTopWidth: 1.2, borderTopColor: plum, fontFamily: 'Helvetica-Bold', fontSize: 10.5, lineHeight: 1.3 },
    soft: { color: soft },
    footer: { position: 'absolute', bottom: 22, right: 36, fontSize: 8, color: soft },
});

/** Font bawaan PDF hanya punya huruf Latin; emoji dan sejenisnya dibuang supaya tidak jadi karakter aneh. */
const clean = (value: string) => value.replace(/[^\n\x20-\x7E -ÿ]/g, '').trim();

type Column = { label: string; width?: number; right?: boolean };

function Cells({ columns, values }: { columns: Column[]; values: ReactNode[] }) {
    return columns.map((column, index) => (
        <View key={column.label} style={column.width ? { width: column.width } : { flex: 1 }}>
            {typeof values[index] === 'string' ? <Text style={column.right ? { textAlign: 'right' } : {}}>{values[index]}</Text> : values[index]}
        </View>
    ));
}

function Table({ title, columns, rows, total, empty }: { title: string; columns: Column[]; rows: ReactNode[][]; total?: [string, string]; empty: string }) {
    if (rows.length === 0) return <View><Text style={s.h2}>{title}</Text><Text style={s.soft}>{empty}</Text></View>;
    const last = rows.length - 1;

    return (
        <View>
            <Text style={s.h2} minPresenceAhead={60}>{title}</Text>
            <View style={s.head} fixed><Cells columns={columns} values={columns.map((column) => column.label)} /></View>
            {rows.slice(0, last).map((values, index) => <View key={index} style={s.row} wrap={false}><Cells columns={columns} values={values} /></View>)}
            {/* Baris terakhir dan total selalu di halaman yang sama. */}
            <View wrap={false}>
                <View style={s.row}><Cells columns={columns} values={rows[last]} /></View>
                {total && <View style={s.total}><Text>{total[0]}</Text><Text>{total[1]}</Text></View>}
            </View>
        </View>
    );
}

const Figure = ({ label, value, note }: { label: string; value: string; note?: string }) => (
    <View style={{ flex: 1 }}>
        <Text>{label}</Text>
        <Text style={s.value}>{value}</Text>
        {note && <Text style={s.soft}>{note}</Text>}
    </View>
);

export async function reportToPdf(report: Report, business: string): Promise<Buffer> {
    const logo = await readFile(path.join(process.cwd(), 'public/images/branding/logo-report.jpg'));
    const { sales, expenses, revenue, spending } = report;
    const title = REPORT_TITLES[report.type];

    return renderToBuffer(
        <Document title={`${title} ${report.from} sampai ${report.to}`} author={business} language="id">
            <Page size="A4" style={s.page}>
                <View style={s.band}>
                    <Image src={{ data: logo, format: 'jpg' }} style={{ width: 66 }} />
                    <View>
                        <Text style={s.title}>{title}</Text>
                        <Text>{clean(business)}</Text>
                        <Text>{formatPeriod(report.from, report.to, true)}</Text>
                    </View>
                </View>

                <View style={s.summary}>
                    {sales && <Figure label="Omzet" value={rupiah(revenue)} note={`${sales.length} transaksi`} />}
                    {expenses && <Figure label="Pengeluaran" value={rupiah(spending)} note={`${expenses.length} catatan`} />}
                    {sales && expenses && <Figure label={revenue < spending ? 'Perkiraan rugi' : 'Perkiraan laba'} value={rupiah(Math.abs(revenue - spending))} />}
                </View>

                {sales && (
                    <Table
                        title="Penjualan"
                        empty="Tidak ada penjualan di periode ini."
                        columns={[{ label: 'Waktu', width: 88 }, { label: 'Pesanan' }, { label: 'Dari', width: 50 }, { label: 'Dibayar dengan', width: 76 }, { label: 'Total', width: 72, right: true }]}
                        rows={sales.map((sale) => [
                            formatDateTime(sale.soldAt),
                            <View key="items">
                                <Text>{clean(sale.items.map((item) => `${item.productName} x${item.quantity}`).join(', '))}</Text>
                                {sale.discount > 0 && <Text style={s.soft}>Diskon {rupiah(sale.discount)}</Text>}
                                {sale.additionalCost > 0 && <Text style={s.soft}>Biaya tambahan {rupiah(sale.additionalCost)}</Text>}
                                {sale.notes && <Text style={s.soft}>{clean(sale.notes)}</Text>}
                            </View>,
                            sourceLabel(sale.source), paymentLabel(sale.paymentMethod), rupiah(sale.total),
                        ])}
                        total={['Total penjualan', rupiah(revenue)]}
                    />
                )}
                {sales && sales.length > 0 && (
                    <Table
                        title="Produk terjual"
                        empty=""
                        columns={[{ label: 'Produk' }, { label: 'Jumlah', width: 60, right: true }, { label: 'Subtotal', width: 90, right: true }]}
                        rows={report.products.map((product) => [clean(product.name), String(product.quantity), rupiah(product.subtotal)])}
                    />
                )}
                {expenses && (
                    <Table
                        title="Pengeluaran"
                        empty="Tidak ada pengeluaran di periode ini."
                        columns={[{ label: 'Tanggal', width: 62 }, { label: 'Untuk apa' }, { label: 'Kategori', width: 84 }, { label: 'Dibayar dengan', width: 76 }, { label: 'Jumlah', width: 72, right: true }]}
                        rows={expenses.map((expense) => [
                            formatDate(expense.spentAt),
                            <View key="text"><Text>{clean(expense.description)}</Text>{expense.notes && <Text style={s.soft}>{clean(expense.notes)}</Text>}</View>,
                            clean(expense.categoryName), paymentLabel(expense.paymentMethod), rupiah(expense.amount),
                        ])}
                        total={['Total pengeluaran', rupiah(spending)]}
                    />
                )}

                <Text style={s.footer} fixed render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
            </Page>
        </Document>,
    );
}
