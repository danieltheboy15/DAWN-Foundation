/**
 * Application Configuration & Resend Form Integration
 */

export const FORM_SUBMISSION_EMAIL = 'info@dawnfdn.org';

interface FormSubmitOptions {
  subject: string;
  replyTo?: string;
}

export interface FormSubmissionResult {
  success: boolean;
  message?: string;
}

/**
 * Standardized server-side Resend submission helper delivering all website
 * form submissions to info@dawnfdn.org via /api/contact.
 */
export async function submitToFormEndpoint(
  fields: Record<string, string | undefined>,
  options: FormSubmitOptions
): Promise<FormSubmissionResult> {
  const cleanFields = Object.fromEntries(
    Object.entries(fields).filter(([_, v]) => typeof v === 'string' && v.trim() !== '')
  ) as Record<string, string>;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        fields: cleanFields,
        subject: options.subject,
        replyTo: options.replyTo?.trim()
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const data = await res.json().catch(() => ({}));

    if (res.ok && data?.success) {
      return { success: true };
    }

    return {
      success: false,
      message: typeof data?.error === 'string' ? data.error : 'Unable to send your submission right now.'
    };
  } catch (_err) {
    return {
      success: false,
      message: 'Network error while sending your form. Please try again shortly.'
    };
  }
}
