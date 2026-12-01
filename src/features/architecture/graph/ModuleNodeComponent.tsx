import { Handle, Position } from "@xyflow/react";
import { cn } from "@/lib/utils";
import type { ModuleNodeData } from "@/features/architecture/graph/convertGraphToFlowElements";

interface ModuleNodeComponentProps {
  data: ModuleNodeData;
  selected?: boolean;
}

export function ModuleNodeComponent({ data, selected }: ModuleNodeComponentProps) {
  return (
    <div
      className={cn(
        "w-40 rounded-md border px-3 py-2 text-xs shadow-sm",
        selected ? "border-cyan bg-surface" : "border-border/40 bg-canvas",
      )}
    >
      <Handle type="target" position={Position.Left} className="!bg-cyan" />
      <p className="truncate font-mono font-medium text-foreground" title={data.fullPath}>
        {data.label}
      </p>
      <p className="text-muted">
        {data.incomingCount} in · {data.outgoingCount} out
      </p>
      <Handle type="source" position={Position.Right} className="!bg-cyan" />
    </div>
  );
}
