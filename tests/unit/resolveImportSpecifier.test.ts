import { describe, expect, it } from "vitest";
import { resolveImportSpecifier } from "@/analyzers/dependencies/resolveImportSpecifier";

const knownPaths = new Set([
  "src/App.tsx",
  "src/components/Button.tsx",
  "src/utils/cn.ts",
  "src/features/home/index.ts",
  "src/data.json",
  "src/styles.css",
]);

describe("resolveImportSpecifier", () => {
  it("bare specifier (package eksternal) -> external-package", () => {
    const result = resolveImportSpecifier("src/App.tsx", "react", knownPaths);
    expect(result).toEqual({ kind: "external-package", resolvedPath: null });
  });

  it("path alias (@/...) tanpa aliasConfig -> external-package", () => {
    const result = resolveImportSpecifier("src/App.tsx", "@/utils/cn", knownPaths);
    expect(result.kind).toBe("external-package");
  });

  it("path alias (@/...) DENGAN aliasConfig -> internal, resolve ke file nyata", () => {
    const result = resolveImportSpecifier("src/App.tsx", "@/utils/cn", knownPaths, {
      baseUrl: "",
      paths: { "@/*": ["./src/*"] },
    });
    expect(result).toEqual({ kind: "internal", resolvedPath: "src/utils/cn.ts" });
  });

  it("alias yang tidak cocok pattern manapun tetap external-package walau ada aliasConfig", () => {
    const result = resolveImportSpecifier("src/App.tsx", "lodash", knownPaths, {
      baseUrl: "",
      paths: { "@/*": ["./src/*"] },
    });
    expect(result.kind).toBe("external-package");
  });

  it("relative import tanpa ekstensi, resolve pakai .tsx", () => {
    const result = resolveImportSpecifier(
      "src/App.tsx",
      "./components/Button",
      knownPaths,
    );
    expect(result).toEqual({ kind: "internal", resolvedPath: "src/components/Button.tsx" });
  });

  it("relative import naik folder (../)", () => {
    const result = resolveImportSpecifier(
      "src/components/Button.tsx",
      "../utils/cn",
      knownPaths,
    );
    expect(result).toEqual({ kind: "internal", resolvedPath: "src/utils/cn.ts" });
  });

  it("resolve ke index file dalam folder", () => {
    const result = resolveImportSpecifier(
      "src/App.tsx",
      "./features/home",
      knownPaths,
    );
    expect(result).toEqual({ kind: "internal", resolvedPath: "src/features/home/index.ts" });
  });

  it("resolve file dengan ekstensi eksplisit (.json)", () => {
    const result = resolveImportSpecifier("src/App.tsx", "./data.json", knownPaths);
    expect(result).toEqual({ kind: "internal", resolvedPath: "src/data.json" });
  });

  it("import relatif yang tidak ketemu -> unresolved", () => {
    const result = resolveImportSpecifier("src/App.tsx", "./tidak-ada", knownPaths);
    expect(result).toEqual({ kind: "unresolved", resolvedPath: null });
  });

  it("exact match tanpa perlu coba ekstensi", () => {
    const result = resolveImportSpecifier("src/App.tsx", "./styles.css", knownPaths);
    expect(result).toEqual({ kind: "internal", resolvedPath: "src/styles.css" });
  });
});
