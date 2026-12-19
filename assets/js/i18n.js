// Languages: English by default, plus Hindi, Kannada, Tamil, Telugu and Malayalam.
// UI strings and chapter briefs come from content/i18n/<lang>.json. Any text not yet
// translated is shown in English with a small grey "English" chip (no external link).
import { CONFIG } from './config.js';
import { esc, fetchJSON } from './util.js';

export const LANGS = {
  en: 'English',
  hi: 'हिन्दी',
  kn: 'ಕನ್ನಡ',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  ml: 'മലയാളം'
};

const cache = {};
const chapterCache = {}; // lang -> { chNN: full chapter translation from content/i18n/<lang>/chapters/ }
let lang = 'en';
let dict = {};
let en = {};

function lookup(obj, key) {
  return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
}

export async function loadLanguage(code) {
  if (!LANGS[code]) code = 'en';
  if (!cache.en) cache.en = await fetchJSON('content/i18n/en.json');
  en = cache.en;
  if (code !== 'en' && !cache[code]) {
    try {
      cache[code] = await fetchJSON(`content/i18n/${code}.json`);
    } catch (err) {
      console.warn(err);
      code = 'en';
    }
  }
  if (code !== 'en' && !chapterCache[code]) chapterCache[code] = await loadChapterTranslations(code);
  lang = code;
  dict = code === 'en' ? en : cache[code];
  document.documentElement.lang = code;
  try { localStorage.setItem('itihasa.lang', code); } catch (e) { /* private mode */ }
  return code;
}

// Full chapter translations listed in content/chapters/index.json ("translated": { lang: [ids] }).
async function loadChapterTranslations(code) {
  const out = {};
  try {
    const index = await fetchJSON('content/chapters/index.json');
    const ids = (index.translated && index.translated[code]) || [];
    await Promise.all(ids.map((id) => fetchJSON(`content/i18n/${code}/chapters/${id}.json`)
      .then((c) => { out[id] = c; })
      .catch((err) => console.warn(err))));
  } catch (err) {
    console.warn(err);
  }
  return out;
}

// The full translation of a chapter in the current language, or an empty object.
export function chapterTr(ch) {
  return (lang !== 'en' && chapterCache[lang] && chapterCache[lang][ch.id]) || {};
}

// The translated text if there is one, else the English text (marked untranslated outside English).
export function trText(enText, trValue) {
  if (lang === 'en') return { text: enText, translated: true };
  if (trValue) return { text: trValue, translated: true };
  return { text: enText, translated: false };
}

// Shorthand: localText of the translated text or the English one.
export function trHtml(enText, trValue) {
  const x = trText(enText, trValue);
  return localText(x.text, x.translated);
}

// An event's title for lists and markers: the translated one when content/events/index.json has it.
export function eventTitle(e) {
  const x = e && e.tr && e.tr[lang];
  return x && x.title ? x.title : plainText(e && e.title);
}

export function getLang() {
  return lang;
}

export function t(key, vars) {
  let s = lookup(dict, key);
  if (s === undefined || s === '') s = lookup(en, key);
  if (s === undefined) return key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
  return s;
}

export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
}

// A chapter field in the current language when a translation exists.
// translated is false when the English text is shown instead.
export function chapterField(ch, field) {
  if (lang !== 'en') {
    const full = chapterTr(ch)[field];
    if (full) return { text: full, translated: true };
    const v = lookup(dict, `chapters.${ch.id}.${field}`);
    if (v) return { text: v, translated: true };
    return { text: ch[field], translated: false };
  }
  return { text: ch[field], translated: true };
}

// A { en, hi, kn, … } object (or a plain English string) in the current language, or English.
export function pick(obj) {
  if (!obj) return { text: '', translated: true };
  if (typeof obj === 'string') return { text: obj, translated: lang === 'en' };
  if (obj[lang]) return { text: obj[lang], translated: true };
  return { text: obj.en || '', translated: lang === 'en' };
}

// A place's name in the current language (data/places.json "names"), or its English name.
export function placeLabel(p) {
  if (!p) return '';
  return (lang !== 'en' && p.names && p.names[lang]) || p.n;
}

// Where a place is today, in the current language ("todayTr"), or in English.
export function placeToday(p) {
  if (!p || !p.today) return '';
  return (lang !== 'en' && p.todayTr && p.todayTr[lang]) || p.today;
}

