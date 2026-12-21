// The sources box on chapter, event, person, dynasty, freedom and region pages, as a drawer on
// the right edge of the screen (desktop layout). A tab with the word "Sources" stays visible
// on the edge; clicking it slides the box in, clicking it again slides it back. Whether the
// drawer is open is remembered between pages. In the phone layout and in print the box stays
// where it was (at the end of the page), and the tab is hidden.
import { t } from './i18n.js';

const KEY = 'itihasa-sources-open';
let open = false;

function stored() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

function apply() {
  document.documentElement.classList.toggle('sources-open', open);
  document.querySelectorAll('.sources-tab').forEach((b) => b.setAttribute('aria-expanded', String(open)));
  const main = document.getElementById('main');
  if (main) document.documentElement.style.setProperty('--drawer-top', `${Math.max(0, Math.round(main.getBoundingClientRect().top)) + 12}px`);
}

function toggle(value) {
  open = value === undefined ? !open : value;
  try { localStorage.setItem(KEY, open ? '1' : '0'); } catch { /* private mode */ }
  apply();
}

// Wrap the box's contents (so the list can scroll while the tab sticks out) and add the tab.
function prepare(box) {
  box.dataset.drawer = '1';
  const inner = document.createElement('div');
  inner.className = 'sources-scroll';
  while (box.firstChild) inner.appendChild(box.firstChild);
  box.appendChild(inner);
  const n = inner.querySelector('ol') ? inner.querySelector('ol').children.length : 0;
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'sources-tab';
  tab.setAttribute('aria-expanded', String(open));
  tab.innerHTML = `<span>${t('ui.chapter.sources')}${n ? ` (${n})` : ''}</span>`;
  box.insertBefore(tab, inner);
}

export function initSourcesDrawer() {
  open = stored();
  const main = document.getElementById('main');
  const scan = () => main.querySelectorAll('aside.sources-box:not([data-drawer])').forEach(prepare);
  new MutationObserver(scan).observe(main, { childList: true, subtree: true });
  scan();
  document.addEventListener('click', (e) => {
    if (e.target.closest('.sources-tab')) toggle();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open && !document.querySelector('dialog[open]')) toggle(false);
  });
  window.addEventListener('resize', apply);
  apply();
}
