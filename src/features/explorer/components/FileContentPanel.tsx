import type { FileTreeHierarchyNode } from "@/domain/file-system/buildFileTreeHierarchy";
import { classifyFileForViewing } from "@/domain/file-system/classifyFileForViewing";
import { useFileContentQuery } from "@/features/explorer/hooks/useFileContentQuery";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";

interface FileContentPanelProps {
  owner: string | undefined;
  repo: string | undefined;
  node: FileTreeHierarchyNode | undefined;
  /** Dipakai untuk link "Lihat di GitHub" pada file binary/too-large. */
  repoHtmlUrl: string | undefined;
  defaultBranch: string | undefined;
}

/**
 * Phase 2 Step 2B. Render isi file sebagai plain text monospace — BELUM
 * ada syntax highlighting (sengaja ditunda: library syntax highlighting
 * lumayan menambah bundle size, lebih baik ditambahkan sebagai peningkatan
 * terpisah dengan lazy-loading per bahasa, bukan di-bundle penuh sekarang).
 */
export function FileContentPanel({
  owner,
  repo,
  node,
  repoHtmlUrl,
  defaultBranch,
}: FileContentPanelProps) {
  if (!node) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">
        Pilih file di sebelah kiri untuk melihat isinya.
      </div>
    );
  }

  const kind = classifyFileForViewing(node.path, node.sizeBytes);
  const githubBlobUrl =
    repoHtmlUrl && defaultBranch ? `${repoHtmlUrl}/blob/${defaultBranch}/${node.path}` : undefined;

  if (kind === "too-large") {
    return (
      <PanelMessage
        title="File terlalu besar untuk di-preview"
        description={`Ukuran file ${formatBytes(node.sizeBytes)} melebihi batas preview (1 MB).`}
        githubBlobUrl={githubBlobUrl}
      />
    );
  }

  if (kind === "binary") {
    return (
      <PanelMessage
        title="Preview tidak didukung"
        description="Ini bukan file teks (gambar, font, atau format binary lain)."
        githubBlobUrl={githubBlobUrl}
      />
    );
  }

  return (
    <TextFileContent
      owner={owner}
      repo={repo}
      node={node}
      githubBlobUrl={githubBlobUrl}
    />
  );
}

function TextFileContent({
  owner,
  repo,
  node,
  githubBlobUrl,
}: {
  owner: string | undefined;
  repo: string | undefined;
  node: FileTreeHierarchyNode;
  githubBlobUrl: string | undefined;
}) {
  const query = useFileContentQuery({
    owner,
    repo,
    path: node.path,
    sha: node.sha,
    sizeBytes: node.sizeBytes,
  });

  if (query.isPending) {
    return (
      <div className="space-y-2 p-4" role="status" aria-label="Memuat isi file">
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <PanelMessage
        title="Gagal memuat isi file"
        description={query.error.message}
        githubBlobUrl={githubBlobUrl}
      />
    );
  }

  return (
    <ScrollArea className="h-full">
      <pre className="p-4 font-mono text-xs leading-relaxed text-foreground">
        <code>{query.data}</code>
      </pre>
    </ScrollArea>
  );
}

function PanelMessage({
  title,
  description,
  githubBlobUrl,
}: {
  title: string;
  description: string;
  githubBlobUrl: string | undefined;
}) {
  return (
    <div className="p-4">
      <Alert>
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>
          {description}
          {githubBlobUrl ? (
            <a
              href={githubBlobUrl}
              target="_blank"
              rel="noreferrer"
              className="text-cyan mt-1 block underline"
            >
              Lihat di GitHub
            </a>
          ) : null}
        </AlertDescription>
      </Alert>
    </div>
  );
}

function formatBytes(bytes: number | null): string {
  if (bytes === null) return "tidak diketahui";
  const mb = bytes / 1_000_000;
  return mb >= 1 ? `${mb.toFixed(2)} MB` : `${(bytes / 1000).toFixed(0)} KB`;
}
