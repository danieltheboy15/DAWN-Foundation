import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Resend } from 'resend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_RECIPIENT_EMAIL = 'info@dawnfdn.org';
const DEFAULT_TESTING_FROM = 'DAWN Foundation <onboarding@resend.dev>';
const DOMAIN_FROM_CANDIDATE = 'DAWN Foundation <noreply@dawnfdn.org>';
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

function extractTestingOwnerEmail(message?: string): string | undefined {
  if (!message) return undefined;
  const match = message.match(/only send testing emails to your own email address\s*\(([^)\s]+@[^)\s]+)\)/i);
  const candidate = match?.[1]?.trim();
  return candidate && EMAIL_REGEX.test(candidate) ? candidate : undefined;
}

async function resolveFromEmail(resend: Resend): Promise<string> {
  const configuredFrom = process.env.RESEND_FROM_EMAIL?.trim();
  if (configuredFrom) return configuredFrom;

  try {
    const domainsResult = await resend.domains.list();
    const verifiedDomains = (domainsResult?.data?.data ?? []).filter(
      (d) => d.status === 'verified' && typeof d.name === 'string' && d.name.trim() !== ''
    );

    if (verifiedDomains.length > 0) {
      const preferred =
        verifiedDomains.find((d) => d.name.toLowerCase() === 'dawnfdn.org') ?? verifiedDomains[0];
      return `DAWN Foundation <noreply@${preferred.name}>`;
    }
  } catch {
    // Restricted sending-only API keys cannot list domains; continue with safe defaults.
  }

  return DEFAULT_TESTING_FROM;
}

function buildEmailBodies(
  cleanSubject: string,
  entries: readonly (readonly [string, string])[],
  deliveredTo: string,
  routingNote?: string
) {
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

  const noteHtml = routingNote
    ? `<div style="padding:12px 24px;background:#fef8ec;border-top:1px solid #f5dfa8;font-size:12px;color:#6e4b0c;">${escapeHtml(routingNote)}</div>`
    : '';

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
        ${noteHtml}
        <div style="padding:14px 24px;background:#f4f6f4;font-size:12px;color:#435e4a;">
          Sent automatically from the DAWN Foundation website to ${escapeHtml(deliveredTo)}.
        </div>
      </div>
    </div>
  `;

  const text = [
    cleanSubject,
    '----------------------------------------',
    ...entries.map(([label, value]) => `${label}: ${value}`),
    ...(routingNote ? ['', `Note: ${routingNote}`] : [])
  ].join('\n');

  return { html, text };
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

      const configuredTo = process.env.RESEND_TO_EMAIL?.trim();
      const primaryTo =
        configuredTo && EMAIL_REGEX.test(configuredTo) ? configuredTo : DEFAULT_RECIPIENT_EMAIL;

      const resend = new Resend(apiKey);
      const initialFrom = await resolveFromEmail(resend);
      const primaryBodies = buildEmailBodies(cleanSubject, entries, primaryTo);

      let result = await resend.emails.send({
        from: initialFrom,
        to: [primaryTo],
        subject: cleanSubject,
        ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
        html: primaryBodies.html,
        text: primaryBodies.text
      });

      // If sending-only key prevented domain lookup but dawnfdn.org is verified, retry with domain sender
      if (result.error && initialFrom === DEFAULT_TESTING_FROM && !process.env.RESEND_FROM_EMAIL?.trim()) {
        const testingOwner = extractTestingOwnerEmail(result.error.message);
        if (testingOwner) {
          const domainTry = await resend.emails.send({
            from: DOMAIN_FROM_CANDIDATE,
            to: [primaryTo],
            subject: cleanSubject,
            ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
            html: primaryBodies.html,
            text: primaryBodies.text
          });

          if (!domainTry.error) {
            result = domainTry;
          } else {
            // Resend testing mode only permits sending to the Resend account's own email until a domain is verified
            const fallbackEmail =
              process.env.RESEND_FALLBACK_EMAIL?.trim() && EMAIL_REGEX.test(process.env.RESEND_FALLBACK_EMAIL.trim())
                ? process.env.RESEND_FALLBACK_EMAIL.trim()
                : testingOwner;

            if (fallbackEmail.toLowerCase() !== primaryTo.toLowerCase()) {
              const fallbackNote = `Intended recipient: ${primaryTo}. Delivered to your Resend account email (${fallbackEmail}) because Resend restricts onboarding@resend.dev to your own email until dawnfdn.org is verified at resend.com/domains.`;
              const fallbackBodies = buildEmailBodies(cleanSubject, entries, fallbackEmail, fallbackNote);
              result = await resend.emails.send({
                from: DEFAULT_TESTING_FROM,
                to: [fallbackEmail],
                subject: cleanSubject,
                ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
                html: fallbackBodies.html,
                text: fallbackBodies.text
              });
            }
          }
        }
      }

      if (result.error) {
        res.status(502).json({ error: result.error.message || 'Resend rejected the email request.' });
        return;
      }

      res.json({ success: true, id: result.data?.id });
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
