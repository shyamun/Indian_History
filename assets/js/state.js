// "My state through time": #/state lists today's states and union territories;
// #/state/<id> shows which kingdoms and empires on this map covered the state's places,
// century by century (worked out by tools/build_states.py from the map shapes).
// #/state/<id>?place=<place id> narrows it to one place.
import { CONFIG } from './config.js';
import { chapterForYear, connection, dynastiesIn, events, place, polityName, regions } from './data.js';
import { chapterField, dynastyName, eventTitle, fmtYear, getLang, placeLabel, regionName, t } from './i18n.js';
import { esc, fetchJSON } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';
let cache = null;

function loadStates() {
  if (!cache) {
    cache = Promise.all([fetchJSON('data/states.json'), fetchJSON('data/state_rulers.json')])
      .then(([s, r]) => ({ states: s.states, rulers: r.points }))
      .catch((err) => { cache = null; throw err; });
  }
  return cache;
}

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

export function stateName(s) {
  return (s.names && s.names[getLang()]) || s.n;
}

// Every point of a state: its places (ids in places.json) and its extra city points.
function statePoints(s) {
  return [
    ...s.places.filter((id) => place(id)).map((id) => ({ key: id, id, label: placeLabel(place(id)) })),
    ...(s.points || []).map((p, i) => ({ key: `${s.id}:${i}`, id: null, label: p.n, lon: p.lon, lat: p.lat }))
  ];
}

// One row per polity name, with its year spans joined across the chosen points.
function joinRulers(points, rulers) {
  const byName = new Map();
  for (const p of points) {
    for (const [n, f, to, k] of rulers[p.key] || []) {
      if (!byName.has(n)) byName.set(n, { n, k, spans: [], at: new Set() });
      const e = byName.get(n);
      e.spans.push([f, to]);
      e.at.add(p);
    }
  }
  for (const e of byName.values()) {
    e.spans.sort((a, b) => a[0] - b[0]);
    const joined = [];
    for (const s of e.spans) {
      const last = joined[joined.length - 1];
      if (last && s[0] <= last[1] + 1) last[1] = Math.max(last[1], s[1]);
      else joined.push([...s]);
    }
    e.spans = joined;
  }
  return [...byName.values()];
}

export async function renderStateList(el) {
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;
  let data;
  try { data = await loadStates(); } catch (err) {
    el.innerHTML = `<div class="page"><p class="notice">${esc(t('ui.search.failed'))}</p></div>`;
    return;
  }
  const lang = getLang();
  const sorted = (ut) => data.states.filter((s) => !!s.ut === ut)
    .sort((a, b) => stateName(a).localeCompare(stateName(b), lang));
  const grid = (list) => `<div class="state-grid">${list.map((s) => `<a href="#/state/${s.id}">${esc(stateName(s))}</a>`).join('')}</div>`;
  el.innerHTML = `
    <div class="page">
      <h1 class="page-title">${esc(t('ui.state.title'))}</h1>
      <p class="page-intro">${esc(t('ui.state.intro'))}</p>
      <h2>${esc(t('ui.state.statesHeading'))}</h2>
      ${grid(sorted(false))}
      <h2>${esc(t('ui.state.utHeading'))}</h2>
      ${grid(sorted(true))}
      <p class="hint">${esc(t('ui.state.note'))}</p>
    </div>`;
}

