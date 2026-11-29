// Reading progress on the current book: entered by hand, or read from a member's public
// Goodreads status updates page (which includes progress synced from Kindle).

const MAX_PAGE = 100000;

// '' / null / undefined = not given; otherwise a whole number, or NaN.
const int = (v) => (v == null || v === '' ? null : Number.isInteger(Number(v)) ? Number(v) : NaN);

/**
 * body: { page, pages } or { percent }. Returns { page, pages, percent } cleaned up,
 * { clear: true } when nothing was entered, or { error }.
 */
export function cleanProgress(body) {
  const page = int(body?.page), pages = int(body?.pages), percent = int(body?.percent);
  if ([page, pages, percent].some(Number.isNaN)) return { error: 'enter whole numbers' };
  if (percent != null) {
    if (page != null || pages != null) return { error: 'enter a page or a percent, not both' };
    if (percent < 0 || percent > 100) return { error: 'percent must be 0 to 100' };
    return { page: null, pages: null, percent };
  }
  if (page == null) return pages == null ? { clear: true } : { error: 'enter the page you are on' };
  if (page < 1 || page > MAX_PAGE) return { error: 'enter the page you are on' };
  if (pages != null && (pages < page || pages > MAX_PAGE)) return { error: 'page count must be at least the page you are on' };
  return { page, pages, percent: null };
}

// Numeric user id from a profile link like https://www.goodreads.com/user/show/12345-name.
export function goodreadsUserId(url) {
  try {
    const u = new URL(url);
    if (!['www.goodreads.com', 'goodreads.com'].includes(u.hostname)) return null;
    return u.pathname.match(/^\/(?:user\/show|review\/list|user_status\/list)\/(\d+)/)?.[1] ?? null;
  } catch { return null; }
}

// The public "Recent Status Updates" page (Goodreads' RSS feeds of these now return 404).
export const goodreadsFeedUrl = (id) => `https://www.goodreads.com/user_status/list/${id}`;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e.toLowerCase()] ?? m);
// Visible text of an HTML fragment.
const text = (html) => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

// "… is on page 120 of 400 of Title", "… is on page 120 of Title", "… is 35% done with Title"
function readLine(line) {
  let m = line.match(/\bis on page (\d+) of (\d+) of (.+)$/i);
  if (m) return { page: +m[1], pages: +m[2], percent: null, title: m[3] };
  m = line.match(/\bis on page (\d+) of (.+)$/i);
  if (m) return { page: +m[1], pages: null, percent: null, title: m[2] };
  m = line.match(/\bis (\d{1,3})% done with (.+)$/i);
  if (m && +m[1] <= 100) return { page: null, pages: null, percent: +m[1], title: m[2] };
  return null;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// "Jun 02, 2026 07:27AM" -> "2026-06-02 07:27:00" (SQLite-style, so it sorts against datetime('now')).
// The page gives no time zone; it is taken as is.
function sqlTime(s) {
  const m = s.match(/^([a-z]{3})\w* (\d{1,2}), (\d{4})(?: (\d{1,2}):(\d{2}) ?([ap]m))?$/i);
  const month = m && MONTHS.indexOf(m[1].toLowerCase());
  if (!m || month < 0) return null;
  const hour = m[4] ? (+m[4] % 12) + (m[6].toLowerCase() === 'pm' ? 12 : 0) : 0;
  const pad = (n) => String(n).padStart(2, '0');
  return `${m[3]}-${pad(month + 1)}-${pad(+m[2])} ${pad(hour)}:${m[5] ?? '00'}:00`;
}

/** Progress updates on a status updates page: [{ page, pages, percent, title, updated_at }]. Other updates are skipped. */
export function parseUpdates(html) {
  const out = [];
  for (const block of String(html).split(/<div id="user_status_\d+"/i).slice(1)) {
    const header = block.match(/class="[^"]*\buser_status_header\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const found = header && readLine(text(header[1]));
    if (!found) continue;
    const time = block.match(/href="\/user_status\/show\/\d+"[^>]*>([^<]*\d{4}[^<]*)<\/a>/i);
    out.push({ ...found, updated_at: time ? sqlTime(text(time[1])) : null });
  }
  return out;
}

// Comparable form of a title: no series "(…, #1)", subtitle, punctuation, case or leading article.
export function titleKey(title) {
  return String(title).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/\([^)]*\)/g, ' ').split(/[:–—]/)[0]
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(the|a|an) /, '');
}

/** The newest update for a book, or null. */
export function latestFor(updates, bookTitle) {
  const key = titleKey(bookTitle);
  if (!key) return null;
  const match = updates.filter((u) => u.updated_at && titleKey(u.title) === key)
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))[0];
  return match ? { page: match.page, pages: match.pages, percent: match.percent, updated_at: match.updated_at } : null;
}
