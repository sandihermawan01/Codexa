/**
 * Decode base64 content dari GitHub Git Blobs API jadi UTF-8 text.
 *
 * GitHub menyisipkan newline tiap ~60 karakter di string base64-nya
 * (artefak formatting mereka), jadi perlu di-strip dulu sebelum di-decode.
 * Melempar error kalau isinya bukan UTF-8 valid — ini sinyal berguna kalau
 * file ternyata binary tapi lolos dari classifyFileForViewing (ekstensi
 * tidak dikenal), supaya caller bisa tangani sebagai "tidak bisa di-preview"
 * alih-alih diam-diam menampilkan teks acak/rusak.
 */
export function decodeBase64BlobContent(base64: string): string {
  const cleaned = base64.replace(/\n/g, "");
  const binaryString = atob(cleaned);
  const bytes = Uint8Array.from(binaryString, (char) => char.charCodeAt(0));

  // "fatal: true" bikin TextDecoder melempar error kalau byte sequence
  // bukan UTF-8 valid, alih-alih diam-diam mengganti jadi karakter "�".
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
