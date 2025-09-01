const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

async function sendMail({ to, subject, html }) {
  if (!process.env.SMTP_HOST) {
    console.log('[DEV:MAIL]', { to, subject });
    return;
  }
  await transporter.sendMail({
    from: process.env.MAIL_FROM || 'no-reply@eventmanager.sn',
    to, subject, html
  });
}

module.exports = { sendMail };
