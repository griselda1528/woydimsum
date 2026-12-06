# WOYY !! Dimsum Mentai

Katalog dimsum, pemesanan lewat WhatsApp, dan pencatatan keuangan untuk owner.

Next.js 16 (App Router), React 19, Tailwind CSS 4, Drizzle ORM, Postgres.

## Jalankan di laptop

Butuh Node.js 22 ke atas. Tidak perlu memasang database.

```bash
npm install
npm run dev
```

Buka http://localhost:8085. Owner masuk di `/login` dengan `owner@example.com` / `password` (hanya ada di laptop).

Tanpa `DATABASE_URL`, web memakai Postgres tertanam yang datanya ada di folder `.data`. Hapus folder itu untuk kembali ke data awal. Jangan jalankan dua proses (`dev` dan `start`) bersamaan di folder data yang sama.

## Pasang di internet (GitHub, Supabase, Vercel)

Ketiganya punya paket gratis. Pakai akun sendiri.

### 1. Simpan kode di GitHub

Buat repo kosong di GitHub (tanpa README), lalu jalankan di folder ini:

```bash
git init -b main
git add .
git commit -m "Website WOYY Dimsum"
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

### 2. Buat database di Supabase

1. Buat project baru di [Supabase](https://supabase.com), region Singapore. Untuk password database, pakai huruf dan angka saja supaya tidak merusak alamatnya.
2. Buka **Connect > Transaction pooler** dan salin alamatnya (port 6543).
3. Ganti `[YOUR-PASSWORD]` di alamat itu dengan password database.

### 3. Pasang di Vercel

1. Di [Vercel](https://vercel.com), pilih **Add New > Project** dan impor repo dari langkah 1.
2. Sebelum menekan Deploy, isi **Environment Variables**:

   | Nama | Isi |
   |---|---|
   | `DATABASE_URL` | alamat dari langkah 2 |
   | `OWNER_EMAIL` | email untuk login owner |
   | `OWNER_PASSWORD` | password owner, minimal 8 karakter |

3. Tekan **Deploy**. Tabel, menu awal, dan akun owner dibuat otomatis.
4. Buka `/login` di alamat web yang baru dan coba masuk.

Setelah berhasil masuk, hapus `OWNER_EMAIL` dan `OWNER_PASSWORD` dari Vercel (keduanya; kalau hanya satu, deploy berikutnya gagal). Akun owner hanya dibuat kalau belum ada, jadi mengubah variabel itu tidak mengganti password; gantilah di **Lainnya > Akun saya**.

### Memperbarui web

Setiap `git push` ke `main` otomatis dipasang oleh Vercel. Setiap deploy menjalankan `npm run db:setup`, yang aman diulang: data yang sudah diubah owner tidak ditimpa. Preview deployment memakai database yang sama kecuali `DATABASE_URL` untuk Preview diisi berbeda.

Kalau database dibuat lewat integrasi Supabase di Vercel, `DATABASE_URL` boleh kosong; alamatnya diambil dari `POSTGRES_URL`.

### Lupa password owner

```bash
DATABASE_URL="..." OWNER_EMAIL="email@toko.com" OWNER_PASSWORD="password-baru" npm run owner
```

Di PowerShell, isi dulu dengan `$env:DATABASE_URL="..."` dan seterusnya.

## Perintah

| Perintah | Guna |
|---|---|
| `npm test` | tes otomatis (memakai database sementara di memori) |
| `npm run typecheck` | cek tipe |
| `npm run build` | build production |
| `npm run db:generate` | buat file migrasi setelah mengubah `db/schema.ts` |

## Yang perlu diketahui

- Pesanan WhatsApp tidak otomatis jadi transaksi; owner mencatatnya di **Catat penjualan**.
- Semua nominal dalam rupiah bulat dan semua jam memakai WIB.
- Foto produk dan nota dikecilkan di browser lalu disimpan di database. Nota hanya bisa dibuka owner.
- Laporan Excel/PDF ada di Ringkasan, Penjualan, dan Pengeluaran. PDF maksimal 1.000 baris.
- Foto asli dari toko ada di `assets/` (tidak ikut dipasang).

## Susunan folder

| Folder | Isi |
|---|---|
| `app/(shop)` | halaman pelanggan |
| `app/owner` | halaman owner |
| `app/actions.ts` | semua aksi simpan/hapus |
| `lib/store.ts` | query database |
| `lib/validation.ts` | aturan isian form |
| `db/` | skema, migrasi, dan data awal |
