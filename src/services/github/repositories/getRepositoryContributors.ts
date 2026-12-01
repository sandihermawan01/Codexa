import { err, ok, type Result } from "@/domain/shared/result";
import type { Contributor } from "@/domain/repository/Contributor";
import { GithubApiError } from "@/services/github/client/githubApiError";
import { githubFetch } from "@/services/github/client/githubFetch";
import { mapContributor } from "@/services/github/repositories/mappers/mapContributor";
import type { GithubContributorResponse } from "@/services/github/repositories/types/GithubContributorResponse";

export interface GetRepositoryContributorsParams {
  owner: string;
  repo: string;
  signal?: AbortSignal;
  accessToken?: string;
}

/**
 * Ambil halaman pertama kontributor (per_page=100, maksimal yang GitHub
 * izinkan). KETERBATASAN SENGAJA: repo dengan >100 kontributor hanya
 * menampilkan 100 teratas — pagination "load more" bisa ditambah nanti
 * kalau dibutuhkan, belum prioritas untuk MVP.
 *
 * GitHub tidak menjamin urutan response terurut berdasar kontribusi, jadi
 * kita sort eksplisit di sini (descending) supaya konsisten.
 */
export async function getRepositoryContributors({
  owner,
  repo,
  signal,
  accessToken,
}: GetRepositoryContributorsParams): Promise<Result<Contributor[], GithubApiError>> {
  try {
    const { data } = await githubFetch<GithubContributorResponse[]>({
      path: `/repos/${owner}/${repo}/contributors`,
      searchParams: { per_page: 100 },
      signal,
      accessToken,
    });

    const contributors = data
      .filter((raw) => raw.type === "User") // exclude bot/organization accounts dari daftar kontributor manusia
      .map(mapContributor)
      .sort((a, b) => b.contributionsCount - a.contributionsCount);

    return ok(contributors);
  } catch (error) {
    if (error instanceof GithubApiError) {
      return err(error);
    }

    return err(
      new GithubApiError("Terjadi error tidak terduga saat mengambil daftar kontributor.", {
        code: "unknown",
        cause: error,
      }),
    );
  }
}
