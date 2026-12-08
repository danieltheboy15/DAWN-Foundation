import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Resend } from 'resend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECIPIENT_EMAIL = 'info@dawnfdn.org';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '64kb' }));

  app.post('/api/contact', async (req, res) => {
    try {
      const { fields, subject, replyTo } = req.body ?? {};

      if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
        res.status(400).json({ error: 'Invalid form payload.' });
        return;
      }

      const entries = Object.entries(fields as Record<string, unknown>)
        .filter(([key, val]) => typeof key === 'string' && typeof val === 'string' && val.trim() !== '')
        .slice(0, 30)
        .map(([key, val]) => [stripHeaderBreaks(key).slice(0, 120), (val as string).trim().slice(0, 4000)] as const);

      if (entries.length === 0) {
        res.status(400).json({ error: 'Please complete the required form fields before submitting.' });
        return;
      }

      const apiKey = process.env.RESEND_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_RESEND_API_KEY') {
        res.status(503).json({
          error: 'Email delivery is not configured yet. Please set RESEND_API_KEY in Settings -> Secrets.'
        });
        return;
      }

      const cleanSubject =
        typeof subject === 'string' && stripHeaderBreaks(subject)
          ? stripHeaderBreaks(subject).slice(0, 200)
          : 'DAWN Foundation Website Form Submission';

      const cleanReplyTo =
        typeof replyTo === 'string' && EMAIL_REGEX.test(stripHeaderBreaks(replyTo))
          ? stripHeaderBreaks(replyTo)
          : undefined;

      const fromEmail =
        process.env.RESEND_FROM_EMAIL?.trim() || 'DAWN Foundation <onboarding@resend.dev>';

      const rowsHtml = entries
        .map(
          ([label, value]) => `
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e4ebe5;font-weight:600;color:#1c2a1f;width:34%;vertical-align:top;">${escapeHtml(label)}</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e4ebe5;color:#243427;white-space:pre-wrap;vertical-align:top;">${escapeHtml(value)}</td>
            </tr>
          `
        )
        .join('');

      const html = `
        <div style="font-family:Arial,Helvetica,sans-serif;background-color:#faf9f6;padding:24px;color:#0f1711;">
          <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #cadecf;border-radius:12px;overflow:hidden;">
            <div style="background:#0f1711;color:#ffffff;padding:20px 24px;border-bottom:3px solid #e69e2e;">
              <p style="margin:0 0 6px 0;font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#ebd18e;font-weight:700;">DAWN Foundation Website</p>
              <h1 style="margin:0;font-size:20px;line-height:1.3;">${escapeHtml(cleanSubject)}</h1>
            </div>
            <div style="padding:20px 24px;">
              <table style="width:100%;border-collapse:collapse;font-size:14px;">
                ${rowsHtml}
              </table>
            </div>
            <div style="padding:14px 24px;background:#f4f6f4;font-size:12px;color:#435e4a;">
              Sent automatically from the DAWN Foundation website to ${escapeHtml(RECIPIENT_EMAIL)}.
            </div>
          </div>
        </div>
      `;

      const text = [
        cleanSubject,
        '----------------------------------------',
        ...entries.map(([label, value]) => `${label}: ${value}`)
      ].join('\n');

      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: [RECIPIENT_EMAIL],
        subject: cleanSubject,
        ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
        html,
        text
      });

      if (error) {
        res.status(502).json({ error: error.message || 'Resend rejected the email request.' });
        return;
      }

      res.json({ success: true, id: data?.id });
    } catch (err) {
      console.error('Error handling /api/contact:', err);
      res.status(500).json({ error: 'Unable to send form submission right now.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DAWN Foundation server listening on http://localhost:${PORT}`);
  });
}

startServer();
