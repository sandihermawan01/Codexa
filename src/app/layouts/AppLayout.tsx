import { Outlet } from "react-router-dom";
import { TopNavBar } from "@/components/navigation/TopNavBar";

/**
 * Shell layout utama aplikasi: top nav + content area.
 * RepositoryLayout (sidebar explorer + tab modul) akan ditambahkan di
 * Phase 2 ketika fitur repository/explorer mulai dibangun.
 */
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopNavBar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
