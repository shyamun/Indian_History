// Portraits for the People tab. Every person gets a drawn coin: a plain figure that shows what
// kind of person it was (king, queen, poet, monk, leader …) in the metal of his or her period.
// It is a symbol, not a likeness. A real picture can take its place: add it to data/portraits.json
// with its credit and licence (see CONTRIBUTING.md), and it is shown in the same round frame.
import { esc } from './util.js';

// ---------- The drawings (viewBox 0 0 100 100) ----------
// Colours come from the coin: --c1 light field, --c2 ring, --c3 figure, --c4 second tone.
const BODY = '<path fill="var(--c3)" d="M15 96C16 78 29 71 42 68h16c13 3 26 10 27 28z"/>';
const NECK = '<path fill="var(--c4)" d="M44 56h12v13c-3 5-9 5-12 0z"/>';
const FACE = '<ellipse fill="var(--c4)" cx="50" cy="46" rx="12.5" ry="15"/>';
const EARS = '<g fill="var(--c4)"><circle cx="37.5" cy="47" r="2.4"/><circle cx="62.5" cy="47" r="2.4"/></g><g fill="var(--c2)"><circle cx="37" cy="53" r="2.5"/><circle cx="63" cy="53" r="2.5"/></g>';
const NECKLACE = '<path d="M39 70q11 12 22 0M35 73q15 17 30 0" fill="none" stroke="var(--c2)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray=".2 3.4"/>';
const SHORT_HAIR = '<path fill="var(--c3)" d="M36.500 45C34 29 42 25 50 25s16.500 4 13.500 20c-1-5-3-8-6-9.500-4 1.500-12 1.500-15 0-3 1.500-5 4.500-6 9.500z"/>';
const WOMAN_HAIR = '<path fill="var(--c3)" d="M50 24c-13 0-18 9-17 23 1 10 0 17-2 23h38c-2-6-3-13-2-23 1-14-4-23-17-23z"/>';
const PARTING = '<path fill="var(--c3)" d="M50 29c-8 1-13 7-13.500 18-2-12 2-20 13.500-20s15.500 8 13.500 20C63 36 58 30 50 29z"/>';
const SARI = '<path fill="var(--c2)" d="M58 68c10 3 19 8 23 17l4 11H62c2-9 1-19-9-25z"/><path d="M57 70c9 6 11 15 9 26M63 70c8 6 12 14 12 26" fill="none" stroke="var(--c4)" stroke-width="1.300"/>';
const BEARD = '<path fill="var(--c3)" d="M37.500 48c.5 3 2.500 5 4.500 5 3-2 13-2 16 0 2 0 4-2 4.500-5 1 12-4 22-12.500 22S36.500 60 37.500 48z"/>';
const MIC = '<path d="M50 96V84" stroke="var(--c2)" stroke-width="2.600" stroke-linecap="round"/><rect fill="var(--c2)" x="46.500" y="74" width="7" height="11" rx="3.500"/>';
const FLAG = '<path d="M78 86V17" stroke="var(--c3)" stroke-width="2.400" stroke-linecap="round"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1" d="M77 18c-5-3-9 3-15 0v13c6 3 10-3 15 0z"/>';
const TURBAN = '<path fill="var(--c3)" d="M33.500 42C29 26 39 18 51 18.500S70 27 66.500 42C60 35.500 41 35 33.500 42z"/><path d="M34 37c8-9 20-13 31-11M36 29c7-6 15-8 24-6M39 39c6-4 16-9 27-7" fill="none" stroke="var(--c2)" stroke-width="1.700" stroke-linecap="round"/>';

