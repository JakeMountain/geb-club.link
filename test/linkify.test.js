import test from 'node:test';
import assert from 'node:assert/strict';
import { linkParts } from '../public/members/app.js';

test('plain text has no links', () => {
  assert.deepEqual(linkParts('Just a pitch.'), ['Just a pitch.']);
  assert.deepEqual(linkParts(''), []);
  assert.deepEqual(linkParts(null), []);
});

test('finds http and https URLs', () => {
  assert.deepEqual(linkParts('See https://example.com/a?b=1 and http://x.org.'), [
    'See ', { href: 'https://example.com/a?b=1', text: 'https://example.com/a?b=1' },
    ' and ', { href: 'http://x.org/', text: 'http://x.org' }, '.',
  ]);
});

test('keeps line breaks around links', () => {
  assert.deepEqual(linkParts('Review:\nhttps://example.com\nGood'), [
    'Review:\n', { href: 'https://example.com/', text: 'https://example.com' }, '\nGood',
  ]);
});

test('leaves trailing punctuation and unmatched brackets out', () => {
  assert.deepEqual(linkParts('(review: https://example.com/x),'), [
    '(review: ', { href: 'https://example.com/x', text: 'https://example.com/x' }, '),',
  ]);
  assert.equal(linkParts('https://en.wikipedia.org/wiki/Foo_(bar)')[0].text, 'https://en.wikipedia.org/wiki/Foo_(bar)');
});

test('only http and https', () => {
  const s = 'javascript:alert(1) data:text/html,x ftp://x.org';
  assert.deepEqual(linkParts(s), [s]);
});

test('stops at markup characters', () => {
  assert.deepEqual(linkParts('https://a.com/"><b>x'), [
    { href: 'https://a.com/', text: 'https://a.com/' }, '"><b>x',
  ]);
});
