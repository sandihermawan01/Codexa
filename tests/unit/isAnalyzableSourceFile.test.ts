import { describe, expect, it } from "vitest";
import { isAnalyzableSourceFile } from "@/analyzers/dependencies/isAnalyzableSourceFile";

describe("isAnalyzableSourceFile", () => {
  it("file .ts/.tsx/.js/.jsx -> true", () => {
    expect(isAnalyzableSourceFile("src/App.tsx")).toBe(true);
    expect(isAnalyzableSourceFile("src/utils/cn.ts")).toBe(true);
    expect(isAnalyzableSourceFile("scripts/build.js")).toBe(true);
    expect(isAnalyzableSourceFile("src/Legacy.jsx")).toBe(true);
  });

  it("file non-source (.md, .json, .css) -> false", () => {
    expect(isAnalyzableSourceFile("README.md")).toBe(false);
    expect(isAnalyzableSourceFile("package.json")).toBe(false);
    expect(isAnalyzableSourceFile("src/styles.css")).toBe(false);
  });

  it("file di dalam node_modules -> false walau ekstensi cocok", () => {
    expect(isAnalyzableSourceFile("node_modules/react/index.js")).toBe(false);
  });

  it("file di dalam dist/build -> false", () => {
    expect(isAnalyzableSourceFile("dist/bundle.js")).toBe(false);
    expect(isAnalyzableSourceFile("packages/app/build/index.js")).toBe(false);
  });

  it("file biasa di folder bernama mirip tapi beda (distfiles) -> true", () => {
    // Pastikan exclude match SEGMENT persis, bukan substring folder.
    expect(isAnalyzableSourceFile("distfiles/helper.ts")).toBe(true);
  });
});
