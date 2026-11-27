import { useNavigate } from "react-router-dom";
import { RepositoryUrlInputForm } from "@/features/home/components/RepositoryUrlInputForm";
import { buildRepositoryPath } from "@/app/routes/routeConfig";

/**
 * Landing page Codexa: hero copy + repository input.
 *
 * Phase 0: submit valid hanya mengarahkan ke path /:owner/:repo yang BELUM
 * punya halaman nyata (akan menampilkan NotFoundPage sementara). Ini
 * disengaja — wiring GitHub fetch & RepositoryOverviewPage baru masuk di
 * Phase 1 & 2.
 */
export function HomePage() {
  const navigate = useNavigate();

  function handleSubmitValid(owner: string, repo: string) {
    navigate(buildRepositoryPath("repositoryOverview", owner, repo));
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-6 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
        Codexa / Core experience
      </p>

      <h1 className="text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
        Understand your codebase.
        <br />
        Explore its galaxy.
      </h1>

      <p className="max-w-xl text-base text-muted">
        Codexa membantu kamu memahami struktur, relasi dependency, dan aktivitas
        repository GitHub lewat visualisasi interaktif — tanpa harus membaca file
        satu per satu.
      </p>

      <RepositoryUrlInputForm onSubmitValid={handleSubmitValid} />
    </section>
  );
}
