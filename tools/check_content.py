#!/usr/bin/env python3
"""Check the app's content files for mistakes that would break the app.

Run from the project folder:  python3 tools/check_content.py
Exits with status 1 if it finds an error. Warnings do not fail the check.
"""
import json
import os
import sys

missing_link = {}  # language -> number of connection sentences still in English
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['hi', 'kn', 'ta', 'te', 'ml']
LABELS = {'evidence', 'tradition', 'debated'}
LEVELS = {'start', 'deeper', 'primary'}
errors = []
warnings = []


def load(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as fh:
        return json.load(fh)


def keys(obj, prefix=''):
    out = set()
    for k, v in obj.items():
        if k.startswith('_'):
            continue
        path = f'{prefix}.{k}' if prefix else k
        if isinstance(v, dict):
            out |= keys(v, path)
        else:
            out.add(path)
    return out


regions = {r['id'] for r in load('data/regions.json')['regions']}
places = {p['id']: p for p in load('data/places.json')['places']}
index = load('content/chapters/index.json')['chapters']

for p in places.values():
    if not (-180 <= p['lon'] <= 180 and -90 <= p['lat'] <= 90):
        errors.append(f"places.json: {p['id']} has bad coordinates")

prev_to = None
english_texts = {}  # chapter id -> number of text fields (title, one line, summary, lists)
for cid in index:
    ch = load(f'content/chapters/{cid}.json')
    where = f'{cid}.json'
    for field in ['id', 'num', 'from', 'to', 'title', 'oneLine', 'summary', 'bigPicture', 'regions',
                  'turningPoints', 'people', 'howWeKnow', 'connections', 'readNext', 'goSee', 'places', 'sources']:
        if field not in ch:
            errors.append(f'{where}: missing "{field}"')
    if 'world' in ch:
        errors.append(f'{where}: "world" was renamed "connections" (links between India and the outside world only)')
    english_texts[cid] = (3 + len(ch.get('bigPicture', [])) + len(ch.get('regions', [])) + len(ch.get('turningPoints', []))
                          + len(ch.get('people', [])) + len(ch.get('howWeKnow', [])) + len(ch.get('debates', []))
                          + len(ch.get('connections', [])) + len(ch.get('recent', [])) + len(ch.get('goSee', [])))
    if ch.get('id') != cid:
        errors.append(f'{where}: id is {ch.get("id")!r}')
    if ch.get('from', 0) > ch.get('to', 0):
        errors.append(f'{where}: "from" is after "to"')
    if cid != 'ch00' and prev_to is not None and ch.get('from') != prev_to + 1:
        warnings.append(f'{where}: starts at {ch.get("from")}, previous chapter ended at {prev_to}')
    if cid != 'ch00':
        prev_to = ch.get('to')
    for r in ch.get('regions', []):
        if r.get('r') not in regions:
            errors.append(f'{where}: unknown region {r.get("r")!r}')
    for pid in ch.get('places', []):
        if pid not in places:
            errors.append(f'{where}: unknown place {pid!r} in "places"')
    for tp in ch.get('turningPoints', []):
        if tp.get('fs') and os.path.exists(os.path.join(ROOT, 'content/freedom/index.json')) and tp['fs'] not in {e['id'] for e in load('content/freedom/index.json')['entries']}:
            errors.append(f'{where}: unknown freedom struggle page {tp["fs"]!r} in a turning point')
        if not isinstance(tp.get('y'), int):
            errors.append(f'{where}: turning point without a whole-number year: {tp.get("text", "")[:40]}')
        if tp.get('place') and tp['place'] not in places:
            errors.append(f'{where}: unknown place {tp["place"]!r} in a turning point')
    for g in ch.get('goSee', []):
        if g.get('place') and g['place'] not in places:
            errors.append(f'{where}: unknown place {g["place"]!r} in "goSee"')
    for h in ch.get('howWeKnow', []):
        if h.get('label') not in LABELS:
            errors.append(f'{where}: howWeKnow label {h.get("label")!r} is not one of {sorted(LABELS)}')
    for r in ch.get('readNext', []):
        if r.get('level') not in LEVELS:
            errors.append(f'{where}: readNext level {r.get("level")!r} is not one of {sorted(LEVELS)}')
    for s in ch.get('sources', []):
        if not str(s.get('url', '')).startswith('https://'):
            errors.append(f'{where}: source without an https link: {s.get("title")!r}')
    if not ch.get('sources'):
        errors.append(f'{where}: no sources')

# Full chapter translations: content/i18n/<lang>/chapters/<id>.json, same structure as the English file.
STRUCT_KEYS = {'id', 'num', 'from', 'to', 'approx', 'r', 'event', 'y', 'place', 'label', 'level', 'url'}
EVENT_STRUCT_KEYS = STRUCT_KEYS | {'chapter', 'places', 'regions', 'focus', 'related'}
COUNTED = ['bigPicture', 'regions', 'turningPoints', 'people', 'howWeKnow', 'debates', 'connections', 'recent', 'goSee']


def same_shape(en_v, tr_v, path, where, struct=STRUCT_KEYS):
    """Arrays keep their length and order; ids, years, places, labels and links are not changed."""
    if isinstance(en_v, list):
        if not isinstance(tr_v, list) or len(tr_v) != len(en_v):
            errors.append(f'{where}: {path} has {len(tr_v) if isinstance(tr_v, list) else "no"} items, English has {len(en_v)}')
            return
        for i, (a, b) in enumerate(zip(en_v, tr_v)):
            same_shape(a, b, f'{path}[{i}]', where, struct)
    elif isinstance(en_v, dict):
        if not isinstance(tr_v, dict):
            errors.append(f'{where}: {path} should be an object')
            return
        for k, v in en_v.items():
            if k in struct and k in tr_v and tr_v[k] != v:
                errors.append(f'{where}: {path}.{k} is {tr_v[k]!r}, English has {v!r} (ids, years, places and links are not translated)')
            elif k in tr_v:
                same_shape(v, tr_v[k], f'{path}.{k}', where, struct)


# ---------- Event pages (content/events) ----------
import re
EVENT_MARK = re.compile(r'\[\[event:([a-z0-9-]+)\|[^\]]+\]\]')
EVENT_FIELDS = ['id', 'chapter', 'y', 'when', 'title', 'places', 'regions', 'focus', 'summary', 'background', 'story',
                'people', 'aftermath', 'acrossRegions', 'howWeKnow', 'debates', 'timeline', 'goSee', 'readNext',
                'related', 'sources']


def words(value):
    if isinstance(value, str):
        return len(EVENT_MARK.sub(lambda m: m.group(0).split('|', 1)[1], value).split())
    if isinstance(value, list):
        return sum(words(v) for v in value)
    if isinstance(value, dict):
        return sum(words(v) for k, v in value.items() if k in ('heading', 'text', 'role'))
    return 0


def marked_events(value):
    if isinstance(value, str):
        return EVENT_MARK.findall(value)
    if isinstance(value, list):
        return [x for v in value for x in marked_events(v)]
    if isinstance(value, dict):
        return [x for v in value.values() for x in marked_events(v)]
    return []


event_ids = set()
events_written = 0
if not os.path.exists(os.path.join(ROOT, 'content/events/index.json')):
    errors.append('content/events/index.json is missing')
    ev_index = []
else:
    ev_index = load('content/events/index.json')['events']
ev_by_id = {}
for e in ev_index:
    if e['id'] in ev_by_id:
        errors.append(f"events/index.json: {e['id']} is listed twice")
    ev_by_id[e['id']] = e
    event_ids.add(e['id'])
    if e.get('chapter') not in index:
        errors.append(f"events/index.json: {e['id']} has unknown chapter {e.get('chapter')!r}")
    if e.get('place') and e['place'] not in places:
        errors.append(f"events/index.json: {e['id']} has unknown place {e['place']!r}")
    if not isinstance(e.get('y'), int):
        errors.append(f"events/index.json: {e['id']} has no whole-number year")
    if e.get('batch') not in (1, 2):
        errors.append(f"events/index.json: {e['id']} has batch {e.get('batch')!r}")
    path = os.path.join(ROOT, 'content/events', e['id'] + '.json')
    if e.get('written') != os.path.exists(path):
        errors.append(f"events/index.json: {e['id']} says written={e.get('written')} but the file "
                      f"{'is missing' if e.get('written') else 'exists'}")
for i in range(1, len(ev_index)):
    a, b = ev_index[i - 1], ev_index[i]
    if a['chapter'] == b['chapter'] and a['y'] > b['y']:
        warnings.append(f"events/index.json: {b['id']} comes before {a['id']} in time but after it in the list")

# Every turning point links to an event page; [[event:…]] markup points to real events.
for cid in index:
    ch = load(f'content/chapters/{cid}.json')
    for tp in ch.get('turningPoints', []):
        if not tp.get('event') and not tp.get('fs'):
            errors.append(f'{cid}.json: turning point without "event" or "fs": {tp.get("text", "")[:40]}')
        elif tp.get('event') and tp['event'] not in event_ids:
            errors.append(f'{cid}.json: turning point links to unknown event {tp["event"]!r}')
    for eid in marked_events(ch):
        if eid not in event_ids:
            errors.append(f'{cid}.json: [[event:{eid}|…]] points to an unknown event')

for e in ev_index:
    if not e.get('written') or not os.path.exists(os.path.join(ROOT, 'content/events', e['id'] + '.json')):
        continue
    events_written += 1
    where = f"events/{e['id']}.json"
    ev = load(f"content/events/{e['id']}.json")
    for field in EVENT_FIELDS:
        if field not in ev:
            errors.append(f'{where}: missing "{field}"')
    if ev.get('id') != e['id']:
        errors.append(f'{where}: id is {ev.get("id")!r}')
    if ev.get('chapter') != e['chapter']:
        errors.append(f'{where}: chapter {ev.get("chapter")!r} differs from the index ({e["chapter"]})')
    for pid in ev.get('places', []) + [ev.get('focus', {}).get('place')] + [g.get('place') for g in ev.get('goSee', [])]:
        if pid and pid not in places:
            errors.append(f'{where}: unknown place {pid!r}')
    for r in ev.get('regions', []) + [a.get('r') for a in ev.get('acrossRegions', [])]:
        if r not in regions:
            errors.append(f'{where}: unknown region {r!r}')
    for h in ev.get('howWeKnow', []):
        if h.get('label') not in LABELS:
            errors.append(f'{where}: howWeKnow label {h.get("label")!r} is not one of {sorted(LABELS)}')
    for r in ev.get('readNext', []):
        if r.get('level') not in LEVELS:
            errors.append(f'{where}: readNext level {r.get("level")!r} is not one of {sorted(LEVELS)}')
    for rid in ev.get('related', []) + marked_events(ev):
        if rid not in event_ids:
            errors.append(f'{where}: links to unknown event {rid!r}')
    srcs = ev.get('sources', [])
    for s in srcs:
        if not str(s.get('url', '')).startswith('https://'):
            errors.append(f'{where}: source without an https link: {s.get("title")!r}')
    if len(srcs) < 3:
        errors.append(f'{where}: {len(srcs)} sources (at least three are needed)')
    if srcs and all('wikipedia.org' in s.get('url', '') for s in srcs):
        errors.append(f'{where}: every source is Wikipedia (at least one must be a book, inscription, report, museum or university page)')
    n_unverified = sum(1 for s in srcs if s.get('unverified'))
    if n_unverified:
        warnings.append(f'{where}: {n_unverified} of {len(srcs)} sources are marked unverified (not opened when written)')
    for key, lo, hi in (('summary', 80, 120), ('background', 300, 600), ('story', 800, 1500), ('aftermath', 300, 600)):
        n = words(ev.get(key, ''))
        if n < lo or n > hi * 1.2:
            warnings.append(f'{where}: {key} has {n} words (guide: {lo}-{hi})')
    total = words([ev.get(k) for k in EVENT_FIELDS if k not in ('id', 'chapter', 'y', 'places', 'regions', 'focus', 'related', 'sources')])
    if total < 2000:
        warnings.append(f'{where}: about {total} words in all (guide: 2,000-3,500)')
    untranslated = [lang for lang in LANGS if not os.path.exists(os.path.join(ROOT, f"content/i18n/{lang}/events/{e['id']}.json"))]
    if untranslated:
        warnings.append(f'{where}: no translation yet in {", ".join(untranslated)} (English is shown with the "English" chip)')
    for lang in LANGS:
        if lang not in untranslated:
            same_shape(ev, load(f"content/i18n/{lang}/events/{e['id']}.json"), e['id'], f"i18n/{lang}/events/{e['id']}.json", EVENT_STRUCT_KEYS)
        if lang not in untranslated and lang not in e.get('translated', []):
            errors.append(f"events/index.json: {e['id']} has a {lang} translation file but 'translated' does not list {lang}")

core = {r['id'] for r in load('data/regions.json')['regions'] if r.get('core')}
for d in load('data/dynasties.json')['dynasties']:
    if d['r'] in regions and d['r'] not in core:
        link = d.get('link') or {}
        if not link.get('en'):
            errors.append(f"dynasties.json: {d['n']} is outside the subcontinent but has no 'link' sentence (connected powers only)")
        for lang in LANGS:
            if link.get('en') and not link.get(lang):
                missing_link[lang] = missing_link.get(lang, 0) + 1
    if d['r'] not in regions:
        errors.append(f"dynasties.json: unknown region {d['r']!r} for {d['n']}")
    if d['f'] > d['t']:
        errors.append(f"dynasties.json: {d['n']} starts after it ends")

# Connected powers on the map (tier B by a named link) and polity names.
if os.path.exists(os.path.join(ROOT, 'data/connections.json')):
    for c in load('data/connections.json')['connections']:
        if not c.get('link', {}).get('en'):
            errors.append(f"connections.json: {c.get('name')} has no English link sentence")
        if not c.get('sources'):
            errors.append(f"connections.json: {c.get('name')} has no source")
        for lang in LANGS:
            if c.get('link', {}).get('en') and not c['link'].get(lang):
                missing_link[lang] = missing_link.get(lang, 0) + 1
if os.path.exists(os.path.join(ROOT, 'data/polity_names.json')):
    names = load('data/polity_names.json')['names']
    for lang in LANGS:
        n = sum(1 for v in names.values() if not v.get(lang))
        if n:
            warnings.append(f'polity_names.json: {n} of {len(names)} map names have no {lang} name yet (English is shown)')
    # dynasties.json 'map' lists the map polities a dynasty appears as; where a map name carries
    # 'dyn', it must read the same as that dynasty (without a trailing bracket) in every language.
    dyns = {d['n']: d for d in load('data/dynasties.json')['dynasties']}
    for d in dyns.values():
        for m in d.get('map', []):
            if m not in names:
                errors.append(f"dynasties.json: {d['n']} lists map name {m!r}, which is not in polity_names.json")
    strip_br = lambda s: re.sub(r'\s*\([^()]*\)\s*$', '', s or '')
    for key, v in names.items():
        if not v.get('dyn'):
            continue
        d = dyns.get(v['dyn'])
        if not d or key not in d.get('map', []):
            errors.append(f"polity_names.json: {key} names dynasty {v['dyn']!r}, which does not list it under 'map'")
            continue
        for lang in ['en'] + LANGS:
            want = strip_br(d['n'] if lang == 'en' else d.get('names', {}).get(lang))
            if want and v.get(lang) != want:
                errors.append(f"polity_names.json: {key} ({lang}) reads {v.get(lang)!r} but dynasty {d['n']!r} reads {want!r}")

# No links to Google Translate anywhere (translations live in the app itself).
for folder in ['assets/js', 'assets/css', 'content', 'data']:
    for dirpath, _, files in os.walk(os.path.join(ROOT, folder)):
        for fn in files:
            if fn.endswith(('.js', '.css', '.json', '.html')):
                with open(os.path.join(dirpath, fn), encoding='utf-8') as fh:
                    if 'translate.google' in fh.read():
                        errors.append(f'{os.path.relpath(os.path.join(dirpath, fn), ROOT)}: link to Google Translate')
with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as fh:
    if 'translate.google' in fh.read():
        errors.append('index.html: link to Google Translate')

def translated_count(en_ch, tr_ch):
    n = sum(1 for f in ('title', 'oneLine', 'summary') if tr_ch.get(f) and tr_ch.get(f) != en_ch.get(f))
    for key in COUNTED:
        for a, b in zip(en_ch.get(key, []), tr_ch.get(key, [])):
            ta = a if isinstance(a, str) else a.get('text')
            tb = b if isinstance(b, str) else (b or {}).get('text')
            if tb and tb != ta:
                n += 1
    return n


ch_index = load('content/chapters/index.json')
full_tr = {}  # lang -> {chapter id -> number of translated texts}
for lang in LANGS:
    listed = set((ch_index.get('translated') or {}).get(lang, []))
    full_tr[lang] = {}
    for cid in index:
        path = os.path.join(ROOT, f'content/i18n/{lang}/chapters/{cid}.json')
        exists = os.path.exists(path)
        if exists != (cid in listed):
            errors.append(f"chapters/index.json: 'translated.{lang}' {'lacks' if exists else 'lists'} {cid}, "
                          f"but the file {'exists' if exists else 'is missing'}")
        if not exists:
            continue
        en_ch = load(f'content/chapters/{cid}.json')
        tr_ch = load(f'content/i18n/{lang}/chapters/{cid}.json')
        where = f'i18n/{lang}/chapters/{cid}.json'
        if tr_ch.get('id') != cid:
            errors.append(f'{where}: id is {tr_ch.get("id")!r}')
        same_shape(en_ch, tr_ch, cid, where)
        full_tr[lang][cid] = translated_count(en_ch, tr_ch)
        left = english_texts[cid] - full_tr[lang][cid]
        if left:
            warnings.append(f'{where}: {left} texts are still the English ones')

if os.path.exists(os.path.join(ROOT, 'content/i18n/glossary.json')):
    terms = load('content/i18n/glossary.json').get('terms', {})
    for lang in LANGS:
        n = sum(1 for tr in terms.values() if not tr.get(lang))
        if n:
            warnings.append(f'glossary.json: {n} of {len(terms)} terms have no {lang} word yet')
    # Glossary taps: a term with a definition needs it in English and every language.
    for term, tr in terms.items():
        if 'def' in tr:
            for lang in ['en'] + LANGS:
                if not (tr['def'] or {}).get(lang):
                    errors.append(f'glossary.json: "{term}" has a definition but none in {lang}')

en = load('content/i18n/en.json')
en_keys = keys(en)
for lang in LANGS:
    tr = load(f'content/i18n/{lang}.json')
    chapters = tr.pop('chapters', {})
    missing = en_keys - keys(tr)
    if missing:
        warnings.append(f'{lang}.json: {len(missing)} keys fall back to English, e.g. {sorted(missing)[:3]}')
    shown_en = 0
    for cid in index:
        done = 0
        if cid in full_tr[lang]:
            shown_en += english_texts.get(cid, 0) - full_tr[lang][cid]
            continue
        for field in ('title', 'oneLine', 'summary'):
            if not chapters.get(cid, {}).get(field):
                warnings.append(f'{lang}.json: no {field} for {cid} (English is shown)')
            else:
                done += 1
        shown_en += english_texts.get(cid, 0) - done
    warnings.append(f'{lang}: {shown_en} chapter texts are shown in English with the "English" chip; '
                    f'{missing_link.get(lang, 0)} connection sentences have no {lang} text yet')

# The search index must match the content it was built from (tools/build_search.py).
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_search
for lang in ['en'] + LANGS:
    path = f'content/search/{lang}.json'
    if not os.path.exists(os.path.join(ROOT, path)):
        errors.append(f'{path} is missing: run python3 tools/build_search.py')
    elif load(path).get('entries') != build_search.build(lang):
        errors.append(f'{path} is out of date: run python3 tools/build_search.py')

# States for "My state through time" (data/states.json) and the list built from them.
import build_states
region_ids = {r['id'] for r in load('data/regions.json')['regions']}
for st in load('data/states.json')['states']:
    for pid in st['places']:
        if pid not in places:
            errors.append(f"states.json: {st['id']} names unknown place {pid}")
    if st.get('r') and st['r'] not in region_ids:
        errors.append(f"states.json: {st['id']} has unknown region {st['r']}")
    for lang in LANGS:
        if not (st.get('names') or {}).get(lang):
            warnings.append(f"states.json: {st['id']} has no {lang} name")
built = {k: v for k, v in build_states.build().items()}
if load('data/state_rulers.json').get('points') != built:
    errors.append('data/state_rulers.json is out of date: run python3 tools/build_states.py')

# People pages (content/people/index.json) must match the chapters and events they come from.
import build_people
if not os.path.exists(os.path.join(ROOT, 'content/people/index.json')):
    errors.append('content/people/index.json is missing: run python3 tools/build_people.py')
elif load('content/people/index.json').get('people') != build_people.build():
    errors.append('content/people/index.json is out of date: run python3 tools/build_people.py')
else:
    for lang, rows in build_people.link_names(load('content/people/index.json')['people']).items():
        path = f'content/people/links/{lang}.json'
        if not os.path.exists(os.path.join(ROOT, path)) or load(path).get('names') != rows:
            errors.append(f'{path} is out of date: run python3 tools/build_people.py')

# The Dynasties & groups tab (content/dynasties), checked by tools/build_dynasties.py.
import build_dynasties
dy_errors, dy_warnings = build_dynasties.check()
errors += dy_errors
warnings += dy_warnings

# Chapter story pages ("pages"): 5 to 10 pages in all is the aim; every link must point somewhere real.
LINK = re.compile(r'\[\[(event|person|fs|dynasty):([a-z0-9-]+)(?:#([a-z0-9-]+))?\|[^\]]+\]\]')
FS_IDS = {e['id'] for e in load('content/freedom/index.json')['entries']} if os.path.exists(os.path.join(ROOT, 'content/freedom/index.json')) else set()
PARTS = {'background', 'story', 'people', 'aftermath', 'across', 'how'}
person_ids = set()
if os.path.exists(os.path.join(ROOT, 'content/people/index.json')):
    person_ids = {x['id'] for x in load('content/people/index.json').get('people', [])}
dynasty_ids = {d['id'] for d in load('content/dynasties/index.json')['dynasties']} if os.path.exists(os.path.join(ROOT, 'content/dynasties/index.json')) else set()


def check_links(value, where):
    """Every [[event:…]], [[person:…]], [[fs:…]] and [[dynasty:…]] in a text must point to a page that exists."""
    for kind, target, part in LINK.findall(json.dumps(value, ensure_ascii=False)):
        known = {'event': event_ids, 'person': person_ids, 'fs': FS_IDS, 'dynasty': dynasty_ids}[kind]
        if known and target not in known:
            errors.append(f'{where}: [[{kind}:{target}|…]] points to a page that does not exist')
        if kind == 'event' and part.startswith('step-') and target in ev_by_id and ev_by_id[target].get('written'):
            steps = len(load(f'content/events/{target}.json').get('story', []))
            if not part[5:].isdigit() or not 1 <= int(part[5:]) <= steps:
                errors.append(f'{where}: {target}#{part} but that event has {steps} story parts')
    for odd in re.findall(r'\[\[[^\]]*\]\]', json.dumps(value, ensure_ascii=False)):
        if not LINK.fullmatch(odd):
            errors.append(f'{where}: cannot read the link {odd}')


# Life stories (content/people/stories) and the links in event and dynasty pages.
STORY_FIELDS = ['id', 'name', 'tagline', 'summary', 'story', 'legacy', 'howWeKnow', 'sources']
stories_dir = os.path.join(ROOT, 'content/people/stories')
story_files = sorted(f for f in os.listdir(stories_dir) if f.endswith('.json')) if os.path.isdir(stories_dir) else []
for fn in story_files:
    where = f'people/stories/{fn}'
    st = load(f'content/people/stories/{fn}')
    for field in STORY_FIELDS:
        if not st.get(field):
            errors.append(f'{where}: missing "{field}"')
    if st.get('id') != fn[:-5]:
        errors.append(f'{where}: id is {st.get("id")!r}')
    for rid in st.get('related', []):
        if rid not in person_ids:
            errors.append(f'{where}: "related" names unknown person {rid!r}')
    for pid in st.get('places', []):
        if pid not in places:
            errors.append(f'{where}: unknown place {pid!r}')
    for h in st.get('howWeKnow', []):
        if h.get('label') not in LABELS:
            errors.append(f'{where}: howWeKnow label {h.get("label")!r} is not one of {sorted(LABELS)}')
    for s in st.get('sources', []):
        if not str(s.get('url', '')).startswith('https://'):
            errors.append(f'{where}: source without an https link: {s.get("title")!r}')
    if st.get('sources') and all('wikipedia.org' in s.get('url', '') for s in st['sources']):
        errors.append(f'{where}: every source is Wikipedia (add a book, inscription, report, museum or university page)')
    check_links(st, where)
    for lang in LANGS:
        path = f'content/i18n/{lang}/people/{fn}'
        if not os.path.exists(os.path.join(ROOT, path)):
            continue
        tr = load(path)
        if [len(x.get('text', [])) for x in tr.get('story', [])] != [len(x['text']) for x in st['story']]:
            errors.append(f'{path}: the story must have the same parts and paragraphs as English')
        for key in ('legacy', 'howWeKnow'):
            if key in tr and len(tr[key]) != len(st.get(key, [])):
                errors.append(f'{path}: "{key}" has {len(tr[key])} items, English has {len(st.get(key, []))}')
        check_links(tr, path)
for e in ev_index:
    if e.get('written'):
        check_links(load(f"content/events/{e['id']}.json"), f"events/{e['id']}.json")
        for lang in e.get('translated', []):
            check_links(load(f"content/i18n/{lang}/events/{e['id']}.json"), f"i18n/{lang}/events/{e['id']}.json")
for did in dynasty_ids:
    check_links(load(f'content/dynasties/{did}.json'), f'dynasties/{did}.json')
    for lang in LANGS:
        if os.path.exists(os.path.join(ROOT, f'content/i18n/{lang}/dynasties/{did}.json')):
            check_links(load(f'content/i18n/{lang}/dynasties/{did}.json'), f'i18n/{lang}/dynasties/{did}.json')
for lang in LANGS:
    n_people = sum(1 for fn in story_files if os.path.exists(os.path.join(ROOT, f'content/i18n/{lang}/people/{fn}')))
    n_dyn = sum(1 for did in dynasty_ids if os.path.exists(os.path.join(ROOT, f'content/i18n/{lang}/dynasties/{did}.json')))
    if n_people < len(story_files) or n_dyn < len(dynasty_ids):
        warnings.append(f'{lang}: {n_people} of {len(story_files)} life stories and {n_dyn} of {len(dynasty_ids)} dynasty pages are translated')
print(f'{len(person_ids)} people ({len(story_files)} complete life stories), {len(dynasty_ids)} dynasty and group pages')

# Pictures of people added by the maintainer (data/portraits.json).
for pid, pic in load('data/portraits.json').get('portraits', {}).items():
    where = f'portraits.json: {pid}'
    if pid not in person_ids:
        errors.append(f'{where}: no such person')
    for field in ('src', 'credit', 'license', 'url'):
        if not pic.get(field):
            errors.append(f'{where}: missing "{field}"')
    if pic.get('src') and not pic['src'].startswith('https://') and not os.path.exists(os.path.join(ROOT, pic['src'])):
        errors.append(f'{where}: file {pic["src"]} is missing')

pages_done = 0
for cid in index:
    ch = load(f'content/chapters/{cid}.json')
    pages = ch.get('pages') or []
    if not pages:
        continue
    pages_done += 1
    total_words = 0
    for i, pg in enumerate(pages, 1):
        where = f'{cid}.json page {i}'
        if not pg.get('title') or not isinstance(pg.get('body'), list) or not pg['body']:
            errors.append(f'{where}: needs a "title" and a non-empty "body" list')
            continue
        w = sum(len(re.sub(LINK, lambda m: m.group(0).split('|', 1)[1], b).split()) for b in pg['body'])
        total_words += w
        if w < 300:
            warnings.append(f'{where}: only {w} words (aim for 400–650)')
        for b in pg['body']:
            for kind, target, part in LINK.findall(b):
                if kind == 'person':
                    if person_ids and target not in person_ids:
                        errors.append(f'{where}: unknown person {target!r}')
                    continue
                if kind == 'fs':
                    if target not in FS_IDS:
                        errors.append(f'{where}: unknown freedom struggle page {target!r}')
                    continue
                if kind == 'dynasty':
                    if target not in dynasty_ids:
                        errors.append(f'{where}: unknown dynasty page {target!r}')
                    continue
                path = os.path.join(ROOT, 'content/events', f'{target}.json')
                if not os.path.exists(path):
                    errors.append(f'{where}: unknown event {target!r}')
                    continue
                if part:
                    if part.startswith('step-'):
                        n = int(part[5:]) if part[5:].isdigit() else 0
                        steps = len(load(f'content/events/{target}.json').get('story', []))
                        if not 1 <= n <= steps:
                            errors.append(f'{where}: {target}#{part} but that event has {steps} story parts')
                    elif part not in PARTS:
                        errors.append(f'{where}: unknown part #{part} (use step-N or one of {sorted(PARTS)})')
    if not 5 <= len(pages) + 3 <= 12:
        warnings.append(f'{cid}.json: {len(pages)} story pages; with the 3 fixed pages that is {len(pages) + 3} pages (aim for 8–11)')
    linked = {t for pg in pages for b in pg.get('body', []) for k, t, _ in LINK.findall(b) if k == 'event'}
    missing = [e['id'] for e in ev_index if e.get('chapter') == cid and e['id'] not in linked]
    if missing:
        warnings.append(f'{cid}.json: story pages do not link these chapter events yet: {", ".join(missing)}')
    for lang in ['hi', 'kn', 'ta', 'te', 'ml']:
        tpath = os.path.join(ROOT, 'content/i18n', lang, 'chapters', f'{cid}.json')
        tr_pages = load(f'content/i18n/{lang}/chapters/{cid}.json').get('pages') if os.path.exists(tpath) else None
        if not tr_pages:
            warnings.append(f'{lang}: {cid} story pages not translated yet')
        elif len(tr_pages) != len(pages) or any(len(a.get('body', [])) != len(b.get('body', [])) for a, b in zip(tr_pages, pages)):
            errors.append(f'{lang}/chapters/{cid}.json: "pages" must have the same pages and paragraphs as English')
print(f'story pages written for {pages_done} of {len(index)} chapters')

# The freedom struggle collection (content/freedom), checked by tools/build_freedom.py.
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import build_freedom  # noqa: E402
fs_errors, fs_warnings = build_freedom.check()
errors += fs_errors
warnings += fs_warnings

for w in warnings:
    print('warning:', w)
for e in errors:
    print('error:', e)
print(f'{len(index)} chapters, {len(ev_index)} event pages ({events_written} written), {len(places)} places, {len(regions)} regions checked: '
      f'{len(errors)} errors, {len(warnings)} warnings')
sys.exit(1 if errors else 0)
