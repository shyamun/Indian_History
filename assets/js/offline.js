// Install as an app and read offline: registers the service worker (sw.js), shows "Install as
// an app" in the layout menu when the browser offers it (Android Chrome, desktop Chrome and
// Edge), a note when the device goes offline, and "Keep every chapter offline", which saves
// every event page, life story, dynasty page and freedom struggle entry (English and the chosen
// language), every map year and the fonts at once.
import { dynastyPages, events, people, territoryFiles } from './data.js';
import { getLang, t } from './i18n.js';

const FONTS = { hi: 'devanagari', kn: 'kannada', ta: 'tamil', te: 'telugu', ml: 'malayalam' };
const CONTENT = 'itihasa-content';
const SAVED_KEY = 'itihasa.offlineSaved';

let installPrompt = null;

function note(text, ms = 6000) {
  let el = document.getElementById('app-note');
  if (!el) {
    el = document.createElement('p');
    el.id = 'app-note';
    el.className = 'app-note';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.hidden = false;
  clearTimeout(note.timer);
  if (ms) note.timer = setTimeout(() => { el.hidden = true; }, ms);
}

function offlineFiles(lang) {
  const files = [`content/search/${lang}.json`];
  for (const e of events()) {
    if (!e.written) continue;
    files.push(`content/events/${e.id}.json`);
    if (lang !== 'en' && (e.translated || []).includes(lang)) files.push(`content/i18n/${lang}/events/${e.id}.json`);
  }
  for (const p of people()) {
    if (!p.story) continue;
    files.push(`content/people/stories/${p.id}.json`);
    if (lang !== 'en' && (p.storyTr || []).includes(lang)) files.push(`content/i18n/${lang}/people/${p.id}.json`);
  }
  for (const d of dynastyPages()) {
    files.push(`content/dynasties/${d.id}.json`);
    if (lang !== 'en' && (d.tr || []).includes(lang)) files.push(`content/i18n/${lang}/dynasties/${d.id}.json`);
  }
  if (lang !== 'en') files.push(`content/people/links/${lang}.json`);
  for (const f of territoryFiles()) files.push(`data/territories/${f}`);
  files.push('data/basemap/states.geojson');
  if (FONTS[lang]) {
    files.push(`assets/fonts/noto-sans-${FONTS[lang]}-400.woff2`, `assets/fonts/noto-sans-${FONTS[lang]}-700.woff2`);
  }
  return files;
}

// The batches of the freedom struggle collection (content/freedom/batches/<b>.json), read from its index.
async function freedomFiles(lang) {
  try {
    const res = await fetch('content/freedom/index.json');
    const index = await res.json();
    const batches = [...new Set((index.entries || []).map((e) => e.b).filter(Boolean))];
    return batches.flatMap((b) => (lang === 'en'
      ? [`content/freedom/batches/${b}.json`]
      : [`content/freedom/batches/${b}.json`, `content/i18n/${lang}/freedom/${b}.json`]));
  } catch (err) {
    return [];
  }
}

async function saveAll(btn) {
  const lang = getLang();
  const files = offlineFiles(lang).concat(await freedomFiles(lang));
  const cache = await caches.open(CONTENT);
  btn.disabled = true;
  let done = 0;
  let failed = 0;
  for (let i = 0; i < files.length; i += 8) {
    await Promise.all(files.slice(i, i + 8).map((f) => cache.add(f).catch(() => { failed += 1; })));
    done = Math.min(files.length, i + 8);
    btn.textContent = `${t('ui.app.savingAll')} ${Math.round((done / files.length) * 100)}%`;
  }
  btn.disabled = false;
  btn.textContent = t('ui.app.saveAll');
  if (!failed) {
    localStorage.setItem(SAVED_KEY, lang);
    note(t('ui.app.savedAll'));
  } else {
    note(`${t('ui.app.savedAll')} (${files.length - failed}/${files.length})`);
  }
}

export function initOffline() {
  const installBtn = document.getElementById('install-app');
  const saveBtn = document.getElementById('save-offline');

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register('sw.js').catch((err) => console.error(err));
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController && !localStorage.getItem('itihasa.offlineReady')) {
        localStorage.setItem('itihasa.offlineReady', '1');
        note(t('ui.app.ready'));
      }
    });
    if (saveBtn && 'caches' in window) {
      saveBtn.hidden = false;
      saveBtn.addEventListener('click', () => saveAll(saveBtn));
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (installBtn) installBtn.hidden = true;
  });
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice.catch(() => null);
      installPrompt = null;
      installBtn.hidden = true;
    });
  }

  window.addEventListener('offline', () => note(t('ui.app.offline'), 0));
  window.addEventListener('online', () => {
    const el = document.getElementById('app-note');
    if (el) el.hidden = true;
  });
  if (navigator.onLine === false) note(t('ui.app.offline'), 0);
}
