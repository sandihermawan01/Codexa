/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GITHUB_CLIENT_ID: string;
  readonly VITE_GITHUB_APP_SLUG: string;
  readonly VITE_AUTH_BROKER_URL: string;
  readonly VITE_GITHUB_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
