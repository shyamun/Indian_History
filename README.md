# Itihāsa: Indian history on one map

**Draft, not verified.** An open-source story map of the Indian subcontinent, from the Mauryas (about 322 BCE) to 2026. Move the slider and see who ruled where, read what was happening in each region at the same time, and follow the sources and book suggestions to go deeper.

Many of us learned history in bits and pieces: the Mauryas in one class, the Cholas in another, the Mughals somewhere else, rarely side by side. Itihāsa puts the pieces together: one map, one timeline, and short region-by-region stories (north, Deccan, south, east, northeast and the neighbouring lands), so readers get curious and pick up a book about a period, a king or a place.

> This is version 0.1, a first draft. Facts, dates, translations and map borders will contain mistakes, and no historian has reviewed the content yet. Please use the **Report a problem** button in the app, or open an issue.

## What is in version 0.1

- **Map with a time slider** from 322 BCE to 2026: approximate territories for every year, with soft edges and overlaps, place markers for each chapter, and the turning point nearest the chosen year highlighted. Play through the years, jump chapter by chapter, or type a year (`1025`, `250 BCE`, `ಕ್ರಿ.ಪೂ. 250`).
- **Brief panel** beside the map: the chapter for that year, a short summary, who held each region at that moment ("Across the regions"), and what was happening region by region.
- **13 chapters** (a prologue and 12 periods). Each has the big picture, region-by-region stories, turning points, people, *how we know* (labelled evidence, tradition or debated), debates, the world at the same time, books to read next, places to visit, and **sources beside the chapter**.
- **Timeline** of who ruled where: one lane per region, so you can read down a column and compare north and south at the same moment.
- **Report a problem** on every page and next to every section: the reader chooses what it is about (chapter, fact or claim, story, map, date, translation, other), describes it, and the report is emailed to the maintainer.
- **Desktop and phone layouts**, chosen automatically, with a switch: a phone can show the full desktop view, and a desktop can show the phone view.
- **Languages**: English (default), Hindi, Kannada, Tamil, Telugu and Malayalam. Menus, region names and each chapter's title and summary are translated (draft translations); text not yet translated is shown in English with a small "English" chip.
- **No reading limits**: chapters are as long as they need to be.

## New in version 0.4 (branch `v0.4-people-and-dynasties`, work in progress)

- **People tab**: 994 people who appear anywhere in the app, each with a page and a real picture where a freely licensed one exists (633 of them, from Wikimedia Commons, with credit and licence), otherwise a drawn symbol for their role. 128 have complete life stories; the others gather what the chapters, events and dynasty pages say about them. Names in chapters, events and other pages link to these pages.
- **Dynasties & groups tab**: 76 pages (52 dynasties and 24 groups, such as the Bhakti saints or the Congress), each one story told from the side of the house or group, linked from the map, the panel and the timeline.
- **Chapter 13, "Our own time" (2009–2026)**, and 33 new event pages from 1967 to 2026.
- All new texts are in all six languages (the five translations are machine drafts, not yet read by native speakers). What is still open is in [PENDING_WORK.md](PENDING_WORK.md).

## Run it on your computer

It is a static site with no build step. Any web server works:

```sh
git clone https://github.com/shyamun/Indian_History.git
cd Indian_History
python3 -m http.server 8000
```

Then open <http://localhost:8000>. (Opening `index.html` directly from disk does not work, because browsers block loading the data files from `file://`.)

## Publish it with GitHub Pages

1. In the repository on GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. After a minute the site is live at `https://shyamun.github.io/Indian_History/`.

## Install it and read offline

On Android (Chrome) and on desktop Chrome or Edge, the layout menu shows **Install as an app** when the browser offers it; on an iPhone, use Share → Add to Home Screen. The service worker (`sw.js`) saves the app when it is first opened, and every chapter, event and map year the first time it is read, so pages read once also open without the internet. **Keep every chapter offline** in the layout menu saves all event pages in the chosen language, every map year and the fonts at once. When you change the list of files in `sw.js`, change its `VERSION` too. Service workers only run over `https://` or on `localhost`.

## Switch on the report emails (one time)

