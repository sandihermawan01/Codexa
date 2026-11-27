/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: ["./src/test/setup.ts"],
        css: true,
        // Include eksplisit: cuma scan test milik Codexa sendiri, jangan
        // biarkan Vitest "menjelajah" folder lain sama sekali.
        include: ["tests/unit/**/*.test.ts"],
        // Glob "**/" wajib ada di depan supaya nested node_modules (termasuk
        // server/auth/node_modules/ — broker punya dependency sendiri seperti
        // wrangler yang bawa file test punya mereka sendiri) ikut ter-exclude,
        // bukan cuma node_modules di root. Pattern tanpa "**/" sebelumnya
        // cuma match root, bikin Vitest nyasar scan ke dalam
        // server/auth/node_modules dan coba jalankan test milik dependency
        // wrangler (blake3-wasm, esbuild-plugins) yang memang bukan punya kita.
        exclude: ["**/node_modules/**", "**/dist/**", "tests/e2e/**"],
    },
});
