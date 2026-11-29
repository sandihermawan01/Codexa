/**
 * Implementasi minimal path.posix.join + normalize, karena browser/Web
 * Worker TIDAK punya modul 'path' Node.js bawaan. Sengaja ditulis sendiri
 * (bukan polyfill) supaya tidak nambah dependency untuk hal sekecil ini.
 */
export function dirnamePosix(filePath: string): string {
  const lastSlash = filePath.lastIndexOf("/");
  return lastSlash === -1 ? "" : filePath.slice(0, lastSlash);
}

/**
 * Gabung base directory + relative path, lalu resolve "." dan "..".
 * Contoh: joinAndNormalizePosix("src/components", "../utils/cn") -> "src/utils/cn"
 */
export function joinAndNormalizePosix(baseDir: string, relativePath: string): string {
  const combined = baseDir ? `${baseDir}/${relativePath}` : relativePath;
  const segments = combined.split("/");
  const resolved: string[] = [];

  for (const segment of segments) {
    if (segment === "" || segment === ".") {
      continue;
    }
    if (segment === "..") {
      resolved.pop();
      continue;
    }
    resolved.push(segment);
  }

  return resolved.join("/");
}
