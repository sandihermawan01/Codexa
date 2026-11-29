import { describe, expect, it } from "vitest";
import { buildDependencyGraph } from "@/analyzers/dependencies/buildDependencyGraph";

describe("buildDependencyGraph", () => {
  const knownPaths = new Set(["src/App.tsx", "src/components/Button.tsx", "src/utils/cn.ts"]);

  it("membangun edges dari import yang resolve", () => {
    const graph = buildDependencyGraph(
      [
        {
          path: "src/App.tsx",
          imports: [
            { specifier: "./components/Button", kind: "static" },
            { specifier: "react", kind: "static" },
          ],
        },
        { path: "src/components/Button.tsx", imports: [{ specifier: "../utils/cn", kind: "static" }] },
        { path: "src/utils/cn.ts", imports: [] },
      ],
      knownPaths,
    );

    expect(graph.edges).toEqual([
      { from: "src/App.tsx", to: "src/components/Button.tsx", kind: "static" },
      { from: "src/components/Button.tsx", to: "src/utils/cn.ts", kind: "static" },
    ]);
    expect(graph.unresolvedImports).toEqual([]);
  });

  it("menghitung incoming/outgoing count dengan benar", () => {
    const graph = buildDependencyGraph(
      [
        {
          path: "src/App.tsx",
          imports: [{ specifier: "./components/Button", kind: "static" }],
        },
        { path: "src/components/Button.tsx", imports: [{ specifier: "../utils/cn", kind: "static" }] },
        { path: "src/utils/cn.ts", imports: [] },
      ],
      knownPaths,
    );

    const app = graph.nodes.find((n) => n.path === "src/App.tsx");
    const button = graph.nodes.find((n) => n.path === "src/components/Button.tsx");
    const cn = graph.nodes.find((n) => n.path === "src/utils/cn.ts");

    expect(app).toEqual({ path: "src/App.tsx", incomingCount: 0, outgoingCount: 1 });
    expect(button).toEqual({
      path: "src/components/Button.tsx",
      incomingCount: 1,
      outgoingCount: 1,
    });
    expect(cn).toEqual({ path: "src/utils/cn.ts", incomingCount: 1, outgoingCount: 0 });
  });

  it("mencatat unresolved import, tidak jadi edge", () => {
    const graph = buildDependencyGraph(
      [{ path: "src/App.tsx", imports: [{ specifier: "./tidak-ada", kind: "static" }] }],
      knownPaths,
    );

    expect(graph.edges).toEqual([]);
    expect(graph.unresolvedImports).toEqual([
      { from: "src/App.tsx", specifier: "./tidak-ada" },
    ]);
  });

  it("external package tidak masuk edge maupun unresolved", () => {
    const graph = buildDependencyGraph(
      [{ path: "src/App.tsx", imports: [{ specifier: "react", kind: "static" }] }],
      knownPaths,
    );

    expect(graph.edges).toEqual([]);
    expect(graph.unresolvedImports).toEqual([]);
  });
});
