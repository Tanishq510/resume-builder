import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

// Welcome email, written with React Email so templates are plain TSX
// components — same language, props and type-checking as the rest of the
// app. Rendered to HTML + plain text in src/lib/email/welcome.ts.
//
// Email clients only reliably support inline styles and table layouts;
// React Email's components take care of that, so styles live in the
// `style` objects below rather than Tailwind classes.

export interface WelcomeEmailProps {
  firstName?: string;
  siteUrl: string;
}

const brand = "#0f172a";

export function WelcomeEmail({ firstName, siteUrl }: WelcomeEmailProps) {
  const greeting = firstName ? `Welcome, ${firstName}!` : "Welcome aboard!";
  return (
    <Html lang="en">
      <Head />
      <Preview>
        Your account is ready — your resumes now sync across devices.
      </Preview>
      <Body style={body}>
        <Container style={container}>
          <Text style={logo}>📄 Free Resume Builder</Text>
          <Heading style={h1}>{greeting}</Heading>
          <Text style={text}>
            Thanks for signing up. Your account is ready, and every resume you
            sync is now saved to your account — open it from any device and pick
            up where you left off.
          </Text>

          <Section style={card}>
            <Text style={cardTitle}>Get a strong resume in 3 steps</Text>
            <Text style={step}>
              <strong>1. Pick a template</strong> — made for freshers or
              experienced professionals, all ATS-friendly.
            </Text>
            <Text style={step}>
              <strong>2. Watch your resume score</strong> — fix the
              suggestions until you hit “Excellent”.
            </Text>
            <Text style={step}>
              <strong>3. Download</strong> — as PDF, or as JSON to keep a
              backup you can re-import any time.
            </Text>
          </Section>

          <Section style={{ textAlign: "center", margin: "28px 0" }}>
            <Button href={`${siteUrl}/templates`} style={button}>
              Browse templates
            </Button>
          </Section>

          <Text style={text}>
            Already started a resume?{" "}
            <Link href={`${siteUrl}/dashboard`} style={link}>
              Open your dashboard
            </Link>
            .
          </Text>

          <Hr style={hr} />
          <Text style={footer}>
            Questions or feedback? Just reply to this email — it reaches a real
            person.
            <br />
            You&apos;re receiving this one-time email because you created an
            account at{" "}
            <Link href={siteUrl} style={footerLink}>
              {siteUrl.replace(/^https?:\/\//, "")}
            </Link>
            .
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

WelcomeEmail.PreviewProps = {
  firstName: "Ananya",
  siteUrl: "https://createfreeresume.com",
} satisfies WelcomeEmailProps;

export default WelcomeEmail;

const body = {
  backgroundColor: "#f1f5f9",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  margin: 0,
  padding: "24px 0",
};
const container = {
  backgroundColor: "#ffffff",
  borderRadius: "12px",
  margin: "0 auto",
  maxWidth: "560px",
  padding: "32px 36px",
};
const logo = { color: brand, fontSize: "15px", fontWeight: 700, margin: "0 0 24px" };
const h1 = { color: brand, fontSize: "24px", fontWeight: 700, margin: "0 0 12px" };
const text = { color: "#334155", fontSize: "15px", lineHeight: "24px", margin: "0 0 16px" };
const card = {
  backgroundColor: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: "10px",
  padding: "16px 20px",
};
const cardTitle = { color: brand, fontSize: "15px", fontWeight: 700, margin: "0 0 8px" };
const step = { color: "#334155", fontSize: "14px", lineHeight: "22px", margin: "6px 0" };
const button = {
  backgroundColor: brand,
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: 600,
  padding: "12px 24px",
  textDecoration: "none",
};
const link = { color: "#2563eb" };
const hr = { borderColor: "#e2e8f0", margin: "28px 0 16px" };
const footer = { color: "#94a3b8", fontSize: "12px", lineHeight: "18px", margin: 0 };
const footerLink = { color: "#94a3b8" };
