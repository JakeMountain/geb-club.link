// Password reset links: only admins make them; a link sets a new password once, before it expires.
import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/[[path]].js';
import { accountCookie, verifyPassword, resetTokenHash, isResetToken, newResetToken } from '../src/auth.js';

const env = { CLUB_PASSWORD: 'pw', SESSION_SECRET: 'secret' };

// Just enough of D1 for the reset routes and the account lookup. Times are ms; "now" is Date.now().
function fakeDb() {
  const members = [
    { id: 1, name: 'Member', is_admin: 0, pw_hash: 'h', pw_salt: 's' },
    { id: 2, name: 'Admin', is_admin: 1, pw_hash: 'h', pw_salt: 's' },
    { id: 3, name: 'Passwordless admin', is_admin: 1, pw_hash: null, pw_salt: null },
  ];
  const resets = [];
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    async first() {
      if (/^SELECT .* FROM members WHERE id = \?/.test(sql)) return members.find((m) => m.id === Number(args[0])) ?? null;
      if (/^INSERT INTO password_resets/.test(sql)) {
        const [token_hash, member_id, created_by] = args;
        resets.push({ token_hash, member_id, created_by, expires: Date.now() + 24 * 3600e3 });
        return { expires_at: '2026-12-16 12:00:00' };
      }
      if (/^DELETE FROM password_resets WHERE token_hash = \?/.test(sql)) {
        const i = resets.findIndex((r) => r.token_hash === args[0] && r.expires > Date.now());
        return i < 0 ? null : { member_id: resets.splice(i, 1)[0].member_id };
      }
      if (/^UPDATE members SET pw_hash/.test(sql)) {
        const m = members.find((x) => x.id === Number(args[2]));
        if (m) Object.assign(m, { pw_hash: args[0], pw_salt: args[1] });
        return m ?? null;
      }
      throw new Error(`unexpected first(): ${sql}`);
    },
    async run() {
      if (/^DELETE FROM password_resets WHERE member_id = \?/.test(sql)) {
        for (let i = resets.length - 1; i >= 0; i--) if (resets[i].member_id === Number(args[0])) resets.splice(i, 1);
      } else throw new Error(`unexpected run(): ${sql}`);
    },
  });
  return { members, resets, prepare: (sql) => stmt(sql) };
}

const cookieFor = async (m) => (await accountCookie(env, m)).split(';')[0];
const post = (DB, path, body, cookie) => onRequest({
  env: { ...env, DB },
  request: new Request(`https://geb-club.link${path}`, {
    method: 'POST', body: JSON.stringify(body ?? {}),
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
  }),
});
const tokenOf = (url) => new URL(url).searchParams.get('token');

test('reset tokens are 64 hex characters and only their hash is stored', async () => {
  const t = newResetToken();
  assert.ok(isResetToken(t));
  assert.notEqual(t, newResetToken());
  assert.ok(!isResetToken('abc') && !isResetToken(null) && !isResetToken(t.toUpperCase()));
  const DB = fakeDb();
  const r = await (await post(DB, '/api/members/1/reset-link', {}, await cookieFor(DB.members[1]))).json();
  assert.equal(DB.resets.length, 1);
  assert.notEqual(DB.resets[0].token_hash, tokenOf(r.url));
  assert.equal(DB.resets[0].token_hash, await resetTokenHash(tokenOf(r.url)));
});

test('reset link: only an admin with a password can make one', async () => {
  const DB = fakeDb();
  assert.equal((await post(DB, '/api/members/1/reset-link', {}, null)).status, 403);
  assert.equal((await post(DB, '/api/members/1/reset-link', {}, await cookieFor(DB.members[0]))).status, 403);
  assert.equal((await post(DB, '/api/members/1/reset-link', {}, await cookieFor(DB.members[2]))).status, 403);
  assert.equal((await post(DB, '/api/members/99/reset-link', {}, await cookieFor(DB.members[1]))).status, 404);
  const res = await post(DB, '/api/members/1/reset-link', {}, await cookieFor(DB.members[1]));
  assert.equal(res.status, 201);
  const { url } = await res.json();
  assert.match(url, /^https:\/\/geb-club\.link\/members\/reset\?token=[0-9a-f]{64}$/);
  assert.deepEqual(DB.resets.map((r) => [r.member_id, r.created_by]), [[1, 2]]);
});

test('reset link: sets the password, signs in, and works only once', async () => {
  const DB = fakeDb();
  const { url } = await (await post(DB, '/api/members/1/reset-link', {}, await cookieFor(DB.members[1]))).json();
  const token = tokenOf(url);
  assert.equal((await post(DB, '/api/accounts/reset', { token, password: '' })).status, 400);
  const res = await post(DB, '/api/accounts/reset', { token, password: 'new one' });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).me.id, 1);
  assert.match(res.headers.get('Set-Cookie'), /^geb_account=1\./);
  assert.ok(await verifyPassword('new one', DB.members[0]));
  assert.ok(!(await verifyPassword('h', DB.members[0])));
  const again = await post(DB, '/api/accounts/reset', { token, password: 'other' });
  assert.equal(again.status, 403);
  assert.ok(await verifyPassword('new one', DB.members[0]));
});

test('reset link: a newer link replaces the older one; expired and made-up tokens fail', async () => {
  const DB = fakeDb();
  const admin = await cookieFor(DB.members[1]);
  const first = tokenOf((await (await post(DB, '/api/members/1/reset-link', {}, admin)).json()).url);
  const second = tokenOf((await (await post(DB, '/api/members/1/reset-link', {}, admin)).json()).url);
  assert.equal((await post(DB, '/api/accounts/reset', { token: first, password: 'x' })).status, 403);
  assert.equal((await post(DB, '/api/accounts/reset', { token: 'f'.repeat(64), password: 'x' })).status, 403);
  assert.equal((await post(DB, '/api/accounts/reset', { token: { $ne: null }, password: 'x' })).status, 403);
  DB.resets[0].expires = Date.now() - 1;
  assert.equal((await post(DB, '/api/accounts/reset', { token: second, password: 'x' })).status, 403);
  assert.equal(DB.members[0].pw_hash, 'h');
});
