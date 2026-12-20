// The People tab: #/people (everyone in the app, as cards with a portrait, in order of time) and
// #/person/<id> (one person's story).
// A person with a complete life story (content/people/stories/<id>.json, translations in
// content/i18n/<lang>/people/<id>.json) gets that story. Freedom fighters use the text of the freedom
// struggle collection. For everybody else the page puts together what the chapters and event pages
// say, in the reader's language, with their sources, until a complete story is written.
// The list of people and where they appear is built by tools/build_people.py.
import { chapterById, chapterForYear, chapters, dynastyPage, eventById, loadEvent, loadStory, people, personById, place, regions } from './data.js';
import { freedomEntry, freedomTitle } from './freedom.js';
import { applyGlossary } from './glossary.js';
import { chapterField, chapterTr, dynastyPageName, eventTitle, fmtSpan, getLang, localText, personName, personRole, personWhen, placeLabel, plainText, regionName, t, trText } from './i18n.js';
import { linkNames } from './names.js';
import { pictureOf, portrait } from './portrait.js';
import { pageTools } from './reader.js';
import { esc } from './util.js';

const REPORT_ICON = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>';
const KINDS = ['ruler', 'queen', 'warrior', 'saint', 'monk', 'poet', 'scholar', 'traveller', 'leader', 'fighter', 'reformer', 'official', 'merchant', 'artist'];

function miniReport(type, where) {
  return `<button type="button" class="mini-report" data-report="${type}" data-where="${esc(where)}" title="${esc(t('ui.report.button'))}">${REPORT_ICON}<span>${esc(t('ui.report.short'))}</span></button>`;
}

function chapterLabel(ch) {
  return ch.id === 'ch00' ? t('ui.chapters.prologue') : t('ui.panel.chapter', { n: ch.num });
}

// Link a person's name to their page (used by chapter and event pages).
export function personLink(id, label) {
  return id ? `<a class="person-link" href="#/person/${esc(id)}">${esc(label)}</a>` : esc(label);
}

// The chapter whose years the person belongs to.
export function eraOf(p) {
  return p.y < -322 ? chapterById('ch00') : chapterForYear(p.y);
}

// One line on who the person was: from the story or the event pages, else from a chapter.
function roleLine(p) {
  const role = personRole(p);
  if (role.text) return role;
  const [cid, i] = (p.chapters || [])[0] || [];
  const ch = cid && chapterById(cid);
  if (!ch || !ch.people[i]) return { text: '', translated: true };
  const tr = (chapterTr(ch).people || [])[i] || {};
  const x = trText(ch.people[i].text, tr.text);
  return { text: plainText(x.text), translated: x.translated };
}

// A card with the portrait, the name and one line; used in the People tab and in "connected people".
export function personCard(p) {
  const role = roleLine(p);
  return `<a class="person-card" href="#/person/${esc(p.id)}">
      ${portrait(p)}
      <span class="pc-name">${esc(personName(p))}</span>
      ${personWhen(p) ? `<span class="pc-when">${esc(personWhen(p))}</span>` : ''}
      ${role.text ? `<span class="pc-role"${role.translated ? '' : ' lang="en"'}>${esc(role.text)}</span>` : ''}
      ${p.story ? `<span class="pc-full">${esc(t('ui.person.full'))}</span>` : ''}
    </a>`;
}

// A row of small portraits with names: "people in this chapter", "connected people", rulers.
export function peopleStrip(list) {
  if (!list.length) return '';
  return `<ul class="people-strip">${list.map((p) => `<li><a href="#/person/${esc(p.id)}">${portrait(p, 'small')}<span>${esc(personName(p))}</span></a></li>`).join('')}</ul>`;
}

