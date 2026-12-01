export const RESOLVABLE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json"];
const INDEX_FILENAMES = RESOLVABLE_EXTENSIONS.map((ext) => `/index${ext}`);

/**
 * Coba cocokkan candidateBasePath terhadap knownPaths: exact match, lalu
 * dengan tiap ekstensi resolvable, lalu sebagai folder (index file).
 * Dipakai oleh resolveImportSpecifier.ts (import relatif) DAN
 * resolveAliasSpecifier.ts (alias tsconfig) — sengaja dipisah ke file ini
 * sendiri supaya kedua file itu tidak saling import (circular dependency).
 */
export function tryResolveAgainstKnownPaths(
  candidateBasePath: string,
  knownPaths: ReadonlySet<string>,
): string | null {
  if (knownPaths.has(candidateBasePath)) {
    return candidateBasePath;
  }

  for (const ext of RESOLVABLE_EXTENSIONS) {
    const withExt = `${candidateBasePath}${ext}`;
    if (knownPaths.has(withExt)) {
      return withExt;
    }
  }

  for (const indexSuffix of INDEX_FILENAMES) {
    const withIndex = `${candidateBasePath}${indexSuffix}`;
    if (knownPaths.has(withIndex)) {
      return withIndex;
    }
  }

  return null;
}
