import { hashPassword } from '../lib/password';
import type { Db } from './index';
import { categories, expenseCategories, products, settings, users } from './schema';

const menu = [
    { name: 'Dimsum Mentai', slug: 'dimsum-mentai', items: [
        ['Dimsum Original Mentai', 'dimsum-original-mentai', 25000, 'dimsum-original', true, 'Dimsum kukus lembut disiram saus mentai gurih khas Woyy Dimsum, di-torch harum dengan nori flakes + sambal chili oil.'],
        ['Dimsum Mix Mentai', 'dimsum-mix-mentai', 27000, 'dimsum-mix', true, 'Perpaduan kombinasi varian dimsum mentai spesial dengan taburan keju leleh dan herbs harum + chili oil.'],
        ['Dimsum Keju Mentai', 'dimsum-keju-mentai', 30000, 'dimsum-keju', true, 'Dimsum mentai premium dengan double cheese slice torched meleleh, gurih, creamy, mantep puoll!'],
    ] },
    { name: 'Dimsum Goreng', slug: 'dimsum-goreng', items: [
        ['Dimsum Goreng Keju', 'dimsum-goreng-keju', 23000, 'dimsum-goreng-keju', true, 'Dimsum goreng krispi isi keju lumer (isi 3 pcs) disajikan hangat dengan saus Bangkok pedas manis segar.'],
    ] },
    { name: 'Sharing & Party', slug: 'sharing-party', items: [
        ['Dimsum Party Tray', 'dimsum-party-tray', 60000, 'dimsum-party', false, 'Paket tray aluminium medium isi banyak berlapis mentai torched & keju, pas untuk kumpul teman / acara spesial.'],
        ['Dimsum Family Tray (16 pcs)', 'dimsum-family-tray', 100000, 'dimsum-family', false, 'Dimsum porsi besar 16 pcs susun 4x4 penuh saus mentai gurih, 4 sudut keju slice, dan herbs. Puas untuk keluarga!'],
    ] },
    { name: 'Custom & Birthday', slug: 'custom-birthday', items: [
        ['Dimsum Mentai Birthday Custom Tray', 'dimsum-birthday-custom-tray', 125000, 'dimsum-birthday-custom', false, 'Tart dimsum mentai custom dengan tulisan nama/ucapan keju (misal: SWEET SEVENTEEN), box jendela eksklusif, topper Happy Birthday & lilin.'],
        ['Dimsum Birthday Tower 2-Tier', 'dimsum-birthday-tower', 150000, 'dimsum-birthday-tower', false, 'Susunan 2 tingkat dimsum mentai cake dengan pita ungu cantik, crown topper gold Happy B-Day, sumpit, lilin & chili oil cup.'],
    ] },
] as const;

/**
 * Isi data awal. Hanya mengisi yang masih kosong: produk yang sudah dihapus owner tidak muncul lagi,
 * dan pengaturan atau password yang sudah diganti tidak ditimpa.
 */
export async function seed(db: Db, owner?: { email: string; password: string }) {
    await db.transaction(async (tx) => {
        const fresh = await tx.insert(settings).values({
            id: 1,
            businessName: 'WOYY !! DIMSUM MENTAI',
            whatsappNumber: '6285855103259',
            address: 'Jl. Indragiri 4E, Surabaya',
            serviceArea: 'Surabaya & sekitarnya',
            operatingHours: 'Setiap Hari, 10.00 - 21.00 WIB',
            fulfillmentInfo: 'Take away atau makan di tempat. Mau diantar? Tanya lewat WhatsApp. Terima pesanan partai & birthday tart.',
        }).onConflictDoNothing().returning({ id: settings.id });

        if (fresh.length > 0) {
            await tx.insert(expenseCategories).values(['Bahan baku', 'Packaging', 'Operasional', 'Transportasi', 'Lainnya'].map((name) => ({ name }))).onConflictDoNothing();
            for (const [index, { items, ...category }] of menu.entries()) {
                const [{ id }] = await tx.insert(categories).values({ ...category, sortOrder: index }).returning({ id: categories.id });
                await tx.insert(products).values(items.map(([name, slug, price, photo, isBestSeller, description]) => ({
                    categoryId: id, name, slug, price, description, isBestSeller, imageUrl: `/images/products/${photo}.webp`,
                })));
            }
        }
    });

    if (owner && (await db.select({ id: users.id }).from(users).limit(1)).length === 0) {
        await db.insert(users).values({
            name: 'Owner WOYY DIMSUM',
            email: owner.email.trim().toLowerCase(),
            passwordHash: await hashPassword(owner.password),
        }).onConflictDoNothing();
    }
}
