// Languages: English by default, plus Hindi, Kannada, Tamil, Telugu and Malayalam.
// UI strings and chapter briefs come from content/i18n/<lang>.json. Any text not yet
// translated is shown in English with a "Translate" link to Google Translate.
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
// translated is true when no "Translate" link is needed.
export function chapterField(ch, field) {
  if (lang !== 'en') {
    const v = lookup(dict, `chapters.${ch.id}.${field}`);
    if (v) return { text: v, translated: true };
    return { text: ch[field], translated: false };
  }
  return { text: ch[field], translated: true };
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

// A small link that opens English text in Google Translate, in the chosen language.
export function translateLink(text) {
  if (lang === 'en' || !text) return '';
  const q = text.length > 4500 ? text.slice(0, 4500) : text;
  const url = `https://translate.google.com/?sl=en&tl=${lang}&text=${encodeURIComponent(q)}&op=translate`;
  return ` <a class="tr-link" href="${url}" target="_blank" rel="noopener" title="${esc(t('ui.translate.title'))}">${esc(t('ui.translate.link'))} ↗</a>`;
}

// Text in the reader's language if available; otherwise English plus a translate link.
export function textWithLink(text, translated) {
  return esc(text) + (translated ? '' : translateLink(text));
}

export function englishOnly() {
  return lang !== 'en';
}
