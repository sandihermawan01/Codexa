export type FileViewKind = "text" | "binary" | "too-large";

/**
 * 1MB — batas wajar untuk preview di browser. Lebih besar dari ini,
 * arahkan user ke GitHub langsung daripada bikin tab browser berat/macet.
 */
export const MAX_PREVIEWABLE_SIZE_BYTES = 1_000_000;

/**
 * Daftar ekstensi yang hampir pasti bukan teks biasa (gambar, font, biner,
 * arsip, media). TIDAK lengkap, tapi cukup untuk kasus umum — file aneh
 * yang lolos dari daftar ini akan ketahuan saat decode base64 gagal
 * (lihat decodeBase64BlobContent), bukan diam-diam salah tampil.
 */
const BINARY_EXTENSIONS = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "bmp", "ico",
  "woff", "woff2", "ttf", "otf", "eot",
  "zip", "tar", "gz", "7z", "rar",
  "exe", "dll", "so", "dylib", "bin", "class", "jar",
  "mp4", "mp3", "mov", "avi", "wav", "flac", "ogg",
  "pdf",
]);

function getFileExtension(path: string): string {
  const lastDot = path.lastIndexOf(".");
  const lastSlash = path.lastIndexOf("/");
  if (lastDot === -1 || lastDot < lastSlash) return "";
  return path.slice(lastDot + 1).toLowerCase();
}

export function classifyFileForViewing(path: string, sizeBytes: number | null): FileViewKind {
  if (sizeBytes !== null && sizeBytes > MAX_PREVIEWABLE_SIZE_BYTES) {
    return "too-large";
  }

  if (BINARY_EXTENSIONS.has(getFileExtension(path))) {
    return "binary";
  }

  return "text";
}
