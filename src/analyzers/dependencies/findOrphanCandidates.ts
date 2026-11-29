import type { ModuleNode } from "@/domain/dependency/DependencyGraph";

/**
 * File tanpa referensi masuk sama sekali (tidak ada file lain yang
 * meng-import dia). Disebut "candidate", BUKAN "file tidak terpakai" —
 * entry point (mis. main.tsx) secara alami juga tidak punya incoming
 * reference dari file lain, tapi jelas dipakai (dipanggil langsung oleh
 * build tool/HTML). UI WAJIB menampilkan caveat ini, jangan overclaim.
 */
export function findOrphanCandidates(nodes: ModuleNode[]): ModuleNode[] {
  return nodes.filter((node) => node.incomingCount === 0);
}
