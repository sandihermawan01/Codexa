import { appEnvironment } from "@/app/config/environment";

/**
 * Generate random state string untuk proteksi CSRF pada OAuth flow.
 * Disimpan di sessionStorage oleh pemanggil, dicocokkan lagi saat callback.
 */
export function generateAuthState(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export interface BuildInstallUrlParams {
  appSlug: string;
  state: string;
}

/**
 * URL "install + authorize" GitHub App dalam satu layar — HANYA untuk
 * instalasi pertama kali / menambah repo baru. Begitu app sudah ter-install
 * di akun user, GitHub TIDAK akan menampilkan ulang layar authorize di URL
 * ini — malah mengarahkan ke halaman pengaturan installation. Jangan pakai
 * ini untuk tombol "Login" biasa (lihat buildGithubAuthorizeUrl di bawah).
 */
export function buildGithubAppInstallUrl({ appSlug, state }: BuildInstallUrlParams): string {
  const url = new URL(`https://github.com/apps/${appSlug}/installations/new`);
  url.searchParams.set("state", state);
  return url.toString();
}

export interface BuildAuthorizeUrlParams {
  clientId: string;
  redirectUri: string;
  state: string;
}

/**
 * URL authorize standar — dipakai untuk tombol "Login". Selalu menampilkan
 * layar "Authorize <app>" dan selalu menghasilkan `code` baru, baik app
 * sudah ter-install sebelumnya atau belum (beda dari install URL di atas).
 * Mengakses repo tertentu tetap butuh app ter-install di repo itu — kalau
 * user pilih "All repositories" saat install (seperti Boss), token hasil
 * endpoint ini otomatis bisa akses semua repo yang sudah ter-install.
 */
export function buildGithubAuthorizeUrl({
  clientId,
  redirectUri,
  state,
}: BuildAuthorizeUrlParams): string {
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  return url.toString();
}

export function buildRedirectUri(): string {
  return `${window.location.origin}/auth/callback`;
}

export function getAppSlugOrThrow(): string {
  if (!appEnvironment.githubAppSlug) {
    throw new Error(
      "VITE_GITHUB_APP_SLUG belum diisi di .env — lihat docs/AUTH_FLOW.md langkah setup GitHub App.",
    );
  }
  return appEnvironment.githubAppSlug;
}
