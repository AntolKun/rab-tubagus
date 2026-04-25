# RAB Tubagus Kencana Corporation

Sistem digital untuk membuat, menyimpan, dan mengekspor Rencana Anggaran Biaya (RAB) — penawaran desain & pembangunan fisik. Dibangun ulang dari Excel `master_perhitungan.xlsx` (4 sheet) menjadi web app Next.js.

## Fitur

- **4 jenis kalkulator RAB** sesuai 4 sheet Excel:
  - Perencanaan / Desain (luas > 150 m²)
  - Perencanaan / Desain (luas ≤ 150 m²)
  - Pembangunan Fisik (Modern)
  - Pembangunan Fisik (Klasik)
- **Form dinamis** — kolom (panjang/lebar/tinggi/jumlah lantai) menyesuaikan kategori
- **Auto-kalkulasi** volume & harga sesuai rumus per item
- **Penyimpanan offline di localStorage** — tidak butuh database, langsung jalan di Vercel
- **Auto-generate nomor invoice** format `INV/TKC/[bulan-romawi]/[tahun]/[urutan]`
- **Export PDF** dengan layout mirip contoh penawaran asli (logo, info klien, tabel breakdown, total, terbilang, ketentuan, info bank, footer perusahaan)
- **Daftar RAB** dengan pencarian & filter kategori

## Setup Lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Build untuk Production

```bash
npm run build
npm start
```

## Deploy ke Vercel

1. Push folder ini ke repo GitHub
2. Login ke [vercel.com](https://vercel.com), klik "Add New → Project"
3. Pilih repo, biarkan setting default (Next.js terdeteksi otomatis)
4. Klik **Deploy** — selesai

Karena data disimpan di localStorage browser user, tidak perlu konfigurasi environment variable atau database apapun.

## Struktur Folder

```
app/
  page.tsx              # Daftar RAB
  rab/new/page.tsx      # Form RAB baru
  rab/[id]/page.tsx     # Edit RAB existing
  layout.tsx            # Root layout + header
  globals.css           # Tailwind & styles
components/
  RABEditor.tsx         # Form editor utama
lib/
  categories.ts         # Definisi 4 kategori (sumber: 4 sheet Excel)
  company.ts            # Data perusahaan Tubagus Kencana (hardcode)
  format.ts             # Util format Rupiah, tanggal, terbilang
  pdf.ts                # Generator PDF (jsPDF + autotable)
  storage.ts            # CRUD localStorage
types/
  rab.ts                # TypeScript types + helper kalkulasi
```

## Catatan Pengembangan Lanjutan

- **Logo**: saat ini logo digambar pakai SVG/jsPDF primitives (gedung navy + atap merah + jendela kuning). Untuk pakai logo asli, ganti fungsi `drawLogo()` di `lib/pdf.ts` jadi `pdf.addImage(base64Logo, ...)`.
- **Info perusahaan editable**: pindahkan `lib/company.ts` ke localStorage + bikin halaman `/settings`.
- **Sync antar device**: ganti `lib/storage.ts` dari localStorage → Firestore / Supabase tanpa ubah komponen lain.
- **Multi-user / login**: tambah NextAuth + ubah storage backend.

## Sumber Data Default

Item & rumus default tiap kategori diambil persis dari `master_perhitungan.xlsx`:

| Sheet Excel        | Mapping Kategori          |
| ------------------ | ------------------------- |
| `pernc > 150 m2`   | `perencanaan_gt150`       |
| `pernc < 150 m2`   | `perencanaan_lt150`       |
| `fisik ( modern )` | `fisik_modern`            |
| `fisik ( klasik )` | `fisik_klasik`            |

User bebas tambah, hapus, atau ubah item per dokumen.
