import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequest } from '../functions/api/contact.ts';

const env = { TURNSTILE_SECRET_KEY: 'test-secret', RESEND_API_KEY: 'test-key' };
const valid = {
  name: 'Visitor',
  subject: 'Job',
  message: '<b>Hello there!</b>',
  email: 'hello@example.org',
  turnstileToken: 'token',
};
const verified = { success: true, hostname: 'subharup.com', action: 'contact' };
function submit(body = valid, headers = {}, bindings = env) {
  return onRequest({
    env: bindings,
    request: new Request('https://subharup.com/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://subharup.com', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  });
}

test('only verified same-origin JSON reaches the mail provider', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Unexpected request');
  });
  assert.equal(
    (await onRequest({ env, request: new Request('https://subharup.com/api/contact') })).status,
    405,
  );
  assert.equal((await submit(valid, { Origin: 'https://example.org' })).status, 403);
  assert.equal((await submit(valid, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await submit('x'.repeat(25000))).status, 413);
  for (const body of [
    null,
    '{',
    {},
    { ...valid, message: 2 },
    { ...valid, email: 'me@bad' },
    { ...valid, subject: 'test\r\nbcc: me' },
    { ...valid, turnstileToken: '' },
    { ...valid, message: 'x'.repeat(4001) },
  ]) {
    assert.equal((await submit(body)).status, 400);
  }
  const unconfigured = await submit(valid, {}, {});
  assert.equal(unconfigured.status, 503);
  assert.doesNotMatch(await unconfigured.text(), /KEY|SECRET/);
  assert.equal(fetch.mock.callCount(), 0);
  for (const outcome of [
    { success: false },
    { ...verified, hostname: 'other.com' },
    { ...verified, action: 'login' },
  ]) {
    fetch.mock.mockImplementationOnce(async () => Response.json(outcome));
    assert.equal((await submit()).status, 403);
  }
  assert.equal(fetch.mock.callCount(), 3);
});

test('sends plain text to a fixed destination only after Turnstile and confirms provider acceptance', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'message-id' }));
  fetch.mock.mockImplementationOnce(async () => Response.json(verified));
  const result = await submit();
  assert.deepEqual(await result.json(), { success: true });
  assert.equal(result.headers.get('Cache-Control'), 'no-store');
  const [verification, delivery] = fetch.mock.calls;
  assert.equal(verification.arguments[1].body.get('response'), valid.turnstileToken);
  const mail = JSON.parse(delivery.arguments[1].body);
  assert.deepEqual(mail.to, ['hello@subharup.com']);
  assert.equal(mail.reply_to, valid.email);
  assert.equal(mail.html, undefined);
  assert.ok(mail.text.endsWith(valid.message));
});

test('provider failures do not leak diagnostics or claim success', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => {
    throw Error('private error');
  });
  fetch.mock.mockImplementationOnce(async () => Response.json(verified));
  fetch.mock.mockImplementationOnce(async () =>
    Response.json({ error: 'private error' }, { status: 429 }),
  );
  for (let i = 0; i < 2; i++) {
    const result = await submit();
    assert.equal(result.status, 502);
    assert.doesNotMatch(await result.text(), /private error|success/);
  }
});
