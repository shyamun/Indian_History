// Loads chapters, regions, dynasties, places and the event index, and answers questions about them.
import { setPortraits } from './portrait.js';
import { fetchJSON } from './util.js';

const store = {
  chapters: [],
  regions: [],
  dynasties: [],
  places: new Map(),
  territoryIndex: null,
  connections: new Map(), // map name -> connected power (tier B) with its link sentence
  polityNames: {}, // map name -> { q, en, hi, kn, ta, te, ml }
  events: [], // content/events/index.json: every event page, in order
  people: [], // content/people/index.json: every person named in a chapter or an event
  personRefs: new Map(), // 'ch01:3', 'kalinga-war:0' or 'dynasty/cholas:8' -> person id
  personById: new Map(),
  dynastyPages: [], // content/dynasties/index.json: the Dynasties & groups tab
  dynastyRows: new Map(), // name in data/dynasties.json -> page of the Dynasties & groups tab
  dynastyMaps: new Map(), // name on the map -> the same
  eventCache: new Map() // id or id@lang -> promise of the event's JSON
};

export async function loadData() {
  const [index, regions, dynasties, places, territories, connections, names, events, people, dynastyPages, portraits] = await Promise.all([
    fetchJSON('content/chapters/index.json'),
    fetchJSON('data/regions.json'),
    fetchJSON('data/dynasties.json'),
    fetchJSON('data/places.json'),
    fetchJSON('data/territories/index.json'),
    fetchJSON('data/connections.json').catch(() => ({ connections: [] })),
    fetchJSON('data/polity_names.json').catch(() => ({ names: {} })),
    fetchJSON('content/events/index.json').catch(() => ({ events: [] })),
    fetchJSON('content/people/index.json').catch(() => ({ people: [] })),
    fetchJSON('content/dynasties/index.json').catch(() => ({ dynasties: [] })),
    fetchJSON('data/portraits.json').catch(() => ({ portraits: {} }))
  ]);
  store.events = events.events || [];
  setPortraits(portraits);
  store.dynastyPages = dynastyPages.dynasties || [];
  for (const d of store.dynastyPages) {
    (d.rows || []).forEach((n) => store.dynastyRows.set(n, d));
    (d.map || []).forEach((n) => { if (!store.dynastyMaps.has(n)) store.dynastyMaps.set(n, d); });
  }
  store.people = people.people || [];
  for (const p of store.people) {
    store.personById.set(p.id, p);
    for (const [cid, i] of p.chapters || []) store.personRefs.set(`${cid}:${i}`, p.id);
    for (const [eid, i] of p.events || []) store.personRefs.set(`${eid}:${i}`, p.id);
    for (const [did, i] of p.rulers || []) store.personRefs.set(`dynasty/${did}:${i}`, p.id);
  }
  connections.connections.forEach((c) => store.connections.set(c.name, c));
  store.polityNames = names.names || {};
  store.chapters = await Promise.all(index.chapters.map((id) => fetchJSON(`content/chapters/${id}.json`)));
  store.regions = regions.regions;
  store.dynasties = dynasties.dynasties;
  places.places.forEach((p) => store.places.set(p.id, p));
  store.territoryIndex = territories;
  return store;
}

export function getStore() {
  return store;
}

export function chapters() {
  return store.chapters;
}

export function mainChapters() {
  return store.chapters.filter((c) => c.id !== 'ch00');
}

export function chapterById(id) {
  return store.chapters.find((c) => c.id === id);
}

export function chapterForYear(y) {
  return mainChapters().find((c) => y >= c.from && y <= c.to) || mainChapters()[0];
}

export function neighbourChapter(ch, step) {
  const list = store.chapters;
  const i = list.findIndex((c) => c.id === ch.id);
  return list[i + step] || null;
}

export function regions(includeNeighbours = true) {
  return store.regions.filter((r) => includeNeighbours || r.core);
}

export function dynastiesAt(regionId, y) {
  return store.dynasties.filter((d) => d.r === regionId && d.f <= y && d.t >= y);
}

// Powers outside the subcontinent with a stated link to India ('connected powers'), active in year y.
export function connectedAt(y) {
  const core = new Set(store.regions.filter((r) => r.core).map((r) => r.id));
  return store.dynasties.filter((d) => !core.has(d.r) && d.link && d.f <= y && d.t >= y);
}

