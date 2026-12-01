// Outgoing email (Resend) and SMS (Brevo). Plain text only, so visitor input can never inject HTML.

export async function sendEmail({ to, subject, text, replyTo }: { to: string; subject: string; text: string; replyTo?: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.error('Email is not configured: set RESEND_API_KEY and EMAIL_FROM.');
    return false;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
    if (!res.ok) console.error('Email failed:', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('Email failed:', err);
    return false;
  }
}

/** Sends a transactional SMS through Brevo. `mobile` is in +61… format. */
export async function sendSms(mobile: string, content: string) {
  const apiKey = process.env.BREVO_API_KEY;
  const sender = process.env.SMS_SENDER;
  if (!apiKey || !sender) {
    console.error('SMS is not configured: set BREVO_API_KEY and SMS_SENDER.');
    return false;
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/transactionalSMS/sms', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ type: 'transactional', sender, recipient: mobile.replace('+', ''), content }),
    });
    if (!res.ok) console.error('SMS failed:', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('SMS failed:', err);
    return false;
  }
}
