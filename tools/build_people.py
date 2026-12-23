#!/usr/bin/env python3
"""Build the People tab's lists:

  content/people/index.json         one row for every person in the app
  content/people/links/<lang>.json  the names that become links in chapters, events and other pages

People come from five places, and each person gets one row however many of them name him or her:
  1. the "people" sections of the chapters           (content/chapters)
  2. the "people" sections of the event pages        (content/events)
  3. the fighters of the freedom struggle collection (content/freedom)
  4. the complete life stories                       (content/people/stories)
  5. the "rulers" lists of the dynasty pages         (content/dynasties)
content/people/extra.json holds small hand-written additions and corrections for single people
(what kind of person, other names, a better year, or no page at all for private people
who are only named in one event). Membership of a dynasty or group comes from
content/dynasties/<id>.json ("rulers" and "members").

The index holds only names, dates and pointers; the app reads the text itself from the files it
came from, so a person page always shows the same words as the chapter and event pages.

Plain Python, no extra packages. Run it after changing chapters, events, freedom pages, stories
or dynasties, then run build_dynasties.py and build_search.py:
    python3 tools/build_people.py
"""
import json
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['hi', 'kn', 'ta', 'te', 'ml']

# What kind of person: decides the drawn portrait and the filter in the People tab.
KINDS = ['ruler', 'queen', 'warrior', 'saint', 'monk', 'poet', 'scholar', 'traveller', 'leader',
         'fighter', 'reformer', 'official', 'merchant', 'artist', 'person']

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
    'siddhartha gautama the buddha': 'the buddha',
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
    'minhaj i siraj juzjani': 'minhaj us siraj',
    'nizam ul mulk asaf jah i': 'nizam ul mulk asaf jah',
    'prithviraj iii': 'prithviraj chauhan',
    'sheikh mohammad abdullah': 'sheikh abdullah',
}

# One name, two people: (event id, key) -> the key and name used for the second person.
SPLIT = {
    ('timur-sacks-delhi', 'khizr khan'): ('khizr khan sayyid', 'Khizr Khan (Sayyid)'),
}

# Names that are groups, not people: they belong in the Dynasties & groups tab.
NOT_PEOPLE = {'tamil merchant guilds'}


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as fh:
        return json.load(fh)


def exists(path):
    return os.path.exists(os.path.join(ROOT, path))


def ascii_key(name):
    s = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def bare(name):
    return re.sub(r'\s*\([^)]*\)', '', name).strip()


def key_of(name):
    """'Chanakya (Kautilya)' -> 'chanakya'; 'B. R. Ambedkar' -> 'b r ambedkar'."""
    s = ascii_key(name)
    if s in SAME:
        return SAME[s]
    b = ascii_key(bare(name))
    return SAME.get(b, b or s)


def slug(name):
    return ascii_key(bare(name)).replace(' ', '-') or 'person'


def is_group(name, in_chapters):
    """Event lists sometimes name groups ('The people of Kalinga', 'X and Y'): no page for those."""
    if ascii_key(name) in NOT_PEOPLE:
        return True
    if in_chapters:
        return False
    return bool(re.match(r'(the|a|an)\s', name, re.I) and not re.match(r'the buddha', name, re.I)) or ' and ' in name


# ---------- Years ----------

def span_of(text):
    """(first year, last year or None) from 'r. c. 322–297 BCE', 'physicist, 1893–1956', '7th century',
    or None. Numbers that are not years ('13th Battalion', 'book 3') are ignored."""
    text = text or ''
    bce = bool(re.search(r'\bBCE\b', text))
    m = re.search(r'(\d+)(?:st|nd|rd|th)(?:\s*[–-]\s*\d+(?:st|nd|rd|th))?\s+century', text)
    if m:
        y = (int(m.group(1)) - 1) * 100 + 50
        return (-y if bce else y, None)
    m = re.search(r'(?<![\d])(\d{1,4})\s*[–-]\s*(?:c\.\s*|after\s*)?(\d{1,4})(?!\d|st|nd|rd|th)', text)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        if b < a and not bce:  # '1990–93'
            b = a // 100 * 100 + b
        if a >= 100 or b >= 100 or re.search(r'\b(BCE|CE)\b', text):
            return (-a, -b) if bce else (a, b)
    for m in re.finditer(r'(?<![\d])(\d{1,4})(?!\d|st|nd|rd|th)(\s*(?:BCE|CE))?', text):
        y = int(m.group(1))
        if y >= 100 or m.group(2):
            return (-y if bce else y, None)
    return None



