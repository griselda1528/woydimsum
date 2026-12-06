# Tutorial Pasang Web WOYY Dimsum

Ikuti urutannya dari atas. Kira-kira 20 menit.

**Yang perlu disiapkan:**

- Laptop dengan **Node.js 22 atau lebih baru** ([nodejs.org](https://nodejs.org), pilih versi LTS)
- Akun **Supabase** (tempat menyimpan data)
- Akun **Vercel** (tempat webnya online)

> Pakai akun yang nanti memang memegang web ini. Kalau web ini punya klien, pakai akun klien.

---

## Persiapan di laptop klien

Bagian ini untuk memasang langsung di laptop klien, tanpa membawa laptop sendiri. Total waktunya sekitar 30 sampai 45 menit.

**Sebelum berangkat:**

- Kirim file ZIP ini ke WhatsApp atau Google Drive-mu sendiri, supaya bisa diunduh di laptop klien. Jangan kirim ke grup, karena di dalamnya ada `LOGIN-OWNER.txt`.
- Minta klien menyiapkan laptop yang tersambung internet.
- Minta klien menyiapkan **email toko yang bisa dibuka saat itu juga**. Supabase dan Vercel mengirim email verifikasi saat membuat akun.

**Di tempat klien:**

1. **Install Node.js:** buka [nodejs.org](https://nodejs.org), unduh versi **LTS**, lalu install dengan menekan Next sampai selesai. Mungkin Windows meminta izin admin.
2. **Ekstrak ZIP:** unduh file ZIP-nya, klik kanan, pilih **Extract All**, lalu buka folder hasilnya. Jangan menjalankan apa pun dari dalam ZIP yang belum diekstrak.
3. **Buat akun:** bantu klien membuat akun di [supabase.com](https://supabase.com) dan [vercel.com](https://vercel.com) dengan email toko, lalu login di browser laptop klien.
4. **Lanjut ke Langkah 1** di bawah dan ikuti sampai Langkah 5.
5. **Tes bersama klien:** buka web, coba pesan satu menu sampai WhatsApp terbuka (tidak perlu dikirim), lalu login owner dan minta klien mengganti password-nya.
6. **Sebelum pulang:** kalau kamu sempat login dengan akunmu sendiri di laptop klien (email, WhatsApp, Drive, Vercel), logout semuanya.

Di laptop klien **tidak perlu** menjalankan `npm install` untuk web ini. Proses build-nya berjalan di server Vercel.

---

## Langkah 1: Buat database di Supabase

1. Masuk ke [supabase.com](https://supabase.com), lalu tekan **New project**.
2. Isi formnya:
   - **Name:** bebas, misalnya `woydimsum`
   - **Database Password:** buat password **huruf dan angka saja**, tanpa simbol. **Catat password ini**, nanti dipakai lagi.
   - **Region:** pilih **Singapore** (paling dekat dengan Indonesia)
3. Tekan **Create new project**, lalu tunggu sampai selesai (1 sampai 2 menit).

## Langkah 2: Isi tabel dan data awal

1. Di menu kiri Supabase, buka **SQL Editor**.
2. Tekan **New query**.
3. Di folder web ini, buka file **`supabase/database.sql`** pakai Notepad atau VS Code.
4. Salin **semua isinya** (Ctrl+A, lalu Ctrl+C), tempel di SQL Editor (Ctrl+V).
5. Tekan **Run**. Kalau muncul **Success**, berarti berhasil.

Sekarang database sudah berisi semua tabel, 8 menu, pengaturan toko, dan akun owner.

> Cukup dijalankan **sekali**. Kalau dijalankan lagi akan muncul error "already exists". Itu tandanya datanya sudah ada, jadi abaikan saja.

## Langkah 3: Salin alamat database

1. Di Supabase, tekan tombol **Connect** di bagian atas halaman project.
2. Cari bagian **Transaction pooler** (yang port-nya **6543**), lalu salin alamatnya. Bentuknya kira-kira begini:

   ```
   postgresql://postgres.abcdefgh:[YOUR-PASSWORD]@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres
   ```

3. Tempel di Notepad, lalu ganti `[YOUR-PASSWORD]` (termasuk tanda kurung siku) dengan password dari Langkah 1.

Alamat ini dipakai di Langkah 4. Jangan dibagikan ke orang lain, karena siapa pun yang punya alamat ini bisa membuka datanya.

## Langkah 4: Online-kan web di Vercel

Semua perintah di bawah diketik di **terminal**. Caranya: buka folder web ini, klik kolom alamat di atas File Explorer, ketik `cmd`, lalu tekan Enter. Terminal yang muncul sudah berada di folder ini.

> Pakai `cmd` seperti di atas, **jangan PowerShell**. Windows kadang memblokir perintah `vercel` di PowerShell.

**1. Pasang alat Vercel** (sekali saja per laptop):

```
npm install -g vercel
```

**2. Masuk ke akun Vercel:**

```
vercel login
```

Ikuti petunjuknya, nanti browser terbuka untuk login.

> **Kalau nomor 1 gagal** atau perintah `vercel` tidak dikenali: ketik `npx vercel` sebagai ganti `vercel` di setiap perintah, misalnya `npx vercel login`. Cara ini tidak perlu install apa pun. Kalau ditanya `Ok to proceed?`, ketik `y` lalu Enter.

> Sudah pernah login dengan akun lain? Jalankan `vercel logout` dulu, lalu `vercel login` dengan akun yang benar.

**3. Buat project di Vercel:**

```
vercel link --yes --project woydimsum-toko
```

`woydimsum-toko` boleh diganti nama lain. Nama ini jadi bagian alamat webnya, misalnya `woydimsum-toko.vercel.app`.

> Kalau nama itu sudah ada di akun Vercel-mu, web lama itu yang akan tertimpa. Pakai nama yang belum pernah dipakai.

**4. Simpan alamat database di Vercel:**

```
vercel env add DATABASE_URL production
```

Waktu diminta mengisi nilainya, tempel alamat dari Langkah 3 (klik kanan untuk menempel di terminal), lalu tekan Enter. Kalau ada pertanyaan lain, tekan Enter saja.

**5. Online-kan:**

```
vercel deploy --prod
```

Tunggu 1 sampai 3 menit. Kalau berhasil, muncul tulisan **Production** atau **Aliased** dengan alamat webnya, misalnya `https://woydimsum-toko.vercel.app`. Buka alamat itu dan web sudah bisa dipakai.

## Langkah 5: Masuk sebagai owner

1. Buka alamat web, lalu tambahkan `/login` di belakangnya. Contoh: `https://woydimsum-toko.vercel.app/login`
2. Email dan password ada di file **`LOGIN-OWNER.txt`**.
3. Setelah masuk, langsung ganti password di **Lainnya > Akun saya**.
4. Cek nomor WhatsApp, alamat, dan jam buka di **Lainnya > Pengaturan toko**.

Selesai!

---

## Mengubah web nanti

Setelah kodenya diubah, buka terminal di folder ini lagi dan jalankan:

```
vercel deploy --prod
```

Data di database **tidak hilang** saat deploy ulang.

## Coba di laptop (tidak wajib)

```
npm install
npm run dev
```

Lalu buka http://localhost:8085.

- Kalau `DATABASE_URL` di file `.env` **kosong**, web memakai database sementara di laptop. Login-nya `owner@example.com` dengan password `password`.
- Kalau `DATABASE_URL` diisi alamat dari Langkah 3, web di laptop memakai data yang **sama** dengan web online. Hati-hati, perubahan di laptop ikut mengubah data asli.

## Kalau ada masalah

| Yang muncul | Artinya | Cara memperbaiki |
|---|---|---|
| `DATABASE_URL atau POSTGRES_URL belum diatur` | Vercel belum punya alamat database | Ulangi Langkah 4 nomor 4, lalu `vercel deploy --prod` lagi |
| `password authentication failed` | Password di alamat database salah | Cek bagian `[YOUR-PASSWORD]` sudah diganti dengan benar, lalu simpan ulang di Vercel: `vercel env add DATABASE_URL production --force` |
| `already exists` saat Run SQL | SQL sudah pernah dijalankan | Tidak perlu apa-apa |
| Tidak bisa login owner | Email atau password salah | Cek `LOGIN-OWNER.txt`, perhatikan huruf besar dan kecil |
| `'vercel' is not recognized` | Alat Vercel belum terpasang, atau terminal dibuka sebelum install | Tutup lalu buka lagi terminalnya, atau pakai `npx vercel` |
| `'npm' is not recognized` | Node.js belum terpasang, atau terminal dibuka sebelum install | Install Node.js, lalu tutup dan buka lagi terminalnya |
| Web lama terbuka sekali, lalu error | Database Supabase gratis dijeda karena lama tidak dipakai | Buka supabase.com, pilih project-nya, lalu tekan **Restore** |

## Penting

- **Jangan bagikan** file `.env`, `LOGIN-OWNER.txt`, dan alamat database ke orang lain.
- Paket gratis Vercel (Hobby) ditujukan untuk pemakaian pribadi. Kalau web dipakai untuk jualan sungguhan, pertimbangkan paket **Pro** di Vercel.
