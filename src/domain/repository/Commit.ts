export interface Commit {
  sha: string;
  message: string;
  authorName: string;
  /** null kalau akun commit-nya tidak terhubung ke akun GitHub manapun. */
  authorAvatarUrl: string | null;
  authoredAt: string;
  htmlUrl: string;
}
