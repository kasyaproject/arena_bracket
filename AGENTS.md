# Project Guidelines

## Tech Stack

- React 19 + TypeScript + Vite
- Styling: **Tailwind CSS**
- Package manager: **pnpm** (jangan gunakan npm / yarn)
- Linter: oxlint

## Commands

- `pnpm dev` — jalankan dev server
- `pnpm lint` — cek lint (oxlint)
- `pnpm build` — type-check (`tsc -b`) + build production

Setelah melakukan perubahan kode, selalu jalankan `pnpm lint` dan `pnpm build` untuk memastikan tidak ada error.

## Folder Structure

Semua source code aplikasi berada di dalam `src/`. Root project hanya untuk file konfigurasi.

- `src/components/` — komponen UI global yang reusable lintas halaman.
  - `src/components/games/<nama-game>/` — komponen khusus per cabang/game (misal `billiard/`, `mobile-legends/`, `valorant/`), berisi `match-card/`, `score-form/`, `match-detail-modal/`, dll. + barrel `index.ts`.
- `src/hooks/` — custom hooks global yang dipakai di lebih dari 1 halaman/komponen.
- `src/types/` — types & interfaces global / domain yang dipakai bersama (misal `Team`, `Match`, `Bracket`).
- `src/utils/` — fungsi helper murni & reusable (formatting, validasi, kalkulasi, dll.).
- `src/lib/` — konfigurasi atau wrapper library eksternal (API client, storage, dll.).
- `src/assets/` — file statis yang di-import dari kode (gambar, icon, font, dll.).
- `src/featured/` — semua halaman/tampilan (views), di mana setiap halaman memiliki folder sendiri `src/featured/<nama-halaman>/` dengan struktur:
  - `index.tsx` — tampilan / view utama halaman
  - `components/` — komponen lokal yang khusus digunakan oleh halaman tersebut (opsional, dibuat jika ada)
  - `hooks.ts` (atau folder `hooks/` jika terdiri dari beberapa hooks) — logic & state management
  - `types.ts` (atau folder `types/` jika terdiri dari banyak definisi) — TypeScript types & interfaces
- **Struktur Komponen** (berlaku untuk komponen global di `src/components/` maupun komponen lokal di `src/featured/<nama-halaman>/components/`): setiap komponen memiliki folder sendiri `<nama-komponen>/` dengan file yang sama seperti halaman:
  - `index.tsx` — tampilan / view komponen (wajib)
  - `hooks.ts` — logic & state management komponen (boleh tidak dibuat jika komponen tidak memiliki logic)
  - `types.ts` — TypeScript types & interfaces komponen, termasuk `Props` (boleh tidak dibuat jika komponen tidak memiliki props/types)

### Aturan Penempatan

- Logic (state, effect, handler, fetching) diletakkan di `hooks.ts`, **bukan** di `index.tsx`. `index.tsx` fokus pada tampilan saja.
- Jika komponen lokal mulai dipakai di lebih dari 1 halaman, pindahkan ke `src/components/`.
- Hal yang sama berlaku untuk hooks dan types: jika dipakai lintas halaman, pindahkan ke `src/hooks/` atau `src/types/`.

Contoh:

```text
src/
├── assets/
├── components/
│   ├── <nama-komponen>/
│   │   ├── index.tsx
│   │   ├── hooks.ts
│   │   └── types.ts
│   └── games/
│       └── <nama-game>/
│           ├── index.ts
│           ├── match-card/
│           ├── score-form/
│           └── match-detail-modal/
├── hooks/
├── lib/
├── types/
├── utils/
└── featured/
    └── <nama-halaman>/
        ├── index.tsx
        ├── components/
        │   └── <nama-komponen>/
        │       ├── index.tsx
        │       ├── hooks.ts
        │       └── types.ts
        ├── hooks.ts
        └── types.ts
```

## Naming Conventions

- Nama folder (halaman & komponen): `kebab-case` → `match-card/`, `bracket-view/`
- Nama komponen React: `PascalCase` → `MatchCard`, `BracketView`
- Nama custom hook: `camelCase` diawali `use` → `useMatchCard`, `useBracketView`
- Nama type props komponen: `<NamaKomponen>Props` → `MatchCardProps`
- Types & interfaces: `PascalCase` → `Team`, `Match`
- Fungsi & variabel: `camelCase`; konstanta global: `UPPER_SNAKE_CASE`

## Code Conventions

- Gunakan **named export**, hindari default export.
  ```tsx
  export function MatchCard(props: MatchCardProps) { ... }
  ```
- Gunakan `import type` untuk import yang hanya berisi type (wajib karena `verbatimModuleSyntax` aktif).
  ```ts
  import type { MatchCardProps } from './types'
  ```
- Styling menggunakan **Tailwind CSS** utility classes langsung di `className`. Hindari membuat file CSS terpisah per komponen/halaman.
  ```tsx
  <div className="flex items-center gap-2 rounded-lg bg-white p-4">...</div>
  ```
- CSS global (import Tailwind, `@theme`, base styles) hanya di `src/index.css`.
- Jika class Tailwind panjang / kondisional, gabungkan dengan helper `cn()` di `src/utils/cn.ts` (berbasis `clsx` + `tailwind-merge`).
- Gunakan import alias `@/` untuk path yang mengarah ke `src/` (hindari `../../../`). Import relatif (`./`) hanya untuk file di folder yang sama.
  ```ts
  import { Button } from '@/components/button'
  import { formatDate } from '@/utils/format-date'
  ```
