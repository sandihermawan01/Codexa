# UI Polish Backlog

Item kosmetik/UX yang sengaja ditunda selama development fitur (prioritas:
fitur jalan dulu, polish belakangan). Direncanakan dikerjakan sekaligus
setelah semua fitur inti (Phase 0-5) selesai, sebelum Phase 6 (Hardening).

- [ ] **Architecture graph canvas kekecilan** — `ArchitectureGraphView.tsx`
      saat ini `h-[70vh]` fixed, terasa sempit untuk graph dengan banyak
      node. Pertimbangkan: full-height layout, atau toggle fullscreen,
      atau pindah ke halaman dedicated (bukan di bawah summary stats).
- [ ] **Font belum di-load** — `tailwind.config.ts` sudah define token
      `font-sans: Inter` dan `font-mono: IBM Flex Mono`, tapi belum ada
      `<link>` Google Fonts di `index.html` — browser fallback ke system
      font. Perlu ditambahkan + cek dampak ke bundle/loading performance.
- [ ] **Warna design system masih estimasi** — token warna di
      `tailwind.config.ts` (canvas, surface, border, ice, cyan, sky, amber)
      diambil dari swatch gambar desain, bukan exact hex dari source asli
      (Figma dll). Minta exact value dari Boss kalau ada, atau biarkan
      sebagai estimasi final.
- [ ] Review keseluruhan spacing/padding/responsive di semua halaman
      setelah semua fitur selesai — saat ini tiap halaman dibangun agak
      terpisah, belum ada review konsistensi visual menyeluruh.
