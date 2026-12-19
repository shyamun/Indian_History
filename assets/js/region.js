// Region pages: #/region/<id>. One region's whole story in order: its part of every chapter,
// its events and its rulers, so the south, the east and the northeast each read as one history.
import { CONFIG } from './config.js';
import { chapters, dynastiesIn, dynastyPageOf, events, regions } from './data.js';
import { chapterField, chapterTr, dynastyName, eventTitle, fmtSpan, fmtYear, getLang, regionName, t, trHtml, trText } from './i18n.js';
import { linkNames } from './names.js';
import { esc } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

function chapterLabel(ch) {
  return ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
}

function sourceList(ch) {
  const tr = chapterTr(ch).sources || [];
  return ch.sources.map((s, i) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(trText(s.title, tr[i] && tr[i].title).text)}</a></li>`).join('');
}

// Links to every core region, for the chapter list and the foot of each region page.
export function regionLinks(current) {
  return regions(false).map((r) => (r.id === current
    ? `<span class="chip region-chip current">${esc(regionName(r.id, r.name))}</span>`
    : `<a class="chip region-chip" href="#/region/${r.id}">${esc(regionName(r.id, r.name))}</a>`)).join(' ');
}

export function renderRegion(el, id) {
  const region = regions(true).find((r) => r.id === id);
  if (!region) {
    el.innerHTML = `<div class="page"><h1 class="page-title">${esc(t('ui.region.notFound'))}</h1><p class="region-links">${regionLinks()}</p></div>`;
    return null;
  }
  const name = regionName(region.id, region.name);
  const lang = getLang();
  const today = (region.todayTr && region.todayTr[lang]) || region.today;
  const at = (part) => `${t('ui.region.kicker')} · ${region.name} · ${part}`;

  const sections = chapters().map((ch) => {
    const tr = chapterTr(ch);
    const parts = (ch.regions || []).map((s, i) => ({ s, i })).filter((x) => x.s.r === id);
    const evs = events().filter((e) => e.chapter === ch.id && e.written && (e.regions || []).includes(id));
    if (!parts.length && !evs.length) return '';
    const texts = parts.map(({ s, i }) => `<p>${trHtml(s.text, tr.regions && tr.regions[i] && tr.regions[i].text)}</p>`).join('');
    const evHtml = evs.length
      ? `<ul class="item-list region-events">${evs.map((e) => `<li><span class="when">${esc(e.when)}</span><a href="#/event/${e.id}">${esc(eventTitle(e))}</a></li>`).join('')}</ul>`
      : '';
    const title = chapterField(ch, 'title').text;
    return `
      <section class="region-chapter">
        <h2><a href="#/chapter/${ch.id}">${esc(chapterLabel(ch))}: ${esc(title)}</a> ${miniReport('story', at(`${chapterLabel(ch)}: ${ch.title}`))}</h2>
        <p class="hint">${esc(fmtSpan(ch))} · <a href="#/map?year=${Math.max(ch.from, CONFIG.minYear)}">${esc(t('ui.chapters.map'))}</a></p>
        ${texts}
        ${evHtml}
        <details class="sources-inline">
          <summary>${esc(t('ui.chapter.sourcesCount', { n: ch.sources.length }))}</summary>
          <ol>${sourceList(ch)}</ol>
        </details>
      </section>`;
  }).join('');

  const rulers = dynastiesIn(id).slice().sort((a, b) => a.f - b.f);
  const rulersHtml = rulers.map((d) => {
    const mid = Math.round((Math.max(d.f, CONFIG.minYear) + Math.max(d.t, CONFIG.minYear)) / 2);
    const page = dynastyPageOf(d);
    return `<li><span class="when">${esc(fmtYear(d.f))} – ${esc(fmtYear(d.t))}</span><a href="${page ? `#/dynasty/${page.id}` : `#/map?year=${mid}`}">${esc(dynastyName(d))}</a></li>`;
  }).join('');

  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article region-article">
          <nav class="breadcrumb" aria-label="${esc(t('ui.event.breadcrumb'))}">
            <a href="#/chapters">${esc(t('ui.nav.chapters'))}</a> › <span>${esc(name)}</span>
          </nav>
          <p class="kicker">${esc(t('ui.region.kicker'))} <span class="status-chip">${esc(t('ui.draft'))}</span></p>
          <h1>${esc(name)}</h1>
          <p class="one-line">${esc(t('ui.region.today', { today }))}</p>
          <div class="notice">${esc(t('ui.region.note'))}</div>
          <div class="btn-row">
            <button type="button" class="ghost-btn" data-report="story" data-where="${esc(at(t('ui.event.whole')))}">${esc(t('ui.report.button'))}</button>
          </div>
          ${sections || `<p>${esc(t('ui.region.empty'))}</p>`}
          <h2>${esc(t('ui.region.others'))}</h2>
          <p class="region-links">${regionLinks(id)}</p>
        </article>
        <aside class="sources-box">
          <h2>${esc(t('ui.region.rulers'))} ${miniReport('claim', at(t('ui.region.rulers')))}</h2>
          <ul class="item-list">${rulersHtml}</ul>
          <p class="hint">${esc(t('ui.region.rulersNote'))}</p>
        </aside>
      </div>
    </div>`;
  linkNames(el);
  return name;
}
