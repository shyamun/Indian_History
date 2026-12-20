// The chapter list and the chapter pages, with sources beside every chapter.
import { CONFIG } from './config.js';
import { chapterById, chapters, dynastyPages, eventById, eventsOfChapter, neighbourChapter, personById, personFor, place } from './data.js';
import { dynastyStrip } from './dynasty.js';
import { chapterField, chapterTr, eventTitle, fmtSpan, fmtYear, getLang, placeLabel, plainText, regionName, t, localText, trHtml, trText } from './i18n.js';
import { applyGlossary } from './glossary.js';
import { linkNames } from './names.js';
import { pageTools, readerHome } from './reader.js';
import { peopleStrip, personLink } from './person.js';
import { regionLinks } from './region.js';
import { esc } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

function sourceList(ch) {
  const tr = chapterTr(ch).sources || [];
  return ch.sources.map((s, i) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(trText(s.title, tr[i] && tr[i].title).text)}</a></li>`).join('');
}

function mapYear(ch) {
  return ch.id === 'ch00' ? CONFIG.minYear : Math.max(ch.from, CONFIG.minYear);
}

export function renderChapterList(el) {
  const cards = chapters().map((ch) => {
    const title = chapterField(ch, 'title');
    const summary = chapterField(ch, 'summary');
    const label = ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
    return `
      <article class="chapter-card">
        <span class="num">${esc(label)} <span class="status-chip">${esc(t('ui.draft'))}</span></span>
        <h2><a href="#/chapter/${ch.id}">${esc(title.text)}</a></h2>
        <span class="span">${esc(fmtSpan(ch))}</span>
        <p class="summary">${localText(summary.text, summary.translated)}</p>
        <div class="card-actions">
          <a class="primary-btn" href="#/chapter/${ch.id}">${esc(t('ui.chapters.read'))}</a>
          <a class="ghost-btn" href="#/map?year=${mapYear(ch)}">${esc(t('ui.chapters.map'))}</a>
        </div>
        <details class="more">
          <summary>${esc(t('ui.chapter.sourcesCount', { n: ch.sources.length }))}</summary>
          <ol>${sourceList(ch)}</ol>
        </details>
      </article>`;
  }).join('');
  el.innerHTML = `
    <div class="page">
      <h1 class="page-title">${esc(t('ui.chapters.title'))}</h1>
      <p class="page-intro">${esc(t('ui.chapters.intro'))}</p>
      ${readerHome()}
      <div class="chapter-grid">${cards}</div>
      <section class="by-region">
        <h2>${esc(t('ui.region.byRegion'))}</h2>
        <p class="hint">${esc(t('ui.region.byRegionNote'))}</p>
        <p class="region-links">${regionLinks()}</p>
        <p><a class="ghost-btn" href="#/state">${esc(t('ui.state.open'))}</a> <a class="ghost-btn" href="#/glossary">${esc(t('ui.gloss.list'))}</a> <a class="ghost-btn" href="#/people">${esc(t('ui.person.list'))}</a> <a class="ghost-btn" href="#/dynasties">${esc(t('ui.dynasty.list'))}</a></p>
      </section>
    </div>`;
}

function section(title, body, where) {
  return `<h2>${esc(title)} ${miniReport('claim', where)}</h2>${body}`;
}

// The event ids linked in some text ([[event:id|…]] or [[event:id#part|…]]), in order, without repeats.
function linkedEvents(texts) {
  const ids = [];
  for (const text of texts) {
    for (const m of String(text || '').matchAll(/\[\[event:([a-z0-9-]+)/g)) if (!ids.includes(m[1])) ids.push(m[1]);
  }
  return ids;
}

// Everyone the chapter lists or links, in order of time (for the portraits on its first page).
function peopleOfChapter(ch) {
  const ids = ch.people.map((p, i) => personFor(ch.id, i));
  for (const pg of ch.pages || []) {
    for (const text of pg.body || []) for (const m of text.matchAll(/\[\[person:([a-z0-9-]+)/g)) ids.push(m[1]);
  }
  return [...new Set(ids)].map((id) => id && personById(id)).filter(Boolean).sort((a, b) => a.y - b.y);
}

function eventItem(e) {
  const when = getLang() === 'en' ? e.when : fmtYear(e.y);
  return `<li><span class="when">${esc(when)}</span><a href="#/event/${e.id}">${esc(eventTitle(e))}</a></li>`;
}

// Page links: ← Previous · 1 2 3 … · Next →
function pager(ch, n, total, pages, where) {
  const href = (k) => `#/chapter/${ch.id}${k > 1 ? `/${k}` : ''}`;
  const nums = pages.map((p, i) => {
    const k = i + 1;
    return k === n
      ? `<span class="pager-num current" aria-current="page" title="${esc(p.title)}">${k}</span>`
      : `<a class="pager-num" href="${href(k)}" title="${esc(p.title)}">${k}</a>`;
  }).join('');
  return `
    <nav class="pager pager-${where}" aria-label="${esc(t('ui.chapter.pages'))}">
      ${n > 1 ? `<a class="ghost-btn pager-prev" href="${href(n - 1)}" rel="prev">← ${esc(t('ui.chapter.prevPage'))}</a>` : '<span class="pager-prev"></span>'}
      <span class="pager-nums">${nums}</span>
      <span class="pager-status">${esc(t('ui.chapter.page', { n, total }))}</span>
      ${n < total ? `<a class="ghost-btn pager-next" href="${href(n + 1)}" rel="next">${esc(t('ui.chapter.nextPage'))} →</a>` : '<span class="pager-next"></span>'}
    </nav>`;
}

