import { useParams } from "react-router-dom";
import { useRepositoryMetadataQuery } from "@/features/repository/hooks/useRepositoryMetadataQuery";
import { useRepositoryCommitsQuery } from "@/features/commits/hooks/useRepositoryCommitsQuery";
import { formatRelativeTime } from "@/utils/dates/formatRelativeTime";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function CommitsPage() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const metadataQuery = useRepositoryMetadataQuery(owner, repo);
  const commitsQuery = useRepositoryCommitsQuery(owner, repo, metadataQuery.data?.defaultBranch);

  const isLoading = metadataQuery.isPending || commitsQuery.isPending;
  const allCommits = commitsQuery.data?.pages.flatMap((page) => page.commits) ?? [];

  return (
    <section className="mx-auto max-w-2xl px-6 py-8">
      <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
        {owner}/{repo} · commits
      </p>

      {isLoading ? (
        <div className="space-y-2" role="status" aria-label="Memuat commit history">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : null}

      {commitsQuery.isError ? (
        <Alert variant="destructive">
          <AlertTitle>Gagal memuat commit history</AlertTitle>
          <AlertDescription>{commitsQuery.error.message}</AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !commitsQuery.isError ? (
        <div className="space-y-2">
          {allCommits.map((commit) => (
            <Card key={commit.sha} className="border-border/30 bg-surface">
              <CardContent className="flex gap-3 p-3">
                {commit.authorAvatarUrl ? (
                  <img
                    src={commit.authorAvatarUrl}
                    alt={commit.authorName}
                    className="h-9 w-9 shrink-0 rounded-full"
                    loading="lazy"
                  />
                ) : (
                  <div className="bg-surface h-9 w-9 shrink-0 rounded-full border border-border/30" />
                )}

                <div className="min-w-0 flex-1">
                  <a
                    href={commit.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-cyan block truncate font-medium text-foreground"
                    title={commit.message}
                  >
                    {commit.message.split("\n")[0]}
                  </a>
                  <p className="text-xs text-muted">
                    <span className="font-mono">{commit.sha.slice(0, 7)}</span> ·{" "}
                    {commit.authorName} · {formatRelativeTime(commit.authoredAt)}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}

          {commitsQuery.hasNextPage ? (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={commitsQuery.isFetchingNextPage}
                onClick={() => void commitsQuery.fetchNextPage()}
              >
                {commitsQuery.isFetchingNextPage ? "Memuat..." : "Load more"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
