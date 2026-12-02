import { err, ok, type Result } from "@/domain/shared/result";
import type { Commit } from "@/domain/repository/Commit";
import { GithubApiError } from "@/services/github/client/githubApiError";
import { githubFetch } from "@/services/github/client/githubFetch";
import { parseLinkHeader } from "@/services/github/client/parseLinkHeader";
import { mapCommit } from "@/services/github/commits/mapCommit";
import type { GithubCommitResponse } from "@/services/github/commits/types/GithubCommitResponse";

export interface GetRepositoryCommitsParams {
  owner: string;
  repo: string;
  ref: string;
  page: number;
  perPage?: number;
  signal?: AbortSignal;
  accessToken?: string;
}

export interface RepositoryCommitsPage {
  commits: Commit[];
  hasNextPage: boolean;
  page: number;
}

export async function getRepositoryCommits({
  owner,
  repo,
  ref,
  page,
  perPage = 30,
  signal,
  accessToken,
}: GetRepositoryCommitsParams): Promise<Result<RepositoryCommitsPage, GithubApiError>> {
  try {
    const { data, headers } = await githubFetch<GithubCommitResponse[]>({
      path: `/repos/${owner}/${repo}/commits`,
      searchParams: { sha: ref, per_page: perPage, page },
      signal,
      accessToken,
    });

    const links = parseLinkHeader(headers.get("Link"));

    return ok({
      commits: data.map(mapCommit),
      hasNextPage: Boolean(links.next),
      page,
    });
  } catch (error) {
    if (error instanceof GithubApiError) {
      return err(error);
    }

    return err(
      new GithubApiError("Terjadi error tidak terduga saat mengambil commit history.", {
        code: "unknown",
        cause: error,
      }),
    );
  }
}
