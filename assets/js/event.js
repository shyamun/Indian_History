// Event pages (sub-chapters): #/event/<id>. The full story of one turning point, with its own
// sources, a Report button on every section and a "See it on the map" button.
// English text comes from content/events/<id>.json; a translation, when one exists, from
// content/i18n/<lang>/events/<id>.json (same shape). Untranslated text shows the "English" chip.
import { chapterById, eventById, eventsOfChapter, loadEvent, personFor, place } from './data.js';
import { chapterField, eventTitle, getLang, localText, placeLabel, placeToday, plainText, regionName, t } from './i18n.js';
import { applyGlossary } from './glossary.js';
import { linkNames } from './names.js';
import { personLink } from './person.js';
import { pageTools } from './reader.js';
import { esc } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

function section(title, body, where, anchor) {
  if (!body) return '';
  return `<h2${anchor ? ` id="${anchor}"` : ''}>${esc(title)} ${miniReport('claim', where)}</h2>${body}`;
}

function sourceList(sources, tr) {
  return (sources || []).map((s, i) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc((tr && tr[i] && tr[i].title) || s.title)}</a>${s.unverified ? ` <span class="hint">(${esc(t('ui.event.unverified'))})</span>` : ''}</li>`).join('');
}

function mapLink(year, placeId, zoom) {
  let href = `#/map?year=${year}`;
  if (placeId) href += `&place=${encodeURIComponent(placeId)}`;
  if (zoom) href += `&zoom=${zoom}`;
  return href;
}

function chapterLabel(ch) {
  return ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
}

function header(entry, ch, titleHtml, whenText, translated) {
  const p = entry.place ? place(entry.place) : null;
  return `
    <nav class="breadcrumb" aria-label="${esc(t('ui.event.breadcrumb'))}">
      <a href="#/chapters">${esc(t('ui.nav.chapters'))}</a> ›
      <a href="#/chapter/${ch.id}">${esc(chapterLabel(ch))}: ${esc(chapterField(ch, 'title').text)}</a> ›
      <span>${esc(eventTitle(entry))}</span>
    </nav>
    <p class="kicker">${esc(t('ui.event.kicker'))} <span class="status-chip">${esc(t('ui.draft'))}</span>${translated ? ` <span class="status-chip">${esc(t('ui.draftTranslation'))}</span>` : ''}</p>
    <h1>${titleHtml}</h1>
    <p class="event-chips">
      <span class="chip date-chip">${esc(whenText)}</span>
      ${p ? `<a class="chip place-chip" href="${mapLink(entry.y, p.id, 6)}">${esc(placeLabel(p))}${p.today ? ` · ${esc(placeToday(p))}` : ''}</a>` : ''}
    </p>`;
}

function prevNext(entry) {
  const list = eventsOfChapter(entry.chapter);
  const i = list.findIndex((e) => e.id === entry.id);
  const prev = list[i - 1];
  const next = list[i + 1];
  return `<nav class="chapter-nav">
      ${prev ? `<a class="ghost-btn" href="#/event/${prev.id}">← ${esc(eventTitle(prev))}</a>` : '<span></span>'}
      ${next ? `<a class="ghost-btn" href="#/event/${next.id}">${esc(eventTitle(next))} →</a>` : ''}
    </nav>`;
}

