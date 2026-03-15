// store/usePostStore.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface PostDraft {
  title:      string;
  titleBn:    string;
  content:    string;
  contentBn:  string;
  excerpt:    string;
  coverImage: string;
  categoryId: string;
  tags:       string[];
  language:   "EN" | "BN" | "BOTH";
  status:     "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  featured:   boolean;
}

interface PostStore {
  // Draft storage per post (keyed by postId or "new")
  drafts: Record<string, Partial<PostDraft>>;
  saveDraft: (key: string, data: Partial<PostDraft>) => void;
  getDraft: (key: string) => Partial<PostDraft> | undefined;
  clearDraft: (key: string) => void;
  clearAll: () => void;

  // UI state
  editorFocused:    boolean;
  wordCount:        number;
  charCount:        number;
  lastSaved:        Date | null;
  unsavedChanges:   boolean;

  setEditorFocused:  (v: boolean) => void;
  setWordCount:      (n: number) => void;
  setCharCount:      (n: number) => void;
  setLastSaved:      (d: Date) => void;
  setUnsavedChanges: (v: boolean) => void;
}

export const usePostStore = create<PostStore>()(
  persist(
    (set, get) => ({
      drafts: {},

      saveDraft: (key, data) =>
        set((s) => ({
          drafts: { ...s.drafts, [key]: { ...s.drafts[key], ...data } },
        })),

      getDraft: (key) => get().drafts[key],

      clearDraft: (key) =>
        set((s) => {
          const { [key]: _, ...rest } = s.drafts;
          return { drafts: rest };
        }),

      clearAll: () => set({ drafts: {} }),

      // UI state
      editorFocused:    false,
      wordCount:        0,
      charCount:        0,
      lastSaved:        null,
      unsavedChanges:   false,

      setEditorFocused:  (v) => set({ editorFocused: v }),
      setWordCount:      (n) => set({ wordCount: n }),
      setCharCount:      (n) => set({ charCount: n }),
      setLastSaved:      (d) => set({ lastSaved: d, unsavedChanges: false }),
      setUnsavedChanges: (v) => set({ unsavedChanges: v }),
    }),
    {
      name:    "blogsite-post-drafts",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? localStorage : ({
          getItem:    () => null,
          setItem:    () => {},
          removeItem: () => {},
        } as Storage)
      ),
      // Only persist drafts, not UI state
      partialize: (s) => ({ drafts: s.drafts }),
    }
  )
);
