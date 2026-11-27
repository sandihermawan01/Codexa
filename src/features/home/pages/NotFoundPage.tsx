import { Link } from "react-router-dom";
import { routePaths } from "@/app/routes/routeConfig";

/**
 * Ditampilkan untuk route yang belum diimplementasikan (termasuk
 * /:owner/:repo pada Phase 0) maupun path yang memang tidak ada.
 */
export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Halaman belum tersedia</h1>
      <p className="text-sm text-muted">
        Route ini belum diimplementasikan pada tahap pengembangan saat ini, atau
        path yang dituju tidak dikenali.
      </p>
      <Link to={routePaths.home} className="text-cyan text-sm underline">
        Kembali ke beranda
      </Link>
    </section>
  );
}