function matches(p, f) {
  if (f.full && !p.story) return false;
  if (f.era && eraOf(p).id !== f.era) return false;
  if (f.region && !(p.regions || []).includes(f.region)) return false;
  if (f.kind === 'fighter' ? !(p.fs || p.kind === 'fighter') : f.kind && p.kind !== f.kind) return false;
  if (f.q) {
    const hay = `${p.name} ${personName(p)} ${roleLine(p).text} ${p.role || ''} ${personWhen(p)}`.toLowerCase();
    if (!f.q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function drawPeople(el, f) {
  const all = people();
  const shown = all.filter((p) => matches(p, f));
  const groups = new Map();
  for (const p of shown) {
    const era = eraOf(p).id;
    if (!groups.has(era)) groups.set(era, []);
    groups.get(era).push(p);
  }
  el.querySelector('.ev-count').textContent = shown.length === all.length
    ? t('ui.person.count', { n: all.length }) : t('ui.person.countOf', { n: shown.length, total: all.length });
  el.querySelector('.people-results').innerHTML = chapters().filter((ch) => groups.has(ch.id)).map((ch) => `
      <section class="people-era">
        <h2><a href="#/chapter/${ch.id}">${esc(chapterField(ch, 'title').text)}</a> <span class="hint">${esc(fmtSpan(ch))}</span></h2>
        <div class="people-grid">${groups.get(ch.id).map(personCard).join('')}</div>
      </section>`).join('') || `<p class="notice">${esc(t('ui.person.none'))}</p>`;
}

const option = (value, label, chosen) => `<option value="${esc(value)}"${value === chosen ? ' selected' : ''}>${esc(label)}</option>`;

export function renderPeopleList(el, params) {
  const get = (k) => (params && params.get(k)) || '';
  const f = { era: get('era'), region: get('region'), kind: get('kind'), full: get('full') === '1', q: '' };
  const eras = chapters().map((ch) => option(ch.id, `${chapterField(ch, 'title').text} (${fmtSpan(ch)})`, f.era)).join('');
  const regionOptions = regions(false).map((r) => option(r.id, regionName(r.id, r.name), f.region)).join('');
  const kinds = KINDS.map((k) => option(k, t(`ui.person.kinds.${k}`), f.kind)).join('');
  el.innerHTML = `
    <div class="page people-page">
      <h1 class="page-title">${esc(t('ui.person.list'))} <span class="status-chip">${esc(t('ui.draft'))}</span></h1>
      <p class="page-intro">${esc(t('ui.person.listIntro'))}</p>
      <form class="ev-filters" role="search" onsubmit="return false">
        <label>${esc(t('ui.person.era'))}
          <select name="era"><option value="">${esc(t('ui.person.allEras'))}</option>${eras}</select></label>
        <label>${esc(t('ui.person.region'))}
          <select name="region"><option value="">${esc(t('ui.person.allRegions'))}</option>${regionOptions}</select></label>
        <label>${esc(t('ui.person.kind'))}
          <select name="kind"><option value="">${esc(t('ui.person.allKinds'))}</option>${kinds}</select></label>
        <label class="ev-q">${esc(t('ui.person.filter'))}
          <input type="search" name="q" autocomplete="off"></label>
        <label class="toggle ev-check"><input type="checkbox" name="full"${f.full ? ' checked' : ''}> ${esc(t('ui.person.fullOnly'))}</label>
      </form>
      <p class="ev-count hint" aria-live="polite"></p>
      <div class="people-results"></div>
      <p class="hint">${esc(t('ui.person.picture'))}</p>
    </div>`;
  const form = el.querySelector('.ev-filters');
  const update = () => {
    f.era = form.era.value;
    f.region = form.region.value;
    f.kind = form.kind.value;
    f.full = form.full.checked;
    f.q = form.q.value.trim().toLowerCase();
    drawPeople(el, f);
  };
  form.addEventListener('change', update);
  form.q.addEventListener('input', update);
  drawPeople(el, f);
}

// ---------- One person ----------

function sourceItems(list) {
  return list.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>${s.unverified ? ` <span class="hint">(${esc(t('ui.event.unverified'))})</span>` : ''}</li>`).join('');
}

// The chapters' and event pages' own words about the person (used until a complete story exists).
async function gathered(p, at, addSources) {
  const lang = getLang();
  const chapterBlocks = (p.chapters || []).map(([cid, i]) => {
    const ch = chapterById(cid);
    if (!ch || !ch.people[i]) return '';
    const tr = chapterTr(ch);
    const x = (tr.people && tr.people[i]) || {};
    const text = trText(ch.people[i].text, x.text);
    addSources(ch.sources, tr.sources);
    return `<div class="person-part">
        <h3><a href="#/chapter/${cid}">${esc(chapterLabel(ch))}: ${esc(chapterField(ch, 'title').text)}</a> ${miniReport('claim', at(`${chapterLabel(ch)}: ${ch.title}`))}</h3>
        <p>${localText(text.text, text.translated)}</p>
      </div>`;
  }).join('');
  // Each event file is loaded once and kept.
  const evBlocks = await Promise.all((p.events || []).map(async ([eid, i]) => {
    const entry = eventById(eid);
    if (!entry) return '';
    let data;
    try {
      data = await loadEvent(eid, lang);
    } catch (err) {
      console.warn(err);
      return '';
    }
    const en = data.en && data.en.people && data.en.people[i];
    if (!en) return '';
    const tr = data.tr && data.tr.people && data.tr.people[i];
    const ok = lang === 'en' || !!tr;
    addSources(data.en.sources, data.tr && data.tr.sources);
    const role = (tr && tr.role) || en.role;
    return `<div class="person-part">
        <h3><span class="when">${esc(entry.when)}</span> <a href="#/event/${eid}">${esc(eventTitle(entry))}</a> ${miniReport('claim', at(entry.title))}</h3>
        ${role ? `<p class="hint">${localText(role, ok)}</p>` : ''}
        <p>${localText((tr && tr.text) || en.text, ok)}</p>
      </div>`;
  }));
  const events = evBlocks.join('');
  const dynasties = (await Promise.all((p.rulers || []).map(([did, i]) => inDynasty(did, i, at, addSources)))).join('');
  return `${dynasties}${chapterBlocks ? `<h2>${esc(t('ui.person.chapters'))}</h2>${chapterBlocks}` : ''}${events ? `<h2>${esc(t('ui.person.events'))}</h2>${events}` : ''}`;
}

// What the story of a dynasty or group says about one of its rulers: the line in its list and
// every paragraph that names him or her.
async function inDynasty(did, i, at, addSources) {
  const d = dynastyPage(did);
  const lang = getLang();
  const data = d && await loadStory('dynasties', did, lang, (d.tr || []).includes(lang)).catch((err) => { console.warn(err); return null; });
  const r = data && data.en.rulers && data.en.rulers[i];
  if (!r) return '';
  const { en, tr } = data;
  addSources(en.sources, tr && tr.sources);
  const ok = lang === 'en' || !!tr;
  const x = (tr && tr.rulers && tr.rulers[i]) || r;
  // 'Anantavarman Chodaganga' is also found as 'Anantavarman', unless another ruler shares that name.
  const bare = r.name.replace(/\s*\([^)]*\)/g, '');
  const first = bare.split(' ')[0];
  const alone = first.length >= 6 && en.rulers.filter((q) => q.name.split(' ')[0] === first).length === 1;
  const names = alone ? [bare, first] : [bare];
  const told = [];
  (en.story || []).forEach((s, k) => s.text.forEach((para, m) => {
    if (!names.some((n) => new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^A-Za-z])`).test(para))) return;
    const t1 = tr && tr.story && tr.story[k] && tr.story[k].text[m];
    told.push(`<p>${localText(t1 || para, lang === 'en' || !!t1)}</p>`);
  }));
  return `<div class="person-part">
      <h2>${esc(t(d.kind === 'group' ? 'ui.dynasty.group' : 'ui.dynasty.dynasty'))}: <a href="#/dynasty/${did}">${esc(dynastyPageName(d))}</a> ${miniReport('claim', at(d.name))}</h2>
      ${told.length ? told.join('') : `${r.when ? `<p class="hint">${esc(x.when || r.when)}</p>` : ''}${r.note ? `<p>${localText(x.note || r.note, ok)}</p>` : ''}`}
    </div>`;
}

