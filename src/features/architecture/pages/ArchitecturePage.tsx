import { useParams } from "react-router-dom";
import { useRepositoryMetadataQuery } from "@/features/repository/hooks/useRepositoryMetadataQuery";
import { useRepositoryTreeQuery } from "@/features/explorer/hooks/useRepositoryTreeQuery";
import { useArchitectureAnalysis } from "@/features/architecture/hooks/useArchitectureAnalysis";
import { useAuthStore } from "@/stores/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ArchitectureGraphView } from "@/features/architecture/graph/ArchitectureGraphView";

/**
 * Phase 3 Step 3C: analisis dependency + ringkasan statistik + visualisasi
 * graph interaktif (React Flow + ELK.js layout), termasuk file inspector
 * panel (klik node -> lihat incoming/outgoing).
 */
export function ArchitecturePage() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const accessToken = useAuthStore((state) => state.session?.accessToken);

  const metadataQuery = useRepositoryMetadataQuery(owner, repo);
  const treeQuery = useRepositoryTreeQuery(owner, repo, metadataQuery.data?.defaultBranch);

  const analysis = useArchitectureAnalysis({
    owner,
    repo,
    accessToken,
    nodes: treeQuery.data?.nodes,
  });

  const isPreparing = metadataQuery.isPending || treeQuery.isPending;

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-4 px-6 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
        {owner}/{repo} · architecture intelligence
      </p>

      {isPreparing ? (
        <div className="space-y-2" role="status" aria-label="Menyiapkan file tree">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-5 w-1/2" />
        </div>
      ) : null}

      {analysis.status === "analyzing" ? (
        <div className="space-y-2" role="status" aria-label="Menganalisis dependency">
          <p className="text-sm text-muted">
            Menganalisis dependency
            {analysis.progress && analysis.progress.total > 0
              ? ` — ${analysis.progress.completed}/${analysis.progress.total} file`
              : "..."}
          </p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
            <div
              className="bg-cyan h-full transition-all"
              style={{
                width:
                  analysis.progress && analysis.progress.total > 0
                    ? `${Math.round((analysis.progress.completed / analysis.progress.total) * 100)}%`
                    : "5%",
              }}
            />
          </div>
        </div>
      ) : null}

      {analysis.status === "error" ? (
        <Alert variant="destructive">
          <AlertTitle>Analisis gagal</AlertTitle>
          <AlertDescription>{analysis.errorMessage}</AlertDescription>
        </Alert>
      ) : null}

      {analysis.status === "done" && analysis.result ? (
        <>
          <ArchitectureSummary result={analysis.result} />
          <ArchitectureGraphView result={analysis.result} />
        </>
      ) : null}
    </section>
  );
}

function ArchitectureSummary({
  result,
}: {
  result: NonNullable<ReturnType<typeof useArchitectureAnalysis>["result"]>;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Files dianalisis" value={result.filesAnalyzed} />
        <StatCard label="Import connections" value={result.graph.edges.length} />
        <StatCard label="Circular dependency" value={result.cycles.length} tone={result.cycles.length > 0 ? "warning" : "default"} />
        <StatCard label="Orphan candidates" value={result.orphanCandidates.length} />
      </div>

      {result.graph.unresolvedImports.length > 0 ? (
        <Alert>
          <AlertTitle>{result.graph.unresolvedImports.length} unresolved import</AlertTitle>
          <AlertDescription>
            Import relatif yang tidak ketemu file tujuannya — mungkin file sudah
            dipindah/dihapus, atau resolver kami belum menangani pattern tertentu.
          </AlertDescription>
        </Alert>
      ) : null}

      {result.cycles.length > 0 ? (
        <Card className="border-border/30 bg-surface">
          <CardHeader>
            <CardTitle className="text-base text-foreground">Circular Dependencies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {result.cycles.map((cycle, index) => (
              <p key={index} className="break-all font-mono text-xs text-muted">
                {cycle.join(" → ")} → {cycle[0]}
              </p>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-border/30 bg-surface">
        <CardHeader>
          <CardTitle className="text-base text-foreground">Orphan Candidates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="mb-2 text-xs text-muted">
            Tidak ada referensi masuk terdeteksi. Ini TIDAK berarti "tidak terpakai" —
            entry point (mis. main.tsx) secara alami juga tidak punya referensi masuk.
          </p>
          {result.orphanCandidates.slice(0, 20).map((node) => (
            <p key={node.path} className="break-all font-mono text-xs text-foreground">
              {node.path}
            </p>
          ))}
          {result.orphanCandidates.length > 20 ? (
            <p className="text-xs text-muted">
              ...dan {result.orphanCandidates.length - 20} file lainnya.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {result.filesFailed.length > 0 ? (
        <Alert variant="destructive">
          <AlertTitle>{result.filesFailed.length} file gagal dianalisis</AlertTitle>
          <AlertDescription>
            Kemungkinan rate limit GitHub API tercapai di tengah proses. Coba login
            (kalau belum) untuk limit lebih tinggi, atau analisis ulang nanti.
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number;
  tone?: "default" | "warning";
}) {
  return (
    <div className="border-border/30 rounded-md border bg-surface p-3">
      <p className={tone === "warning" && value > 0 ? "text-amber text-2xl font-semibold" : "text-2xl font-semibold text-foreground"}>
        {value.toLocaleString("id-ID")}
      </p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
