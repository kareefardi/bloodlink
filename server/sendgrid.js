import express from 'express';
import sgMail from '@sendgrid/mail';

const app = express();
const PORT = process.env.PORT || 8888;

if (!process.env.SENDGRID_API_KEY) {
  console.warn('SENDGRID_API_KEY not set — server will still run but sending will fail.');
}
if (!process.env.SENDER_EMAIL) {
  console.warn('SENDER_EMAIL not set — set SENDER_EMAIL to a verified sender in SendGrid.');
}

if (process.env.SENDGRID_API_KEY) sgMail.setApiKey(process.env.SENDGRID_API_KEY);

app.use(express.json());

app.post('/send-email', async (req, res) => {
  const { to, subject, text, html } = req.body;
  if (!to || !subject) return res.status(400).json({ error: 'Missing to or subject' });

  const msg = {
    to,
    from: process.env.SENDER_EMAIL || 'no-reply@bloodlink.local',
    subject,
    text: text || '',
    html: html || ''
  };

  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('Simulating send:', msg);
      return res.json({ ok: true, simulated: true });
    }

    await sgMail.send(msg);
    return res.json({ ok: true });
  } catch (err) {
    console.error('send failed', err);
    return res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => console.log(`SendGrid webhook server listening on http://localhost:${PORT}`));
