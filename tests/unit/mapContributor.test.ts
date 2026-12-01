import { describe, expect, it } from "vitest";
import { mapContributor } from "@/services/github/repositories/mappers/mapContributor";

describe("mapContributor", () => {
  it("memetakan field dengan benar", () => {
    const result = mapContributor({
      login: "octocat",
      avatar_url: "https://avatars.githubusercontent.com/u/1",
      html_url: "https://github.com/octocat",
      contributions: 1234,
      type: "User",
    });

    expect(result).toEqual({
      username: "octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/1",
      profileUrl: "https://github.com/octocat",
      contributionsCount: 1234,
    });
  });
});
