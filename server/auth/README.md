# Auth Broker (placeholder)

Folder ini disiapkan untuk **minimal auth broker / serverless function** yang
akan menangani token exchange GitHub OAuth, sesuai Master Build Prompt bagian
3.4 dan 12.

**Belum diimplementasikan.** Akan diisi pada Phase 1 — GitHub Integration,
setelah flow autentikasi (OAuth App vs GitHub App) diverifikasi terhadap
dokumentasi GitHub terkini.

Batasan desain yang sudah dikunci:

- Broker ini **hanya** menangani pertukaran `code` → `access_token`.
- Broker **tidak boleh** menerima atau menyimpan source code repository.
- Client secret GitHub hanya boleh berada di environment broker ini
  (server-side), tidak pernah di frontend.
