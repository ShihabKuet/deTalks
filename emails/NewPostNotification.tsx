// emails/NewPostNotification.tsx
import { Button, Heading, Text, Img, Section, Hr } from "@react-email/components";
import { BaseLayout } from "./BaseLayout";
import { siteConfig } from "@/config/site";

interface Props {
  post: {
    title:       string;
    titleBn?:    string | null;
    excerpt?:    string | null;
    slug:        string;
    coverImage?: string | null;
    readingTime?: number | null;
    author:      { name?: string | null; image?: string | null };
    category?:   { name: string; color?: string | null } | null;
  };
  unsubscribeUrl: string;
}

export function NewPostNotificationEmail({ post, unsubscribeUrl }: Props) {
  const postUrl = `${siteConfig.url}/post/${post.slug}`;

  return (
    <BaseLayout preview={`New post: ${post.title}`}>
      {/* Category badge */}
      {post.category && (
        <Section style={{ margin: "0 0 16px" }}>
          <span style={{
            ...badge,
            backgroundColor: post.category.color ? `${post.category.color}18` : "#f0f9ff",
            color: post.category.color ?? "#0ea5e9",
            border: `1px solid ${post.category.color ?? "#0ea5e9"}30`,
          }}>
            {post.category.name}
          </span>
        </Section>
      )}

      {/* Cover image */}
      {post.coverImage && (
        <Section style={{ margin: "0 0 24px" }}>
          <Img
            src={post.coverImage}
            alt={post.title}
            width="516"
            style={coverImg}
          />
        </Section>
      )}

      <Heading style={h1}>{post.title}</Heading>

      {/* Bengali title */}
      {post.titleBn && (
        <Text style={titleBn}>{post.titleBn}</Text>
      )}

      {/* Meta */}
      <Section style={metaRow}>
        {post.author.image && (
          <Img src={post.author.image} alt="" width="28" height="28" style={avatar} />
        )}
        <Text style={metaText}>
          {post.author.name ?? "Author"}
          {post.readingTime && ` · ${post.readingTime} min read`}
        </Text>
      </Section>

      {/* Excerpt */}
      {post.excerpt && (
        <Text style={excerpt}>{post.excerpt}</Text>
      )}

      {/* CTA */}
      <Section style={{ margin: "28px 0 8px" }}>
        <Button href={postUrl} style={btn}>
          Read the full post →
        </Button>
      </Section>

      <Hr style={{ borderColor: "#e2e8f0", margin: "28px 0 0" }} />

      <Text style={unsubText}>
        You're receiving this because you subscribed to {siteConfig.name}.{" "}
        <a href={unsubscribeUrl} style={unsubLink}>Unsubscribe</a>
      </Text>
    </BaseLayout>
  );
}

export default NewPostNotificationEmail;

const badge: React.CSSProperties = {
  display: "inline-block",
  padding: "4px 12px",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: 600,
};

const coverImg: React.CSSProperties = {
  borderRadius: "12px",
  width: "100%",
  objectFit: "cover",
  maxHeight: "240px",
};

const h1: React.CSSProperties = {
  color: "#0f172a",
  fontSize: "24px",
  fontWeight: 700,
  margin: "0 0 8px",
  lineHeight: "1.3",
};

const titleBn: React.CSSProperties = {
  color: "#64748b",
  fontSize: "18px",
  margin: "0 0 16px",
  lineHeight: "1.5",
};

const metaRow: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  margin: "0 0 16px",
};

const avatar: React.CSSProperties = {
  borderRadius: "50%",
  display: "inline-block",
  verticalAlign: "middle",
  marginRight: "8px",
};

const metaText: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "13px",
  margin: 0,
  display: "inline",
};

const excerpt: React.CSSProperties = {
  color: "#475569",
  fontSize: "15px",
  lineHeight: "1.7",
  margin: "0 0 8px",
};

const btn: React.CSSProperties = {
  backgroundColor: "#0ea5e9",
  borderRadius: "10px",
  color: "#ffffff",
  fontWeight: 600,
  fontSize: "15px",
  padding: "14px 28px",
  textDecoration: "none",
  display: "inline-block",
};

const unsubText: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "11px",
  margin: "16px 0 0",
};

const unsubLink: React.CSSProperties = {
  color: "#0ea5e9",
  textDecoration: "underline",
};
