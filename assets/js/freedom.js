// The freedom struggle collection (#/freedom): short pages on many events and freedom fighters
// of 1857–1947, from every region, beside the longer event pages of chapters 10 and 11.
// The list comes from content/freedom/index.json (built by tools/build_freedom.py); one entry's
// text from content/freedom/batches/<batch>.json and, when translated,
// content/i18n/<lang>/freedom/<batch>.json. Untranslated text shows the "English" chip.
import { eventById, people, place, regions } from './data.js';
import { eventTitle, getLang, localText, placeLabel, placeToday, regionName, t } from './i18n.js';
import { linkNames } from './names.js';
import { esc, fetchJSON } from './util.js';

let index = null;
let indexLoad = null;
const batches = new Map();

function loadIndex() {
  if (!indexLoad) {
    indexLoad = fetchJSON('content/freedom/index.json')
      .then((d) => { index = d.entries || []; })
      .catch((err) => { console.warn(err); index = []; });
  }
  return indexLoad;
}

function loadBatch(path) {
  if (!batches.has(path)) batches.set(path, fetchJSON(path).catch(() => null));
  return batches.get(path);
}

function head(e) {
  const lang = getLang();
  const tr = lang !== 'en' && e.tr && e.tr[lang];
  if (e.kind === 'event') return { title: (tr && tr.title) || e.title, sub: lang === 'en' ? e.when : (tr && tr.when) || e.when, ok: lang === 'en' || !!tr };
  return { title: (tr && tr.name) || e.name, sub: (tr && tr.role) || e.role, ok: lang === 'en' || !!tr };
}

function source(s) {
  return {
    url: s.startsWith('wp:') ? `https://en.wikipedia.org/wiki/${encodeURIComponent(s.slice(3).replace(/ /g, '_'))}` : s,
    title: s.startsWith('wp:') ? `${s.slice(3).replace(/_/g, ' ')} (Wikipedia)` : s.replace(/^https:\/\/(www\.)?/, '').split('/')[0],
    unverified: true,
  };
}

function srcLink(s) {
  const { url, title } = source(s);
  return `<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a> <span class="hint">(${esc(t('ui.event.unverified'))})</span></li>`;
}

// The address of an entry: fighters have their page in the People tab.
function hrefOf(e) {
  return e.kind === 'fighter' ? `#/person/${personIdOf(e.id)}` : `#/freedom/${e.id}`;
}

function personIdOf(id) {
  const p = people().find((x) => x.fs === id);
  return p ? p.id : id;
}

export function freedomTitle(e) {
  return head(e).title;
}

// A fighter's text, sources and events, for the person's page in the People tab.
export async function freedomEntry(id) {
  await loadIndex();
  const row = index.find((x) => x.id === id);
  if (!row) return null;
  const lang = getLang();
  const [en, trBatch] = await Promise.all([
    loadBatch(`content/freedom/batches/${row.b}.json`),
    lang === 'en' ? null : loadBatch(`content/i18n/${lang}/freedom/${row.b}.json`),
  ]);
  const e = en && (en.entries || []).find((x) => x.id === id);
  if (!e) return null;
  const tr = trBatch && trBatch.entries && trBatch.entries[id];
  const ids = [...(e.events || []), ...index.filter((x) => x.kind === 'event' && (x.people || []).includes(id)).map((x) => x.id)];
  return {
    text: (tr && tr.text) || e.text,
    ok: lang === 'en' || !!tr,
    english: e.text.join(' '),
    sources: (e.src || []).map(source),
    events: [...new Set(ids)].map((x) => index.find((r) => r.id === x)).filter((x) => x && x.kind === 'event'),
  };
}

function regionChips(list) {
  return (list || []).map((r) => `<a class="chip region-chip" href="#/region/${r}">${esc(regionName(r))}</a>`).join(' ');
}

function item(e) {
  const h = head(e);
  const p = e.place ? place(e.place) : null;
  const when = e.kind === 'event' ? (getLang() === 'en' ? e.when : String(e.y)) : e.life;
  return `<li class="ev-item">
      <a class="ev-head" href="${hrefOf(e)}"><span class="ev-when">${esc(when)}</span><span class="ev-title">${h.ok ? esc(h.title) : `<span lang="en">${esc(h.title)}</span>`}</span></a>
      <p class="ev-meta">${e.kind === 'fighter' ? `<span>${h.ok ? esc(h.sub) : `<span lang="en">${esc(h.sub)}</span>`}</span> ` : ''}${p ? `<span>${esc(placeLabel(p))}</span>` : ''} ${regionChips(e.regions)}</p>
    </li>`;
}

