import type { Commit } from "@/domain/repository/Commit";
import type { GithubCommitResponse } from "@/services/github/commits/types/GithubCommitResponse";

export function mapCommit(raw: GithubCommitResponse): Commit {
  return {
    sha: raw.sha,
    message: raw.commit.message,
    authorName: raw.author?.login ?? raw.commit.author.name,
    authorAvatarUrl: raw.author?.avatar_url ?? null,
    authoredAt: raw.commit.author.date,
    htmlUrl: raw.html_url,
  };
}
