// Search (header button and "/" key): chapters, events, people, places, dynasties and regions
// in the chosen language, from the prebuilt index content/search/<lang>.json
// (built by tools/build_search.py). English titles also match in every language.
import { getLang, t } from './i18n.js';
import { esc } from './util.js';

const $ = (id) => document.getElementById(id);
const indexCache = new Map();
let active = -1;
let results = [];

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function loadIndex(lang) {
  if (!indexCache.has(lang)) {
    indexCache.set(lang, fetch(`content/search/${lang}.json`)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((d) => (d.entries || []).map((e) => ({ ...e, nt: norm(e.t), na: norm(e.a), ns: norm(e.s) })))
      .catch((err) => { indexCache.delete(lang); throw err; }));
  }
  return indexCache.get(lang);
}

// Higher is better: the title starting with the query, then a word in it, then anywhere;
// the English title and the second line count for less.
function score(e, q) {
  const at = (s, base) => {
    if (!s) return 0;
    const i = s.indexOf(q);
    if (i < 0) return 0;
    if (i === 0) return base + 3;
    return /[\s(\-–,:'’]/.test(s[i - 1]) ? base + 2 : base + 1;
  };
  return Math.max(at(e.nt, 9), at(e.na, 6), at(e.ns, 2));
}

const KIND_ORDER = { chapter: 0, event: 1, region: 2, state: 3, person: 4, dynasty: 5, place: 6 };

async function runSearch() {
  const q = norm($('search-input').value.trim());
  const list = $('search-results');
  if (!q) { list.innerHTML = ''; results = []; active = -1; return; }
  let entries;
  try {
    entries = await loadIndex(getLang());
  } catch (err) {
    list.innerHTML = `<li class="search-empty">${esc(t('ui.search.failed'))}</li>`;
    return;
  }
  if (norm($('search-input').value.trim()) !== q) return; // the reader typed more meanwhile
  results = entries.map((e) => ({ e, s: score(e, q) })).filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || KIND_ORDER[a.e.k] - KIND_ORDER[b.e.k] || a.e.t.length - b.e.t.length)
    .slice(0, 40).map((x) => x.e);
  active = results.length ? 0 : -1;
  list.innerHTML = results.length
    ? results.map((e, i) => `<li role="option" id="search-opt-${i}" aria-selected="${i === active}">
        <a href="${esc(e.h)}" tabindex="-1"><span class="search-kind">${esc(t(`ui.search.kinds.${e.k}`))}</span>
        <span class="search-title">${esc(e.t)}</span>${e.s ? `<span class="search-sub">${esc(e.s)}</span>` : ''}</a></li>`).join('')
    : `<li class="search-empty">${esc(t('ui.search.none', { q: $('search-input').value.trim() }))}</li>`;
  $('search-input').setAttribute('aria-activedescendant', active >= 0 ? 'search-opt-0' : '');
}

function move(step) {
  if (!results.length) return;
  active = (active + step + results.length) % results.length;
  $('search-results').querySelectorAll('[role="option"]').forEach((li, i) => {
    li.setAttribute('aria-selected', String(i === active));
    if (i === active) li.scrollIntoView({ block: 'nearest' });
  });
  $('search-input').setAttribute('aria-activedescendant', `search-opt-${active}`);
}

export function openSearch() {
  const dialog = $('search-dialog');
  if (!dialog.open) dialog.showModal();
  $('search-input').select();
  loadIndex(getLang()).catch(() => {});
}

function closeSearch() {
  const dialog = $('search-dialog');
  if (dialog.open) dialog.close();
}

export function initSearch() {
  const dialog = $('search-dialog');
  $('search-btn').addEventListener('click', openSearch);
  $('search-close').addEventListener('click', closeSearch);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeSearch();
    if (e.target.closest('#search-results a')) closeSearch();
  });
  let timer = null;
  $('search-input').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(runSearch, 120); });
  $('search-input').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = results[active];
      if (hit) { closeSearch(); location.hash = hit.h; }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    openSearch();
  });
}

// After a language change the old results are in the old language.
export function resetSearch() {
  $('search-input').value = '';
  $('search-results').innerHTML = '';
  results = [];
  active = -1;
}
