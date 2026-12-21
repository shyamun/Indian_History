# Step 1: for every person, find the Wikipedia article (description, Wikidata id, free lead image).
# Phase A: exact titles in batches of 50. Phase B (--search): slow searches for the rest.
import json, glob, time, re, sys, requests
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
S = requests.Session()
S.headers['User-Agent'] = 'ItihasaPortraitFetch/0.4 (educational open-source history app; contact via GitHub repo)'
API = 'https://en.wikipedia.org/w/api.php'

def get(params):
    params = dict(params, action='query', format='json', formatversion=2)
    for i in range(30):
        r = S.get(API, params=params, timeout=30)
        if r.status_code == 429 or r.status_code >= 500:
            w = int(r.headers.get('retry-after') or 10) + 2
            print('HTTP', r.status_code, 'wait', w, file=sys.stderr); time.sleep(w); continue
        r.raise_for_status(); return r.json()
    raise RuntimeError('too many retries')

PROPS = dict(prop='pageimages|description|pageprops', piprop='name', pilicense='free', ppprop='wikibase_item|disambiguation', redirects=1)
def rec(x):
    return {'t': x.get('title'), 'd': x.get('description', ''), 'img': x.get('pageimage'),
            'qid': x.get('pageprops', {}).get('wikibase_item'), 'dis': 'disambiguation' in x.get('pageprops', {})}

people = json.load(open(R + 'content/people/index.json'))['people']
known = {}
for f in glob.glob(R + 'content/people/stories/*.json'):
    d = json.load(open(f))
    for s in d.get('sources', []):
        m = re.match(r'https?://en\.wikipedia\.org/wiki/([^#?]+)', s.get('url', ''))
        if m: known[d['id']] = requests.utils.unquote(m.group(1)).replace('_', ' '); break

try: out = json.load(open('cands.json'))
except Exception: out = {}

if '--search' not in sys.argv:
    want = {p['id']: known.get(p['id'], p['name']) for p in people if p['id'] not in out}
    ids = list(want)
    for k in range(0, len(ids), 50):
        chunk = ids[k:k + 50]
        j = get(dict(PROPS, titles='|'.join(want[i] for i in chunk)))
        q = j['query']
        norm = {n['from']: n['to'] for n in q.get('normalized', [])}
        red = {n['from']: n['to'] for n in q.get('redirects', [])}
        pages = {x['title']: x for x in q['pages']}
        for i in chunk:
            t = norm.get(want[i], want[i]); t = red.get(t, t)
            x = pages.get(t)
            if x and 'missing' not in x:
                out[i] = {'src': 'story' if i in known else 'title', 'c': [rec(x)]}
        print(k, len(out), file=sys.stderr); time.sleep(2)
    json.dump(out, open('cands.json', 'w'), indent=0)
else:
    todo = [p for p in people if p['id'] not in out or (out[p['id']]['src'] == 'title' and out[p['id']]['c'][0]['dis'])]
    print('to search', len(todo), file=sys.stderr)
    for n, p in enumerate(todo):
        j = get(dict(PROPS, generator='search', gsrsearch=p['name'], gsrlimit=5))
        pages = sorted(j.get('query', {}).get('pages', []), key=lambda x: x.get('index', 9))
        out[p['id']] = {'src': 'search', 'c': [rec(x) for x in pages if 'missing' not in x]}
        if n % 20 == 0: json.dump(out, open('cands.json', 'w'), indent=0); print(n, file=sys.stderr)
        time.sleep(3)
    json.dump(out, open('cands.json', 'w'), indent=0)
print('done', len(out))