export function dynastiesIn(regionId) {
  return store.dynasties.filter((d) => d.r === regionId);
}

export function place(id) {
  return store.places.get(id);
}

export function allPlaces() {
  return [...store.places.values()];
}

export function connection(name) {
  return store.connections.get(name) || null;
}

// The map name of a polity in the given language, or in English.
export function polityName(name, lang) {
  const e = store.polityNames[name];
  return (e && (e[lang] || e.en)) || name;
}

export function territoryFileFor(y) {
  const idx = store.territoryIndex;
  if (!idx) return null;
  if (y >= idx.modern.from) return idx.modern.file;
  const hit = idx.historical.find((h) => y >= h.from && y <= h.to);
  return hit ? hit.file : idx.historical[0].file;
}

// Every map file (for "Keep every chapter offline").
export function territoryFiles() {
  const idx = store.territoryIndex;
  if (!idx) return [];
  return [...idx.historical.map((h) => h.file), idx.modern.file];
}

// ---------- Events (sub-chapter pages) ----------

export function events() {
  return store.events;
}

export function eventById(id) {
  return store.events.find((e) => e.id === id) || null;
}

export function eventsOfChapter(chapterId) {
  return store.events.filter((e) => e.chapter === chapterId);
}

// Events with a place whose year is within `span` years of y (for the map markers).
export function eventsNear(y, span = 25) {
  return store.events.filter((e) => e.place && Math.abs(e.y - y) <= span);
}

function loadOnce(key, url) {
  if (!store.eventCache.has(key)) {
    store.eventCache.set(key, fetchJSON(url).catch((err) => {
      store.eventCache.delete(key);
      throw err;
    }));
  }
  return store.eventCache.get(key);
}

// The English event, and its translation in lang if one exists (content/i18n/<lang>/events/<id>.json).
export async function loadEvent(id, lang) {
  const entry = eventById(id);
  if (!entry || !entry.written) return { entry, en: null, tr: null };
  const en = await loadOnce(id, `content/events/${id}.json`);
  let tr = null;
  if (lang && lang !== 'en' && entry.translated && entry.translated.includes(lang)) {
    tr = await loadOnce(`${id}@${lang}`, `content/i18n/${lang}/events/${id}.json`).catch(() => null);
  }
  return { entry, en, tr };
}

// ---------- People (content/people/index.json) ----------

export function people() {
  return store.people;
}

export function personById(id) {
  return store.personById.get(id) || null;
}

// The person page for item i of a chapter's or an event's "people" list, or of the rulers of a
// dynasty page (docId 'dynasty/<id>'), if there is one.
export function personFor(docId, i) {
  return store.personRefs.get(`${docId}:${i}`) || null;
}

// People whose events happened at this place (for the map's place popup).
export function peopleAtPlace(placeId) {
  return store.people.filter((p) => (p.places || []).includes(placeId));
}

// ---------- Life stories and dynasty stories ----------

// folder 'people' (content/people/stories/<id>.json) or 'dynasties' (content/dynasties/<id>.json), and the
// translation in lang when the list says there is one (content/i18n/<lang>/<folder>/<id>.json).
export async function loadStory(folder, id, lang, hasTr) {
  const en = await loadOnce(`${folder}:${id}`, folder === 'people' ? `content/people/stories/${id}.json` : `content/dynasties/${id}.json`);
  const tr = hasTr && lang !== 'en'
    ? await loadOnce(`${folder}:${id}@${lang}`, `content/i18n/${lang}/${folder}/${id}.json`).catch(() => null) : null;
  return { en, tr };
}

// ---------- The Dynasties & groups tab (content/dynasties/index.json) ----------

export function dynastyPages() {
  return store.dynastyPages;
}

export function dynastyPage(id) {
  return store.dynastyPages.find((d) => d.id === id) || null;
}

// The story page of a power in the ruler list (data/dynasties.json), if it has one.
export function dynastyPageOf(row) {
  return store.dynastyRows.get(row.n) || null;
}

// The story page of a name on the map in year y, if it has one.
export function dynastyPageOnMap(name, y) {
  const d = store.dynastyMaps.get(name);
  return d && y >= d.from - 60 && y <= d.to + 60 ? d : null;
}
