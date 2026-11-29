import { describe, expect, it } from "vitest";
import { extractImports } from "@/analyzers/parsers/typescript/extractImports";

describe("extractImports", () => {
  it("ekstrak static import sederhana", () => {
    const source = `import React from "react";\nimport { Button } from "./Button";`;
    const result = extractImports("src/App.tsx", source);

    expect(result).toEqual([
      { specifier: "react", kind: "static" },
      { specifier: "./Button", kind: "static" },
    ]);
  });

  it("ekstrak side-effect import tanpa binding", () => {
    const result = extractImports("src/main.tsx", `import "./styles.css";`);
    expect(result).toEqual([{ specifier: "./styles.css", kind: "static" }]);
  });

  it("ekstrak re-export (export ... from)", () => {
    const result = extractImports(
      "src/index.ts",
      `export { foo } from "./foo";\nexport * from "./bar";`,
    );
    expect(result).toEqual([
      { specifier: "./foo", kind: "static" },
      { specifier: "./bar", kind: "static" },
    ]);
  });

  it("ekstrak dynamic import", () => {
    const result = extractImports(
      "src/lazy.ts",
      `const mod = await import("./heavy-module");`,
    );
    expect(result).toEqual([{ specifier: "./heavy-module", kind: "dynamic" }]);
  });

  it("file .tsx dengan JSX ter-parse tanpa error", () => {
    const source = `
      import { useState } from "react";
      export function Counter() {
        const [count, setCount] = useState(0);
        return <button onClick={() => setCount(count + 1)}>{count}</button>;
      }
    `;
    const result = extractImports("src/Counter.tsx", source);
    expect(result).toEqual([{ specifier: "react", kind: "static" }]);
  });

  it("file plain .js tanpa import apapun", () => {
    expect(extractImports("src/legacy.js", `console.log("hello");`)).toEqual([]);
  });

  it("tidak crash untuk source code dengan syntax error", () => {
    expect(() =>
      extractImports("src/broken.ts", `import { from "react";  const x = `),
    ).not.toThrow();
  });

  it("export type-only (export type) tetap ter-track sebagai dependency", () => {
    const result = extractImports(
      "src/types.ts",
      `export type { User } from "./User";`,
    );
    expect(result).toEqual([{ specifier: "./User", kind: "static" }]);
  });
});
