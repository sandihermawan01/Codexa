import { useQuery } from "@tanstack/react-query";
import { getBlobContent } from "@/services/github/repositories/getBlobContent";
import { useAuthStore } from "@/stores/authStore";
import { classifyFileForViewing } from "@/domain/file-system/classifyFileForViewing";

interface UseFileContentQueryParams {
  owner: string | undefined;
  repo: string | undefined;
  path: string | undefined;
  sha: string | undefined;
  sizeBytes: number | null;
}

export function useFileContentQuery({
  owner,
  repo,
  path,
  sha,
  sizeBytes,
}: UseFileContentQueryParams) {
  const accessToken = useAuthStore((state) => state.session?.accessToken);
  const kind = path ? classifyFileForViewing(path, sizeBytes) : undefined;

  return useQuery({
    queryKey: ["repository", owner, repo, "blob", sha],
    queryFn: async ({ signal }) => {
      if (!owner || !repo || !sha) {
        throw new Error("owner, repo, dan sha wajib diisi.");
      }

      const result = await getBlobContent({ owner, repo, sha, signal, accessToken });

      if (!result.ok) {
        throw result.error;
      }

      return result.value;
    },
    // Hanya fetch kalau file terklasifikasi "text" — file binary/too-large
    // tidak perlu (dan tidak boleh) di-fetch sama sekali, UI cukup kasih
    // tahu user tanpa buang bandwidth.
    enabled: Boolean(owner && repo && sha && kind === "text"),
    staleTime: 5 * 60_000,
  });
}
