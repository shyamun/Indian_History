// The map: base map, territories for the chosen year, labels, places and popups.
// Labels are HTML (not map glyphs), so any script renders. A simple collision check
// decides which labels fit: the turning-point place first, then kingdoms by size,
// then other place names, then mountains, seas and passes.
/* global maplibregl */
import { allPlaces, connection, dynastyPageOnMap, eventsNear, peopleAtPlace, place, polityName, territoryFileFor } from './data.js';
import { eventTitle, fmtYear, getLang, localText, personName, pick, placeLabel, placeToday, plainText, t } from './i18n.js';
import { PALETTE, esc, fetchJSON, wikiUrl } from './util.js';

let map = null;
let ready = null;
let currentYear = null;
let currentFile = null;
let features = [];
const chunkCache = new Map();
const labelMarkers = new Map(); // polity name -> marker
let placeMarkers = [];
let eventMarkers = [];
let lastEvents = '';
let physMarkers = [];
let popup = null;
let isPhone = false;
let lastPlaces = { ids: '', highlight: null };

const EMPTY = { type: 'FeatureCollection', features: [] };
const BOUNDS = [[36, -14], [128, 60]]; // a little beyond the area the territory data covers (40–126°E)
const TIER_B = '#7f96b2'; // connected powers from outside: light grey-blue, dashed outline, italic name
const FIRST_ZOOM = 4; // below this, only Indian powers (and connected powers holding land in India) are named
const LABEL_NUDGES = [[0, 0], [0, -16], [0, 16], [0, -30], [0, 30], [-36, 0], [36, 0], [0, -46], [0, 46]];

function colorExpr() {
  const expr = ['match', ['get', 'c']];
  PALETTE.forEach((c, i) => expr.push(i, c));
  expr.push('#9a8f80');
  return ['case', ['==', ['get', 'k'], 'b'], TIER_B, expr];
}

const IS_B = ['==', ['get', 'k'], 'b'];
const NOT_B = ['!=', ['get', 'k'], 'b'];

