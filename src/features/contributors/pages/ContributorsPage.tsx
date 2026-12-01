import { useParams } from "react-router-dom";
import { useRepositoryContributorsQuery } from "@/features/contributors/hooks/useRepositoryContributorsQuery";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";

export function ContributorsPage() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const query = useRepositoryContributorsQuery(owner, repo);

  return (
    <section className="mx-auto max-w-3xl px-6 py-8">
      <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
        {owner}/{repo} · contributors
      </p>

      {query.isPending ? (
        <div className="space-y-2" role="status" aria-label="Memuat kontributor">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : null}

      {query.isError ? (
        <Alert variant="destructive">
          <AlertTitle>Gagal memuat kontributor</AlertTitle>
          <AlertDescription>{query.error.message}</AlertDescription>
        </Alert>
      ) : null}

      {query.isSuccess ? (
        <>
          <p className="mb-3 text-sm text-muted">
            {query.data.length} kontributor
            {query.data.length === 100 ? " (menampilkan 100 teratas)" : ""}
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            {query.data.map((contributor, index) => (
              <Card key={contributor.username} className="border-border/30 bg-surface">
                <CardContent className="flex items-center gap-3 p-3">
                  <span className="w-6 shrink-0 text-right font-mono text-xs text-muted">
                    {index + 1}
                  </span>
                  <img
                    src={contributor.avatarUrl}
                    alt={contributor.username}
                    className="h-10 w-10 shrink-0 rounded-full"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <a
                      href={contributor.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-cyan truncate font-medium text-foreground"
                    >
                      {contributor.username}
                    </a>
                    <p className="text-xs text-muted">
                      {contributor.contributionsCount.toLocaleString("id-ID")} kontribusi
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
