// Loads chapters, regions, dynasties and places, and answers questions about them.
import { fetchJSON } from './util.js';

const store = {
  chapters: [],
  regions: [],
  dynasties: [],
  places: new Map(),
  territoryIndex: null
};

export async function loadData() {
  const [index, regions, dynasties, places, territories] = await Promise.all([
    fetchJSON('content/chapters/index.json'),
    fetchJSON('data/regions.json'),
    fetchJSON('data/dynasties.json'),
    fetchJSON('data/places.json'),
    fetchJSON('data/territories/index.json')
  ]);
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

export function dynastiesIn(regionId) {
  return store.dynasties.filter((d) => d.r === regionId);
}

export function place(id) {
  return store.places.get(id);
}

export function allPlaces() {
  return [...store.places.values()];
}

export function territoryFileFor(y) {
  const idx = store.territoryIndex;
  if (!idx) return null;
  if (y >= idx.modern.from) return idx.modern.file;
  const hit = idx.historical.find((h) => y >= h.from && y <= h.to);
  return hit ? hit.file : idx.historical[0].file;
}
