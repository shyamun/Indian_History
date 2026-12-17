#!/usr/bin/env python3
"""Build the map data files the app loads from data/.

Inputs (see tools/README.md for where to download them):
  --clio    cliopatria.geojson (Cliopatria v0.2.x, Seshat, CC BY 4.0)
  --ne      folder holding Natural Earth GeoJSON files (public domain):
              ne_50m_land, ne_50m_lakes, ne_50m_rivers_lake_centerlines,
              ne_10m_rivers_lake_centerlines, ne_10m_admin_0_countries_ind
  --admin1  ne_10m_admin_1_states_provinces.geojson (for Goa and Sikkim)
  --out     the app's data/ folder

Outputs:
  data/basemap/land.geojson, lakes.geojson, rivers.geojson
  data/territories/historical/<century>.geojson (one file per century)
      polities from Cliopatria, c. 340 BCE to 1946, clipped to the app's
      region and simplified (changes made: clipping, simplification,
      merging rows with identical shapes, dropping grouping rows)
  data/territories/modern.geojson
      1947 to 2026 from Natural Earth's India point-of-view countries,
      with a few dated changes (East Pakistan, Goa, Sikkim, Soviet Union,
      Ceylon, Burma)

  data/territories/index.json   which file covers which years
  data/polity_names.json        names of tier A and B polities (new names are added
                                in English; prints how many still lack each language)

India-centric tiers (Changes.md 1.1). A subcontinent mask is built from Natural
Earth's India point-of-view countries (IND, PAK, BGD, NPL, BTN, LKA, MDV) plus
Afghanistan east of 68 deg E (the Kabul valley and Gandhara). For each shape:
  tier A (k "a"): at least half of its area lies inside the mask;
  tier B (k "b"): at least 1 square degree, or 10 % of its area, inside the mask,
                  or it is listed in data/connections.json;
  tier C: everything else, left out of the output.
i = 1 marks a tier B shape that holds at least 1 square degree inside the mask.

Every territory feature carries f (from year) and t (to year), inclusive;
negative years are BCE. The app shows a feature when f <= year <= t.
lx/ly is a point inside the shape for its label; s is its size in square
degrees, used to decide which labels to show.
"""
import argparse
import hashlib
import json
import os

from shapely import set_precision
from shapely.geometry import box, mapping, shape
from shapely.ops import polylabel, unary_union

# Region shown by the app: Iran and Central Asia to Southeast Asia,
# without the Horn of Africa.
CLIP = unary_union([box(40, 13, 126, 56), box(52, -12, 126, 13)])
BASE_CLIP = box(30, -20, 140, 62)
SOUTH_ASIA = box(60, 5, 98, 37)

HIST_START = -340
HIST_END = 1946
MODERN_START = 1947
NOW = 2026
PALETTE_SIZE = 12

SUBCONTINENT = ['IND', 'PAK', 'BGD', 'NPL', 'BTN', 'LKA', 'MDV']
KABUL_EAST = box(68, 0, 75, 40)  # Afghanistan east of 68 deg E
LANGS = ['en', 'hi', 'kn', 'ta', 'te', 'ml']
# A few Cliopatria names read badly as map labels; everything else keeps its Cliopatria name.
LABEL_FIXES = {
    'Magadha - Shaishunaga Dynasty': 'Magadha (Shishunaga dynasty)',
    'Sind-Habbari Dynasty': 'Habbari emirate of Sindh',
    'Sind-Samma Dynasty': 'Samma dynasty of Sindh',
    'Kashmir and Jammu': 'Jammu and Kashmir',
}


def subcontinent_mask(ne_dir):
    with open(os.path.join(ne_dir, 'ne_10m_admin_0_countries_ind.geojson'), encoding='utf-8') as fh:
        feats = json.load(fh)['features']
    parts = []
    for f in feats:
        a3 = f['properties']['ADM0_A3']
        g = shape(f['geometry'])
        if a3 in SUBCONTINENT:
            parts.append(g)
        elif a3 == 'AFG':
            parts.append(g.intersection(KABUL_EAST))
    return unary_union(parts).buffer(0)


def tier(geom, mask, name, linked):
    inside = geom.intersection(mask).area if geom.intersects(mask) else 0.0
    area = geom.area or 1e-9
    if inside / area >= 0.5:
        return 'a', inside
    if inside >= 1 or inside / area >= 0.1 or name in linked:
        return 'b', inside
    return None, inside


def color_index(name):
    return int(hashlib.md5(name.encode('utf-8')).hexdigest(), 16) % PALETTE_SIZE


def tidy(geom, tolerance, grid=0.01):
    """Simplify, snap to a grid and repair a geometry."""
    if geom.is_empty:
        return geom
    g = geom.simplify(tolerance, preserve_topology=True)
    g = set_precision(g, grid)
    if not g.is_valid:
        g = g.buffer(0)
    return g


