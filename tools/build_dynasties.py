#!/usr/bin/env python3
"""Build content/dynasties/index.json, the list behind the Dynasties & groups tab, from the story
files content/dynasties/<id>.json, and check them.

A story file:
  {"id", "kind": "dynasty" | "group", "name", "names": {"hi": …}, "from", "to",
   "tagline", "taglineTr": {"hi": …}, "regions": [region ids], "place": place id of the main seat,
   "emblem": a sign from assets/js/emblem.js, "rows": [names in data/dynasties.json],
   "focus": {"year", "zoom"}, "summary", "story": [{"heading", "when", "text": […]}],
   "legacy": […], "howWeKnow": [{"label", "text"}],
   "rulers": [{"p": person id, "name", "when", "note"}], "members": [person ids],
   "events": [event ids], "chapters": [chapter ids], "related": [dynasty ids],
   "sources": [{"title", "url", "unverified": true}]}
The story is told from the side of the house or group; what is personal about one king or leader
belongs in that person's story (content/people/stories).
Translations: content/i18n/<lang>/dynasties/<id>.json with summary, story, legacy, howWeKnow and
rulers (name, when, note) in the same order.

"rows" ties the page to the ruler list (data/dynasties.json), and through it to the names on the
map, so the timeline, the panel and the map popups can open the story.

Plain Python, no extra packages. Run it after changing a story or the people list:
    python3 tools/build_dynasties.py
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['hi', 'kn', 'ta', 'te', 'ml']
FOLDER = os.path.join(ROOT, 'content/dynasties')
OUT = os.path.join(FOLDER, 'index.json')
NEED = ['id', 'kind', 'name', 'from', 'to', 'tagline', 'regions', 'summary', 'story', 'chapters', 'sources']


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as fh:
        return json.load(fh)


def build():
    """Returns (rows, errors, warnings); also used by tools/check_content.py."""
    errors, warnings = [], []
    people = {p['id'] for p in load('content/people/index.json')['people']}
    events = {e['id'] for e in load('content/events/index.json')['events']}
    places = {p['id'] for p in load('data/places.json')['places']}
    regions = {r['id'] for r in load('data/regions.json')['regions']}
    chapters = set(load('content/chapters/index.json')['chapters'])
    table = {}
    for d in load('data/dynasties.json')['dynasties']:
        table.setdefault(d['n'], []).append(d)
    with open(os.path.join(ROOT, 'assets/js/emblem.js'), encoding='utf-8') as fh:
        signs = set(re.findall(r"^  ([a-z]+): '<", fh.read(), re.M))

    stories = {}
    for name in sorted(os.listdir(FOLDER)) if os.path.isdir(FOLDER) else []:
        if name.endswith('.json') and name != 'index.json':
            stories[name[:-5]] = load(f'content/dynasties/{name}')
    rows, taken = [], {}
    for did, d in stories.items():
        where = f'dynasties/{did}.json'
        for f in NEED:
            if f not in d:
                errors.append(f'{where}: missing "{f}"')
        if d.get('id') != did:
            errors.append(f'{where}: id is {d.get("id")!r}')
        if d.get('kind') not in ('dynasty', 'group'):
            errors.append(f'{where}: kind must be "dynasty" or "group"')
        if d.get('emblem') and d['emblem'] not in signs:
            errors.append(f'{where}: unknown emblem {d["emblem"]!r}')
        for r in d.get('regions', []):
            if r not in regions:
                errors.append(f'{where}: unknown region {r!r}')
        if d.get('place') and d['place'] not in places:
            errors.append(f'{where}: unknown place {d["place"]!r}')
        for e in d.get('events', []):
            if e not in events:
                errors.append(f'{where}: unknown event {e!r}')
        for c in d.get('chapters', []):
            if c not in chapters:
                errors.append(f'{where}: unknown chapter {c!r}')
        for r in d.get('related', []):
            if r not in stories:
                warnings.append(f'{where}: related page {r!r} is not written yet')
        for p in [r.get('p') for r in d.get('rulers', []) if r.get('p')] + d.get('members', []):
            if p not in people:
                errors.append(f'{where}: unknown person {p!r}')
        for s in d.get('sources', []):
            if not str(s.get('url', '')).startswith('https://'):
                errors.append(f'{where}: source without an https link: {s.get("title")!r}')
        if d.get('sources') and all('wikipedia.org' in s.get('url', '') for s in d['sources']):
            errors.append(f'{where}: every source is Wikipedia (add a book, inscription, report, museum or university page)')
        maps = []
        for n in d.get('rows', []):
            if n not in table:
                errors.append(f'{where}: {n!r} is not in data/dynasties.json')
                continue
            if n in taken:
                errors.append(f'{where}: {n!r} already belongs to {taken[n]}')
            taken[n] = did
            for row in table[n]:
                for m in row.get('map', []):
                    if m not in maps:
                        maps.append(m)
        done = []
        for lang in LANGS:
            path = f'content/i18n/{lang}/dynasties/{did}.json'
            if not os.path.exists(os.path.join(ROOT, path)):
                continue
            tr = load(path)
            done.append(lang)
            if [len(s.get('text', [])) for s in tr.get('story', [])] != [len(s['text']) for s in d.get('story', [])]:
                errors.append(f'i18n/{lang}/dynasties/{did}.json: the story must have the same parts and paragraphs as English')
            for key in ('legacy', 'howWeKnow', 'rulers'):
                if key in tr and len(tr[key]) != len(d.get(key, [])):
                    errors.append(f'i18n/{lang}/dynasties/{did}.json: "{key}" has {len(tr[key])} items, English has {len(d.get(key, []))}')
        row = {'id': did, 'kind': d.get('kind'), 'name': d.get('name'), 'from': d.get('from'), 'to': d.get('to'),
               'tagline': d.get('tagline'), 'regions': d.get('regions', []), 'chapters': d.get('chapters', [])}
        if d.get('approx'):
            row['approx'] = 1
        for f in ('names', 'taglineTr', 'place', 'emblem', 'rows'):
            if d.get(f):
                row[f] = d[f]
        if maps:
            row['map'] = maps
        ids = []
        for p in [r.get('p') for r in d.get('rulers', [])] + d.get('members', []):
            if p and p not in ids:
                ids.append(p)
        if ids:
            row['people'] = ids
        if done:
            row['tr'] = done
        missing = [lang for lang in LANGS if not (d.get('names') or {}).get(lang)]
        if missing:
            warnings.append(f'{where}: no name in {", ".join(missing)}')
        rows.append(row)
    rows.sort(key=lambda r: (r['from'], r['to'], r['id']))
    return rows, errors, warnings


def text_of(rows):
    return ('{"_note": "Built by tools/build_dynasties.py from the story files in this folder. Do not edit by hand.", "dynasties": [\n'
            + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]}\n')


def check():
    rows, errors, warnings = build()
    current = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
    if current != text_of(rows):
        errors.append('content/dynasties/index.json is out of date: run python3 tools/build_dynasties.py')
    return errors, warnings


if __name__ == '__main__':
    built, errs, warns = build()
    os.makedirs(FOLDER, exist_ok=True)
    if not errs:
        with open(OUT, 'w', encoding='utf-8') as out:
            out.write(text_of(built))
        print(f'wrote {OUT}: {sum(1 for r in built if r["kind"] == "dynasty")} dynasties, {sum(1 for r in built if r["kind"] == "group")} groups')
    for w in warns:
        print('warning:', w)
    for e in errs:
        print('error:', e)
    sys.exit(1 if errs else 0)