Reports are sent through [FormSubmit](https://formsubmit.co), a free service that forwards a form to an email address without a server.

1. After the site is live, open it and send yourself a test report with **Report a problem**.
2. FormSubmit emails **shyampramodhistory300@gmail.com** an *Activate Form* link. Click it. Until then the app tells readers the inbox is not switched on yet and offers to send the report by email instead.
3. Optional: FormSubmit then offers a random alias for the address. Put it in `reportEndpoint` in [`assets/js/config.js`](assets/js/config.js) so the email address is not visible in the page code.

To change the inbox, edit `reportEmail` and `reportEndpoint` in the same file.

## How it is organised

```
index.html                 the single page
assets/css/app.css         styles for both layouts
assets/js/                 plain JavaScript modules, no framework
  main.js                  start-up and routing (#/map, #/chapters, #/chapter/ch03, #/event/kalinga-war,
                           #/region/south, #/state/karnataka, #/people, #/person/<id>, #/dynasties,
                           #/dynasty/<id>, #/events, #/freedom, #/glossary, #/timeline, #/about)
  map.js                   MapLibre map, labels, places, popups
  panel.js, timebar.js     brief panel and time slider
  chapters.js, event.js     chapter pages and event pages (#/event/<id>)
  region.js, state.js      region pages and "My state through time"
  search.js                search (content/search/<lang>.json)
  person.js                people pages (#/people, #/person/<id>)
  portrait.js              drawn portraits, or a picture from data/portraits.json
  dynasty.js, emblem.js    Dynasties & groups pages (#/dynasties, #/dynasty/<id>) and their signs
  events.js, freedom.js    the Specific events list and the freedom struggle collection
  glossary.js              glossary taps on chapter and event pages, and #/glossary
  offline.js               install as an app, offline note, "Keep every chapter offline" (with sw.js)
  reader.js                text size, dark mode, saved pages, share, read aloud, print
  timeline.js, about.js
  report.js                Report a problem
  layout.js                desktop and phone layouts
  i18n.js                  languages and the English chip
  config.js                report inbox, repository link
assets/vendor/maplibre-gl/ MapLibre GL JS 5.24.2 (BSD-3-Clause)
assets/fonts/              Noto Sans for the five Indian scripts (SIL OFL)
content/chapters/          the 14 chapters (ch00–ch13), one JSON file each
content/events/            event pages (one JSON file each, 141) and index.json
content/freedom/           the freedom struggle collection (1857–1947), built by tools/build_freedom.py
content/people/stories/    complete life stories, one JSON file per person
content/dynasties/         Dynasties & groups pages, one JSON file each; index.json built by tools/build_dynasties.py
content/i18n/              interface text and chapter briefs, one file per language
data/territories/          territories by century (1947 onwards: modern.geojson)
data/basemap/              coast, lakes, rivers
data/places.json           places shown on the map
data/states.json           today's states and union territories ("My state through time")
data/state_rulers.json     built by tools/build_states.py: map shapes covering each state's places
content/search/            search lists, built by tools/build_search.py
content/people/index.json  the people list, built by tools/build_people.py (extra.json: hand corrections)
data/portraits.json        pictures of people and dynasties, with credit and licence
data/regions.json          the 14 story regions
data/dynasties.json        who ruled each region, for the panel and the timeline
tools/                     scripts that build the map data and check the content
docs/                      data sources, editorial policy, roadmap
```

## Sources and credits

- Historical borders: [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) by the Seshat Global History Databank, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplified and clipped; see [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) for every change made.
- Base map and modern borders: [Natural Earth](https://www.naturalearthdata.com/) (public domain), using its borders as seen from India for 1947–2026.
- Map library: [MapLibre GL JS](https://maplibre.org/) (BSD-3-Clause). Fonts: [Noto Sans](https://notofonts.github.io/) (SIL Open Font License).
- Chapter sources are listed beside each chapter. Most are Wikipedia articles as a starting point; they are not yet all checked.

Maps before 1947 show no modern international borders. Maps from 1947 onwards are for illustration only and are not official; for India's official boundaries, see the [Survey of India](https://surveyofindia.gov.in/).

## Licences

- Code: [MIT](LICENSE).
- Chapter text and translations (`content/`): [CC BY-SA 4.0](LICENSE-CONTENT.md).
- Map data keeps its own licence (Cliopatria CC BY 4.0, Natural Earth public domain); fonts SIL OFL 1.1; MapLibre BSD-3-Clause.

## Help wanted

- Historians and teachers to review chapters and mark what is evidence, tradition or debated.
- Native speakers to check the Hindi, Kannada, Tamil, Telugu and Malayalam translations.
- Better sources: books, inscriptions, excavation reports and university pages, not only Wikipedia.
- Map corrections, especially for the south, the east, the northeast and Sri Lanka.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/EDITORIAL_POLICY.md](docs/EDITORIAL_POLICY.md).
