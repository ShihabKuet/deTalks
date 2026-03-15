// app/(public)/series/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db/client";
import { BookOpenIcon, ArrowRightIcon, ClockIcon } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface PageProps { params: { slug: string } }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const s = await db.series.findUnique({ where: { slug: params.slug } });
  if (!s) return { title: "Not Found" };
  return { title: `${s.title} — Series`, description: s.description ?? undefined };
}

export default async function SeriesPage({ params }: PageProps) {
  const series = await db.series.findUnique({
    where:   { slug: params.slug },
    include: {
      posts: {
        where:   { status: "PUBLISHED" },
        select:  {
          id: true, title: true, titleBn: true, slug: true, excerpt: true,
          readingTime: true, publishedAt: true, seriesOrder: true,
          author: { select: { name: true, image: true } },
        },
        orderBy: { seriesOrder: "asc" },
      },
    },
  });
  if (!series) notFound();

  return (
    <div>
      {/* Hero */}
      <section className="py-16 border-b border-gray-100 dark:border-zinc-800 bg-gradient-to-b from-sky-50/50 dark:from-sky-950/20 to-transparent">
        <div className="container-narrow text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-400 text-xs font-semibold mb-5">
            <BookOpenIcon className="w-3.5 h-3.5" />
            Series
          </div>
          <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-zinc-50 mb-3">
            {series.title}
          </h1>
          {series.titleBn && (
            <p className="font-bengali text-xl text-gray-500 dark:text-zinc-400 mb-3">{series.titleBn}</p>
          )}
          {series.description && (
            <p className="text-gray-500 dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
              {series.description}
            </p>
          )}
          <p className="text-sm text-gray-400 dark:text-zinc-500 mt-4">
            {series.posts.length} {series.posts.length === 1 ? "post" : "posts"}
          </p>
        </div>
      </section>

      {/* Posts list */}
      <section className="container-narrow py-12">
        <div className="space-y-4">
          {series.posts.map((post, index) => (
            <Link
              key={post.id}
              href={`/post/${post.slug}`}
              className="card-base card-hover group flex items-start gap-5 p-5"
            >
              {/* Part number */}
              <div className="shrink-0 w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950 flex flex-col items-center justify-center">
                <span className="text-[10px] text-sky-400 font-medium uppercase tracking-wider">Part</span>
                <span className="text-lg font-bold text-sky-600 dark:text-sky-400 leading-none">
                  {post.seriesOrder ?? index + 1}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-gray-900 dark:text-zinc-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-1">
                  {post.title}
                </h2>
                {post.titleBn && (
                  <p className="font-bengali text-sm text-gray-400 dark:text-zinc-500 mt-0.5 line-clamp-1">
                    {post.titleBn}
                  </p>
                )}
                {post.excerpt && (
                  <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-2.5 text-xs text-gray-400 dark:text-zinc-500">
                  {post.author?.name && <span>{post.author.name}</span>}
                  {post.publishedAt && (
                    <>
                      <span>·</span>
                      <span>{formatDate(post.publishedAt)}</span>
                    </>
                  )}
                  {post.readingTime && (
                    <>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <ClockIcon className="w-3 h-3" />
                        {post.readingTime} min
                      </span>
                    </>
                  )}
                </div>
              </div>

              <ArrowRightIcon className="w-4 h-4 text-gray-300 dark:text-zinc-600 group-hover:text-sky-400 transition-colors shrink-0 mt-1" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
