# Codexa

> Understand your codebase. Explore its galaxy.

Codexa adalah web application open-source untuk memahami, mengeksplorasi, dan
menganalisis repository GitHub melalui visualisasi interaktif dan intelligence
berbasis struktur kode — dengan **Architecture Intelligence** (dependency graph,
circular dependency, unresolved imports, orphan candidates) sebagai fitur
pembeda utama.

## Status

🚧 **Phase 0 — Foundation**. Lihat `docs/` untuk detail produk dan arsitektur
lengkap.

## Prinsip Utama

- **Browser-first & privacy-conscious** — source code dianalisis di browser
  (Web Worker), tidak pernah dikirim ke backend Codexa.
- **Architecture-first** — kualitas analisis relasi kode adalah pembeda utama.
- **Incremental language support** — mulai dari JavaScript/TypeScript.
- **Transparent intelligence** — setiap indikator punya penjelasan dan
  keterbatasan yang jelas (bukan skor hitam-putih).

## Tech Stack

React · Vite · TypeScript · Tailwind CSS · shadcn/ui · React Router ·
TanStack Query · Zustand · React Flow + ELK.js · Apache ECharts ·
TypeScript Compiler API · Dexie.js (IndexedDB) · Vitest · Playwright.

## Menjalankan Secara Lokal

Lihat [`docs/GETTING_STARTED.md`](./docs/GETTING_STARTED.md) untuk panduan
step-by-step lengkap (install, env setup, run dev server, test, build).

Ringkas:

```bash
npm install
cp .env.example .env
npm run dev
```

## Struktur Project

Lihat [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

## Kontribusi

Lihat [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md).

## Lisensi

MIT — lihat [`LICENSE`](./LICENSE).