def polygons_only(geom):
    if geom.is_empty:
        return geom
    if geom.geom_type in ('Polygon', 'MultiPolygon'):
        return geom
    if geom.geom_type == 'GeometryCollection':
        parts = [p for p in geom.geoms if p.geom_type in ('Polygon', 'MultiPolygon')]
        return unary_union(parts) if parts else box(0, 0, 0, 0).buffer(0)
    return box(0, 0, 0, 0).buffer(0)


def label_point(geom):
    part = geom
    if geom.geom_type == 'MultiPolygon':
        part = max(geom.geoms, key=lambda p: p.area)
    try:
        pt = polylabel(part, tolerance=0.05)
    except Exception:
        pt = part.representative_point()
    return round(pt.x, 3), round(pt.y, 3)


def feature(geom, props):
    return {'type': 'Feature', 'properties': props, 'geometry': mapping(geom)}


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(obj, fh, ensure_ascii=False, separators=(',', ':'))
    print(f'wrote {path} ({os.path.getsize(path) / 1e6:.2f} MB)')


def collection(features):
    return {'type': 'FeatureCollection', 'features': features}


# ---------------------------------------------------------------- basemap

def build_basemap(ne_dir, out_dir):
    def load(name):
        with open(os.path.join(ne_dir, name + '.geojson'), encoding='utf-8') as fh:
            return json.load(fh)['features']

    land = []
    for f in load('ne_50m_land'):
        g = shape(f['geometry'])
        if g.intersects(BASE_CLIP):
            g = tidy(polygons_only(g.intersection(BASE_CLIP)), 0.01)
            if not g.is_empty:
                land.append(feature(g, {}))
    write_json(os.path.join(out_dir, 'basemap', 'land.geojson'), collection(land))

    lakes = []
    for f in load('ne_50m_lakes'):
        g = shape(f['geometry'])
        if g.intersects(BASE_CLIP):
            g = tidy(polygons_only(g.intersection(BASE_CLIP)), 0.01)
            if not g.is_empty:
                lakes.append(feature(g, {'n': f['properties'].get('name') or ''}))
    write_json(os.path.join(out_dir, 'basemap', 'lakes.geojson'), collection(lakes))

    rivers = []
    # Detailed rivers inside South Asia, coarser ones elsewhere.
    for f in load('ne_10m_rivers_lake_centerlines'):
        p = f['properties']
        if (p.get('scalerank') or 10) > 8:
            continue
        g = shape(f['geometry'])
        if g.intersects(SOUTH_ASIA):
            g = tidy(g.intersection(SOUTH_ASIA), 0.008)
            if not g.is_empty:
                rivers.append(feature(g, {'n': p.get('name') or '', 'r': p.get('scalerank')}))
    outside = BASE_CLIP.difference(SOUTH_ASIA)
    for f in load('ne_50m_rivers_lake_centerlines'):
        p = f['properties']
        g = shape(f['geometry'])
        if g.intersects(outside):
            g = tidy(g.intersection(outside), 0.01)
            if not g.is_empty:
                rivers.append(feature(g, {'n': p.get('name') or '', 'r': p.get('scalerank')}))
    write_json(os.path.join(out_dir, 'basemap', 'rivers.geojson'), collection(rivers))


# ------------------------------------------------------------- historical