def drop_years(role, whens):
    """The role line is shown under the years, so a last part of it that repeats them is left out:
    "king of Magadha, 6th–5th century BCE" under "6th–5th century BCE" becomes "king of Magadha"."""
    head, sep, tail = role.rpartition(',')
    nums = re.findall(r'\d+', tail)
    if sep and head.strip() and any(w and w.strip() and (w.strip() in tail or (nums and nums == re.findall(r'\d+', w)))
                                    for w in whens):
        return head.rstrip()
    return role

def active_year(when, role, event_years, chapter_span):
    """A year in which the person was active: to sort the list, choose the era and open the map."""
    born = re.match(r'born (?:c\. )?(\d{4})$', when or '')
    if born:
        return event_years[0] if event_years else min(int(born.group(1)) + 45, 2026)
    reign = bool(re.search(r'\br\.', when or ''))
    for text in (when, role):
        sp = span_of(text)
        if not sp:
            continue
        a, b = sp
        if b is None or reign:
            return a
        inside = [y for y in event_years if a <= y <= b]
        if inside:
            return inside[0]
        return min(a + 35, b) if b - a >= 45 else a
    if event_years:
        return event_years[0]
    if chapter_span:
        return (chapter_span[0] + chapter_span[1]) // 2
    return 1


# ---------- Kinds ----------

KIND_WORDS = [
    ('queen', r'\b(queen|empress|begum|princess|rani|maharani|royal lady)\b'),
    ('warrior', r'\b(general|commander|warrior|officer|captain|major|soldier|sepoy|gunner|admiral|army)\b'),
    ('poet', r'\b(poet|writer|playwright|novelist|dramatist)\b'),
    ('monk', r'\b(monk|nun|elder|bhikkhu|abbot)\b'),
    ('saint', r'\b(saint|guru|sufi|philosopher|ascetic|teacher|sage|seer|religious|mystic)\b'),
    ('scholar', r'\b(scholar|historian|astronomer|mathematician|grammarian|scientist|physicist|archaeologist|economist|metallurgist|geographer|author|commentator|pandit|engineer)\b'),
    ('traveller', r'\b(traveller|traveler|envoy|ambassador|pilgrim|navigator|sea captain|explorer)\b'),
    ('artist', r'\b(architect|builder|calligrapher|artist|painter|musician|sculptor)\b'),
    ('merchant', r'\b(merchant|banker|trader|philanthropist|jeweller)\b'),
    ('ruler', r'\b(king|emperor|sultan|nawab|nizam|raja|maharaja|ruler|peshwa|satrap|kshatrapa|kshatrapa|monarch|shah|chief|prince|regent|zamorin)\b'),
    ('reformer', r'\b(reformer|educator|social worker|missionary)\b'),
    ('official', r'\b(governor|viceroy|minister|official|resident|diwan|judge|chairman|agent|secretary|administrator|noble|servant|director)\b'),
    ('leader', r'\b(leader|politician|president|prime minister|lawyer|premier|congress|socialist|activist)\b'),
]


