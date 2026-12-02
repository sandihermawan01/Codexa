import { useInfiniteQuery } from "@tanstack/react-query";
import { getRepositoryCommits } from "@/services/github/commits/getRepositoryCommits";
import { useAuthStore } from "@/stores/authStore";

export function useRepositoryCommitsQuery(
  owner: string | undefined,
  repo: string | undefined,
  ref: string | undefined,
) {
  const accessToken = useAuthStore((state) => state.session?.accessToken);

  return useInfiniteQuery({
    queryKey: ["repository", owner, repo, "commits", ref, Boolean(accessToken)],
    queryFn: async ({ pageParam, signal }) => {
      if (!owner || !repo || !ref) {
        throw new Error("owner, repo, dan ref wajib diisi.");
      }

      const result = await getRepositoryCommits({
        owner,
        repo,
        ref,
        page: pageParam,
        signal,
        accessToken,
      });

      if (!result.ok) {
        throw result.error;
      }

      return result.value;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    enabled: Boolean(owner && repo && ref),
  });
}
