import type { IncomingMessage, ServerResponse } from 'http';
import { Resend } from 'resend';

const RECIPIENT_EMAIL = 'info@dawnfdn.org';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 64 * 1024;

type ServerlessRequest = IncomingMessage & {
  method?: string;
  body?: unknown;
};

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

function sendJson(res: ServerResponse, statusCode: number, payload: Record<string, unknown>) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function parseJsonBody(req: ServerlessRequest): Promise<Record<string, unknown> | null> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try {
        const parsed = JSON.parse(req.body);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
      } catch {
        return null;
      }
    }
    if (typeof req.body === 'object' && !Array.isArray(req.body)) {
      return req.body as Record<string, unknown>;
    }
    return null;
  }

  return await new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        resolve(null);
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        if (!raw) {
          resolve(null);
          return;
        }
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null);
      } catch {
        resolve(null);
      }
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      resolve(null);
    });
  });
}

export default async function handler(req: ServerlessRequest, res: ServerResponse) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await parseJsonBody(req);
    const { fields, subject, replyTo } = body ?? {};

    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
      sendJson(res, 400, { error: 'Invalid form payload.' });
      return;
    }

    const entries = Object.entries(fields as Record<string, unknown>)
      .filter(([key, val]) => typeof key === 'string' && typeof val === 'string' && val.trim() !== '')
      .slice(0, 30)
      .map(
        ([key, val]) =>
          [stripHeaderBreaks(key).slice(0, 120), (val as string).trim().slice(0, 4000)] as const
      );

    if (entries.length === 0) {
      sendJson(res, 400, { error: 'Please complete the required form fields before submitting.' });
      return;
    }

    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_RESEND_API_KEY') {
      sendJson(res, 503, {
        error: 'Email delivery is not configured yet. Please add RESEND_API_KEY to your deployment environment variables.'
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
      sendJson(res, 502, { error: error.message || 'Resend rejected the email request.' });
      return;
    }

    sendJson(res, 200, { success: true, id: data?.id });
  } catch (err) {
    console.error('Error handling /api/contact serverless request:', err);
    sendJson(res, 500, { error: 'Unable to send form submission right now.' });
  }
}
