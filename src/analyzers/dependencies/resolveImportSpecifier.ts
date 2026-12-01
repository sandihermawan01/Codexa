import { dirnamePosix, joinAndNormalizePosix } from "@/domain/file-system/posixPath";
import { resolveAliasSpecifier } from "@/analyzers/dependencies/resolveAliasSpecifier";
import { tryResolveAgainstKnownPaths } from "@/analyzers/dependencies/resolvePathCandidates";
import type { AliasConfig } from "@/analyzers/dependencies/parseTsconfigPaths";

export type ResolvedImportKind = "internal" | "external-package" | "unresolved";

export interface ResolveImportResult {
  kind: ResolvedImportKind;
  resolvedPath: string | null;
}

/**
 * Resolve satu import specifier jadi path file nyata di repo (kalau bisa).
 *
 * Urutan resolusi:
 * 1. Import relatif ("./", "../") — selalu dicoba duluan.
 * 2. Kalau ada `aliasConfig` (dari tsconfig.json repo yang dianalisis) dan
 *    specifier cocok salah satu pattern alias-nya — coba resolve lewat itu.
 * 3. Kalau semua gagal — diklasifikasi "external-package" (asumsi memang
 *    package dari npm, bukan internal).
 */
export function resolveImportSpecifier(
  fromFilePath: string,
  specifier: string,
  knownPaths: ReadonlySet<string>,
  aliasConfig?: AliasConfig,
): ResolveImportResult {
  if (specifier.startsWith(".")) {
    const baseDir = dirnamePosix(fromFilePath);
    const candidateBasePath = joinAndNormalizePosix(baseDir, specifier);
    const resolvedPath = tryResolveAgainstKnownPaths(candidateBasePath, knownPaths);

    if (resolvedPath) {
      return { kind: "internal", resolvedPath };
    }

    return { kind: "unresolved", resolvedPath: null };
  }

  if (aliasConfig) {
    const aliasResolvedPath = resolveAliasSpecifier(specifier, aliasConfig, knownPaths);
    if (aliasResolvedPath) {
      return { kind: "internal", resolvedPath: aliasResolvedPath };
    }
  }

  return { kind: "external-package", resolvedPath: null };
}
