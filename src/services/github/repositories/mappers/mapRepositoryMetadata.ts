import type { RepositoryMetadata } from "@/domain/repository/RepositoryMetadata";
import type { GithubRepositoryResponse } from "@/services/github/repositories/types/GithubRepositoryResponse";

/**
 * Satu-satunya tempat yang "tahu" bentuk response mentah GitHub untuk
 * repository metadata. Kalau GitHub ubah field/struktur, cukup ubah di sini.
 */
export function mapRepositoryMetadata(raw: GithubRepositoryResponse): RepositoryMetadata {
  return {
    owner: raw.owner.login,
    name: raw.name,
    fullName: raw.full_name,
    description: raw.description,
    defaultBranch: raw.default_branch,
    isPrivate: raw.private,
    isFork: raw.fork,
    starsCount: raw.stargazers_count,
    forksCount: raw.forks_count,
    openIssuesCount: raw.open_issues_count,
    primaryLanguage: raw.language,
    htmlUrl: raw.html_url,
    updatedAt: raw.updated_at,
  };
}
