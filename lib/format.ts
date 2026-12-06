/** Semua tanggal memakai WIB, di server (Vercel = UTC) maupun di browser. */
const TIME_ZONE = 'Asia/Jakarta';
const WIB_OFFSET = '+07:00';

const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const isoTime = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** "2026-12-03" untuk <input type="date">. */
export const toDateInput = (date: Date = new Date()) => isoDate.format(date);

/** "2026-12-03T00:12" untuk <input type="datetime-local">. */
export const toDateTimeInput = (date: Date = new Date()) => `${isoDate.format(date)}T${isoTime.format(date)}`;

/** Isi <input type="datetime-local"> dibaca sebagai jam WIB. */
export const fromDateTimeInput = (value: string) => new Date(`${value.slice(0, 16)}:00${WIB_OFFSET}`);

export const startOfDay = (date: string) => new Date(`${date}T00:00:00${WIB_OFFSET}`);

/** Geser tanggal "YYYY-MM-DD" tanpa terpengaruh zona waktu. */
export function shiftDate(date: string, { days = 0, months = 0, firstOfMonth = false }: { days?: number; months?: number; firstOfMonth?: boolean }) {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1 + months, (firstOfMonth ? 1 : day) + days)).toISOString().slice(0, 10);
}

export function isValidDate(value: unknown): value is string {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** "2026-11-27" -> "27 Nov 2026" */
export function formatDate(value: string, long = false) {
    const [year, month, day] = value.split('-').map(Number);
    const name = MONTHS[month - 1];
    return `${day} ${long ? name : name.slice(0, 3)} ${year}`;
}

export const formatPeriod = (from: string, to: string, long = false) =>
    from === to ? formatDate(from, long) : `${formatDate(from, long)} sampai ${formatDate(to, long)}`;

/** Date/ISO -> "27 Nov 2026, 10.02" */
export function formatDateTime(value: Date | string) {
    const date = new Date(value);
    return `${formatDate(toDateInput(date))}, ${isoTime.format(date).replace(':', '.')}`;
}

export function rupiah(value: number) {
    const digits = Math.abs(Math.round(value)).toString().replace(/\B(?=(\d{3})+$)/g, '.');
    return `${value < 0 ? '-' : ''}Rp ${digits}`;
}

export const SOURCES = { offline: 'Outlet', whatsapp: 'WhatsApp', other: 'Lainnya' } as const;
export const PAYMENTS = { cash: 'Tunai', transfer: 'Transfer / QRIS', other: 'Lainnya' } as const;

export const sourceLabel = (value: string) => SOURCES[value as keyof typeof SOURCES] ?? value;
export const paymentLabel = (value: string) => PAYMENTS[value as keyof typeof PAYMENTS] ?? value;
