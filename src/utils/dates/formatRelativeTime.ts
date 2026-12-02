const UNITS: Array<{ label: string; seconds: number }> = [
  { label: "tahun", seconds: 31536000 },
  { label: "bulan", seconds: 2592000 },
  { label: "minggu", seconds: 604800 },
  { label: "hari", seconds: 86400 },
  { label: "jam", seconds: 3600 },
  { label: "menit", seconds: 60 },
];

/**
 * Format tanggal ISO jadi relative time berbahasa Indonesia, mis.
 * "3 hari lalu". `now` opsional supaya testable (tanpa itu, pakai waktu
 * eksekusi saat ini).
 */
export function formatRelativeTime(isoDate: string, now: Date = new Date()): string {
  const diffSeconds = Math.floor((now.getTime() - new Date(isoDate).getTime()) / 1000);

  if (diffSeconds < 60) {
    return "baru saja";
  }

  for (const unit of UNITS) {
    const value = Math.floor(diffSeconds / unit.seconds);
    if (value >= 1) {
      return `${value} ${unit.label} lalu`;
    }
  }

  return "baru saja";
}
