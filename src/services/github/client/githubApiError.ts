import type { RateLimitInfo } from "@/services/github/rate-limit/RateLimitInfo";

export type GithubErrorCode =
  | "not_found"
  | "rate_limited"
  | "forbidden"
  | "unauthorized"
  | "network_error"
  | "unknown";

export interface GithubApiErrorOptions {
  code: GithubErrorCode;
  status?: number;
  rateLimit?: RateLimitInfo | null;
  cause?: unknown;
}

export class GithubApiError extends Error {
  readonly code: GithubErrorCode;
  readonly status?: number;
  readonly rateLimit?: RateLimitInfo | null;

  constructor(message: string, options: GithubApiErrorOptions) {
    super(message, { cause: options.cause });
    this.name = "GithubApiError";
    this.code = options.code;
    this.status = options.status;
    this.rateLimit = options.rateLimit;
  }
}

/**
 * Pure function: klasifikasi HTTP status + rate limit info menjadi
 * GithubErrorCode. Dipisah dari githubFetch.ts supaya bisa di-unit-test
 * tanpa perlu mock network/fetch.
 */
export function classifyGithubErrorStatus(
  status: number,
  rateLimit: RateLimitInfo | null,
): GithubErrorCode {
  if (status === 404) {
    return "not_found";
  }

  if (status === 401) {
    return "unauthorized";
  }

  if (status === 403) {
    // GitHub memakai 403 untuk dua kasus berbeda: rate limit habis, atau
    // memang tidak punya akses (mis. repo privat tanpa token). Bedanya
    // dicek dari rate limit header, bukan dari status code saja.
    if (rateLimit && rateLimit.remaining === 0) {
      return "rate_limited";
    }
    return "forbidden";
  }

  return "unknown";
}

export function buildGithubErrorMessage(code: GithubErrorCode, status: number): string {
  switch (code) {
    case "not_found":
      return "Repository tidak ditemukan. Pastikan nama owner/repo benar dan repository bersifat publik.";
    case "unauthorized":
      return "Autentikasi diperlukan atau token tidak valid.";
    case "rate_limited":
      return "Rate limit GitHub API tercapai. Coba lagi beberapa saat lagi, atau login untuk limit lebih tinggi.";
    case "forbidden":
      return "Akses ditolak. Repository mungkin privat dan memerlukan autentikasi.";
    case "network_error":
      return "Gagal terhubung ke GitHub API. Periksa koneksi internet Anda.";
    default:
      return `GitHub API mengembalikan error tidak terduga (status ${status}).`;
  }
}
