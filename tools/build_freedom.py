#!/usr/bin/env python3
"""Build and check the freedom struggle collection (1857–1947).

English entries live in content/freedom/batches/<batch>.json:
  {"batch": "e01", "entries": [ ... ]}
An event entry:   {"id", "kind": "event", "y", "when", "title", "place"?, "regions", "text": [paragraphs],
                   "people"?: [fighter ids], "full"?: id of a full event page, "src": ["wp:Article_title", ...]}
A fighter entry:  {"id", "kind": "fighter", "name", "life", "y", "role", "place"?, "regions", "text": [...],
                   "events"?: [event ids of this collection], "full"?: id of a full event page, "src": [...]}
"src" items are "wp:<English Wikipedia title>" or a full https address; all are marked unverified.

Translations live in content/i18n/<lang>/freedom/<batch>.json:
  {"entries": {"<id>": {"title" or "name", "when" or "role", "text": [same number of paragraphs]}}}

Run from the project folder:  python3 tools/build_freedom.py
It writes content/freedom/index.json (the list the app loads first). With --check it only checks.
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['hi', 'kn', 'ta', 'te', 'ml']
BATCHES = os.path.join(ROOT, 'content', 'freedom', 'batches')
OUT = os.path.join(ROOT, 'content', 'freedom', 'index.json')


def load(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)


def build():
    errors, warnings = [], []
    regions = {r['id'] for r in load(os.path.join(ROOT, 'data/regions.json'))['regions']}
    places = {p['id'] for p in load(os.path.join(ROOT, 'data/places.json'))['places']}
    full_events = {e['id'] for e in load(os.path.join(ROOT, 'content/events/index.json'))['events']}
    entries, seen = [], {}
    for name in sorted(os.listdir(BATCHES)) if os.path.isdir(BATCHES) else []:
        if not name.endswith('.json'):
            continue
        batch = name[:-5]
        data = load(os.path.join(BATCHES, name))
        if data.get('batch') != batch:
            errors.append(f'freedom/{name}: "batch" should be {batch!r}')
        for e in data.get('entries', []):
            where = f'freedom/{name}: {e.get("id")}'
            if e.get('id') in seen:
                errors.append(f'{where}: id also used in {seen[e["id"]]}')
            seen[e.get('id')] = name
            kind = e.get('kind')
            need = ['id', 'kind', 'y', 'regions', 'text', 'src'] + (['when', 'title'] if kind == 'event' else ['name', 'life', 'role'])
            for f in need:
                if f not in e:
                    errors.append(f'{where}: missing "{f}"')
            if kind not in ('event', 'fighter'):
                errors.append(f'{where}: kind must be "event" or "fighter"')
            if not isinstance(e.get('y'), int) or not 1800 <= e.get('y', 0) <= 1950:
                errors.append(f'{where}: "y" must be a whole year between 1800 and 1950')
            if e.get('place') and e['place'] not in places:
                errors.append(f'{where}: unknown place {e["place"]!r}')
            for r in e.get('regions', []):
                if r not in regions:
                    errors.append(f'{where}: unknown region {r!r}')
            if e.get('full') and e['full'] not in full_events:
                errors.append(f'{where}: unknown full event page {e["full"]!r}')
            if not isinstance(e.get('text'), list) or not all(isinstance(p, str) and p for p in e.get('text', [])):
                errors.append(f'{where}: "text" must be a list of paragraphs')
            for s in e.get('src', []):
                if not (s.startswith('wp:') or s.startswith('https://')):
                    errors.append(f'{where}: bad source {s!r}')
            e['_batch'] = batch
            entries.append(e)
    ids = {e['id'] for e in entries}
    for e in entries:
        for ref in e.get('people', []) + e.get('events', []):
            if ref not in ids:
                warnings.append(f'freedom/{e["_batch"]}: {e["id"]} links to {ref!r}, which has no entry yet')

    tr_of = {}
    for lang in LANGS:
        folder = os.path.join(ROOT, 'content', 'i18n', lang, 'freedom')
        for name in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
            if not name.endswith('.json'):
                continue
            batch = name[:-5]
            data = load(os.path.join(folder, name)).get('entries', {})
            for eid, tr in data.items():
                en = next((x for x in entries if x['id'] == eid), None)
                where = f'i18n/{lang}/freedom/{name}: {eid}'
                if not en:
                    errors.append(f'{where}: no English entry')
                    continue
                if en['_batch'] != batch:
                    errors.append(f'{where}: English entry is in batch {en["_batch"]}')
                if len(tr.get('text', [])) != len(en['text']):
                    errors.append(f'{where}: {len(tr.get("text", []))} paragraphs, English has {len(en["text"])}')
                head = 'title' if en['kind'] == 'event' else 'name'
                sub = 'when' if en['kind'] == 'event' else 'role'
                if not tr.get(head) or not tr.get(sub):
                    errors.append(f'{where}: missing "{head}" or "{sub}"')
                tr_of.setdefault(eid, {})[lang] = {head: tr.get(head, ''), sub: tr.get(sub, '')}

    out = []
    for e in sorted(entries, key=lambda x: (x['y'], x['kind'], x['id'])):
        row = {'id': e['id'], 'kind': e['kind'], 'y': e['y'], 'b': e['_batch'], 'regions': e['regions']}
        for f in ('when', 'title', 'name', 'life', 'role', 'place', 'full'):
            if e.get(f):
                row[f] = e[f]
        if e.get('people'):
            row['people'] = e['people']
        if e.get('events'):
            row['events'] = e['events']
        if e['id'] in tr_of:
            row['tr'] = tr_of[e['id']]
        out.append(row)
    return out, errors, warnings


def text_of(rows):
    return json.dumps({'_note': 'Built by tools/build_freedom.py from content/freedom/batches and their translations. Do not edit by hand.',
                       'entries': rows}, ensure_ascii=False, separators=(',', ':')) + '\n'


def check():
    """Used by check_content.py: returns (errors, warnings)."""
    rows, errors, warnings = build()
    current = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
    if rows and current != text_of(rows):
        errors.append('content/freedom/index.json is out of date: run python3 tools/build_freedom.py')
    return errors, warnings


if __name__ == '__main__':
    if '--check' in sys.argv:
        errs, warns = check()
    else:
        rows, errs, warns = build()
        if not errs:
            with open(OUT, 'w', encoding='utf-8') as fh:
                fh.write(text_of(rows))
            n_ev = sum(1 for r in rows if r['kind'] == 'event')
            print(f'Wrote {OUT}: {n_ev} events, {len(rows) - n_ev} fighters')
    for w in warns:
        print('warning:', w)
    for e in errs:
        print('error:', e)
    sys.exit(1 if errs else 0)
