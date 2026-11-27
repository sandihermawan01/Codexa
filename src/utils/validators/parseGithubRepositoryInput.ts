import type { Result } from "@/domain/shared/result";

export interface ParsedGithubRepository {
  owner: string;
  repo: string;
}

const ALLOWED_HOSTS = new Set(["github.com", "www.github.com"]);

// GitHub username/org & repo name rules (disederhanakan untuk validasi awal):
// alphanumeric, strip (tidak di awal/akhir berurutan), underscore, titik untuk repo.
const SEGMENT_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9-_.]*$/;

/**
 * Parsing input pengguna menjadi { owner, repo } yang valid.
 * Menerima dua bentuk:
 *   1. "owner/repo"
 *   2. "https://github.com/owner/repo" (atau tanpa protocol/www)
 *
 * TIDAK melakukan network request — murni validasi format string.
 * Sesuai Master Build Prompt 7 (Security): resolver URL dibatasi hanya ke
 * host GitHub yang diizinkan.
 */
export function parseGithubRepositoryInput(
  rawInput: string,
): Result<ParsedGithubRepository, string> {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return { ok: false, error: "Repository tidak boleh kosong." };
  }

  const withoutProtocol = trimmed.replace(/^https?:\/\//i, "");
  const looksLikeUrl = withoutProtocol.includes("/") && withoutProtocol.includes(".");

  let candidatePath = withoutProtocol;

  if (looksLikeUrl && /^(www\.)?github\.com\//i.test(withoutProtocol)) {
    const hostSegments = withoutProtocol.split("/");
    const host = hostSegments[0];

    // withoutProtocol dijamin non-empty string (lolos !trimmed check di atas),
    // jadi split("/") selalu punya minimal 1 elemen. Guard ini murni untuk
    // memuaskan noUncheckedIndexedAccess, bukan menangani kasus nyata.
    if (!host || !ALLOWED_HOSTS.has(host.toLowerCase())) {
      return {
        ok: false,
        error: `Host "${host ?? ""}" tidak didukung. Gunakan github.com.`,
      };
    }

    candidatePath = hostSegments.slice(1).join("/");
  } else if (withoutProtocol.includes("://") || /^[a-z0-9.-]+\.[a-z]{2,}\//i.test(withoutProtocol)) {
    return { ok: false, error: "Hanya repository GitHub (github.com) yang didukung saat ini." };
  }

  const segments = candidatePath.split("/").filter(Boolean);

  if (segments.length < 2) {
    return {
      ok: false,
      error: 'Format harus "owner/repo", mis. "vercel/next.js".',
    };
  }

  const owner = segments[0];
  const repo = segments[1];

  // Sudah dijamin ada oleh check `segments.length < 2` di atas, tapi
  // noUncheckedIndexedAccess tetap mewajibkan guard eksplisit ini.
  if (!owner || !repo) {
    return {
      ok: false,
      error: 'Format harus "owner/repo", mis. "vercel/next.js".',
    };
  }

  if (!SEGMENT_PATTERN.test(owner)) {
    return { ok: false, error: `Nama owner "${owner}" tidak valid.` };
  }

  if (!SEGMENT_PATTERN.test(repo)) {
    return { ok: false, error: `Nama repository "${repo}" tidak valid.` };
  }

  return { ok: true, value: { owner, repo: repo.replace(/\.git$/i, "") } };
}
