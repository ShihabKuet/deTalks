// emails/NewsletterConfirmation.tsx
import { Button, Heading, Text, Link, Section } from "@react-email/components";
import { BaseLayout } from "./BaseLayout";
import { siteConfig } from "@/config/site";

interface Props {
  name?: string;
  confirmUrl: string;
}

export function NewsletterConfirmationEmail({ name, confirmUrl }: Props) {
  const greeting = name ? `Hi ${name},` : "Hi there,";

  return (
    <BaseLayout preview={`Confirm your subscription to ${siteConfig.name}`}>
      <Heading style={h1}>Confirm your subscription</Heading>

      <Text style={body}>
        {greeting} Thanks for signing up for{" "}
        <strong>{siteConfig.name}</strong>! You'll get new posts, tutorials,
        and stories delivered straight to your inbox — in both English and
        বাংলা.
      </Text>

      <Text style={body}>
        Just click the button below to confirm your email address and you're
        all set:
      </Text>

      <Section style={btnSection}>
        <Button href={confirmUrl} style={btn}>
          Confirm subscription →
        </Button>
      </Section>

      <Text style={small}>
        Or copy this link into your browser:{" "}
        <Link href={confirmUrl} style={link}>{confirmUrl}</Link>
      </Text>

      <Text style={small}>
        If you didn't sign up for this newsletter, you can safely ignore this
        email — you won't be subscribed.
      </Text>
    </BaseLayout>
  );
}

export default NewsletterConfirmationEmail;

// Styles
const h1: React.CSSProperties = {
  color: "#0f172a",
  fontSize: "26px",
  fontWeight: 700,
  margin: "0 0 20px",
  lineHeight: "1.3",
};

const body: React.CSSProperties = {
  color: "#334155",
  fontSize: "15px",
  lineHeight: "1.7",
  margin: "0 0 16px",
};

const btnSection: React.CSSProperties = {
  margin: "28px 0",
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

const small: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "12px",
  lineHeight: "1.6",
  margin: "0 0 12px",
};

const link: React.CSSProperties = {
  color: "#0ea5e9",
  wordBreak: "break-all",
};
