// app/(public)/about/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db/client";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `About ${siteConfig.name}`,
};

export default async function AboutPage() {
  const [postCount, categoryCount] = await Promise.all([
    db.post.count({ where: { status: "PUBLISHED" } }),
    db.category.count(),
  ]);

  return (
    <div className="container-narrow py-16">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="w-16 h-16 rounded-2xl bg-sky-500 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6 shadow-lg shadow-sky-200 dark:shadow-sky-900">
          B
        </div>
        <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-zinc-50 mb-4">
          About {siteConfig.name}
        </h1>
        <p className="text-lg text-gray-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
          {siteConfig.description}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6 mb-16">
        {[
          { label: "Published Posts", value: postCount },
          { label: "Categories",      value: categoryCount },
          { label: "Languages",       value: 2 },
        ].map(({ label, value }) => (
          <div key={label} className="card-base p-6 text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-zinc-50">{value}</p>
            <p className="text-sm text-gray-400 dark:text-zinc-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <h2>What we write about</h2>
        <p>
          This blog covers a wide range of topics — from in-depth technical writing and
          hands-on coding tutorials to personal reflections, literature, and daily affairs.
          Posts are written in both <strong>English</strong> and <strong>বাংলা (Bengali)</strong>,
          making quality content accessible to a broader audience.
        </p>

        <h2>Categories</h2>
        <ul>
          {siteConfig.categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}`} className="text-sky-600 dark:text-sky-400 hover:underline">
                {c.name}
              </Link>
              {" "}— {c.nameBn}
            </li>
          ))}
        </ul>

        <h2>Language support</h2>
        <p>
          All posts are available in English, Bengali, or both. Use the language filter
          on any listing page or the search to narrow down content by language preference.
        </p>

        <h2>Stay connected</h2>
        <p>
          Subscribe to the{" "}
          <Link href="/#newsletter" className="text-sky-600 dark:text-sky-400 hover:underline">
            newsletter
          </Link>{" "}
          to get new posts delivered to your inbox, or follow us on{" "}
          <a href={siteConfig.links.twitter} target="_blank" rel="noreferrer" className="text-sky-600 dark:text-sky-400 hover:underline">
            Twitter
          </a>{" "}
          and{" "}
          <a href={siteConfig.links.github} target="_blank" rel="noreferrer" className="text-sky-600 dark:text-sky-400 hover:underline">
            GitHub
          </a>
          .
        </p>
      </div>
    </div>
  );
}
