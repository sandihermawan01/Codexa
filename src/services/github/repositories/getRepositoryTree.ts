import { err, ok, type Result } from "@/domain/shared/result";
import type { RepositoryTree } from "@/domain/file-system/FileTreeNode";
import { GithubApiError } from "@/services/github/client/githubApiError";
import { githubFetch } from "@/services/github/client/githubFetch";
import { mapRepositoryTree } from "@/services/github/repositories/mappers/mapRepositoryTree";
import type { GithubTreeResponse } from "@/services/github/repositories/types/GithubTreeResponse";

export interface GetRepositoryTreeParams {
  owner: string;
  repo: string;
  /** Nama branch atau tree SHA. Biasanya diisi defaultBranch dari RepositoryMetadata. */
  ref: string;
  signal?: AbortSignal;
  accessToken?: string;
}

/**
 * Mengambil seluruh file tree repository secara rekursif dalam SATU request
 * (pakai `recursive=1`). Kalau repo sangat besar, GitHub akan memotong
 * response (`truncated: true`) — di-passthrough ke domain model, UI wajib
 * menangani kasus ini (lihat RepositoryTree.truncated).
 */
export async function getRepositoryTree({
  owner,
  repo,
  ref,
  signal,
  accessToken,
}: GetRepositoryTreeParams): Promise<Result<RepositoryTree, GithubApiError>> {
  try {
    // encodeURIComponent perlu untuk branch name yang mengandung "/"
    // (mis. "feature/new-ui") supaya tidak ditafsirkan sebagai path segment.
    const { data } = await githubFetch<GithubTreeResponse>({
      path: `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(ref)}`,
      searchParams: { recursive: 1 },
      signal,
      accessToken,
    });

    return ok(mapRepositoryTree(data));
  } catch (error) {
    if (error instanceof GithubApiError) {
      return err(error);
    }

    return err(
      new GithubApiError("Terjadi error tidak terduga saat mengambil file tree.", {
        code: "unknown",
        cause: error,
      }),
    );
  }
}