export function initMap(container, { phone }) {
  isPhone = phone;
  map = new maplibregl.Map({
    container,
    style: {
      version: 8,
      sources: {
        land: { type: 'geojson', data: 'data/basemap/land.geojson' },
        lakes: { type: 'geojson', data: 'data/basemap/lakes.geojson' },
        rivers: { type: 'geojson', data: 'data/basemap/rivers.geojson' },
        terr: {
          type: 'geojson',
          data: EMPTY,
          attribution: 'Borders: <a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a> (Seshat, CC BY 4.0, simplified) · Base map and modern borders: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>'
        }
      },
      layers: [
        { id: 'sea', type: 'background', paint: { 'background-color': '#dfe7e7' } },
        { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': '#f4ede0' } },
        { id: 'terr-fill', type: 'fill', source: 'terr', paint: { 'fill-color': colorExpr(), 'fill-opacity': ['case', IS_B, 0.18, ['==', ['get', 'm'], 1], 0.2, 0.3] } },
        { id: 'terr-glow', type: 'line', source: 'terr', filter: NOT_B, paint: { 'line-color': colorExpr(), 'line-width': 8, 'line-blur': 7, 'line-opacity': 0.5 } },
        { id: 'terr-line', type: 'line', source: 'terr', filter: NOT_B, paint: { 'line-color': colorExpr(), 'line-width': 0.9, 'line-opacity': 0.75 } },
        { id: 'terr-line-b', type: 'line', source: 'terr', filter: IS_B, paint: { 'line-color': TIER_B, 'line-width': 1.1, 'line-opacity': 0.9, 'line-dasharray': [3, 2] } },
        { id: 'lakes', type: 'fill', source: 'lakes', paint: { 'fill-color': '#dfe7e7' } },
        {
          id: 'rivers', type: 'line', source: 'rivers',
          paint: { 'line-color': '#8fb2c4', 'line-opacity': 0.9, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.6, 5, 1.2, 7, 2] }
        }
      ]
    },
    center: phone ? [80, 21] : [80, 22],
    zoom: phone ? 2.8 : 3.7,
    minZoom: 2,
    maxZoom: 8.5,
    maxBounds: BOUNDS,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    attributionControl: { compact: true }
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  window.__itihasaMap = map; // handy for debugging in the browser console

  ready = new Promise((resolve) => map.on('load', resolve));
  ready.then(() => {
    // On phones, start with the credits folded behind the (i) button; they are also on the About page.
    if (isPhone) container.querySelectorAll('.maplibregl-compact-show').forEach((el) => el.classList.remove('maplibregl-compact-show'));
  });

  map.on('click', 'terr-fill', (e) => showTerritoryPopup(e));
  map.on('mouseenter', 'terr-fill', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'terr-fill', () => { map.getCanvas().style.cursor = ''; });
  map.on('moveend', layoutLabels);
  map.on('resize', layoutLabels);
  addPhysicalLabels();
  return map;
}

export function resizeMap(phone) {
  if (!map) return;
  if (typeof phone === 'boolean') isPhone = phone;
  map.resize();
  layoutLabels();
}

async function loadChunk(file) {
  if (!chunkCache.has(file)) {
    chunkCache.set(file, fetchJSON(`data/territories/${file}`).catch((err) => {
      chunkCache.delete(file);
      throw err;
    }));
  }
  return chunkCache.get(file);
}

// ---------- "Today's states" outline (data/basemap/states.geojson), off by default ----------

const STATES_KEY = 'itihasa.statesOutline';
let statesOn = localStorage.getItem(STATES_KEY) === '1';
let statesAdded = false;

function setStatesOutline(show) {
  if (!map) return;
  if (show && !statesAdded) {
    map.addSource('states', { type: 'geojson', data: 'data/basemap/states.geojson' });
    map.addLayer({
      id: 'states-line', type: 'line', source: 'states',
      paint: { 'line-color': '#6b5a48', 'line-opacity': 0.45, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.5, 6, 1.1], 'line-dasharray': [2, 2] }
    }, 'lakes');
    statesAdded = true;
  }
  if (statesAdded) map.setLayoutProperty('states-line', 'visibility', show ? 'visible' : 'none');
}

function renderMapNote(note) {
  note.innerHTML = `<span>${esc(t('ui.map.modernNote'))}</span>
    <label class="states-toggle"><input type="checkbox" id="states-toggle"${statesOn ? ' checked' : ''}> ${esc(t('ui.map.states'))}</label>
    ${statesOn ? `<span class="hint states-note">${esc(t('ui.map.statesNote'))}</span>` : ''}`;
  note.querySelector('#states-toggle').addEventListener('change', (e) => {
    statesOn = e.target.checked;
    localStorage.setItem(STATES_KEY, statesOn ? '1' : '0');
    setStatesOutline(statesOn && currentYear >= 1947);
    renderMapNote(note);
  });
}

export async function setMapYear(y) {
  if (!map) return;
  currentYear = y;
  await ready;
  const file = territoryFileFor(y);
  if (file && file !== currentFile) {
    let data;
    try {
      data = await loadChunk(file);
    } catch (err) {
      console.warn(err);
      return;
    }
    if (currentYear !== y) return; // a newer year was chosen meanwhile
    map.getSource('terr').setData(data);
    currentFile = file;
    features = data.features;
  }
  const inYear = [['<=', ['get', 'f'], y], ['>=', ['get', 't'], y]];
  map.setFilter('terr-fill', ['all', ...inYear]);
  map.setFilter('terr-glow', ['all', NOT_B, ...inYear]);
  map.setFilter('terr-line', ['all', NOT_B, ...inYear]);
  map.setFilter('terr-line-b', ['all', IS_B, ...inYear]);
  layoutLabels();
  const note = document.getElementById('map-note');
  if (note) {
    note.hidden = y < 1947;
    if (y >= 1947) renderMapNote(note);
  }
  // "Today's states" is a modern reference layer, so it is only drawn on the 1947-2026 map
  // (maps before 1947 show no modern borders).
  setStatesOutline(statesOn && y >= 1947);
  // Load the next century ahead of time, for smooth playing.
  const next = territoryFileFor(Math.min(y + 100, 2026));
  if (next && next !== file) loadChunk(next).catch(() => {});
}

// ---------- Labels ----------

function fits(box, boxes) {
  for (const o of boxes) {
    if (box.x1 < o.x2 && box.x2 > o.x1 && box.y1 < o.y2 && box.y2 > o.y1) return false;
  }
  return true;
}

function sizeOf(s) {
  if (s >= 60) return { cls: 'size-1', px: 15 };
  if (s >= 8) return { cls: 'size-2', px: 13 };
  return { cls: 'size-3', px: 11.5 };
}

function layoutLabels() {
  if (!map || currentYear === null) return;
  const y = currentYear;
  const zoom = map.getZoom();
  const canvas = map.getCanvas();
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  const inView = (pt, pad = 30) => pt.x > -pad && pt.x < W + pad && pt.y > -pad && pt.y < H + pad;
  const boxes = [];

  // Reserve every place dot.
  const places = placeMarkers.map((m) => ({ el: m.getElement(), pt: map.project(m.getLngLat()) }));
  places.forEach(({ pt }) => boxes.push({ x1: pt.x - 8, x2: pt.x + 8, y1: pt.y - 8, y2: pt.y + 8 }));
  const placeName = ({ el, pt }, allowed) => {
    const name = el.querySelector('.name');
    const w = name.textContent.length * 6.8 + 8;
    const right = { x1: pt.x + 9, x2: pt.x + 9 + w, y1: pt.y - 9, y2: pt.y + 9 };
    const left = { x1: pt.x - 9 - w, x2: pt.x - 9, y1: pt.y - 9, y2: pt.y + 9 };
    let box = null;
    if (allowed && inView(pt)) {
      if (fits(right, boxes) && right.x2 <= W) box = right;
      else if (fits(left, boxes) && left.x1 >= 0) box = left;
    }
    el.classList.toggle('no-name', !box);
    el.classList.toggle('name-left', box === left);
    if (box) boxes.push(box);
  };

  // 1. The place of the turning point nearest the chosen year.
  places.filter((p) => p.el.classList.contains('event')).forEach((p) => placeName(p, true));

  // 2. Kingdoms and countries, biggest first.
  const byName = new Map();
  for (const f of features) {
    const p = f.properties;
    if (p.f > y || p.t < y) continue;
    const prev = byName.get(p.n);
    if (!prev || p.s > prev.s) byName.set(p.n, p);
  }
  const minSize = zoom < 3 ? 8 : zoom < 3.6 ? 3 : zoom < 4.5 ? 1 : zoom < 5.5 ? 0.25 : 0.03;
  const lang = getLang();
  const maxLabels = isPhone ? 14 : 30;
  const keep = new Set();
  for (const p of [...byName.values()].sort((a, b) => b.s - a.s)) {
    if (keep.size >= maxLabels || p.s < minSize) break;
    // At the first zoom level, name connected powers only when they hold land in the subcontinent.
    if (p.k === 'b' && !p.i && zoom < FIRST_ZOOM) continue;
    const label = polityName(p.n, lang);
    const pt = map.project([p.lx, p.ly]);
    if (!inView(pt, 10)) continue;
    const { cls, px } = sizeOf(p.s);
    const w = label.length * px * (p.m ? 0.7 : 0.56) + 6;
    const h = px * 1.35;
    // Try the label's own point first, then nudge it a little if a place is in the way.
    let spot = null;
    for (const [nx, ny] of LABEL_NUDGES) {
      // Shift labels that would stick out of the map back inside, if the shift is small.
      let dx = nx;
      let dy = ny;
      const overL = 4 - (pt.x + dx - w / 2);
      const overR = (pt.x + dx + w / 2) - (W - 4);
      if (overL > 0) dx += overL; else if (overR > 0) dx -= overR;
      const overT = 4 - (pt.y + dy - h / 2);
      const overB = (pt.y + dy + h / 2) - (H - 4);
      if (overT > 0) dy += overT; else if (overB > 0) dy -= overB;
      if (Math.abs(dx) > w * 0.45 + 36 || Math.abs(dy) > 50) continue;
      const box = { x1: pt.x + dx - w / 2, x2: pt.x + dx + w / 2, y1: pt.y + dy - h / 2, y2: pt.y + dy + h / 2 };
      if (fits(box, boxes)) { spot = { box, dx, dy }; break; }
    }
    if (!spot) continue;
    boxes.push(spot.box);
    keep.add(p.n);
    let marker = labelMarkers.get(p.n);
    if (!marker) {
      const el = document.createElement('div');
      el.className = 'poly-label';
      marker = new maplibregl.Marker({ element: el }).setLngLat([p.lx, p.ly]).addTo(map);
      labelMarkers.set(p.n, marker);
    } else {
      marker.setLngLat([p.lx, p.ly]);
    }
    if (marker.getElement().textContent !== label) marker.getElement().textContent = label;
    marker.setOffset([spot.dx, spot.dy]);
    const el = marker.getElement(); // keep MapLibre's own classes on the element
    el.classList.remove('size-1', 'size-2', 'size-3');
    el.classList.add(cls);
    el.classList.toggle('modern', Boolean(p.m));
    el.classList.toggle('tier-b', p.k === 'b');
  }
  for (const [name, marker] of labelMarkers) {
    if (!keep.has(name)) {
      marker.remove();
      labelMarkers.delete(name);
    }
  }

  // 3. Other place names: capitals first; the rest only when zoomed in.
  const rank = (el) => (el.classList.contains('capital') ? 0 : 1);
  places.filter((p) => !p.el.classList.contains('event'))
    .sort((a, b) => rank(a.el) - rank(b.el))
    .forEach((p) => placeName(p, zoom >= 4.2 || rank(p.el) === 0));

  // 4. Mountains, deserts, seas and passes, where there is room.
  for (const m of physMarkers) {
    const el = m.getElement();
    const pt = map.project(m.getLngLat());
    const w = el.textContent.length * 9.2 + 6;
    const box = { x1: pt.x - w / 2, x2: pt.x + w / 2, y1: pt.y - 9, y2: pt.y + 9 };
    const inside = box.x1 >= 0 && box.x2 <= W && box.y1 >= 0 && box.y2 <= H;
    const show = zoom >= 2.6 && inside && fits(box, boxes);
    el.style.visibility = show ? '' : 'hidden';
    if (show) boxes.push(box);
  }
}

function addPhysicalLabels() {
  physMarkers.forEach((m) => m.remove());
  physMarkers = allPlaces().filter((p) => p.type === 'physical').map((p) => {
    const el = document.createElement('div');
    el.className = 'phys-label';
    el.textContent = placeLabel(p);
    return new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(map);
  });
}

// After a language change: redraw place and mountain labels in the new language.
export function relabelPlaces() {
  if (!map) return;
  addPhysicalLabels();
  lastPlaces = { ids: null, highlight: null };
}

// Chapter places; the highlighted one is the turning point nearest the chosen year.
export function setPlaces(ids, highlightId) {
  if (!map) return;
  const key = ids.join(',');
  if (key === lastPlaces.ids && highlightId === lastPlaces.highlight) return;
  lastPlaces = { ids: key, highlight: highlightId };
  placeMarkers.forEach((m) => m.remove());
  placeMarkers = [];
  for (const id of ids) {
    const p = place(id);
    if (!p || p.type === 'physical') continue;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `place-marker ${p.type}${id === highlightId ? ' event' : ''}`;
    el.innerHTML = `<span class="dot"></span><span class="name">${esc(placeLabel(p))}</span>`;
    el.setAttribute('aria-label', placeLabel(p));
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      showPlacePopup(p);
    });
    const marker = new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(map);
    placeMarkers.push(marker);
  }
  layoutLabels();
}

