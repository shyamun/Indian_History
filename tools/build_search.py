#!/usr/bin/env python3
"""Builds the search index content/search/<lang>.json from the chapters, people, events, places,
dynasties and regions. Run it after changing any of them; tools/check_content.py warns
when an index is out of date.

Each entry: k = kind (chapter, event, person, place, dynasty, region, state), t = title in the
language, s = a short second line, h = the link, a = the English title (so a reader can
search in English whatever the language)."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['en', 'hi', 'kn', 'ta', 'te', 'ml']


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return json.load(f)


def plain(text):
    return re.sub(r'\[\[(?:event|person|dynasty|fs):[a-z0-9-]+(?:#[a-z0-9-]+)?\|([^\]]+)\]\]', r'\1', text or '')


def year(y, lang, ui):
    era = ui['era']
    key = 'bce' if y < 0 else 'ce'
    return era[key].replace('{y}', str(abs(y)))


def build(lang):
    ui = load(f'content/i18n/{lang}.json')
    ui_en = load('content/i18n/en.json')
    regions_ui = ui.get('regions', {})
    out = []

    def add(k, t, s, h, en_title):
        e = {'k': k, 't': t, 's': s, 'h': h}
        if en_title and en_title != t:
            e['a'] = en_title
        out.append(e)

    index = load('content/chapters/index.json')
    translated = set(index.get('translated', {}).get(lang, []))
    for cid in index['chapters']:
        ch = load(f'content/chapters/{cid}.json')
        tr = load(f'content/i18n/{lang}/chapters/{cid}.json') if lang != 'en' and cid in translated else {}
        title = tr.get('title') or ch['title']
        span = f"{year(ch['from'], lang, ui)} – {year(ch['to'], lang, ui)}"
        add('chapter', title, span, f'#/chapter/{cid}', ch['title'])

    # People pages (content/people/index.json, built by tools/build_people.py).
    if os.path.exists(os.path.join(ROOT, 'content/people/index.json')):
        for p in load('content/people/index.json')['people']:
            name = (p.get('names') or {}).get(lang) or p['name']
            # The second line says who it was; the years help to tell two people of one name apart.
            when = (p.get('whenTr') or {}).get(lang) or p.get('when', '')
            role = plain((p.get('roleTr') or {}).get(lang) or p.get('role', ''))
            add('person', name, role or when, f"#/person/{p['id']}", p['name'])

    # The Dynasties & groups tab (content/dynasties/index.json, built by tools/build_dynasties.py).
    pages = load('content/dynasties/index.json')['dynasties'] if os.path.exists(os.path.join(ROOT, 'content/dynasties/index.json')) else []
    row_page = {n: d['id'] for d in pages for n in d.get('rows', [])}
    page_entry = {}
    for d in pages:
        name = (d.get('names') or {}).get(lang) or d['name']
        add('dynasty', name, plain((d.get('taglineTr') or {}).get(lang) or d['tagline']), f"#/dynasty/{d['id']}", d['name'])
        page_entry[d['id']] = out[-1]

    for e in load('content/events/index.json')['events']:
        title = ((e.get('tr') or {}).get(lang) or {}).get('title') or plain(e['title'])
        add('event', title, e['when'], f"#/event/{e['id']}", plain(e['title']))

    # The freedom struggle collection (content/freedom/index.json, built by tools/build_freedom.py).
    if os.path.exists(os.path.join(ROOT, 'content/freedom/index.json')):
        for e in load('content/freedom/index.json')['entries']:
            tr = (e.get('tr') or {}).get(lang) or {}
            if e['kind'] == 'event':  # the fighters are in the people list above
                add('event', tr.get('title') or e['title'], tr.get('when') or e['when'], f"#/freedom/{e['id']}", e['title'])

    # A place opens the map in the first chapter that names it.
    first = {}
    for cid in index['chapters']:
        ch = load(f'content/chapters/{cid}.json')
        mid = (max(ch['from'], -322) + ch['to']) // 2
        for pid in ch.get('places', []):
            pid = pid if isinstance(pid, str) else pid.get('id')
            first.setdefault(pid, mid)
    for p in load('data/places.json')['places']:
        name = (p.get('names') or {}).get(lang) or p['n']
        today = (p.get('todayTr') or {}).get(lang) or p.get('today', '')
        add('place', name, today, f"#/map?year={first.get(p['id'], 2026)}&place={p['id']}&zoom=6", p['n'])

    seen = set()
    for d in load('data/dynasties.json')['dynasties']:
        if d['n'] in seen:
            continue
        seen.add(d['n'])
        name = (d.get('names') or {}).get(lang) or d['n']
        mid = (max(d['f'], -322) + max(d['t'], -322)) // 2
        if d['n'] in row_page:
            # A power that is told on a page of the Dynasties & groups tab is found through that page:
            # its names become other names of the page's entry, so search shows the page once.
            e = page_entry[row_page[d['n']]]
            alias = [x for x in (e.get('a') or '').split(' / ') if x]
            for n in (name, d['n']):
                if n != e['t'] and n not in alias:
                    alias.append(n)
            if alias:
                e['a'] = ' / '.join(alias)
            continue
        add('dynasty', name, f"{year(d['f'], lang, ui)} – {year(d['t'], lang, ui)}", f'#/map?year={mid}', d['n'])

    for st in load('data/states.json')['states']:
        add('state', (st.get('names') or {}).get(lang) or st['n'], '', f"#/state/{st['id']}", st['n'])

    for r in load('data/regions.json')['regions']:
        if not r.get('core'):
            continue
        name = regions_ui.get(r['id']) or ui_en.get('regions', {}).get(r['id']) or r['name']
        add('region', name, (r.get('todayTr') or {}).get(lang) or r.get('today', ''), f"#/region/{r['id']}", r['name'])
    return out


def main():
    os.makedirs(os.path.join(ROOT, 'content/search'), exist_ok=True)
    for lang in LANGS:
        entries = build(lang)
        path = os.path.join(ROOT, f'content/search/{lang}.json')
        with open(path, 'w', encoding='utf-8') as f:
            f.write('{"_note": "Built by tools/build_search.py; do not edit by hand.", "entries": [\n')
            f.write(',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in entries))
            f.write('\n]}\n')
        print(f'{lang}: {len(entries)} entries')


if __name__ == '__main__':
    main()
