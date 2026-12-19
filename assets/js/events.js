// The "Specific events" tab (#/events): every event in time order, grouped by chapter,
// with filters for era, region and words. Each event opens its full story (#/event/<id>).
// Teasers come from content/events/teasers.json (built by tools/build_event_teasers.py).
import { chapterById, chapters, events, place, regions } from './data.js';
import { chapterField, eventTitle, fmtSpan, fmtYear, getLang, localText, placeLabel, plainText, regionName, t } from './i18n.js';
import { esc, fetchJSON } from './util.js';

let teasers = null;
let teaserLoad = null;

function loadTeasers() {
  if (!teaserLoad) {
    teaserLoad = fetchJSON('content/events/teasers.json')
      .then((d) => { teasers = d.teasers || {}; })
      .catch(() => { teasers = {}; });
  }
  return teaserLoad;
}

function teaserOf(e) {
  const x = teasers && teasers[e.id];
  if (!x) return null;
  const lang = getLang();
  if (x[lang]) return { text: x[lang], translated: true };
  return x.en ? { text: x.en, translated: lang === 'en' } : null;
}

function item(e) {
  const when = getLang() === 'en' ? e.when : fmtYear(e.y);
  const p = e.place ? place(e.place) : null;
  const regionChips = (e.regions || []).map((r) => `<a class="chip region-chip" href="#/region/${r}">${esc(regionName(r))}</a>`).join(' ');
  const teaser = teaserOf(e);
  const mapHref = e.y >= -322 ? `#/map?year=${e.y}${e.place ? `&place=${e.place}` : ''}` : '';
  return `
    <li class="ev-item" data-id="${e.id}">
      <a class="ev-head" href="#/event/${e.id}"><span class="ev-when">${esc(when)}</span><span class="ev-title">${esc(eventTitle(e))}</span></a>
      ${teaser ? `<p class="ev-teaser">${localText(plainText(teaser.text), teaser.translated)}</p>` : ''}
      <p class="ev-meta">${p ? `<span>${esc(placeLabel(p))}</span>` : ''} ${regionChips}
        ${mapHref ? `<a class="hint" href="${mapHref}">${esc(t('ui.chapter.onMap'))}</a>` : ''}
        <a class="ev-read" href="#/event/${e.id}">${esc(t('ui.events.read'))} →</a></p>
    </li>`;
}

function matches(e, f) {
  if (f.era && e.chapter !== f.era) return false;
  if (f.region && !(e.regions || []).includes(f.region)) return false;
  if (f.q) {
    const tz = teaserOf(e);
    const hay = `${eventTitle(e)} ${plainText(e.title)} ${(tz && tz.text) || ''} ${e.place ? placeLabel(place(e.place)) : ''}`.toLowerCase();
    if (!f.q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function drawList(el, f) {
  const all = events().slice().sort((a, b) => a.y - b.y);
  const shown = all.filter((e) => matches(e, f));
  const groups = [];
  for (const ch of chapters()) {
    const list = shown.filter((e) => e.chapter === ch.id);
    if (!list.length) continue;
    groups.push(`
      <section class="ev-group">
        <h2><a href="#/chapter/${ch.id}">${esc(chapterField(ch, 'title').text)}</a> <span class="hint">${esc(fmtSpan(ch))}</span></h2>
        <ol class="ev-list">${list.map(item).join('')}</ol>
      </section>`);
  }
  el.querySelector('.ev-count').textContent = shown.length === all.length
    ? t('ui.events.count', { n: all.length })
    : t('ui.events.countOf', { n: shown.length, total: all.length });
  el.querySelector('.ev-results').innerHTML = groups.join('') || `<p class="notice">${esc(t('ui.events.none'))}</p>`;
}

export function renderEventList(el, params) {
  const f = { era: (params && params.get('era')) || '', region: (params && params.get('region')) || '', q: '' };
  if (f.era && !chapterById(f.era)) f.era = '';
  const eraOptions = chapters().map((ch) => `<option value="${ch.id}"${ch.id === f.era ? ' selected' : ''}>${esc(chapterField(ch, 'title').text)} (${esc(fmtSpan(ch))})</option>`).join('');
  const regionOptions = regions(true).map((r) => `<option value="${r.id}"${r.id === f.region ? ' selected' : ''}>${esc(regionName(r.id, r.name))}</option>`).join('');
  el.innerHTML = `
    <div class="page events-page">
      <h1 class="page-title">${esc(t('ui.events.title'))}</h1>
      <p class="page-intro">${esc(t('ui.events.intro'))}</p>
      <p class="freedom-link"><a class="ghost-btn" href="#/freedom">${esc(t('ui.freedom.more'))} →</a></p>
      <form class="ev-filters" role="search" onsubmit="return false">
        <label>${esc(t('ui.events.era'))}
          <select name="era"><option value="">${esc(t('ui.events.allEras'))}</option>${eraOptions}</select></label>
        <label>${esc(t('ui.events.region'))}
          <select name="region"><option value="">${esc(t('ui.events.allRegions'))}</option>${regionOptions}</select></label>
        <label class="ev-q">${esc(t('ui.events.filter'))}
          <input type="search" name="q" autocomplete="off"></label>
      </form>
      <p class="ev-count hint" aria-live="polite"></p>
      <div class="ev-results"></div>
    </div>`;
  const form = el.querySelector('.ev-filters');
  const update = () => {
    f.era = form.era.value;
    f.region = form.region.value;
    f.q = form.q.value.trim().toLowerCase();
    drawList(el, f);
  };
  form.addEventListener('change', update);
  form.q.addEventListener('input', update);
  drawList(el, f);
  loadTeasers().then(() => { if (el.isConnected && document.body.dataset.view === 'events') drawList(el, f); });
}
