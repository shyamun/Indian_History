// Round emblems for the Dynasties & groups tab: a simple drawn sign on a coin. Where the house had a
// well-known sign of its own it is used (the Chola tiger, the Pandya fish, the Chera bow, the Pallava
// bull, the Chalukya boar, the Garuda of the Guptas and Rashtrakutas, the wheel of the Palas);
// otherwise a plain sign that fits the group (a book, a ship, a flag). Drawn for this app.
// Where data/portraits.json has a real picture for the house (a coin, seal, flag or emblem), it is shown instead.
import { dynastyPictureOf } from './portrait.js';
import { esc } from './util.js';

// viewBox 0 0 100 100; --c1 light field, --c2 second tone, --c3 dark.
const GLYPHS = {
  tiger: '<path fill="var(--c3)" d="M31 33c-5-6-3-12 3-13 5 0 8 3 9 7 5-1.500 9-1.500 14 0 1-4 4-7 9-7 6 1 8 7 3 13 5 8 5 20 1 28-4 9-13 16-20 16s-16-7-20-16c-4-8-4-20 1-28z"/><g fill="var(--c1)"><path d="M47 30h6l-3 13zM36 34l7 2-3 7zM64 34l-7 2 3 7zM29 48l8 1-7 5zM71 48l-8 1 7 5zM32 60l7-2-4 8zM68 60l-7-2 4 8z"/><circle cx="41" cy="50" r="3.200"/><circle cx="59" cy="50" r="3.200"/><path d="M44 58h12l-6 7zM49 65h2v6h-2z"/></g>',
  fish: '<path fill="var(--c3)" d="M20 38c12-13 32-14 45-2l13-9c-2 8-2 14 0 22l-13-9c-13 12-33 11-45-2z"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.500" d="M80 64c-12-13-32-14-45-2l-13-9c2 8 2 14 0 22l13-9c13 12 33 11 45-2z"/><circle cx="31" cy="36" r="2.200" fill="var(--c1)"/><circle cx="69" cy="62" r="2.200" fill="var(--c3)"/>',
  bow: '<path d="M36 18c28 14 28 50 0 64" fill="none" stroke="var(--c3)" stroke-width="5" stroke-linecap="round"/><path d="M36 18v64" stroke="var(--c2)" stroke-width="2"/><path d="M22 50h52" stroke="var(--c3)" stroke-width="3.500" stroke-linecap="round"/><path fill="var(--c3)" d="m84 50-13-7 4 7-4 7zM20 50l-5-6h7l6 6-6 6h-7z"/>',
  bull: '<path fill="none" stroke="var(--c3)" stroke-width="6" stroke-linecap="round" d="M33 40C19 37 17 25 24 18M67 40c14-3 16-15 9-22"/><path fill="var(--c3)" d="M33 36c10-6 24-6 34 0l10 5c-1 6-5 9-10 9-1 14-6 30-17 30S34 64 33 50c-5 0-9-3-10-9z"/><g fill="var(--c1)"><circle cx="42" cy="49" r="2.600"/><circle cx="58" cy="49" r="2.600"/><circle cx="45.500" cy="70" r="2.200"/><circle cx="54.500" cy="70" r="2.200"/></g><circle cx="50" cy="78" r="5" fill="none" stroke="var(--c2)" stroke-width="2.400"/>',
  boar: '<path fill="var(--c3)" d="M29 26c2 3 4 5 7 6 9-5 19-5 28 0 3-1 5-3 7-6 4 7 3 14-1 19 2 14-6 22-10 33-5 5-15 5-20 0-4-11-12-19-10-33-4-5-5-12-1-19z"/><ellipse cx="50" cy="69" rx="10" ry="8" fill="var(--c2)"/><g fill="var(--c3)"><circle cx="46" cy="69" r="2.200"/><circle cx="54" cy="69" r="2.200"/></g><path d="M38 70c-5-2-7-7-6-12M62 70c5-2 7-7 6-12" fill="none" stroke="var(--c1)" stroke-width="4" stroke-linecap="round"/><circle cx="41" cy="49" r="2.600" fill="var(--c1)"/><circle cx="59" cy="49" r="2.600" fill="var(--c1)"/>',
  lion: '<circle cx="50" cy="50" r="29" fill="var(--c3)"/><path d="M50 18v-3M50 85v-3M18 50h-3M85 50h-3M27 27l-2-2M75 75l-2-2M27 73l-2 2M75 25l-2 2M37.500 20l-1-3M62.500 20l1-3M37.500 80l-1 3M62.500 80l1 3M20 37.500l-3-1M20 62.500l-3 1M80 37.500l3-1M80 62.500l3 1" stroke="var(--c3)" stroke-width="6" stroke-linecap="round"/><path fill="var(--c2)" d="M33 40c8-9 26-9 34 0 4 14-4 33-17 33S29 54 33 40z"/><g fill="var(--c3)"><circle cx="42" cy="48" r="2.800"/><circle cx="58" cy="48" r="2.800"/><path d="M44.500 56h11L50 62.500z"/></g><path d="M50 62v4M43 68c3 1 5 0 7-2 2 2 4 3 7 2" fill="none" stroke="var(--c3)" stroke-width="2" stroke-linecap="round"/>',
  elephant: '<path fill="var(--c2)" stroke="var(--c3)" stroke-width="2" d="M36 30c-13-8-24 0-23 14s12 20 22 14zM64 30c13-8 24 0 23 14s-12 20-22 14z"/><path fill="var(--c3)" d="M34 36c2-11 9-16 16-16s14 5 16 16c1 9-2 17-7 21-1 8 0 15 3 21 1 4-5 6-8 2-6-8-8-16-8-23-7-4-13-12-12-21z"/><path d="M40 60c-1 6-4 9-9 10M60 60c1 4 3 7 8 9" fill="none" stroke="var(--c1)" stroke-width="3.600" stroke-linecap="round"/><g fill="var(--c1)"><circle cx="42" cy="42" r="2.400"/><circle cx="58" cy="42" r="2.400"/></g>',
  eagle: '<path fill="var(--c3)" d="M50 30C39 20 24 20 13 30c4 0 6 1 8 3-4 1-6 2-8 5 5-1 8 0 10 2-3 1-5 3-6 6 6-2 11-1 15 3 5 5 8 8 10 12l-7 14 8-4 7 9 7-9 8 4-7-14c2-4 5-7 10-12 4-4 9-5 15-3-1-3-3-5-6-6 2-2 5-3 10-2-2-3-4-4-8-5 2-2 4-3 8-3-11-10-26-10-37 0z"/><circle cx="50" cy="25" r="7" fill="var(--c3)"/><path fill="var(--c2)" d="m56 24 8 2-8 3zM44 48h12l-6 16z"/><circle cx="51" cy="24" r="1.600" fill="var(--c1)"/>',
  peacock: '<g fill="var(--c2)" stroke="var(--c3)" stroke-width="1.500"><ellipse cx="50" cy="25" rx="5" ry="12"/><ellipse cx="31" cy="31" rx="5" ry="12" transform="rotate(-35 31 31)"/><ellipse cx="69" cy="31" rx="5" ry="12" transform="rotate(35 69 31)"/><ellipse cx="19" cy="47" rx="5" ry="12" transform="rotate(-68 19 47)"/><ellipse cx="81" cy="47" rx="5" ry="12" transform="rotate(68 81 47)"/></g><g fill="var(--c3)"><circle cx="50" cy="21" r="2.600"/><circle cx="28" cy="28" r="2.600"/><circle cx="72" cy="28" r="2.600"/><circle cx="15" cy="45" r="2.600"/><circle cx="85" cy="45" r="2.600"/><path d="M50 38c5 0 8 4 7 9-1 5 8 9 8 19 0 9-7 15-15 15s-15-6-15-15c0-10 9-14 8-19-1-5 2-9 7-9z"/></g><path fill="var(--c1)" d="m50 46 3 4h-6z"/>',
  wheel: '<circle cx="50" cy="50" r="29" fill="none" stroke="var(--c3)" stroke-width="6"/><circle cx="50" cy="50" r="7" fill="var(--c3)"/><path d="M50 22v56M22 50h56M30.200 30.200l39.600 39.600M69.800 30.200 30.200 69.800" stroke="var(--c3)" stroke-width="3"/><g fill="var(--c2)"><circle cx="50" cy="21" r="3"/><circle cx="50" cy="79" r="3"/><circle cx="21" cy="50" r="3"/><circle cx="79" cy="50" r="3"/><circle cx="29.500" cy="29.500" r="3"/><circle cx="70.500" cy="70.500" r="3"/><circle cx="70.500" cy="29.500" r="3"/><circle cx="29.500" cy="70.500" r="3"/></g>',
  charkha: '<circle cx="42" cy="46" r="22" fill="none" stroke="var(--c3)" stroke-width="4"/><path d="M42 24v44M20 46h44M26.500 30.500l31 31M57.500 30.500l-31 31" stroke="var(--c3)" stroke-width="2"/><circle cx="42" cy="46" r="4" fill="var(--c3)"/><path d="M18 78h66M42 68v10M76 52v26M42 24l34 28" fill="none" stroke="var(--c3)" stroke-width="3.600" stroke-linecap="round"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.500" d="M70 48h16v7H70z"/>',
  sun: '<circle cx="50" cy="50" r="15" fill="var(--c3)"/><g fill="var(--c2)" stroke="var(--c3)" stroke-width="1.200"><path d="m50 14 6 16H44zM50 86l6-16H44zM14 50l16-6v12zM86 50l-16-6v12zM24.500 24.500 40 31.600 31.600 40zM75.500 75.500 60 68.400 68.400 60zM75.500 24.500 68.400 40 60 31.600zM24.500 75.500 31.600 60 40 68.400z"/></g>',
  moon: '<path fill="var(--c3)" d="M62 20a32 32 0 1 0 0 60 25 25 0 1 1 0-60z"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.200" d="m70 34 3.700 9.200 10 .7-7.700 6.400 2.500 9.700-8.500-5.400-8.500 5.400 2.500-9.700-7.700-6.400 10-.7z"/>',
  lotus: '<path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.800" stroke-linejoin="round" d="M50 66C32 70 18 62 14 46c12-2 22 2 28 9M50 66c18 4 32-4 36-20-12-2-22 2-28 9"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.800" d="M50 66C36 60 28 46 30 32c10 4 17 12 20 22M50 66c14-6 22-20 20-34-10 4-17 12-20 22"/><path fill="var(--c3)" d="M50 66c-9-12-9-32 0-44 9 12 9 32 0 44z"/><path d="M24 78c16-5 36-5 52 0" stroke="var(--c3)" stroke-width="3" fill="none" stroke-linecap="round"/>',
  swords: '<path d="M26 22l44 50M74 22 30 72" stroke="var(--c3)" stroke-width="5" stroke-linecap="round"/><path d="M60 76l15-13M40 76 25 63" stroke="var(--c2)" stroke-width="5" stroke-linecap="round"/><path d="M70 72l7 8M30 72l-7 8" stroke="var(--c3)" stroke-width="6" stroke-linecap="round"/>',
  flag: '<path d="M30 84V16" stroke="var(--c3)" stroke-width="4.500" stroke-linecap="round"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="2" stroke-linejoin="round" d="M32 20c14-7 26 7 48 0L68 37l12 17c-22 7-34-7-48 0z"/>',
  ship: '<path fill="var(--c3)" d="M16 64h68c-3 10-9 16-17 16H33c-8 0-14-6-17-16z"/><path d="M50 16v48M34 26v38M68 28v36" stroke="var(--c3)" stroke-width="3"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="1.500" d="M52 20c12 6 12 22 0 30zM36 29c9 5 9 18 0 25zM70 31c8 5 8 16 0 22zM48 20c-6 6-6 22 0 30z"/>',
  crown: '<path fill="var(--c3)" d="M20 68 14 32l19 15 17-29 17 29 19-15-6 36z"/><path d="M22 76h56" stroke="var(--c3)" stroke-width="6" stroke-linecap="round"/><g fill="var(--c2)"><circle cx="50" cy="55" r="4.500"/><circle cx="34" cy="58" r="3"/><circle cx="66" cy="58" r="3"/><circle cx="14" cy="30" r="3.500"/><circle cx="50" cy="17" r="3.500"/><circle cx="86" cy="30" r="3.500"/></g>',
  tower: '<path fill="var(--c3)" d="M42 22h16l7 58H35z"/><path d="M39 36h22M37 50h26M35.500 64h29" stroke="var(--c2)" stroke-width="5"/><path fill="var(--c3)" d="M41 22c0-6 4-9 9-12 5 3 9 6 9 12zM28 80h44v5H28z"/>',
  dome: '<path fill="var(--c3)" d="M26 58c-2-18 12-24 24-36 12 12 26 18 24 36z"/><path d="M50 22v-9" stroke="var(--c3)" stroke-width="3" stroke-linecap="round"/><path fill="var(--c3)" d="M22 58h56v22H22z"/><path fill="var(--c2)" d="M43 80V69c0-5 4-7 7-9 3 2 7 4 7 9v11zM28 80V70c0-3 2-5 4-6 2 1 4 3 4 6v10zM64 80V70c0-3 2-5 4-6 2 1 4 3 4 6v10z"/>',
  temple: '<path fill="var(--c3)" d="M44 14h12l4 12h5l3 13h5l4 16h6v25H17V55h6l4-16h5l3-13h5z"/><path d="M36 30h28M29 44h42M22 60h56" stroke="var(--c2)" stroke-width="3"/><path fill="var(--c2)" d="M43 80V68h14v12z"/>',
  stupa: '<path fill="var(--c3)" d="M20 66c0-22 14-32 30-32s30 10 30 32z"/><path fill="var(--c3)" d="M15 68h70v11H15z"/><path d="M50 34V15M42 22h16M44 28h12" stroke="var(--c3)" stroke-width="3.500" stroke-linecap="round"/><path d="M24 66c4-3 48-3 52 0M22 74h56" stroke="var(--c2)" stroke-width="2.600" fill="none"/>',
  tree: '<path fill="var(--c3)" d="M46 60h8l3 24H43z"/><g fill="var(--c3)"><circle cx="50" cy="32" r="17"/><circle cx="32" cy="44" r="13"/><circle cx="68" cy="44" r="13"/><circle cx="50" cy="50" r="13"/></g><g fill="var(--c2)"><path d="M50 22c5 5 5 11 0 16-5-5-5-11 0-16zM32 38c4 4 4 9 0 13-4-4-4-9 0-13zM68 38c4 4 4 9 0 13-4-4-4-9 0-13z"/></g>',
  fire: '<path fill="var(--c3)" d="M50 14c14 16 24 24 22 42-1 12-10 20-22 20s-21-8-22-20c-1-9 5-14 9-22 3 4 4 7 4 11 7-8 10-18 9-31z"/><path fill="var(--c2)" d="M51 42c7 8 11 13 9 21-1 6-5 9-10 9s-9-3-10-9c-1-5 2-8 5-12 1 2 2 4 2 6 3-4 5-9 4-15z"/><path d="M24 84h52" stroke="var(--c3)" stroke-width="5" stroke-linecap="round"/>',
  book: '<path fill="var(--c3)" d="M50 28c-12-8-26-8-36-3v48c10-5 24-5 36 3 12-8 26-8 36-3V25c-10-5-24-5-36 3z"/><path d="M50 28v48" stroke="var(--c1)" stroke-width="2"/><path d="M22 36c7-2 14-1 21 2M22 46c7-2 14-1 21 2M22 56c7-2 14-1 21 2M78 36c-7-2-14-1-21 2M78 46c-7-2-14-1-21 2M78 56c-7-2-14-1-21 2" stroke="var(--c2)" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
  lamp: '<path fill="var(--c3)" d="M16 56c8 22 60 22 68 0-18 5-50 5-68 0z"/><path d="M50 72v10M34 84h32" stroke="var(--c3)" stroke-width="4.500" stroke-linecap="round"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="2" d="M50 18c9 11 11 20 6 29-3 5-9 5-12 0-5-9-3-18 6-29z"/>',
  veena: '<path d="M28 72 76 24" stroke="var(--c3)" stroke-width="6" stroke-linecap="round"/><circle cx="29" cy="70" r="14" fill="var(--c3)"/><circle cx="66" cy="38" r="9.500" fill="var(--c2)" stroke="var(--c3)" stroke-width="2"/><circle cx="29" cy="70" r="5" fill="var(--c2)"/><path d="M74 18l10 8M70 22l10 8" stroke="var(--c3)" stroke-width="3" stroke-linecap="round"/>',
  torch: '<path fill="var(--c3)" d="M43 46h14l-4 40h-6z"/><path d="M38 46h24" stroke="var(--c3)" stroke-width="6" stroke-linecap="round"/><path fill="var(--c2)" stroke="var(--c3)" stroke-width="2" d="M50 10c10 11 15 18 11 27-2 5-6 6-11 6s-9-1-11-6c-2-6 1-9 4-13 1 2 2 4 2 6 4-6 6-12 5-20z"/>',
  people: '<g fill="var(--c3)"><circle cx="50" cy="32" r="10"/><path d="M32 78c0-18 7-32 18-32s18 14 18 32z"/></g><g fill="var(--c2)" stroke="var(--c3)" stroke-width="2"><circle cx="26" cy="42" r="8"/><path d="M12 80c0-15 5-27 14-27 5 0 8 3 10 8-3 6-4 12-4 19zM74 34a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM88 80c0-15-5-27-14-27-5 0-8 3-10 8 3 6 4 12 4 19z"/></g>',
  conch: '<path fill="var(--c3)" d="M50 12c14 8 24 20 23 37-1 18-12 30-25 39-3-7-2-11 1-16-12-3-22-11-22-25 0-16 10-27 23-35z"/><path d="M40 40c6-7 16-8 24-3M38 51c8-7 20-7 28 0M43 62c6-5 14-5 20 0" stroke="var(--c2)" stroke-width="3.400" fill="none" stroke-linecap="round"/>',
  horse: '<path fill="var(--c3)" d="M30 84c2-14 8-20 6-30-6 5-13 8-18 5-4-3-2-8 2-11 5-5 10-9 14-18 2-5 6-9 12-11l1-8 7 7c16 2 28 17 29 37 1 12-1 20-4 29z"/><path d="M52 22c12 6 20 18 22 34M48 30c8 5 14 13 16 24" stroke="var(--c2)" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="40" cy="36" r="2.600" fill="var(--c1)"/>',
};

