import { describe, expect, it } from "vitest";
import { isSessionExpired } from "@/domain/auth/AuthSession";

describe("isSessionExpired", () => {
  it("belum expired jika masih jauh dari expiresAt", () => {
    const session = { accessToken: "x", expiresAt: Date.now() + 60 * 60 * 1000 };
    expect(isSessionExpired(session)).toBe(false);
  });

  it("dianggap expired dalam buffer 60 detik sebelum expiresAt", () => {
    const now = Date.now();
    const session = { accessToken: "x", expiresAt: now + 30_000 };
    expect(isSessionExpired(session, now)).toBe(true);
  });

  it("expired jika sudah lewat waktunya", () => {
    const session = { accessToken: "x", expiresAt: Date.now() - 1000 };
    expect(isSessionExpired(session)).toBe(true);
  });
});
