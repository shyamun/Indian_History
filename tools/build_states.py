#!/usr/bin/env python3
"""Works out which map shapes cover each place of data/states.json, for the
"My state through time" page, and writes data/state_rulers.json.

For every point (a place id from data/places.json, or an extra city point) it lists the
polities in data/territories/ whose shape contains the point: name (as on the map), from,
to and tier (a = Indian, b = connected). Plain Python, no extra packages.
Run it after changing data/states.json, data/places.json or the map files."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return json.load(f)


def in_ring(x, y, ring):
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def in_polygon(x, y, rings):
    return in_ring(x, y, rings[0]) and not any(in_ring(x, y, hole) for hole in rings[1:])


def contains(geom, x, y):
    if geom['type'] == 'Polygon':
        return in_polygon(x, y, geom['coordinates'])
    if geom['type'] == 'MultiPolygon':
        return any(in_polygon(x, y, poly) for poly in geom['coordinates'])
    return False


def bbox(geom):
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    xs = [p[0] for poly in polys for p in poly[0]]
    ys = [p[1] for poly in polys for p in poly[0]]
    return min(xs), min(ys), max(xs), max(ys)


def build():
    places = {p['id']: p for p in load('data/places.json')['places']}
    states = load('data/states.json')['states']
    points = {}
    for s in states:
        for pid in s['places']:
            points[pid] = (places[pid]['lon'], places[pid]['lat'])
        for i, p in enumerate(s.get('points', [])):
            points[f"{s['id']}:{i}"] = (p['lon'], p['lat'])

    index = load('data/territories/index.json')
    files = [h['file'] for h in index['historical']] + [index['modern']['file']]
    found = {k: {} for k in points}
    for rel in files:
        for f in load(f'data/territories/{rel}')['features']:
            props, geom = f['properties'], f['geometry']
            if not geom:
                continue
            x0, y0, x1, y1 = bbox(geom)
            for key, (x, y) in points.items():
                if x0 <= x <= x1 and y0 <= y <= y1 and contains(geom, x, y):
                    found[key][(props['n'], props['f'], props['t'])] = props.get('k', 'a')

    # Join the year spans of one polity that follow on from each other.
    out = {}
    for key, v in found.items():
        rows = sorted([[n, f, t, tier] for (n, f, t), tier in v.items()], key=lambda r: (r[0], r[1]))
        merged = []
        for r in rows:
            if merged and merged[-1][0] == r[0] and r[1] <= merged[-1][2] + 1:
                merged[-1][2] = max(merged[-1][2], r[2])
            else:
                merged.append(r)
        out[key] = sorted(merged, key=lambda r: (r[1], r[2]))
    return out


def main():
    out = build()
    path = os.path.join(ROOT, 'data/state_rulers.json')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write('{"_note": "Built by tools/build_states.py from data/states.json and the map files; do not edit by hand. Each point lists [map name, from, to, tier].", "points": {\n')
        fh.write(',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in out.items()))
        fh.write('\n}}\n')
    empty = [k for k, v in out.items() if not v]
    print(f'{len(out)} points, {sum(len(v) for v in out.values())} entries; points with no shape: {empty}')


if __name__ == '__main__':
    main()
