// The great timeline: one lane per region, one bar per ruling power.
// Reading down a column shows who ruled where at the same moment.
import { CONFIG } from './config.js';
import { dynastiesIn, dynastyPageOf, mainChapters, regions } from './data.js';
import { chapterField, dynastyName, fmtYear, localText, pick, regionName, t } from './i18n.js';
import { PALETTE, clamp, colorIndex, esc, wikiUrl } from './util.js';

const START = -350;
const END = 2026;
const AXIS = 48;
const ROW = 22;
const PAD = 7;
let showNeighbours = false;
let popupEl = null;
let bars = [];
let popupScroll = 0;

function pack(list) {
  const sorted = list.slice().sort((a, b) => a.f - b.f || b.t - a.t);
  const rowEnds = [];
  const placed = sorted.map((d) => {
    let row = rowEnds.findIndex((end) => end + 2 <= d.f);
    if (row === -1) {
      rowEnds.push(d.t);
      row = rowEnds.length - 1;
    } else {
      rowEnds[row] = d.t;
    }
    return { d, row };
  });
  return { placed, rows: Math.max(1, rowEnds.length) };
}

function textWidth(s) {
  return s.length * 6.1 + 10;
}

export function renderTimeline(el, { year, phone }) {
  closeTimelinePopup();
  const ppy = phone ? 0.72 : 1;
  const X = (y) => Math.round((y - START) * ppy);
  const width = X(END) + 16;
  const lanes = regions(true)
    .filter((r) => showNeighbours || r.core)
    // Outside the subcontinent, only powers with a stated link to India ('connected powers').
    .map((r) => ({ r, ...pack(dynastiesIn(r.id).filter((d) => r.core || d.link)) }))
    .filter((lane) => lane.r.core || lane.placed.length);

  bars = [];
  let y0 = AXIS;
  let svgBody = '';
  let labels = `<div class="lane-cell head" style="height:${AXIS}px">${esc(t('ui.timeline.region'))}</div>`;

  lanes.forEach((lane, li) => {
    const h = lane.rows * ROW + PAD * 2;
    if (li % 2 === 1) svgBody += `<rect x="0" y="${y0}" width="${width}" height="${h}" fill="rgba(122,59,30,0.035)"/>`;
    svgBody += `<line x1="0" x2="${width}" y1="${y0 + h}" y2="${y0 + h}" stroke="#e4d8c4"/>`;
    labels += `<div class="lane-cell${lane.r.core ? '' : ' neighbour'}" style="height:${h}px">${esc(regionName(lane.r.id, lane.r.name))}</div>`;
    for (const { d, row } of lane.placed) {
      const x = X(Math.max(d.f, START));
      const w = Math.max(3, X(Math.min(d.t, END)) - x);
      const by = y0 + PAD + row * ROW;
      const connected = !lane.r.core;
      const color = connected ? '#7f96b2' : PALETTE[colorIndex(d.n)];
      const i = bars.push({ d, region: lane.r }) - 1;
      const label = w >= textWidth(dynastyName(d)) ? `<text class="bar-text${connected ? ' connected' : ''}" x="${x + 5}" y="${by + 13}">${esc(dynastyName(d))}</text>` : '';
      svgBody += `<g class="bar" data-i="${i}" tabindex="0" role="button" aria-label="${esc(`${dynastyName(d)}, ${fmtYear(d.f)} – ${fmtYear(d.t)}`)}">
        <rect x="${x}" y="${by}" width="${w}" height="${ROW - 4}" rx="4" fill="${color}" fill-opacity="${connected ? 0.22 : 0.32}" stroke="${color}" stroke-opacity="0.9"${connected ? ' stroke-dasharray="4 3"' : ''}/>
        ${label}<title>${esc(dynastyName(d))} · ${esc(fmtYear(d.f))} – ${esc(fmtYear(d.t))}</title></g>`;
    }
    y0 += h;
  });
  const height = y0 + 6;

  // Chapter bands, century ticks and the chosen year.
  let axis = '';
  mainChapters().forEach((ch, i) => {
    const x1 = X(Math.max(ch.from, START));
    const x2 = X(Math.min(ch.to + 1, END));
    axis += `<rect x="${x1}" y="0" width="${x2 - x1}" height="22" fill="${i % 2 ? '#efe4d1' : '#f6eee0'}"/>`;
    axis += `<a href="#/chapter/${ch.id}"><text class="tick-label chapter-tick" x="${(x1 + x2) / 2}" y="15" text-anchor="middle">${ch.num}<title>${esc(chapterField(ch, 'title').text)}</title></text></a>`;
  });
  for (let c = -300; c <= 2000; c += 100) {
    const x = X(c === 0 ? 1 : c);
    axis += `<line x1="${x}" x2="${x}" y1="24" y2="${height}" stroke="#e8decd"/>`;
    axis += `<text class="tick-label" x="${x + 3}" y="40">${esc(fmtYear(c === 0 ? 1 : c))}</text>`;
  }
  const yx = X(clamp(year, START, END));
  const marker = `<line x1="${yx}" x2="${yx}" y1="22" y2="${height}" stroke="#9c4a24" stroke-width="2" stroke-dasharray="4 3"/>
    <rect x="${yx - 34}" y="24" width="68" height="18" rx="9" fill="#9c4a24"/>
    <text x="${yx}" y="37" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${esc(fmtYear(year))}</text>`;

  el.innerHTML = `
    <div class="page">
      <div class="timeline-head">
        <div>
          <h1 class="page-title">${esc(t('ui.timeline.title'))}</h1>
          <p class="page-intro">${esc(t('ui.timeline.intro'))}</p>
        </div>
        <label class="toggle"><input type="checkbox" id="tl-neighbours"${showNeighbours ? ' checked' : ''}> ${esc(t('ui.timeline.neighbours'))}</label>
      </div>
      <div class="lanes-wrap">
        <div class="lanes-labels">${labels}</div>
        <div class="lanes-scroll" id="lanes-scroll">
          <svg class="lanes-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(t('ui.timeline.title'))}">
            ${axis}${svgBody}${marker}
          </svg>
        </div>
      </div>
      <p class="hint">${esc(t('ui.timeline.hint'))}</p>
    </div>`;

  const scroll = el.querySelector('#lanes-scroll');
  scroll.scrollLeft = Math.max(0, yx - scroll.clientWidth / 2);
  scroll.addEventListener('scroll', () => {
    if (popupEl && Math.abs(scroll.scrollLeft - popupScroll) > 40) closeTimelinePopup();
  }, { passive: true });
  el.querySelector('#tl-neighbours').addEventListener('change', (e) => {
    showNeighbours = e.target.checked;
    renderTimeline(el, { year, phone });
  });
  const svg = el.querySelector('.lanes-svg');
  const open = (e) => {
    const g = e.target.closest('.bar');
    if (!g) return;
    e.stopPropagation();
    const rect = g.getBoundingClientRect();
    const px = e.clientX || rect.left + rect.width / 2;
    const py = e.clientY || rect.bottom;
    popupScroll = scroll.scrollLeft;
    showPopup(bars[Number(g.dataset.i)], px, py);
  };
  svg.addEventListener('click', open);
  svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } });
}

