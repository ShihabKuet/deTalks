// components/layouts/Header.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { SearchIcon, MenuIcon, XIcon, SunIcon, MoonIcon, PenLineIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { UserMenu } from "@/components/shared/UserMenu";
import { SearchDialog } from "@/components/shared/SearchDialog";
import { useTheme } from "next-themes";

const navLinks = [
  { label: "Technical", href: "/category/technical-writing" },
  { label: "Tutorials", href: "/category/coding-tutorial" },
  { label: "Articles",  href: "/category/articles" },
  { label: "Literature",href: "/category/literature" },
  { label: "Daily",     href: "/category/daily-affairs" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Keyboard shortcut: Cmd+K for search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-all duration-200",
          scrolled
            ? "bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-gray-200/60 dark:border-zinc-800/60 shadow-sm"
            : "bg-white dark:bg-zinc-950 border-b border-transparent"
        )}
      >
        <div className="container-blog h-16 flex items-center gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-xl font-bold text-gray-900 dark:text-white shrink-0 hover:opacity-80 transition-opacity"
          >
            <span className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white text-sm font-bold">
              B
            </span>
            <span className="hidden sm:block">{siteConfig.name}</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1 flex-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
                  pathname.startsWith(link.href)
                    ? "bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-400"
                    : "text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-zinc-100 hover:bg-gray-100 dark:hover:bg-zinc-800"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 ml-auto lg:ml-0">
            {/* Search button */}
            <button
              onClick={() => setSearchOpen(true)}
              className="btn-icon group relative"
              aria-label="Search"
            >
              <SearchIcon className="w-4.5 h-4.5" />
              <span className="hidden xl:flex absolute -bottom-8 left-1/2 -translate-x-1/2 items-center gap-1 text-xs bg-gray-800 dark:bg-zinc-700 text-white px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                ⌘K
              </span>
            </button>

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="btn-icon"
              aria-label="Toggle theme"
            >
              <SunIcon className="w-4.5 h-4.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <MoonIcon className="absolute w-4.5 h-4.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </button>

            {/* Write button (for authors+) */}
            {session?.user && ["SUPER_ADMIN","ADMIN","EDITOR","AUTHOR"].includes(session.user.role as string) && (
              <Link href="/admin/posts/new" className="hidden sm:flex btn-secondary gap-2 py-2 px-3.5">
                <PenLineIcon className="w-4 h-4" />
                <span className="text-sm">Write</span>
              </Link>
            )}

            {/* User menu or sign in */}
            {session?.user ? (
              <UserMenu user={session.user as any} />
            ) : (
              <Link href="/auth/signin" className="btn-primary py-2">
                Sign in
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="btn-icon lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 animate-slide-down">
            <nav className="container-blog py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
                    pathname.startsWith(link.href)
                      ? "bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-400"
                      : "text-gray-700 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-900"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
