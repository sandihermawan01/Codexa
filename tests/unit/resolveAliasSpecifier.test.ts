import { describe, expect, it } from "vitest";
import { resolveAliasSpecifier } from "@/analyzers/dependencies/resolveAliasSpecifier";

const knownPaths = new Set(["src/utils/cn.ts", "src/components/Button.tsx", "packages/shared/index.ts"]);

describe("resolveAliasSpecifier", () => {
  it("resolve wildcard alias '@/*' -> './src/*'", () => {
    const result = resolveAliasSpecifier(
      "@/utils/cn",
      { baseUrl: "", paths: { "@/*": ["./src/*"] } },
      knownPaths,
    );
    expect(result).toBe("src/utils/cn.ts");
  });

  it("resolve alias dengan baseUrl non-root", () => {
    const result = resolveAliasSpecifier(
      "~/components/Button",
      { baseUrl: "src", paths: { "~/*": ["*"] } },
      knownPaths,
    );
    expect(result).toBe("src/components/Button.tsx");
  });

  it("resolve alias tanpa wildcard (exact match)", () => {
    const result = resolveAliasSpecifier(
      "shared",
      { baseUrl: "", paths: { shared: ["./packages/shared/index.ts"] } },
      knownPaths,
    );
    expect(result).toBe("packages/shared/index.ts");
  });

  it("specifier yang tidak cocok pattern manapun -> null", () => {
    const result = resolveAliasSpecifier(
      "react",
      { baseUrl: "", paths: { "@/*": ["./src/*"] } },
      knownPaths,
    );
    expect(result).toBeNull();
  });

  it("alias cocok pattern tapi target tidak ketemu di knownPaths -> null", () => {
    const result = resolveAliasSpecifier(
      "@/tidak-ada",
      { baseUrl: "", paths: { "@/*": ["./src/*"] } },
      knownPaths,
    );
    expect(result).toBeNull();
  });

  it("coba target kedua kalau target pertama gagal (multiple fallback paths)", () => {
    const result = resolveAliasSpecifier(
      "@/cn",
      { baseUrl: "", paths: { "@/*": ["./nonexistent/*", "./src/utils/*"] } },
      knownPaths,
    );
    expect(result).toBe("src/utils/cn.ts");
  });
});
