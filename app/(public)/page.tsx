// app/(public)/page.tsx
import type { Metadata } from "next";
import { HeroSection } from "@/components/blog/HeroSection";
import { FeaturedPosts } from "@/components/blog/FeaturedPosts";
import { PostGrid } from "@/components/blog/PostGrid";
import { CategoryNav } from "@/components/blog/CategoryNav";
import { NewsletterSection } from "@/components/blog/NewsletterSection";
import { SidebarWidget } from "@/components/blog/SidebarWidget";
import { getFeaturedPosts, getPublishedPosts } from "@/lib/db/posts";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export const revalidate = 300; // ISR: revalidate every 5 minutes

export default async function HomePage() {
  const [featured, recent] = await Promise.all([
    getFeaturedPosts(5),
    getPublishedPosts({ sortBy: "latest", limit: 9 }),
  ]);

  return (
    <>
      {/* Hero with featured posts */}
      <HeroSection posts={featured as any} />

      {/* Category navigation */}
      <CategoryNav />

      {/* Main content */}
      <section className="container-blog py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Posts grid */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="heading-section">Latest Posts</h2>
            </div>
            <PostGrid posts={recent.items as any} />
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <SidebarWidget />
          </aside>
        </div>
      </section>

      {/* Newsletter */}
      <NewsletterSection />
    </>
  );
}
