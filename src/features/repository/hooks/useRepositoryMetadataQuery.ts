import { useQuery } from "@tanstack/react-query";
import { getRepositoryMetadata } from "@/services/github/repositories/getRepositoryMetadata";

export function useRepositoryMetadataQuery(owner: string | undefined, repo: string | undefined) {
  return useQuery({
    queryKey: ["repository", owner, repo, "metadata"],
    queryFn: async ({ signal }) => {
      // owner/repo dijamin ada oleh `enabled` di bawah, tapi TypeScript
      // tidak tahu itu, jadi guard eksplisit (konsisten dengan
      // noUncheckedIndexedAccess di parseGithubRepositoryInput.ts).
      if (!owner || !repo) {
        throw new Error("owner dan repo wajib diisi.");
      }

      const result = await getRepositoryMetadata({ owner, repo, signal });

      if (!result.ok) {
        throw result.error;
      }

      return result.value;
    },
    enabled: Boolean(owner && repo),
    retry: (failureCount, error) => {
      // Jangan retry otomatis untuk 404/403 — itu bukan error transient.
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        (error.code === "not_found" || error.code === "forbidden" || error.code === "rate_limited")
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
}
