import { describe, expect, it } from "vitest";
import {
  classifyFileForViewing,
  MAX_PREVIEWABLE_SIZE_BYTES,
} from "@/domain/file-system/classifyFileForViewing";

describe("classifyFileForViewing", () => {
  it("file teks biasa ukuran kecil -> text", () => {
    expect(classifyFileForViewing("src/index.ts", 2048)).toBe("text");
  });

  it("file tanpa ekstensi (mis. README, LICENSE) -> text", () => {
    expect(classifyFileForViewing("README", 2048)).toBe("text");
    expect(classifyFileForViewing("LICENSE", 2048)).toBe("text");
  });

  it("ekstensi gambar/font/binary -> binary", () => {
    expect(classifyFileForViewing("logo.png", 1000)).toBe("binary");
    expect(classifyFileForViewing("font.woff2", 1000)).toBe("binary");
    expect(classifyFileForViewing("archive.zip", 1000)).toBe("binary");
  });

  it("melebihi batas ukuran -> too-large, walau ekstensinya teks", () => {
    expect(classifyFileForViewing("huge.ts", MAX_PREVIEWABLE_SIZE_BYTES + 1)).toBe(
      "too-large",
    );
  });

  it("too-large diprioritaskan di atas binary (keduanya tetap too-large)", () => {
    expect(classifyFileForViewing("huge.png", MAX_PREVIEWABLE_SIZE_BYTES + 1)).toBe(
      "too-large",
    );
  });

  it("sizeBytes null (folder, dll) dianggap bukan too-large", () => {
    expect(classifyFileForViewing("src/index.ts", null)).toBe("text");
  });

  it("ekstensi tidak case-sensitive", () => {
    expect(classifyFileForViewing("logo.PNG", 1000)).toBe("binary");
  });

  it("file dengan titik di nama folder, bukan ekstensi (mis. v1.2/file)", () => {
    expect(classifyFileForViewing("v1.2/README", 1000)).toBe("text");
  });
});
