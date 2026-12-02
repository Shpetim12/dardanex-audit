// Sends one test email using the SMTP settings in .env.local.
// Run with:  npm run test:email
import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, NOTIFY_EMAIL, SMTP_FROM_NAME } = process.env;

const missing = Object.entries({ SMTP_HOST, SMTP_USER, SMTP_PASS, NOTIFY_EMAIL })
  .filter(([, v]) => !v)
  .map(([k]) => k);
if (missing.length) {
  console.error(`✗ Missing in .env.local: ${missing.join(", ")}`);
  process.exit(1);
}

const port = Number(SMTP_PORT) || 465;
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port,
  secure: port === 465,
  requireTLS: port !== 465,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 10_000,
});

try {
  console.log(`→ Connecting to ${SMTP_HOST}:${port} as ${SMTP_USER} …`);
  await transporter.verify();
  console.log("✓ Login OK");

  const to = NOTIFY_EMAIL.split(",").map((s) => s.trim()).filter(Boolean);
  const info = await transporter.sendMail({
    from: { name: SMTP_FROM_NAME || "Dardanex Speed Audit", address: SMTP_USER },
    to,
    subject: "Test: Dardanex Speed Audit notifications work",
    text: "If you can read this, lead notifications from dardanex-audit.dardanex.com will arrive in this inbox.",
  });
  console.log(`✓ Test email sent to ${to.join(", ")} (id ${info.messageId})`);
  console.log("  Check the inbox (and spam folder).");
} catch (err) {
  console.error("✗ Failed:", err.message);
  if (/auth|535|credentials/i.test(err.message)) console.error("  → Wrong SMTP_USER or SMTP_PASS.");
  if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|greeting/i.test(err.message))
    console.error("  → Check SMTP_HOST / SMTP_PORT (try 465, or 587).");
  process.exit(1);
}
