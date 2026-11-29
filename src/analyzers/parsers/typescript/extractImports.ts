import ts from "typescript";
import type { ExtractedImport } from "@/domain/dependency/DependencyGraph";

function getScriptKind(filePath: string): ts.ScriptKind {
  if (filePath.endsWith(".tsx")) return ts.ScriptKind.TSX;
  if (filePath.endsWith(".ts")) return ts.ScriptKind.TS;
  if (filePath.endsWith(".jsx")) return ts.ScriptKind.JSX;
  return ts.ScriptKind.JS;
}

/**
 * Ekstrak semua import specifier dari satu file source code, pakai
 * TypeScript Compiler API (bisa parse .ts/.tsx/.js/.jsx — TS compiler API
 * memang didesain backward-compatible untuk parse plain JS juga).
 *
 * Mencakup:
 * - `import x from "..."` / `import "..."` (static)
 * - `export { x } from "..."` (re-export, dihitung sebagai dependency juga)
 * - `import("...")` (dynamic import)
 *
 * TIDAK mencakup (keterbatasan sengaja untuk MVP, lihat docs/ARCHITECTURE_INTELLIGENCE.md):
 * - `require("...")` CommonJS — jarang dipakai di codebase TS/React modern
 * - Import dengan specifier hasil ekspresi dinamis (mis. `import(getPath())`)
 *   — secara prinsip tidak bisa dianalisis statis
 *
 * File dengan syntax error TIDAK melempar exception — TypeScript Compiler
 * API tetap menghasilkan AST best-effort untuk source yang invalid/partial,
 * jadi kita tetap coba ekstrak apa yang bisa dibaca alih-alih gagal total.
 */
export function extractImports(filePath: string, sourceCode: string): ExtractedImport[] {
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceCode,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
    getScriptKind(filePath),
  );

  const imports: ExtractedImport[] = [];

  function visit(node: ts.Node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      imports.push({ specifier: node.moduleSpecifier.text, kind: "static" });
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const firstArg = node.arguments[0];
      if (firstArg && ts.isStringLiteral(firstArg)) {
        imports.push({ specifier: firstArg.text, kind: "dynamic" });
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return imports;
}
