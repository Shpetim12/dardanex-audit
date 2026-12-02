import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { consumeRateLimit } from "./store";

/** Max notification emails per rolling 24h (protects the mailbox). Leads are always saved regardless. */
const DAILY_EMAIL_LIMIT = Number(process.env.NOTIFY_DAILY_LIMIT) || 50;

interface LeadInfo {
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  url: string;
  mobileScore: number;
  desktopScore: number;
  locale: string;
}

interface Mail {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/** Strip CR/LF so user input can never inject extra mail headers. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

const recipients = () =>
  (process.env.NOTIFY_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export const smtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/* ------------------------------ SMTP (Spacemail) ------------------------------ */

let transporter: Transporter | null = null;

export function getTransporter(): Transporter {
  if (transporter) return transporter;
  const port = Number(process.env.SMTP_PORT) || 465;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 465 = SSL/TLS; 587 = STARTTLS
    requireTLS: port !== 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return transporter;
}

async function sendViaSmtp(to: string[], mail: Mail): Promise<void> {
  const fromAddress = process.env.SMTP_USER as string;
  await getTransporter().sendMail({
    // Spacemail only allows sending as the mailbox you log in with.
    from: { name: process.env.SMTP_FROM_NAME || "Dardanex Speed Audit", address: fromAddress },
    to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });
}

/* ------------------------------ Resend (fallback) ------------------------------ */

async function sendViaResend(to: string[], mail: Mail): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "Dardanex Speed Audit <onboarding@resend.dev>",
      to,
      reply_to: mail.replyTo,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend HTTP ${res.status}: ${await res.text().catch(() => "")}`);
}

/* ---------------------------------- Public ---------------------------------- */

/**
 * Sends a notification email. Uses SMTP (Spacemail) when SMTP_* is set, otherwise Resend when
 * RESEND_API_KEY is set, otherwise does nothing. Never throws: email problems must not break lead capture.
 */
export async function sendNotification(mail: Mail): Promise<"smtp" | "resend" | "skipped" | "failed"> {
  const to = recipients();
  if (!to.length) {
    console.warn("[notify] skipped: NOTIFY_EMAIL is empty");
    return "skipped";
  }
  const cap = await consumeRateLimit("all", { scope: "notify", max: DAILY_EMAIL_LIMIT, windowMs: 24 * 60 * 60 * 1000 });
  if (!cap.allowed) {
    console.warn(`[notify] skipped: daily limit of ${DAILY_EMAIL_LIMIT} emails reached (lead is still saved in Supabase)`);
    return "skipped";
  }
  try {
    if (smtpConfigured()) {
      await sendViaSmtp(to, mail);
      console.log(`[notify] sent via SMTP to ${to.length} recipient(s)`);
      return "smtp";
    }
    if (process.env.RESEND_API_KEY) {
      await sendViaResend(to, mail);
      console.log(`[notify] sent via Resend to ${to.length} recipient(s)`);
      return "resend";
    }
    console.warn("[notify] skipped: neither SMTP_* nor RESEND_API_KEY is set");
    return "skipped";
  } catch (err) {
    console.error("[notify] sending failed:", (err as Error).message);
    return "failed";
  }
}

export async function sendLeadNotification(lead: LeadInfo): Promise<void> {
  const rows: Array<[string, string]> = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phone ?? "—"],
    ["Company", lead.company ?? "—"],
    ["Website", lead.url],
    ["Mobile score", String(lead.mobileScore)],
    ["Desktop score", String(lead.desktopScore)],
    ["Language", lead.locale],
  ];

  const html = `<p style="margin:0 0 16px"><img src="https://dardanex.com/logo.png" width="36" height="36" alt="Dardanex" style="vertical-align:middle;border:0"> <strong style="font-family:sans-serif;font-size:18px;vertical-align:middle">Dardanex</strong></p>
<h2 style="font-family:sans-serif">New Speed Audit lead</h2>
<table style="font-family:sans-serif;border-collapse:collapse">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0"><strong>${esc(v)}</strong></td></tr>`,
    )
    .join("")}</table>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

  await sendNotification({
    subject: oneLine(`New audit lead: ${lead.name} — ${lead.url} (M ${lead.mobileScore} / D ${lead.desktopScore})`),
    replyTo: lead.email,
    html,
    text,
  });
}
