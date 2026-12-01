import { describe, expect, it } from "vitest";
import { parseTsconfigPaths } from "@/analyzers/dependencies/parseTsconfigPaths";

describe("parseTsconfigPaths", () => {
  it("parsing tsconfig.json valid dengan baseUrl dan paths", () => {
    const content = `{
      "compilerOptions": {
        "baseUrl": ".",
        "paths": { "@/*": ["./src/*"] }
      }
    }`;

    expect(parseTsconfigPaths(content)).toEqual({
      baseUrl: "",
      paths: { "@/*": ["./src/*"] },
    });
  });

  it("normalisasi baseUrl './src' jadi 'src'", () => {
    const content = `{"compilerOptions":{"baseUrl":"./src","paths":{"~/*":["*"]}}}`;
    expect(parseTsconfigPaths(content)?.baseUrl).toBe("src");
  });

  it("menangani komentar // dan /* */ (JSONC)", () => {
    const content = `{
      // ini komentar baris
      "compilerOptions": {
        /* ini komentar blok */
        "baseUrl": ".",
        "paths": { "@/*": ["./src/*"] }
      }
    }`;

    expect(parseTsconfigPaths(content)).toEqual({
      baseUrl: "",
      paths: { "@/*": ["./src/*"] },
    });
  });

  it("menangani trailing comma", () => {
    const content = `{
      "compilerOptions": {
        "baseUrl": ".",
        "paths": { "@/*": ["./src/*"], },
      },
    }`;

    expect(parseTsconfigPaths(content)).toEqual({
      baseUrl: "",
      paths: { "@/*": ["./src/*"] },
    });
  });

  it("mengembalikan null kalau tidak ada compilerOptions.paths", () => {
    expect(parseTsconfigPaths(`{"compilerOptions":{"target":"ES2022"}}`)).toBeNull();
  });

  it("mengembalikan null kalau JSON invalid (bukan crash)", () => {
    expect(parseTsconfigPaths(`{ ini bukan json valid`)).toBeNull();
  });

  it("tidak salah strip '//' yang ada di dalam string literal", () => {
    const content = `{
      "compilerOptions": {
        "baseUrl": ".",
        "paths": { "@/*": ["./src/*"] }
      },
      "_comment": "https://example.com"
    }`;

    expect(parseTsconfigPaths(content)).toEqual({
      baseUrl: "",
      paths: { "@/*": ["./src/*"] },
    });
  });
});
