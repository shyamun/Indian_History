#!/usr/bin/env python3
"""Build content/people/index.json: one entry for every person named in the chapters'
"people" sections and the event pages' "people" sections, for the people pages (#/person/<id>).

The index holds only names, dates and pointers (which chapter or event, and which item of its
"people" list); the app reads the text itself from the chapter and event files, so a person page
always shows the same words, in the same language, as the chapter and event pages.

Plain Python, no extra packages. Run it after changing chapters or events:
    python3 tools/build_people.py
"""
import json
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['hi', 'kn', 'ta', 'te', 'ml']

# Different spellings of one person in different files: key -> the key used for the page.
SAME = {
    'kautilya': 'chanakya',
    'pulakeshin ii satyashraya': 'pulakeshin ii',
    'rajaraja chola i': 'rajaraja i',
    'rajendra chola i': 'rajendra i',
    'mahatma gandhi': 'mohandas karamchand gandhi',
    'gandhi': 'mohandas karamchand gandhi',
    'm k gandhi': 'mohandas karamchand gandhi',
    'gautama buddha': 'the buddha',
    'siddhartha gautama': 'the buddha',
    'vardhamana mahavira': 'mahavira',
    'jawaharlal nehru': 'jawaharlal nehru',
    'b r ambedkar': 'b r ambedkar',
    'bhimrao ramji ambedkar': 'b r ambedkar',
    'akbar the great': 'akbar',
    'shivaji bhonsle': 'shivaji',
    'chhatrapati shivaji': 'shivaji',
    'tipu sultan': 'tipu sultan',
    'robert clive': 'robert clive',
    'chanakya kautilya': 'chanakya',
    'chandragupta ii vikramaditya': 'chandragupta ii',
    'razia sultan': 'razia',
    'minhaj us siraj juzjani': 'minhaj us siraj',
    'nizam ul mulk asaf jah i': 'nizam ul mulk asaf jah',
    'prithviraj iii': 'prithviraj chauhan',
}


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as fh:
        return json.load(fh)


def key_of(name):
    """'Chanakya (Kautilya)' -> 'chanakya kautilya'; 'B. R. Ambedkar' -> 'b r ambedkar'."""
    s = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'[^a-z0-9]+', ' ', s).strip()
    if s in SAME:
        return SAME[s]
    bare = re.sub(r'\s*\([^)]*\)', '', name)
    b = unicodedata.normalize('NFKD', bare).encode('ascii', 'ignore').decode().lower()
    b = re.sub(r'[^a-z0-9]+', ' ', b).strip()
    return SAME.get(b, b or s)


def slug(name):
    s = re.sub(r'\s*\([^)]*\)', '', name)
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'person'


def is_group(name, in_chapters):
    """Event lists sometimes name groups ('The people of Kalinga', 'X and Y'): no page for those."""
    if in_chapters:
        return False
    return bool(re.match(r'(the|a|an)\s', name, re.I) and not re.match(r'the buddha', name, re.I)) or ' and ' in name


def year_of(text):
    """A rough year from 'r. c. 322-297 BCE' or '1869-1948', to sort the list."""
    m = re.search(r'(\d{1,4})', text or '')
    if not m:
        return None
    y = int(m.group(1))
    if re.search(r'\bBCE\b', text or ''):
        y = -y
    if re.search(r'(\d+)(st|nd|rd|th) century', text or ''):
        c = int(re.search(r'(\d+)(st|nd|rd|th) century', text).group(1))
        y = (c - 1) * 100 + 50
        if re.search(r'\bBCE\b', text):
            y = -y
    return y


