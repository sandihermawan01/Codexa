import { Link } from "react-router-dom";
import { routePaths } from "@/app/routes/routeConfig";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GithubLoginButton } from "@/features/auth/components/GithubLoginButton";
import { logoutSession } from "@/services/github/auth/authBrokerClient";
import { useAuthStore } from "@/stores/authStore";

/**
 * Navigation bar. Breadcrumb workspace/repo/branch masih placeholder
 * (menyusul Phase 2 — Repository Explorer). Auth sudah nyata sejak
 * Phase 1 Step 1B.
 */
export function TopNavBar() {
  const status = useAuthStore((state) => state.status);

  return (
    <header className="border-border/20 flex h-14 items-center justify-between border-b bg-surface/60 px-6 backdrop-blur">
      <Link
        to={routePaths.home}
        className="font-mono text-sm font-semibold tracking-wide text-foreground"
      >
        codexa
      </Link>

      <nav className="flex items-center gap-2">
        <NavPlaceholderButton label="Workspace" />
        <NavPlaceholderButton label="Sample repository" />
        {status === "authenticated" ? <LogoutButton /> : <GithubLoginButton />}
      </nav>
    </header>
  );
}

function LogoutButton() {
  const clearSession = useAuthStore((state) => state.clearSession);

  async function handleLogout() {
    await logoutSession();
    clearSession();
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleLogout}>
      Logout
    </Button>
  );
}

/**
 * Tombol nav yang fiturnya belum aktif di Phase 0. Pakai Tooltip supaya
 * jelas alasan disabled-nya, bukan terasa seperti tombol rusak.
 */
function NavPlaceholderButton({ label }: { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="sm" disabled className="text-muted">
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>Tersedia mulai Phase 1 — GitHub Integration</TooltipContent>
    </Tooltip>
  );
}
