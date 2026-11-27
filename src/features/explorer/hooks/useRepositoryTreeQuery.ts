import { useQuery } from "@tanstack/react-query";
import { getRepositoryTree } from "@/services/github/repositories/getRepositoryTree";
import { useAuthStore } from "@/stores/authStore";

export function useRepositoryTreeQuery(
  owner: string | undefined,
  repo: string | undefined,
  ref: string | undefined,
) {
  const accessToken = useAuthStore((state) => state.session?.accessToken);

  return useQuery({
    queryKey: ["repository", owner, repo, "tree", ref, Boolean(accessToken)],
    queryFn: async ({ signal }) => {
      if (!owner || !repo || !ref) {
        throw new Error("owner, repo, dan ref wajib diisi.");
      }

      const result = await getRepositoryTree({ owner, repo, ref, signal, accessToken });

      if (!result.ok) {
        throw result.error;
      }

      return result.value;
    },
    enabled: Boolean(owner && repo && ref),
    staleTime: 5 * 60_000, // tree jarang berubah dalam waktu dekat, cache 5 menit
    retry: (failureCount, error) => {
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
