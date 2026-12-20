// Reading tools, all saved on this device only: text size and dark mode (in the View menu),
// bookmarks and "continue reading", share (the phone's share sheet, copy link, WhatsApp),
// read aloud with the browser's own voices, and print or save as PDF.
import { chapterById, dynastyPage, eventById, personById } from './data.js';
import { chapterField, dynastyPageName, eventTitle, getLang, personName, t } from './i18n.js';
import { esc } from './util.js';

const KEYS = { size: 'itihasa.textSize', dark: 'itihasa.dark', saved: 'itihasa.saved', last: 'itihasa.last' };
const SIZES = [0.9, 1, 1.1, 1.2, 1.35];
const SPEECH_LANG = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', ta: 'ta-IN', te: 'te-IN', ml: 'ml-IN' };

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
}

// ---------- Text size and dark mode ----------
function applyLook() {
  const root = document.documentElement;
  const i = Math.min(Math.max(read(KEYS.size, 1), 0), SIZES.length - 1);
  root.style.setProperty('--text-zoom', SIZES[i]);
  const dark = read(KEYS.dark, null);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark', dark === null ? prefersDark : dark);
  const btn = document.getElementById('dark-toggle');
  if (btn) btn.setAttribute('aria-checked', String(root.classList.contains('dark')));
  const minus = document.getElementById('text-smaller');
  const plus = document.getElementById('text-bigger');
  if (minus) minus.disabled = i === 0;
  if (plus) plus.disabled = i === SIZES.length - 1;
}

// ---------- Bookmarks and continue reading ----------
const keyOf = (kind, id) => `${kind}:${id}`;

export function remember(kind, id) {
  write(KEYS.last, keyOf(kind, id));
}

function titleOf(key) {
  const [kind, id] = key.split(':');
  if (kind === 'chapter') { const ch = chapterById(id); return ch ? chapterField(ch, 'title').text : null; }
  if (kind === 'event') { const e = eventById(id); return e ? eventTitle(e) : null; }
  if (kind === 'person') { const p = personById(id); return p ? personName(p) : null; }
  if (kind === 'dynasty') { const d = dynastyPage(id); return d ? dynastyPageName(d) : null; }
  return null;
}

// "Continue reading" and the saved list, for the top of the chapter list.
export function readerHome() {
  const last = read(KEYS.last, null);
  const saved = read(KEYS.saved, []).filter((k) => titleOf(k));
  const link = (k) => `<a href="#/${k.replace(':', '/')}">${esc(titleOf(k))}</a>`;
  const parts = [];
  if (last && titleOf(last)) parts.push(`<p><strong>${esc(t('ui.reader.continue'))}:</strong> ${link(last)}</p>`);
  if (saved.length) parts.push(`<p><strong>${esc(t('ui.reader.savedList'))}:</strong></p><ul class="item-list">${saved.map((k) => `<li>${link(k)}</li>`).join('')}</ul>`);
  return parts.length ? `<section class="reader-home">${parts.join('')}</section>` : '';
}

// ---------- Buttons on chapter and event pages ----------
let voices = [];
function voiceFor(lang) {
  const want = SPEECH_LANG[lang] || lang;
  return voices.find((v) => v.lang === want) || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(lang));
}

export function pageTools(kind, id) {
  const saved = read(KEYS.saved, []).includes(keyOf(kind, id));
  const speak = typeof window !== 'undefined' && 'speechSynthesis' in window && voiceFor(getLang())
    ? `<button type="button" class="ghost-btn" data-tool="read" aria-pressed="false">${esc(t('ui.reader.read'))}</button>` : '';
  return `<span class="page-tools" data-kind="${kind}" data-id="${esc(id)}">
      <button type="button" class="ghost-btn" data-tool="save" aria-pressed="${saved}">${esc(t(saved ? 'ui.reader.saved' : 'ui.reader.save'))}</button>
      <button type="button" class="ghost-btn" data-tool="share">${esc(t('ui.reader.share'))}</button>
      ${speak}
      <button type="button" class="ghost-btn" data-tool="print">${esc(t('ui.reader.print'))}</button>
    </span>`;
}