function showPopup({ d, region }, x, y) {
  closeTimelinePopup();
  const mid = clamp(Math.round((Math.max(d.f, CONFIG.minYear) + Math.min(d.t, CONFIG.maxYear)) / 2), CONFIG.minYear, CONFIG.maxYear);
  const page = dynastyPageOf(d);
  const years = `${fmtYear(d.f)} – ${fmtYear(d.t)}`;
  const where = `${t('ui.nav.timeline')} · ${region.name} · ${d.n} (${years})`;
  popupEl = document.createElement('div');
  popupEl.className = 'lanes-popup';
  popupEl.setAttribute('role', 'dialog');
  popupEl.innerHTML = `
    <h3>${esc(dynastyName(d))}</h3>
    <p>${esc(regionName(region.id, region.name))} · ${esc(years)}</p>
    ${d.link ? `<p class="connection"><b>${esc(t('ui.map.connection'))}</b> ${localText(pick(d.link).text, pick(d.link).translated)}</p>` : ''}
    <p class="hint">${esc(t('ui.timeline.approx'))}</p>
    <div class="actions">
      ${page ? `<a class="chip-btn strong" href="#/dynasty/${page.id}">${esc(t('ui.dynasty.read'))}</a>` : ''}
      <a class="chip-btn" href="#/map?year=${mid}">${esc(t('ui.timeline.showOnMap'))}</a>
      ${d.w ? `<a class="chip-btn" href="${wikiUrl(d.w)}" target="_blank" rel="noopener">${esc(t('ui.map.wikipedia'))}</a>` : ''}
      <button type="button" class="chip-btn" data-report="date" data-where="${esc(where)}">${esc(t('ui.report.short'))}</button>
    </div>`;
  document.body.appendChild(popupEl);
  const w = popupEl.offsetWidth;
  const h = popupEl.offsetHeight;
  popupEl.style.left = `${clamp(x - w / 2, 8, window.innerWidth - w - 8)}px`;
  popupEl.style.top = `${y + 12 + h > window.innerHeight ? Math.max(8, y - h - 12) : y + 12}px`;
  setTimeout(() => {
    document.addEventListener('click', outside);
    document.addEventListener('keydown', onKey);
  }, 0);
}

function onKey(e) {
  if (e.key === 'Escape') closeTimelinePopup();
}

function outside(e) {
  if (popupEl && !popupEl.contains(e.target)) closeTimelinePopup();
}

export function closeTimelinePopup() {
  document.removeEventListener('click', outside);
  document.removeEventListener('keydown', onKey);
  if (popupEl) {
    popupEl.remove();
    popupEl = null;
  }
}