const FIGURES = {
  ruler: `${'<path fill="var(--c3)" d="M36 40c-5 12-4 24 0 30h8V40zM64 40c5 12 4 24 0 30h-8V40z"/>'}${BODY}${NECK}${FACE}${EARS}${NECKLACE}
    <path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.400" stroke-linejoin="round" d="M35.500 39.500 33 25l8.500 6.500L50 14l8.500 17.500L67 25l-2.500 14.500C56 35.500 44 35.500 35.500 39.500z"/>
    <g fill="var(--c3)"><circle cx="50" cy="28.500" r="2.600"/><circle cx="41.500" cy="34" r="1.500"/><circle cx="58.500" cy="34" r="1.500"/></g>`,
  sultan: `${BODY}${NECK}${FACE}${BEARD}${TURBAN}<path fill="var(--c2)" stroke="var(--c3)" stroke-width="1" d="M50 23c-2-7 2-13 8-16-1 7-1 12-5 16z"/><circle cx="51" cy="26" r="2.700" fill="var(--c2)" stroke="var(--c3)"/>
    <path d="M50 72v24M43 75l7 5 7-5" fill="none" stroke="var(--c2)" stroke-width="2" stroke-linecap="round"/>`,
  queen: `${WOMAN_HAIR}${BODY}${NECK}${FACE}${PARTING}${SARI}${EARS}${NECKLACE}
    <path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.300" stroke-linejoin="round" d="M38 32l2-9 5 4 5-11 5 11 5-4 2 9c-7-4-17-4-24 0z"/><circle cx="50" cy="35.500" r="1.900" fill="var(--c2)"/>`,
  warrior: `<path d="M76 88V24" stroke="var(--c3)" stroke-width="4.200"/><path fill="var(--c3)" d="M73.900 25 76 14l2.100 11z"/><path d="M69 72h14" stroke="var(--c2)" stroke-width="3.600" stroke-linecap="round"/>${BODY}${NECK}${FACE}
    <path d="M28 82l8-7 8 7 6-6 6 6 8-7 8 7" fill="none" stroke="var(--c2)" stroke-width="2"/>
    <path fill="var(--c3)" d="M35.500 48C33 30 42 22.500 50 22.500S67 30 64.500 48l-4-9c-7-2.500-14-2.500-21 0z"/><path fill="var(--c2)" d="M48.600 23 50 12l1.400 11zM37 38c8-4 18-4 26 0l.8 3.500c-9-4-18.600-4-27.600 0z"/>
    <path d="M42 56c5 3 11 3 16 0" stroke="var(--c3)" stroke-width="2.600" fill="none" stroke-linecap="round"/>`,
  monk: `<path fill="var(--c4)" d="M15 96C16 78 29 71 42 68h16c13 3 26 10 27 28z"/>${NECK}<ellipse fill="var(--c4)" cx="50" cy="44.500" rx="13" ry="16.500"/><path fill="var(--c4)" d="M36 44c-3 0-3 12 .5 13zM64 44c3 0 3 12-.5 13z"/>
    <path fill="var(--c3)" d="M15 96C16 80 26 73 38 69.500 47 80 60 88 80 91l3 5z"/><path d="M33 72c9 11 22 18 44 21M27 76c9 10 18 15 31 20" fill="none" stroke="var(--c2)" stroke-width="1.500"/>
    <path d="M39 35c4-8 18-8 22 0" fill="none" stroke="var(--c3)" stroke-opacity=".35" stroke-width="1.600"/>`,
  saint: `<circle cx="50" cy="43" r="25" fill="none" stroke="var(--c2)" stroke-width="3"/><circle cx="50" cy="43" r="29.500" fill="none" stroke="var(--c2)" stroke-width="2" stroke-dasharray=".1 5" stroke-linecap="round"/>
    <path fill="var(--c3)" d="M36 40c-4 11-4 21-2 29h32c2-8 2-18-2-29z"/>${BODY}${NECK}${FACE}${BEARD}
    <path fill="var(--c3)" d="M36.500 44c-1-12 5-17.500 13.500-17.500S64.500 32 63.500 44c-2-7-5-9.500-13.500-9.500S38.500 37 36.500 44z"/><circle cx="50" cy="22.500" r="5.600" fill="var(--c3)"/><path d="M45 26h10" stroke="var(--c2)" stroke-width="1.800"/>
    <path d="M37 71q13 18 26 0" fill="none" stroke="var(--c2)" stroke-width="3" stroke-linecap="round" stroke-dasharray=".2 4.200"/>`,
  poet: `${BODY}${NECK}${FACE}${EARS}<path fill="var(--c3)" d="M36.500 46c-2-14 4-20 13.500-20s15.500 6 13.500 20c-1.500-8-5-11-13.500-11S38 38 36.500 46z"/><circle cx="66" cy="33" r="5" fill="var(--c3)"/>
    <g fill="var(--c1)" stroke="var(--c3)" stroke-width="1.200"><rect x="30" y="78" width="40" height="5.500" rx="1"/><rect x="30" y="84.500" width="40" height="5.500" rx="1"/></g><path d="M34 80.800h22M34 87.300h27" stroke="var(--c4)" stroke-width="1.200"/>
    <path fill="var(--c2)" stroke="var(--c3)" stroke-width="1" d="M60 81 78 52c4 5 3 10-1 15z"/>`,
  scholar: `${BODY}${NECK}${FACE}<path fill="var(--c3)" d="M37 44c-2-12 3-18 13-18s15 6 13 18c-2-5-3-7-5-8H42c-2 1-3 3-5 8z"/><path fill="var(--c3)" d="M36 34c1-9 7-13 14-13s13 4 14 13c-8-3-20-3-28 0z"/><path d="M37 32.500c8-3 18-3 26 0" stroke="var(--c2)" stroke-width="1.700" fill="none"/>
    <path fill="var(--c1)" stroke="var(--c3)" stroke-width="1.400" stroke-linejoin="round" d="M50 80c-6-5-14-5-21-2v13c7-3 15-3 21 2 6-5 14-5 21-2V78c-7-3-15-3-21 2z"/><path d="M50 80v13M33 82c5-1 9-1 13 1M33 86c5-1 9-1 13 1M67 82c-5-1-9-1-13 1M67 86c-5-1-9-1-13 1" stroke="var(--c4)" stroke-width="1.200" fill="none"/>
    <path fill="var(--c2)" stroke="var(--c3)" stroke-width=".8" d="m77 22 2.300 5 5.400.6-4 3.700 1.100 5.400-4.800-2.700-4.800 2.700 1.100-5.400-4-3.700 5.400-.6z"/>`,
  traveller: `<path d="M24 92V30" stroke="var(--c3)" stroke-width="3" stroke-linecap="round"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1" d="M24 31c-6 1-8 7-5 11 4 3 9 1 10-4 0-3-2-6-5-7z"/>
    ${BODY}${NECK}${FACE}<path fill="var(--c3)" d="M39 34c0-11 5-15 11-15s11 4 11 15z"/><ellipse cx="50" cy="35" rx="22" ry="4.600" fill="var(--c3)"/><path d="M39 31.500c7 2 15 2 22 0" stroke="var(--c2)" stroke-width="2.200" fill="none"/>
    <path d="M34 73l30 23" stroke="var(--c2)" stroke-width="3.400"/>`,
  leader: `${BODY}${NECK}${FACE}${SHORT_HAIR}<path fill="var(--c2)" d="M42 67l8 5 8-5 2 5-10 7-10-7z"/><path d="M50 79v17" stroke="var(--c2)" stroke-width="1.500"/>${MIC}`,
  leaderF: `${WOMAN_HAIR}${BODY}${NECK}${FACE}${PARTING}${SARI}${MIC}`,
  fighter: `${FLAG}${BODY}${NECK}${FACE}${SHORT_HAIR}<path d="M41 55c2-2.500 6-3 9-1.500 3-1.500 7-1 9 1.500-4 1.200-6 1-9-.6-3 1.600-5 1.800-9 .6z" fill="var(--c3)"/><path d="M40 69l10 11 10-11" fill="none" stroke="var(--c2)" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>`,
  fighterF: `${FLAG}${WOMAN_HAIR}${BODY}${NECK}${FACE}${PARTING}${SARI}`,
  reformer: `${BODY}${NECK}${FACE}${SHORT_HAIR}<path d="M40 69l10 8 10-8" fill="none" stroke="var(--c2)" stroke-width="2.200" stroke-linecap="round"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1" d="M37 86c4 8 22 8 26 0-8 2-18 2-26 0z"/><path fill="var(--c1)" stroke="var(--c3)" stroke-width="1" d="M50 73c4 5 4 11 0 13-4-2-4-8 0-13z"/>`,
  reformerF: `${WOMAN_HAIR}${BODY}${NECK}${FACE}${PARTING}${SARI}<path fill="var(--c2)" stroke="var(--c3)" stroke-width="1" d="M34 87c4 8 20 8 24 0-7 2-17 2-24 0z"/><path fill="var(--c1)" stroke="var(--c3)" stroke-width="1" d="M46 74c4 5 4 11 0 13-4-2-4-8 0-13z"/>`,
  official: `${BODY}${NECK}${FACE}<path fill="var(--c3)" d="M28 36C34 20 42 17 50 17s16 3 22 19c-6-3-13-4-22-4s-16 1-22 4z"/><path d="M34 31c10-5 22-5 32 0" stroke="var(--c2)" stroke-width="1.800" fill="none"/><circle cx="50" cy="24.500" r="2.800" fill="var(--c2)"/>
    <path fill="var(--c2)" d="M18 82c3-6 8-9 15-11l2 7c-6 1-11 3-17 4zM82 82c-3-6-8-9-15-11l-2 7c6 1 11 3 17 4z"/><g fill="var(--c2)"><circle cx="45" cy="80" r="1.500"/><circle cx="55" cy="80" r="1.500"/><circle cx="45" cy="87" r="1.500"/><circle cx="55" cy="87" r="1.500"/></g><path fill="var(--c2)" d="M43 66h14v4c-4 4-10 4-14 0z"/>`,
  merchant: `${BODY}${NECK}${FACE}<path d="M41 55c3-2 15-2 18 0-5 3-13 3-18 0z" fill="var(--c3)"/><path fill="var(--c3)" d="M37 39c-1-12 4-18 13-18s14 6 13 18c-8-4-18-4-26 0z"/><path d="M37 36c8-4 18-4 26 0" stroke="var(--c2)" stroke-width="2" fill="none"/>
    <path fill="var(--c2)" stroke="var(--c3)" stroke-width="1" stroke-linejoin="round" d="M30 84h40l-6 9H36zM49 64v17H36zM52 68l12 13H52z"/>`,
  artist: `${BODY}${NECK}${FACE}<path fill="var(--c3)" d="M36.500 45c-2-13 4-19 13.500-19s15.500 6 13.500 19c-2-6-4-8-6-9-5 1-10 1-15 0-2 1-4 3-6 9z"/><path d="M37 36c8-3 18-3 26 0" stroke="var(--c2)" stroke-width="2.800" fill="none"/>
    <path d="M30 92 62 68" stroke="var(--c2)" stroke-width="3" stroke-linecap="round"/><path fill="var(--c1)" stroke="var(--c3)" stroke-width="1" d="m61 66 8-4-4 9z"/><path d="M38 68 72 93" stroke="var(--c2)" stroke-width="3" stroke-linecap="round"/><path fill="var(--c1)" stroke="var(--c3)" stroke-width="1" d="m31 70 8-9 7 5-8 9z"/>`,
  person: `${BODY}${NECK}${FACE}${SHORT_HAIR}<path d="M41 69l9 8 9-8" fill="none" stroke="var(--c2)" stroke-width="2.200" stroke-linecap="round"/>`,
  personF: `${WOMAN_HAIR}${BODY}${NECK}${FACE}${PARTING}${SARI}`,
};

