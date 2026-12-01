import type {
  DependencyEdge,
  DependencyGraph,
  ExtractedImport,
  ModuleNode,
  UnresolvedImport,
} from "@/domain/dependency/DependencyGraph";
import { resolveImportSpecifier } from "@/analyzers/dependencies/resolveImportSpecifier";
import type { AliasConfig } from "@/analyzers/dependencies/parseTsconfigPaths";

export interface FileImports {
  path: string;
  imports: ExtractedImport[];
}

/**
 * Gabungkan hasil extractImports dari semua file source di repo jadi satu
 * DependencyGraph utuh: resolve tiap specifier, bangun edges, hitung
 * incoming/outgoing count per node, kumpulkan unresolved imports.
 *
 * `knownPaths` HARUS berisi path semua file di repo (bukan cuma file
 * source yang dianalisis) — supaya target resolusi (mis. aset non-JS yang
 * di-import) tetap bisa dicocokkan.
 *
 * `aliasConfig` opsional — hasil parseTsconfigPaths dari tsconfig.json
 * repo yang dianalisis, supaya import lewat path alias (mis. "@/...")
 * ikut ter-resolve jadi edge internal, bukan dianggap external package.
 */
export function buildDependencyGraph(
  filesImports: FileImports[],
  knownPaths: ReadonlySet<string>,
  aliasConfig?: AliasConfig,
): DependencyGraph {
  const edges: DependencyEdge[] = [];
  const unresolvedImports: UnresolvedImport[] = [];
  const incomingCount = new Map<string, number>();
  const outgoingCount = new Map<string, number>();
  const allNodePaths = new Set<string>();

  for (const file of filesImports) {
    allNodePaths.add(file.path);
    outgoingCount.set(file.path, outgoingCount.get(file.path) ?? 0);

    for (const importItem of file.imports) {
      const result = resolveImportSpecifier(
        file.path,
        importItem.specifier,
        knownPaths,
        aliasConfig,
      );

      if (result.kind === "unresolved") {
        unresolvedImports.push({ from: file.path, specifier: importItem.specifier });
        continue;
      }

      if (result.kind === "external-package" || !result.resolvedPath) {
        continue;
      }

      const to = result.resolvedPath;
      allNodePaths.add(to);
      edges.push({ from: file.path, to, kind: importItem.kind });
      outgoingCount.set(file.path, (outgoingCount.get(file.path) ?? 0) + 1);
      incomingCount.set(to, (incomingCount.get(to) ?? 0) + 1);
    }
  }

  const nodes: ModuleNode[] = Array.from(allNodePaths, (path) => ({
    path,
    incomingCount: incomingCount.get(path) ?? 0,
    outgoingCount: outgoingCount.get(path) ?? 0,
  }));

  return { nodes, edges, unresolvedImports };
}
