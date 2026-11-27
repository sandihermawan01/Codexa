/**
 * Tipe node dalam file tree. "submodule" untuk git submodule reference
 * (muncul di monorepo yang pakai submodule) — ditampilkan beda di UI,
 * tidak bisa di-expand/browse isinya lewat API ini.
 */
export type FileTreeNodeType = "file" | "directory" | "submodule";

/**
 * Representasi flat (bukan nested) satu entry file/folder dari repository,
 * sudah dinormalisasi dari response GitHub. Struktur nested (parent-child)
 * dibangun terpisah lewat buildFileTreeHierarchy — domain model ini sendiri
 * sengaja flat supaya gampang di-filter/search sebelum disusun jadi tree.
 */
export interface FileTreeNode {
  path: string;
  name: string;
  type: FileTreeNodeType;
  sizeBytes: number | null;
  sha: string;
}

export interface RepositoryTree {
  nodes: FileTreeNode[];
  /**
   * true kalau GitHub memotong response (repo terlalu besar — lebih dari
   * 100.000 entry atau ada file >7MB). Kalau true, tree ini TIDAK LENGKAP,
   * UI wajib kasih tahu user.
   */
  truncated: boolean;
}
