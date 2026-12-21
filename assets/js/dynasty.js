// The Dynasties & groups tab: #/dynasties (all of them, in order of time) and #/dynasty/<id>.
// Each page tells one story from the side of the ruling house or the group of people. What is
// personal about one king or leader is told on that person's page (#/person/<id>), linked from here.
// English text: content/dynasties/<id>.json; translations: content/i18n/<lang>/dynasties/<id>.json.
// The list is built by tools/build_dynasties.py.
import { chapterById, chapters, dynastyPage, dynastyPages, eventById, loadStory, personById, personFor, place, regions } from './data.js';
import { emblem } from './emblem.js';
import { applyGlossary } from './glossary.js';
import { chapterField, dynastyPageName, dynastySpan, dynastyTagline, eventTitle, fmtSpan, getLang, localText, personName, placeLabel, regionName, t } from './i18n.js';
import { linkNames } from './names.js';
import { peopleStrip } from './person.js';
import { dynastyPictureOf, portrait } from './portrait.js';
import { pageTools } from './reader.js';
import { esc } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

function chapterLabel(ch) {
  return ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
}

function card(d) {
  const tag = dynastyTagline(d);
  return `<a class="dynasty-card" href="#/dynasty/${d.id}">
      ${emblem(d)}
      <span class="dc-text">
        <span class="dc-kind">${esc(t(d.kind === 'group' ? 'ui.dynasty.group' : 'ui.dynasty.dynasty'))}</span>
        <span class="dc-name">${esc(dynastyPageName(d))}</span>
        <span class="dc-when">${esc(dynastySpan(d))}</span>
        <span class="dc-tag"${tag.translated ? '' : ' lang="en"'}>${esc(tag.text)}</span>
      </span>
    </a>`;
}

// A row of small emblems with names, for chapter pages and "connected dynasties".
export function dynastyStrip(list) {
  if (!list.length) return '';
  return `<ul class="people-strip">${list.map((d) => `<li><a href="#/dynasty/${d.id}">${emblem(d, 'small')}<span>${esc(dynastyPageName(d))}</span></a></li>`).join('')}</ul>`;
}

