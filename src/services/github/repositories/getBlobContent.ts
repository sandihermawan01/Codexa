import { err, ok, type Result } from "@/domain/shared/result";
import { GithubApiError } from "@/services/github/client/githubApiError";
import { githubFetch } from "@/services/github/client/githubFetch";
import { decodeBase64BlobContent } from "@/services/github/repositories/decodeBase64BlobContent";
import type { GithubBlobResponse } from "@/services/github/repositories/types/GithubBlobResponse";

export interface GetBlobContentParams {
  owner: string;
  repo: string;
  /** Blob SHA — sudah tersedia dari FileTreeNode.sha (hasil Phase 2 Step 2A), tidak perlu fetch tambahan untuk dapat SHA ini. */
  sha: string;
  signal?: AbortSignal;
  accessToken?: string;
}

/**
 * Pakai Git Blobs API (bukan Contents API) karena kita sudah punya blob SHA
 * dari file tree — jadi tidak perlu kirim path/ref lagi, dan mendukung file
 * sampai 100MB (walau kita sendiri batasi preview di 1MB lewat
 * classifyFileForViewing, lihat domain/file-system).
 */
export async function getBlobContent({
  owner,
  repo,
  sha,
  signal,
  accessToken,
}: GetBlobContentParams): Promise<Result<string, GithubApiError>> {
  try {
    const { data } = await githubFetch<GithubBlobResponse>({
      path: `/repos/${owner}/${repo}/git/blobs/${sha}`,
      signal,
      accessToken,
    });

    if (data.encoding !== "base64") {
      return err(
        new GithubApiError(`Encoding "${data.encoding}" tidak didukung untuk preview.`, {
          code: "unknown",
        }),
      );
    }

    try {
      return ok(decodeBase64BlobContent(data.content));
    } catch (decodeError) {
      return err(
        new GithubApiError(
          "Gagal membaca isi file — kemungkinan ini file binary yang tidak terdeteksi dari ekstensinya.",
          { code: "unknown", cause: decodeError },
        ),
      );
    }
  } catch (error) {
    if (error instanceof GithubApiError) {
      return err(error);
    }

    return err(
      new GithubApiError("Terjadi error tidak terduga saat mengambil isi file.", {
        code: "unknown",
        cause: error,
      }),
    );
  }
}