def guess_kind(role, text, y, freedom):
    role = (role or '').lower()
    if y >= 1858:
        if re.search(r'prime minister|president|politician|leader|chief minister|congress|socialist|lawyer', role):
            return 'leader'
        if re.search(r'viceroy|governor-general|secretary of state', role):
            return 'official'
    if freedom:
        for kind in ('queen', 'poet', 'reformer'):
            if re.search(dict(KIND_WORDS)[kind], role):
                return kind
        return 'fighter'
    for kind, rx in KIND_WORDS:
        if re.search(rx, role):
            return kind
    if re.match(r'\s*(r\.|ruled)', role):
        return 'ruler'
    for kind, rx in KIND_WORDS:
        if re.search(rx, (text or '').lower()):
            return kind
    return 'person'


# ---------- The list ----------

def build():
    """Returns the list of people rows (also used by tools/check_content.py)."""
    people = {}
    order = []
    extra = load('content/people/extra.json')['people'] if exists('content/people/extra.json') else {}

    def entry(name, k=None):
        k = k or key_of(name)
        if k not in people:
            people[k] = {'name': name, 'names': {}, 'when': '', 'whenTr': {}, 'role': '', 'roleTr': {},
                         'chapters': [], 'events': [], 'places': [], 'regions': [], 'text': '',
                         'evYears': [], 'chSpan': None, 'fs': None, 'fsY': None, 'story': None,
                         'rulers': [], 'ofDynasty': False}
            order.append(k)
        return people[k]

    def add_list(have, more):
        for x in more or []:
            if x not in have:
                have.append(x)

    index = load('content/chapters/index.json')
    translated = index.get('translated', {})
    chapter_keys = set()
    for cid in index['chapters']:
        ch = load(f'content/chapters/{cid}.json')
        trs = {lang: load(f'content/i18n/{lang}/chapters/{cid}.json') for lang in LANGS if cid in translated.get(lang, [])}
        for i, p in enumerate(ch.get('people', [])):
            chapter_keys.add(key_of(p['name']))
            e = entry(p['name'])
            e['name'] = bare(p['name']) if e['chapters'] == [] and not e['events'] else e['name']
            e['full'] = p['name']
            e['chapters'].append([cid, i])
            e['text'] = e['text'] or p.get('text', '')
            e['chSpan'] = e['chSpan'] or (ch['from'], ch['to'])
            if not e['when'] and p.get('when'):
                e['when'] = p['when']
                for lang, tr in trs.items():
                    x = (tr.get('people') or [None] * (i + 1))[i] or {}
                    if x.get('when'):
                        e['whenTr'][lang] = x['when']
            for lang, tr in trs.items():
                x = (tr.get('people') or [None] * (i + 1))[i] or {}
                if x.get('name') and lang not in e['names']:
                    e['names'][lang] = x['name']

    for meta in load('content/events/index.json')['events']:
        if not meta.get('written'):
            continue
        ev = load(f"content/events/{meta['id']}.json")
        trs = {}
        for lang in meta.get('translated', []):
            if exists(f"content/i18n/{lang}/events/{meta['id']}.json"):
                trs[lang] = load(f"content/i18n/{lang}/events/{meta['id']}.json")
        for i, p in enumerate(ev.get('people', [])):
            k = key_of(p['name'])
            if is_group(p['name'], k in chapter_keys):
                continue
            k, full = SPLIT.get((meta['id'], k), (k, p['name']))
            e = entry(full, k)
            if 'full' not in e:
                e['full'] = full
            e['events'].append([meta['id'], i])
            e['evYears'].append(meta['y'])
            if not e['role'] and p.get('role'):
                e['role'] = p['role']
                for lang, tr in trs.items():
                    x = (tr.get('people') or [None] * (i + 1))[i] or {}
                    if x.get('role'):
                        e['roleTr'][lang] = x['role']
            for lang, tr in trs.items():
                x = (tr.get('people') or [None] * (i + 1))[i] or {}
                if x.get('name') and lang not in e['names']:
                    e['names'][lang] = x['name']
            add_list(e['places'], ev.get('places'))
            add_list(e['regions'], ev.get('regions'))

    # Fighters of the freedom struggle collection (their page text is a short life).
    if exists('content/freedom/index.json'):
        for f in load('content/freedom/index.json')['entries']:
            if f['kind'] != 'fighter':
                continue
            e = entry(f['name'])
            e.setdefault('full', f['name'])
            e['fs'] = f['id']
            e['fsY'] = f['y']
            e['when'] = e['when'] or f.get('life', '')
            e['role'] = f['role']
            e['roleTr'] = {lang: tr['role'] for lang, tr in (f.get('tr') or {}).items() if tr.get('role')}
            for lang, tr in (f.get('tr') or {}).items():
                if tr.get('name') and lang not in e['names']:
                    e['names'][lang] = tr['name']
            add_list(e['places'], [f['place']] if f.get('place') else [])
            add_list(e['regions'], f.get('regions'))

    # Complete life stories. A story can also bring in somebody no chapter or event lists yet.
    folder = os.path.join(ROOT, 'content/people/stories')
    for name in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        if not name.endswith('.json'):
            continue
        s = load(f'content/people/stories/{name}')
        e = entry(s['name'])
        e.setdefault('full', s['name'])
        e['story'] = s['id']
        # Until a line is translated, the other languages keep the shorter line of the event pages.
        e['role'] = s['tagline']
        e['roleTr'] = {**e['roleTr'], **(s.get('taglineTr') or {})}
        e['when'] = s.get('life') or e['when']
        e['whenTr'] = {**e['whenTr'], **(s.get('lifeTr') or {})}
        e['storyTr'] = [lang for lang in LANGS if exists(f"content/i18n/{lang}/people/{s['id']}.json")]
        # A translated story also carries its own line and dates for the list of people.
        for lang in e['storyTr']:
            ts = load(f"content/i18n/{lang}/people/{s['id']}.json")
            if ts.get('tagline'):
                e['roleTr'][lang] = ts['tagline']
            if ts.get('life'):
                e['whenTr'][lang] = ts['life']
        for lang, n in (s.get('names') or {}).items():
            e['names'].setdefault(lang, n)
        add_list(e['places'], s.get('places'))
        add_list(e['regions'], s.get('regions'))

    # Rulers and leaders that only the Dynasties & groups tab names (content/dynasties/<id>.json, "rulers").
    for path in dynasty_files():
        d = load(path)
        for i, r in enumerate(d.get('rulers', [])):
            if r.get('p') or is_group(r['name'], False):
                continue
            e = entry(r['name'])
            e.setdefault('full', r['name'])
            e['rulers'].append([d['id'], i])
            if not e['when'] and r.get('when'):
                e['when'] = r['when']
                e['whenFrom'] = (d['id'], i)
            # The note is written for the list on the dynasty page; on its own it needs the house's name.
            if not e['role'] and r.get('note'):
                house = re.sub(r'^The ', '', d['name'])
                house = house[:1].upper() + house[1:]
                e['role'] = f"{house} · {r['note']}"
                e['roleFrom'] = (d['id'], i)
            e['ofDynasty'] = e['ofDynasty'] or d['kind'] == 'dynasty'
            add_list(e['regions'], d.get('regions'))

    # Translated dynasty pages (content/i18n/<lang>/dynasties/<id>.json) give names and notes for their rulers.
    dyn_tr = {}  # (dynasty id, index) -> {lang: {"name", "note"}}
    dyn_tr_p = {}  # person id -> {lang: name}
    dyn_house = {}
    for path in dynasty_files():
        d = load(path)
        dyn_house[d['id']] = d.get('names') or {}
        for lang in LANGS:
            tp = f"content/i18n/{lang}/dynasties/{d['id']}.json"
            if not exists(tp):
                continue
            trs = load(tp).get('rulers', [])
            for i, r in enumerate(d.get('rulers', [])):
                if i < len(trs):
                    dyn_tr.setdefault((d['id'], i), {})[lang] = trs[i]
                    if r.get('p') and trs[i].get('name'):
                        dyn_tr_p.setdefault(r['p'], {}).setdefault(lang, trs[i]['name'])

    member = {}
    crowned = set()  # in the list of rulers of a dynasty
    for path in dynasty_files():
        d = load(path)
        if d['kind'] == 'dynasty':
            crowned.update(r['p'] for r in d.get('rulers', []) if r.get('p'))
        for pid in [r.get('p') for r in d.get('rulers', [])] + d.get('members', []):
            if pid:
                member.setdefault(pid, [])
                if d['id'] not in member[pid]:
                    member[pid].append(d['id'])

    out = []
    used = set()
    for k in order:
        e = people[k]
        # A story's own id comes first; then the address chapters and events have used so far.
        pid = e['story'] or (k.replace(' ', '-') if k.endswith(' sayyid') else slug(e['name']))
        if not e['story'] and e['fs'] and (pid in used or not (e['chapters'] or e['events'])):
            pid = e['fs']
        n = 2
        base = pid
        while pid in used:
            pid = f'{base}-{n}'
            n += 1
        x = extra.get(pid, {})
        if x.get('nopage'):
            continue
        used.add(pid)
        y = x.get('y')
        if y is None:
            y = e['fsY'] if e['fsY'] is not None else active_year(e['when'], e['role'], e['evYears'], e['chSpan'])
        row = {'id': pid, 'name': x.get('name') or e.get('full', e['name']), 'y': y,
               'kind': x.get('kind') or (('queen' if x.get('f') else 'ruler') if e['ofDynasty'] or pid in crowned
                                         else guess_kind(e['role'], e['text'], y, bool(e['fs'])))}
        if x.get('f'):
            row['f'] = 1
        for did, i in e['rulers']:
            for lang, rt in dyn_tr.get((did, i), {}).items():
                if rt.get('name'):
                    e['names'].setdefault(lang, rt['name'])
                if e.get('whenFrom') == (did, i) and rt.get('when'):
                    e['whenTr'].setdefault(lang, rt['when'])
                if e.get('roleFrom') == (did, i) and rt.get('note') and dyn_house.get(did, {}).get(lang):
                    e['roleTr'].setdefault(lang, f"{dyn_house[did][lang]} · {rt['note']}")
        for lang, n in dyn_tr_p.get(pid, {}).items():
            e['names'].setdefault(lang, n)
        if e['names']:
            row['names'] = e['names']
        when = x.get('when') or e['when']
        if when:
            row['when'] = when
            if e['whenTr'] and not x.get('when'):
                row['whenTr'] = e['whenTr']
        if e['role']:
            row['role'] = drop_years(e['role'], [when])
            if e['roleTr']:
                row['roleTr'] = {lang: drop_years(r, [(row.get('whenTr') or {}).get(lang), when])
                                 for lang, r in e['roleTr'].items()}
        if e['story']:
            row['story'] = 1
            if e['storyTr']:
                row['storyTr'] = e['storyTr']
        if e['fs']:
            row['fs'] = e['fs']
        dyn = member.get(pid, []) + [d for d, _ in e['rulers'] if d not in member.get(pid, [])]
        if dyn:
            row['dyn'] = dyn
        if e['rulers']:
            row['rulers'] = e['rulers']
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