function matches(d, f) {
  if (f.kind && d.kind !== f.kind) return false;
  if (f.era && !(d.chapters || []).includes(f.era)) return false;
  if (f.region && !(d.regions || []).includes(f.region)) return false;
  if (f.q) {
    const hay = `${d.name} ${dynastyPageName(d)} ${d.tagline} ${dynastyTagline(d).text}`.toLowerCase();
    if (!f.q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function drawList(el, f) {
  const all = dynastyPages();
  const shown = all.filter((d) => matches(d, f));
  el.querySelector('.ev-count').textContent = shown.length === all.length
    ? t('ui.dynasty.count', { n: all.length }) : t('ui.dynasty.countOf', { n: shown.length, total: all.length });
  const block = (kind, title) => {
    const list = shown.filter((d) => d.kind === kind);
    return list.length ? `<section class="people-era"><h2>${esc(title)}</h2><div class="dynasty-grid">${list.map(card).join('')}</div></section>` : '';
  };
  el.querySelector('.dynasty-results').innerHTML = (block('dynasty', t('ui.dynasty.dynasties')) + block('group', t('ui.dynasty.groups')))
    || `<p class="notice">${esc(t('ui.dynasty.none'))}</p>`;
}

export function renderDynastyList(el, params) {
  const get = (k) => (params && params.get(k)) || '';
  const f = { kind: get('kind'), era: get('era'), region: get('region'), q: '' };
  const option = (value, label, chosen) => `<option value="${esc(value)}"${value === chosen ? ' selected' : ''}>${esc(label)}</option>`;
  el.innerHTML = `
    <div class="page dynasty-page">
      <h1 class="page-title">${esc(t('ui.dynasty.list'))} <span class="status-chip">${esc(t('ui.draft'))}</span></h1>
      <p class="page-intro">${esc(t('ui.dynasty.listIntro'))}</p>
      <form class="ev-filters" role="search" onsubmit="return false">
        <label>${esc(t('ui.dynasty.kind'))}
          <select name="kind">${option('', t('ui.dynasty.all'), f.kind)}${option('dynasty', t('ui.dynasty.dynasties'), f.kind)}${option('group', t('ui.dynasty.groups'), f.kind)}</select></label>
        <label>${esc(t('ui.person.era'))}
          <select name="era">${option('', t('ui.person.allEras'), f.era)}${chapters().map((ch) => option(ch.id, `${chapterField(ch, 'title').text} (${fmtSpan(ch)})`, f.era)).join('')}</select></label>
        <label>${esc(t('ui.person.region'))}
          <select name="region">${option('', t('ui.person.allRegions'), f.region)}${regions(false).map((r) => option(r.id, regionName(r.id, r.name), f.region)).join('')}</select></label>
        <label class="ev-q">${esc(t('ui.dynasty.filter'))}
          <input type="search" name="q" autocomplete="off"></label>
      </form>
      <p class="ev-count hint" aria-live="polite"></p>
      <div class="dynasty-results"></div>
    </div>`;
  const form = el.querySelector('.ev-filters');
  const update = () => {
    f.kind = form.kind.value;
    f.era = form.era.value;
    f.region = form.region.value;
    f.q = form.q.value.trim().toLowerCase();
    drawList(el, f);
  };
  form.addEventListener('change', update);
  form.q.addEventListener('input', update);
  drawList(el, f);
}

let renderCount = 0;

export async function renderDynasty(el, id) {
  const mine = ++renderCount;
  const d = dynastyPage(id);
  const missing = () => {
    el.innerHTML = `<div class="page"><h1 class="page-title">${esc(t('ui.dynasty.notFound'))}</h1><p><a href="#/dynasties">${esc(t('ui.dynasty.allList'))}</a></p></div>`;
    return null;
  };
  if (!d) return missing();
  const lang = getLang();
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;
  const data = await loadStory('dynasties', id, lang, (d.tr || []).includes(lang)).catch((err) => { console.error(err); return null; });
  if (mine !== renderCount) return null;
  if (!data) return missing();

  const { en, tr } = data;
  const name = dynastyPageName(d);
  const kicker = t(d.kind === 'group' ? 'ui.dynasty.group' : 'ui.dynasty.dynasty');
  const dpic = dynastyPictureOf(d.id);
  const at = (part) => `${t(d.kind === 'group' ? 'ui.dynasty.group' : 'ui.dynasty.dynasty')} · ${d.name} · ${part}`;
  const f = (key) => (tr && tr[key] !== undefined ? { v: tr[key], ok: true } : { v: en[key], ok: lang === 'en' });
  const tag = dynastyTagline(d);
  const summary = f('summary');
  const story = f('story');
  const legacy = f('legacy');
  const how = f('howWeKnow');
  const seat = f('seat');

  const storyHtml = (story.v || []).map((s, i) => `
      <div class="story-step" id="step-${i + 1}">
        <h3>${s.when ? `<span class="when">${esc(s.when)}</span> ` : ''}${localText(s.heading, story.ok)} ${miniReport('story', at(en.story[i] ? en.story[i].heading : s.heading))}</h3>
        ${(s.text || []).map((p) => `<p>${localText(p, story.ok)}</p>`).join('')}
      </div>`).join('');
  const legacyHtml = (legacy.v || []).map((p) => `<p>${localText(p, legacy.ok)}</p>`).join('');
  const howHtml = (how.v || []).map((h) => `<li><span class="label-chip label-${esc(h.label)}">${esc(t(`ui.labels.${h.label}`))}</span>${localText(h.text, how.ok)}</li>`).join('');
  const rulers = f('rulers');
  const rulersHtml = (en.rulers || []).map((r, i) => {
    const x = (rulers.v || [])[i] || r;
    const p = personById(r.p || personFor(`dynasty/${d.id}`, i));
    const label = p ? personName(p) : (x.name || r.name);
    const inner = `${p ? portrait(p, 'small') : emblem(d, 'small')}<span class="rl-text"><span class="rl-name">${esc(label)}</span><span class="rl-when">${esc(x.when || r.when || '')}</span>${x.note || r.note ? `<span class="rl-note"${rulers.ok ? '' : ' lang="en"'}>${esc(x.note || r.note)}</span>` : ''}</span>`;
    return `<li>${p ? `<a href="#/person/${p.id}">${inner}</a>` : `<span class="rl-plain">${inner}</span>`}</li>`;
  }).join('');
  const listed = new Set((en.rulers || []).map((r, i) => r.p || personFor(`dynasty/${d.id}`, i)));
  const others = (d.people || []).filter((x) => !listed.has(x)).map(personById).filter(Boolean);
  const events = (en.events || []).map((e) => eventById(e)).filter(Boolean).sort((a, b) => a.y - b.y)
    .map((e) => `<li><span class="when">${esc(e.when)}</span><a href="#/event/${e.id}">${esc(eventTitle(e))}</a></li>`).join('');
  const inChapters = (d.chapters || []).map((c) => chapterById(c)).filter(Boolean)
    .map((ch) => `<li><a href="#/chapter/${ch.id}">${esc(chapterLabel(ch))}: ${esc(chapterField(ch, 'title').text)}</a> <span class="hint">${esc(fmtSpan(ch))}</span></li>`).join('');
  const related = (en.related || []).map(dynastyPage).filter(Boolean);
  const regionChips = (d.regions || []).map((r) => `<a class="chip region-chip" href="#/region/${r}">${esc(regionName(r))}</a>`).join(' ');
  const focus = en.focus || { year: Math.round((d.from + d.to) / 2) };
  const pl = d.place ? place(d.place) : null;
  const year = Math.max(-322, Math.min(2026, focus.year));
  const mapHref = `#/map?year=${year}${pl ? `&place=${pl.id}&zoom=${focus.zoom || 4.2}` : ''}`;
  const sources = (en.sources || []).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>${s.unverified ? ` <span class="hint">(${esc(t('ui.event.unverified'))})</span>` : ''}</li>`).join('');
  const list = dynastyPages();
  const i0 = list.indexOf(d);
  const step = (q, arrow) => (q ? `<a class="ghost-btn" href="#/dynasty/${q.id}">${arrow === '←' ? '← ' : ''}${esc(dynastyPageName(q))}${arrow === '→' ? ' →' : ''}</a>` : '<span></span>');

  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article dynasty-article">
          <nav class="breadcrumb" aria-label="${esc(t('ui.event.breadcrumb'))}">
            <a href="#/dynasties">${esc(t('ui.dynasty.list'))}</a> › <span>${esc(name)}</span>
          </nav>
          <header class="person-head">
            <figure>${emblem(d, 'large')}${dpic ? `<figcaption><a href="${esc(dpic.url || dpic.src)}" target="_blank" rel="noopener">${esc(t('ui.person.pictureBy', { credit: dpic.credit || '' }))}</a>${dpic.license ? ` · ${esc(dpic.license)}` : ''}</figcaption>` : ''}</figure>
            <div>
              <p class="kicker">${esc(kicker)} <span class="status-chip">${esc(t('ui.draft'))}</span>${tr ? ` <span class="status-chip">${esc(t('ui.draftTranslation'))}</span>` : ''}</p>
              <h1>${esc(name)}</h1>
              <p class="span">${esc(dynastySpan(d))}</p>
              <p class="one-line">${localText(tag.text, tag.translated)}</p>
            </div>
          </header>
          <p class="event-chips">${pl ? `<a class="chip place-chip" href="${mapHref}">${esc(t('ui.dynasty.seat'))}: ${esc(placeLabel(pl))}</a>` : ''} ${regionChips}</p>
          ${seat.v && !pl ? `<p class="hint">${esc(t('ui.dynasty.seat'))}: ${localText(seat.v, seat.ok)}</p>` : ''}
          <div class="notice">${esc(t('ui.dynasty.note'))}</div>
          <details class="sources-inline">
            <summary>${esc(t('ui.chapter.sourcesCount', { n: (en.sources || []).length }))}</summary>
            <ol>${sources}</ol>
          </details>
          <div class="btn-row">
            <a class="primary-btn" href="${mapHref}">${esc(t('ui.dynasty.onMap'))}</a>
            <button type="button" class="ghost-btn" data-report="story" data-where="${esc(at(t('ui.event.whole')))}">${esc(t('ui.report.button'))}</button>
            ${pageTools('dynasty', d.id)}
          </div>
          <h2>${esc(t('ui.chapter.inBrief'))} ${miniReport('claim', at(t('ui.chapter.inBrief')))}</h2>
          <p>${localText(summary.v, summary.ok)}</p>
          <h2 id="story">${esc(t('ui.dynasty.story'))}</h2>${storyHtml}
          ${legacyHtml ? `<h2 id="legacy">${esc(t('ui.dynasty.legacy'))} ${miniReport('claim', at(t('ui.dynasty.legacy')))}</h2>${legacyHtml}` : ''}
          ${rulersHtml ? `<h2 id="rulers">${esc(t(d.kind === 'group' ? 'ui.dynasty.people' : 'ui.dynasty.rulers'))} ${miniReport('claim', at(t('ui.dynasty.rulers')))}</h2><ul class="ruler-list">${rulersHtml}</ul>` : ''}
          ${others.length ? `<h2>${esc(t('ui.dynasty.people'))}</h2>${peopleStrip(others)}` : ''}
          ${events ? `<h2>${esc(t('ui.dynasty.events'))}</h2><ul class="item-list">${events}</ul>` : ''}
          ${howHtml ? `<h2 id="how">${esc(t('ui.chapter.howWeKnow'))} ${miniReport('claim', at(t('ui.chapter.howWeKnow')))}</h2><ul class="item-list">${howHtml}</ul>` : ''}
          ${inChapters ? `<h2>${esc(t('ui.dynasty.chapters'))}</h2><ul class="item-list">${inChapters}</ul>` : ''}
          ${related.length ? `<h2>${esc(t('ui.dynasty.related'))}</h2>${dynastyStrip(related)}` : ''}
          <nav class="chapter-nav page-nav">${step(list[i0 - 1], '←')}<a class="ghost-btn" href="#/dynasties">${esc(t('ui.dynasty.allList'))}</a>${step(list[i0 + 1], '→')}</nav>
        </article>
        <aside class="sources-box">
          <h2>${esc(t('ui.chapter.sources'))}</h2>
          <ol>${sources}</ol>
          <div class="box-actions">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.chapter.sources')))}">${esc(t('ui.chapter.reportSource'))}</button>
            <a class="ghost-btn" href="${mapHref}">${esc(t('ui.dynasty.onMap'))}</a>
          </div>
          <p class="hint">${esc(t('ui.event.sourcesNote'))}</p>
        </aside>
      </div>
    </div>`;
  applyGlossary(el, JSON.stringify(en));
  linkNames(el, { year: Math.round((d.from + d.to) / 2) });
  return name;
}
