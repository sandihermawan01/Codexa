import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AUTH_STATE_STORAGE_KEY } from "@/features/auth/components/GithubLoginButton";
import { buildRedirectUri } from "@/services/github/auth/githubAuthUrls";
import { exchangeCodeForSession } from "@/services/github/auth/authBrokerClient";
import { useAuthStore } from "@/stores/authStore";
import { routePaths } from "@/app/routes/routeConfig";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

type CallbackStatus = "processing" | "error";

/**
 * Halaman landing setelah user install+authorize GitHub App.
 * GitHub redirect ke sini dengan query param ?code=...&state=...
 * (dan installation_id, setup_action — belum dipakai di Step 1B ini,
 * akan relevan saat Phase 2 butuh daftar repo yang di-install).
 */
export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [status, setStatus] = useState<CallbackStatus>("processing");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasRunRef = useRef(false);

  useEffect(() => {
    // Guard dari double-invoke React.StrictMode di development — proses
    // exchange tidak boleh jalan dua kali (code GitHub sekali pakai).
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    async function run() {
      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const expectedState = sessionStorage.getItem(AUTH_STATE_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STATE_STORAGE_KEY);

      if (!code || !state || !expectedState || state !== expectedState) {
        setStatus("error");
        setErrorMessage(
          "State tidak cocok atau code tidak ada — kemungkinan link callback kadaluarsa atau dipakai ulang. Silakan login lagi.",
        );
        return;
      }

      const result = await exchangeCodeForSession(code, buildRedirectUri());

      if (!result.ok) {
        setStatus("error");
        setErrorMessage(result.error);
        return;
      }

      setSession(result.value);
      navigate(routePaths.home, { replace: true });
    }

    void run();
  }, [searchParams, navigate, setSession]);

  if (status === "error") {
    return (
      <section className="mx-auto max-w-md px-6 py-24">
        <Alert variant="destructive">
          <AlertTitle>Login gagal</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md space-y-3 px-6 py-24" role="status">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <p className="text-sm text-muted">Menyelesaikan login…</p>
    </section>
  );
}
