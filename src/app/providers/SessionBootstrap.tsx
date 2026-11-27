import { useEffect } from "react";
import { refreshSession } from "@/services/github/auth/authBrokerClient";
import { useAuthStore } from "@/stores/authStore";

/**
 * Dijalankan sekali saat app dimuat. Mencoba restore sesi lewat
 * /auth/refresh (baca httpOnly cookie refresh token di broker) — supaya
 * user tidak perlu login ulang tiap kali reload halaman, TANPA menyimpan
 * token apa pun di localStorage/IndexedDB.
 *
 * Kalau tidak ada cookie (user memang belum pernah login), broker balas
 * 401 -> ini kondisi NORMAL (bukan error), langsung set status
 * "unauthenticated" tanpa menampilkan apa pun ke user.
 */
export function SessionBootstrap() {
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const setStatus = useAuthStore((state) => state.setStatus);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      setStatus("restoring");
      const result = await refreshSession();

      if (cancelled) return;

      if (result.ok) {
        setSession(result.value);
      } else {
        clearSession();
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [setSession, clearSession, setStatus]);

  return null;
}
