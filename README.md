# Arena Bracket

Aplikasi web manajemen bracket turnamen & tampilan penonton realtime (**live spectator view**) yang dibangun dengan **React 19**, **TypeScript**, **Tailwind CSS v4**, dan **Supabase**.

## Fitur Utama

- **Format Bracket Lengkap**
  - **Single Elimination** (dengan opsi perebutan Juara 3) dan **Double Elimination** (Upper Bracket, Lower Bracket, Grand Final).
  - Mendukung 2–64 peserta dengan auto-BYE & pemangkasan BYE di Lower Bracket.
  - Dua mode penilaian: **Skor Langsung** (`score`) dan **Best-of** (`BO1`, `BO3`, `BO5`, `BO7`) yang dapat disesuaikan per babak (babak awal, semifinal, final, perebutan juara 3).
- **Manajemen Draft & Seeding Instan**
  - Preview bracket langsung saat mode draft.
  - **Drag & Drop** posisi peserta langsung di preview bracket serta tombol **Acak Seeding**.
  - Logo / bendera negara untuk setiap peserta (upload gambar otomatis resize ke WebP atau pilih dari 24 bendera negara).
- **Tampilan ala Liquipedia**
  - Garis konektor SVG ortogonal yang menyambung presisi ke slot tujuan pemenang.
  - Tabel **Klasemen & Urutan Juara** (expandable) serta grid daftar peserta.
  - Daftar turnamen dikelompokkan berdasarkan status (**Ongoing**, **Upcoming**, **Completed**) dengan filter Tier, Format, dan Disiplin.
- **UI Khusus Per Cabang Game (Extensible)**
  - Arsitektur komponen per game di `src/components/games/<nama-game>/`.
  - **Billiard** sudah tersedia lengkap: pilihan disiplin **8-Ball**, **9-Ball**, **10-Ball**, dan **Snooker**, pengaturan *Race to*, nomor meja, skor LIVE per rack, serta pencatatan bola masuk per rack dengan **Drag & Drop** dan riwayat per rack.
  - Cabang game lain disiapkan di katalog game dan akan dibuka bertahap.
- **Realtime Public View & Export**
  - Bagikan link penonton publik (`/b/:slug`) dengan pembaruan skor realtime via **Supabase Realtime**.
  - Export bracket ke **PNG** dan **PDF** (mengikuti tema Light/Dark aktif).
- **Light & Dark Mode**
  - Switch tema dengan animasi transisi *clip-path wipe* menggunakan **View Transitions API**.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, React Router 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), `clsx`, `tailwind-merge`
- **State & Data**: TanStack Query (`@tanstack/react-query`)
- **Backend & Realtime**: Supabase (PostgreSQL, Row Level Security, Realtime, Google OAuth)
- **Export**: `html-to-image`, `jspdf`
- **Tooling**: `pnpm`, `oxlint`, `vitest`

## Struktur Folder

```text
src/
├── assets/                 # Aset statis (ikon bola & disiplin billiard, dll.)
├── components/             # Komponen UI global reusable
│   └── games/              # Komponen khusus per cabang game (contoh: billiard/)
├── featured/               # Halaman utama aplikasi
│   ├── game-hub/           # Pilihan game / cabang
│   ├── tournament-list/    # Daftar turnamen per game
│   ├── tournament-detail/  # Kelola draft, peserta, seeding, dan skor bracket
│   ├── bracket-public/     # Halaman penonton publik realtime (/b/:slug)
│   └── login/              # Halaman login Google OAuth
├── hooks/                  # Custom hooks global (auth, theme, dll.)
├── lib/                    # Konfigurasi Supabase, API layer, dan profil game
├── types/                  # Definisi TypeScript global
└── utils/                  # Bracket engine, export PNG/PDF, bendera, helper
supabase/
└── migrations/             # SQL migrations schema, RLS, dan Realtime
```

## Menjalankan Secara Lokal

### Prasyarat

- Node.js 20+
- [pnpm](https://pnpm.io/)
- Project [Supabase](https://supabase.com/) (dengan Google Auth aktif)

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Konfigurasi Environment

Salin `.env.example` menjadi `.env.local` lalu isi dengan kredensial project Supabase Anda:

```bash
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
```

### 3. Jalankan Migrasi Database

Jalankan seluruh file SQL di folder `supabase/migrations/` secara berurutan pada Supabase SQL Editor atau menggunakan Supabase CLI.

### 4. Jalankan Development Server

```bash
pnpm dev
```

Aplikasi akan berjalan di `http://localhost:5173`.

## Perintah Tersedia

| Perintah | Deskripsi |
| --- | --- |
| `pnpm dev` | Menjalankan Vite development server |
| `pnpm build` | Type-check (`tsc -b`) dan build production |
| `pnpm preview` | Menjalankan preview hasil build production |
| `pnpm lint` | Mengecek kualitas kode dengan `oxlint` |
| `pnpm test` | Menjalankan unit test bracket engine dengan `vitest` |
