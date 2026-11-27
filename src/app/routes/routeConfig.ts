/**
 * Definisi path route terpusat. Gunakan konstanta ini di seluruh app
 * (jangan hardcode string path langsung di komponen) agar mudah diubah
 * dan dicek oleh TypeScript.
 */
export const routePaths = {
  home: "/",
  authCallback: "/auth/callback",
  repositoryOverview: "/:owner/:repo",
  explorer: "/:owner/:repo/explorer",
  architecture: "/:owner/:repo/architecture",
  contributors: "/:owner/:repo/contributors",
  commits: "/:owner/:repo/commits",
  statistics: "/:owner/:repo/statistics",
  health: "/:owner/:repo/health",
} as const;

export type RoutePathKey = keyof typeof routePaths;

/**
 * Helper untuk membangun path repository konkret dari owner/repo.
 * Dipakai oleh fitur yang butuh navigasi terprogram (bukan <Link> statis).
 */
export function buildRepositoryPath(
  key: Exclude<RoutePathKey, "home">,
  owner: string,
  repo: string,
): string {
  const template = routePaths[key];
  return template.replace(":owner", owner).replace(":repo", repo);
}
