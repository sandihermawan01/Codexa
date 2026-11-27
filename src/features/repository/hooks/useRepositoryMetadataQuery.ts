import { useQuery } from "@tanstack/react-query";
import { getRepositoryMetadata } from "@/services/github/repositories/getRepositoryMetadata";
import { useAuthStore } from "@/stores/authStore";

export function useRepositoryMetadataQuery(owner: string | undefined, repo: string | undefined) {
  const accessToken = useAuthStore((state) => state.session?.accessToken);

  return useQuery({
    queryKey: ["repository", owner, repo, "metadata", Boolean(accessToken)],
    queryFn: async ({ signal }) => {
      // owner/repo dijamin ada oleh `enabled` di bawah, tapi TypeScript
      // tidak tahu itu, jadi guard eksplisit (konsisten dengan
      // noUncheckedIndexedAccess di parseGithubRepositoryInput.ts).
      if (!owner || !repo) {
        throw new Error("owner dan repo wajib diisi.");
      }

      const result = await getRepositoryMetadata({ owner, repo, signal, accessToken });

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
