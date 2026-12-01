import type { Contributor } from "@/domain/repository/Contributor";
import type { GithubContributorResponse } from "@/services/github/repositories/types/GithubContributorResponse";

export function mapContributor(raw: GithubContributorResponse): Contributor {
  return {
    username: raw.login,
    avatarUrl: raw.avatar_url,
    profileUrl: raw.html_url,
    contributionsCount: raw.contributions,
  };
}
