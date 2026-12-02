/**
 * Parsing header `Link` GitHub API, format:
 * `<https://api.github.com/...?page=2>; rel="next", <...>; rel="last"`
 *
 * Dipakai untuk tahu apakah masih ada halaman berikutnya tanpa harus
 * fetch satu halaman ekstra cuma buat ngecek (GitHub tidak kasih total
 * count di body response list endpoint).
 */
export function parseLinkHeader(headerValue: string | null): Record<string, string> {
  if (!headerValue) {
    return {};
  }

  const links: Record<string, string> = {};

  for (const part of headerValue.split(",")) {
    const match = part.match(/<([^>]+)>;\s*rel="([^"]+)"/);
    if (match) {
      const [, url, rel] = match;
      if (url && rel) {
        links[rel] = url;
      }
    }
  }

  return links;
}
