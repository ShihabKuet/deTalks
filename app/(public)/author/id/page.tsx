// app/(public)/author/[id]/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GithubIcon, TwitterIcon, GlobeIcon } from "lucide-react";
import { db } from "@/lib/db/client";
import { PostGrid } from "@/components/blog/PostGrid";
import { Pagination } from "@/components/ui/Pagination";
import { formatDate } from "@/lib/utils";

interface PageProps {
  params: { id: string };
  searchParams: { page?: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const user = await db.user.findUnique({ where: { id: params.id } });
  if (!user) return { title: "Author Not Found" };
  return {
    title: `${user.name} — Author`,
    description: user.bio ?? `Posts by ${user.name}`,
  };
}

export default async function AuthorPage({ params, searchParams }: PageProps) {
  const page = Number(searchParams.page ?? 1);
  const limit = 9;

  const user = await db.user.findUnique({
    where: { id: params.id },
    include: { _count: { select: { posts: true, comments: true } } },
  });
  if (!user) notFound();

  const [posts, total] = await Promise.all([
    db.post.findMany({
      where: { authorId: params.id, status: "PUBLISHED" },
      select: {
        id: true, title: true, titleBn: true, slug: true,
        excerpt: true, excerptBn: true, coverImage: true,
        language: true, status: true, featured: true,
        readingTime: true, viewCount: true, likeCount: true,
        commentCount: true, publishedAt: true,
        author: { select: { id: true, name: true, image: true } },
        category: { select: { id: true, name: true, nameBn: true, slug: true, color: true } },
        tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
      },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.post.count({ where: { authorId: params.id, status: "PUBLISHED" } }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      {/* Author hero */}
      <section className="border-b border-gray-100 dark:border-zinc-800 py-14">
        <div className="container-narrow">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name ?? ""}
                width={96}
                height={96}
                className="rounded-full ring-4 ring-white dark:ring-zinc-900 shadow-md flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 text-3xl font-bold flex-shrink-0">
                {user.name?.[0]?.toUpperCase()}
              </div>
            )}

            <div className="flex-1 text-center sm:text-left">
              <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-zinc-50 mb-1">
                {user.name}
              </h1>
              <p className="text-sm text-gray-400 dark:text-zinc-500 mb-3">
                Member since {formatDate(user.createdAt)}
              </p>

              {user.bio && (
                <p className="text-gray-600 dark:text-zinc-400 leading-relaxed max-w-lg mb-4">
                  {user.bio}
                </p>
              )}

              <div className="flex items-center justify-center sm:justify-start gap-4 mb-4">
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900 dark:text-zinc-50">{total}</p>
                  <p className="text-xs text-gray-400 dark:text-zinc-500">Posts</p>
                </div>
                <div className="w-px h-8 bg-gray-200 dark:bg-zinc-700" />
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900 dark:text-zinc-50">
                    {user._count.comments}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-zinc-500">Comments</p>
                </div>
              </div>

              {/* Social links */}
              <div className="flex items-center justify-center sm:justify-start gap-2">
                {user.twitter && (
                  <a
                    href={`https://twitter.com/${user.twitter}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-icon"
                    aria-label="Twitter"
                  >
                    <TwitterIcon className="w-4 h-4" />
                  </a>
                )}
                {user.github && (
                  <a
                    href={`https://github.com/${user.github}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-icon"
                    aria-label="GitHub"
                  >
                    <GithubIcon className="w-4 h-4" />
                  </a>
                )}
                {user.website && (
                  <a
                    href={user.website}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-icon"
                    aria-label="Website"
                  >
                    <GlobeIcon className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Posts */}
      <section className="container-blog py-12">
        <h2 className="heading-section mb-8">
          Posts by {user.name}
          <span className="ml-2 text-sm font-normal text-gray-400 dark:text-zinc-500">({total})</span>
        </h2>
        <PostGrid posts={posts as any} />
        <Pagination page={page} totalPages={totalPages} basePath={`/author/${params.id}`} />
      </section>
    </div>
  );
}
