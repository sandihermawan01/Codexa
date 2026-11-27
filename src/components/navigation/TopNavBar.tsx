import { Link } from "react-router-dom";
import { routePaths } from "@/app/routes/routeConfig";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Navigation bar placeholder (Phase 0).
 * Breadcrumb workspace/repo/branch dan tombol "Sample repository" akan
 * diisi data nyata mulai Phase 1 setelah GitHub integration tersedia.
 */
export function TopNavBar() {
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
      </nav>
    </header>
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
