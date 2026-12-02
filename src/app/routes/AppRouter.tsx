import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { AppLayout } from "@/app/layouts/AppLayout";
import { HomePage } from "@/features/home/pages/HomePage";
import { NotFoundPage } from "@/features/home/pages/NotFoundPage";
import { RepositoryOverviewPage } from "@/features/repository/pages/RepositoryOverviewPage";
import { AuthCallbackPage } from "@/features/auth/pages/AuthCallbackPage";
import { ExplorerPage } from "@/features/explorer/pages/ExplorerPage";
import { ContributorsPage } from "@/features/contributors/pages/ContributorsPage";
import { CommitsPage } from "@/features/commits/pages/CommitsPage";
import { RouteLoadingFallback } from "@/components/feedback/RouteLoadingFallback";
import { routePaths } from "@/app/routes/routeConfig";

/**
 * ArchitecturePage di-lazy-load (bukan import biasa) karena dia membawa
 * @xyflow/react + elkjs — dua library berat yang SEBELUMNYA ikut ter-bundle
 * ke bundle utama (dipakai di SEMUA halaman), padahal cuma dibutuhkan di
 * halaman ini. Ketahuan dari lonjakan bundle utama 352kB -> 2MB.
 * Pakai `.then()` (bukan export default) supaya ArchitecturePage.tsx tetap
 * pakai named export, konsisten dengan seluruh halaman lain di project ini.
 */
const ArchitecturePage = lazy(() =>
  import("@/features/architecture/pages/ArchitecturePage").then((module) => ({
    default: module.ArchitecturePage,
  })),
);

/**
 * Phase 5 Step 5A: + Commits. Route statistics/health menyusul sesuai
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
        <Route
          path={routePaths.architecture}
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <ArchitecturePage />
            </Suspense>
          }
        />
        <Route path={routePaths.contributors} element={<ContributorsPage />} />
        <Route path={routePaths.commits} element={<CommitsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
