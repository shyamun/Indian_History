# Data sources, licences and changes

## Historical territories, c. 340 BCE to 1946

**Source:** Cliopatria v0.2.2, a dataset of world political borders from the Seshat Global History Databank.
<https://github.com/Seshat-Global-History-Databank/cliopatria>

**Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0), <https://creativecommons.org/licenses/by/4.0/>.

**Credit line used in the app:** "Borders: Cliopatria (Seshat, CC BY 4.0, simplified)", shown in the map's credits and on the About page.

**Changes we made** (script: [`tools/build_map_data.py`](../tools/build_map_data.py)):

1. Kept only rows of type `POLITY`; dropped `RELATION` rows and grouping rows whose names start with "(", because they repeat shapes drawn elsewhere.
2. Kept only years −340 to 1946, and only shapes that touch the app's area (40–126°E and 13–56°N, plus 52–126°E south of 13°N). Shapes were clipped to that area.
3. Simplified the outlines (tolerance 0.05°), rounded coordinates to 0.01°, repaired invalid shapes and dropped pieces smaller than about 0.01 square degrees.
4. Merged back-to-back rows of the same polity whose shape did not change.
5. Split the result into one file per century (`data/territories/historical/<century>.geojson`).
6. Added a label point, a size and a colour number to each shape. Kept the polity name, its first and last year, and the Wikipedia and Wikidata references.
7. Sorted every shape into a tier (version 0.2, Changes.md section 1.1), measured against a subcontinent mask made from Natural Earth's India point-of-view countries (India, Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka, Maldives) plus Afghanistan east of 68°E. Tier A (`k: "a"`, Indian): at least half of the shape's area is inside the mask. Tier B (`k: "b"`, connected): at least 1 square degree or 10 % of the shape inside the mask, or the polity is listed in `data/connections.json`; `i: 1` marks a tier B shape with at least 1 square degree inside. **Tier C shapes (everything else) are left out**, so those lands show as plain land.
8. Map labels: the English name of each polity is kept in `data/polity_names.json`. It is the Cliopatria name, except four that we reworded: "Magadha - Shaishunaga Dynasty" → "Magadha (Shishunaga dynasty)", "Sind-Habbari Dynasty" → "Habbari emirate of Sindh", "Sind-Samma Dynasty" → "Samma dynasty of Sindh", "Kashmir and Jammu" → "Jammu and Kashmir".

**How a connected power is linked to India** (`data/connections.json`): a short sentence written by us for each listed tier B polity, with a source. The Wikipedia pages named there could not be opened when the file was written (17 December 2026), so they are marked unverified until someone checks them.

Cliopatria shapes are approximations made by its authors, and our simplification makes them coarser. Pre-modern states rarely had fixed borders; the app draws soft edges to show this.

## Modern countries, 1947 to 2026

**Source:** Natural Earth 1:10m Admin 0 countries, India point of view (`ne_10m_admin_0_countries_ind`), and Admin 1 states (for Goa and Sikkim). Natural Earth is in the public domain. <https://www.naturalearthdata.com/>

**Dated changes we added**, because Natural Earth shows today's borders only:

| Years | Change |
|---|---|
| 1947–1970 | Pakistan includes East Pakistan (today's Bangladesh) |
| 1971–2026 | Bangladesh separate |
| 1947–1961 | Goa shown as Portuguese Goa |
| 1947–1974 | Sikkim shown separately |
| 1947–1971 | Sri Lanka named Ceylon |
| 1947–1988 | Myanmar named Burma |

**Only India and its neighbours are coloured and named** (version 0.2): India, Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka and the Maldives (tier A), and China, Myanmar and Afghanistan (tier B, connected). All other countries are drawn as plain land, and the Soviet Union is no longer shown. Modern shapes keep the country code in `cc` and the tier in `k`.

Other changes are not yet shown, for example the French settlements such as Pondicherry (transferred to India in 1954) and the Portuguese enclaves of Daman and Diu (1961). Please report what is missing.

**Maps of India and the law.** India's Criminal Law Amendment Act, 1961, as amended in 1990, makes it an offence to publish a map of India that does not agree with the maps of the Survey of India. The modern map therefore uses Natural Earth's India point-of-view borders, and the app says the map is for illustration only and points readers to the Survey of India for official boundaries. Maps before 1947 show no modern international borders at all.

## Base map

Coastlines and land (1:50m), lakes (1:50m) and rivers (1:10m inside South Asia, 1:50m elsewhere) from Natural Earth, public domain, clipped and simplified.

## Places

`data/places.json` lists about 150 places with approximate coordinates, typed in by hand for this project. Please report wrong positions.

## States through time

`data/states.json` lists today's states and union territories with their names in the six languages, the places from `data/places.json` inside each, and, for states with no place yet, one city point with approximate coordinates typed in by hand. `data/state_rulers.json` is built from it by `tools/build_states.py`, which checks which map shapes (Cliopatria before 1947, Natural Earth from 1947, as above) contain each point. It adds nothing to the Cliopatria data. Because the map data has gaps (for example, it has no shape for the Ahom kingdom in Assam), the state page also shows the hand-made ruler list of the wider story region.

## Who ruled where (panel and timeline)

`data/dynasties.json` is a hand-made draft list of the main powers in each story region with approximate first and last years. Many dates are debated. It is not derived from Cliopatria, so its names and dates can differ from the map's. Since version 0.2 the regions outside the subcontinent (Iran, Central Asia, Tibet and China, Southeast Asia) list only powers directly connected to India, each with a sentence saying how.

## Software and fonts

- MapLibre GL JS 5.24.2, BSD-3-Clause licence ([`assets/vendor/maplibre-gl/LICENSE.txt`](../assets/vendor/maplibre-gl/LICENSE.txt)).
- Noto Sans Devanagari, Kannada, Tamil, Telugu and Malayalam (from the Fontsource packages, version 5.3.1), SIL Open Font License 1.1 ([`assets/fonts/OFL.txt`](../assets/fonts/OFL.txt)).
- FormSubmit (<https://formsubmit.co>) forwards Report a problem messages by email. No data is stored by this app.

## Chapter sources

Each chapter lists its sources in its JSON file and beside the chapter in the app. Most are Wikipedia articles, chosen as a starting point; some links may be wrong or may have moved, and none has been checked by a historian yet. Better sources (books, inscriptions, excavation reports, university pages) are very welcome.
