/**
 * Shape response mentah GET /repos/{owner}/{repo}/git/trees/{tree_sha}.
 * "blob" = file, "tree" = directory, "commit" = git submodule reference.
 */
export interface GithubTreeItem {
  path: string;
  type: "blob" | "tree" | "commit";
  sha: string;
  size?: number;
}

export interface GithubTreeResponse {
  sha: string;
  tree: GithubTreeItem[];
  truncated: boolean;
}