export async function renderState(el, id, onlyPlace) {
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;
  let data;
  try { data = await loadStates(); } catch (err) {
    el.innerHTML = `<div class="page"><p class="notice">${esc(t('ui.search.failed'))}</p></div>`;
    return null;
  }
  const s = data.states.find((x) => x.id === id);
  if (!s) {
    el.innerHTML = `<div class="page"><h1 class="page-title">${esc(t('ui.state.notFound'))}</h1><p><a href="#/state">${esc(t('ui.state.back'))}</a></p></div>`;
    return null;
  }
  const name = stateName(s);
  const all = statePoints(s);
  const chosen = onlyPlace ? all.filter((p) => p.key === onlyPlace) : all;
  const points = chosen.length ? chosen : all;
  const rulers = joinRulers(points, data.rulers);
  const region = s.r ? regions(true).find((r) => r.id === s.r) : null;
  const firstPlace = points.find((p) => p.id);
  const lang = getLang();
  const at = (part) => `${t('ui.state.kicker')} · ${s.n} · ${part}`;

  // Rows: each century the map covers, then 1947 onwards.
  const rows = [];
  for (let c = -400; c < 1947; c += 100) rows.push([Math.max(c, CONFIG.minYear), Math.min(c + 99, 1946)]);
  rows.push([1947, CONFIG.maxYear]);
  const rowsHtml = rows.map(([from, to]) => {
    const here = rulers.filter((r) => r.spans.some(([f, tt]) => f <= to && tt >= from))
      .sort((a, b) => a.spans.find(([f, tt]) => f <= to && tt >= from)[0] - b.spans.find(([f, tt]) => f <= to && tt >= from)[0]);
    const label = from === 1947 ? t('ui.state.since1947') : `${fmtYear(from)} – ${fmtYear(to)}`;
    const ch = chapterForYear(Math.round((from + to) / 2));
    const chips = here.map((r) => {
      const span = r.spans.find(([f, tt]) => f <= to && tt >= from);
      const year = Math.max(span[0], from);
      const href = `#/map?year=${year}${firstPlace ? `&place=${firstPlace.id}&zoom=6` : ''}`;
      const conn = r.k === 'b' ? ` · ${t('ui.state.connected')}` : '';
      const title = r.k === 'b' && connection(r.n) ? ` title="${esc(connection(r.n).link && (connection(r.n).link[lang] || connection(r.n).link.en) || '')}"` : '';
      return `<a class="power${r.k === 'b' ? ' tier-b' : ''}" href="${href}"${title}>${esc(polityName(r.n, lang))}<small>${esc(fmtYear(span[0]))} – ${esc(fmtYear(span[1]))}${esc(conn)}</small></a>`;
    }).join('');
    // The hand-made ruler list of the wider region, since the map data misses some kingdoms.
    const listed = region ? dynastiesIn(region.id).filter((d) => d.f <= to && d.t >= from && d.n !== 'India') : [];
    const listHtml = listed.length
      ? `<p class="hint region-list">${esc(t('ui.state.regionList', { region: regionName(region.id, region.name) }))}: ${listed.map((d) => esc(dynastyName(d))).join(', ')}</p>`
      : '';
    return `<li><div><strong>${esc(label)}</strong><br><a class="hint" href="#/chapter/${ch.id}">${esc(chapterField(ch, 'title').text)}</a></div>
      <div><div class="powers">${chips || `<span class="hint">${esc(t('ui.state.none'))}</span>`}</div>${listHtml}</div></li>`;
  }).join('');

  const ids = new Set(points.filter((p) => p.id).map((p) => p.id));
  const evs = events().filter((e) => ids.has(e.place));
  const evHtml = evs.map((e) => `<li><span class="when">${esc(e.when)}</span><a href="#/event/${e.id}">${esc(eventTitle(e))}</a></li>`).join('');
  const placeChips = [
    `<a class="chip region-chip${onlyPlace ? '' : ' current'}" href="#/state/${s.id}">${esc(t('ui.state.allPlaces'))}</a>`,
    ...all.map((p) => `<a class="chip region-chip${onlyPlace === p.key ? ' current' : ''}" href="#/state/${s.id}?place=${encodeURIComponent(p.key)}">${esc(p.label)}</a>`)
  ].join(' ');

  el.innerHTML = `
    <div class="page">
      <article class="chapter-article state-article">
        <nav class="breadcrumb" aria-label="${esc(t('ui.event.breadcrumb'))}">
          <a href="#/state">${esc(t('ui.state.title'))}</a> › <span>${esc(name)}</span>
        </nav>
        <p class="kicker">${esc(t('ui.state.kicker'))} <span class="status-chip">${esc(t('ui.draft'))}</span></p>
        <h1>${esc(name)}</h1>
        <div class="notice">${esc(t('ui.state.note'))}</div>
        <p><strong>${esc(t('ui.state.places'))}:</strong></p>
        <p class="state-places">${placeChips}</p>
        ${region ? `<p><a class="chip region-chip" href="#/region/${region.id}">${esc(regionName(region.id, region.name))}</a></p>` : ''}
        <h2>${esc(t('ui.region.rulers'))} ${miniReport('map', at(t('ui.region.rulers')))}</h2>
        <ul class="state-rows">${rowsHtml}</ul>
        <p class="hint">${esc(t('ui.state.modernNote'))}</p>
        ${evHtml ? `<h2>${esc(t('ui.state.events'))}</h2><ul class="item-list">${evHtml}</ul>` : ''}
        <p><a class="ghost-btn" href="#/state">${esc(t('ui.state.back'))}</a>
          <button type="button" class="ghost-btn" data-report="map" data-where="${esc(at(t('ui.event.whole')))}">${esc(t('ui.report.button'))}</button></p>
      </article>
    </div>`;
  return name;
}