// Chapters are read page by page (#/chapter/ch11/3):
//   1 overview · 2…k story pages (the chapter's "pages") · across the regions · people, evidence and reading.
export function renderChapter(el, id, pageArg) {
  const ch = chapterById(id) || chapters()[1];
  const en = getLang() === 'en';
  const title = chapterField(ch, 'title');
  const oneLine = chapterField(ch, 'oneLine');
  const summary = chapterField(ch, 'summary');
  const label = ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
  const at = (part) => `${label} · ${ch.title} · ${part}`;
  const prev = neighbourChapter(ch, -1);
  const next = neighbourChapter(ch, 1);

  const tr = chapterTr(ch);
  const at$ = (key, i) => (tr[key] && tr[key][i]) || {};
  const bigPicture = ch.bigPicture.map((p, i) => `<p>${trHtml(p, (tr.bigPicture || [])[i])}</p>`).join('');
  const regionsHtml = ch.regions.map((s, i) => `
    <div class="region-story">
      <h3><a href="#/region/${s.r}">${esc(regionName(s.r))}</a> ${miniReport('story', at(regionName(s.r)))}</h3>
      <p>${trHtml(s.text, at$('regions', i).text)}</p>
    </div>`).join('');
  const tps = ch.turningPoints.map((tp, i) => {
    const p = tp.place ? place(tp.place) : null;
    const when = en ? tp.when : fmtYear(tp.y);
    const yearLink = tp.y >= CONFIG.minYear ? `<a href="#/map?year=${tp.y}">${esc(when)}</a>` : esc(when);
    const read = tp.event ? ` <a class="read-event" href="#/event/${esc(tp.event)}">${esc(t('ui.chapter.readStory'))} →</a>`
      : tp.fs ? ` <a class="read-event" href="#/freedom/${esc(tp.fs)}">${esc(t('ui.chapter.readStory'))} →</a>` : '';
    return `<li><span class="when">${yearLink}</span>${trHtml(tp.text, at$('turningPoints', i).text)}${p ? ` <span class="hint">(${esc(placeLabel(p))})</span>` : ''}${read}</li>`;
  }).join('');
  const people = ch.people.map((p, i) => {
    const x = at$('people', i);
    return `<li><span class="name">${personLink(personFor(ch.id, i), x.name || p.name)}</span> <span class="hint">${esc(x.when || p.when)}</span><br>${trHtml(p.text, x.text)}</li>`;
  }).join('');
  const how = ch.howWeKnow.map((h, i) => `<li><span class="label-chip label-${esc(h.label)}">${esc(t(`ui.labels.${h.label}`))}</span>${trHtml(h.text, at$('howWeKnow', i).text)}</li>`).join('');
  const debates = ch.debates.map((d, i) => `<li>${trHtml(d, (tr.debates || [])[i])}</li>`).join('');
  // Only links between India and the outside world: trade, missions, invasions, ideas going out and coming in.
  const connections = (ch.connections || []).map((w, i) => `<li>${trHtml(w, (tr.connections || [])[i])}</li>`).join('');
  const recent = (ch.recent || []).map((r, i) => `<li><span class="when">${esc(fmtYear(r.y))}</span>${trHtml(r.text, at$('recent', i).text)} <a href="${esc(r.url)}" target="_blank" rel="noopener" class="hint">[${esc(t('ui.chapter.source'))}]</a></li>`).join('');
  // Book titles stay in their original language; a translated note may follow.
  const readNext = ch.readNext.map((r, i) => {
    const note = at$('readNext', i).note;
    return `<li><span class="level-chip">${esc(t(`ui.levels.${r.level}`))}</span>${esc(r.text)}${note ? ` <span class="hint">${esc(note)}</span>` : ''}</li>`;
  }).join('');
  const goSee = ch.goSee.map((g, i) => {
    const x = at$('goSee', i);
    return `<li><span class="name">${esc(x.name || g.name)}</span>: ${trHtml(g.text, x.text)}${g.place ? ` <a class="hint" href="#/map?year=${mapYear(ch)}&place=${esc(g.place)}">${esc(t('ui.chapter.onMap'))}</a>` : ''}</li>`;
  }).join('');

  // ----- The pages -----
  const chEvents = eventsOfChapter(ch.id).slice().sort((a, b) => a.y - b.y);
  const chPeople = peopleOfChapter(ch);
  const chDynasties = dynastyPages().filter((d) => (d.chapters || []).includes(ch.id));
  const trPages = tr.pages || [];
  const story = (ch.pages || []).map((p, i) => {
    const x = trPages[i] || {};
    const ptitle = trText(p.title, x.title);
    const body = (p.body || []).map((para, j) => `<p>${trHtml(para, (x.body || [])[j])}</p>`).join('');
    const onPage = linkedEvents(p.body).map(eventById).filter(Boolean);
    return {
      title: plainText(ptitle.text),
      when: x.when || p.when || '',
      html: `
        <h2 class="story-page-title">${localText(ptitle.text, ptitle.translated)} ${miniReport('story', at(p.title))}</h2>
        ${p.when ? `<p class="span">${esc(x.when || p.when)}</p>` : ''}
        <div class="story-page">${body}</div>
        ${onPage.length ? `<aside class="events-on-page"><h3>${esc(t('ui.chapter.eventsOnPage'))}</h3><ul class="item-list">${onPage.map(eventItem).join('')}</ul></aside>` : ''}`
    };
  });
  const pages = [{ title: t('ui.chapter.overview'), html: '' }, ...story,
    { title: t('ui.chapter.acrossRegions'), html: '' }, { title: t('ui.chapter.notesPage'), html: '' }];
  const total = pages.length;
  let n = parseInt(pageArg, 10);
  if (!(n >= 1 && n <= total)) n = 1;
  const toc = pages.map((p, i) => `<li>${i + 1 === 1 ? `<strong>${esc(p.title)}</strong>` : `<a href="#/chapter/${ch.id}/${i + 1}">${esc(p.title)}</a>`}${p.when ? ` <span class="hint">${esc(p.when)}</span>` : ''}</li>`).join('');
  pages[0].html = `
    ${section(t('ui.chapter.inBrief'), `<p>${localText(summary.text, summary.translated)}</p>`, at(t('ui.chapter.inBrief')))}
    ${section(t('ui.chapter.bigPicture'), bigPicture, at(t('ui.chapter.bigPicture')))}
    <h2>${esc(t('ui.chapter.pages'))}</h2>
    <ol class="page-toc">${toc}</ol>
    ${story.length ? '' : `<p class="notice">${esc(t('ui.chapter.morePagesSoon'))}</p>`}
    ${chEvents.length ? `<h2>${esc(t('ui.chapter.eventsInChapter'))}</h2><ul class="item-list">${chEvents.map(eventItem).join('')}</ul>` : ''}
    ${chPeople.length ? `<h2>${esc(t('ui.person.chapterPeople'))}</h2>${peopleStrip(chPeople)}` : ''}
    ${chDynasties.length ? `<h2>${esc(t('ui.dynasty.inChapter'))}</h2>${dynastyStrip(chDynasties)}` : ''}
    ${ch.id === 'ch10' || ch.id === 'ch11' ? `<p class="freedom-link"><a class="ghost-btn" href="#/freedom">${esc(t('ui.freedom.more'))} →</a></p>` : ''}`;
  pages[total - 2].html = `
    ${section(t('ui.chapter.regions'), regionsHtml, at(t('ui.chapter.regions')))}
    ${section(t('ui.chapter.turningPoints'), `<ul class="item-list">${tps}</ul>`, at(t('ui.chapter.turningPoints')))}
    ${recent ? section(t('ui.chapter.recent'), `<ul class="item-list">${recent}</ul>`, at(t('ui.chapter.recent'))) : ''}`;
  pages[total - 1].html = `
    ${section(t('ui.chapter.people'), `<ul class="item-list">${people}</ul>`, at(t('ui.chapter.people')))}
    ${section(t('ui.chapter.howWeKnow'), `<ul class="item-list">${how}</ul>`, at(t('ui.chapter.howWeKnow')))}
    ${debates ? section(t('ui.chapter.debates'), `<ul class="item-list">${debates}</ul>`, at(t('ui.chapter.debates'))) : ''}
    ${connections ? section(t('ui.chapter.world'), `<ul class="item-list">${connections}</ul>`, at(t('ui.chapter.world'))) : ''}
    ${section(t('ui.chapter.readNext'), `<ul class="item-list">${readNext}</ul>`, at(t('ui.chapter.readNext')))}
    ${section(t('ui.chapter.goSee'), `<ul class="item-list">${goSee}</ul>`, at(t('ui.chapter.goSee')))}`;
  const page = pages[n - 1];
  const nextPage = n < total ? pages[n] : null;

  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article">
          <p><a href="#/chapters">← ${esc(t('ui.chapter.backToList'))}</a></p>
          <p class="kicker">${esc(label)} <span class="status-chip">${esc(t('ui.draft'))}</span>${Object.keys(tr).length ? ` <span class="status-chip">${esc(t('ui.draftTranslation'))}</span>` : ''}</p>
          <h1>${localText(title.text, title.translated)}</h1>
          <p class="span">${esc(fmtSpan(ch))}</p>
          ${n === 1 ? `<p class="one-line">${localText(oneLine.text, oneLine.translated)}</p>
          <div class="notice">${esc(t('ui.chapter.notVerified'))}</div>` : ''}
          <details class="sources-inline">
            <summary>${esc(t('ui.chapter.sourcesCount', { n: ch.sources.length }))}</summary>
            <ol>${sourceList(ch)}</ol>
          </details>
          <div class="btn-row">
            <a class="primary-btn" href="#/map?year=${mapYear(ch)}">${esc(t('ui.chapter.showOnMap'))}</a>
            <button type="button" class="ghost-btn" data-report="chapter" data-where="${esc(at(`${t('ui.chapter.page', { n, total })} · ${page.title}`))}">${esc(t('ui.report.button'))}</button>
            ${pageTools('chapter', ch.id)}
          </div>
          ${pager(ch, n, total, pages, 'top')}
          <div class="chapter-page" data-page="${n}">${page.html}</div>
          ${nextPage ? `<p class="continue"><a class="primary-btn" href="#/chapter/${ch.id}/${n + 1}">${esc(t('ui.chapter.continue', { title: nextPage.title }))} →</a></p>` : ''}
          ${pager(ch, n, total, pages, 'bottom')}
          ${n === total ? `<nav class="chapter-nav">
            ${prev ? `<a class="ghost-btn" href="#/chapter/${prev.id}">← ${esc(chapterField(prev, 'title').text)}</a>` : '<span></span>'}
            ${next ? `<a class="ghost-btn" href="#/chapter/${next.id}">${esc(chapterField(next, 'title').text)} →</a>` : ''}
          </nav>` : ''}
        </article>
        <aside class="sources-box" aria-labelledby="sources-title">
          <h2 id="sources-title">${esc(t('ui.chapter.sources'))}</h2>
          <ol>${sourceList(ch)}</ol>
          <div class="box-actions">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.chapter.sources')))}">${esc(t('ui.chapter.reportSource'))}</button>
            <a class="ghost-btn" href="#/map?year=${mapYear(ch)}">${esc(t('ui.chapter.showOnMap'))}</a>
          </div>
          <h3 class="toc-title">${esc(t('ui.chapter.pages'))}</h3>
          <ol class="page-toc side">${pages.map((p, i) => `<li>${i + 1 === n ? `<strong>${esc(p.title)}</strong>` : `<a href="#/chapter/${ch.id}${i ? `/${i + 1}` : ''}">${esc(p.title)}</a>`}</li>`).join('')}</ol>
          <p class="hint">${esc(t('ui.chapter.sourcesNote'))}</p>
        </aside>
      </div>
    </div>`;
  applyGlossary(el, JSON.stringify(ch));
  linkNames(el, { year: Math.round((ch.from + ch.to) / 2) });
  return ch;
}