let done = false;

function sprite() {
  if (done) return;
  done = true;
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(GLYPHS).map(([k, g]) => `<symbol id="em-${k}" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="49" fill="var(--c2)"/><circle cx="50" cy="50" r="48" fill="none" stroke="var(--c3)" stroke-opacity=".55" stroke-width="1.400"/>
    <circle cx="50" cy="50" r="44.500" fill="none" stroke="var(--c1)" stroke-width="2.400" stroke-dasharray=".1 4.560" stroke-linecap="round"/><circle cx="50" cy="50" r="40.500" fill="var(--c1)" stroke="var(--c3)" stroke-opacity=".45"/>
    <g transform="translate(13.5 13.5) scale(.73)">${g}</g></symbol>`).join('')}</svg>`;
  document.body.appendChild(box);
}

const METALS = [
  { to: 319, c: ['#f6dcc3', '#d99a66', '#6f3717'] },
  { to: 999, c: ['#faecc0', '#dcb04a', '#6b4a0c'] },
  { to: 1525, c: ['#eef0d2', '#b3b56a', '#474d1d'] },
  { to: 1817, c: ['#e8eef3', '#a9bacb', '#2f4257'] },
  { to: 1946, c: ['#ebe5f3', '#b5a2d2', '#43305f'] },
  { to: 3000, c: ['#dbf0ec', '#8ac7bb', '#124d47'] },
];

export const EMBLEMS = Object.keys(GLYPHS);

export function emblem(d, cls = '') {
  sprite();
  const [c1, c2, c3] = METALS.find((m) => (d.from + Math.min(d.to, d.from + 120)) / 2 <= m.to).c;
  const pic = dynastyPictureOf(d.id);
  if (pic) return `<span class="portrait emblem has-picture ${cls}" style="--c1:${c1};--c2:${c2};--c3:${c3}"><img src="${esc(pic.src)}" alt="" loading="lazy"></span>`;
  const glyph = GLYPHS[d.emblem] ? d.emblem : d.kind === 'group' ? 'people' : 'crown';
  return `<svg class="portrait emblem ${cls}" style="--c1:${c1};--c2:${c2};--c3:${c3}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#em-${glyph}"/></svg>`;
}
