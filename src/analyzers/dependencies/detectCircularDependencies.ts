import type { DependencyEdge } from "@/domain/dependency/DependencyGraph";

/**
 * Deteksi circular dependency lewat DFS dengan 3-warna (white/gray/black):
 * - white: belum dikunjungi
 * - gray: sedang dalam jalur DFS saat ini (ada di call stack)
 * - black: sudah selesai dikunjungi, tidak mungkin bagian dari cycle baru
 *
 * Ketemu edge menuju node "gray" = itu back-edge = ada cycle. Cycle
 * direkonstruksi dari posisi node itu di jalur DFS saat ini sampai akhir.
 *
 * KETERBATASAN: tidak men-dedupe cycle yang "sama" tapi start node-nya
 * beda (mis. A→B→A dan B→A→B dianggap 2 cycle terpisah walau secara
 * struktur sama) — cukup untuk MVP (fitur "ada cycle atau tidak" & "cycle
 * yang mana"), dedup sempurna bisa jadi peningkatan lanjutan.
 */
export function detectCircularDependencies(edges: DependencyEdge[]): string[][] {
  const adjacency = new Map<string, string[]>();

  for (const edge of edges) {
    const targets = adjacency.get(edge.from) ?? [];
    targets.push(edge.to);
    adjacency.set(edge.from, targets);
  }

  const color = new Map<string, "gray" | "black">();
  const pathStack: string[] = [];
  const cycles: string[][] = [];

  function visit(node: string) {
    color.set(node, "gray");
    pathStack.push(node);

    for (const neighbor of adjacency.get(node) ?? []) {
      const neighborColor = color.get(neighbor);

      if (neighborColor === "gray") {
        const cycleStartIndex = pathStack.indexOf(neighbor);
        cycles.push(pathStack.slice(cycleStartIndex));
      } else if (neighborColor !== "black") {
        visit(neighbor);
      }
    }

    pathStack.pop();
    color.set(node, "black");
  }

  for (const node of adjacency.keys()) {
    if (!color.has(node)) {
      visit(node);
    }
  }

  return cycles;
}
