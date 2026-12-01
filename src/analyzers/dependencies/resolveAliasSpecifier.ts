import { joinAndNormalizePosix } from "@/domain/file-system/posixPath";
import { tryResolveAgainstKnownPaths } from "@/analyzers/dependencies/resolvePathCandidates";
import type { AliasConfig } from "@/analyzers/dependencies/parseTsconfigPaths";

/**
 * Resolve specifier terhadap pattern "paths" dari tsconfig.json, mis.
 * { "@/*": ["./src/*"] } mencocokkan "@/utils/cn" -> "./src/utils/cn",
 * lalu di-resolve relatif ke `baseUrl` (BUKAN relatif ke file pemanggil —
 * beda dari import relatif biasa, alias selalu relatif ke root project).
 */
export function resolveAliasSpecifier(
  specifier: string,
  aliasConfig: AliasConfig,
  knownPaths: ReadonlySet<string>,
): string | null {
  for (const [pattern, targets] of Object.entries(aliasConfig.paths)) {
    const starIndex = pattern.indexOf("*");

    if (starIndex === -1) {
      // Pattern tanpa wildcard, mis. { "shared": ["./packages/shared/index.ts"] }
      if (specifier !== pattern) continue;

      for (const target of targets) {
        const candidatePath = joinAndNormalizePosix(aliasConfig.baseUrl, target);
        const resolved = tryResolveAgainstKnownPaths(candidatePath, knownPaths);
        if (resolved) return resolved;
      }
      continue;
    }

    const prefix = pattern.slice(0, starIndex);
    const suffix = pattern.slice(starIndex + 1);

    if (!specifier.startsWith(prefix) || !specifier.endsWith(suffix)) {
      continue;
    }

    const wildcardMatch = specifier.slice(prefix.length, specifier.length - suffix.length);

    for (const target of targets) {
      const targetWithMatch = target.replace("*", wildcardMatch);
      const candidatePath = joinAndNormalizePosix(aliasConfig.baseUrl, targetWithMatch);
      const resolved = tryResolveAgainstKnownPaths(candidatePath, knownPaths);
      if (resolved) return resolved;
    }
  }

  return null;
}
