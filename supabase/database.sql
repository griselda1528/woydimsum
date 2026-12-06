-- WOYY !! Dimsum Mentai: tabel dan data awal untuk Supabase.
-- Jalankan SEKALI di project Supabase yang masih kosong: SQL Editor > New query > tempel semua isi file ini > Run.
-- Isinya: semua tabel, 8 menu, 4 kategori, pengaturan toko, kategori pengeluaran, dan 1 akun owner.
-- Password owner ada di LOGIN-OWNER.txt. Tabel memakai Row Level Security, jadi tidak terbuka lewat API publik Supabase.

BEGIN;

CREATE TABLE "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);

ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "expense_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "expense_categories_name_unique" UNIQUE("name")
);

ALTER TABLE "expense_categories" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "expenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"expense_category_id" integer NOT NULL,
	"spent_at" date NOT NULL,
	"description" text NOT NULL,
	"amount" integer NOT NULL,
	"payment_method" text NOT NULL,
	"receipt_file_id" uuid,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "expenses" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content_type" text NOT NULL,
	"data" "bytea" NOT NULL,
	"is_private" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "files" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "login_attempts" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"reset_at" timestamp with time zone NOT NULL
);

ALTER TABLE "login_attempts" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_id" integer NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"price" integer NOT NULL,
	"image_url" text,
	"is_available" boolean DEFAULT true NOT NULL,
	"is_best_seller" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_slug_unique" UNIQUE("slug")
);

ALTER TABLE "products" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "sale_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"sale_id" integer NOT NULL,
	"product_id" integer,
	"product_name" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price" integer NOT NULL,
	"subtotal" integer NOT NULL
);

ALTER TABLE "sale_items" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "sales" (
	"id" serial PRIMARY KEY NOT NULL,
	"transaction_number" text NOT NULL,
	"sold_at" timestamp with time zone NOT NULL,
	"source" text NOT NULL,
	"status" text DEFAULT 'completed' NOT NULL,
	"subtotal" integer NOT NULL,
	"discount" integer DEFAULT 0 NOT NULL,
	"additional_cost" integer DEFAULT 0 NOT NULL,
	"total" integer NOT NULL,
	"payment_method" text NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sales_transaction_number_unique" UNIQUE("transaction_number")
);

ALTER TABLE "sales" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);

ALTER TABLE "sessions" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"business_name" text NOT NULL,
	"whatsapp_number" text NOT NULL,
	"whatsapp_message" text,
	"address" text,
	"service_area" text,
	"operating_hours" text,
	"fulfillment_info" text
);

