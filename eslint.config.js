import js from "@eslint/js";
import globals from "globals";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  {
    // Pattern WAJIB pakai "**/" di depan supaya match di folder manapun,
    // bukan cuma root — tanpa ini, node_modules/dist nested (mis. di
    // server/auth/) ikut ter-lint, termasuk file build artifact wrangler
    // (.wrangler/) yang bukan source code kita.
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/coverage/**",
      "**/playwright-report/**",
      "**/.wrangler/**",
    ],
  },
  js.configs.recommended,
  {
    // Kode aplikasi & test: jalan di browser.
    files: ["src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      // Dimatikan: no-undef versi JS dasar tidak paham TypeScript types
      // (mis. "React.HTMLAttributes<...>" dianggap value, bukan type),
      // menghasilkan false positive. TypeScript compiler (npm run typecheck)
      // sudah menangani undefined variable jauh lebih akurat.
      // Rekomendasi resmi: https://typescript-eslint.io/linting/troubleshooting/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined
      "no-undef": "off",
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // Komponen shadcn/ui: pola resminya memang export komponen + helper
    // function (mis. buttonVariants) dari file yang sama. Ini disengaja
    // oleh shadcn, bukan sesuatu yang perlu/boleh kita refactor manual
    // (akan ketimpa tiap kali `npx shadcn add` dijalankan ulang).
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
  {
    // Auth broker (Cloudflare Worker): runtime-nya mirip Service Worker
    // (fetch, Request, Response, Headers, URL tersedia sebagai global),
    // BUKAN browser maupun Node.js biasa — makanya globals-nya beda
    // sendiri dari dua block lain di file ini.
    files: ["server/auth/src/**/*.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
      globals: {
        ...globals.serviceworker,
        console: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      // Sama alasannya dengan block src/tests di atas: HeadersInit,
      // ResponseInit, dll adalah TypeScript type dari @cloudflare/workers-types
      // (lihat server/auth/tsconfig.json), bukan JS value — no-undef dasar
      // salah mengiranya variable yang belum didefinisikan. npm run typecheck
      // di server/auth sudah menangani ini dengan akurat.
      "no-undef": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  {
    // File konfigurasi root (vite.config.ts, playwright.config.ts, dll):
    // jalan di Node.js, bukan browser.
    files: ["*.config.{ts,js}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
    },
    rules: {
      ...tseslint.configs.recommended.rules,
    },
  },
];