// A page that is planned but not written yet: the chapter's one line, and links to the chapter and the map.
function renderStub(el, entry, ch) {
  const en = getLang() === 'en';
  const where = `${t('ui.event.kicker')} · ${plainText(entry.title)}`;
  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article event-article">
          ${header(entry, ch, localText(entry.title, en), entry.when)}
          <div class="notice">${esc(t('ui.event.notWritten'))}</div>
          <div class="btn-row">
            <a class="primary-btn" href="${mapLink(entry.y, entry.place, 5.5)}">${esc(t('ui.event.seeOnMap'))}</a>
            <a class="ghost-btn" href="#/chapter/${ch.id}">${esc(t('ui.event.backToChapter'))}</a>
            <button type="button" class="ghost-btn" data-report="other" data-where="${esc(where)}">${esc(t('ui.report.button'))}</button>
          </div>
          ${prevNext(entry)}
        </article>
        <aside class="sources-box">
          <h2>${esc(t('ui.event.chapterSources'))}</h2>
          <ol>${sourceList(ch.sources)}</ol>
        </aside>
      </div>
    </div>`;
}

function renderFull(el, entry, ch, ev, tr) {
  const lang = getLang();
  // A field in the reader's language when the translation has it; otherwise the English one.
  const f = (key) => (tr && tr[key] !== undefined ? { v: tr[key], tr: true } : { v: ev[key], tr: lang === 'en' });
  const txt = (s, ok) => localText(s, ok);
  const paras = (key) => {
    const x = f(key);
    return (x.v || []).map((p) => `<p>${txt(p, x.tr)}</p>`).join('');
  };
  const title = f('title');
  const titleText = plainText(title.v);
  const at = (part) => `${t('ui.event.kicker')} · ${ev.title} · ${part}`;

  const story = f('story');
  const storyHtml = (story.v || []).map((s, i) => `
      <div class="story-step" id="step-${i + 1}">
        <h3>${s.when ? `<span class="when">${esc(s.when)}</span> ` : ''}${txt(s.heading, story.tr)} ${miniReport('story', at(s.heading))}</h3>
        ${(s.text || []).map((p) => `<p>${txt(p, story.tr)}</p>`).join('')}
      </div>`).join('');
  const people = f('people');
  const peopleHtml = (people.v || []).map((p, i) => `<li><span class="name">${personLink(personFor(entry.id, i), p.name)}</span>${p.role ? ` <span class="hint">${txt(p.role, people.tr)}</span>` : ''}<br>${txt(p.text, people.tr)}</li>`).join('');
  const across = f('acrossRegions');
  const acrossHtml = (across.v || []).map((a) => `
      <div class="region-story">
        <h3><a href="#/region/${a.r}">${esc(regionName(a.r))}</a> ${miniReport('story', at(regionName(a.r)))}</h3>
        <p>${txt(a.text, across.tr)}</p>
      </div>`).join('');
  const how = f('howWeKnow');
  const howHtml = (how.v || []).map((h) => `<li><span class="label-chip label-${esc(h.label)}">${esc(t(`ui.labels.${h.label}`))}</span>${txt(h.text, how.tr)}</li>`).join('');
  const debates = f('debates');
  const debatesHtml = (debates.v || []).map((d) => `<li>${txt(d, debates.tr)}</li>`).join('');
  const tl = f('timeline');
  const tlHtml = (tl.v || []).map((x) => `<li><span class="when">${esc(x.when)}</span>${txt(x.text, tl.tr)}</li>`).join('');
  const goSee = f('goSee');
  const goSeeHtml = (goSee.v || []).map((g) => `<li><span class="name">${esc(g.name)}</span>: ${txt(g.text, goSee.tr)}${g.place && place(g.place) ? ` <a class="hint" href="${mapLink(entry.y, g.place, 6)}">${esc(t('ui.chapter.onMap'))}</a>` : ''}</li>`).join('');
  const readNextHtml = (ev.readNext || []).map((r) => `<li><span class="level-chip">${esc(t(`ui.levels.${r.level}`))}</span>${esc(r.text)}</li>`).join('');
  const relatedHtml = (ev.related || []).map((id) => {
    const r = eventById(id);
    return r ? `<li><span class="when">${esc(r.when)}</span><a href="#/event/${r.id}">${esc(eventTitle(r))}</a></li>` : '';
  }).join('');
  const regionChips = (ev.regions || []).map((r) => `<a class="chip region-chip" href="#/region/${r}">${esc(regionName(r))}</a>`).join('');
  const focus = ev.focus || { year: entry.y, place: entry.place, zoom: 5.5 };
  const mapHref = mapLink(focus.year, focus.place, focus.zoom);

  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article event-article">
          ${header(entry, ch, txt(title.v, title.tr), (tr && tr.when) || ev.when, !!tr)}
          ${regionChips ? `<p class="event-chips">${regionChips}</p>` : ''}
          <div class="notice">${esc(t('ui.event.notVerified'))}</div>
          <details class="sources-inline">
            <summary>${esc(t('ui.chapter.sourcesCount', { n: ev.sources.length }))}</summary>
            <ol>${sourceList(ev.sources, tr && tr.sources)}</ol>
          </details>
          <div class="btn-row">
            <a class="primary-btn" href="${mapHref}">${esc(t('ui.event.seeOnMap'))}</a>
            <button type="button" class="ghost-btn" data-report="chapter" data-where="${esc(at(t('ui.event.whole')))}">${esc(t('ui.report.button'))}</button>
            ${pageTools('event', entry.id)}
          </div>
          ${section(t('ui.chapter.inBrief'), `<p>${txt(f('summary').v, f('summary').tr)}</p>`, at(t('ui.chapter.inBrief')))}
          ${section(t('ui.event.background'), paras('background'), at(t('ui.event.background')), 'background')}
          ${storyHtml ? `<h2 id="story">${esc(t('ui.event.story'))}</h2>${storyHtml}` : ''}
          ${section(t('ui.chapter.people'), peopleHtml && `<ul class="item-list">${peopleHtml}</ul>`, at(t('ui.chapter.people')), 'people')}
          ${section(t('ui.event.aftermath'), paras('aftermath'), at(t('ui.event.aftermath')), 'aftermath')}
          ${acrossHtml ? `<h2 id="across">${esc(t('ui.event.across'))}</h2>${acrossHtml}` : ''}
          ${section(t('ui.chapter.howWeKnow'), howHtml && `<ul class="item-list">${howHtml}</ul>`, at(t('ui.chapter.howWeKnow')), 'how')}
          ${section(t('ui.chapter.debates'), debatesHtml && `<ul class="item-list">${debatesHtml}</ul>`, at(t('ui.chapter.debates')))}
          ${section(t('ui.event.timeline'), tlHtml && `<ul class="item-list">${tlHtml}</ul>`, at(t('ui.event.timeline')))}
          ${section(t('ui.chapter.goSee'), goSeeHtml && `<ul class="item-list">${goSeeHtml}</ul>`, at(t('ui.chapter.goSee')))}
          ${section(t('ui.chapter.readNext'), readNextHtml && `<ul class="item-list">${readNextHtml}</ul>`, at(t('ui.chapter.readNext')))}
          ${relatedHtml ? `<h2>${esc(t('ui.event.related'))}</h2><ul class="item-list">${relatedHtml}</ul>` : ''}
          ${prevNext(entry)}
        </article>
        <aside class="sources-box" aria-labelledby="event-sources-title">
          <h2 id="event-sources-title">${esc(t('ui.chapter.sources'))}</h2>
          <ol>${sourceList(ev.sources, tr && tr.sources)}</ol>
          <div class="box-actions">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.chapter.sources')))}">${esc(t('ui.chapter.reportSource'))}</button>
            <a class="ghost-btn" href="${mapHref}">${esc(t('ui.event.seeOnMap'))}</a>
            <a class="ghost-btn" href="#/chapter/${ch.id}">${esc(t('ui.event.backToChapter'))}</a>
          </div>
          <p class="hint">${esc(t('ui.event.sourcesNote'))}</p>
        </aside>
      </div>
    </div>`;
  applyGlossary(el, JSON.stringify(ev));
  linkNames(el, { year: entry.y });
  return titleText;
}

