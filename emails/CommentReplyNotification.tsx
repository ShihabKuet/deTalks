// emails/CommentReplyNotification.tsx
import { Button, Heading, Text, Section, Hr } from "@react-email/components";
import { BaseLayout } from "./BaseLayout";
import { siteConfig } from "@/config/site";

interface Props {
  replierName: string;
  replyContent: string;
  postTitle: string;
  postSlug: string;
  originalComment: string;
}

export function CommentReplyEmail({
  replierName,
  replyContent,
  postTitle,
  postSlug,
  originalComment,
}: Props) {
  const postUrl = `${siteConfig.url}/post/${postSlug}`;

  return (
    <BaseLayout preview={`${replierName} replied to your comment on "${postTitle}"`}>
      <Heading style={h1}>Someone replied to your comment</Heading>

      <Text style={body}>
        <strong>{replierName}</strong> replied to your comment on{" "}
        <strong>"{postTitle}"</strong>:
      </Text>

      {/* Original comment */}
      <Section style={quoteBox}>
        <Text style={quoteLabel}>Your comment:</Text>
        <Text style={quoteText}>{originalComment}</Text>
      </Section>

      {/* Reply */}
      <Section style={replyBox}>
        <Text style={replyLabel}>{replierName} replied:</Text>
        <Text style={replyText}>{replyContent}</Text>
      </Section>

      <Section style={{ margin: "24px 0 8px" }}>
        <Button href={postUrl} style={btn}>
          View the conversation →
        </Button>
      </Section>

      <Hr style={{ borderColor: "#e2e8f0", margin: "24px 0 0" }} />
      <Text style={footer}>
        You're receiving this notification because you commented on {siteConfig.name}.
      </Text>
    </BaseLayout>
  );
}

export default CommentReplyEmail;

const h1: React.CSSProperties = {
  color: "#0f172a",
  fontSize: "22px",
  fontWeight: 700,
  margin: "0 0 16px",
};

const body: React.CSSProperties = {
  color: "#334155",
  fontSize: "15px",
  lineHeight: "1.7",
  margin: "0 0 20px",
};

const quoteBox: React.CSSProperties = {
  backgroundColor: "#f8fafc",
  borderLeft: "3px solid #e2e8f0",
  borderRadius: "0 8px 8px 0",
  padding: "12px 16px",
  margin: "0 0 12px",
};

const quoteLabel: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "11px",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  margin: "0 0 6px",
};

const quoteText: React.CSSProperties = {
  color: "#64748b",
  fontSize: "14px",
  lineHeight: "1.6",
  margin: 0,
  fontStyle: "italic",
};

const replyBox: React.CSSProperties = {
  backgroundColor: "#f0f9ff",
  borderLeft: "3px solid #0ea5e9",
  borderRadius: "0 8px 8px 0",
  padding: "12px 16px",
  margin: "0 0 8px",
};

const replyLabel: React.CSSProperties = {
  color: "#0ea5e9",
  fontSize: "11px",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  margin: "0 0 6px",
};

const replyText: React.CSSProperties = {
  color: "#0f172a",
  fontSize: "15px",
  lineHeight: "1.7",
  margin: 0,
};

const btn: React.CSSProperties = {
  backgroundColor: "#0ea5e9",
  borderRadius: "10px",
  color: "#ffffff",
  fontWeight: 600,
  fontSize: "14px",
  padding: "12px 24px",
  textDecoration: "none",
  display: "inline-block",
};

const footer: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "11px",
  margin: "12px 0 0",
};
