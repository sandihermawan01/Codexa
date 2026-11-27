import { appEnvironment } from "@/app/config/environment";
import { err, ok, type Result } from "@/domain/shared/result";
import type { AuthSession } from "@/domain/auth/AuthSession";

interface BrokerSuccessResponse {
  accessToken: string;
  expiresIn: number;
}

interface BrokerErrorResponse {
  error: string;
}

async function callBrokerEndpoint(
  path: string,
  body?: unknown,
): Promise<Result<AuthSession, string>> {
  try {
    const response = await fetch(`${appEnvironment.authBrokerUrl}${path}`, {
      method: "POST",
      credentials: "include", // WAJIB: supaya cookie httpOnly refresh token terkirim/diterima
      // keepalive: request ini tetap diselesaikan browser di background
      // walau halaman yang memanggilnya sudah ditinggal (reload/navigasi).
      // PENTING untuk /auth/refresh: GitHub me-rotate refresh_token sekali
      // pakai — kalau user reload secepat kilat sebelum response (berisi
      // cookie refresh_token BARU) sempat diproses, refresh_token LAMA
      // yang sudah "dibakar" itu jadi satu-satunya yang tersimpan di
      // cookie, bikin sesi rusak permanen sampai login ulang. keepalive
      // memastikan Set-Cookie dari response tetap diterapkan browser
      // meski halaman sudah "mati".
      keepalive: true,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });

    const json = (await response.json()) as BrokerSuccessResponse | BrokerErrorResponse;

    if (!response.ok || "error" in json) {
      return err("error" in json ? json.error : `Broker error (status ${response.status}).`);
    }

    return ok({
      accessToken: json.accessToken,
      expiresAt: Date.now() + json.expiresIn * 1000,
    });
  } catch (cause) {
    return err(cause instanceof Error ? cause.message : "Gagal terhubung ke auth broker.");
  }
}

export function exchangeCodeForSession(
  code: string,
  redirectUri: string,
): Promise<Result<AuthSession, string>> {
  return callBrokerEndpoint("/auth/exchange", { code, redirectUri });
}

/**
 * Dipanggil saat app baru dimuat untuk restore sesi dari refresh token
 * (httpOnly cookie) tanpa perlu user login ulang. Jika tidak ada sesi
 * aktif, broker akan balas 401 -> Result.err, ditangani sebagai "belum
 * login" (bukan error yang perlu ditampilkan ke user).
 */
let inFlightRefresh: Promise<Result<AuthSession, string>> | null = null;

export function refreshSession(): Promise<Result<AuthSession, string>> {
  // Dedupe: GitHub me-rotate refresh_token sekali pakai. React StrictMode
  // (development) menjalankan useEffect dua kali per mount, jadi tanpa
  // guard ini, dua request /auth/refresh jalan hampir bersamaan — yang
  // kedua pakai refresh_token yang sudah "mati" dipakai request pertama,
  // gagal, lalu menghapus cookie yang baru saja di-set oleh request
  // pertama yang sukses. Guard module-level ini membuat request duplikat
  // "numpang" ke promise yang sama alih-alih fetch baru.
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = callBrokerEndpoint("/auth/refresh").finally(() => {
    inFlightRefresh = null;
  });

  return inFlightRefresh;
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch(`${appEnvironment.authBrokerUrl}/auth/logout`, {
      method: "POST",
      credentials: "include",
      keepalive: true,
    });
  } catch {
    // Logout bersifat best-effort di sisi server; state lokal tetap
    // dibersihkan oleh authStore terlepas dari berhasil/tidaknya ini.
  }
}
