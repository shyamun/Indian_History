// Small helpers shared by the modules.

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return res.json();
}

export function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

// There is no year 0 in the BCE/CE calendar: show it as 1 CE.
export function normYear(y) {
  y = Math.round(Number(y));
  return y === 0 ? 1 : y;
}

const INDIC_DIGITS = [
  [0x0966, 0x096f], // Devanagari
  [0x0ce6, 0x0cef], // Kannada
  [0x0be6, 0x0bef], // Tamil
  [0x0c66, 0x0c6f], // Telugu
  [0x0d66, 0x0d6f]  // Malayalam
];

function asciiDigits(text) {
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0);
    const range = INDIC_DIGITS.find(([a, b]) => code >= a && code <= b);
    out += range ? String(code - range[0]) : ch;
  }
  return out;
}

// Reads "1025", "250 BCE", "-250", "250 bc", "ई.पू. 250", "ಕ್ರಿ.ಪೂ. 250", and so on.
export function parseYear(text) {
  const s = asciiDigits(String(text || '')).trim().toLowerCase();
  const m = s.match(/\d{1,4}/);
  if (!m) return null;
  let y = parseInt(m[0], 10);
  const bce = /(^-|\bbce\b|\bbc\b|b\.c|ई\.?\s?पू|ईसा\s?पूर्व|ಕ್ರಿ\.?\s?ಪೂ|கி\.?\s?மு|క్రీ\.?\s?పూ|ക്രി\.?\s?മു|ബി\.?\s?സി)/i.test(s);
  if (bce) y = -y;
  return normYear(y);
}

export function wikiUrl(name) {
  if (!name) return '';
  return 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(name).replace(/ /g, '_')).replace(/%2F/g, '/');
}

// Stable colour index for a name, used by the map and the timeline.
export function colorIndex(name, size = 12) {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h % size;
}

export const PALETTE = [
  '#c0614a', '#d39a3a', '#6f8f3e', '#3f8a86', '#5b78b0', '#8a5fa8',
  '#b4587e', '#8c6b4a', '#4f9a63', '#c77d2e', '#2f6f8f', '#9a8c3a'
];
