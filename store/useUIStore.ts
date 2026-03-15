// store/useUIStore.ts
import { create } from "zustand";

interface UIState {
  searchOpen:  boolean;
  sidebarOpen: boolean;
  theme:       "light" | "dark" | "system";

  openSearch:  () => void;
  closeSearch: () => void;
  toggleSidebar: () => void;
  setTheme:    (t: "light" | "dark" | "system") => void;
}

export const useUIStore = create<UIState>((set) => ({
  searchOpen:  false,
  sidebarOpen: false,
  theme:       "system",

  openSearch:    () => set({ searchOpen: true }),
  closeSearch:   () => set({ searchOpen: false }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setTheme:      (theme) => set({ theme }),
}));
