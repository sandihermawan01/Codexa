export interface GithubTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  refresh_token_expires_in?: number;
  token_type: string;
  scope: string;
}

export interface GithubTokenErrorResponse {
  error: string;
  error_description?: string;
}

const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";

interface Env {
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
}

async function postToGithub(body: Record<string, string>): Promise<GithubTokenResponse> {
  const response = await fetch(GITHUB_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const json = (await response.json()) as GithubTokenResponse | GithubTokenErrorResponse;

  if ("error" in json) {
    throw new Error(json.error_description ?? json.error);
  }

  return json;
}

/**
 * Menukar authorization `code` (hasil redirect GitHub) menjadi access token
 * + refresh token. client_secret WAJIB disertakan di sini (bukan di
 * frontend) — ini satu-satunya alasan broker ini perlu ada.
 */
export async function exchangeCodeForToken(
  env: Env,
  code: string,
  redirectUri: string,
): Promise<GithubTokenResponse> {
  return postToGithub({
    client_id: env.GITHUB_CLIENT_ID,
    client_secret: env.GITHUB_CLIENT_SECRET,
    code,
    redirect_uri: redirectUri,
  });
}

/**
 * Menukar refresh_token menjadi access token baru + refresh token baru
 * (refresh token GitHub sekali pakai — selalu rotate).
 */
export async function refreshAccessToken(
  env: Env,
  refreshToken: string,
): Promise<GithubTokenResponse> {
  return postToGithub({
    client_id: env.GITHUB_CLIENT_ID,
    client_secret: env.GITHUB_CLIENT_SECRET,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
}
