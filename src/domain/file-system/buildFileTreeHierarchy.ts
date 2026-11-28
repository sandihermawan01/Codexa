import type { FileTreeNode, FileTreeNodeType } from "@/domain/file-system/FileTreeNode";

export interface FileTreeHierarchyNode {
  path: string;
  name: string;
  type: FileTreeNodeType;
  sizeBytes: number | null;
  sha: string;
  children: FileTreeHierarchyNode[];
}

function getParentPath(path: string): string | null {
  const lastSlash = path.lastIndexOf("/");
  return lastSlash === -1 ? null : path.slice(0, lastSlash);
}

function sortChildrenRecursively(nodes: FileTreeHierarchyNode[]): void {
  nodes.sort((a, b) => {
    if (a.type !== b.type) {
      // Direktori & submodule selalu di atas file biasa.
      const rank = (type: FileTreeNodeType) => (type === "file" ? 1 : 0);
      return rank(a.type) - rank(b.type);
    }
    return a.name.localeCompare(b.name);
  });

  for (const node of nodes) {
    sortChildrenRecursively(node.children);
  }
}

/**
 * Mengubah daftar flat FileTreeNode (urutan dari GitHub tidak dijamin
 * parent-sebelum-child) jadi struktur nested siap-render, dengan folder
 * selalu tampil di atas file dan terurut alfabetis di tiap level.
 */
export function buildFileTreeHierarchy(nodes: FileTreeNode[]): FileTreeHierarchyNode[] {
  const byPath = new Map<string, FileTreeHierarchyNode>();

  for (const node of nodes) {
    byPath.set(node.path, {
      path: node.path,
      name: node.name,
      type: node.type,
      sizeBytes: node.sizeBytes,
      sha: node.sha,
      children: [],
    });
  }

  const roots: FileTreeHierarchyNode[] = [];

  for (const node of nodes) {
    const wrapper = byPath.get(node.path);
    if (!wrapper) continue; // tidak mungkin terjadi, tapi dijaga untuk noUncheckedIndexedAccess

    const parentPath = getParentPath(node.path);
    const parent = parentPath ? byPath.get(parentPath) : undefined;

    if (parent) {
      parent.children.push(wrapper);
    } else {
      roots.push(wrapper);
    }
  }

  sortChildrenRecursively(roots);
  return roots;
}

/**
 * Filter tree berdasarkan query pencarian (case-insensitive, substring
 * match pada path). Folder yang punya anak hasil match tetap ditampilkan
 * (supaya konteks lokasi file kelihatan), meski nama foldernya sendiri
 * tidak cocok query.
 */
export function filterFileTreeHierarchy(
  nodes: FileTreeHierarchyNode[],
  query: string,
): FileTreeHierarchyNode[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return nodes;
  }

  const result: FileTreeHierarchyNode[] = [];

  for (const node of nodes) {
    const selfMatches = node.path.toLowerCase().includes(normalizedQuery);
    const filteredChildren = filterFileTreeHierarchy(node.children, normalizedQuery);

    if (selfMatches || filteredChildren.length > 0) {
      result.push({
        ...node,
        children: selfMatches ? node.children : filteredChildren,
      });
    }
  }

  return result;
}
