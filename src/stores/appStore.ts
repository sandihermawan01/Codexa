import { create } from "zustand";

interface AppState {
  isCommandPaletteOpen: boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
}

/**
 * Store untuk UI state yang bersifat app-wide dan tidak terikat satu fitur
 * spesifik. State terkait repository/analysis akan punya store terpisah
 * (repositoryStore.ts, analysisStore.ts) di Phase 1 & 3.
 */
export const useAppStore = create<AppState>((set) => ({
  isCommandPaletteOpen: false,
  openCommandPalette: () => set({ isCommandPaletteOpen: true }),
  closeCommandPalette: () => set({ isCommandPaletteOpen: false }),
}));
