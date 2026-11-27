# Auth Flow — GitHub App Integration

## Kenapa GitHub App, bukan OAuth App?

Hasil riset (26 Nov 2026): GitHub merekomendasikan GitHub App untuk app baru
— permission lebih granular, token lebih short-lived (8 jam + refresh token
6 bulan), rate limit lebih baik. OAuth App dianggap legacy.

**Trade-off penting**: GitHub App mengharuskan user **install** app ke repo
yang mau diakses (bukan cuma "authorize" seperti OAuth App). Secara UX ini
jadi 2-in-1: user pilih repo mana saja yang di-grant + authorize, dalam satu
layar GitHub. Ini sebenarnya selaras dengan prinsip "privacy-conscious"
Codexa — user tahu persis repo apa yang diberi akses.

## Diagram alur

```
[Browser Codexa]                [GitHub]                [Auth Broker]
  LoginButton
      │  redirect penuh (window.location)
      ├───────────────────────────►│
      │   /apps/<slug>/installations/new?state=...
      │                            │  user pilih repo,
      │                            │  install + authorize
      │◄───────────────────────────┤
      │   redirect ke /auth/callback?code=...&state=...
      │
  AuthCallbackPage
      │  cocokkan state, lalu
      │  POST { code, redirectUri }
      ├────────────────────────────────────────────────►│
      │                                                  │  POST ke GitHub
      │                                                  │  (pakai client_secret)
      │                                                  │  token exchange
      │◄─────────────────────────────────────────────────┤
      │   { accessToken, expiresIn }                     │  + Set-Cookie
      │   (refresh token di httpOnly cookie,              │    (refresh_token,
      │    TIDAK PERNAH sampai ke JS browser)              │     httpOnly)
      │
  authStore.setSession()
      → accessToken disimpan DI MEMORI SAJA (Zustand, no persist)
```

Saat reload halaman: `SessionBootstrap` otomatis panggil
`POST /auth/refresh` (cookie ikut terkirim otomatis oleh browser) untuk
dapat accessToken baru tanpa user login ulang.

## Step-by-step: Membuat GitHub App

Ini **wajib dilakukan manual** oleh Boss di GitHub — saya (Claude) tidak
punya akses untuk membuat ini.

1. Buka https://github.com/settings/apps/new (atau untuk organisasi:
   `https://github.com/organizations/<org>/settings/apps/new`).

2. Isi form:
   - **GitHub App name**: bebas, mis. `Codexa Dev` (harus unik secara
     global di GitHub). Catat slug yang muncul di URL setelah app dibuat
     (mis. kalau nama app "Codexa Dev" slug-nya biasanya `codexa-dev`).
   - **Homepage URL**: untuk development, `http://localhost:5173`.
   - **Callback URL**: `http://localhost:5173/auth/callback` — **harus
     persis sama** dengan yang dipakai di `buildRedirectUri()`
     (`src/services/github/auth/githubAuthUrls.ts`).
   - **"Request user authorization (OAuth) during installation"**: ✅
     **WAJIB dicentang** — ini yang mengaktifkan alur install+authorize
     jadi satu (tanpa ini, install dan authorize jadi dua step terpisah).
   - **Webhook**: untuk sekarang, **uncheck "Active"** — Codexa belum
     pakai webhook di Phase 1B ini.

3. **Permissions** (di bagian "Repository permissions"):
   - **Contents**: Read-only (wajib — untuk baca file tree & isi file di
     Phase 2/3 nanti)
   - **Metadata**: Read-only (otomatis wajib, tidak bisa di-uncheck)
   - Biarkan yang lain "No access" untuk sekarang — bisa ditambah nanti
     kalau Phase berikutnya butuh (mis. Commits history butuh akses yang
     sama, Contributors juga dari Contents/Metadata yang sama).

4. **Where can this GitHub App be installed?**: pilih **"Any account"**
   kalau Codexa akan dipakai publik oleh siapa saja (termasuk repo di luar
   akun Boss). Pilih "Only on this account" kalau cuma untuk testing
   pribadi dulu.

5. Klik **Create GitHub App**.

