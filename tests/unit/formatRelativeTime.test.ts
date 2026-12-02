import { describe, expect, it } from "vitest";
import { formatRelativeTime } from "@/utils/dates/formatRelativeTime";

describe("formatRelativeTime", () => {
  const now = new Date("2026-06-15T12:00:00Z");

  it("kurang dari 1 menit -> 'baru saja'", () => {
    expect(formatRelativeTime("2026-06-15T11:59:30Z", now)).toBe("baru saja");
  });

  it("beberapa menit lalu", () => {
    expect(formatRelativeTime("2026-06-15T11:45:00Z", now)).toBe("15 menit lalu");
  });

  it("beberapa jam lalu", () => {
    expect(formatRelativeTime("2026-06-15T06:00:00Z", now)).toBe("6 jam lalu");
  });

  it("beberapa hari lalu", () => {
    expect(formatRelativeTime("2026-06-10T12:00:00Z", now)).toBe("5 hari lalu");
  });

  it("beberapa minggu lalu", () => {
    expect(formatRelativeTime("2026-05-20T12:00:00Z", now)).toBe("3 minggu lalu");
  });

  it("beberapa bulan lalu", () => {
    expect(formatRelativeTime("2026-03-15T12:00:00Z", now)).toBe("3 bulan lalu");
  });

  it("lebih dari setahun lalu", () => {
    expect(formatRelativeTime("2024-06-15T12:00:00Z", now)).toBe("2 tahun lalu");
  });
});
