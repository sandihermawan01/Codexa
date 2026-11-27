import { describe, expect, it } from "vitest";
import {
  buildGithubAppInstallUrl,
  buildGithubAuthorizeUrl,
  generateAuthState,
} from "@/services/github/auth/githubAuthUrls";

describe("generateAuthState", () => {
  it("menghasilkan string hex 64 karakter (32 byte)", () => {
    const state = generateAuthState();
    expect(state).toMatch(/^[0-9a-f]{64}$/);
  });

  it("menghasilkan state berbeda setiap dipanggil", () => {
    const a = generateAuthState();
    const b = generateAuthState();
    expect(a).not.toBe(b);
  });
});

describe("buildGithubAppInstallUrl", () => {
  it("membangun URL install+authorize dengan state ter-encode", () => {
    const url = buildGithubAppInstallUrl({ appSlug: "codexa-dev", state: "abc123" });
    expect(url).toBe("https://github.com/apps/codexa-dev/installations/new?state=abc123");
  });
});

describe("buildGithubAuthorizeUrl", () => {
  it("membangun URL authorize dengan client_id, redirect_uri, dan state", () => {
    const url = buildGithubAuthorizeUrl({
      clientId: "Iv1.abc123",
      redirectUri: "http://localhost:5173/auth/callback",
      state: "xyz789",
    });

    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe("https://github.com/login/oauth/authorize");
    expect(parsed.searchParams.get("client_id")).toBe("Iv1.abc123");
    expect(parsed.searchParams.get("redirect_uri")).toBe(
      "http://localhost:5173/auth/callback",
    );
    expect(parsed.searchParams.get("state")).toBe("xyz789");
  });
});
