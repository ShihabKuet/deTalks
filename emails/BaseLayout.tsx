// emails/BaseLayout.tsx
import {
  Body, Container, Font, Head, Html, Preview,
  Section, Text, Hr, Img, Link,
} from "@react-email/components";
import { siteConfig } from "@/config/site";

interface Props {
  preview: string;
  children: React.ReactNode;
}

export function BaseLayout({ preview, children }: Props) {
  return (
    <Html>
      <Head>
        <Font
          fontFamily="Inter"
          fallbackFontFamily="sans-serif"
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2",
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <table width="100%" cellPadding={0} cellSpacing={0}>
              <tr>
                <td>
                  <div style={logoWrap}>
                    <span style={logoBox}>B</span>
                    <span style={logoText}>{siteConfig.name}</span>
                  </div>
                </td>
              </tr>
            </table>
          </Section>

          {/* Content */}
          <Section style={content}>
            {children}
          </Section>

          {/* Footer */}
          <Hr style={divider} />
          <Section style={footer}>
            <Text style={footerText}>
              {siteConfig.name} · {siteConfig.description}
            </Text>
            <Text style={footerLinks}>
              <Link href={`${siteConfig.url}`} style={footerLink}>Visit Blog</Link>
              {" · "}
              <Link href={`${siteConfig.url}/feed.xml`} style={footerLink}>RSS Feed</Link>
              {" · "}
              <Link href={`${siteConfig.url}/newsletter/unsubscribe`} style={footerLink}>Unsubscribe</Link>
            </Text>
            <Text style={footerMeta}>
              বাংলা ও ইংরেজিতে লেখা · Posts in Bengali & English
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const body: React.CSSProperties = {
  backgroundColor: "#f8fafc",
  fontFamily: "'Inter', -apple-system, sans-serif",
  margin: 0,
  padding: "40px 0",
};

const container: React.CSSProperties = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  border: "1px solid #e2e8f0",
  maxWidth: "580px",
  margin: "0 auto",
  overflow: "hidden",
};

const header: React.CSSProperties = {
  backgroundColor: "#0f172a",
  padding: "24px 32px",
};

const logoWrap: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

const logoBox: React.CSSProperties = {
  display: "inline-flex",
  width: "32px",
  height: "32px",
  backgroundColor: "#0ea5e9",
  borderRadius: "8px",
  color: "#fff",
  fontWeight: 800,
  fontSize: "16px",
  alignItems: "center",
  justifyContent: "center",
};

const logoText: React.CSSProperties = {
  color: "#f8fafc",
  fontWeight: 700,
  fontSize: "18px",
};

const content: React.CSSProperties = {
  padding: "32px",
};

const divider: React.CSSProperties = {
  borderColor: "#e2e8f0",
  margin: "0 32px",
};

const footer: React.CSSProperties = {
  padding: "20px 32px 28px",
};

const footerText: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "12px",
  margin: "0 0 6px",
};

const footerLinks: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "12px",
  margin: "0 0 6px",
};

const footerLink: React.CSSProperties = {
  color: "#0ea5e9",
  textDecoration: "none",
};

const footerMeta: React.CSSProperties = {
  color: "#cbd5e1",
  fontSize: "11px",
  margin: 0,
};
