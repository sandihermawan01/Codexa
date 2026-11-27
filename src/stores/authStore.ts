import { create } from "zustand";
import type { AuthSession } from "@/domain/auth/AuthSession";

export type AuthStatus = "idle" | "restoring" | "authenticated" | "unauthenticated";

interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
  setStatus: (status: AuthStatus) => void;
}

/**
 * PENTING: store ini SENGAJA tidak memakai zustand `persist` middleware.
 * accessToken hanya boleh hidup di memori (hilang saat reload) — sesuai
 * aturan keamanan Master Build Prompt bagian 7 (dilarang simpan token di
 * localStorage/IndexedDB). Restore sesi setelah reload dilakukan lewat
 * refreshSession() (baca httpOnly cookie di broker), bukan dari storage
 * browser manapun.
 */
export const useAuthStore = create<AuthState>((set) => ({
  status: "idle",
  session: null,
  setSession: (session) => set({ session, status: "authenticated" }),
  clearSession: () => set({ session: null, status: "unauthenticated" }),
  setStatus: (status) => set({ status }),
}));
