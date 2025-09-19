// backend/utils/sendEmail.js
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

transporter.verify((err, success) => {
  if (err) {
    console.error("sendEmail transporter verify failed:", err && err.message ? err.message : err);
  } else {
    console.log("sendEmail transporter ready");
  }
});

export default async function sendEmail(to, subject, html) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("sendEmail: EMAIL_USER or EMAIL_PASS not set in env");
    return;
  }

  const mailOptions = {
    from: `"SuperMarket" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info && info.messageId ? info.messageId : info);
    return info;
  } catch (err) {
    console.error("sendEmail error:", err && err.response ? err.response : err.message || err);
    throw err;
  }
}
