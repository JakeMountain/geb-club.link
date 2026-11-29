import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanProgress, goodreadsUserId, goodreadsFeedUrl, parseUpdates, titleKey, latestFor } from '../src/progress.js';

test('cleanProgress: a page, a page of a count, or a percent', () => {
  assert.deepEqual(cleanProgress({ page: '120', pages: '400' }), { page: 120, pages: 400, percent: null });
  assert.deepEqual(cleanProgress({ page: 12, pages: '' }), { page: 12, pages: null, percent: null });
  assert.deepEqual(cleanProgress({ page: '', pages: '', percent: '35' }), { page: null, pages: null, percent: 35 });
  assert.deepEqual(cleanProgress({ percent: 0 }), { page: null, pages: null, percent: 0 });
  assert.deepEqual(cleanProgress({}), { clear: true });
  assert.deepEqual(cleanProgress({ page: '', pages: '', percent: '' }), { clear: true });
});

test('cleanProgress: rejects bad input', () => {
  for (const body of [{ page: '1.5' }, { page: 'abc' }, { page: 0 }, { page: 50, pages: 40 }, { percent: 101 },
    { percent: -1 }, { page: 10, percent: 5 }, { pages: 300 }]) {
    assert.ok(cleanProgress(body).error, JSON.stringify(body));
  }
});

test('goodreadsUserId: from profile links', () => {
  assert.equal(goodreadsUserId('https://www.goodreads.com/user/show/12345-some-name'), '12345');
  assert.equal(goodreadsUserId('https://goodreads.com/user/show/987'), '987');
  assert.equal(goodreadsUserId('https://www.goodreads.com/review/list/555-x?shelf=read'), '555');
  assert.equal(goodreadsUserId('https://www.goodreads.com/book/show/1.Title'), null);
  assert.equal(goodreadsUserId('https://example.com/user/show/1'), null);
  assert.equal(goodreadsUserId(null), null);
  assert.equal(goodreadsFeedUrl('12345'), 'https://www.goodreads.com/user_status/list/12345');
});

const FEED = `<div class="leftContainer"><h1>Someone &gt; Recent Status Updates</h1>
<div class="elementList">
<div id="user_status_5">
  <a title="Someone" class="leftAlignedImage" href="/user/show/1-someone"><img alt="Someone" src="x.jpg" /></a>
  <div class="left" style="float: left; width: 495px;">
    <span class="uitext greyText inlineblock stacked user_status_header">
      <a href="/user/show/1-someone">Someone</a>
      is 42% done with <a href="https://www.goodreads.com/book/show/18423-x" rel="nofollow noopener">The Left Hand of Darkness (Hainish Cycle, #4)</a>
    </span>
    <div class="readable body"></div>
    <span class="greyText uitext smallText">
      &mdash; <a class="greyText" href="/user_status/show/5">Nov 21, 2026 08:15PM</a>
    </span>
      <a class="right actionLink" href="/user_status/show/5">Add a comment</a>
  </div>
</div>
<br class="clear"/>
<div id="user_status_4">
  <a title="Someone" class="leftAlignedImage" href="/user/show/1-someone"><img alt="Someone" src="x.jpg" /></a>
  <div class="left" style="float: left; width: 495px;">
    <span class="uitext greyText inlineblock stacked user_status_header">
      <a href="/user/show/1-someone">Someone</a>
      is on page 120 of 304 of <a href="/book/show/18423-x">The Left Hand of Darkness</a>
    </span>
    <div class="readable body"></div>
    <span class="greyText uitext smallText">
      &mdash; <a class="greyText" href="/user_status/show/4">Nov 20, 2026 09:00AM</a>
    </span>
      <a class="right actionLink" href="/user_status/show/4">Add a comment</a>
  </div>
</div>
<br class="clear"/>
<div id="user_status_3">
  <a title="Someone" class="leftAlignedImage" href="/user/show/1-someone"><img alt="Someone" src="x.jpg" /></a>
  <div class="left" style="float: left; width: 495px;">
    <span class="uitext greyText inlineblock stacked user_status_header">
      <a href="/user/show/1-someone">Someone</a>
      is on page 88 of <a href="/book/show/2">Gödel, Escher, Bach: An Eternal Golden Braid</a>
    </span>
    <div class="readable body"></div>
    <span class="greyText uitext smallText">
      &mdash; <a class="greyText" href="/user_status/show/3">Nov 19, 2026 12:05AM</a>
    </span>
      <a class="right actionLink" href="/user_status/show/3">Add a comment</a>
  </div>
</div>
<br class="clear"/>
<div id="user_status_2">
  <a title="Someone" class="leftAlignedImage" href="/user/show/1-someone"><img alt="Someone" src="x.jpg" /></a>
  <div class="left" style="float: left; width: 495px;">
    <span class="uitext greyText inlineblock stacked user_status_header">
      <a href="/user/show/1-someone">Someone</a>
      added a status update
    </span>
    <div class="readable body">is on page 999 of 1000 of Dune</div>
    <span class="greyText uitext smallText">
      &mdash; <a class="greyText" href="/user_status/show/2">Nov 18, 2026 09:00AM</a>
    </span>
      <a class="right actionLink" href="/user_status/show/2">Add a comment</a>
  </div>
</div>
<br class="clear"/>
<div id="user_status_1">
  <a title="Someone" class="leftAlignedImage" href="/user/show/1-someone"><img alt="Someone" src="x.jpg" /></a>
  <div class="left" style="float: left; width: 495px;">
    <span class="uitext greyText inlineblock stacked user_status_header">
      <a href="/user/show/1-someone">Someone</a>
      is on page 50 of 600 of <a href="/book/show/2">War &amp; Peace</a>
    </span>
    <div class="readable body">slow going</div>
    <span class="greyText uitext smallText">
      &mdash; <a class="greyText" href="/user_status/show/1">Nov 17, 2026 12:30PM</a>
    </span>
      <a class="right actionLink" href="/user_status/show/1">Add a comment</a>
  </div>
</div>
</div></div>`;

