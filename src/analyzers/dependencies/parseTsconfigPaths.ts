export interface AliasConfig {
  /** Sudah dinormalisasi: "." atau "./" jadi "", "./src" jadi "src", dst. */
  baseUrl: string;
  paths: Record<string, string[]>;
}

/**
 * tsconfig.json nyatanya JSONC (boleh ada komentar `//` dan `/* *\/`, serta
 * trailing comma) — JSON.parse biasa akan gagal untuk file semacam itu.
 * Strip dulu sebelum parse, hati-hati supaya tidak ikut strip isi string
 * literal (mis. path yang kebetulan mengandung "//").
 */
function stripJsonComments(input: string): string {
  let result = "";
  let inString = false;
  let stringChar = "";
  let i = 0;

  while (i < input.length) {
    const char = input[i] ?? "";

    if (inString) {
      result += char;
      if (char === "\\") {
        result += input[i + 1] ?? "";
        i += 2;
        continue;
      }
      if (char === stringChar) inString = false;
      i += 1;
      continue;
    }

    if (char === '"' || char === "'") {
      inString = true;
      stringChar = char;
      result += char;
      i += 1;
      continue;
    }

    if (char === "/" && input[i + 1] === "/") {
      while (i < input.length && input[i] !== "\n") i += 1;
      continue;
    }

    if (char === "/" && input[i + 1] === "*") {
      i += 2;
      while (i < input.length && !(input[i] === "*" && input[i + 1] === "/")) i += 1;
      i += 2;
      continue;
    }

    result += char;
    i += 1;
  }

  return result;
}

function stripTrailingCommas(input: string): string {
  return input.replace(/,(\s*[}\]])/g, "$1");
}

function normalizeBaseUrl(raw: string): string {
  return raw
    .replace(/^\.\//, "")
    .replace(/^\.$/, "")
    .replace(/\/$/, "");
}

/**
 * KETERBATASAN SENGAJA: tidak mengikuti rantai "extends" (tsconfig yang
 * mewarisi config lain). Cakupan ini sudah menangani kasus umum — Next.js
 * secara khusus mengharuskan "paths" didefinisikan langsung di tsconfig.json
 * root (tidak lewat extends) supaya resolusi alias-nya berfungsi, jadi
 * kasus paling umum (termasuk screenshot project Next.js Boss) tetap kena.
 */
export function parseTsconfigPaths(tsconfigContent: string): AliasConfig | null {
  try {
    const cleaned = stripTrailingCommas(stripJsonComments(tsconfigContent));
    const parsed = JSON.parse(cleaned) as {
      compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
    };

    const paths = parsed.compilerOptions?.paths;
    if (!paths || Object.keys(paths).length === 0) {
      return null;
    }

    return {
      baseUrl: normalizeBaseUrl(parsed.compilerOptions?.baseUrl ?? "."),
      paths,
    };
  } catch {
    return null;
  }
}
