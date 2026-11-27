/**
 * Model domain repository yang sudah dinormalisasi.
 *
 * PENTING: tipe ini TIDAK boleh menjiplak bentuk response mentah GitHub API.
 * Layer services/github yang bertanggung jawab melakukan mapping dari raw
 * response ke tipe ini (lihat mapRepositoryMetadata.ts). Dengan begitu,
 * kalau GitHub ubah struktur API, cukup ubah mapper — domain & UI tidak
 * perlu tahu.
 */
export interface RepositoryMetadata {
  owner: string;
  name: string;
  fullName: string;
  description: string | null;
  defaultBranch: string;
  isPrivate: boolean;
  isFork: boolean;
  starsCount: number;
  forksCount: number;
  openIssuesCount: number;
  primaryLanguage: string | null;
  htmlUrl: string;
  updatedAt: string;
}
