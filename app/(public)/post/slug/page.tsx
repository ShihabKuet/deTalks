// app/(public)/post/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug, getRelatedPosts, incrementPostView } from "@/lib/db/posts";
import { PostHeader } from "@/components/blog/PostHeader";
import { PostContent } from "@/components/blog/PostContent";
import { PostFooter } from "@/components/blog/PostFooter";
import { PostSidebar } from "@/components/blog/PostSidebar";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { CommentSection } from "@/components/blog/CommentSection";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { siteConfig } from "@/config/site";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  if (!post) return { title: "Post Not Found" };

  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt ?? "";
  const image = post.ogImage ?? post.coverImage ?? siteConfig.ogImage;

  return {
    title,
    description,
    keywords: post.seoKeywords?.split(",").map((k) => k.trim()),
    openGraph: {
      title,
      description,
      type: "article",
      url: `${siteConfig.url}/post/${post.slug}`,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      publishedTime: post.publishedAt?.toString(),
      authors: [post.author.name ?? ""],
      tags: post.tags.map((t: any) => t.tag.name),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    alternates: {
      canonical: `${siteConfig.url}/post/${post.slug}`,
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const post = await getPostBySlug(params.slug);
  if (!post) notFound();

  // Fire-and-forget view increment
  incrementPostView(params.slug).catch(() => {});

  const related = await getRelatedPosts(post.id, post.categoryId, 3);

  return (
    <>
      <ReadingProgress />
      <article className="min-h-screen">
        <PostHeader post={post as any} />

        <div className="container-blog py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main content */}
            <div className="lg:col-span-2">
              <PostContent post={post as any} />
              <PostFooter post={post as any} />
              <CommentSection postId={post.id} postSlug={post.slug} />
            </div>

            {/* Sticky sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-20 space-y-6">
                <PostSidebar post={post as any} />
              </div>
            </aside>
          </div>
        </div>

        {/* Related posts */}
        {related.length > 0 && (
          <section className="bg-gray-50 dark:bg-zinc-900/50 py-14">
            <div className="container-blog">
              <h2 className="heading-section mb-8">Related Posts</h2>
              <RelatedPosts posts={related as any} />
            </div>
          </section>
        )}
      </article>
    </>
  );
}
