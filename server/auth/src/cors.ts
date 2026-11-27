interface Env {
  ALLOWED_ORIGIN: string;
}

/**
 * Karena endpoint ini menerima request dengan credentials (cookie),
 * header Access-Control-Allow-Origin TIDAK BOLEH "*" — harus origin
 * spesifik yang di-echo balik setelah divalidasi terhadap whitelist.
 */
export function buildCorsHeaders(env: Env, requestOrigin: string | null): HeadersInit {
  const allowedOrigins = env.ALLOWED_ORIGIN.split(",").map((origin) => origin.trim());
  const isAllowed = requestOrigin !== null && allowedOrigins.includes(requestOrigin);

  return {
    "Access-Control-Allow-Origin": isAllowed && requestOrigin ? requestOrigin : "null",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

export function handlePreflight(env: Env, request: Request): Response {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(env, request.headers.get("Origin")),
  });
}