def build_historical(clio_path, out_dir, mask, linked, names):
    with open(clio_path, encoding='utf-8') as fh:
        data = json.load(fh)
    rows = []
    for f in data['features']:
        p = f['properties']
        name = p['Name']
        # RELATION rows and "(...)" grouping rows repeat shapes drawn elsewhere.
        if p['Type'] != 'POLITY' or name.startswith('('):
            continue
        if p['ToYear'] < HIST_START or p['FromYear'] > HIST_END:
            continue
        g = shape(f['geometry'])
        if not g.intersects(CLIP):
            continue
        g = tidy(polygons_only(g.intersection(CLIP)), 0.05)
        if g.is_empty or g.area < 0.01:
            continue
        k, inside = tier(g, mask, name, linked)
        if not k:
            continue  # tier C: not Indian and not connected; drawn as plain land
        rows.append({
            'k': k,
            'i': 1 if k == 'b' and inside >= 1 else 0,
            'n': name,
            'f': max(p['FromYear'], HIST_START),
            't': min(p['ToYear'], HIST_END),
            'w': p.get('Wikipedia') or '',
            'q': p.get('Wikidata') or '',
            'a': round(p.get('Area') or 0),
            'geom': g,
            'wkb': g.wkb,
        })

    # Merge back-to-back rows of one polity whose shape did not change.
    rows.sort(key=lambda r: (r['n'], r['f']))
    merged = []
    # A polity that is Indian (tier A) in any year stays tier A in every year,
    # for example the Mughals while Humayun held only Kabul.
    indian = {r['n'] for r in rows if r['k'] == 'a'}
    for r in rows:
        if r['n'] in indian:
            r['k'], r['i'] = 'a', 0
    for r in rows:
        last = merged[-1] if merged else None
        if last and last['n'] == r['n'] and last['t'] + 1 >= r['f'] and last['wkb'] == r['wkb'] and last['k'] == r['k']:
            last['t'] = max(last['t'], r['t'])
            continue
        merged.append(r)

    feats = []
    for i, r in enumerate(merged):
        x, y = label_point(r['geom'])
        props = {'id': i, 'n': r['n'], 'f': r['f'], 't': r['t'], 'w': r['w'], 'q': r['q'], 'a': r['a'],
                 'c': color_index(r['n']), 'k': r['k'], 'lx': x, 'ly': y, 's': round(r['geom'].area, 1)}
        if r['i']:
            props['i'] = 1
        feats.append(feature(r['geom'], props))
        entry = names.setdefault(r['n'], {'q': r['q']})
        entry.setdefault('en', LABEL_FIXES.get(r['n'], r['n']))
    tiers = {}
    for r in merged:
        tiers.setdefault(r['n'], set()).add(r['k'])
    print(f"historical: tier A {sum('a' in v for v in tiers.values())} polities, "
          f"tier B {sum(v == {'b'} for v in tiers.values())} polities (tier C left out)")
    print(f'historical: {len(rows)} rows -> {len(merged)} after merging')

    # One file per century, so the app only loads the period on screen.
    # A shape that spans several centuries appears in each of them.
    index = []
    for start in range(-400, HIST_END + 1, 100):
        end = start + 99
        chunk = [ft for ft in feats if ft['properties']['f'] <= end and ft['properties']['t'] >= start]
        if not chunk:
            continue
        name = f'{start}.geojson'
        write_json(os.path.join(out_dir, 'territories', 'historical', name), collection(chunk))
        index.append({'from': start, 'to': min(end, HIST_END), 'file': 'historical/' + name})
    write_json(os.path.join(out_dir, 'territories', 'index.json'),
               {'historical': index, 'modern': {'from': MODERN_START, 'to': NOW, 'file': 'modern.geojson'}})


# ----------------------------------------------------------------- modern

SOVIET = ['RUS', 'KAZ', 'UZB', 'TKM', 'TJK', 'KGZ', 'AZE', 'ARM', 'GEO', 'UKR']
SKIP = {'HKG', 'MAC', 'PGA', 'SCR', 'IOA', 'IOT', 'ATF', 'ETH', 'SOM', 'KEN', 'TZA', 'SDN', 'DJI', 'ERI',
        'MOZ', 'MDG', 'SYC', 'MUS', 'COM'}


def modern_colors(rows):
    """Give each modern country (by key) a palette colour that differs from its neighbours'.
    A country keeps its colour when it is renamed (Ceylon, Sri Lanka)."""
    geoms = {}
    for r in rows:
        geoms.setdefault(r['k'], []).append(r['geom'])
    geoms = {k: unary_union(v) for k, v in geoms.items()}
    keys = sorted(geoms, key=lambda k: (k != 'IND', -geoms[k].area))
    grown = {k: g.buffer(0.6) for k, g in geoms.items()}  # 0.6 degrees, so Sri Lanka counts as a neighbour of India
    preferred = {'IND': 1}
    colors = {}
    for k in keys:
        used = {colors[o] for o in colors if grown[k].intersects(geoms[o])}
        start = preferred.get(k, color_index(k))
        colors[k] = next(((start + j) % PALETTE_SIZE for j in range(PALETTE_SIZE)
                          if (start + j) % PALETTE_SIZE not in used), start)
    return colors


# Modern map: only India and its neighbours are coloured and named (Changes.md 1.2);
# every other country is drawn as plain land from the base map.
MODERN_A = {'IND', 'GOA', 'SKM', 'PAK', 'BGD', 'NPL', 'BTN', 'LKA', 'MDV'}
MODERN_B = {'CHN', 'MMR', 'AFG'}


