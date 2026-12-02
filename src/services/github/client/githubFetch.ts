import { appEnvironment } from "@/app/config/environment";
import {
  GithubApiError,
  buildGithubErrorMessage,
  classifyGithubErrorStatus,
} from "@/services/github/client/githubApiError";
import { parseRateLimitHeaders } from "@/services/github/rate-limit/RateLimitInfo";

const GITHUB_API_VERSION = "2022-11-28";

export interface GithubFetchOptions {
  /** Path relatif, mis. "/repos/vercel/next.js" (harus diawali "/"). */
  path: string;
  signal?: AbortSignal;
  /**
   * User access token (GitHub App user-to-server token). Opsional —
   * tanpa ini, request jalan sebagai anonymous (rate limit 60/jam/IP).
   * Diisi mulai Phase 1B setelah auth flow tersedia.
   */
  accessToken?: string;
  searchParams?: Record<string, string | number | boolean | undefined>;
}

export interface GithubFetchResult<TData> {
  data: TData;
  rateLimit: ReturnType<typeof parseRateLimitHeaders>;
  headers: Headers;
}

function buildUrl(path: string, searchParams?: GithubFetchOptions["searchParams"]): string {
  const url = new URL(`${appEnvironment.githubApiBaseUrl}${path}`);

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

/**
 * Satu-satunya titik pemanggilan network ke GitHub REST API di seluruh app.
 * Semua service (repositories, commits, activity, dll) WAJIB lewat sini,
 * bukan panggil `fetch` langsung — supaya error handling & rate limit
 * konsisten (lihat Master Build Prompt bagian 11 & struktur services/github).
 *
 * Melempar GithubApiError pada kondisi gagal — pemanggil (services/*)
 * bertanggung jawab menangkapnya dan mengonversi ke Result<T, GithubApiError>.
 */
export async function githubFetch<TData>(
  options: GithubFetchOptions,
): Promise<GithubFetchResult<TData>> {
  const url = buildUrl(options.path, options.searchParams);

  let response: Response;

  try {
    response = await fetch(url, {
      signal: options.signal,
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": GITHUB_API_VERSION,
        ...(options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}),
      },
    });
  } catch (cause) {
    throw new GithubApiError(buildGithubErrorMessage("network_error", 0), {
      code: "network_error",
      cause,
    });
  }

  const rateLimit = parseRateLimitHeaders(response.headers);

  if (!response.ok) {
    const code = classifyGithubErrorStatus(response.status, rateLimit);
    throw new GithubApiError(buildGithubErrorMessage(code, response.status), {
      code,
      status: response.status,
      rateLimit,
    });
  }

  const data = (await response.json()) as TData;
  return { data, rateLimit, headers: response.headers };
}
