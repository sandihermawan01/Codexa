import { useParams, Link } from "react-router-dom";
import { useRepositoryMetadataQuery } from "@/features/repository/hooks/useRepositoryMetadataQuery";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GithubApiError } from "@/services/github/client/githubApiError";
import { buildRepositoryPath } from "@/app/routes/routeConfig";

/**
 * Phase 1 Step 1A: smoke-test end-to-end GitHub API client.
 * Baru menampilkan metadata dasar repository. Architecture Intelligence,
 * file tree, dll menyusul di Phase 2–3 setelah tree service & analyzer
 * siap.
 */
export function RepositoryOverviewPage() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const query = useRepositoryMetadataQuery(owner, repo);

  return (
    <section className="mx-auto max-w-2xl px-6 py-12">
      <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
        {owner}/{repo}
      </p>

      {query.isPending ? <RepositoryOverviewSkeleton /> : null}

      {query.isError ? <RepositoryOverviewError error={query.error} /> : null}

      {query.isSuccess ? (
        <Card className="border-border/30 bg-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              {query.data.fullName}
              {query.data.isPrivate ? <Badge variant="secondary">Private</Badge> : null}
              {query.data.isFork ? <Badge variant="outline">Fork</Badge> : null}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted">
            <p>{query.data.description ?? "Tidak ada deskripsi."}</p>
            <dl className="grid grid-cols-2 gap-y-1">
              <dt>Default branch</dt>
              <dd className="font-mono text-foreground">{query.data.defaultBranch}</dd>
              <dt>Bahasa utama</dt>
              <dd className="text-foreground">{query.data.primaryLanguage ?? "—"}</dd>
              <dt>Stars</dt>
              <dd className="text-foreground">{query.data.starsCount.toLocaleString("id-ID")}</dd>
              <dt>Forks</dt>
              <dd className="text-foreground">{query.data.forksCount.toLocaleString("id-ID")}</dd>
            </dl>
            {owner && repo ? (
              <div className="flex gap-2">
                <Button asChild size="sm" className="bg-cyan hover:bg-sky text-canvas">
                  <Link to={buildRepositoryPath("explorer", owner, repo)}>Browse files</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link to={buildRepositoryPath("architecture", owner, repo)}>
                    Analyze architecture
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link to={buildRepositoryPath("contributors", owner, repo)}>Contributors</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link to={buildRepositoryPath("commits", owner, repo)}>Commits</Link>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}

function RepositoryOverviewSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-label="Memuat metadata repository">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

function RepositoryOverviewError({ error }: { error: Error }) {
  const isGithubError = error instanceof GithubApiError;

  return (
    <Alert variant="destructive">
      <AlertTitle>Gagal memuat repository</AlertTitle>
      <AlertDescription>
        {error.message}
        {isGithubError && error.rateLimit ? (
          <span className="mt-1 block font-mono text-xs opacity-80">
            Rate limit: {error.rateLimit.remaining}/{error.rateLimit.limit} tersisa, reset{" "}
            {error.rateLimit.resetAt.toLocaleTimeString("id-ID")}.
          </span>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
