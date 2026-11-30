import type { FileTreeNode } from "@/domain/file-system/FileTreeNode";
import type { ArchitectureAnalysisResult } from "@/domain/dependency/ArchitectureAnalysisResult";

export interface ArchitectureAnalysisRequest {
  type: "analyze";
  owner: string;
  repo: string;
  accessToken?: string;
  nodes: FileTreeNode[];
}

export type ArchitectureAnalysisResponse =
  | { type: "progress"; completed: number; total: number }
  | { type: "result"; result: ArchitectureAnalysisResult }
  | { type: "error"; message: string };
