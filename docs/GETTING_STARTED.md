# Getting Started — Panduan Lokal

Dokumen ini berisi langkah-langkah yang **harus dijalankan oleh developer di
komputernya sendiri**, karena environment AI assistant tidak memiliki akses
network untuk install dependency atau menjalankan build.

## 1. Prasyarat

- Node.js versi LTS terbaru (disarankan 20.x atau 22.x). Cek dengan:
  ```bash
  node -v
  npm -v
  ```
- Git terinstall.

## 2. Install dependency

```bash
cd Codexa
npm install
```

`npm install` akan resolve versi terbaru yang kompatibel dari range di
`package.json` (pakai `^`). Setelah install, cek versi aktual yang terpasang:

```bash
npm list --depth=0
```

Jika ada warning peer-dependency, laporkan ke saya (Claude) agar bisa saya
sesuaikan konfigurasinya.

## 3. Setup environment variables

```bash
cp .env.example .env
```

Untuk Phase 0, file `.env` boleh dibiarkan kosong — belum ada fitur yang
membutuhkannya. Variable ini baru relevan mulai Phase 1 (GitHub OAuth).

## 4. Jalankan dev server

```bash
npm run dev
```

Buka `http://localhost:5173`. Harusnya muncul landing page Codexa dengan
hero text dan form input repository.

## 5. Jalankan pemeriksaan kualitas kode

Jalankan **keempatnya** dan laporkan hasil asli (pass/fail + error message
jika ada) kembali ke saya supaya saya bisa bantu perbaiki:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## 6. (Opsional) Install komponen shadcn/ui tambahan

Konfigurasi `components.json` sudah disiapkan. Untuk menambah komponen UI:

```bash
npx shadcn@latest add button
npx shadcn@latest add dialog
# dst sesuai kebutuhan fitur
```

## 7. Setup Git & push ke GitHub

```bash
git init
git add .
git commit -m "chore: phase 0 - project foundation"
git branch -M main
git remote add origin <URL_REPO_GITHUB_ANDA>
git push -u origin main
```

## 8. Langkah yang akan dibutuhkan di Phase 1 (persiapan awal, belum wajib sekarang)

Ini **bukan untuk Phase 0**, tapi supaya Boss tidak kaget nanti — persiapan
GitHub OAuth App perlu dilakukan manual di GitHub:

1. Buka https://github.com/settings/developers
2. Pilih **"New OAuth App"** (atau **GitHub App** — keputusan final akan kita
   verifikasi lagi terhadap dokumentasi GitHub terkini saat Phase 1 mulai).
3. Isi **Homepage URL** dan **Authorization callback URL** sesuai domain
   deployment Boss nanti (untuk local dev biasanya
   `http://localhost:5173/auth/callback`).
4. Simpan **Client ID** → ini aman dipakai di `.env` sebagai
   `VITE_GITHUB_CLIENT_ID`.
5. **Client Secret** → JANGAN PERNAH dimasukkan ke file apa pun di frontend.
   Ini akan dipakai khusus oleh auth broker (serverless function) yang akan
   kita bangun di Phase 1 — platform deployment untuk itu (Vercel/Cloudflare
   Workers/dll) akan kita diskusikan saat itu juga.

Saya akan kasih instruksi detail step-by-step lagi persis saat kita mulai
Phase 1 — tidak perlu dikerjakan sekarang.