ALTER TABLE "settings" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_expense_category_id_expense_categories_id_fk" FOREIGN KEY ("expense_category_id") REFERENCES "public"."expense_categories"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_receipt_file_id_files_id_fk" FOREIGN KEY ("receipt_file_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_sale_id_sales_id_fk" FOREIGN KEY ("sale_id") REFERENCES "public"."sales"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "expenses_spent_at_index" ON "expenses" USING btree ("spent_at");
CREATE INDEX "sale_items_sale_id_index" ON "sale_items" USING btree ("sale_id");
CREATE INDEX "sales_sold_at_index" ON "sales" USING btree ("sold_at");

-- Catatan versi tabel, supaya web tidak membuat ulang tabel saat deploy.
CREATE SCHEMA IF NOT EXISTS drizzle;
CREATE TABLE IF NOT EXISTS drizzle."__drizzle_migrations" (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint);
INSERT INTO drizzle."__drizzle_migrations" ("id", "hash", "created_at") VALUES
    ('1', '16e23ad6b19e9053fced8f8714428c44b6ddd9316a50329905f7fe47be308c9a', '1796233619576');

INSERT INTO "settings" ("id", "business_name", "whatsapp_number", "whatsapp_message", "address", "service_area", "operating_hours", "fulfillment_info") VALUES
    ('1', 'WOYY !! DIMSUM MENTAI', '6285855103259', NULL, 'Jl. Indragiri 4E, Surabaya', 'Surabaya & sekitarnya', 'Setiap Hari, 10.00 - 21.00 WIB', 'Take away atau makan di tempat. Mau diantar? Tanya lewat WhatsApp. Terima pesanan partai & birthday tart.');

INSERT INTO "categories" ("id", "name", "slug", "description", "is_active", "sort_order") VALUES
    ('1', 'Dimsum Mentai', 'dimsum-mentai', NULL, 'true', '0'),
    ('2', 'Dimsum Goreng', 'dimsum-goreng', NULL, 'true', '1'),
    ('3', 'Sharing & Party', 'sharing-party', NULL, 'true', '2'),
    ('4', 'Custom & Birthday', 'custom-birthday', NULL, 'true', '3');

INSERT INTO "products" ("id", "category_id", "name", "slug", "description", "price", "image_url", "is_available", "is_best_seller", "created_at") VALUES
    ('1', '1', 'Dimsum Original Mentai', 'dimsum-original-mentai', 'Dimsum kukus lembut disiram saus mentai gurih khas Woyy Dimsum, di-torch harum dengan nori flakes + sambal chili oil.', '25000', '/images/products/dimsum-original.webp', 'true', 'true', '2026-12-06 06:52:18.377+00'),
    ('2', '1', 'Dimsum Mix Mentai', 'dimsum-mix-mentai', 'Perpaduan kombinasi varian dimsum mentai spesial dengan taburan keju leleh dan herbs harum + chili oil.', '27000', '/images/products/dimsum-mix.webp', 'true', 'true', '2026-12-06 06:52:18.377+00'),
    ('3', '1', 'Dimsum Keju Mentai', 'dimsum-keju-mentai', 'Dimsum mentai premium dengan double cheese slice torched meleleh, gurih, creamy, mantep puoll!', '30000', '/images/products/dimsum-keju.webp', 'true', 'true', '2026-12-06 06:52:18.377+00'),
    ('4', '2', 'Dimsum Goreng Keju', 'dimsum-goreng-keju', 'Dimsum goreng krispi isi keju lumer (isi 3 pcs) disajikan hangat dengan saus Bangkok pedas manis segar.', '23000', '/images/products/dimsum-goreng-keju.webp', 'true', 'true', '2026-12-06 06:52:18.377+00'),
    ('5', '3', 'Dimsum Party Tray', 'dimsum-party-tray', 'Paket tray aluminium medium isi banyak berlapis mentai torched & keju, pas untuk kumpul teman / acara spesial.', '60000', '/images/products/dimsum-party.webp', 'true', 'false', '2026-12-06 06:52:18.377+00'),
    ('6', '3', 'Dimsum Family Tray (16 pcs)', 'dimsum-family-tray', 'Dimsum porsi besar 16 pcs susun 4x4 penuh saus mentai gurih, 4 sudut keju slice, dan herbs. Puas untuk keluarga!', '100000', '/images/products/dimsum-family.webp', 'true', 'false', '2026-12-06 06:52:18.377+00'),
    ('7', '4', 'Dimsum Mentai Birthday Custom Tray', 'dimsum-birthday-custom-tray', 'Tart dimsum mentai custom dengan tulisan nama/ucapan keju (misal: SWEET SEVENTEEN), box jendela eksklusif, topper Happy Birthday & lilin.', '125000', '/images/products/dimsum-birthday-custom.webp', 'true', 'false', '2026-12-06 06:52:18.377+00'),
    ('8', '4', 'Dimsum Birthday Tower 2-Tier', 'dimsum-birthday-tower', 'Susunan 2 tingkat dimsum mentai cake dengan pita ungu cantik, crown topper gold Happy B-Day, sumpit, lilin & chili oil cup.', '150000', '/images/products/dimsum-birthday-tower.webp', 'true', 'false', '2026-12-06 06:52:18.377+00');

INSERT INTO "expense_categories" ("id", "name") VALUES
    ('1', 'Bahan baku'),
    ('2', 'Packaging'),
    ('3', 'Operasional'),
    ('4', 'Transportasi'),
    ('5', 'Lainnya');

INSERT INTO "users" ("id", "name", "email", "password_hash", "created_at") VALUES
    ('1', 'Owner WOYY DIMSUM', 'owner@woydimsum.com', 'cb999707f467a918ac1d3cc610bff2c7:016b616000f3d34b5df065de72c7e6872132f0a2148ca7d365f5d405610e931b13df4e5da3d6910b2023ad693907289347c4e08220b7515b83fd029dce054e24', '2026-12-06 06:52:18.527+00');

SELECT setval(pg_get_serial_sequence('"categories"', 'id'), coalesce((SELECT max(id) FROM "categories"), 1), (SELECT max(id) FROM "categories") IS NOT NULL);
SELECT setval(pg_get_serial_sequence('"products"', 'id'), coalesce((SELECT max(id) FROM "products"), 1), (SELECT max(id) FROM "products") IS NOT NULL);
SELECT setval(pg_get_serial_sequence('"expense_categories"', 'id'), coalesce((SELECT max(id) FROM "expense_categories"), 1), (SELECT max(id) FROM "expense_categories") IS NOT NULL);
SELECT setval(pg_get_serial_sequence('"users"', 'id'), coalesce((SELECT max(id) FROM "users"), 1), (SELECT max(id) FROM "users") IS NOT NULL);
SELECT setval(pg_get_serial_sequence('"sales"', 'id'), coalesce((SELECT max(id) FROM "sales"), 1), (SELECT max(id) FROM "sales") IS NOT NULL);
SELECT setval(pg_get_serial_sequence('"sale_items"', 'id'), coalesce((SELECT max(id) FROM "sale_items"), 1), (SELECT max(id) FROM "sale_items") IS NOT NULL);
SELECT setval(pg_get_serial_sequence('"expenses"', 'id'), coalesce((SELECT max(id) FROM "expenses"), 1), (SELECT max(id) FROM "expenses") IS NOT NULL);

COMMIT;
