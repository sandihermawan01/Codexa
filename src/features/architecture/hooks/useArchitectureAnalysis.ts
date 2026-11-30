import { useEffect, useState } from "react";
import type { FileTreeNode } from "@/domain/file-system/FileTreeNode";
import type { ArchitectureAnalysisResult } from "@/domain/dependency/ArchitectureAnalysisResult";
import type {
  ArchitectureAnalysisRequest,
  ArchitectureAnalysisResponse,
} from "@/workers/architectureAnalysis.types";

export type ArchitectureAnalysisStatus = "idle" | "analyzing" | "done" | "error";

interface UseArchitectureAnalysisParams {
  owner: string | undefined;
  repo: string | undefined;
  accessToken: string | undefined;
  /** Nodes dari RepositoryTree (Phase 2) — undefined kalau tree belum siap. */
  nodes: readonly FileTreeNode[] | undefined;
}

interface UseArchitectureAnalysisResult {
  status: ArchitectureAnalysisStatus;
  progress: { completed: number; total: number } | null;
  result: ArchitectureAnalysisResult | null;
  errorMessage: string | null;
}

/**
 * Men-trigger analisis otomatis begitu `nodes` tersedia (sekali per
 * owner/repo). Worker dibuat & di-terminate di dalam effect yang sama —
 * aman terhadap React StrictMode double-invoke di development (worker
 * pertama langsung di-terminate sebelum sempat kerja berarti, worker
 * kedua yang benar-benar jalan — beda dari kasus refresh token GitHub
 * yang sekali-pakai, di sini tidak ada side-effect eksternal yang rusak
 * kalau di-cancel di tengah jalan).
 */
export function useArchitectureAnalysis({
  owner,
  repo,
  accessToken,
  nodes,
}: UseArchitectureAnalysisParams): UseArchitectureAnalysisResult {
  const [status, setStatus] = useState<ArchitectureAnalysisStatus>("idle");
  const [progress, setProgress] = useState<{ completed: number; total: number } | null>(null);
  const [result, setResult] = useState<ArchitectureAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!owner || !repo || !nodes) {
      return;
    }

    setStatus("analyzing");
    setProgress({ completed: 0, total: 0 });
    setResult(null);
    setErrorMessage(null);

    const worker = new Worker(
      new URL("@/workers/architectureAnalysis.worker.ts", import.meta.url),
      { type: "module" },
    );

    worker.onmessage = (event: MessageEvent<ArchitectureAnalysisResponse>) => {
      const data = event.data;

      if (data.type === "progress") {
        setProgress({ completed: data.completed, total: data.total });
      } else if (data.type === "result") {
        setResult(data.result);
        setStatus("done");
      } else if (data.type === "error") {
        setErrorMessage(data.message);
        setStatus("error");
      }
    };

    worker.onerror = (event) => {
      setErrorMessage(event.message || "Worker gagal dijalankan.");
      setStatus("error");
    };

    const request: ArchitectureAnalysisRequest = {
      type: "analyze",
      owner,
      repo,
      accessToken,
      nodes: [...nodes],
    };
    worker.postMessage(request);

    return () => {
      worker.terminate();
    };
    // Sengaja pakai Boolean(nodes) (bukan `nodes` langsung) supaya effect
    // re-run tepat saat transisi undefined->ready (tree query baru selesai
    // fetch), tapi TIDAK re-run tiap kali React Query kasih reference
    // array baru untuk data yang secara logis sama (yang akan sia-sia
    // re-trigger worker). `accessToken` sengaja juga tidak diikutkan
    // dengan alasan sama. Aman dari duplikasi kerja nyata di StrictMode
    // karena cleanup (`worker.terminate()`) benar-benar membatalkan
    // percobaan pertama sebelum percobaan kedua (nyata) mulai — tidak
    // seperti refresh token GitHub yang sekali-pakai, worker di sini
    // tidak punya side-effect eksternal yang rusak kalau dibatalkan di
    // tengah jalan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, repo, Boolean(nodes)]);

  return { status, progress, result, errorMessage };
}
