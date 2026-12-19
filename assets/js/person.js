// People pages: #/people (everyone, in order of time) and #/person/<id> (one person).
// A person page puts together what the chapters and event pages say about one person,
// in the reader's language, with links back to those pages and their sources.
// The list of people and where they appear is built by tools/build_people.py.
import { chapterById, eventById, loadEvent, people, personById, place } from './data.js';
import { chapterField, chapterTr, eventTitle, fmtYear, getLang, localText, personName, personWhen, placeLabel, regionName, t, trText } from './i18n.js';
import { esc } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

function chapterLabel(ch) {
  return ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
}

// Link a person's name to their page (used by chapter and event pages).
export function personLink(id, label) {
  return id ? `<a class="person-link" href="#/person/${esc(id)}">${esc(label)}</a>` : esc(label);
}

export function renderPeopleList(el) {
  const rows = people().map((p) => `
      <li data-name="${esc(`${p.name} ${personName(p)}`.toLowerCase())}">
        <span class="when">${esc(fmtYear(p.y || 1))}</span>
        <a href="#/person/${esc(p.id)}">${esc(personName(p))}</a>
        ${personWhen(p) ? `<span class="hint">${esc(personWhen(p))}</span>` : ''}
      </li>`).join('');
  el.innerHTML = `
    <div class="page">
      <nav class="breadcrumb" aria-label="${esc(t('ui.event.breadcrumb'))}">
        <a href="#/chapters">${esc(t('ui.nav.chapters'))}</a> › <span>${esc(t('ui.person.list'))}</span>
      </nav>
      <h1 class="page-title">${esc(t('ui.person.list'))} <span class="status-chip">${esc(t('ui.draft'))}</span></h1>
      <p class="page-intro">${esc(t('ui.person.listIntro', { n: people().length }))}</p>
      <p><label class="people-filter"><span>${esc(t('ui.person.filter'))}</span>
        <input type="search" id="people-filter" autocomplete="off"></label></p>
      <ul class="item-list people-list" id="people-list">${rows}</ul>
    </div>`;
  const input = el.querySelector('#people-filter');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    el.querySelectorAll('#people-list li').forEach((li) => { li.hidden = q !== '' && !li.dataset.name.includes(q); });
  });
}

let renderCount = 0;

export async function renderPerson(el, id) {
  const mine = ++renderCount;
  const p = personById(id);
  if (!p) {
    el.innerHTML = `<div class="page"><h1 class="page-title">${esc(t('ui.person.notFound'))}</h1><p><a href="#/people">${esc(t('ui.person.list'))}</a></p></div>`;
    return null;
  }
  const lang = getLang();
  const name = personName(p);
  const at = (part) => `${t('ui.person.kicker')} · ${p.name} · ${part}`;
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;

  // What the chapters say.
  const sources = new Map();
  const addSources = (list, tr) => (list || []).forEach((s, i) => {
    if (!sources.has(s.url)) sources.set(s.url, { title: (tr && tr[i] && tr[i].title) || s.title, url: s.url, unverified: s.unverified });
  });
  const chapterBlocks = (p.chapters || []).map(([cid, i]) => {
    const ch = chapterById(cid);
    if (!ch || !ch.people[i]) return '';
    const tr = chapterTr(ch);
    const x = (tr.people && tr.people[i]) || {};
    const text = trText(ch.people[i].text, x.text);
    addSources(ch.sources, tr.sources);
    return `<div class="person-part">
        <h3><a href="#/chapter/${cid}">${esc(chapterLabel(ch))}: ${esc(chapterField(ch, 'title').text)}</a> ${miniReport('claim', at(`${chapterLabel(ch)}: ${ch.title}`))}</h3>
        <p>${localText(text.text, text.translated)}</p>
      </div>`;
  }).join('');

  // What the event pages say (each event file is loaded once and kept).
  const evBlocks = await Promise.all((p.events || []).map(async ([eid, i]) => {
    const entry = eventById(eid);
    if (!entry) return '';
    let data;
    try {
      data = await loadEvent(eid, lang);
    } catch (err) {
      console.warn(err);
      return '';
    }
    const en = data.en && data.en.people && data.en.people[i];
    if (!en) return '';
    const tr = data.tr && data.tr.people && data.tr.people[i];
    const ok = lang === 'en' || !!tr;
    addSources(data.en.sources, data.tr && data.tr.sources);
    const role = (tr && tr.role) || en.role;
    return `<div class="person-part">
        <h3><span class="when">${esc(entry.when)}</span> <a href="#/event/${eid}">${esc(eventTitle(entry))}</a> ${miniReport('claim', at(entry.title))}</h3>
        ${role ? `<p class="hint">${localText(role, ok)}</p>` : ''}
        <p>${localText((tr && tr.text) || en.text, ok)}</p>
      </div>`;
  }));
  if (mine !== renderCount) return null;

  const places = (p.places || []).map((pid) => place(pid)).filter(Boolean)
    .map((pl) => `<a class="chip place-chip" href="#/map?year=${p.y || 1}&place=${pl.id}&zoom=6">${esc(placeLabel(pl))}</a>`).join(' ');
  const regionChips = (p.regions || []).map((r) => `<a class="chip region-chip" href="#/region/${r}">${esc(regionName(r))}</a>`).join(' ');
  const srcList = [...sources.values()].map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>${s.unverified ? ` <span class="hint">(${esc(t('ui.event.unverified'))})</span>` : ''}</li>`).join('');
  const translated = lang !== 'en' && !!(p.names && p.names[lang]);

  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article person-article">
          <nav class="breadcrumb" aria-label="${esc(t('ui.event.breadcrumb'))}">
            <a href="#/chapters">${esc(t('ui.nav.chapters'))}</a> › <a href="#/people">${esc(t('ui.person.list'))}</a> › <span>${esc(name)}</span>
          </nav>
          <p class="kicker">${esc(t('ui.person.kicker'))} <span class="status-chip">${esc(t('ui.draft'))}</span>${translated ? ` <span class="status-chip">${esc(t('ui.draftTranslation'))}</span>` : ''}</p>
          <h1>${esc(name)}</h1>
          ${personWhen(p) ? `<p class="one-line">${esc(personWhen(p))}</p>` : ''}
          ${regionChips || places ? `<p class="event-chips">${regionChips} ${places}</p>` : ''}
          <div class="notice">${esc(t('ui.person.note'))}</div>
          <details class="sources-inline">
            <summary>${esc(t('ui.chapter.sourcesCount', { n: sources.size }))}</summary>
            <ol>${srcList}</ol>
          </details>
          <div class="btn-row">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.event.whole')))}">${esc(t('ui.report.button'))}</button>
          </div>
          ${chapterBlocks ? `<h2>${esc(t('ui.person.chapters'))}</h2>${chapterBlocks}` : ''}
          ${evBlocks.join('') ? `<h2>${esc(t('ui.person.events'))}</h2>${evBlocks.join('')}` : ''}
          <p><a class="ghost-btn" href="#/people">${esc(t('ui.person.all'))}</a></p>
        </article>
        <aside class="sources-box">
          <h2>${esc(t('ui.chapter.sources'))}</h2>
          <ol>${srcList}</ol>
          <div class="box-actions">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.chapter.sources')))}">${esc(t('ui.chapter.reportSource'))}</button>
          </div>
          <p class="hint">${esc(t('ui.person.sourcesNote'))}</p>
        </aside>
      </div>
    </div>`;
  return name;
}
