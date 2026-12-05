import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

// Thin SMTP wrapper. SMTP keeps us provider-agnostic: the same code sends
// through Gmail / Google Workspace (smtp.gmail.com + an App Password),
// Resend, Amazon SES, Brevo, Zoho… — only env vars change.
//
//   SMTP_HOST, SMTP_PORT (465 = TLS, 587 = STARTTLS), SMTP_USER, SMTP_PASS
//   EMAIL_FROM      e.g. "Free Resume Builder <hello@createfreeresume.com>"
//   EMAIL_REPLY_TO  optional, where replies should go
//
// With no SMTP_HOST configured, sending is skipped (returns "skipped") so
// local dev and preview builds work without credentials.

let transporter: Transporter | null = null;

export function isEmailConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter(): Transporter {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function sendEmail(message: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<"sent" | "skipped"> {
  if (!isEmailConfigured()) return "skipped";
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    replyTo: process.env.EMAIL_REPLY_TO || undefined,
    ...message,
  });
  return "sent";
}