function toggleSave(btn, key) {
  const list = read(KEYS.saved, []);
  const i = list.indexOf(key);
  if (i >= 0) list.splice(i, 1); else list.unshift(key);
  write(KEYS.saved, list.slice(0, 50));
  const on = i < 0;
  btn.setAttribute('aria-pressed', String(on));
  btn.textContent = t(on ? 'ui.reader.saved' : 'ui.reader.save');
}

async function share(btn) {
  const url = location.href;
  const title = document.title;
  if (navigator.share) {
    try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const menu = document.getElementById('share-menu');
  menu.querySelector('[data-share="whatsapp"]').href = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
  menu.hidden = false;
  const r = btn.getBoundingClientRect();
  menu.style.left = `${Math.min(r.left, window.innerWidth - 230)}px`;
  menu.style.top = `${r.bottom + 6}px`;
  menu.querySelector('button, a').focus();
}

async function copyLink() {
  const status = document.getElementById('share-status');
  try {
    await navigator.clipboard.writeText(location.href);
    status.textContent = t('ui.reader.copied');
  } catch (e) {
    status.textContent = location.href;
  }
}

let speaking = null;
function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (speaking) { speaking.setAttribute('aria-pressed', 'false'); speaking.textContent = t('ui.reader.read'); }
  speaking = null;
}

function readAloud(btn) {
  if (speaking) { stopSpeaking(); return; }
  const article = btn.closest('.chapter-article');
  if (!article) return;
  const blocks = [...article.querySelectorAll('h1, h2, h3, p, li')]
    .filter((el) => !el.closest('nav, .btn-row, .sources-inline, .notice, .kicker, button'))
    .map((el) => el.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const voice = voiceFor(getLang());
  speaking = btn;
  btn.setAttribute('aria-pressed', 'true');
  btn.textContent = t('ui.reader.stop');
  blocks.forEach((text, i) => {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    if (i === blocks.length - 1) u.onend = () => { if (speaking === btn) stopSpeaking(); };
    window.speechSynthesis.speak(u);
  });
}

export function initReader() {
  applyLook();
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyLook);
  const step = (d) => { write(KEYS.size, Math.min(Math.max(read(KEYS.size, 1) + d, 0), SIZES.length - 1)); applyLook(); };
  document.getElementById('text-smaller').addEventListener('click', () => step(-1));
  document.getElementById('text-bigger').addEventListener('click', () => step(1));
  document.getElementById('dark-toggle').addEventListener('click', () => {
    write(KEYS.dark, !document.documentElement.classList.contains('dark'));
    applyLook();
  });
  if ('speechSynthesis' in window) {
    voices = window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => { voices = window.speechSynthesis.getVoices(); });
  }
  const menu = document.getElementById('share-menu');
  document.getElementById('share-view').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('layout-menu').hidden = true;
    document.getElementById('layout-toggle').setAttribute('aria-expanded', 'false');
    share(document.getElementById('layout-toggle'));
  });
  document.addEventListener('click', (e) => {
    const tool = e.target.closest('[data-tool]');
    if (tool) {
      const box = tool.closest('.page-tools');
      const key = keyOf(box.dataset.kind, box.dataset.id);
      if (tool.dataset.tool === 'save') toggleSave(tool, key);
      else if (tool.dataset.tool === 'share') share(tool);
      else if (tool.dataset.tool === 'read') readAloud(tool);
      else if (tool.dataset.tool === 'print') window.print();
      return;
    }
    if (e.target.closest('[data-share="copy"]')) { copyLink(); return; }
    if (!menu.hidden && !e.target.closest('#share-menu')) { menu.hidden = true; document.getElementById('share-status').textContent = ''; }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.hidden = true; });
  window.addEventListener('hashchange', () => { stopSpeaking(); menu.hidden = true; });
}
