import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLink, checkLinks } from '../src/links.js';

test('checkLink: book and profile pages on the allowed hosts', () => {
  assert.deepEqual(checkLink('goodreads_url', 'https://www.goodreads.com/book/show/18423.The_Left_Hand_of_Darkness'),
    { value: 'https://www.goodreads.com/book/show/18423.The_Left_Hand_of_Darkness' });
  assert.deepEqual(checkLink('storygraph_url', ' app.thestorygraph.com/books/abc-123 '), { value: 'https://app.thestorygraph.com/books/abc-123' });
  assert.deepEqual(checkLink('goodreads_url', 'goodreads.com/book/show/1'), { value: 'https://goodreads.com/book/show/1' });
});

test('checkLink: empty clears the link', () => {
  assert.deepEqual(checkLink('goodreads_url', ''), { value: null });
  assert.deepEqual(checkLink('storygraph_url', null), { value: null });
});

test('checkLink: other hosts and schemes are refused', () => {
  assert.match(checkLink('goodreads_url', 'https://example.com/book/show/1').error, /Goodreads/);
  assert.match(checkLink('goodreads_url', 'https://app.thestorygraph.com/books/1').error, /Goodreads/);
  assert.match(checkLink('storygraph_url', 'https://www.goodreads.com/book/show/1').error, /StoryGraph/);
  assert.match(checkLink('storygraph_url', 'javascript:alert(1)').error, /StoryGraph/);
  assert.match(checkLink('goodreads_url', 'https://goodreads.com.evil.example/x').error, /Goodreads/);
  assert.match(checkLink('goodreads_url', 'http://www.goodreads.com/book/show/1').error, /Goodreads/);
});

test('checkLinks: only the fields given', () => {
  assert.deepEqual(checkLinks({ title: 'x' }), { values: {} });
  assert.deepEqual(checkLinks({ goodreads_url: 'goodreads.com/book/show/2', storygraph_url: '' }),
    { values: { goodreads_url: 'https://goodreads.com/book/show/2', storygraph_url: null } });
  assert.match(checkLinks({ storygraph_url: 'https://example.com' }).error, /StoryGraph/);
});
