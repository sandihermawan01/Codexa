/**
 * Jalankan `task` untuk setiap item di `items`, maksimal `limit` task
 * berjalan bersamaan. Urutan hasil TETAP sesuai urutan input (bukan
 * urutan selesai), supaya pemanggil tidak perlu mikirin reordering.
 *
 * Dipakai untuk fetch banyak file dari GitHub API tanpa langsung kena
 * rate limit (concurrency rendah) atau terlalu lambat (concurrency 1).
 */
export async function runWithConcurrencyLimit<TItem, TResult>(
  items: readonly TItem[],
  limit: number,
  task: (item: TItem, index: number) => Promise<TResult>,
): Promise<TResult[]> {
  const results: TResult[] = new Array(items.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex;
      nextIndex += 1;

      const item = items[currentIndex];
      if (item === undefined) continue; // noUncheckedIndexedAccess guard

      results[currentIndex] = await task(item, currentIndex);
    }
  }

  const workerCount = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  return results;
}
