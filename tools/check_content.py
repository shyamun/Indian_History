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
        for field in ('title', 'oneLine', 'summary'):
            if not chapters.get(cid, {}).get(field):
                warnings.append(f'{lang}.json: no {field} for {cid} (English is shown)')
            else:
                done += 1
        shown_en += english_texts.get(cid, 0) - done
    warnings.append(f'{lang}: {shown_en} chapter texts are shown in English with the "English" chip; '
                    f'{missing_link.get(lang, 0)} connection sentences have no {lang} text yet')

for w in warnings:
    print('warning:', w)
for e in errors:
    print('error:', e)
print(f'{len(index)} chapters, {len(places)} places, {len(regions)} regions checked: '
      f'{len(errors)} errors, {len(warnings)} warnings')
sys.exit(1 if errors else 0)
