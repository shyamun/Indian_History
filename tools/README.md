# Tools

## check_content.py

Checks chapters, events, freedom pages, people, life stories, dynasty pages, places, regions, the ruler list and the translation files for mistakes that would break the app (unknown place ids, missing fields, bad labels, missing translations).

```sh
python3 tools/check_content.py
```

## check_links.py

Lists and checks every source in the content (event pages, chapters, life stories, dynasty pages, freedom entries). The plain run reports malformed or doubled addresses and how many sources are still marked `unverified`; `--online` also opens every address and reports its HTTP status; `--list` prints all sources as tab-separated lines. A status of 200 only shows that the page exists: remove `unverified` by hand after reading the page.

```sh
python3 tools/check_links.py
python3 tools/check_links.py --online            # needs ordinary internet access
python3 tools/check_links.py --online --host openlibrary.org
```

## build_search.py

Builds the search lists in `content/search/<lang>.json` (chapters, events, people from `content/people/index.json`, places, dynasties and regions, in each language). Run it after changing chapters, events, places, dynasties or regions; `check_content.py` reports a list that is out of date.

```sh
python3 tools/build_search.py
```

## Build order after changing content

```sh
cd tools
python3 build_freedom.py        # only if the freedom struggle collection changed
python3 build_people.py
python3 build_dynasties.py
python3 build_people.py         # again: it reads who belongs to which dynasty
python3 build_event_teasers.py
python3 build_search.py
python3 check_content.py        # 0 errors before every commit
```

## build_people.py

Builds the People tab's lists: `content/people/index.json` (one row per person) and `content/people/links/<lang>.json` (the names that become links in texts). People come from the chapters' and events' `people` lists, the freedom fighters, the life stories in `content/people/stories/` and the `rulers` lists of the dynasty pages. The same person named in several places gets one page (`SAME` in the script lists spellings that mean one person; `SPLIT` separates two people with one name). Hand corrections for single people (kind, woman, other names, no page) are in `content/people/extra.json`. The life story format is explained at the top of the script.

## build_dynasties.py

Builds `content/dynasties/index.json`, the list behind the Dynasties & groups tab, from the story files `content/dynasties/<id>.json`, and checks their people, events, places, regions, chapters and signs. The file format is explained at the top of the script.

## build_event_teasers.py

Builds `content/events/teasers.json`, the short lines in the Specific events tab. Run it after adding or translating events.

## build_freedom.py

Builds `content/freedom/index.json` for the freedom struggle collection (`#/freedom`) from `content/freedom/batches/`. Run it first, before `build_people.py`, when freedom pages change.

## build_states.py

Works out which map shapes cover each place of `data/states.json` and writes `data/state_rulers.json` for the "My state through time" pages. Plain Python, no extra packages; it takes a few seconds. Run it after changing `data/states.json`, `data/places.json` or the map files.

```sh
python3 tools/build_states.py
```

## build_map_data.py

Rebuilds the map files in `data/` from the original datasets. You only need this to change how the map data is made; the built files are already in the repository.

1. Install the one dependency: `pip install -r tools/requirements.txt` (Shapely 2).
2. Download, each into its own empty folder:
   - Cliopatria v0.2.2: <https://github.com/Seshat-Global-History-Databank/cliopatria> (unzip `cliopatria.geojson.zip`).
   - Natural Earth GeoJSON (<https://github.com/nvkelso/natural-earth-vector>, folder `geojson/`): `ne_50m_land`, `ne_50m_lakes`, `ne_50m_rivers_lake_centerlines`, `ne_10m_rivers_lake_centerlines`, `ne_10m_admin_0_countries_ind`, and `ne_10m_admin_1_states_provinces`.
3. Run, from the project folder:

```sh
python3 tools/build_map_data.py \
  --clio path/to/cliopatria.geojson \
  --ne path/to/natural-earth-folder \
  --admin1 path/to/ne_10m_admin_1_states_provinces.geojson \
  --out data
```

It takes about 20 seconds and writes `data/basemap/*`, `data/territories/historical/<century>.geojson`, `data/territories/modern.geojson`, `data/basemap/states.geojson`, `data/territories/index.json` and `data/polity_names.json`. It reads `data/connections.json` (tier B polities, Changes.md 1.1) and needs Shapely 2 (`tools/requirements.txt`). At the end it prints how many map names still lack each language.

To rebuild only the 1947–2026 map and the "Today's states" outline (no Cliopatria download needed, and every name already in `data/polity_names.json` is kept):

```sh
python3 -I tools/build_map_data.py --modern-only \
  --ne path/to/folder-with-ne_10m_admin_0_countries_ind \
  --admin1 path/to/ne_10m_admin_1_states_provinces.geojson \
  --out data
python3 tools/build_states.py
```

It also writes `data/basemap/states.geojson`. After any map rebuild, run `build_states.py` again.

What the script changes in Cliopatria (simplification, clipping, merging) is listed in [docs/DATA_SOURCES.md](../docs/DATA_SOURCES.md); keep that list up to date if you change the script, because the CC BY 4.0 licence asks us to say what we changed.

## portraits/

Scripts that fetched the pictures in `data/portraits.json` from Wikipedia and Wikimedia Commons, with the hand-made lists of corrections. See `portraits/README.md`.
