import { err, ok, type Result } from "@/domain/shared/result";
import type { RepositoryMetadata } from "@/domain/repository/RepositoryMetadata";
import { GithubApiError } from "@/services/github/client/githubApiError";
import { githubFetch } from "@/services/github/client/githubFetch";
import { mapRepositoryMetadata } from "@/services/github/repositories/mappers/mapRepositoryMetadata";
import type { GithubRepositoryResponse } from "@/services/github/repositories/types/GithubRepositoryResponse";

export interface GetRepositoryMetadataParams {
  owner: string;
  repo: string;
  signal?: AbortSignal;
  accessToken?: string;
}

/**
 * Mengambil metadata repository dari GitHub REST API.
 * Tidak melempar exception — error dikembalikan sebagai Result.err agar
 * pemanggil (hook/komponen) wajib menangani kasus gagal secara eksplisit.
 */
export async function getRepositoryMetadata({
  owner,
  repo,
  signal,
  accessToken,
}: GetRepositoryMetadataParams): Promise<Result<RepositoryMetadata, GithubApiError>> {
  try {
    const { data } = await githubFetch<GithubRepositoryResponse>({
      path: `/repos/${owner}/${repo}`,
      signal,
      accessToken,
    });

    return ok(mapRepositoryMetadata(data));
  } catch (error) {
    if (error instanceof GithubApiError) {
      return err(error);
    }

    // Seharusnya tidak pernah ke sini (githubFetch selalu melempar
    // GithubApiError), tapi dijaga agar Result tetap konsisten jika ada
    // error tak terduga (mis. JSON.parse gagal).
    return err(
      new GithubApiError("Terjadi error tidak terduga saat mengambil repository.", {
        code: "unknown",
        cause: error,
      }),
    );
  }
}
