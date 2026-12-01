import assert from 'node:assert/strict';
import { stageWorker } from '../helpers/stage-worker.mjs';

const staged = stageWorker();
const worker = (await staged.importModule('index.js')).default;
const { allowedAppOrigins, trustedAppOrigin } = await staged.importModule('lib/app-origin.js');

const CANONICAL = 'https://tiriscode.com/dhamet';
const LEGACY = 'https://legacy.example/dhamet';
const baseEnv = { PUBLIC_BASE_PATH: '/dhamet', INTERNAL_API_SECRET: 'x', APP_ORIGIN: CANONICAL, APP_ALLOWED_ORIGINS: `${CANONICAL},${LEGACY}` };
const at = (url) => new Request(url);

assert.equal(trustedAppOrigin(at('https://tiriscode.com/dhamet/api/x'), baseEnv), CANONICAL);
assert.equal(trustedAppOrigin(at('https://legacy.example/dhamet/api/x'), baseEnv), LEGACY);
for (const hostile of ['https://evil.example/dhamet/api/x', 'https://tiriscode.com.evil.example/dhamet/api/x', 'https://www.legacy.example/dhamet/api/x', 'https://legacy.example:8443/dhamet/api/x', 'https://sub.tiriscode.com/dhamet/api/x']) {
  assert.equal(trustedAppOrigin(at(hostile), baseEnv), CANONICAL, `${hostile} is not on the list`);
}
assert.equal(trustedAppOrigin(at('https://legacy.example/dhamet/api/x'), { APP_ORIGIN: CANONICAL }), CANONICAL, 'without a list only the canonical origin is trusted');
assert.equal(trustedAppOrigin(at('https://legacy.example/dhamet/api/x'), {}), CANONICAL, 'the built-in default is canonical');
const sanitized = allowedAppOrigins({ APP_ORIGIN: CANONICAL, APP_ALLOWED_ORIGINS: `http://plain.example/dhamet, https://user:pass@cred.example/dhamet, https://query.example/dhamet?x=1, not a url, ${LEGACY}/` });
assert.deepEqual([...sanitized.byHost.keys()].sort(), ['legacy.example', 'tiriscode.com']);
assert.equal(sanitized.byHost.get('legacy.example'), LEGACY, 'a trailing slash is removed');

const sent = [];
globalThis.fetch = async (url, init) => {
  sent.push({ url: String(url), body: init && init.body ? JSON.parse(init.body) : null });
  return new Response(JSON.stringify({ id: 'mail' }), { status: 200, headers: { 'content-type': 'application/json' } });
};
const db = {
  prepare(sql) {
    return {
      bind() { return this; },
      async first() { return /FROM users/.test(sql) ? { id: 'usr_1', email: 'player@example.com', password_hash: 'h' } : null; },
      async all() { return { results: [] }; },
      async run() { return { success: true }; },
    };
  },
};
const env = { ...baseEnv, DB: db, RESEND_API_KEY: 'k', GOOGLE_CLIENT_ID: 'client-id', GOOGLE_CLIENT_SECRET: 'client-secret', GOOGLE_REDIRECT_URI: 'https://pinned.example/callback', REALTIME: { idFromName: (n) => n, get: () => ({ fetch: async () => new Response('{"ok":true}', { status: 200 }) }) } };
const ctx = { waitUntil() {} };

const resetLink = async (origin) => {
  sent.length = 0;
  const res = await worker.fetch(new Request(origin + '/api/auth/request-reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'player@example.com' }) }), env, ctx);
  assert.equal(res.status, 200, 'request-reset answers ok');
  assert.equal(sent.length, 1, 'one email is sent');
  const match = /https:\/\/[^\s"<]+resetToken=[^\s"<]+/.exec(sent[0].body.text);
  assert.ok(match, 'the email carries a reset link');
  return match[0];
};
assert.match(await resetLink('https://tiriscode.com/dhamet'), /^https:\/\/tiriscode\.com\/dhamet\/pages\/reset-password\.html\?resetToken=/);
assert.match(await resetLink('https://legacy.example/dhamet'), /^https:\/\/legacy\.example\/dhamet\/pages\/reset-password\.html\?resetToken=/);
assert.match(await resetLink('https://evil.example/dhamet'), /^https:\/\/tiriscode\.com\/dhamet\/pages\/reset-password\.html\?resetToken=/);

const googleRedirect = async (origin) => {
  const res = await worker.fetch(new Request(origin + '/api/auth/google/start'), env, ctx);
  assert.equal(res.status, 302);
  const location = new URL(res.headers.get('location'));
  assert.equal(location.origin, 'https://accounts.google.com');
  return location.searchParams.get('redirect_uri');
};
assert.equal(await googleRedirect('https://tiriscode.com/dhamet'), CANONICAL + '/api/auth/google/callback');
assert.equal(await googleRedirect('https://legacy.example/dhamet'), LEGACY + '/api/auth/google/callback');
assert.equal(await googleRedirect('https://evil.example/dhamet'), CANONICAL + '/api/auth/google/callback');

const failed = await worker.fetch(new Request('https://legacy.example/dhamet/api/auth/google/callback'), env, ctx);
assert.equal(failed.headers.get('location'), LEGACY + '/index.html?oauth=failed', 'a failed sign-in returns to the origin it started from');
const failedUnknown = await worker.fetch(new Request('https://evil.example/dhamet/api/auth/google/callback'), env, ctx);
assert.equal(failedUnknown.headers.get('location'), CANONICAL + '/index.html?oauth=failed', 'an unlisted host never receives the redirect');

console.log(JSON.stringify({ allowed: [...allowedAppOrigins(baseEnv).byHost.keys()] }));
