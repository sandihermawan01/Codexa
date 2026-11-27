import { describe, expect, it } from "vitest";
import { classifyGithubErrorStatus } from "@/services/github/client/githubApiError";
import type { RateLimitInfo } from "@/services/github/rate-limit/RateLimitInfo";

function buildRateLimit(remaining: number): RateLimitInfo {
  return { limit: 60, remaining, used: 60 - remaining, resetAt: new Date(), resource: "core" };
}

describe("classifyGithubErrorStatus", () => {
  it("404 -> not_found", () => {
    expect(classifyGithubErrorStatus(404, null)).toBe("not_found");
  });

  it("401 -> unauthorized", () => {
    expect(classifyGithubErrorStatus(401, null)).toBe("unauthorized");
  });

  it("403 dengan rate limit habis -> rate_limited", () => {
    expect(classifyGithubErrorStatus(403, buildRateLimit(0))).toBe("rate_limited");
  });

  it("403 dengan rate limit masih tersisa -> forbidden (bukan rate limit)", () => {
    expect(classifyGithubErrorStatus(403, buildRateLimit(10))).toBe("forbidden");
  });

  it("403 tanpa info rate limit -> forbidden", () => {
    expect(classifyGithubErrorStatus(403, null)).toBe("forbidden");
  });

  it("status lain -> unknown", () => {
    expect(classifyGithubErrorStatus(500, null)).toBe("unknown");
  });
});
