import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

// SMTP is optional: with SMTP_HOST/USER/PASS unset the app still boots and
// "sends" mail by logging it — the password-reset link is printed to the server
// console so the flow is testable before real credentials are plugged in.
export const isMailConfigured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

let transporter = null;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465, // implicit TLS on 465, STARTTLS otherwise
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }
  return transporter;
};

export async function sendMail({ to, subject, text }) {
  if (!isMailConfigured) {
    console.log(`[mail] SMTP not configured — logging instead of sending.\n  To: ${to}\n  Subject: ${subject}\n${text}`);
    return;
  }
  await getTransporter().sendMail({ from: env.MAIL_FROM ?? env.SMTP_USER, to, subject, text });
}