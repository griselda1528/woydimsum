/** "0858-5510-3259" / "+62 858..." / "858..." -> "6285855103259". Null kalau tidak valid. */
export function toWaNumber(raw: string | null | undefined) {
    let digits = String(raw ?? '').replace(/\D/g, '');
    if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
    else if (digits.startsWith('8')) digits = `62${digits}`;
    return /^62\d{8,13}$/.test(digits) ? digits : null;
}

/** "6285855103259" -> "0858 5510 3259" */
export function formatWaDisplay(number: string | null) {
    return number ? `0${number.slice(2)}`.replace(/(\d{4})(?=\d)/g, '$1 ').trim() : '';
}

export const waLink = (number: string | null, text: string) =>
    number ? `https://api.whatsapp.com/send?phone=${number}&text=${encodeURIComponent(text)}` : null;

export type Settings = {
    businessName: string;
    whatsappNumber: string;
    whatsappMessage: string | null;
    address: string | null;
    serviceArea: string | null;
    operatingHours: string | null;
    fulfillmentInfo: string | null;
};

/** Data toko siap tampil. Kalau nomor WA tidak valid, semua link WA bernilai null (tombolnya disembunyikan). */
export function toBusiness(settings: Settings) {
    const name = settings.businessName;
    const waNumber = toWaNumber(settings.whatsappNumber);
    const address = settings.address?.trim() || '';

    return {
        name,
        waNumber,
        waDisplay: formatWaDisplay(waNumber),
        orderGreeting: settings.whatsappMessage?.trim() || `Halo ${name}, saya mau pesan:`,
        inquiryUrl: waLink(waNumber, settings.whatsappMessage?.trim() || `Halo ${name}, saya mau tanya menu dan pemesanan dimsum.`),
        address,
        serviceArea: settings.serviceArea?.trim() || '',
        operatingHours: settings.operatingHours?.trim() || '',
        fulfillmentInfo: settings.fulfillmentInfo?.trim() || '',
        mapsUrl: address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : null,
    };
}

export type Business = ReturnType<typeof toBusiness>;
