// Turns people's names into links to their stories (#/person/<id>) in the text of chapters, events,
// freedom struggle pages, regions, dynasties and other people's stories, in the reader's language.
// Only the first mention on a page becomes a link, and a person the text already links by hand is
// left alone. The names come from content/people/links/<lang>.json, built by tools/build_people.py:
// [person id, name, first year, last year]; a name is only linked on pages about those years, so a
// short name such as "Bose" does not point to the wrong person in another century.
import { getLang } from './i18n.js';
import { fetchJSON } from './util.js';

const SKIP = 'a, button, h1, h2, h3, h4, summary, script, style, aside, nav, .kicker, .when, .name, .hint, .span, .event-chips, .chip, .notice, .label-chip, .level-chip, .en-chip, .status-chip, .sources-inline, .btn-row, .pager, .no-names';
const WORD = /[\p{L}\p{M}\p{N}]/u;
const MARK = /[\p{M}\u200c\u200d]/u;
const UPPER = /^\p{Lu}/u;
const ROMAN = /^[IVX]+\b/;
// Words that may stand before a one-word name without making it part of a longer name.
const TITLES = new Set(('Emperor King Queen Sultan Maharaja Raja Rani Nawab Sant Guru Sri Shri Saint Mahatma Prophet Lord Sage Poet Pandit Acharya '
  + 'The In On At By For From To With And But When While After Before As If Under Against Like Both Neither Only Even Then Yet So Because Since Until Although Though Where That This His Her Their Its Was Is Did Had Of Between').split(' '));
const VIRAMA = /[\u094d\u0bcd\u0c4d\u0ccd\u0d4d]$/;
// Endings a name takes or drops when a case ending follows (Tamil -ர், Malayalam -ൻ, Telugu -డు, Kannada -ನು).
const ENDINGS = { ta: ['ர்', 'ன்'], ml: ['ൻ', 'ർ', 'ൽ', 'ൾ'], te: ['ుడు', 'డు'], kn: ['ನು', 'ರು'], hi: [] };
// Words that only look like a name with an ending ("Babri Masjid").
const NOT = ['ಬಾಬರಿ', 'பாபரி', 'బాబ్రీ', 'బాబరీ', 'ബാബറി', 'ബാബരി', 'ബാബ്റി', 'ബാബ്‌റി'];

const lists = new Map(); // lang -> promise of the lookup table

function stemOf(name, lang) {
  let s = name;
  for (const e of ENDINGS[lang] || []) {
    if (s.endsWith(e) && s.length - e.length >= 4) { s = s.slice(0, -e.length); break; }
  }
  if (s === name && VIRAMA.test(s) && s.length > 4) s = s.slice(0, -1);
  return s;
}

function load(lang) {
  if (!lists.has(lang)) {
    lists.set(lang, fetchJSON(`content/people/links/${lang}.json`).then((d) => {
      const table = new Map(); // first two letters -> names, longest first
      for (const [id, name, lo, hi] of d.names || []) {
        const stem = lang === 'en' ? name : stemOf(name, lang);
        const key = stem.slice(0, 2);
        if (!table.has(key)) table.set(key, []);
        table.get(key).push({ id, name, stem, lo, hi, single: !/[\s-]/.test(name) });
      }
      for (const arr of table.values()) arr.sort((a, b) => b.stem.length - a.stem.length);
      return table;
    }).catch((err) => { lists.delete(lang); throw err; }));
  }
  return lists.get(lang);
}

// The name that starts at position i of text, as { id, len, ok }, or null. ok is false when the words
// are a known name that must not become a link here (wrong century); they are still skipped as a whole.
function nameAt(text, i, table, lang, year) {
  const found = table.get(text.slice(i, i + 2));
  if (!found) return null;
  for (const n of found) {
    if (!text.startsWith(n.stem, i)) continue;
    let end = i + n.stem.length;
    const after = text[end] || '';
    if (lang === 'en' || lang === 'hi') {
      if (after && (WORD.test(after) || MARK.test(after))) continue;
      if (lang === 'en' && after === '-' && WORD.test(text[end + 1] || '')) continue;
      if (lang === 'en' && n.single) {
        // "Mahinda" must not match "Mahinda Rajapaksa", nor "Nehru" match "Motilal Nehru".
        const next = /^\s+(\S+)/.exec(text.slice(end, end + 24));
        if (next && (UPPER.test(next[1]) || ROMAN.test(next[1])) ) continue;
        if (/^\s+(river|lake|road|park|temple|era|edict)/.test(text.slice(end, end + 10))) continue;
        const before = /(\S+)\s+$/.exec(text.slice(Math.max(0, i - 24), i));
        if (before && UPPER.test(before[1]) && !/[.,;:!?)”"'’]$/.test(before[1]) && !TITLES.has(before[1])) continue;
      }
    } else {
      // Dravidian languages add case endings to the name: the link covers the whole word.
      while (end < text.length && (WORD.test(text[end]) || MARK.test(text[end]))) end += 1;
      const word = text.slice(i, end);
      if (word.length - n.stem.length > 9 || NOT.some((w) => word.startsWith(w) || text.startsWith(w, i))) continue;
    }
    return { id: n.id, len: end - i, ok: year === null || (year >= n.lo && year <= n.hi) };
  }
  return null;
}

// Marks names in el's article. year: the time the page is about; self: the person whose page it is.
export async function linkNames(el, { year = null, self = null, root = null } = {}) {
  const lang = getLang();
  let table;
  try { table = await load(lang); } catch (err) { console.warn(err); return; }
  const article = root || el.querySelector('article');
  if (!article || !article.isConnected) return;
  const done = new Set(self ? [self] : []);
  article.querySelectorAll('a[href^="#/person/"]').forEach((a) => {
    // Links in the text itself count as the first mention; lists of people do not.
    if (!a.closest('.item-list, .people-strip, .page-nav')) done.add(a.getAttribute('href').slice(9));
  });
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => {
      const p = n.parentElement;
      if (!p || !n.nodeValue.trim() || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      // English text shown because a translation is missing is left as it is.
      if (lang !== 'en' && p.closest('[lang="en"]')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue;
    const parts = [];
    let from = 0;
    let i = 0;
    while (i < text.length) {
      const startsWord = WORD.test(text[i]) && (i === 0 || !(WORD.test(text[i - 1]) || MARK.test(text[i - 1]) || (lang === 'en' && text[i - 1] === '-')));
      const hit = startsWord ? nameAt(text, i, table, lang, year) : null;
      if (!hit) { i += 1; continue; }
      if (hit.ok && !done.has(hit.id)) {
        done.add(hit.id);
        if (i > from) parts.push(document.createTextNode(text.slice(from, i)));
        const a = document.createElement('a');
        a.className = 'person-link auto';
        a.href = `#/person/${hit.id}`;
        a.textContent = text.slice(i, i + hit.len);
        parts.push(a);
        from = i + hit.len;
      }
      i += hit.len;
    }
    if (parts.length) {
      if (from < text.length) parts.push(document.createTextNode(text.slice(from)));
      node.replaceWith(...parts);
    }
  }
}
