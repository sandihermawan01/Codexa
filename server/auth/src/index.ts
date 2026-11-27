import { exchangeCodeForToken, refreshAccessToken } from "./github";
import { buildCorsHeaders, handlePreflight } from "./cors";

export interface Env {
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  ALLOWED_ORIGIN: string;
}

const REFRESH_TOKEN_COOKIE = "codexa_refresh_token";

function jsonResponse(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

function buildRefreshCookie(refreshToken: string, maxAgeSeconds: number): string {
  // SameSite=None + Secure wajib karena broker ini cross-origin terhadap
  // frontend (domain berbeda). HttpOnly supaya JS di frontend TIDAK BISA
  // membaca token ini sama sekali (mitigasi utama terhadap XSS).
  return `${REFRESH_TOKEN_COOKIE}=${refreshToken}; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=${maxAgeSeconds}`;
}

function buildClearCookie(): string {
  return `${REFRESH_TOKEN_COOKIE}=; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=0`;
}

function readRefreshTokenCookie(request: Request): string | null {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;

  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${REFRESH_TOKEN_COOKIE}=`));

  return match ? match.slice(REFRESH_TOKEN_COOKIE.length + 1) : null;
}

async function handleExchange(request: Request, env: Env, corsHeaders: HeadersInit) {
  const body = (await request.json()) as { code?: string; redirectUri?: string };

  if (!body.code || !body.redirectUri) {
    return jsonResponse(
      { error: "code dan redirectUri wajib diisi." },
      { status: 400, headers: corsHeaders },
    );
  }

  try {
    const token = await exchangeCodeForToken(env, body.code, body.redirectUri);

    const headers = new Headers(corsHeaders);
    headers.set("Content-Type", "application/json");

    if (token.refresh_token) {
      headers.append(
        "Set-Cookie",
        buildRefreshCookie(token.refresh_token, token.refresh_token_expires_in ?? 15897600),
      );
    }

    return new Response(
      JSON.stringify({ accessToken: token.access_token, expiresIn: token.expires_in }),
      { headers },
    );
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : "Token exchange gagal." },
      { status: 400, headers: corsHeaders },
    );
  }
}

async function handleRefresh(request: Request, env: Env, corsHeaders: HeadersInit) {
  const refreshToken = readRefreshTokenCookie(request);

  if (!refreshToken) {
    return jsonResponse(
      { error: "Tidak ada sesi aktif (refresh token tidak ditemukan)." },
      { status: 401, headers: corsHeaders },
    );
  }

  try {
    const token = await refreshAccessToken(env, refreshToken);

    const headers = new Headers(corsHeaders);
    headers.set("Content-Type", "application/json");

    if (token.refresh_token) {
      headers.append(
        "Set-Cookie",
        buildRefreshCookie(token.refresh_token, token.refresh_token_expires_in ?? 15897600),
      );
    }

    return new Response(
      JSON.stringify({ accessToken: token.access_token, expiresIn: token.expires_in }),
      { headers },
    );
  } catch (error) {
    // Refresh token invalid/expired -> paksa logout di sisi klien.
    const headers = new Headers(corsHeaders);
    headers.append("Set-Cookie", buildClearCookie());
    return jsonResponse(
      { error: error instanceof Error ? error.message : "Refresh gagal." },
      { status: 401, headers },
    );
  }
}

function handleLogout(corsHeaders: HeadersInit): Response {
  const headers = new Headers(corsHeaders);
  headers.append("Set-Cookie", buildClearCookie());
  return jsonResponse({ ok: true }, { headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const corsHeaders = buildCorsHeaders(env, request.headers.get("Origin"));

    if (request.method === "OPTIONS") {
      return handlePreflight(env, request);
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
    }

    switch (url.pathname) {
      case "/auth/exchange":
        return handleExchange(request, env, corsHeaders);
      case "/auth/refresh":
        return handleRefresh(request, env, corsHeaders);
      case "/auth/logout":
        return handleLogout(corsHeaders);
      default:
        return jsonResponse({ error: "Not found" }, { status: 404, headers: corsHeaders });
    }
  },
};
