// Goodreads and StoryGraph links (member profiles, nominated and want-to-read books) must point at
// the real sites. This also keeps javascript: URLs out.
export const LINK_HOSTS = {
  storygraph_url: ['app.thestorygraph.com', 'thestorygraph.com'],
  goodreads_url: ['www.goodreads.com', 'goodreads.com'],
};

export const LINK_FIELDS = Object.keys(LINK_HOSTS);

/** { value } (null when empty) or { error }. A link without a scheme gets https://. */
export function checkLink(field, v) {
  const s = typeof v === 'string' ? v.trim().slice(0, 300) : '';
  if (!s) return { value: null };
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (u.protocol === 'https:' && LINK_HOSTS[field].includes(u.hostname)) return { value: u.toString() };
  } catch {}
  return { error: field === 'storygraph_url' ? 'StoryGraph link must be an app.thestorygraph.com URL' : 'Goodreads link must be a goodreads.com URL' };
}

/** The link fields present in body, checked: { values: { field: url | null } } or { error }. */
export function checkLinks(body) {
  const values = {};
  for (const field of LINK_FIELDS) {
    if (!(field in body)) continue;
    const link = checkLink(field, body[field]);
    if (link.error) return { error: link.error };
    values[field] = link.value;
  }
  return { values };
}
