import type { FileTreeNode, FileTreeNodeType, RepositoryTree } from "@/domain/file-system/FileTreeNode";
import type {
  GithubTreeItem,
  GithubTreeResponse,
} from "@/services/github/repositories/types/GithubTreeResponse";

function mapNodeType(rawType: GithubTreeItem["type"]): FileTreeNodeType {
  switch (rawType) {
    case "blob":
      return "file";
    case "tree":
      return "directory";
    case "commit":
      return "submodule";
  }
}

function getNameFromPath(path: string): string {
  const lastSlash = path.lastIndexOf("/");
  return lastSlash === -1 ? path : path.slice(lastSlash + 1);
}

function mapTreeItem(raw: GithubTreeItem): FileTreeNode {
  return {
    path: raw.path,
    name: getNameFromPath(raw.path),
    type: mapNodeType(raw.type),
    sizeBytes: raw.size ?? null,
    sha: raw.sha,
  };
}

export function mapRepositoryTree(raw: GithubTreeResponse): RepositoryTree {
  return {
    nodes: raw.tree.map(mapTreeItem),
    truncated: raw.truncated,
  };
}
