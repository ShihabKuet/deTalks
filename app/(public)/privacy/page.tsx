// app/(public)/privacy/page.tsx
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title:       "Privacy Policy",
  description: `Privacy policy for ${siteConfig.name}`,
};

export default function PrivacyPage() {
  const year = new Date().getFullYear();

  return (
    <div className="container-narrow py-16">
      <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-zinc-50 mb-2">
        Privacy Policy
      </h1>
      <p className="text-sm text-gray-400 dark:text-zinc-500 mb-10">Last updated: {year}</p>

      <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
        <section>
          <h2>Information we collect</h2>
          <p>
            When you sign in to <strong>{siteConfig.name}</strong> using Google or GitHub OAuth,
            we collect your name, email address, and profile picture as provided by those services.
            We do not store your OAuth passwords.
          </p>
          <p>
            When you subscribe to our newsletter, we store your email address and optionally your
            name and preferred language. We send a confirmation email before adding you to any list.
          </p>
          <p>
            When you post a comment without signing in (guest comment), we store your name, optional
            email, and your IP address to help prevent spam.
          </p>
        </section>

        <section>
          <h2>How we use your information</h2>
          <ul>
            <li>To authenticate you and maintain your session</li>
            <li>To allow you to post comments, like posts, and save bookmarks</li>
            <li>To send you newsletter emails if you have subscribed and confirmed</li>
            <li>To notify you when someone replies to your comment (if you have an account)</li>
            <li>To prevent spam and abuse on comments</li>
          </ul>
          <p>
            We do <strong>not</strong> sell your personal data to third parties, run advertising,
            or share your data with anyone except the services listed below.
          </p>
        </section>

        <section>
          <h2>Third-party services</h2>
          <ul>
            <li>
              <strong>Google / GitHub OAuth</strong> — Used for authentication. Governed by their
              respective privacy policies.
            </li>
            <li>
              <strong>Cloudinary</strong> — Used to store and serve uploaded images.
            </li>
            <li>
              <strong>Resend</strong> — Used to send transactional and newsletter emails.
            </li>
            <li>
              <strong>Vercel</strong> — Hosts this application. May log request metadata.
            </li>
          </ul>
        </section>

        <section>
          <h2>Cookies</h2>
          <p>
            We use a single session cookie (set by NextAuth.js) to keep you signed in. We do not
            use tracking cookies, advertising cookies, or third-party analytics cookies.
          </p>
        </section>

        <section>
          <h2>Data retention</h2>
          <p>
            Your account data is retained for as long as your account exists. You may request
            deletion of your account and associated data at any time by contacting us.
          </p>
          <p>
            Newsletter subscriptions are retained until you unsubscribe.
          </p>
        </section>

        <section>
          <h2>Your rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access the personal data we hold about you</li>
            <li>Correct inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Unsubscribe from the newsletter at any time</li>
          </ul>
          <p>
            To exercise any of these rights, please use the{" "}
            <a href="/contact">contact form</a>.
          </p>
        </section>

        <section>
          <h2>Changes to this policy</h2>
          <p>
            We may update this privacy policy from time to time. Changes will be reflected by
            updating the date at the top of this page.
          </p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>
            If you have questions about this policy, please{" "}
            <a href="/contact">contact us</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
