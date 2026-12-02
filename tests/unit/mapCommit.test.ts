import { describe, expect, it } from "vitest";
import { mapCommit } from "@/services/github/commits/mapCommit";

describe("mapCommit", () => {
  it("memetakan field dengan author akun GitHub valid", () => {
    const result = mapCommit({
      sha: "abc123",
      html_url: "https://github.com/o/r/commit/abc123",
      commit: { message: "fix: bug\n\ndetail", author: { name: "Jane Doe", date: "2026-01-01T00:00:00Z" } },
      author: { login: "janedoe", avatar_url: "https://avatars.githubusercontent.com/u/1" },
    });

    expect(result).toEqual({
      sha: "abc123",
      message: "fix: bug\n\ndetail",
      authorName: "janedoe",
      authorAvatarUrl: "https://avatars.githubusercontent.com/u/1",
      authoredAt: "2026-01-01T00:00:00Z",
      htmlUrl: "https://github.com/o/r/commit/abc123",
    });
  });

  it("fallback ke nama dari commit.author kalau author (akun GitHub) null", () => {
    const result = mapCommit({
      sha: "def456",
      html_url: "https://github.com/o/r/commit/def456",
      commit: { message: "chore: x", author: { name: "Unlinked Author", date: "2026-01-02T00:00:00Z" } },
      author: null,
    });

    expect(result.authorName).toBe("Unlinked Author");
    expect(result.authorAvatarUrl).toBeNull();
  });
});
