// Languages: English by default, plus Hindi, Kannada, Tamil, Telugu and Malayalam.
// UI strings and chapter briefs come from content/i18n/<lang>.json. Any text not yet
// translated is shown in English with a small grey "English" chip (no external link).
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
  lang = code;
  dict = code === 'en' ? en : cache[code];
  document.documentElement.lang = code;
  try { localStorage.setItem('itihasa.lang', code); } catch (e) { /* private mode */ }
  return code;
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
}

// A chapter field in the current language when a translation exists.
// translated is false when the English text is shown instead.
export function chapterField(ch, field) {
  if (lang !== 'en') {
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
  const end = ch.id === 'ch12' ? ch.to : ch.to + 1;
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

// Escapes text and turns [[event:kalinga-war|the Kalinga war]] into a link to the event page.
export function richText(text) {
  return esc(text).replace(/\[\[event:([a-z0-9-]+)\|([^\]]+)\]\]/g, (m, id, label) => `<a class="event-link" href="#/event/${id}">${label}</a>`);
}

// Removes the [[event:…|…]] markup and keeps the words (for titles and report context).
export function plainText(text) {
  return String(text ?? '').replace(/\[\[event:[a-z0-9-]+\|([^\]]+)\]\]/g, '$1');
}

export function englishOnly() {
  return lang !== 'en';
}
