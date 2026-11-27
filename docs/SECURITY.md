# Security Notes

## Known npm audit findings (Phase 0)

Per **26 November 2026**, `npm audit` melaporkan 7 vulnerability (3 moderate,
1 high, 3 critical) seluruhnya berasal dari satu rantai dev dependency:

```
vitest → tinypool, @vitest/mocker, @vitest/ui → vite → esbuild
```

### Analisis
- Semua paket di atas adalah **devDependencies** — dipakai hanya saat
  `npm run test` / `npm run dev` di mesin developer/CI, **tidak pernah**
  ter-bundle ke output production (`npm run build` / `dist/`).
- `esbuild` advisory: dev server bisa menerima request dari website lain.
  Risiko relevan hanya jika dev server di-expose ke jaringan publik
  (default: tidak).
- `tinypool` advisory (critical, prototype pollution → RCE): memerlukan
  kontrol atas worker options saat test run — bukan skenario yang applicable
  untuk cara kita menjalankan test.

### Keputusan
- **Diterima sebagai known issue untuk Phase 0–5.** Tidak di-fix paksa via
  `npm audit fix --force` karena itu akan upgrade `vitest` ke v5 dan `vite`
  ke v8 sekaligus (breaking change besar) tanpa pengujian migrasi yang
  terkontrol.
- **Akan direvisit di Phase 6 — Hardening & Release**, sebagai bagian dari
  security review sebelum rilis. Saat itu migrasi `vitest@5` + `vite@8`
  akan dilakukan secara terpisah dan diuji penuh (bukan dicampur dengan
  perubahan fitur lain).

### Fixed (bukan known issue lagi)
- `react-router` / `react-router-dom` (open redirect, constructor
  injection) — **sudah di-upgrade ke v7.1.0** pada package.json, konfirmasi
  hilang dari `npm audit` setelah `npm install` ulang.

## Prinsip umum

- Vulnerability pada runtime dependency (sesuatu yang ikut ter-bundle ke
  browser user) selalu diprioritaskan lebih tinggi daripada dev tooling.
- Tidak menjalankan `--force`/auto-fix tanpa membaca detail advisory dan
  menilai dampak nyata terhadap Codexa secara spesifik.
