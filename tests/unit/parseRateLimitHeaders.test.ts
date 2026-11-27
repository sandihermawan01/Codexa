import { describe, expect, it } from "vitest";
import { parseRateLimitHeaders } from "@/services/github/rate-limit/RateLimitInfo";

function buildHeaders(entries: Record<string, string>): Headers {
  return new Headers(entries);
}

describe("parseRateLimitHeaders", () => {
  it("parsing header lengkap dengan benar", () => {
    const headers = buildHeaders({
      "x-ratelimit-limit": "60",
      "x-ratelimit-remaining": "59",
      "x-ratelimit-used": "1",
      "x-ratelimit-reset": "1700000000",
      "x-ratelimit-resource": "core",
    });

    const result = parseRateLimitHeaders(headers);

    expect(result).not.toBeNull();
    expect(result?.limit).toBe(60);
    expect(result?.remaining).toBe(59);
    expect(result?.used).toBe(1);
    expect(result?.resource).toBe("core");
    expect(result?.resetAt.getTime()).toBe(1700000000 * 1000);
  });

  it("menghitung 'used' dari limit-remaining jika header used tidak ada", () => {
    const headers = buildHeaders({
      "x-ratelimit-limit": "60",
      "x-ratelimit-remaining": "55",
      "x-ratelimit-reset": "1700000000",
    });

    const result = parseRateLimitHeaders(headers);
    expect(result?.used).toBe(5);
  });

  it("mengembalikan null jika header rate limit tidak ada", () => {
    const headers = buildHeaders({ "content-type": "application/json" });
    expect(parseRateLimitHeaders(headers)).toBeNull();
  });
});