// The metal of each period, from old copper to today's teal.
const METALS = [
  { to: 319, c: ['#f6dcc3', '#d99a66', '#6f3717', '#b8723f'] },
  { to: 999, c: ['#faecc0', '#dcb04a', '#6b4a0c', '#b88a2c'] },
  { to: 1525, c: ['#eef0d2', '#b3b56a', '#474d1d', '#868b41'] },
  { to: 1817, c: ['#e8eef3', '#a9bacb', '#2f4257', '#6d849b'] },
  { to: 1946, c: ['#ebe5f3', '#b5a2d2', '#43305f', '#8069a5'] },
  { to: 3000, c: ['#dbf0ec', '#8ac7bb', '#124d47', '#3f8c80'] },
];

function metal(y) {
  return METALS.find((m) => y <= m.to).c;
}

function figureOf(p) {
  // Sultans, Mughals and later rulers wore turbans; older kings a crown.
  if (p.kind === 'ruler') return p.y >= 1526 || /sultan|shah|khan|khalji|tughlaq|lodi|ghazni|ghor|timur|aibak|iltutmish|mukh|abidin/i.test(p.name) ? 'sultan' : 'ruler';
  if (p.f && FIGURES[`${p.kind}F`]) return `${p.kind}F`;
  if (p.f && ['warrior', 'scholar', 'official', 'person', 'merchant', 'artist', 'traveller'].includes(p.kind)) return 'personF';
  return FIGURES[p.kind] ? p.kind : 'person';
}

