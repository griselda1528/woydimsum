import { boolean, customType, date, index, integer, pgTable, serial, text, timestamp, uuid } from 'drizzle-orm/pg-core';

const bytea = customType<{ data: Uint8Array }>({ dataType: () => 'bytea' });
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

// Semua nominal disimpan dalam rupiah bulat.
// enableRLS: tabel tidak bisa dibaca lewat API publik Supabase; web ini menyambung langsung sebagai pemilik tabel.

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    createdAt: createdAt(),
}).enableRLS();

export const sessions = pgTable('sessions', {
    tokenHash: text('token_hash').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}).enableRLS();

export const loginAttempts = pgTable('login_attempts', {
    key: text('key').primaryKey(),
    count: integer('count').notNull(),
    resetAt: timestamp('reset_at', { withTimezone: true }).notNull(),
}).enableRLS();

/** Foto produk dan nota. Disimpan di database supaya tidak perlu layanan file terpisah. */
export const files = pgTable('files', {
    id: uuid('id').primaryKey().defaultRandom(),
    contentType: text('content_type').notNull(),
    data: bytea('data').notNull(),
    isPrivate: boolean('is_private').notNull().default(false),
    createdAt: createdAt(),
}).enableRLS();

export const categories = pgTable('categories', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description'),
    isActive: boolean('is_active').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
}).enableRLS();

export const products = pgTable('products', {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id').notNull().references(() => categories.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description'),
    price: integer('price').notNull(),
    /** "/images/..." untuk foto bawaan, "/files/<id>" untuk foto yang diunggah owner. */
    imageUrl: text('image_url'),
    isAvailable: boolean('is_available').notNull().default(true),
    isBestSeller: boolean('is_best_seller').notNull().default(false),
    createdAt: createdAt(),
}).enableRLS();

export const sales = pgTable('sales', {
    id: serial('id').primaryKey(),
    transactionNumber: text('transaction_number').notNull().unique(),
    soldAt: timestamp('sold_at', { withTimezone: true }).notNull(),
    source: text('source').notNull(),
    status: text('status').notNull().default('completed'),
    subtotal: integer('subtotal').notNull(),
    discount: integer('discount').notNull().default(0),
    additionalCost: integer('additional_cost').notNull().default(0),
    total: integer('total').notNull(),
    paymentMethod: text('payment_method').notNull(),
    notes: text('notes'),
    createdAt: createdAt(),
}, (table) => [index('sales_sold_at_index').on(table.soldAt)]).enableRLS();

/** Nama dan harga disalin saat transaksi, supaya riwayat tidak berubah kalau produknya diubah atau dihapus. */
export const saleItems = pgTable('sale_items', {
    id: serial('id').primaryKey(),
    saleId: integer('sale_id').notNull().references(() => sales.id, { onDelete: 'cascade' }),
    productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
    productName: text('product_name').notNull(),
    quantity: integer('quantity').notNull(),
    unitPrice: integer('unit_price').notNull(),
    subtotal: integer('subtotal').notNull(),
}, (table) => [index('sale_items_sale_id_index').on(table.saleId)]).enableRLS();

export const expenseCategories = pgTable('expense_categories', {
    id: serial('id').primaryKey(),
    name: text('name').notNull().unique(),
}).enableRLS();

export const expenses = pgTable('expenses', {
    id: serial('id').primaryKey(),
    expenseCategoryId: integer('expense_category_id').notNull().references(() => expenseCategories.id, { onDelete: 'restrict' }),
    spentAt: date('spent_at', { mode: 'string' }).notNull(),
    description: text('description').notNull(),
    amount: integer('amount').notNull(),
    paymentMethod: text('payment_method').notNull(),
    receiptFileId: uuid('receipt_file_id').references(() => files.id, { onDelete: 'set null' }),
    notes: text('notes'),
    createdAt: createdAt(),
}, (table) => [index('expenses_spent_at_index').on(table.spentAt)]).enableRLS();

/** Selalu satu baris (id = 1). */
export const settings = pgTable('settings', {
    id: integer('id').primaryKey().default(1),
    businessName: text('business_name').notNull(),
    whatsappNumber: text('whatsapp_number').notNull(),
    whatsappMessage: text('whatsapp_message'),
    address: text('address'),
    serviceArea: text('service_area'),
    operatingHours: text('operating_hours'),
    fulfillmentInfo: text('fulfillment_info'),
}).enableRLS();
