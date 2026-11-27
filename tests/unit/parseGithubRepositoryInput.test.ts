import { describe, expect, it } from "vitest";
import { parseGithubRepositoryInput } from "@/utils/validators/parseGithubRepositoryInput";

describe("parseGithubRepositoryInput", () => {
  it("menerima format owner/repo sederhana", () => {
    const result = parseGithubRepositoryInput("facebook/react");
    expect(result).toEqual({ ok: true, value: { owner: "facebook", repo: "react" } });
  });

  it("menerima full URL github.com", () => {
    const result = parseGithubRepositoryInput("https://github.com/vercel/next.js");
    expect(result).toEqual({ ok: true, value: { owner: "vercel", repo: "next.js" } });
  });

  it("menerima URL tanpa protocol", () => {
    const result = parseGithubRepositoryInput("github.com/vercel/next.js");
    expect(result.ok).toBe(true);
  });

  it("menghapus suffix .git", () => {
    const result = parseGithubRepositoryInput("https://github.com/owner/repo.git");
    expect(result).toEqual({ ok: true, value: { owner: "owner", repo: "repo" } });
  });

  it("menolak input kosong", () => {
    const result = parseGithubRepositoryInput("   ");
    expect(result.ok).toBe(false);
  });

  it("menolak host selain github.com", () => {
    const result = parseGithubRepositoryInput("https://gitlab.com/owner/repo");
    expect(result.ok).toBe(false);
  });

  it("menolak input tanpa segmen repo", () => {
    const result = parseGithubRepositoryInput("facebook");
    expect(result.ok).toBe(false);
  });

  it("menolak karakter tidak valid pada owner", () => {
    const result = parseGithubRepositoryInput("own!er/repo");
    expect(result.ok).toBe(false);
  });

  it("menghapus leading slash secara lenient (bukan dianggap invalid)", () => {
    const result = parseGithubRepositoryInput("/facebook/react");
    expect(result).toEqual({ ok: true, value: { owner: "facebook", repo: "react" } });
  });
});
