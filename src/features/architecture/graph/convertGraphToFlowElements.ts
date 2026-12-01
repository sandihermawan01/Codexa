import type { Node, Edge } from "@xyflow/react";
import type { DependencyGraph } from "@/domain/dependency/DependencyGraph";

export interface ModuleNodeData extends Record<string, unknown> {
  label: string;
  fullPath: string;
  incomingCount: number;
  outgoingCount: number;
}

/**
 * Konversi DependencyGraph -> node/edge format @xyflow/react. Posisi node
 * sengaja {x:0, y:0} di sini — diisi oleh layoutWithElk.ts setelahnya.
 * Edge yang jadi bagian circular dependency ditandai lewat `data.isCycle`
 * supaya komponen bisa kasih style beda (warna merah/amber, dsb).
 */
export function convertGraphToFlowElements(
  graph: DependencyGraph,
  cycles: string[][],
): { nodes: Node<ModuleNodeData>[]; edges: Edge[] } {
  const cycleEdgeKeys = new Set<string>();
  for (const cycle of cycles) {
    for (let i = 0; i < cycle.length; i += 1) {
      const from = cycle[i];
      const to = cycle[(i + 1) % cycle.length];
      if (from && to) {
        cycleEdgeKeys.add(`${from}->${to}`);
      }
    }
  }

  const nodes: Node<ModuleNodeData>[] = graph.nodes.map((node) => {
    const lastSlash = node.path.lastIndexOf("/");
    const label = lastSlash === -1 ? node.path : node.path.slice(lastSlash + 1);

    return {
      id: node.path,
      position: { x: 0, y: 0 },
      data: {
        label,
        fullPath: node.path,
        incomingCount: node.incomingCount,
        outgoingCount: node.outgoingCount,
      },
      type: "module",
    };
  });

  const edges: Edge[] = graph.edges.map((edge, index) => {
    const isCycle = cycleEdgeKeys.has(`${edge.from}->${edge.to}`);

    return {
      id: `e${index}-${edge.from}->${edge.to}`,
      source: edge.from,
      target: edge.to,
      animated: edge.kind === "dynamic",
      style: isCycle ? { stroke: "#f3cd8e", strokeWidth: 2 } : { stroke: "#5ec0b3" },
      data: { isCycle, kind: edge.kind },
    };
  });

  return { nodes, edges };
}
