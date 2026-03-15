// tests/setup.ts
import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock Next.js router
vi.mock("next/navigation", () => ({
  useRouter:     () => ({ push: vi.fn(), back: vi.fn(), refresh: vi.fn() }),
  usePathname:   () => "/",
  useSearchParams: () => new URLSearchParams(),
  redirect:      vi.fn(),
}));

// Mock NextAuth session
vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
  signIn:     vi.fn(),
  signOut:    vi.fn(),
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock next-themes
vi.mock("next-themes", () => ({
  useTheme:      () => ({ theme: "light", setTheme: vi.fn(), resolvedTheme: "light" }),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock Prisma
vi.mock("@/lib/db/client", () => ({
  db: {
    post:        { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), count: vi.fn() },
    comment:     { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), count: vi.fn() },
    category:    { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    tag:         { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    user:        { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    like:        { findFirst: vi.fn(), create: vi.fn(), deleteMany: vi.fn(), count: vi.fn() },
    bookmark:    { findUnique: vi.fn(), upsert: vi.fn(), deleteMany: vi.fn() },
    newsletter:  { findUnique: vi.fn(), upsert: vi.fn(), update: vi.fn(), count: vi.fn() },
    siteSettings:{ findMany: vi.fn(), upsert: vi.fn() },
    $transaction: vi.fn((ops: any[]) => Promise.all(ops)),
  },
}));

// Mock Redis cache
vi.mock("@/lib/api/cache", () => ({
  getCache:        vi.fn().mockResolvedValue(null),
  setCache:        vi.fn().mockResolvedValue(undefined),
  invalidateCache: vi.fn().mockResolvedValue(undefined),
  CACHE_KEYS: {
    featuredPosts: () => "posts:featured",
    postBySlug:    (s: string) => `post:${s}`,
    postsList:     (p: number) => `posts:list:${p}`,
    categories:    () => "categories:all",
  },
}));

// Silence console.error in tests
const originalError = console.error;
beforeAll(() => {
  console.error = (...args: any[]) => {
    if (typeof args[0] === "string" && args[0].includes("Warning:")) return;
    originalError(...args);
  };
});
afterAll(() => { console.error = originalError; });