// Events within 25 years of the chosen year: a small marker above the place that opens the event page.
// Several events at one place share one marker, which opens the nearest in time.
export function setEventMarkers(y) {
  if (!map) return;
  const byPlace = new Map();
  for (const e of eventsNear(y, 25)) {
    const cur = byPlace.get(e.place);
    if (!cur || Math.abs(e.y - y) < Math.abs(cur.y - y)) byPlace.set(e.place, e);
  }
  const key = [...byPlace.values()].map((e) => e.id).join(',') + getLang();
  if (key === lastEvents) return;
  lastEvents = key;
  eventMarkers.forEach((m) => m.remove());
  eventMarkers = [];
  for (const e of byPlace.values()) {
    const p = place(e.place);
    if (!p) continue;
    const el = document.createElement('a');
    el.href = `#/event/${e.id}`;
    el.className = `event-marker${e.written ? ' written' : ''}`;
    const label = `${t('ui.event.open')}: ${eventTitle(e)} (${e.when})`;
    el.title = label;
    el.setAttribute('aria-label', label);
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
    el.addEventListener('click', (ev) => ev.stopPropagation());
    eventMarkers.push(new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -7] }).setLngLat([p.lon, p.lat]).addTo(map));
  }
}

// ---------- Popups ----------

function openPopup(lngLat, html) {
  if (popup) popup.remove();
  popup = new maplibregl.Popup({ closeButton: true, maxWidth: '300px' }).setLngLat(lngLat).setHTML(html).addTo(map);
}

