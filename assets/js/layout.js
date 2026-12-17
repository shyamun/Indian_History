// Desktop and phone layouts, with a switch the reader can override.
// auto: phone layout below 900px wide, desktop above.
// desktop on a phone: the page is laid out 1280px wide and zoomed out, like a browser's "desktop site".
// mobile on a big screen: the phone layout, kept phone-sized in the middle.
import { debounce } from './util.js';

const KEY = 'itihasa.layout';
const NORMAL_VIEWPORT = 'width=device-width, initial-scale=1';
let pref = 'auto';
let current = null;
let onChange = () => {};

function readPref() {
  try { return localStorage.getItem(KEY) || 'auto'; } catch (e) { return 'auto'; }
}

function savePref(value) {
  try { localStorage.setItem(KEY, value); } catch (e) { /* private mode */ }
}

function setViewport(content) {
  const meta = document.getElementById('viewport-meta');
  if (meta && meta.getAttribute('content') !== content) meta.setAttribute('content', content);
}

function apply() {
  const root = document.documentElement;
  const deviceWidth = Math.min(window.screen.width || window.innerWidth, window.innerWidth || 9999);
  let mode;
  root.classList.remove('force-wide', 'force-narrow');
  if (pref === 'desktop') {
    mode = 'desktop';
    if ((window.screen.width || 0) < 1100) {
      setViewport('width=1280');
      root.classList.add('force-wide');
    } else {
      setViewport(NORMAL_VIEWPORT);
    }
  } else if (pref === 'mobile') {
    mode = 'mobile';
    setViewport(NORMAL_VIEWPORT);
    if (window.innerWidth > 640) root.classList.add('force-narrow');
  } else {
    setViewport(NORMAL_VIEWPORT);
    mode = deviceWidth < 900 ? 'mobile' : 'desktop';
  }
  root.classList.toggle('layout-desktop', mode === 'desktop');
  root.classList.toggle('layout-mobile', mode === 'mobile');
  document.querySelectorAll('#layout-menu [data-layout]').forEach((b) => {
    b.setAttribute('aria-checked', String(b.dataset.layout === pref));
  });
  if (mode !== current) {
    current = mode;
    onChange(mode);
  }
}

export function layoutMode() {
  return current;
}

export function initLayout(callback) {
  onChange = callback || onChange;
  pref = readPref();
  apply();
  window.addEventListener('resize', debounce(apply, 150));
  window.addEventListener('orientationchange', () => setTimeout(apply, 200));

  const btn = document.getElementById('layout-toggle');
  const menu = document.getElementById('layout-menu');
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    btn.setAttribute('aria-expanded', String(!menu.hidden));
  });
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('[data-layout]');
    if (!item) return;
    pref = item.dataset.layout;
    savePref(pref);
    close();
    apply();
  });
  document.addEventListener('click', (e) => {
    if (!menu.hidden && !menu.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
