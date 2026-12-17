// Glossary taps: on chapter and event pages, the first use of a glossary term on the page
// gets a dotted underline; tapping it shows a short definition in the chosen language.
// Terms and definitions come from content/i18n/glossary.json (a term is tappable when it has
// a "def"). A term is only marked on a page whose English text uses the English term, so a
// translated word with a second, everyday meaning is not explained in the wrong place.
// #/glossary lists every explained term.
import { getLang, t } from './i18n.js';
import { esc, fetchJSON } from './util.js';

let glossary = null;
let loading = null;

export function loadGlossary() {
  if (glossary) return Promise.resolve(glossary);
  if (!loading) {
    loading = fetchJSON('content/i18n/glossary.json')
      .then((g) => { glossary = g.terms || {}; return glossary; })
      .catch((err) => { console.error(err); glossary = {}; return glossary; });
  }
  return loading;
}

const SKIP = 'a, button, h1, h2, h3, .kicker, .sources, aside, .event-chips, .level-chip, .when, .gloss-term, script, style';
const LETTER = /[\p{L}\p{M}\p{N}]/u;
const MARK = /[\p{M}\u200c\u200d]/u;

function escRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function englishUses(term, english) {
  return new RegExp(`\\b${escRe(term)}s?\\b`, 'i').test(english);
}

// Index and length of the first whole use of `word` in `text`, or null. Latin words match on
// word edges (with a plural "s"). Indian-script words must start a word; the full word may take
// a case ending but not a vowel sign, and a word that ends in a vowel sign or virama also
// matches its stem, so inflected forms such as plurals are found.
const VIRAMA = /[\u094d\u0bcd\u0c4d\u0ccd\u0d4d]$/;

function stemOf(word) {
  // A final consonant + virama changes when an ending is added (Tamil -ம் becomes -த்தை), so
  // drop both; otherwise drop a final vowel sign. Very short stems are not used.
  let s = VIRAMA.test(word) ? word.slice(0, -2) : word;
  while (s && MARK.test(s[s.length - 1])) s = s.slice(0, -1);
  return s.length >= 3 ? s : word;
}

function findWord(text, word, latin, strict) {
  if (latin) {
    const m = new RegExp(`\\b${escRe(word)}s?\\b`, 'i').exec(text);
    return m ? { i: m.index, len: m[0].length } : null;
  }
  const stem = strict ? word : stemOf(word);
  let from = 0;
  for (;;) {
    const i = text.indexOf(stem, from);
    if (i < 0) return null;
    const before = i > 0 ? text[i - 1] : '';
    if (!(before && LETTER.test(before))) {
      if (text.startsWith(word, i)) {
        const after = text[i + word.length] || '';
        if (!(after && MARK.test(after))) return { i, len: word.length };
      } else if (stem !== word) {
        return { i, len: stem.length };
      }
    }
    from = i + 1;
  }
}

// Marks the glossary terms in el's article. `english` is the page's English text (any string
// that holds it, such as the JSON of the English chapter or event).
export async function applyGlossary(el, english) {
  const terms = await loadGlossary();
  const article = el.querySelector('article');
  if (!article || !article.isConnected) return;
  const lang = getLang();
  const latin = lang === 'en';
  const list = Object.entries(terms)
    .filter(([key, v]) => v.def && v.def[lang] && v[lang] && englishUses(key, english || ''))
    .flatMap(([key, v]) => [v[lang], ...((v.alt && v.alt[lang]) || [])].map((word) => ({ key, word })))
    .sort((a, b) => b.word.length - a.word.length);
  if (!list.length) return;
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && n.nodeValue.trim()
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const done = new Set();
  // First look for the word as written, then (Indian scripts) for its inflected forms.
  const passes = latin ? [true] : [true, false];
  for (const strict of passes) for (const term of list) {
    if (done.has(term.key)) continue;
    for (const node of nodes) {
      if (!node.parentNode) continue;
      const hit = findWord(node.nodeValue, term.word, latin, strict);
      if (!hit) continue;
      done.add(term.key);
      const middle = node.splitText(hit.i);
      const rest = middle.splitText(hit.len);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gloss-term';
      btn.dataset.term = term.key;
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = middle.nodeValue;
      middle.replaceWith(btn);
      nodes.push(rest);
      break;
    }
  }
}

let pop = null;
let openBtn = null;

function closePop() {
  if (pop) pop.remove();
  if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
  pop = null;
  openBtn = null;
}

function openPop(btn) {
  const v = (glossary || {})[btn.dataset.term];
  if (!v || !v.def) return;
  const lang = getLang();
  closePop();
  pop = document.createElement('div');
  pop.className = 'gloss-pop';
  pop.setAttribute('role', 'note');
  const word = v[lang] || v.en;
  const english = lang !== 'en' && v.en && v.en !== word ? ` <span class="hint">(${esc(v.en)})</span>` : '';
  pop.innerHTML = `<p class="gloss-word"><b>${esc(word)}</b>${english}</p>
    <p>${esc(v.def[lang] || v.def.en)}</p>
    <p class="gloss-foot"><a href="#/glossary">${esc(t('ui.gloss.list'))}</a></p>`;
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect();
  const w = pop.offsetWidth;
  const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + window.scrollX));
  pop.style.left = `${left}px`;
  pop.style.top = `${r.bottom + window.scrollY + 6}px`;
  btn.setAttribute('aria-expanded', 'true');
  openBtn = btn;
}

export function initGlossary() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.gloss-term');
    if (btn) {
      e.preventDefault();
      if (openBtn === btn) closePop();
      else openPop(btn);
      return;
    }
    if (pop && !pop.contains(e.target)) closePop();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
  window.addEventListener('hashchange', closePop);
}

// #/glossary: every explained term in the chosen language, with its English word.
export async function renderGlossaryList(el) {
  el.innerHTML = `<div class="page"><p class="hint">…</p></div>`;
  const terms = await loadGlossary();
  const lang = getLang();
  const rows = Object.entries(terms)
    .filter(([, v]) => v.def)
    .map(([key, v]) => ({ key, word: v[lang] || v.en, en: v.en || key, def: v.def[lang] || v.def.en }))
    .sort((a, b) => a.word.localeCompare(b.word, lang));
  el.innerHTML = `
    <div class="page">
      <h1 class="page-title">${esc(t('ui.gloss.list'))}</h1>
      <p class="page-intro">${esc(t('ui.gloss.listIntro'))}</p>
      <p class="hint">${esc(t('ui.gloss.hint'))}</p>
      <dl class="gloss-list">${rows.map((r) => `
        <dt id="term-${esc(r.key.replace(/\W+/g, '-'))}">${esc(r.word)}${lang !== 'en' && r.en !== r.word ? ` <span class="hint">(${esc(r.en)})</span>` : ''}</dt>
        <dd>${esc(r.def)}</dd>`).join('')}
      </dl>
    </div>`;
}
