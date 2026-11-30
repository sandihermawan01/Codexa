import type { FileTreeNode } from "@/domain/file-system/FileTreeNode";
import type { ArchitectureAnalysisResult } from "@/domain/dependency/ArchitectureAnalysisResult";
import type { Result } from "@/domain/shared/result";
import { extractImports } from "@/analyzers/parsers/typescript/extractImports";
import { isAnalyzableSourceFile } from "@/analyzers/dependencies/isAnalyzableSourceFile";
import { buildDependencyGraph, type FileImports } from "@/analyzers/dependencies/buildDependencyGraph";
import { detectCircularDependencies } from "@/analyzers/dependencies/detectCircularDependencies";
import { findOrphanCandidates } from "@/analyzers/dependencies/findOrphanCandidates";
import { runWithConcurrencyLimit } from "@/utils/concurrency/runWithConcurrencyLimit";

export interface AnalyzeRepositoryArchitectureParams {
  /** Semua node dari RepositoryTree (file + folder), dipakai juga sebagai knownPaths untuk resolver. */
  nodes: readonly FileTreeNode[];
  /**
   * Di-inject (bukan hardcode getBlobContent) supaya logic ini bisa
   * di-unit-test dengan fetcher palsu, tanpa network sama sekali.
   * Wiring ke getBlobContent asli terjadi di layer Web Worker.
   */
  fetchFileContent: (node: FileTreeNode) => Promise<Result<string, { message: string }>>;
  concurrency?: number;
  onProgress?: (completed: number, total: number) => void;
}

export async function analyzeRepositoryArchitecture({
  nodes,
  fetchFileContent,
  concurrency = 6,
  onProgress,
}: AnalyzeRepositoryArchitectureParams): Promise<ArchitectureAnalysisResult> {
  const knownPaths = new Set(nodes.map((node) => node.path));
  const analyzableNodes = nodes.filter(
    (node) => node.type === "file" && isAnalyzableSourceFile(node.path),
  );

  let completedCount = 0;
  const filesFailed: ArchitectureAnalysisResult["filesFailed"] = [];

  const perFileResults = await runWithConcurrencyLimit(
    analyzableNodes,
    concurrency,
    async (node): Promise<FileImports | null> => {
      const result = await fetchFileContent(node);
      completedCount += 1;
      onProgress?.(completedCount, analyzableNodes.length);

      if (!result.ok) {
        filesFailed.push({ path: node.path, error: result.error.message });
        return null;
      }

      return { path: node.path, imports: extractImports(node.path, result.value) };
    },
  );

  const filesImports = perFileResults.filter((item): item is FileImports => item !== null);
  const graph = buildDependencyGraph(filesImports, knownPaths);
  const cycles = detectCircularDependencies(graph.edges);
  const orphanCandidates = findOrphanCandidates(graph.nodes);

  return {
    graph,
    cycles,
    orphanCandidates,
    filesAnalyzed: filesImports.length,
    filesFailed,
  };
}
