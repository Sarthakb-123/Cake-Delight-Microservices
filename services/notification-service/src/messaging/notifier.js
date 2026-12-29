const nodemailer = require('nodemailer');

// ---------- Email (Nodemailer) ----------
// Real email is sent only if SMTP credentials are configured. Otherwise
// the service falls back to logging the email — the capstone should never
// break just because no SMTP account is available.
function buildTransporter() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

const transporter = buildTransporter();

async function sendEmail(message) {
  const to = process.env.NOTIFY_EMAIL_TO || 'demo@cakedelight.local';

  if (!transporter) {
    console.log(`[notification-service][MOCK EMAIL] to=${to} :: ${message}`);
    return { success: true, mocked: true };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: 'Cake Delight - Order Confirmation',
      text: message,
    });
    console.log(`[notification-service] Email sent to ${to}`);
    return { success: true, mocked: false };
  } catch (err) {
    console.error('[notification-service] Email send failed:', err.message);
    return { success: false, mocked: false, error: err.message };
  }
}

// ---------- SMS (Twilio) ----------
// Same pattern: only attempt a real Twilio send if credentials + a from
// number are configured; otherwise log a mock SMS.
let twilioClient = null;
try {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN } = process.env;
  if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
    // eslint-disable-next-line global-require
    const twilio = require('twilio');
    twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  }
} catch (err) {
  console.error('[notification-service] Twilio client init failed, falling back to mock SMS:', err.message);
  twilioClient = null;
}

async function sendSms(message) {
  const to = process.env.NOTIFY_SMS_TO || '+10000000000';

  if (!twilioClient || !process.env.TWILIO_FROM_NUMBER) {
    console.log(`[notification-service][MOCK SMS] to=${to} :: ${message}`);
    return { success: true, mocked: true };
  }

  try {
    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_FROM_NUMBER,
      to,
    });
    console.log(`[notification-service] SMS sent to ${to}`);
    return { success: true, mocked: false };
  } catch (err) {
    console.error('[notification-service] SMS send failed:', err.message);
    return { success: false, mocked: false, error: err.message };
  }
}

// ---------- Dispatcher ----------
async function sendNotification({ channel, message }) {
  if (channel === 'EMAIL') return sendEmail(message);
  if (channel === 'SMS') return sendSms(message);

  // IN_APP — nothing external to call, just record it.
  console.log(`[notification-service][IN_APP] ${message}`);
  return { success: true, mocked: true };
}

module.exports = sendNotification;
