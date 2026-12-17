// The chapter list and the chapter pages, with sources beside every chapter.
import { CONFIG } from './config.js';
import { chapterById, chapters, neighbourChapter, place } from './data.js';
import { chapterField, fmtSpan, fmtYear, getLang, regionName, t, textWithLink, translateLink } from './i18n.js';
import { esc } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

function sourceList(ch) {
  return ch.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('');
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
        <p class="summary">${textWithLink(summary.text, summary.translated)}</p>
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
      <div class="chapter-grid">${cards}</div>
    </div>`;
}

function section(title, body, where) {
  return `<h2>${esc(title)} ${miniReport('claim', where)}</h2>${body}`;
}

export function renderChapter(el, id) {
  const ch = chapterById(id) || chapters()[1];
  const en = getLang() === 'en';
  const title = chapterField(ch, 'title');
  const oneLine = chapterField(ch, 'oneLine');
  const summary = chapterField(ch, 'summary');
  const label = ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
  const at = (part) => `${label} · ${ch.title} · ${part}`;
  const prev = neighbourChapter(ch, -1);
  const next = neighbourChapter(ch, 1);

  const bigPicture = ch.bigPicture.map((p) => `<p>${textWithLink(p, en)}</p>`).join('');
  const regionsHtml = ch.regions.map((s) => `
    <div class="region-story">
      <h3>${esc(regionName(s.r))} ${miniReport('story', at(regionName(s.r)))}</h3>
      <p>${textWithLink(s.text, en)}</p>
    </div>`).join('');
  const tps = ch.turningPoints.map((tp) => {
    const p = tp.place ? place(tp.place) : null;
    const when = en ? tp.when : fmtYear(tp.y);
    const yearLink = tp.y >= CONFIG.minYear ? `<a href="#/map?year=${tp.y}">${esc(when)}</a>` : esc(when);
    return `<li><span class="when">${yearLink}</span>${textWithLink(tp.text, en)}${p ? ` <span class="hint">(${esc(p.n)})</span>` : ''}</li>`;
  }).join('');
  const people = ch.people.map((p) => `<li><span class="name">${esc(p.name)}</span> <span class="hint">${esc(p.when)}</span><br>${textWithLink(p.text, en)}</li>`).join('');
  const how = ch.howWeKnow.map((h) => `<li><span class="label-chip label-${esc(h.label)}">${esc(t(`ui.labels.${h.label}`))}</span>${textWithLink(h.text, en)}</li>`).join('');
  const debates = ch.debates.map((d) => `<li>${textWithLink(d, en)}</li>`).join('');
  const world = ch.world.map((w) => `<li>${textWithLink(w, en)}</li>`).join('');
  const recent = (ch.recent || []).map((r) => `<li><span class="when">${esc(fmtYear(r.y))}</span>${textWithLink(r.text, en)} <a href="${esc(r.url)}" target="_blank" rel="noopener" class="hint">[${esc(t('ui.chapter.source'))}]</a></li>`).join('');
  const readNext = ch.readNext.map((r) => `<li><span class="level-chip">${esc(t(`ui.levels.${r.level}`))}</span>${esc(r.text)}</li>`).join('');
  const goSee = ch.goSee.map((g) => `<li><span class="name">${esc(g.name)}</span>: ${textWithLink(g.text, en)}${g.place ? ` <a class="hint" href="#/map?year=${mapYear(ch)}&place=${esc(g.place)}">${esc(t('ui.chapter.onMap'))}</a>` : ''}</li>`).join('');

  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article">
          <p><a href="#/chapters">← ${esc(t('ui.chapter.backToList'))}</a></p>
          <p class="kicker">${esc(label)} <span class="status-chip">${esc(t('ui.draft'))}</span></p>
          <h1>${textWithLink(title.text, title.translated)}</h1>
          <p class="span">${esc(fmtSpan(ch))}</p>
          <p class="one-line">${textWithLink(oneLine.text, oneLine.translated)}</p>
          <div class="notice">${esc(t('ui.chapter.notVerified'))}</div>
          <details class="sources-inline">
            <summary>${esc(t('ui.chapter.sourcesCount', { n: ch.sources.length }))}</summary>
            <ol>${sourceList(ch)}</ol>
          </details>
          <div class="btn-row">
            <a class="primary-btn" href="#/map?year=${mapYear(ch)}">${esc(t('ui.chapter.showOnMap'))}</a>
            <button type="button" class="ghost-btn" data-report="chapter" data-where="${esc(at(t('ui.chapter.whole')))}">${esc(t('ui.report.button'))}</button>
          </div>
          ${en ? '' : `<p class="tr-note">${esc(t('ui.translate.note'))}</p>`}
          ${section(t('ui.chapter.inBrief'), `<p>${textWithLink(summary.text, summary.translated)}</p>`, at(t('ui.chapter.inBrief')))}
          ${section(t('ui.chapter.bigPicture'), bigPicture, at(t('ui.chapter.bigPicture')))}
          ${section(t('ui.chapter.regions'), regionsHtml, at(t('ui.chapter.regions')))}
          ${section(t('ui.chapter.turningPoints'), `<ul class="item-list">${tps}</ul>`, at(t('ui.chapter.turningPoints')))}
          ${recent ? section(t('ui.chapter.recent'), `<ul class="item-list">${recent}</ul>`, at(t('ui.chapter.recent'))) : ''}
          ${section(t('ui.chapter.people'), `<ul class="item-list">${people}</ul>`, at(t('ui.chapter.people')))}
          ${section(t('ui.chapter.howWeKnow'), `<ul class="item-list">${how}</ul>`, at(t('ui.chapter.howWeKnow')))}
          ${debates ? section(t('ui.chapter.debates'), `<ul class="item-list">${debates}</ul>`, at(t('ui.chapter.debates'))) : ''}
          ${section(t('ui.chapter.world'), `<ul class="item-list">${world}</ul>`, at(t('ui.chapter.world')))}
          ${section(t('ui.chapter.readNext'), `<ul class="item-list">${readNext}</ul>`, at(t('ui.chapter.readNext')))}
          ${section(t('ui.chapter.goSee'), `<ul class="item-list">${goSee}</ul>`, at(t('ui.chapter.goSee')))}
          <nav class="chapter-nav">
            ${prev ? `<a class="ghost-btn" href="#/chapter/${prev.id}">← ${esc(chapterField(prev, 'title').text)}</a>` : '<span></span>'}
            ${next ? `<a class="ghost-btn" href="#/chapter/${next.id}">${esc(chapterField(next, 'title').text)} →</a>` : ''}
          </nav>
        </article>
        <aside class="sources-box" aria-labelledby="sources-title">
          <h2 id="sources-title">${esc(t('ui.chapter.sources'))}</h2>
          <ol>${sourceList(ch)}</ol>
          <div class="box-actions">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.chapter.sources')))}">${esc(t('ui.chapter.reportSource'))}</button>
            <a class="ghost-btn" href="#/map?year=${mapYear(ch)}">${esc(t('ui.chapter.showOnMap'))}</a>
          </div>
          <p class="hint">${esc(t('ui.chapter.sourcesNote'))}</p>
        </aside>
      </div>
    </div>`;
  if (!en) {
    // The whole chapter can also be opened in Google Translate in one go.
    const all = [summary.text, ...ch.bigPicture, ...ch.regions.map((r) => r.text)].join('\n\n');
    const note = el.querySelector('.tr-note');
    if (note) note.insertAdjacentHTML('beforeend', translateLink(all));
  }
  return ch;
}
