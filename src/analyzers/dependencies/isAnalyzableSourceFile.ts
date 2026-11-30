const ANALYZABLE_EXTENSIONS = new Set(["ts", "tsx", "js", "jsx", "mjs", "cjs"]);

/**
 * Folder yang HAMPIR PASTI isinya generated/vendored code, bukan source
 * asli — kalaupun ter-commit (jarang, tapi ada repo yang commit dist/),
 * tidak perlu ikut dianalisis karena cuma buang-buang fetch quota &
 * bikin graph penuh noise.
 */
const EXCLUDED_DIR_SEGMENTS = new Set([
  "node_modules",
  "dist",
  "build",
  "coverage",
  ".next",
  "out",
  "vendor",
]);

function getExtension(path: string): string {
  const lastDot = path.lastIndexOf(".");
  const lastSlash = path.lastIndexOf("/");
  if (lastDot === -1 || lastDot < lastSlash) return "";
  return path.slice(lastDot + 1).toLowerCase();
}

export function isAnalyzableSourceFile(path: string): boolean {
  if (!ANALYZABLE_EXTENSIONS.has(getExtension(path))) {
    return false;
  }

  const segments = path.split("/");
  return !segments.some((segment) => EXCLUDED_DIR_SEGMENTS.has(segment));
}
