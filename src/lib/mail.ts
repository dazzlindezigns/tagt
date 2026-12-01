import "server-only";
import { site } from "./site";

/**
 * Emails website form submissions to the church (info@tagtministry.org by default).
 *
 * Set ONE of these in Vercel (Settings → Environment Variables), then redeploy:
 *   Gmail (Google Workspace): SMTP_USER = the sending Google account, SMTP_PASS = its 16-letter app password
 *   Resend:                   RESEND_API_KEY, and MAIL_FROM = an address on a domain verified in Resend
 * Optional: FORMS_EMAIL_TO to send somewhere other than info@tagtministry.org.
 *
 * Nothing is stored on the website. If sending fails, the form keeps what the person typed
 * and asks them to try again, so a request is never silently lost.
 */
export type Mail = { subject: string; fields: [label: string, value: string][]; replyTo?: string };

export function mailConfigured() {
  return Boolean(process.env.RESEND_API_KEY || (process.env.SMTP_USER && process.env.SMTP_PASS));
}

function body(fields: Mail["fields"]) {
  return fields
    .filter(([, v]) => v)
    .map(([k, v]) => (v.includes("\n") ? `${k}:\n${v}` : `${k}: ${v}`))
    .join("\n\n");
}

export async function sendFormEmail(mail: Mail): Promise<boolean> {
  const to = site.formsEmail;
  const text = `${body(mail.fields)}\n\n—\nSent from the contact forms on ${site.url.replace(/^https?:\/\//, "")}`;
  const replyTo = mail.replyTo && /^\S+@\S+\.\S+$/.test(mail.replyTo) ? mail.replyTo : undefined;
  const subject = mail.subject.replace(/[\r\n]+/g, " ").slice(0, 180);
  try {
    if (process.env.RESEND_API_KEY) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.MAIL_FROM || "TAGT Website <website@tagtministry.org>",
          to: [to],
          subject,
          text,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      });
      if (!res.ok) console.error("[mail] Resend refused the message", res.status);
      return res.ok;
    }
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const nodemailer = await import("nodemailer");
      const port = Number(process.env.SMTP_PORT || 465);
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port,
        secure: port === 465, // 587 upgrades with STARTTLS
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transport.sendMail({
        from: process.env.MAIL_FROM || `TAGT Website <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
        replyTo,
      });
      return true;
    }
    console.error("[mail] No email service is set up (see src/lib/mail.ts).");
    return false;
  } catch (e) {
    console.error("[mail] Sending failed", e instanceof Error ? e.message : e);
    return false;
  }
}