// The complete life story: summary, dated parts, what remains, how we know.
function storyHtml(en, tr, at) {
  const f = (key) => (tr && tr[key] !== undefined ? { v: tr[key], ok: true } : { v: en[key], ok: getLang() === 'en' });
  const summary = f('summary');
  const story = f('story');
  const legacy = f('legacy');
  const how = f('howWeKnow');
  const parts = (story.v || []).map((s, i) => `
      <div class="story-step" id="step-${i + 1}">
        <h3>${s.when ? `<span class="when">${esc(s.when)}</span> ` : ''}${localText(s.heading, story.ok)} ${miniReport('story', at(en.story[i] ? en.story[i].heading : s.heading))}</h3>
        ${(s.text || []).map((x) => `<p>${localText(x, story.ok)}</p>`).join('')}
      </div>`).join('');
  const legacyHtml = (legacy.v || []).map((x) => `<p>${localText(x, legacy.ok)}</p>`).join('');
  const howHtml = (how.v || []).map((h) => `<li><span class="label-chip label-${esc(h.label)}">${esc(t(`ui.labels.${h.label}`))}</span>${localText(h.text, how.ok)}</li>`).join('');
  return `
    <h2>${esc(t('ui.chapter.inBrief'))} ${miniReport('claim', at(t('ui.chapter.inBrief')))}</h2><p>${localText(summary.v, summary.ok)}</p>
    <h2 id="story">${esc(t('ui.person.story'))}</h2>${parts}
    ${legacyHtml ? `<h2 id="legacy">${esc(t('ui.person.legacy'))} ${miniReport('claim', at(t('ui.person.legacy')))}</h2>${legacyHtml}` : ''}
    ${howHtml ? `<h2 id="how">${esc(t('ui.chapter.howWeKnow'))} ${miniReport('claim', at(t('ui.chapter.howWeKnow')))}</h2><ul class="item-list">${howHtml}</ul>` : ''}`;
}