function showPlacePopup(p) {
  const where = `${t('ui.report.types.map')} · ${p.n} · ${fmtYear(currentYear)}`;
  // People linked to this place, nearest in time to the chosen year first.
  const near = peopleAtPlace(p.id).slice().sort((a, b) => Math.abs(a.y - currentYear) - Math.abs(b.y - currentYear)).slice(0, 4);
  const peopleHtml = near.length
    ? `<p class="popup-people"><b>${esc(t('ui.person.list'))}:</b> ${near.map((x) => `<a href="#/person/${esc(x.id)}">${esc(personName(x))}</a>`).join(', ')}</p>`
    : '';
  openPopup([p.lon, p.lat], `
    <div class="map-popup">
      <h3>${esc(placeLabel(p))}</h3>
      ${p.today ? `<p>${esc(t('ui.map.today', { place: placeToday(p) }))}</p>` : ''}
      ${peopleHtml}
      <div class="actions">
        <button type="button" class="chip-btn" data-report="map" data-where="${esc(where)}">${esc(t('ui.map.reportPlace'))}</button>
      </div>
    </div>`);
}

// "Connection to India" for a connected power (tier B): its own sentence and source if we have one,
// otherwise the plain fact, measured from the map shapes, that it held part of the subcontinent.
function connectionHtml(p) {
  const c = connection(p.n);
  if (c) {
    const s = pick(c.link);
    const src = (c.sources || []).map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>${x.unverified ? ' (unverified)' : ''}`).join(', ');
    return `<p class="connection"><b>${esc(t('ui.map.connection'))}</b>${localText(s.text, s.translated)}${src ? ` <span class="hint">[${esc(t('ui.chapter.source'))}: ${src}]</span>` : ''}</p>`;
  }
  if (p.i) return `<p class="connection"><b>${esc(t('ui.map.connection'))}</b>${esc(t('ui.map.heldPart'))}</p>`;
  return '';
}

function showTerritoryPopup(e) {
  const seen = new Set();
  const items = [];
  for (const f of e.features) {
    const p = f.properties;
    if (seen.has(p.n)) continue;
    seen.add(p.n);
    items.push(p);
    if (items.length >= 3) break;
  }
  if (!items.length) return;
  const lang = getLang();
  const blocks = items.map((p) => {
    const where = `${t('ui.report.types.map')} · ${p.n} · ${fmtYear(currentYear)}`;
    const link = p.w ? `<a class="chip-btn" href="${wikiUrl(p.w)}" target="_blank" rel="noopener">${esc(t('ui.map.wikipedia'))}</a>` : '';
    const page = dynastyPageOnMap(p.n, currentYear);
    const story = page ? `<a class="chip-btn strong" href="#/dynasty/${page.id}">${esc(t('ui.dynasty.read'))}</a>` : '';
    return `
      <h3${p.k === 'b' ? ' class="tier-b"' : ''}>${esc(polityName(p.n, lang))}</h3>
      <p>${esc(t('ui.map.shapeYears', { from: fmtYear(p.f), to: fmtYear(p.t) }))}</p>${p.k === 'b' ? connectionHtml(p) : ''}
      <div class="actions">${story}${link}
        <button type="button" class="chip-btn" data-report="map" data-where="${esc(where)}">${esc(t('ui.map.reportShape'))}</button>
      </div>`;
  }).join('<hr>');
  openPopup(e.lngLat, `<div class="map-popup">${blocks}<p class="hint">${esc(t('ui.map.approx'))}</p></div>`);
}

export function flyToPlace(id, zoom = null) {
  const p = place(id);
  if (!map || !p) return;
  const z = zoom ? Math.min(Math.max(zoom, 2), 8.5) : Math.max(map.getZoom(), 4.6);
  map.easeTo({ center: [p.lon, p.lat], zoom: z, duration: 900 });
}

export function closePopup() {
  if (popup) popup.remove();
}
