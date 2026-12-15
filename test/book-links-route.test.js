// PATCH /api/elections/:id/candidates/:cid: the nominator can set a book's Goodreads and StoryGraph
// links (and nothing else); admins can change anything; links are checked against the allowed hosts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/[[path]].js';
import { accountCookie } from '../src/auth.js';

const env = { CLUB_PASSWORD: 'pw', SESSION_SECRET: 'secret' };

// Just enough of D1 for the candidate update and the account lookup.
function fakeDb() {
  const members = [
    { id: 1, name: 'Nominator', is_admin: 0, pw_hash: 'h', pw_salt: 's' },
    { id: 2, name: 'Other', is_admin: 0, pw_hash: 'h', pw_salt: 's' },
    { id: 3, name: 'Admin', is_admin: 1, pw_hash: 'h', pw_salt: 's' },
  ];
  const elections = [{ id: 5, status: 'nominating' }];
  const candidates = [{ id: 9, election_id: 5, title: 'Book', nominator_id: 1, goodreads_url: null, storygraph_url: null }];
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    async first() {
      if (/FROM members WHERE id = \?/.test(sql)) return members.find((m) => m.id === Number(args[0])) ?? null;
      if (/FROM elections WHERE id = \?/.test(sql)) return elections.find((e) => e.id === Number(args[0])) ?? null;
      if (/FROM candidates WHERE id = \? AND election_id = \?/.test(sql)) {
        return candidates.find((c) => c.id === Number(args[0]) && c.election_id === Number(args[1])) ?? null;
      }
      throw new Error(`unexpected first(): ${sql}`);
    },
    async run() {
      const m = /^UPDATE candidates SET (.*) WHERE id = \? AND election_id = \?$/.exec(sql);
      if (!m) throw new Error(`unexpected run(): ${sql}`);
      const cols = m[1].split(', ').map((s) => s.replace(' = ?', ''));
      const [cid, eid] = args.slice(cols.length);
      const c = candidates.find((x) => x.id === Number(cid) && x.election_id === Number(eid));
      if (c) cols.forEach((col, i) => { c[col] = args[i]; });
      return { meta: { changes: c ? 1 : 0 } };
    },
  });
  return { prepare: (sql) => stmt(sql), candidates };
}

const cookieFor = async (id) => (await accountCookie(env, { id, pw_hash: 'h' })).split(';')[0];
const patch = (DB, body, cookie) => onRequest({
  env: { ...env, DB },
  request: new Request('https://geb-club.link/api/elections/5/candidates/9', {
    method: 'PATCH', body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
  }),
});

const links = { goodreads_url: 'https://www.goodreads.com/book/show/18423', storygraph_url: 'app.thestorygraph.com/books/abc' };

test('candidate links: the nominator can set them', async () => {
  const DB = fakeDb();
  const res = await patch(DB, links, await cookieFor(1));
  assert.equal(res.status, 200);
  assert.equal(DB.candidates[0].goodreads_url, 'https://www.goodreads.com/book/show/18423');
  assert.equal(DB.candidates[0].storygraph_url, 'https://app.thestorygraph.com/books/abc');
});

test('candidate links: the nominator cannot change anything else', async () => {
  const DB = fakeDb();
  const res = await patch(DB, { ...links, title: 'Other book' }, await cookieFor(1));
  assert.equal(res.status, 403);
  assert.equal(DB.candidates[0].title, 'Book');
});

test('candidate links: another member cannot set them, signed out is refused', async () => {
  const DB = fakeDb();
  assert.equal((await patch(DB, links, await cookieFor(2))).status, 403);
  assert.equal((await patch(DB, links, null)).status, 403);
  assert.equal(DB.candidates[0].goodreads_url, null);
});

test('candidate links: an admin can set them along with other details', async () => {
  const DB = fakeDb();
  const res = await patch(DB, { ...links, title: 'Fixed title' }, await cookieFor(3));
  assert.equal(res.status, 200);
  assert.equal(DB.candidates[0].title, 'Fixed title');
  assert.equal(DB.candidates[0].goodreads_url, 'https://www.goodreads.com/book/show/18423');
});

test('candidate links: other sites are refused, empty clears', async () => {
  const DB = fakeDb();
  let res = await patch(DB, { goodreads_url: 'https://example.com/book/show/1' }, await cookieFor(1));
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /Goodreads/);
  DB.candidates[0].storygraph_url = 'https://app.thestorygraph.com/books/x';
  res = await patch(DB, { storygraph_url: '' }, await cookieFor(1));
  assert.equal(res.status, 200);
  assert.equal(DB.candidates[0].storygraph_url, null);
});