// Renders the page and returns its title (for document.title), or null for an unknown id.
let renderCount = 0;

// Opens a part of the page (#/event/<id>/step-3, …/aftermath) and highlights it for a moment.
function openPart(el, part) {
  if (!part) return;
  const target = el.querySelector(`[id="${part.replace(/[^a-z0-9-]/g, '')}"]`);
  if (!target) return;
  target.classList.add('part-target');
  requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  setTimeout(() => target.classList.remove('part-target'), 2600);
}

export async function renderEvent(el, id, part) {
  const mine = ++renderCount;
  const entry = eventById(id);
  if (!entry) {
    el.innerHTML = `<div class="page"><h1 class="page-title">${esc(t('ui.event.notFound'))}</h1><p><a href="#/chapters">${esc(t('ui.nav.chapters'))}</a></p></div>`;
    return null;
  }
  const ch = chapterById(entry.chapter);
  if (!entry.written) {
    renderStub(el, entry, ch);
    return plainText(entry.title);
  }
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;
  let data;
  try {
    data = await loadEvent(id, getLang());
  } catch (err) {
    console.error(err);
    if (mine !== renderCount) return null;
    renderStub(el, entry, ch);
    return plainText(entry.title);
  }
  if (mine !== renderCount) return null; // another page was opened while this one loaded
  const title = renderFull(el, entry, ch, data.en, data.tr);
  openPart(el, part);
  return title;
}