def build_modern(ne_dir, admin1_path, out_dir, names):
    with open(os.path.join(ne_dir, 'ne_10m_admin_0_countries_ind.geojson'), encoding='utf-8') as fh:
        pov = json.load(fh)['features']
    countries = {}
    for f in pov:
        p = f['properties']
        a3 = p['ADM0_A3']
        if a3 in SKIP:
            continue
        g = shape(f['geometry'])
        if not g.intersects(CLIP):
            continue
        g = polygons_only(g.intersection(CLIP))
        if g.is_empty or g.area < 0.02:
            continue
        countries[a3] = {'name': p['NAME'], 'geom': g}

    with open(admin1_path, encoding='utf-8') as fh:
        admin1 = json.load(fh)['features']
    states = {}
    for f in admin1:
        p = f['properties']
        if p.get('adm0_a3') == 'IND' and p.get('name') in ('Goa', 'Sikkim'):
            states[p['name']] = shape(f['geometry'])

    out = []

    def add(name, geom, f, t, key):
        out.append({'n': name, 'f': f, 't': t, 'geom': geom, 'k': key})

    india = countries.pop('IND')['geom']
    goa, sikkim = states['Goa'], states['Sikkim']
    add('India', india.difference(goa).difference(sikkim), MODERN_START, 1961, 'IND')
    add('Portuguese Goa', goa, MODERN_START, 1961, 'GOA')
    add('India', india.difference(sikkim), 1962, 1974, 'IND')
    add('Sikkim', sikkim, MODERN_START, 1974, 'SKM')
    add('India', india, 1975, NOW, 'IND')

    pak = countries.pop('PAK')['geom']
    bgd = countries.pop('BGD')['geom']
    add('Pakistan', unary_union([pak, bgd]), MODERN_START, 1970, 'PAK')
    add('Pakistan', pak, 1971, NOW, 'PAK')
    add('Bangladesh', bgd, 1971, NOW, 'BGD')

    lka = countries.pop('LKA')['geom']
    add('Ceylon', lka, MODERN_START, 1971, 'LKA')
    add('Sri Lanka', lka, 1972, NOW, 'LKA')

    mmr = countries.pop('MMR')['geom']
    add('Burma', mmr, MODERN_START, 1988, 'MMR')
    add('Myanmar', mmr, 1989, NOW, 'MMR')

    for a3, c in sorted(countries.items()):
        if a3 in MODERN_A or a3 in MODERN_B:
            add(c['name'], c['geom'], MODERN_START, NOW, a3)

    colors = modern_colors(out)
    feats = []
    for i, r in enumerate(out):
        g = tidy(polygons_only(r['geom']), 0.02)
        if g.is_empty:
            continue
        x, y = label_point(g)
        tier_ = 'a' if r['k'] in MODERN_A else 'b'
        props = {'id': 100000 + i, 'n': r['n'], 'f': r['f'], 't': r['t'], 'cc': r['k'], 'k': tier_, 'c': colors[r['k']],
                 'm': 1, 'lx': x, 'ly': y, 's': round(g.area, 1)}
        if tier_ == 'b':
            props['i'] = 1
        feats.append(feature(g, props))
        names.setdefault(r['n'], {'q': ''}).setdefault('en', r['n'])
    write_json(os.path.join(out_dir, 'territories', 'modern.geojson'), collection(feats))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--clio', required=True)
    ap.add_argument('--ne', required=True)
    ap.add_argument('--admin1', required=True)
    ap.add_argument('--out', required=True)
    args = ap.parse_args()
    with open(os.path.join(args.out, 'connections.json'), encoding='utf-8') as fh:
        linked = {c['name'] for c in json.load(fh)['connections']}
    names_path = os.path.join(args.out, 'polity_names.json')
    names_doc = {'_note': 'Map names of Indian (tier A) and connected (tier B) polities, keyed by their Cliopatria '
                          'or Natural Earth name, with the Wikidata id (q). English first; other languages are added '
                          'by hand. tools/build_map_data.py adds new names and prints what is missing.', 'names': {}}
    if os.path.exists(names_path):
        with open(names_path, encoding='utf-8') as fh:
            names_doc = json.load(fh)
    old = names_doc['names']
    names = {}
    mask = subcontinent_mask(args.ne)
    build_basemap(args.ne, args.out)
    build_historical(args.clio, args.out, mask, linked, names)
    build_modern(args.ne, args.admin1, args.out, names)
    for n, e in names.items():  # keep names already written by hand
        if n in old:
            e.update({k: v for k, v in old[n].items() if v})
    names_doc['names'] = dict(sorted(names.items()))
    with open(names_path, 'w', encoding='utf-8') as fh:
        fh.write('{\n  "_note": ' + json.dumps(names_doc['_note'], ensure_ascii=False) + ',\n  "names": {\n')
        fh.write(',\n'.join(f'    {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}'
                             for k, v in names_doc['names'].items()))
        fh.write('\n  }\n}\n')
    print(f'wrote {names_path}: {len(names)} names')
    for lang in LANGS[1:]:
        missing = [n for n, e in names.items() if not e.get(lang)]
        if missing:
            print(f'  {lang}: {len(missing)} names still missing')
    unused = linked - set(names)
    if unused:
        print('connections.json names not found in the map data:', ', '.join(sorted(unused)))


if __name__ == '__main__':
    main()
