import { useState } from "react";
import { ChevronRight, File, Folder, FolderGit2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FileTreeHierarchyNode } from "@/domain/file-system/buildFileTreeHierarchy";

interface FileTreeViewProps {
  nodes: FileTreeHierarchyNode[];
  /** Dibuka semua secara default — berguna saat hasil pencarian aktif. */
  defaultExpanded?: boolean;
  onSelectFile?: (node: FileTreeHierarchyNode) => void;
  selectedPath?: string;
}

export function FileTreeView({
  nodes,
  defaultExpanded = false,
  onSelectFile,
  selectedPath,
}: FileTreeViewProps) {
  return (
    <ul className="select-none text-sm">
      {nodes.map((node) => (
        <FileTreeRow
          key={node.path}
          node={node}
          depth={0}
          defaultExpanded={defaultExpanded}
          onSelectFile={onSelectFile}
          selectedPath={selectedPath}
        />
      ))}
    </ul>
  );
}

interface FileTreeRowProps {
  node: FileTreeHierarchyNode;
  depth: number;
  defaultExpanded: boolean;
  onSelectFile?: (node: FileTreeHierarchyNode) => void;
  selectedPath?: string;
}

function FileTreeRow({ node, depth, defaultExpanded, onSelectFile, selectedPath }: FileTreeRowProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const isDirectory = node.type === "directory";
  const isSelected = selectedPath === node.path;

  function handleClick() {
    if (isDirectory) {
      setIsExpanded((prev) => !prev);
    } else {
      onSelectFile?.(node);
    }
  }

  return (
    <li>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-sm px-2 py-1 text-left hover:bg-surface/80",
          isSelected && "bg-surface text-foreground",
          !isSelected && "text-muted",
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {isDirectory ? (
          <ChevronRight
            className={cn("h-3.5 w-3.5 shrink-0 transition-transform", isExpanded && "rotate-90")}
          />
        ) : (
          <span className="w-3.5 shrink-0" />
        )}

        <NodeIcon type={node.type} />

        <span className="truncate font-mono">{node.name}</span>
      </button>

      {isDirectory && isExpanded && node.children.length > 0 ? (
        <ul>
          {node.children.map((child) => (
            <FileTreeRow
              key={child.path}
              node={child}
              depth={depth + 1}
              defaultExpanded={defaultExpanded}
              onSelectFile={onSelectFile}
              selectedPath={selectedPath}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function NodeIcon({ type }: { type: FileTreeHierarchyNode["type"] }) {
  if (type === "directory") {
    return <Folder className="text-sky h-3.5 w-3.5 shrink-0" />;
  }
  if (type === "submodule") {
    return <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-amber" />;
  }
  return <File className="h-3.5 w-3.5 shrink-0 text-muted" />;
}
