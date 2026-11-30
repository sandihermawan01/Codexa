import { describe, expect, it } from "vitest";
import { runWithConcurrencyLimit } from "@/utils/concurrency/runWithConcurrencyLimit";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("runWithConcurrencyLimit", () => {
  it("memproses semua item dan mengembalikan hasil sesuai urutan input", async () => {
    const results = await runWithConcurrencyLimit([1, 2, 3, 4, 5], 2, async (n) => {
      await delay(Math.random() * 5);
      return n * 10;
    });

    expect(results).toEqual([10, 20, 30, 40, 50]);
  });

  it("tidak pernah menjalankan lebih dari `limit` task bersamaan", async () => {
    let concurrent = 0;
    let maxConcurrent = 0;

    await runWithConcurrencyLimit([1, 2, 3, 4, 5, 6, 7, 8], 3, async (n) => {
      concurrent += 1;
      maxConcurrent = Math.max(maxConcurrent, concurrent);
      await delay(5);
      concurrent -= 1;
      return n;
    });

    expect(maxConcurrent).toBeLessThanOrEqual(3);
  });

  it("array kosong -> hasil kosong, tidak error", async () => {
    const results = await runWithConcurrencyLimit([], 5, async (n: number) => n);
    expect(results).toEqual([]);
  });

  it("limit lebih besar dari jumlah item tetap aman", async () => {
    const results = await runWithConcurrencyLimit([1, 2], 10, async (n) => n * 2);
    expect(results).toEqual([2, 4]);
  });
});