function matches(e, f) {
  if (e.kind !== f.kind) return false;
  if (f.decade && Math.floor(e.y / 10) * 10 !== Number(f.decade)) return false;
  if (f.region && !(e.regions || []).includes(f.region)) return false;
  if (f.q) {
    const h = head(e);
    const p = e.place ? place(e.place) : null;
    const hay = `${h.title} ${h.sub} ${e.title || ''} ${e.name || ''} ${e.role || ''} ${p ? placeLabel(p) : ''}`.toLowerCase();
    if (!f.q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function drawList(el, f) {
  const all = index.filter((e) => e.kind === f.kind);
  const shown = index.filter((e) => matches(e, f));
  const key = f.kind === 'event' ? 'events' : 'fighters';
  el.querySelector('.ev-count').textContent = shown.length === all.length
    ? t(`ui.freedom.${key}Count`, { n: all.length })
    : t(`ui.freedom.${key}CountOf`, { n: shown.length, total: all.length });
  el.querySelector('.ev-results').innerHTML = shown.length
    ? `<ol class="ev-list">${shown.map(item).join('')}</ol>`
    : `<p class="notice">${esc(t('ui.events.none'))}</p>`;
  el.querySelectorAll('.fs-tabs a').forEach((a) => a.classList.toggle('active', a.dataset.kind === f.kind));
}

export async function renderFreedomList(el, params) {
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;
  await loadIndex();
  const f = {
    kind: params && params.get('show') === 'fighters' ? 'fighter' : 'event',
    decade: (params && params.get('decade')) || '',
    region: (params && params.get('region')) || '',
    q: '',
  };
  const decades = [];
  for (let d = 1850; d <= 1940; d += 10) decades.push(`<option value="${d}"${String(d) === f.decade ? ' selected' : ''}>${d}s</option>`);
  const regionOptions = regions(false).map((r) => `<option value="${r.id}"${r.id === f.region ? ' selected' : ''}>${esc(regionName(r.id, r.name))}</option>`).join('');
  el.innerHTML = `
    <div class="page events-page freedom-page">
      <nav class="breadcrumb"><a href="#/chapter/ch11">${esc(t('ui.panel.chapter', { n: 11 }))}</a> › <span>${esc(t('ui.freedom.title'))}</span></nav>
      <h1 class="page-title">${esc(t('ui.freedom.title'))}</h1>
      <p class="page-intro">${esc(t('ui.freedom.intro'))}</p>
      <p class="fs-tabs btn-row">
        <a class="ghost-btn" data-kind="event" href="#/freedom">${esc(t('ui.freedom.events'))}</a>
        <a class="ghost-btn" data-kind="fighter" href="#/freedom?show=fighters">${esc(t('ui.freedom.fighters'))}</a>
      </p>
      <form class="ev-filters" role="search" onsubmit="return false">
        <label>${esc(t('ui.freedom.decade'))}
          <select name="decade"><option value="">${esc(t('ui.freedom.allDecades'))}</option>${decades.join('')}</select></label>
        <label>${esc(t('ui.events.region'))}
          <select name="region"><option value="">${esc(t('ui.events.allRegions'))}</option>${regionOptions}</select></label>
        <label class="ev-q">${esc(t('ui.freedom.filter'))}
          <input type="search" name="q" autocomplete="off"></label>
      </form>
      <div class="notice">${esc(t('ui.freedom.note'))}</div>
      <p class="ev-count hint" aria-live="polite"></p>
      <div class="ev-results"></div>
    </div>`;
  const form = el.querySelector('.ev-filters');
  const update = () => {
    f.decade = form.decade.value;
    f.region = form.region.value;
    f.q = form.q.value.trim().toLowerCase();
    drawList(el, f);
  };
  form.addEventListener('change', update);
  form.q.addEventListener('input', update);
  drawList(el, f);
}

function links(ids, label) {
  const rows = (ids || []).map((id) => index.find((x) => x.id === id)).filter(Boolean);
  if (!rows.length) return '';
  return `<h2>${esc(label)}</h2><ul class="fs-links">${rows.map((x) => {
    const h = head(x);
    return `<li><a href="${hrefOf(x)}">${h.ok ? esc(h.title) : `<span lang="en">${esc(h.title)}</span>`}</a> <span class="hint">${esc(x.kind === 'event' ? String(x.y) : x.life)}</span></li>`;
  }).join('')}</ul>`;
}

// Renders one entry; resolves to its title (or null if not found).
export async function renderFreedomEntry(el, id) {
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;
  await loadIndex();
  const row = index.find((x) => x.id === id);
  const lang = getLang();
  const [en, trBatch] = row ? await Promise.all([
    loadBatch(`content/freedom/batches/${row.b}.json`),
    lang === 'en' ? null : loadBatch(`content/i18n/${lang}/freedom/${row.b}.json`),
  ]) : [null, null];
  const e = en && (en.entries || []).find((x) => x.id === id);
  if (row && row.kind === 'fighter') {
    // Every person has one page, in the People tab.
    location.replace(`#/person/${personIdOf(id)}`);
    return head(row).title;
  }
  if (!row || !e) {
    el.innerHTML = `<div class="page"><p class="notice">${esc(t('ui.freedom.notFound'))}</p><p><a class="ghost-btn" href="#/freedom">${esc(t('ui.freedom.title'))}</a></p></div>`;
    return null;
  }
  const tr = trBatch && trBatch.entries && trBatch.entries[id];
  const ok = lang === 'en' || !!tr;
  const h = head(row);
  const p = e.place ? place(e.place) : null;
  const text = (tr && tr.text) || e.text;
  const full = e.full ? eventById(e.full) : null;
  // Other entries that point here count as related too.
  const back = index.filter((x) => (x.people || []).includes(id) || (x.events || []).includes(id)).map((x) => x.id);
  const people = [...new Set([...(e.people || []), ...back.filter((x) => index.find((r) => r.id === x).kind === 'fighter')])];
  const evs = [...new Set([...(e.events || []), ...back.filter((x) => index.find((r) => r.id === x).kind === 'event')])];
  const sorted = index.filter((x) => x.kind === row.kind);
  const i = sorted.findIndex((x) => x.id === id);
  const nav = (x, arrow) => (x ? `<a class="ghost-btn" href="#/freedom/${x.id}">${arrow === '←' ? '← ' : ''}${esc(head(x).title)}${arrow === '→' ? ' →' : ''}</a>` : '<span></span>');
  const where = `Freedom struggle · ${row.kind === 'event' ? row.title : row.name}`;
  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article">
          <nav class="breadcrumb"><a href="#/chapter/ch11">${esc(t('ui.panel.chapter', { n: 11 }))}</a> ›
            <a href="#/freedom${row.kind === 'fighter' ? '?show=fighters' : ''}">${esc(t('ui.freedom.title'))}</a> › <span>${esc(h.title)}</span></nav>
          <p class="kicker">${esc(t(row.kind === 'event' ? 'ui.freedom.eventKicker' : 'ui.freedom.fighterKicker'))} <span class="status-chip">${esc(t('ui.draft'))}</span>${lang !== 'en' && tr ? ` <span class="status-chip">${esc(t('ui.draftTranslation'))}</span>` : ''}</p>
          <h1>${ok ? esc(h.title) : `<span lang="en">${esc(h.title)}</span>`}</h1>
          <p class="event-chips">
            <span class="chip date-chip">${esc(row.kind === 'event' ? h.sub : row.life)}</span>
            ${p ? `<a class="chip place-chip" href="#/map?year=${row.y}&place=${p.id}&zoom=6">${esc(placeLabel(p))}${p.today ? ` · ${esc(placeToday(p))}` : ''}</a>` : ''}
            ${regionChips(row.regions)}
          </p>
          ${row.kind === 'fighter' ? `<p class="one-line">${localText(h.sub, ok)}</p>` : ''}
          ${text.map((para) => `<p>${localText(para, ok)}</p>`).join('')}
          ${full ? `<p><a class="ghost-btn" href="#/event/${full.id}">${esc(t('ui.freedom.fullPage'))}: ${esc(eventTitle(full))} →</a></p>` : ''}
          ${links(evs, t('ui.freedom.relatedEvents'))}
          ${links(people, t('ui.freedom.relatedPeople'))}
          <div class="btn-row">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(where)}">${esc(t('ui.report.button'))}</button>
          </div>
          <nav class="chapter-nav">${nav(sorted[i - 1], '←')}${nav(sorted[i + 1], '→')}</nav>
        </article>
        <aside class="sources-box">
          <h2>${esc(t('ui.chapter.sources'))}</h2>
          <ol>${(e.src || []).map(srcLink).join('')}</ol>
          <p class="hint">${esc(t('ui.freedom.sourcesNote'))}</p>
        </aside>
      </div>
    </div>`;
  linkNames(el, { year: row.y });
  return h.title;
}
