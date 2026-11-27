import { describe, expect, it } from "vitest";
import { mapRepositoryMetadata } from "@/services/github/repositories/mappers/mapRepositoryMetadata";
import type { GithubRepositoryResponse } from "@/services/github/repositories/types/GithubRepositoryResponse";

function buildRawResponse(
  overrides: Partial<GithubRepositoryResponse> = {},
): GithubRepositoryResponse {
  return {
    name: "next.js",
    full_name: "vercel/next.js",
    description: "The React Framework",
    default_branch: "canary",
    private: false,
    fork: false,
    stargazers_count: 120000,
    forks_count: 26000,
    open_issues_count: 2500,
    language: "JavaScript",
    html_url: "https://github.com/vercel/next.js",
    updated_at: "2026-01-01T00:00:00Z",
    owner: { login: "vercel" },
    ...overrides,
  };
}

describe("mapRepositoryMetadata", () => {
  it("memetakan semua field dengan benar", () => {
    const result = mapRepositoryMetadata(buildRawResponse());

    expect(result).toEqual({
      owner: "vercel",
      name: "next.js",
      fullName: "vercel/next.js",
      description: "The React Framework",
      defaultBranch: "canary",
      isPrivate: false,
      isFork: false,
      starsCount: 120000,
      forksCount: 26000,
      openIssuesCount: 2500,
      primaryLanguage: "JavaScript",
      htmlUrl: "https://github.com/vercel/next.js",
      updatedAt: "2026-01-01T00:00:00Z",
    });
  });

  it("menangani description dan language null", () => {
    const result = mapRepositoryMetadata(
      buildRawResponse({ description: null, language: null }),
    );

    expect(result.description).toBeNull();
    expect(result.primaryLanguage).toBeNull();
  });

  it("memetakan repository privat/fork dengan benar", () => {
    const result = mapRepositoryMetadata(buildRawResponse({ private: true, fork: true }));

    expect(result.isPrivate).toBe(true);
    expect(result.isFork).toBe(true);
  });
});
