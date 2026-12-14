interface Env {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
}

const limit = 24 * 1024;
const noControls = /[\p{Cc}\p{Zl}\p{Zp}]/u;
const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

function reply(status: number, error?: string) {
  return Response.json(error ? { error } : { success: true }, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      ...(status === 405 && { Allow: 'POST' }),
    },
  });
}

// Bound actual bytes too, including requests without Content-Length.
async function readFields(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
  const body: unknown = JSON.parse(text + decoder.decode());
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  function field(key: string, max: number) {
    const raw = (body as Record<string, unknown>)[key];
    return typeof raw === 'string' && raw.length <= max ? raw.trim() : '';
  }
  const name = field('name', 100);
  const email = field('email', 254);
  const subject = field('subject', 160);
  const message = field('message', 4000);
  const token = field('turnstileToken', 2048);
  if (
    !name ||
    !subject ||
    !token ||
    message.length < 15 ||
    [name, subject, token].some((s) => noControls.test(s)) ||
    !emailPattern.test(email)
  )
    return null;
  return { name, email, subject, message, token };
}

export async function onRequest({ request, env }: { request: Request; env: Env }) {
  if (request.method !== 'POST') return reply(405, 'Use POST.');
  const url = new URL(request.url);
  if (request.headers.get('Origin') !== url.origin) return reply(403, 'Invalid origin.');
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply(415, 'Expected JSON.');
  }
  if (Number(request.headers.get('Content-Length')) > limit) return reply(413, 'Request too large.');
  let fields;
  try {
    fields = await readFields(request);
  } catch (error) {
    return error instanceof RangeError
      ? reply(413, 'Request too large.')
      : reply(400, 'Invalid request.');
  }
  if (!fields) return reply(400, 'Check the form fields and verification.');
  const { name, email, subject, message, token } = fields;
  if (!env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY) return reply(503, 'Contact form unavailable.');
  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!verification.ok) return reply(502, 'Verification unavailable.');
    const result = (await verification.json()) as { success: boolean; hostname: string; action: string };
    if (result.success !== true || result.hostname !== url.hostname || result.action !== 'contact') {
      return reply(403, 'Verification failed. Try again.');
    }
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Subharup Biswas <hello@subharup.com>',
        to: ['hello@subharup.com'],
        reply_to: email,
        subject: `[Portfolio Inquiry] ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (sent.ok && ((await sent.json()) as { id?: string }).id) return reply(200);
  } catch {
    // Never forward provider diagnostics or submitted fields to the browser.
  }
  return reply(502, 'Delivery could not be confirmed.');
}