def build():
    """Returns the list of people rows (also used by tools/check_content.py)."""
    people = {}
    order = []

    def entry(name):
        k = key_of(name)
        if k not in people:
            people[k] = {'name': name, 'names': {}, 'when': '', 'whenTr': {}, 'y': None,
                         'chapters': [], 'events': [], 'places': [], 'regions': []}
            order.append(k)
        return people[k]

    index = load('content/chapters/index.json')
    translated = index.get('translated', {})
    chapter_keys = set()
    for cid in index['chapters']:
        ch = load(f'content/chapters/{cid}.json')
        trs = {lang: load(f'content/i18n/{lang}/chapters/{cid}.json') for lang in LANGS if cid in translated.get(lang, [])}
        for i, p in enumerate(ch.get('people', [])):
            chapter_keys.add(key_of(p['name']))
            e = entry(p['name'])
            e['name'] = re.sub(r'\s*\([^)]*\)', '', p['name']) if e['chapters'] == [] and not e['events'] else e['name']
            e['full'] = p['name']
            e['chapters'].append([cid, i])
            if not e['when']:
                e['when'] = p.get('when', '')
                e['y'] = year_of(p.get('when', '')) if year_of(p.get('when', '')) is not None else (ch['from'] + ch['to']) // 2
                for lang, tr in trs.items():
                    x = (tr.get('people') or [None] * (i + 1))[i] or {}
                    if x.get('when'):
                        e['whenTr'][lang] = x['when']
            for lang, tr in trs.items():
                x = (tr.get('people') or [None] * (i + 1))[i] or {}
                if x.get('name') and lang not in e['names']:
                    e['names'][lang] = x['name']

    ev_index = load('content/events/index.json')['events']
    for meta in ev_index:
        if not meta.get('written'):
            continue
        ev = load(f"content/events/{meta['id']}.json")
        trs = {}
        for lang in meta.get('translated', []):
            p = os.path.join(ROOT, f"content/i18n/{lang}/events/{meta['id']}.json")
            if os.path.exists(p):
                trs[lang] = load(p)
        for i, p in enumerate(ev.get('people', [])):
            k = key_of(p['name'])
            if is_group(p['name'], k in chapter_keys):
                continue
            e = entry(p['name'])
            if 'full' not in e:
                e['full'] = p['name']
            e['events'].append([meta['id'], i])
            if e['y'] is None:
                y = year_of(p.get('role', ''))
                e['y'] = y if y is not None else meta['y']
            if not e['when'] and p.get('role'):
                e['when'] = p['role']
                for lang, tr in trs.items():
                    x = (tr.get('people') or [None] * (i + 1))[i] or {}
                    if x.get('role'):
                        e['whenTr'][lang] = x['role']
            for lang, tr in trs.items():
                x = (tr.get('people') or [None] * (i + 1))[i] or {}
                if x.get('name') and lang not in e['names']:
                    e['names'][lang] = x['name']
            for pl in ev.get('places', []):
                if pl not in e['places']:
                    e['places'].append(pl)
            for r in ev.get('regions', []):
                if r not in e['regions']:
                    e['regions'].append(r)

    out = []
    used = set()
    for k in order:
        e = people[k]
        pid = slug(e['name'])
        n = 2
        while pid in used:
            pid = f'{slug(e["name"])}-{n}'
            n += 1
        used.add(pid)
        row = {'id': pid, 'name': e.get('full', e['name']), 'y': e['y'] if e['y'] is not None else 0}
        if e['names']:
            row['names'] = e['names']
        if e['when']:
            row['when'] = e['when']
        if e['whenTr']:
            row['whenTr'] = e['whenTr']
        if e['chapters']:
            row['chapters'] = e['chapters']
        if e['events']:
            row['events'] = e['events']
        if e['places']:
            row['places'] = e['places'][:8]
        if e['regions']:
            row['regions'] = e['regions']
        out.append(row)
    out.sort(key=lambda r: (r['y'], r['name']))
    return out


def main():
    out = build()
    os.makedirs(os.path.join(ROOT, 'content/people'), exist_ok=True)
    path = os.path.join(ROOT, 'content/people/index.json')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write('{\n  "_note": "Built by tools/build_people.py from the chapters\' and events\' people lists. Do not edit by hand.",\n  "people": [\n')
        fh.write(',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in out))
        fh.write('\n  ]\n}\n')
    print(f'wrote {path}: {len(out)} people ({sum(1 for r in out if r.get("chapters"))} from chapters)')


if __name__ == '__main__':
    main()