def dynasty_files():
    folder = os.path.join(ROOT, 'content/dynasties')
    if not os.path.isdir(folder):
        return []
    return [f'content/dynasties/{n}' for n in sorted(os.listdir(folder)) if n.endswith('.json') and n != 'index.json']


# ---------- Names that become links ----------

# One-word names that are safe to link wherever they stand alone. Other one-word names
# (Bala, Alla, Ananda …) are too short or too common, so they are only linked where a page
# lists them or a text links them by hand.
SINGLE_OK = set('''
Ashoka Bindusara Chanakya Kautilya Megasthenes Panini Kanishka Kharavela Samudragupta Skandagupta Kalidasa
Aryabhata Varahamihira Brahmagupta Harsha Xuanzang Faxian Yijing Banabhatta Shashanka Ravikirti Dantidurga
Mihirakula Toramana Yashodharman Dharmapala Devapala Kundavai Basavanna Naikidevi Iltutmish Timur Kabir Babur
Humayun Akbar Jahangir Aurangzeb Shivaji Jijabai Tarabai Shahu Hemu Gangadevi Vidyaranya Sayana Nagarjuna
Ashvaghosha Patanjali Heliodorus Nahapana Chashtana Mahavira Bimbisara Ajatashatru Prasenajit Udayana Ambhi Porus
Taranatha Sukaphaa Prataparudra Dahir Jayapala Anawrahta Krishnadevaraya Tulsidas Mirabai Surdas Tukaram Namdev
Ramanuja Madhva Ravidas Chaitanya Andal Nammalvar Kalhana Avvaiyar Bharavi Dandin Charaka Sushruta Appar Suyya
Harishena Nagasena Brihadratha Sanghamitta Moggaliputta Prabhavatigupta Rajyashri Rajyavardhana Bhaskaravarman
Purnaiah Balaputradeva Vishwasrao Megasthenes Tansen Birbal Jnaneshwar Dnyaneshwar Thiruvalluvar Tiruvalluvar
Ilango Akkamahadevi Bhitai Balban Chandragupta
'''.split())


