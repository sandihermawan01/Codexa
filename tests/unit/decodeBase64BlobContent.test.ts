import { describe, expect, it } from "vitest";
import { decodeBase64BlobContent } from "@/services/github/repositories/decodeBase64BlobContent";

describe("decodeBase64BlobContent", () => {
  it("decode base64 sederhana dengan benar", () => {
    // "Hello, Codexa!" di-encode base64
    const base64 = btoa("Hello, Codexa!");
    expect(decodeBase64BlobContent(base64)).toBe("Hello, Codexa!");
  });

  it("menghapus newline yang disisipkan GitHub sebelum decode", () => {
    const original = "const x = 1;\nconsole.log(x);";
    const base64WithNewlines = btoa(original).replace(/(.{4})/g, "$1\n");
    expect(decodeBase64BlobContent(base64WithNewlines)).toBe(original);
  });

  it("melempar error untuk byte sequence yang bukan UTF-8 valid (file binary)", () => {
    // Byte 0xFF 0xFE bukan UTF-8 valid di awal sequence.
    const invalidUtf8Base64 = btoa("\xff\xfe\x00\x01");
    expect(() => decodeBase64BlobContent(invalidUtf8Base64)).toThrow();
  });

  it("menangani string kosong", () => {
    expect(decodeBase64BlobContent("")).toBe("");
  });
});
