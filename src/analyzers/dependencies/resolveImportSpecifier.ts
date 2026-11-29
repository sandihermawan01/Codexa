import { dirnamePosix, joinAndNormalizePosix } from "@/domain/file-system/posixPath";

export type ResolvedImportKind = "internal" | "external-package" | "unresolved";

export interface ResolveImportResult {
  kind: ResolvedImportKind;
  resolvedPath: string | null;
}

const RESOLVABLE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json"];
const INDEX_FILENAMES = RESOLVABLE_EXTENSIONS.map((ext) => `/index${ext}`);

function tryResolveAgainstKnownPaths(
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

/**
 * Resolve satu import specifier jadi path file nyata di repo (kalau bisa).
 *
 * KETERBATASAN SENGAJA (MVP Phase 3 Step 3A): hanya resolve import RELATIF
 * (diawali "./" atau "../"). Bare specifier (mis. "react", "@/components/Button")
 * diklasifikasi "external-package" secara seragam — walau sebenarnya bisa
 * jadi itu path alias internal (seperti "@/..." yang Codexa sendiri pakai).
 * Resolusi alias butuh baca tsconfig.json milik repo yang dianalisis
 * (beda repo beda konfigurasi alias), direncanakan sebagai peningkatan
 * terpisah — lihat docs/ARCHITECTURE_INTELLIGENCE.md.
 */
export function resolveImportSpecifier(
  fromFilePath: string,
  specifier: string,
  knownPaths: ReadonlySet<string>,
): ResolveImportResult {
  if (!specifier.startsWith(".")) {
    return { kind: "external-package", resolvedPath: null };
  }

  const baseDir = dirnamePosix(fromFilePath);
  const candidateBasePath = joinAndNormalizePosix(baseDir, specifier);
  const resolvedPath = tryResolveAgainstKnownPaths(candidateBasePath, knownPaths);

  if (resolvedPath) {
    return { kind: "internal", resolvedPath };
  }

  return { kind: "unresolved", resolvedPath: null };
}