let spriteDone = false;

// The drawings are put in the page once; each portrait only points to one of them.
function sprite() {
  if (spriteDone) return;
  spriteDone = true;
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="pt-field"><circle cx="50" cy="50" r="40"/></clipPath></defs>${
    Object.entries(FIGURES).map(([k, body]) => `<symbol id="pt-${k}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="var(--c2)"/><circle cx="50" cy="50" r="48" fill="none" stroke="var(--c3)" stroke-opacity=".55" stroke-width="1.400"/><circle cx="50" cy="50" r="44.500" fill="none" stroke="var(--c1)" stroke-width="2.400" stroke-dasharray=".1 4.560" stroke-linecap="round"/><circle cx="50" cy="50" r="40.500" fill="var(--c1)" stroke="var(--c3)" stroke-opacity=".45" stroke-width="1"/><g clip-path="url(#pt-field)">${body}</g></symbol>`).join('')
  }</svg>`;
  document.body.appendChild(box);
}

let pictures = {};
let dynastyPictures = {};

export function setPortraits(data) {
  pictures = (data && data.portraits) || {};
  dynastyPictures = (data && data.dynasties) || {};
}

// A picture for a dynasty or group (a coin, seal, flag or emblem of the house), if there is one.
export function dynastyPictureOf(id) {
  return dynastyPictures[id] || null;
}

// The picture that stands in for the drawing, if the project has one: { src, credit, license, url }.
export function pictureOf(id) {
  return pictures[id] || null;
}

// A round portrait: the drawn coin, or the person's picture from data/portraits.json.
export function portrait(p, cls = '') {
  const pic = pictures[p.id];
  const [c1, c2, c3, c4] = metal(p.y);
  const style = `--c1:${c1};--c2:${c2};--c3:${c3};--c4:${c4}`;
  if (pic) return `<span class="portrait has-picture ${cls}" style="${style}"><img src="${esc(pic.src)}" alt="" loading="lazy"></span>`;
  sprite();
  return `<svg class="portrait ${cls}" style="${style}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#pt-${figureOf(p)}"/></svg>`;
}
