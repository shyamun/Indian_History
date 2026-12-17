// The time slider under the map: chapter bands, play, previous/next chapter, type a year.
import { CONFIG } from './config.js';
import { chapterForYear, mainChapters, neighbourChapter } from './data.js';
import { chapterField, fmtYear, t } from './i18n.js';
import { clamp, normYear, parseYear } from './util.js';

let onChange = () => {};
let year = CONFIG.defaultYear;
let timer = null;
const STEP_YEARS = 4;
const STEP_MS = 120;

const $ = (id) => document.getElementById(id);

export function initTimebar(callback) {
  onChange = callback;
  const slider = $('year-slider');
  slider.min = CONFIG.minYear;
  slider.max = CONFIG.maxYear;
  slider.addEventListener('input', () => {
    stop();
    onChange(normYear(slider.value));
  });

  $('play-btn').addEventListener('click', togglePlay);
  $('prev-chapter').addEventListener('click', () => jumpChapter(-1));
  $('next-chapter').addEventListener('click', () => jumpChapter(1));

  const display = $('year-display');
  const form = $('year-form');
  const input = $('year-input');
  display.addEventListener('click', () => {
    stop();
    display.hidden = true;
    form.hidden = false;
    input.value = '';
    input.placeholder = t('ui.time.enterYear');
    input.focus();
  });
  const closeForm = () => { form.hidden = true; display.hidden = false; };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const y = parseYear(input.value);
    closeForm();
    if (y !== null) onChange(clamp(y, CONFIG.minYear, CONFIG.maxYear));
  });
  input.addEventListener('blur', () => setTimeout(closeForm, 150));
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeForm(); });

  buildBands();
}

export function buildBands() {
  const bands = $('chapter-bands');
  const total = CONFIG.maxYear - CONFIG.minYear + 1;
  bands.innerHTML = '';
  for (const ch of mainChapters()) {
    const from = Math.max(ch.from, CONFIG.minYear);
    const span = document.createElement('span');
    span.style.width = `${((ch.to - from + 1) / total) * 100}%`;
    span.dataset.chapter = ch.id;
    span.title = `${ch.num}. ${chapterField(ch, 'title').text}`;
    bands.appendChild(span);
  }
  updateAria();
}

function updateAria() {
  $('play-btn').setAttribute('aria-label', timer ? t('ui.time.pause') : t('ui.time.play'));
  $('prev-chapter').setAttribute('aria-label', t('ui.time.prevChapter'));
  $('next-chapter').setAttribute('aria-label', t('ui.time.nextChapter'));
  $('year-slider').setAttribute('aria-label', t('ui.time.year'));
  $('year-display').setAttribute('aria-label', t('ui.time.goTo'));
}

export function setTimebarYear(y) {
  year = y;
  const slider = $('year-slider');
  if (Number(slider.value) !== y) slider.value = y;
  slider.setAttribute('aria-valuetext', fmtYear(y));
  $('year-display').textContent = fmtYear(y);
  const ch = chapterForYear(y);
  document.querySelectorAll('#chapter-bands span').forEach((s) => s.classList.toggle('current', s.dataset.chapter === ch.id));
}

function jumpChapter(step) {
  stop();
  const ch = chapterForYear(year);
  let target = neighbourChapter(ch, step);
  if (target && target.id === 'ch00') target = null;
  if (target) onChange(Math.max(target.from, CONFIG.minYear));
}

function togglePlay() {
  if (timer) {
    stop();
    return;
  }
  if (year >= CONFIG.maxYear) onChange(CONFIG.minYear);
  $('play-btn').classList.add('playing');
  timer = setInterval(() => {
    const next = normYear(Math.min(CONFIG.maxYear, year + STEP_YEARS));
    onChange(next);
    if (next >= CONFIG.maxYear) stop();
  }, STEP_MS);
  updateAria();
}

export function stop() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
  $('play-btn').classList.remove('playing');
  updateAria();
}

export function isPlaying() {
  return Boolean(timer);
}
