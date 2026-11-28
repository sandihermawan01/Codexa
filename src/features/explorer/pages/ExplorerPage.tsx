import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useRepositoryMetadataQuery } from "@/features/repository/hooks/useRepositoryMetadataQuery";
import { useRepositoryTreeQuery } from "@/features/explorer/hooks/useRepositoryTreeQuery";
import { FileTreeView } from "@/features/explorer/components/FileTreeView";
import { FileContentPanel } from "@/features/explorer/components/FileContentPanel";
import {
  buildFileTreeHierarchy,
  filterFileTreeHierarchy,
  type FileTreeHierarchyNode,
} from "@/domain/file-system/buildFileTreeHierarchy";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

/**
 * Phase 2 Step 2B: browse file tree + search/filter + lihat isi file
 * (plain text, belum syntax highlighting — lihat catatan di
 * FileContentPanel.tsx).
 */
export function ExplorerPage() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const metadataQuery = useRepositoryMetadataQuery(owner, repo);
  const defaultBranch = metadataQuery.data?.defaultBranch;

  const treeQuery = useRepositoryTreeQuery(owner, repo, defaultBranch);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNode, setSelectedNode] = useState<FileTreeHierarchyNode | undefined>(
    undefined,
  );

  const hierarchy = useMemo(() => {
    if (!treeQuery.data) return [];
    return buildFileTreeHierarchy(treeQuery.data.nodes);
  }, [treeQuery.data]);

  const filteredHierarchy = useMemo(
    () => filterFileTreeHierarchy(hierarchy, searchQuery),
    [hierarchy, searchQuery],
  );

  const isLoading = metadataQuery.isPending || treeQuery.isPending;
  const error = metadataQuery.error ?? treeQuery.error;

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
        {owner}/{repo} · explorer
      </p>

      <Input
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder="Cari file atau package..."
        className="max-w-sm"
        disabled={isLoading}
      />

      {isLoading ? (
        <div className="space-y-2" role="status" aria-label="Memuat file tree">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-2/5" />
        </div>
      ) : null}

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Gagal memuat file tree</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : null}

      {treeQuery.data?.truncated ? (
        <Alert>
          <AlertTitle>Tree terpotong</AlertTitle>
          <AlertDescription>
            Repository ini terlalu besar — GitHub hanya mengirim sebagian file tree.
            Beberapa file mungkin tidak muncul di sini.
          </AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !error ? (
        <div className="flex h-[70vh] gap-3">
          <ScrollArea className="border-border/20 w-80 shrink-0 rounded-md border bg-surface/40 p-2">
            {filteredHierarchy.length === 0 ? (
              <p className="px-2 py-4 text-sm text-muted">
                Tidak ada file yang cocok dengan pencarian "{searchQuery}".
              </p>
            ) : (
              <FileTreeView
                nodes={filteredHierarchy}
                defaultExpanded={searchQuery.trim().length > 0}
                selectedPath={selectedNode?.path}
                onSelectFile={setSelectedNode}
              />
            )}
          </ScrollArea>

          <div className="border-border/20 flex-1 overflow-hidden rounded-md border bg-surface/40">
            <FileContentPanel
              owner={owner}
              repo={repo}
              node={selectedNode}
              repoHtmlUrl={metadataQuery.data?.htmlUrl}
              defaultBranch={defaultBranch}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
