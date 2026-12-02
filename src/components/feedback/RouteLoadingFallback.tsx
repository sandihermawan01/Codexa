import { Skeleton } from "@/components/ui/skeleton";

/**
 * Ditampilkan sebentar saat chunk JS halaman yang di-lazy-load (lihat
 * AppRouter.tsx) masih diunduh browser. Untuk koneksi normal biasanya
 * cuma kelihatan sekilas.
 */
export function RouteLoadingFallback() {
  return (
    <div className="mx-auto max-w-2xl space-y-2 px-6 py-8" role="status" aria-label="Memuat halaman">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-5 w-1/2" />
    </div>
  );
}
