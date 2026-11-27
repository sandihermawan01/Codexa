/**
 * Session auth yang disimpan HANYA di memori (Zustand store, tidak
 * persisted). Refresh token tidak pernah ada di sini sama sekali — itu
 * cuma hidup sebagai httpOnly cookie di sisi broker.
 */
export interface AuthSession {
  accessToken: string;
  /** Epoch ms kapan accessToken ini kedaluwarsa. */
  expiresAt: number;
}

export function isSessionExpired(session: AuthSession, now: number = Date.now()): boolean {
  // Buffer 60 detik supaya tidak ada request yang "kejepit" expired
  // tepat di tengah jalan.
  return now >= session.expiresAt - 60_000;
}
