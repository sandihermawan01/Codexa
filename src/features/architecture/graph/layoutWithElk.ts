import ELK from "elkjs/lib/elk.bundled.js";
import type { Node, Edge } from "@xyflow/react";
import type { ModuleNodeData } from "@/features/architecture/graph/convertGraphToFlowElements";

const elk = new ELK();

const NODE_WIDTH = 160;
const NODE_HEIGHT = 48;

/**
 * Hitung posisi tiap node pakai algoritma "layered" ELK (cocok untuk
 * dependency graph — arah aliran jelas, minim edge crossing). Dijalankan
 * di main thread (bukan Web Worker) — untuk ukuran graph yang sudah diuji
 * (~150 node/~370 edge) masih cukup cepat. Kalau nanti dipakai di repo
 * jauh lebih besar dan terasa nge-lag, pertimbangkan pindahkan ke worker
 * yang sama dengan analyzeRepositoryArchitecture.
 */
export async function layoutWithElk(
  nodes: Node<ModuleNodeData>[],
  edges: Edge[],
): Promise<Node<ModuleNodeData>[]> {
  const elkGraph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.spacing.nodeNode": "40",
      "elk.layered.spacing.nodeNodeBetweenLayers": "80",
    },
    children: nodes.map((node) => ({
      id: node.id,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      sources: [edge.source],
      targets: [edge.target],
    })),
  };

  const layoutResult = await elk.layout(elkGraph);
  const positionById = new Map<string, { x: number; y: number }>();

  for (const child of layoutResult.children ?? []) {
    positionById.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
  }

  return nodes.map((node) => ({
    ...node,
    position: positionById.get(node.id) ?? node.position,
  }));
}
