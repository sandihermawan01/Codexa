# Auth Broker (Cloudflare Worker)

Server kecil yang menangani pertukaran `code` → `access_token` GitHub App,
termasuk refresh token. Ini **satu-satunya** tempat `GITHUB_CLIENT_SECRET`
boleh berada — tidak pernah di frontend.

## Desain

- `POST /auth/exchange` — tukar `code` (dari redirect GitHub) jadi access
  token. Refresh token disimpan di `httpOnly` cookie (tidak bisa dibaca JS
  frontend sama sekali — mitigasi utama terhadap pencurian token via XSS).
- `POST /auth/refresh` — baca refresh token dari cookie, tukar jadi access
  token baru (dipanggil frontend saat reload halaman untuk restore sesi).
- `POST /auth/logout` — hapus cookie.
- Broker **tidak pernah** menerima atau menyimpan source code repository —
  hanya menangani token.

## Setup Lokal

Lihat juga [`docs/GETTING_STARTED.md`](../../docs/GETTING_STARTED.md) dan
[`docs/AUTH_FLOW.md`](../../docs/AUTH_FLOW.md) di root project untuk
konteks penuh (termasuk cara membuat GitHub App-nya).

```bash
cd server/auth
npm install
cp .dev.vars.example .dev.vars
# isi .dev.vars dengan Client ID & Client Secret dari GitHub App Boss

npm run dev
# broker jalan di http://localhost:8787
```

## Deploy ke Cloudflare Workers

```bash
# Login ke akun Cloudflare (sekali saja, buka browser)
npx wrangler login

# Set secret di Cloudflare (BUKAN di wrangler.toml, BUKAN di-commit)
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET

# Deploy
npm run deploy
```

Setelah deploy, `wrangler` akan menampilkan URL broker (mis.
`https://codexa-auth-broker.<subdomain>.workers.dev`). Masukkan URL itu ke
`.env` frontend sebagai `VITE_AUTH_BROKER_URL`.

**Jangan lupa** update `ALLOWED_ORIGIN` di `wrangler.toml` supaya sesuai
domain frontend production Boss (saat ini masih di-hardcode ke
`http://localhost:5173` untuk development).
