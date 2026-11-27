export interface RateLimitInfo {
  limit: number;
  remaining: number;
  used: number;
  resetAt: Date;
  resource: string | null;
}

/**
 * Parsing header rate limit standar GitHub REST API:
 * x-ratelimit-limit, x-ratelimit-remaining, x-ratelimit-used,
 * x-ratelimit-reset (unix timestamp, detik), x-ratelimit-resource.
 *
 * Mengembalikan null jika header tidak lengkap (mis. response bukan dari
 * GitHub, atau endpoint yang memang tidak menyertakan rate limit info).
 */
export function parseRateLimitHeaders(headers: Headers): RateLimitInfo | null {
  const limitHeader = headers.get("x-ratelimit-limit");
  const remainingHeader = headers.get("x-ratelimit-remaining");
  const resetHeader = headers.get("x-ratelimit-reset");

  if (limitHeader === null || remainingHeader === null || resetHeader === null) {
    return null;
  }

  const limit = Number(limitHeader);
  const remaining = Number(remainingHeader);
  const resetEpochSeconds = Number(resetHeader);
  const usedHeader = headers.get("x-ratelimit-used");

  if (Number.isNaN(limit) || Number.isNaN(remaining) || Number.isNaN(resetEpochSeconds)) {
    return null;
  }

  return {
    limit,
    remaining,
    used: usedHeader !== null ? Number(usedHeader) : limit - remaining,
    resetAt: new Date(resetEpochSeconds * 1000),
    resource: headers.get("x-ratelimit-resource"),
  };
}
