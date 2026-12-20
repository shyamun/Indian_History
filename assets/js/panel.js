// The brief panel beside (desktop) or under (phone) the map.
// The chapter part is rebuilt only when the chapter or language changes;
// the year, the regions list and the turning-point highlight update on every year.
import { chapterForYear, connectedAt, dynastiesAt, dynastyPageOf, regions } from './data.js';
import { chapterField, chapterTr, fmtSpan, fmtYear, dynastyName, getLang, localText, pick, regionName, t, trHtml } from './i18n.js';
import { linkNames } from './names.js';
import { esc } from './util.js';

let built = { chapter: null, lang: null };

// A power's name, linked to its story in the Dynasties & groups tab when it has one.
function powerName(d) {
  const page = dynastyPageOf(d);
  return page ? `<a class="person-link" href="#/dynasty/${page.id}">${esc(dynastyName(d))}</a>` : esc(dynastyName(d));
}

function regionRows(list, y) {
  return list.map((r) => {
    const ds = dynastiesAt(r.id, y);
    const powers = ds.length
      ? ds.map((d) => `<span class="region-swatch"></span>${powerName(d)}`).join('<br>')
      : `<span class="none">${esc(t('ui.panel.noPower'))}</span>`;
    return `<li><a class="region-name" href="#/region/${r.id}">${esc(regionName(r.id, r.name))}</a><span class="powers">${powers}</span></li>`;
  }).join('');
}

// Outside powers with a direct link to India in this year, each with its one-line connection.
function connectedRows(y) {
  const list = connectedAt(y);
  if (!list.length) return `<li><span class="none">${esc(t('ui.panel.noConnected'))}</span></li>`;
  return list.map((d) => {
    const link = pick(d.link);
    return `<li class="connected"><span class="region-name"><i>${esc(dynastyName(d))}</i></span><span class="powers">${localText(link.text, link.translated)}</span></li>`;
  }).join('');
}

function buildChapterPart(el, ch) {
  const title = chapterField(ch, 'title');
  const oneLine = chapterField(ch, 'oneLine');
  const summary = chapterField(ch, 'summary');
  const where = `${t('ui.panel.chapter', { n: ch.num })} · ${title.text}`;
  const tr = chapterTr(ch);
  const stories = ch.regions.map((s, i) => `
      <div class="story">
        <h4><a href="#/region/${s.r}">${esc(regionName(s.r))}</a></h4>
        <p>${trHtml(s.text, ((tr.regions || [])[i] || {}).text)}</p>
      </div>`);
  const firstStories = stories.slice(0, 3).join('');
  const moreStories = stories.length > 3
    ? `<details class="more"><summary>${esc(t('ui.panel.moreRegions', { n: stories.length - 3 }))}</summary>${stories.slice(3).join('')}</details>`
    : '';
  const tps = ch.turningPoints.map((tp, i) => `
      <li data-year="${tp.y}" data-tp="${i}"${tp.place ? ` data-place="${esc(tp.place)}"` : ''} tabindex="0" role="button">
        <span class="tp-when">${esc(getLang() === 'en' ? tp.when : fmtYear(tp.y))}</span>
        <span>${trHtml(tp.text, ((tr.turningPoints || [])[i] || {}).text)}${tp.event ? ` <a class="tp-read" href="#/event/${esc(tp.event)}">${esc(t('ui.panel.read'))}</a>` : ''}${!tp.event && tp.fs ? ` <a class="tp-read" href="#/freedom/${esc(tp.fs)}">${esc(t('ui.panel.read'))}</a>` : ''}</span>
      </li>`).join('');

  el.innerHTML = `
    <p class="panel-year" id="panel-year"></p>
    <p class="panel-chapter-meta">${esc(t('ui.panel.chapter', { n: ch.num }))} · ${esc(fmtSpan(ch))} <span class="status-chip">${esc(t('ui.draft'))}</span></p>
    <h2 class="panel-chapter-title">${localText(title.text, title.translated)}</h2>
    <p class="one-line">${localText(oneLine.text, oneLine.translated)}</p>
    <p class="summary" id="panel-summary">${localText(summary.text, summary.translated)}</p>
    <div class="btn-row">
      <a class="primary-btn" href="#/chapter/${ch.id}">${esc(t('ui.panel.readChapter'))}</a>
      <button type="button" class="ghost-btn" data-report="chapter" data-where="${esc(where)}">${esc(t('ui.report.button'))}</button>
    </div>

    <h3 class="section-title" id="panel-across-title"></h3>
    <ul class="across" id="panel-across"></ul>
    <details class="more">
      <summary>${esc(t('ui.panel.connected'))} (<span id="panel-connected-n">0</span>)</summary>
      <ul class="across connected-list" id="panel-connected"></ul>
    </details>

    <h3 class="section-title">${esc(t('ui.panel.happening'))}</h3>
    ${firstStories}${moreStories}

    <h3 class="section-title">${esc(t('ui.panel.turningPoints'))}</h3>
    <ul class="tp-list" id="panel-tps">${tps}</ul>

    <h3 class="section-title">${esc(t('ui.panel.mapKey'))}</h3>
    <div class="legend">
      <span><i style="background:rgba(192,97,74,0.45)"></i>${esc(t('ui.panel.keyCore'))}</span>
      <span><i style="background:linear-gradient(90deg, rgba(192,97,74,0.45), rgba(192,97,74,0))"></i>${esc(t('ui.panel.keyEdge'))}</span>
      <span><i style="background:rgba(91,120,176,0.55)"></i>${esc(t('ui.panel.keyOverlap'))}</span>
      <span><i class="key-connected"></i><em>${esc(t('ui.panel.keyConnected'))}</em></span>
    </div>
    <p class="panel-foot">${esc(t('ui.panel.mapNote'))}</p>`;
  built = { chapter: ch.id, lang: getLang() };
  linkNames(el, { year: Math.round((ch.from + ch.to) / 2), root: el.querySelector('#panel-summary') });
}

// Returns the id of the place linked to the turning point nearest the year (for the map).
export function renderBrief(el, y) {
  const ch = chapterForYear(y);
  if (built.chapter !== ch.id || built.lang !== getLang()) buildChapterPart(el, ch);
  el.querySelector('#panel-year').textContent = fmtYear(y);
  el.querySelector('#panel-across-title').textContent = t('ui.panel.across', { year: fmtYear(y) });
  el.querySelector('#panel-across').innerHTML = regionRows(regions(false), y);
  el.querySelector('#panel-connected').innerHTML = connectedRows(y);
  el.querySelector('#panel-connected-n').textContent = connectedAt(y).length;

  let nearest = null;
  let best = Infinity;
  ch.turningPoints.forEach((tp, i) => {
    const d = Math.abs(tp.y - y);
    if (tp.y <= y + 2 && d < best) { best = d; nearest = i; }
  });
  el.querySelectorAll('#panel-tps li').forEach((li) => li.classList.toggle('near', Number(li.dataset.tp) === nearest));
  return { chapter: ch, highlightPlace: nearest !== null ? ch.turningPoints[nearest].place || null : null };
}

export function resetBrief() {
  built = { chapter: null, lang: null };
}
