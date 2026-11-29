export type ImportKind = "static" | "dynamic";

export interface ExtractedImport {
  specifier: string;
  kind: ImportKind;
}

export interface DependencyEdge {
  from: string;
  to: string;
  kind: ImportKind;
}

export interface UnresolvedImport {
  from: string;
  specifier: string;
}

export interface ModuleNode {
  path: string;
  incomingCount: number;
  outgoingCount: number;
}

export interface DependencyGraph {
  nodes: ModuleNode[];
  edges: DependencyEdge[];
  /**
   * Import relatif (diawali "./" atau "../") yang TIDAK bisa di-resolve ke
   * file manapun di repo — biasanya tanda ada file yang hilang/dipindah,
   * atau asumsi resolver kita salah (lihat catatan di resolveImportSpecifier.ts
   * soal keterbatasan resolusi path alias).
   */
  unresolvedImports: UnresolvedImport[];
}
