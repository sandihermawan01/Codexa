import type { DependencyGraph, ModuleNode } from "@/domain/dependency/DependencyGraph";

export interface FailedFileAnalysis {
  path: string;
  error: string;
}

export interface ArchitectureAnalysisResult {
  graph: DependencyGraph;
  cycles: string[][];
  orphanCandidates: ModuleNode[];
  filesAnalyzed: number;
  filesFailed: FailedFileAnalysis[];
}