def link_names(rows):
    """lang -> list of [person id, name, first year, last year]: the name becomes a link on pages about
    that time. People with a complete story are linked in any period."""
    extra = load('content/people/extra.json')['people'] if exists('content/people/extra.json') else {}
    out = {lang: [] for lang in ['en'] + LANGS}
    for r in rows:
        x = extra.get(r['id'], {})
        if x.get('nolink'):
            continue
        lo, hi = (-4000, 3000) if r.get('story') else (r['y'] - 110, r['y'] + 110)
        en = [bare(r['name'])] + [a.strip() for a in re.findall(r'\(([^)]*)\)', r['name']) if a[:1].isupper()]
        single = {n: len(re.split(r'[\s-]+', n)) == 1 for n in en}
        rows_of = {'en': [[n, lo, hi] for n in en if not single[n] or n in SINGLE_OK]}
        first_ok = not single[en[0]] or en[0] in SINGLE_OK
        for lang in LANGS:
            full = (r.get('names') or {}).get(lang)
            rows_of[lang] = [[bare(full), lo, hi]] if full and first_ok else []
        for lang in out:
            more = x.get('also', []) if lang == 'en' else (x.get('alsoTr') or {}).get(lang, [])
            for a in more:
                n = [a, lo, hi] if isinstance(a, str) else a
                if n[0] not in [m[0] for m in rows_of[lang]]:
                    rows_of[lang].append(n)
            out[lang] += [[r['id'], *n] for n in rows_of[lang] if len(n[0]) >= 3]
    for lang in out:
        out[lang].sort(key=lambda t: (-len(t[1]), t[1], t[0]))
    return out


def text_of(rows):
    return ('{\n  "_note": "Built by tools/build_people.py. Do not edit by hand.",\n  "people": [\n'
            + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n  ]\n}\n')


def links_text(rows):
    return ('{"_note": "Built by tools/build_people.py. Do not edit by hand.", "names": [\n'
            + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]}\n')


def main():
    out = build()
    os.makedirs(os.path.join(ROOT, 'content/people/links'), exist_ok=True)
    path = os.path.join(ROOT, 'content/people/index.json')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(text_of(out))
    for lang, rows in link_names(out).items():
        with open(os.path.join(ROOT, f'content/people/links/{lang}.json'), 'w', encoding='utf-8') as fh:
            fh.write(links_text(rows))
    print(f'wrote {path}: {len(out)} people ({sum(1 for r in out if r.get("story"))} with a complete story, '
          f'{sum(1 for r in out if r.get("fs"))} freedom fighters, {sum(1 for r in out if r.get("chapters"))} named in chapters)')


if __name__ == '__main__':
    main()
