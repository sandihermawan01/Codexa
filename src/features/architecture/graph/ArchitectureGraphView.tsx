import { useEffect, useMemo, useState } from "react";
import { ReactFlow, Background, Controls, MiniMap, type Node, type Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  convertGraphToFlowElements,
  type ModuleNodeData,
} from "@/features/architecture/graph/convertGraphToFlowElements";
import { layoutWithElk } from "@/features/architecture/graph/layoutWithElk";
import { ModuleNodeComponent } from "@/features/architecture/graph/ModuleNodeComponent";
import type { ArchitectureAnalysisResult } from "@/domain/dependency/ArchitectureAnalysisResult";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

const nodeTypes = { module: ModuleNodeComponent };

interface ArchitectureGraphViewProps {
  result: ArchitectureAnalysisResult;
}

/**
 * Canvas graph interaktif + file inspector panel. Layout dihitung sekali
 * tiap `result` berubah (bukan tiap render) lewat ELK, lihat layoutWithElk.ts.
 */
export function ArchitectureGraphView({ result }: ArchitectureGraphViewProps) {
  const [nodes, setNodes] = useState<Node<ModuleNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isLayouting, setIsLayouting] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLayouting(true);
    setSelectedNodeId(null);

    async function run() {
      const converted = convertGraphToFlowElements(result.graph, result.cycles);
      const positioned = await layoutWithElk(converted.nodes, converted.edges);

      if (cancelled) return;
      setNodes(positioned);
      setEdges(converted.edges);
      setIsLayouting(false);
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [result]);

  const selectedNodeData = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId)?.data,
    [nodes, selectedNodeId],
  );

  const incomingEdges = useMemo(
    () => (selectedNodeId ? edges.filter((edge) => edge.target === selectedNodeId) : []),
    [edges, selectedNodeId],
  );

  const outgoingEdges = useMemo(
    () => (selectedNodeId ? edges.filter((edge) => edge.source === selectedNodeId) : []),
    [edges, selectedNodeId],
  );

  if (isLayouting) {
    return (
      <div className="border-border/20 flex h-[70vh] items-center justify-center rounded-md border bg-surface/40 text-sm text-muted">
        Menyusun layout graph...
      </div>
    );
  }

  return (
    <div className="flex h-[70vh] gap-3">
      <div className="border-border/20 flex-1 overflow-hidden rounded-md border bg-surface/40">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_event, node) => setSelectedNodeId(node.id)}
          onPaneClick={() => setSelectedNodeId(null)}
          fitView
          colorMode="dark"
        >
          <Background />
          <Controls />
          <MiniMap pannable zoomable />
        </ReactFlow>
      </div>

      <Card className="border-border/30 w-72 shrink-0 bg-surface">
        <CardHeader>
          <CardTitle className="text-sm text-foreground">File Inspector</CardTitle>
        </CardHeader>
        <CardContent>
          {!selectedNodeData ? (
            <p className="text-xs text-muted">Klik salah satu node untuk lihat detailnya.</p>
          ) : (
            <ScrollArea className="h-[55vh]">
              <p className="mb-1 break-all font-mono text-xs text-foreground">
                {selectedNodeData.fullPath}
              </p>
              <p className="mb-3 text-xs text-muted">
                {selectedNodeData.incomingCount} incoming · {selectedNodeData.outgoingCount}{" "}
                outgoing
              </p>

              <p className="mb-1 text-xs font-semibold text-foreground">
                Imported by ({incomingEdges.length})
              </p>
              {incomingEdges.map((edge) => (
                <p key={edge.id} className="mb-1 break-all font-mono text-xs text-muted">
                  {edge.source}
                </p>
              ))}

              <p className="mb-1 mt-3 text-xs font-semibold text-foreground">
                Imports ({outgoingEdges.length})
              </p>
              {outgoingEdges.map((edge) => (
                <p key={edge.id} className="mb-1 break-all font-mono text-xs text-muted">
                  {edge.target}
                </p>
              ))}
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
