import { describe, expect, it } from "vitest";
import { dirnamePosix, joinAndNormalizePosix } from "@/domain/file-system/posixPath";

describe("dirnamePosix", () => {
  it("mengambil direktori dari path bersarang", () => {
    expect(dirnamePosix("src/components/Button.tsx")).toBe("src/components");
  });

  it("mengembalikan string kosong untuk path tanpa folder", () => {
    expect(dirnamePosix("index.ts")).toBe("");
  });
});

describe("joinAndNormalizePosix", () => {
  it("resolve './' relatif ke file yang sama", () => {
    expect(joinAndNormalizePosix("src/components", "./Button")).toBe(
      "src/components/Button",
    );
  });

  it("resolve '../' naik satu level", () => {
    expect(joinAndNormalizePosix("src/components", "../utils/cn")).toBe("src/utils/cn");
  });

  it("resolve '../../' naik dua level", () => {
    expect(joinAndNormalizePosix("src/features/home/pages", "../../../utils/cn")).toBe(
      "src/utils/cn",
    );
  });

  it("baseDir kosong (file di root)", () => {
    expect(joinAndNormalizePosix("", "./utils")).toBe("utils");
  });

  it("menangani multiple './' berturut-turut", () => {
    expect(joinAndNormalizePosix("src", "././components/./Button")).toBe(
      "src/components/Button",
    );
  });
});
