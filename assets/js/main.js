// Starts the app and routes between the map, chapters, timeline and about pages.
// Routes: #/map?year=-250&place=dhauli&zoom=5.5, #/chapters, #/chapter/ch03, #/event/kalinga-war,
// #/freedom, #/freedom/<id>, #/region/south, #/state/karnataka, #/people, #/person/ashoka,
// #/dynasties, #/dynasty/mauryas, #/timeline, #/about
import { renderAbout } from './about.js';
import { initSourcesDrawer } from './sources-drawer.js';
import { renderChapter, renderChapterList } from './chapters.js';
import { CONFIG } from './config.js';
import { renderDynasty, renderDynastyList } from './dynasty.js';
import { renderEvent } from './event.js';
import { renderEventList } from './events.js';
import { renderFreedomEntry, renderFreedomList } from './freedom.js';
import { initGlossary, renderGlossaryList } from './glossary.js';
import { renderPeopleList, renderPerson } from './person.js';
import { renderRegion } from './region.js';
import { renderState, renderStateList } from './state.js';
import { chapterForYear, loadData } from './data.js';
import { applyStatic, chapterField, fmtYear, getLang, loadLanguage, t } from './i18n.js';
import { fitTopbar, initLayout, layoutMode } from './layout.js';
import { closePopup, flyToPlace, initMap, relabelPlaces, resizeMap, setEventMarkers, setMapYear, setPlaces } from './map.js';
import { initOffline } from './offline.js';
import { renderBrief, resetBrief } from './panel.js';
import { initReader, remember } from './reader.js';
import { initReport } from './report.js';
import { initSearch, resetSearch } from './search.js';
import { buildBands, initTimebar, setTimebarYear, stop as stopPlaying } from './timebar.js';
import { closeTimelinePopup, renderTimeline } from './timeline.js';
import { clamp, debounce, normYear } from './util.js';

const state = { view: null, year: CONFIG.defaultYear, mapReady: false, mapFailed: false, dataReady: false };
const $ = (id) => document.getElementById(id);
const isPhone = () => layoutMode() === 'mobile';

function savedLang() {
  try { return localStorage.getItem('itihasa.lang') || 'en'; } catch (e) { return 'en'; }
}

