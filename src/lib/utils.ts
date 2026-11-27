import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Helper standar shadcn/ui untuk menggabungkan className secara aman,
 * termasuk resolving konflik utility Tailwind (mis. "p-2 p-4" -> "p-4").
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