// A dynasty's name in the current language (data/dynasties.json "names"), or its English name.
export function dynastyName(d) {
  return (lang !== 'en' && d.names && d.names[lang]) || d.n;
}

// A person's name and dates (or role) in the current language (content/people/index.json), or English.
export function personName(p) {
  return (lang !== 'en' && p.names && p.names[lang]) || p.name;
}

export function personWhen(p) {
  return (lang !== 'en' && p.whenTr && p.whenTr[lang]) || p.when || '';
}

// One line on who the person was (from the story, the freedom collection or an event page).
export function personRole(p) {
  if (lang !== 'en' && p.roleTr && p.roleTr[lang]) return { text: p.roleTr[lang], translated: true };
  return { text: p.role || '', translated: lang === 'en' || !p.role };
}

// A page of the Dynasties & groups tab: its name, its one line and its years.
export function dynastyPageName(d) {
  return (lang !== 'en' && d.names && d.names[lang]) || d.name;
}

export function dynastyTagline(d) {
  if (lang !== 'en' && d.taglineTr && d.taglineTr[lang]) return { text: d.taglineTr[lang], translated: true };
  return { text: d.tagline, translated: lang === 'en' };
}

export function dynastySpan(d) {
  const s = `${fmtYear(d.from)} – ${fmtYear(d.to)}`;
  return d.approx ? t('era.approx', { s }) : s;
}

export function regionName(id, fallback) {
  return lookup(dict, `regions.${id}`) || lookup(en, `regions.${id}`) || fallback || id;
}

export function fmtYear(y) {
  const n = Math.abs(y);
  return y < 0 ? t('era.bce', { y: n }) : t('era.ce', { y: n });
}

export function fmtSpan(ch) {
  if (ch.id === 'ch00') return t('era.prologue', { y: fmtYear(-322) });
  if (lang === 'en' && ch.span) return ch.span;
  const end = ch.to >= CONFIG.maxYear ? ch.to : ch.to + 1;
  const s = `${fmtYear(ch.from)} – ${fmtYear(end === 0 ? 1 : end)}`;
  return ch.approx ? t('era.approx', { s }) : s;
}

// A small grey chip that marks English text shown because no translation exists yet.
export function englishChip() {
  if (lang === 'en') return '';
  return ` <span class="en-chip" title="${esc(t('ui.english.title'))}">${esc(t('ui.english.chip'))}</span>`;
}

// Text in the reader's language if available; otherwise the English text and an "English" chip.
export function localText(text, translated) {
  if (translated || lang === 'en') return richText(text);
  return `<span lang="en">${richText(text)}</span>${englishChip()}`;
}

// Escapes text and turns link markup into links:
//   [[event:kalinga-war|the Kalinga war]]          the event page
//   [[event:kalinga-war#step-2|Ashoka's remorse]]  a part of it: #step-N (Nth story heading), #background, #aftermath, #people, #how
//   [[person:mahatma-gandhi|Gandhi]]               a person page
//   [[dynasty:mauryas|the Mauryas]]                a page of the Dynasties & groups tab
//   [[fs:bardoli-satyagraha|Bardoli]]               a page of the freedom struggle collection (#/freedom/<id>)
export function richText(text) {
  return esc(text)
    .replace(/\[\[event:([a-z0-9-]+)(?:#([a-z0-9-]+))?\|([^\]]+)\]\]/g, (m, id, part, label) =>
      `<a class="event-link${part ? ' part-link' : ''}" href="#/event/${id}${part ? `/${part}` : ''}">${label}</a>`)
    .replace(/\[\[person:([a-z0-9-]+)\|([^\]]+)\]\]/g, (m, id, label) => `<a class="person-link" href="#/person/${id}">${label}</a>`)
    .replace(/\[\[dynasty:([a-z0-9-]+)\|([^\]]+)\]\]/g, (m, id, label) => `<a class="person-link" href="#/dynasty/${id}">${label}</a>`)
    .replace(/\[\[fs:([a-z0-9-]+)\|([^\]]+)\]\]/g, (m, id, label) => `<a class="event-link" href="#/freedom/${id}">${label}</a>`);
}

// Removes the [[event:…|…]] and [[person:…|…]] markup and keeps the words (for titles and report context).
export function plainText(text) {
  return String(text ?? '').replace(/\[\[(?:event|person|dynasty|fs):[a-z0-9-]+(?:#[a-z0-9-]+)?\|([^\]]+)\]\]/g, '$1');
}

export function englishOnly() {
  return lang !== 'en';
}