const writeHash = debounce(() => {
  if (state.view !== 'map') return;
  const hash = `#/map?year=${state.year}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
}, 300);

function setYear(value) {
  const y = clamp(normYear(value), CONFIG.minYear, CONFIG.maxYear);
  state.year = y;
  setTimebarYear(y);
  const { chapter, highlightPlace } = renderBrief($('brief-panel'), y);
  if (state.mapReady) {
    setMapYear(y);
    setPlaces(chapter.places || [], highlightPlace);
    setEventMarkers(y);
  }
  writeHash();
}

function ensureMap() {
  if (state.mapReady) {
    requestAnimationFrame(() => resizeMap(isPhone()));
    return;
  }
  if (state.mapFailed) return;
  try {
    if (typeof maplibregl === 'undefined') throw new Error('MapLibre did not load');
    initMap($('map'), { phone: isPhone() });
    state.mapReady = true;
  } catch (err) {
    console.error(err);
    state.mapFailed = true;
    $('map').innerHTML = `<p class="map-error">${t('ui.map.failed')}</p>`;
  }
}

function showView(name) {
  state.view = name;
  document.body.dataset.view = name;
  document.querySelectorAll('main > .view').forEach((v) => { v.hidden = v.dataset.view !== name; });
  const navName = { event: 'events', freedom: 'events', chapter: 'chapters', region: 'chapters', state: 'chapters', person: 'people', dynasty: 'dynasties' }[name] || name;
  document.querySelectorAll('.topnav a, .bottomnav a').forEach((a) => {
    const on = a.dataset.view === navName;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function route() {
  if (!state.dataReady) return;
  const hash = location.hash || '#/map';
  const [path, query] = hash.replace(/^#/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query || '');
  const view = parts[0] || 'map';
  closeTimelinePopup();
  if (view !== 'map') {
    stopPlaying();
    closePopup();
  }

  if (view === 'chapters') {
    showView('chapters');
    renderChapterList($('view-chapters'));
    document.title = `${t('ui.nav.chapters')} · Itihāsa`;
  } else if (view === 'chapter') {
    showView('chapter');
    const ch = renderChapter($('view-chapter'), parts[1], parts[2]);
    remember('chapter', ch.id);
    document.title = `${chapterField(ch, 'title').text} · Itihāsa`;
  } else if (view === 'events') {
    showView('events');
    renderEventList($('view-events'), params);
    document.title = `${t('ui.nav.events')} · Itihāsa`;
  } else if (view === 'event') {
    showView('event');
    renderEvent($('view-event'), parts[1], parts[2]).then((title) => {
      if (title) remember('event', parts[1]);
      if (title && state.view === 'event') document.title = `${title} · Itihāsa`;
    });
  } else if (view === 'freedom') {
    showView('freedom');
    if (parts[1]) {
      renderFreedomEntry($('view-freedom'), parts[1]).then((title) => {
        if (state.view === 'freedom') document.title = `${title || t('ui.freedom.title')} · Itihāsa`;
      });
    } else {
      renderFreedomList($('view-freedom'), params).then(() => { document.title = `${t('ui.freedom.title')} · Itihāsa`; });
    }
  } else if (view === 'region') {
    showView('region');
    const name = renderRegion($('view-region'), parts[1]);
    document.title = `${name || t('ui.region.kicker')} · Itihāsa`;
  } else if (view === 'state') {
    showView('state');
    if (parts[1]) {
      renderState($('view-state'), parts[1], params.get('place')).then((name) => {
        if (state.view === 'state') document.title = `${name || t('ui.state.title')} · Itihāsa`;
      });
    } else {
      renderStateList($('view-state'));
      document.title = `${t('ui.state.title')} · Itihāsa`;
    }
  } else if (view === 'people' || view === 'person') {
    showView('person');
    if (view === 'person' && parts[1]) {
      renderPerson($('view-person'), parts[1]).then((name) => {
        if (name) remember('person', parts[1]);
        if (state.view === 'person') document.title = `${name || t('ui.person.list')} · Itihāsa`;
      });
    } else {
      renderPeopleList($('view-person'), params);
      document.title = `${t('ui.person.list')} · Itihāsa`;
    }
  } else if (view === 'dynasties' || view === 'dynasty') {
    showView('dynasty');
    if (view === 'dynasty' && parts[1]) {
      renderDynasty($('view-dynasty'), parts[1]).then((name) => {
        if (name) remember('dynasty', parts[1]);
        if (state.view === 'dynasty') document.title = `${name || t('ui.dynasty.list')} · Itihāsa`;
      });
    } else {
      renderDynastyList($('view-dynasty'), params);
      document.title = `${t('ui.dynasty.list')} · Itihāsa`;
    }
  } else if (view === 'timeline') {
    showView('timeline');
    renderTimeline($('view-timeline'), { year: state.year, phone: isPhone() });
    document.title = `${t('ui.nav.timeline')} · Itihāsa`;
  } else if (view === 'glossary') {
    showView('about');
    renderGlossaryList($('view-about'));
    document.title = `${t('ui.gloss.list')} · Itihāsa`;
  } else if (view === 'about') {
    showView('about');
    renderAbout($('view-about'));
    document.title = `${t('ui.nav.about')} · Itihāsa`;
  } else {
    showView('map');
    ensureMap();
    const y = params.get('year');
    setYear(y !== null && y.trim() !== '' && !Number.isNaN(Number(y)) ? Number(y) : state.year);
    if (params.get('place')) setTimeout(() => flyToPlace(params.get('place'), Number(params.get('zoom')) || null), 300);
    document.title = 'Itihāsa · Indian history on one map, 322 BCE to 2026';
    return;
  }
  window.scrollTo(0, 0);
  const main = $('main');
  if (main) main.scrollTop = 0;
}

function currentContext() {
  if (state.view === 'map') {
    const ch = chapterForYear(state.year);
    return `Map · ${fmtYear(state.year)} · Chapter ${ch.num}: ${ch.title}`;
  }
  if (state.view === 'chapter') {
    const id = (location.hash.split('/')[2] || '').split('?')[0];
    return `Chapter page · ${id}`;
  }
  if (state.view === 'person') {
    const id = (location.hash.split('/')[2] || '').split('?')[0];
    return id ? `Person page · ${id}` : 'People list';
  }
  if (state.view === 'dynasty') {
    const id = (location.hash.split('/')[2] || '').split('?')[0];
    return id ? `Dynasty or group page · ${id}` : 'Dynasties and groups list';
  }
  if (state.view === 'region' || state.view === 'state') {
    const id = (location.hash.split('/')[2] || '').split('?')[0];
    return `${state.view === 'region' ? 'Region' : 'State'} page · ${id}`;
  }
  if (state.view === 'freedom') {
    const id = (location.hash.split('/')[2] || '').split('?')[0];
    return id ? `Freedom struggle page · ${id}` : 'Freedom struggle list';
  }
  if (state.view === 'event') {
    const id = (location.hash.split('/')[2] || '').split('?')[0];
    return `Event page · ${id}`;
  }
  return `${state.view || 'page'} · ${location.hash}`;
}

function initDisclaimer() {
  const box = $('disclaimer');
  let hidden = false;
  try { hidden = sessionStorage.getItem('itihasa.disclaimerHidden') === '1'; } catch (e) { /* ignore */ }
  if (hidden) box.classList.add('hidden');
  $('disclaimer-close').addEventListener('click', () => {
    box.classList.add('hidden');
    try { sessionStorage.setItem('itihasa.disclaimerHidden', '1'); } catch (e) { /* ignore */ }
    if (state.mapReady) requestAnimationFrame(() => resizeMap(isPhone()));
  });
}

function bindEvents() {
  $('lang-select').addEventListener('change', async (e) => {
    await loadLanguage(e.target.value);
    relabelPlaces();
    resetSearch();
    applyStatic();
    fitTopbar();
    buildBands();
    resetBrief();
    route();
  });

  // Turning points in the brief panel move the slider and the map.
  const panel = $('brief-panel');
  const pickTurningPoint = (li) => {
    setYear(Number(li.dataset.year));
    if (li.dataset.place) flyToPlace(li.dataset.place);
  };
  panel.addEventListener('click', (e) => {
    const li = e.target.closest('#panel-tps li[data-year]');
    if (li && !e.target.closest('a')) pickTurningPoint(li);
  });
  panel.addEventListener('keydown', (e) => {
    const li = e.target.closest('#panel-tps li[data-year]');
    if (li && !e.target.closest('a') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      pickTurningPoint(li);
    }
  });

  // Arrow keys move through the years when nothing else has focus.
  document.addEventListener('keydown', (e) => {
    if (state.view !== 'map' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    if ($('report-dialog').open) return;
    const step = e.shiftKey ? 25 : 1;
    if (e.key === 'ArrowRight') { stopPlaying(); setYear(state.year + step); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { stopPlaying(); setYear(state.year - step); e.preventDefault(); }
  });
}

function onLayoutChange() {
  if (state.mapReady) requestAnimationFrame(() => resizeMap(isPhone()));
  if (state.dataReady && state.view === 'timeline') renderTimeline($('view-timeline'), { year: state.year, phone: isPhone() });
}

async function boot() {
  initLayout(onLayoutChange);
  try {
    await loadLanguage(savedLang());
  } catch (err) {
    console.error(err);
  }
  $('lang-select').value = getLang();
  applyStatic();
  fitTopbar();
  initDisclaimer();
  try {
    await loadData();
  } catch (err) {
    console.error(err);
    $('main').innerHTML = `<div class="page"><h1 class="page-title">Could not load the app's data</h1>
      <p>If you opened index.html straight from your computer, start a small web server in the project folder instead
      (for example <code>python3 -m http.server</code>) and open <code>http://localhost:8000</code>. See README.md.</p></div>`;
    return;
  }
  state.dataReady = true;
  initTimebar(setYear);
  initReport(currentContext);
  initSearch();
  initReader();
  initGlossary();
  initOffline();
  initSourcesDrawer();
  bindEvents();
  window.addEventListener('hashchange', route);
  route();
}

boot();