function connectedPeople(p, story) {
  const ids = [...((story && story.related) || [])];
  for (const d of p.dyn || []) {
    const page = dynastyPage(d);
    for (const id of (page && page.people) || []) ids.push(id);
  }
  return [...new Set(ids)].filter((id) => id !== p.id).map(personById).filter(Boolean).slice(0, 14);
}

let renderCount = 0;

export async function renderPerson(el, id) {
  const mine = ++renderCount;
  const p = personById(id);
  if (!p) {
    el.innerHTML = `<div class="page"><h1 class="page-title">${esc(t('ui.person.notFound'))}</h1><p><a href="#/people">${esc(t('ui.person.all'))}</a></p></div>`;
    return null;
  }
  const lang = getLang();
  const name = personName(p);
  const at = (part) => `${t('ui.person.kicker')} · ${p.name} · ${part}`;
  el.innerHTML = `<div class="page"><p class="hint">${esc(t('ui.event.loading'))}</p></div>`;

  const sources = new Map();
  const addSources = (list, tr) => (list || []).forEach((s, i) => {
    if (!sources.has(s.url)) sources.set(s.url, { title: (tr && tr[i] && tr[i].title) || s.title, url: s.url, unverified: s.unverified });
  });
  const story = p.story ? await loadStory('people', p.id, lang, (p.storyTr || []).includes(lang)).catch((err) => { console.warn(err); return null; }) : null;
  const fs = p.fs ? await freedomEntry(p.fs).catch((err) => { console.warn(err); return null; }) : null;

  let body = '';
  let english = '';
  let translated = lang !== 'en' && !!(p.names && p.names[lang]);
  if (story) {
    body = storyHtml(story.en, story.tr, at);
    addSources(story.en.sources, story.tr && story.tr.sources);
    english = JSON.stringify(story.en);
    translated = lang !== 'en' && !!story.tr;
  } else if (fs) {
    body = `<h2 id="story">${esc(t('ui.person.story'))} ${miniReport('story', at(t('ui.person.story')))}</h2>${fs.text.map((x) => `<p>${localText(x, fs.ok)}</p>`).join('')}`;
    addSources(fs.sources);
    english = fs.english;
  }
  const rest = story ? '' : await gathered(p, at, addSources);
  if (mine !== renderCount) return null;

  const eventLinks = [
    ...(story ? (p.events || []).map(([eid]) => eventById(eid)).filter(Boolean).map((e) => ({ y: e.y, html: `<li><span class="when">${esc(e.when)}</span><a href="#/event/${e.id}">${esc(eventTitle(e))}</a></li>` })) : []),
    ...((fs && fs.events) || []).map((e) => ({ y: e.y, html: `<li><span class="when">${esc(String(e.y))}</span><a href="#/freedom/${e.id}">${esc(freedomTitle(e))}</a></li>` })),
  ].sort((a, b) => a.y - b.y);
  const chapterLinks = story ? (p.chapters || []).map(([cid]) => chapterById(cid)).filter(Boolean)
    .map((ch) => `<li><a href="#/chapter/${ch.id}">${esc(chapterLabel(ch))}: ${esc(chapterField(ch, 'title').text)}</a></li>`).join('') : '';
  const mapYear = Math.max(-322, p.y);
  const places = (p.places || []).map((pid) => place(pid)).filter(Boolean)
    .map((pl) => `<a class="chip place-chip" href="#/map?year=${mapYear}&place=${pl.id}&zoom=6">${esc(placeLabel(pl))}</a>`).join(' ');
  const regionChips = (p.regions || []).map((r) => `<a class="chip region-chip" href="#/region/${r}">${esc(regionName(r))}</a>`).join(' ');
  const dynChips = (p.dyn || []).map(dynastyPage).filter(Boolean)
    .map((d) => `<a class="chip dyn-chip" href="#/dynasty/${d.id}">${esc(dynastyPageName(d))}</a>`).join(' ');
  const srcList = sourceItems([...sources.values()]);
  const role = roleLine(p);
  const pic = pictureOf(p.id);
  const connected = connectedPeople(p, story && story.en);
  const list = people();
  const at0 = list.indexOf(p);
  const step = (q, arrow) => (q ? `<a class="ghost-btn" href="#/person/${q.id}">${arrow === '←' ? '← ' : ''}${esc(personName(q))}${arrow === '→' ? ' →' : ''}</a>` : '<span></span>');

  el.innerHTML = `
    <div class="page">
      <div class="chapter-layout">
        <article class="chapter-article person-article">
          <nav class="breadcrumb" aria-label="${esc(t('ui.event.breadcrumb'))}">
            <a href="#/people">${esc(t('ui.person.list'))}</a> › <span>${esc(name)}</span>
          </nav>
          <header class="person-head">
            <figure>${portrait(p, 'large')}<figcaption>${pic
    ? `<a href="${esc(pic.url || pic.src)}" target="_blank" rel="noopener">${esc(t('ui.person.pictureBy', { credit: pic.credit || '' }))}</a>${pic.license ? ` · ${esc(pic.license)}` : ''}`
    : esc(t('ui.person.picture'))}</figcaption></figure>
            <div>
              <p class="kicker">${esc(t('ui.person.kicker'))} <span class="status-chip">${esc(t('ui.draft'))}</span>${translated ? ` <span class="status-chip">${esc(t('ui.draftTranslation'))}</span>` : ''}</p>
              <h1>${esc(name)}</h1>
              ${personWhen(p) ? `<p class="span">${esc(personWhen(p))}</p>` : ''}
              ${role.text && (story || fs || personRole(p).text) ? `<p class="one-line">${localText(role.text, role.translated)}</p>` : ''}
            </div>
          </header>
          ${dynChips || regionChips || places ? `<p class="event-chips">${dynChips} ${regionChips} ${places}</p>` : ''}
          <div class="notice">${esc(t(story || fs ? 'ui.person.storyNote' : 'ui.person.note'))}</div>
          <details class="sources-inline">
            <summary>${esc(t('ui.chapter.sourcesCount', { n: sources.size }))}</summary>
            <ol>${srcList}</ol>
          </details>
          <div class="btn-row">
            <a class="primary-btn" href="#/map?year=${mapYear}${(p.places || [])[0] ? `&place=${p.places[0]}&zoom=5.5` : ''}">${esc(t('ui.event.seeOnMap'))}</a>
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.event.whole')))}">${esc(t('ui.report.button'))}</button>
            ${pageTools('person', p.id)}
          </div>
          ${body}
          ${rest}
          ${eventLinks.length ? `<h2>${esc(t('ui.person.eventsOf'))}</h2><ul class="item-list">${eventLinks.map((x) => x.html).join('')}</ul>` : ''}
          ${chapterLinks ? `<h2>${esc(t('ui.person.inChapters'))}</h2><ul class="item-list">${chapterLinks}</ul>` : ''}
          ${connected.length ? `<h2>${esc(t('ui.person.related'))}</h2>${peopleStrip(connected)}` : ''}
          <nav class="chapter-nav page-nav">${step(list[at0 - 1], '←')}<a class="ghost-btn" href="#/people">${esc(t('ui.person.all'))}</a>${step(list[at0 + 1], '→')}</nav>
        </article>
        <aside class="sources-box">
          <h2>${esc(t('ui.chapter.sources'))}</h2>
          <ol>${srcList}</ol>
          <div class="box-actions">
            <button type="button" class="ghost-btn" data-report="claim" data-where="${esc(at(t('ui.chapter.sources')))}">${esc(t('ui.chapter.reportSource'))}</button>
          </div>
          <p class="hint">${esc(t(story ? 'ui.event.sourcesNote' : 'ui.person.sourcesNote'))}</p>
        </aside>
      </div>
    </div>`;
  if (english) applyGlossary(el, english);
  linkNames(el, { year: p.y, self: p.id });
  return name;
}
