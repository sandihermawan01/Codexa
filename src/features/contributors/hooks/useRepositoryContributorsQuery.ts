import { useQuery } from "@tanstack/react-query";
import { getRepositoryContributors } from "@/services/github/repositories/getRepositoryContributors";
import { useAuthStore } from "@/stores/authStore";

export function useRepositoryContributorsQuery(owner: string | undefined, repo: string | undefined) {
  const accessToken = useAuthStore((state) => state.session?.accessToken);

  return useQuery({
    queryKey: ["repository", owner, repo, "contributors", Boolean(accessToken)],
    queryFn: async ({ signal }) => {
      if (!owner || !repo) {
        throw new Error("owner dan repo wajib diisi.");
      }

      const result = await getRepositoryContributors({ owner, repo, signal, accessToken });

      if (!result.ok) {
        throw result.error;
      }

      return result.value;
    },
    enabled: Boolean(owner && repo),
    staleTime: 5 * 60_000,
  });
}
