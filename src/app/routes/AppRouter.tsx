import { Routes, Route } from "react-router-dom";
import { AppLayout } from "@/app/layouts/AppLayout";
import { HomePage } from "@/features/home/pages/HomePage";
import { NotFoundPage } from "@/features/home/pages/NotFoundPage";
import { RepositoryOverviewPage } from "@/features/repository/pages/RepositoryOverviewPage";
import { AuthCallbackPage } from "@/features/auth/pages/AuthCallbackPage";
import { routePaths } from "@/app/routes/routeConfig";

/**
 * Phase 1 Step 1B: + AuthCallback (login GitHub App). Route explorer/
 * architecture/dll menyusul di Phase 2 & 3 sesuai roadmap di Master Build
 * Prompt bagian 17.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path={routePaths.home} element={<HomePage />} />
        <Route path={routePaths.authCallback} element={<AuthCallbackPage />} />
        <Route path={routePaths.repositoryOverview} element={<RepositoryOverviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
