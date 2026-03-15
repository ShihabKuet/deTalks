// components/layouts/Footer.tsx
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { GithubIcon, TwitterIcon, RssIcon } from "lucide-react";

const footerLinks = {
  Explore: [
    { label: "Technical Writing", href: "/category/technical-writing" },
    { label: "Coding Tutorials",  href: "/category/coding-tutorial" },
    { label: "Articles",          href: "/category/articles" },
    { label: "Literature",        href: "/category/literature" },
    { label: "Daily Affairs",     href: "/category/daily-affairs" },
  ],
  Company: [
    { label: "About",   href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms",   href: "/terms" },
  ],
  Developer: [
    { label: "RSS Feed",   href: "/feed.xml" },
    { label: "Sitemap",    href: "/sitemap.xml" },
    { label: "API",        href: "/api-docs" },
  ],
};

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50 mt-auto">
      <div className="container-blog py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white text-sm font-bold">
                B
              </span>
              <span className="font-display text-lg font-bold text-gray-900 dark:text-white">
                {siteConfig.name}
              </span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed max-w-xs">
              {siteConfig.description}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a href={siteConfig.links.twitter} target="_blank" rel="noreferrer" className="btn-icon">
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a href={siteConfig.links.github} target="_blank" rel="noreferrer" className="btn-icon">
                <GithubIcon className="w-4 h-4" />
              </a>
              <a href="/feed.xml" className="btn-icon" title="RSS Feed">
                <RssIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-zinc-500 mb-4">
                {title}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-gray-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-400 dark:text-zinc-500">
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <p className="text-sm text-gray-400 dark:text-zinc-500 font-bengali">
            বাংলা ও ইংরেজিতে লেখা
          </p>
        </div>
      </div>
    </footer>
  );
}
