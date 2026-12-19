#!/usr/bin/env python3
"""Build content/events/teasers.json: a short teaser (the start of each event's summary)
in every language that has the event, for the Events tab.

Run from the project folder after adding or translating events:
    python3 tools/build_event_teasers.py
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['hi', 'kn', 'ta', 'te', 'ml']
MAX_WORDS = 42


def plain(text):
    return re.sub(r'\[\[(?:event|person|dynasty|fs):[a-z0-9-]+(?:#[a-z0-9-]+)?\|([^\]]+)\]\]', r'\1', text or '').strip()


def teaser(text):
    """The first sentence or two, up to about MAX_WORDS words."""
    text = plain(text)
    sentences = re.split(r'(?<=[.!?।])\s+', text)
    out = ''
    for s in sentences:
        if out and len((out + ' ' + s).split()) > MAX_WORDS:
            break
        out = (out + ' ' + s).strip()
    words = out.split()
    if len(words) > MAX_WORDS + 15:
        out = ' '.join(words[:MAX_WORDS]) + '…'
    return out


def main():
    index = json.load(open(os.path.join(ROOT, 'content/events/index.json'), encoding='utf-8'))
    events = index['events'] if isinstance(index, dict) else index
    result = {}
    counts = {lang: 0 for lang in LANGS}
    for e in events:
        path = os.path.join(ROOT, 'content/events', f"{e['id']}.json")
        if not os.path.exists(path):
            continue
        en = json.load(open(path, encoding='utf-8'))
        row = {'en': teaser(en.get('summary', ''))}
        for lang in LANGS:
            tpath = os.path.join(ROOT, 'content/i18n', lang, 'events', f"{e['id']}.json")
            if os.path.exists(tpath):
                tr = json.load(open(tpath, encoding='utf-8'))
                if tr.get('summary'):
                    row[lang] = teaser(tr['summary'])
                    counts[lang] += 1
        result[e['id']] = row
    out = {'_note': 'Built by tools/build_event_teasers.py from each event summary. Do not edit by hand.',
           'teasers': result}
    with open(os.path.join(ROOT, 'content/events/teasers.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print(f'{len(result)} events; translated teasers: ' + ', '.join(f'{k} {v}' for k, v in counts.items()))


if __name__ == '__main__':
    main()
