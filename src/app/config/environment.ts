/**
 * Konfigurasi environment terpusat.
 *
 * Aturan keamanan (lihat docs/SECURITY.md & Master Build Prompt bagian 3.4, 7):
 * - Jangan pernah menaruh client secret GitHub di sini. Semua `VITE_*` akan
 *   ter-bundle ke browser dan bersifat publik.
 * - Token hasil auth flow tidak boleh disimpan secara persisten tanpa
 *   justifikasi eksplisit (lihat tokenManager.ts saat Phase 1).
 */
export interface AppEnvironment {
  githubClientId: string;
  githubAppSlug: string;
  authBrokerUrl: string;
  githubApiBaseUrl: string;
  isDevelopment: boolean;
}

function readEnv(): AppEnvironment {
  const env = import.meta.env;

  return {
    githubClientId: env.VITE_GITHUB_CLIENT_ID ?? "",
    githubAppSlug: env.VITE_GITHUB_APP_SLUG ?? "",
    authBrokerUrl: env.VITE_AUTH_BROKER_URL ?? "",
    githubApiBaseUrl: env.VITE_GITHUB_API_BASE_URL || "https://api.github.com",
    isDevelopment: import.meta.env.DEV,
  };
}

export const appEnvironment: AppEnvironment = readEnv();