test('parseUpdates: page and percent updates from a status updates page', () => {
  const u = parseUpdates(FEED);
  assert.equal(u.length, 4);
  assert.deepEqual(u[0], { page: null, pages: null, percent: 42, title: 'The Left Hand of Darkness (Hainish Cycle, #4)', updated_at: '2026-11-21 20:15:00' });
  assert.deepEqual(u[1], { page: 120, pages: 304, percent: null, title: 'The Left Hand of Darkness', updated_at: '2026-11-20 09:00:00' });
  assert.equal(u[2].page, 88);
  assert.equal(u[2].pages, null);
  assert.equal(u[2].updated_at, '2026-11-19 00:05:00');
  assert.deepEqual([u[3].page, u[3].pages, u[3].title], [50, 600, 'War & Peace']);
  assert.equal(u[3].updated_at, '2026-11-17 12:30:00');
  assert.deepEqual(parseUpdates('not html'), []);
  assert.deepEqual(parseUpdates(''), []);
});

test('titleKey: ignores series, subtitle, case, punctuation and a leading article', () => {
  assert.equal(titleKey('The Left Hand of Darkness (Hainish Cycle, #4)'), titleKey('left hand of darkness'));
  assert.equal(titleKey('Gödel, Escher, Bach: An Eternal Golden Braid'), titleKey('Godel Escher Bach'));
  assert.equal(titleKey('War & Peace'), titleKey('War and Peace'));
  assert.notEqual(titleKey('Dune Messiah'), titleKey('Dune'));
});

test('latestFor: the newest matching update, or null', () => {
  const u = parseUpdates(FEED);
  assert.deepEqual(latestFor(u, 'The Left Hand of Darkness'), { page: null, pages: null, percent: 42, updated_at: '2026-11-21 20:15:00' });
  assert.deepEqual(latestFor([...u].reverse(), 'The Left Hand of Darkness')?.percent, 42);
  assert.equal(latestFor(u, 'Gödel, Escher, Bach')?.page, 88);
  assert.equal(latestFor(u, 'Dune'), null);
  assert.equal(latestFor(u, ''), null);
  assert.equal(latestFor([], 'Dune'), null);
});
