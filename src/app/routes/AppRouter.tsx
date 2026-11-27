import { Routes, Route } from "react-router-dom";
import { AppLayout } from "@/app/layouts/AppLayout";
import { HomePage } from "@/features/home/pages/HomePage";
import { NotFoundPage } from "@/features/home/pages/NotFoundPage";
import { RepositoryOverviewPage } from "@/features/repository/pages/RepositoryOverviewPage";
import { AuthCallbackPage } from "@/features/auth/pages/AuthCallbackPage";
import { ExplorerPage } from "@/features/explorer/pages/ExplorerPage";
import { routePaths } from "@/app/routes/routeConfig";

/**
 * Phase 2: + Explorer (file tree browsing). Route architecture/
 * contributors/commits/statistics/health menyusul di Phase 3+ sesuai
 * roadmap di Master Build Prompt bagian 17.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path={routePaths.home} element={<HomePage />} />
        <Route path={routePaths.authCallback} element={<AuthCallbackPage />} />
        <Route path={routePaths.repositoryOverview} element={<RepositoryOverviewPage />} />
        <Route path={routePaths.explorer} element={<ExplorerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