6. Di halaman settings app yang baru dibuat:
   - Catat **Client ID** (di bagian atas halaman) → ini untuk
     `VITE_GITHUB_CLIENT_ID` di `.env` frontend DAN untuk secret broker.
   - Klik **Generate a new client secret** → catat nilainya (hanya
     ditampilkan sekali!) → ini untuk `GITHUB_CLIENT_SECRET` di broker
     (lewat `wrangler secret put`, **JANGAN** taruh di file manapun yang
     di-commit).
   - Catat **slug** app dari URL halaman (`github.com/settings/apps/<slug>`)
     → ini untuk `VITE_GITHUB_APP_SLUG`.

## Mengisi environment variables

**Frontend** (`CodexaProject/.env`):
```bash
VITE_GITHUB_CLIENT_ID=<Client ID dari step 6>
VITE_GITHUB_APP_SLUG=<slug dari step 6>
VITE_AUTH_BROKER_URL=http://localhost:8787   # saat develop lokal broker
```

**Auth broker** (`CodexaProject/server/auth/.dev.vars`, untuk `wrangler dev`):
```bash
GITHUB_CLIENT_ID=<Client ID dari step 6>
GITHUB_CLIENT_SECRET=<Client secret dari step 6>
```

Untuk production, secret di-set lewat `wrangler secret put` (lihat
`server/auth/README.md`), bukan file `.dev.vars`.

## Menjalankan & testing end-to-end

```bash
# Terminal 1: auth broker
cd server/auth
npm install
cp .dev.vars.example .dev.vars   # isi sesuai step di atas
npm run dev                      # jalan di http://localhost:8787

# Terminal 2: frontend
cd ..                            # kembali ke root CodexaProject
npm install
npm run dev                      # jalan di http://localhost:5173
```

Buka `http://localhost:5173`, klik **"Login with GitHub"** di nav. Harusnya:
1. Diarahkan ke halaman GitHub "Install Codexa Dev" — pilih repo (atau "All
   repositories"), klik **Install & Authorize**.
2. Diarahkan balik ke `localhost:5173/auth/callback`, lalu otomatis balik
   ke homepage dengan tombol nav berubah jadi **"Logout"**.

Kalau macet di salah satu step, screenshot + error message (termasuk tab
Network di DevTools browser) dan kirim ke saya — auth flow ini paling rawan
salah konfigurasi (callback URL tidak persis sama, dll), jadi detail error
sangat membantu diagnosis.

## ⚠️ Known issue (belum fully solved) — race condition reload cepat

Dikonfirmasi oleh Boss (26 Nov 2026, lewat video) bahwa reload sangat cepat
berulang-ulang (lebih cepat dari jeda reload manusia normal) **masih bisa**
bikin sesi ke-reset jadi "Login with GitHub" lagi, walau sudah dimitigasi
dengan:
1. Dedupe in-flight request (`authBrokerClient.ts`) — fix race StrictMode.
2. `keepalive: true` pada fetch `/auth/refresh` — fix request yang keburu
   diputus saat halaman ditinggal.

Mitigasi di atas **mengurangi signifikan** frekuensi kejadian untuk pemakaian
wajar, tapi tidak 100% menghilangkan untuk reload yang sangat ekstrem
cepatnya (sub-100ms antar reload). Root cause sebenarnya butuh infrastruktur
tambahan di broker (grace period refresh token pakai Cloudflare KV/Durable
Object, supaya refresh_token lama masih diterima sebentar setelah rotasi)
— ini **sengaja ditunda**, direncanakan direvisit di **Phase 6 (Hardening)**
atau kalau ada laporan ini mengganggu pemakaian normal (bukan stress-test).

Dampak di pemakaian normal: reload wajar (manusia reload sesekali, jeda
>500ms) seharusnya sudah aman dengan mitigasi saat ini.

## Known limitation Step 1B ini

- `installation_id` dari callback **belum dipakai** (belum ada fitur yang
  butuh daftar repo yang di-install). Akan dipakai di Phase 2 untuk
  menampilkan "repo mana saja yang bisa Boss akses".
- Revoke token dari sisi GitHub (mis. user uninstall app dari GitHub,
  bukan dari tombol Logout Codexa) belum di-handle via webhook — untuk
  sekarang, token lama tinggal expired natural (8 jam) atau refresh akan
  gagal dan otomatis logout di client.
