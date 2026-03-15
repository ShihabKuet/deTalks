// app/(public)/terms/page.tsx
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title:       "Terms of Service",
  description: `Terms of service for ${siteConfig.name}`,
};

export default function TermsPage() {
  const year = new Date().getFullYear();

  return (
    <div className="container-narrow py-16">
      <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-zinc-50 mb-2">
        Terms of Service
      </h1>
      <p className="text-sm text-gray-400 dark:text-zinc-500 mb-10">Last updated: {year}</p>

      <div className="prose prose-gray dark:prose-invert max-w-none">
        <section>
          <h2>1. Acceptance of terms</h2>
          <p>
            By accessing or using <strong>{siteConfig.name}</strong> ("the Blog"), you agree to
            be bound by these Terms of Service. If you do not agree, please do not use this site.
          </p>
        </section>

        <section>
          <h2>2. Use of the site</h2>
          <p>You agree to use the Blog only for lawful purposes. You must not:</p>
          <ul>
            <li>Post spam, abusive, harassing, or defamatory comments</li>
            <li>Attempt to gain unauthorised access to any part of the site</li>
            <li>Use automated tools to scrape or crawl the site in a way that impairs performance</li>
            <li>Impersonate other users or public figures</li>
            <li>Post content that infringes any third party's intellectual property rights</li>
          </ul>
        </section>

        <section>
          <h2>3. User-generated content</h2>
          <p>
            When you post a comment, you grant {siteConfig.name} a non-exclusive, royalty-free
            licence to display that comment on the Blog. You retain ownership of your content.
          </p>
          <p>
            We reserve the right to remove any comment that violates these terms or is otherwise
            objectionable, at our sole discretion.
          </p>
        </section>

        <section>
          <h2>4. Intellectual property</h2>
          <p>
            All blog posts, articles, and original content published on {siteConfig.name} are
            the property of their respective authors. You may quote short passages with attribution
            and a link back to the original post, but may not reproduce entire articles without
            written permission.
          </p>
        </section>

        <section>
          <h2>5. Disclaimer of warranties</h2>
          <p>
            The Blog is provided "as is" without warranties of any kind. We do not guarantee that
            the site will be uninterrupted, error-free, or free of viruses or other harmful components.
            Information on the Blog is for general purposes only and does not constitute professional
            advice.
          </p>
        </section>

        <section>
          <h2>6. Limitation of liability</h2>
          <p>
            To the maximum extent permitted by law, {siteConfig.name} shall not be liable for
            any indirect, incidental, special, or consequential damages arising from your use of
            the Blog.
          </p>
        </section>

        <section>
          <h2>7. Changes to terms</h2>
          <p>
            We may revise these terms at any time. Continued use of the Blog after changes are
            posted constitutes your acceptance of the revised terms.
          </p>
        </section>

        <section>
          <h2>8. Contact</h2>
          <p>
            Questions about these terms? Please use our{" "}
            <a href="/contact">contact form</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
