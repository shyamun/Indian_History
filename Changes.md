# Changes

## Version 0.4: People, Dynasties & groups, stories until 2026 (branch `v0.4-people-and-dynasties`)

**Status, 20 December 2026:** work in progress on branch `v0.4-people-and-dynasties` (made from `main` after pull request #7, the freedom struggle collection 1857–1947, 213 events and 201 fighters in six languages). [Pull request #8](https://github.com/shyamun/Indian_History/pull/8) into `main` opened on 20 December 2026, not merged. What is still open is in [PENDING_WORK.md](PENDING_WORK.md), section 4.

- **People tab** (`#/people`, `#/person/<id>`, `assets/js/person.js`, `assets/js/portrait.js`): 947 people from the chapters, events, freedom collection, life stories and dynasty pages, each once, with filters. Every person has a drawn symbol for their role (a picture can replace it in `data/portraits.json`, empty so far). 111 complete life stories in `content/people/stories/`; the 201 freedom fighters have short lives; the rest gather what the other pages say about them. Names in chapters, events, freedom and dynasty pages link to the person, in all six languages (`content/people/links/<lang>.json`). Built by `tools/build_people.py`; hand corrections in `content/people/extra.json`.
- **Dynasties & groups tab** (`#/dynasties`, `#/dynasty/<id>`, `assets/js/dynasty.js`, `assets/js/emblem.js`): 66 pages (42 dynasties, 24 groups) in `content/dynasties/`, told from the side of the house or group, with rulers, members, events and sources; linked from the map, the panel, the timeline, person pages and search. Built and checked by `tools/build_dynasties.py`.
- **Stories until 2026**: chapter 12 now ends in 2008; new chapter 13 "Our own time" (2009–2026, 5 story pages). 31 new event pages from Naxalbari (1967) to December 2026; on 20 December each was lengthened from about 900–1,400 to 2,000–2,700 words, with the same paragraphs added in all five translations.
- Dark mode repaired; top bar fits in every language; search, offline saving and `check_content.py` cover the new tabs.
- `check_content.py`: 0 errors, 209 warnings. Opened in headless Chrome without errors in English on every page, and in the other languages on a sample. All new texts are translated into Hindi, Kannada, Tamil, Telugu and Malayalam (machine drafts); their sources are marked unverified.
- Tested on 19 December 2026 (cloud browser and scripts): search in six languages, dark mode and phone layout on sample pages, old freedom-fighter links, map and timeline links to dynasty pages (code), offline saving; fixed a doubled dynasty search result, a doubled dark-mode check mark, offline saving of the freedom collection, and person cards that lacked their house name. Life stories added that day: Humayun, Jahangir, Iltutmish, Balban, Muhammad bin Tughlaq, Sambhaji, Tarabai, Didda, Rudrama Devi, Malik Ambar, Guru Arjan, Ibn Battuta, Srinivasa Ramanujan, C. V. Raman, Sree Narayana Guru.
- `tools/check_links.py`: lists every source, finds malformed or doubled addresses (none found), and with `--online` opens each address. Not yet run online (no access to those sites from here).
- Pictures of people: not added, because the network here refuses Wikimedia Commons (until 21 December 2026, see below).
- Documents (PENDING_WORK.md, README.md, CONTRIBUTING.md, tools/README.md) updated for this branch.
- 20 December 2026 (later session), small fixes and tests:
  - One spelling per language for the Hoysala, Kakatiya and Pratihara names (Malayalam ഹൊയ്സള, Tamil ஹொய்சள and காகதீய, Telugu హొయసల, Kannada ಪ್ರತಿಹಾರ, Tamil பிரதிகார) in every text and list.
  - Role lines no longer repeat the years shown above them ("king of Magadha" under "6th–5th century BCE"), in all six languages (`drop_years` in `tools/build_people.py`).
  - Bug fixed in `tools/build_people.py`: 113 rulers named only on dynasty pages showed their years in Malayalam in every language; their translated years now come from the same ruler entry.
  - Ten new Dynasties & groups pages, so every Indian power in the ruler list has one: Kalachuris of Tripuri, Jaffna kingdom, Namgyal kings of Ladakh, Soomras of Sindh, Kingdom of Sikkim, Kalabhras, Maitrakas of Valabhi, Gond kings of Garha, Somavamshis of Odisha, Sultanate of the Maldives (76 pages in all; 986 people). Malé added to the places.
  - Phone layout tested in all six languages on 19 pages each: Tamil and Malayalam pushed the page wider than the screen (the "Report a problem" link in the draft notice, and long words in person and dynasty cards); fixed in `app.css`.
  - Map popups (8 places and years), timeline bars and the panel's names open the right dynasty pages; no script errors.
  - Offline: after "Keep every chapter offline" in Hindi, with the network off and the page reloaded, chapters, events, dynasties, people, the freedom collection, the timeline, region and state pages and the map all open.
- 20 December 2026 (later session), sources: `tools/check_links.py --online` was run, but this session's network refuses the source sites (all 1,419 addresses failed; asking to allow them was rejected by the environment service), so no source could be opened. The 2026 claims were checked by web search instead: the state elections, Dharmendra Pradhan's resignation, the delimitation and women's seats laws, Nepal's election, Manipur's new government, Bangladesh's election and chapter 13. Four corrections in all six languages: Bengal 207 seats (not 206), Kerala 98 (not 99), 354 votes needed in the Lok Sabha (not about 353), and the President's assent on 12 December (the laws had not come into force). News reports found by the search were added as sources (marked unverified, because they were not opened).
- 20 December 2026 (later session), history up to 2026: four group pages now reach 2026, in all six languages: Sikhs ("After 1984": the militancy and its end, Manmohan Singh, Kartarpur, the farmers' protest, the Canada dispute), Muslim League ("Three leagues": Pakistan, Bangladesh and the Indian Union Muslim League in Kerala), Sangha ("Coming back": Dharmapala, Ambedkar's conversion, the Tibetans, the census, Nalanda, santhara, the Piprahwa jewels, the Dalai Lama's statement of 2025) and mathematicians ("After Ramanujan": ISI, TIFR, Harish-Chandra, Kaprekar, C. R. Rao, Varadhan, Bhargava, Venkatesh). The Rajput, Mysore, Nawab and Nizam, and Travancore pages now tell of the end of the privy purses in 1971. New sources are marked unverified.
- 20 December 2026 (later session), more history up to 2026, in English: life stories for eleven present-day leaders (Mamata Banerjee and Nitish Kumar on new pages; Vijay, Sonia Gandhi, Rahul Gandhi, Amit Shah, L. K. Advani, M. K. Stalin, Arvind Kejriwal, Droupadi Murmu, Muhammad Yunus), and two new event pages in chapter 13, "The standoff at Doklam" (2017) and "Pulwama and Balakot" (2019), with new places Doklam, Pulwama and Balakot and links from chapter 13 in all six languages. 2026 facts in them (the Bengal, Tamil Nadu and Bihar results, Bangladesh's change of government, Advani's age) were checked by web search; the sources are marked unverified.
- 20 December 2026 (later session), six more life stories in English: Guru Tegh Bahadur, Nur Jahan, Hemu, Banda Singh Bahadur, Ayyankali and Jagadish Chandra Bose (128 life stories, 994 people).
- 20 December 2026 (later session), translations: the 17 new life stories, the Doklam and Pulwama–Balakot event pages and the ten new dynasty pages are now in Hindi, Kannada, Tamil, Telugu and Malayalam (machine drafts, same sections and paragraphs as the English, links kept). Every one of the 76 dynasty pages is now in six languages. `check_content.py`: 0 errors, 215 warnings.
- 20 December 2026 (later session), life stories for fourteen leaders of 2009–2026 who had no page, in all six languages: Naveen Patnaik, Chandrababu Naidu, Mulayam Singh Yadav, Rajnath Singh, Pinarayi Vijayan, Farooq Abdullah, K. P. Sharma Oli, Tarique Rahman, Akhilesh Yadav, Revanth Reddy, Mehbooba Mufti, Hemant Soren, Nirmala Sitharaman and Khaleda Zia (142 life stories, 1,008 people). Checked against the repository on 20 December 2026 and removed from PENDING_WORK.md.
- 20 December 2026 (later session), three new event pages in chapter 13, in all six languages (translations are machine drafts): "The flood at Kedarnath" (Uttarakhand, June 2013), "Kerala under water" (August 2018) and "The G20 comes to Delhi" (2022–2023), 2,100–2,500 words each. New places Kedarnath, Dehradun, Chengannur and the Idukki dam; links from chapter 13 in all six languages (two new sentences on the floods, and the existing words "G20 summit" now link). New short person pages from these events: Vijay Bahuguna, Harish Rawat, Ravi Chopra, Saji Cherian, Madhav Gadgil, Amitabh Kant, Azali Assoumani.
- 20 December 2026 (later session), seventeen new life stories, in all six languages: Mayawati, Lalu Prasad Yadav, S. Jaishankar, Suvendu Adhikari, Anna Hazare, Sushma Swaraj, Imran Khan; Qutb-ud-din Aibak, Firuz Shah Tughlaq, Bairam Khan, Shahu, Meghnad Saha; and, as the next most-named people, Homi J. Bhabha, Sheikh Abdullah, Lord Dalhousie, Muhammad of Ghor and Mahendravarman I (159 life stories, 1,016 people). Facts of 2025–2026 in them (Imran Khan's detention and sentences, Suvendu Adhikari's oath, Mayawati's plans for 2027, the Bihar result of 2025) were checked by web search and, where the page could be opened, by reading it.
- 20 December 2026 (later session), sources: the Tamil Nadu figures (AIADMK 47, BJP 1) were confirmed by opening the ISAS paper and Open magazine's results report. Five sources were opened and found to support the text, and lost their `unverified` mark (ISAS, All India Radio, Amnesty International, Dawn, ThePrint). The shell still cannot reach Wikipedia or Wikimedia Commons, so no pictures were added; the web-fetch tool can read stored copies of many pages, which is noted in PENDING_WORK.md as the way to check more sources. `check_content.py`: 0 errors, 220 warnings. Not opened in a browser this time.

---

## Version 0.2 (plan and sessions)

**Status, 18 December 2026 (small fixes):** five places added to `data/places.json` (Pokhran, Kargil, Tawang, Jaffna, Kushinagar) with names in all six languages and pinned on seven events; the last story section of the Treaty of Yandabo page put in the right order in all six languages; people, teaser and search indexes rebuilt; `check_content.py` reports 0 errors. Not tested in a browser.

**Status, 18 December 2026 (translations finished):** on branch v0.2-session-14, every event page (110) and every chapter's story pages (13 chapters) are now translated into Hindi, Kannada, Tamil, Telugu and Malayalam, with the same pages, paragraphs and links as the English. Event teasers, people and search indexes rebuilt; `check_content.py` reports 0 errors. The translations are drafts, not yet read by native speakers. Not tested in a browser. What is still open is listed at the end of PENDING_WORK.md section 6.

**Status, 17 December 2026 (Session 14):** Session 14 on branch v0.2-session-14 (pull request #2 was already merged into main): glossary words now match in the Kannada and Tamil chapters and interface (ಕದನ, ಸುಲ್ತಾನಶಾಹಿ, ಶಿಲಾಶಾಸನ; கம்பெனி). People pages (`#/people`, `#/person/<id>`, 487 people built by `tools/build_people.py` from the chapters and events) linked from chapters, events, map popups and search. Glossary taps: 20 terms explained in all six languages (`def` in `content/i18n/glossary.json`), marked on chapter and event pages, listed at `#/glossary`. Install as an app and read offline: `sw.js` saves the app and every page once it is read, PNG icons in the manifest, "Install as an app" and "Keep every chapter offline" in the layout menu, a note when the device is offline. Map: Portuguese India (Goa, Daman, Diu, and Dadra and Nagar Haveli until 1953), Free Dadra and Nagar Haveli (1954–1961) and French India (until 1954) on the 1947–2026 map; a "Today's states" outline (off by default, only from 1947, since maps before 1947 show no modern borders) from Natural Earth Admin 1, built with `tools/build_map_data.py --modern-only`. Not tested in a browser (no browser can be downloaded here). Work continues in this session.

**Status, 17 December 2026 (batch 2, English):** all 94 batch 2 events written in English on branch v0.2-session-3 (about 2,260–2,900 words each), marked written in `content/events/index.json`, search rebuilt. Every source is marked unverified. Some places named in the events are not in `data/places.json` yet (for example Pokhran, Kargil, Tawang, Jaffna, Kushinagar, Samarkand), so they are left off the map. Translations next.

**Status, 17 December 2026 (Session 13):** Session 13 done on branch v0.2-session-3: reading tools in `assets/js/reader.js`. Text size (A− / A+) and dark mode in the layout menu, saved on the device; Save, Share (copy link, WhatsApp, or the phone's own share sheet), Read aloud (only when the device has a voice for the language) and Print buttons on chapter and event pages; "Continue reading" and saved pages on the chapter list; "Share this view" for map years; a print stylesheet. Not tested in a browser. Still open from section 4: people pages, glossary taps, offline app, today's states outline, quizzes; batch 2 events (94) not written.

**Status, 17 December 2026 (Session 12):** Session 12 done on branch v0.2-session-3: "My state through time" (`#/state` and `#/state/<id>`, `assets/js/state.js`): 28 states and 8 union territories (`data/states.json`, names in six languages), each with the kingdoms and empires whose map shapes cover its places, century by century, the ruler list of its wider region (the map data misses some kingdoms, such as the Ahom kingdom), its events and a filter for one place. The point-in-polygon work is done ahead of time by `tools/build_states.py` (plain Python) instead of in the browser, so phones load one 100 KB file instead of 4 MB of shapes. Linked from the chapter list and search. Not tested in a browser. Next: batch 2 events (94 pages), then the rest of section 4.

**Status, 17 December 2026 (Session 11):** Session 11 done on branch v0.2-session-3: region pages (`#/region/<id>`, `assets/js/region.js`) with the region's part of every chapter in order, its written events (the event index now copies each event's regions), "Who ruled here" from `dynasties.json`, chapter sources beside each section and Report buttons. Region names link to these pages from chapter pages, event pages and the map panel, and the chapter list has a "Read by region" block. Interface words in all six languages. Not tested in a browser. Next: "My state through time".

**Status, 17 December 2026 (Session 10):** Session 10 done on branch v0.2-session-3: search (header button, or the / key) over chapters, events, people, places, dynasties and regions in all six languages, from `content/search/<lang>.json` built by `tools/build_search.py` (English titles match in every language; `check_content.py` reports a stale list). Select text to report: selecting words on a chapter or event page, or in the map panel, shows a "Report this" button that opens the form with the words filled in. Not tested in a browser. Next: region pages and "My state through time".

**Status, 17 December 2026 (Session 9):** Session 9 done on branch v0.2-session-3: all 16 batch 1 events translated into Hindi, Kannada, Tamil, Telugu and Malayalam (80 files in `content/i18n/<lang>/events/`). `content/events/index.json` now lists the translated languages and the translated titles (used in the next/previous links, related events and map markers). Event pages show the "Draft translation" chip and translated source labels. A few terms differ between the glossary and the earlier chapter translations (Kannada ಕದನ/ಯುದ್ಧ, ಸುಲ್ತಾನಶಾಹಿ/ಸುಲ್ತಾನರ ರಾಜ್ಯ; Tamil கம்பெனி/நிறுவனம்) and need a native speaker to settle. Not tested in a browser. Next: section 4 features (search, state pages, region pages), then batch 2 events.

**Status, 17 December 2026 (Session 8):** Session 8 done on branch v0.2-session-3: full Telugu and Malayalam translations of all 13 chapters, names, connection sentences, interface words and glossary. All five languages now show every chapter text in their own language (no "English" chips on chapter pages), with a "Draft translation" chip until a native speaker checks them. The About page explains this in all six languages. Still open in section 3: sources in the reader's language (needs `tools/wiki_sitelinks.py` run on a machine with internet access). Not tested in a browser. Next: Session 9 (translate batch 1 events).

**Status, 17 December 2026 (Session 7):** Session 7 done on branch v0.2-session-3: full Tamil translation of all 13 chapters (`content/i18n/ta/chapters/`), Tamil names of places, map polities and dynasties, connection sentences, regions, the missing interface words and the glossary. Draft translation, not checked by a native speaker. Not tested in a browser. Next: Session 8 (Telugu and Malayalam).

**Status, 17 December 2026 (Session 6):** Session 6 done on branch v0.2-session-3: full Kannada translation of all 13 chapters (`content/i18n/kn/chapters/`), Kannada names of places, map polities and dynasties, connection sentences, regions, the missing interface words and the glossary. Draft translation, not checked by a native speaker. Not tested in a browser. Next: Session 7 (Tamil).

**Status, 17 December 2026 (Session 5):** Session 5 done on branch v0.2-session-3: full Hindi translation of all 13 chapters (`content/i18n/hi/chapters/`), Hindi names of places, map polities and dynasties, connection sentences, regions and the missing interface words, and the shared glossary (`content/i18n/glossary.json`). The app now loads full chapter translations (listed under `translated` in `content/chapters/index.json`) and shows translated place and dynasty names; `tools/check_content.py` checks that translated arrays line up with the English ones. Draft translation, not checked by a native speaker. Not tested in a browser. Next: Session 6 (Kannada).

**Status, 17 December 2026 (Session 4):** Session 4 done on branch v0.2-session-3: batch 1 events 11–16 written in English (`battle-of-saraighat`, `battle-of-colachel`, `battle-of-plassey`, `revolt-of-1857`, `salt-march`, `independence-and-partition`). All 16 batch 1 events now exist in English; sources marked unverified. Not tested in a browser. Next: Sessions 5–8 (full chapter translations).

**Status, 17 December 2026 (Session 3):** Session 3 done on branch v0.2-session-3: batch 1 events 5–10 written in English (`pulakeshin-stops-harsha`, `kailasa-temple-ellora`, `chola-raid-on-srivijaya`, `battles-of-tarain`, `founding-of-vijayanagara`, `battle-of-talikota`). Sources marked unverified (the sites could not be opened here). Not tested in a browser. Next: Session 4 (events 11–16).

**Status, 17 December 2026 (Session 2):** Session 2 done on branch mvp-v0.1: route `#/event/<id>`, event page (`assets/js/event.js`), "Read the full story" links in chapters, "Read" links in the map panel, `[[event:…]]` markup, `content/events/index.json` (110 pages, each turning point has an `event` id), event markers on the map (± 25 years), event checks in `tools/check_content.py`, and batch 1 events 1–4 in English (`indus-cities`, `kalinga-war`, `kharavela-hathigumpha`, `samudragupta-campaigns`). Unwritten events open a short "not written yet" page. Their sources are marked unverified (the sites could not be opened here). Not yet tested in a browser. The new interface words are in English only. Next: Session 3 (batch 1 events 5–10 in English).

**Status, 17 December 2026:** Session 1 done on branch mvp-v0.1 (section 1 and the first item of section 3). Connection sentences and map names are in English only so far; their sources are marked unverified. Not yet tested in a browser. Next: Session 2 (event pages).

Plan written on 17 December 2026 after reviewing version 0.1 ([pull request #1](https://github.com/shyamun/Indian_History/pull/1)).
**Status: plan only. None of these changes has been made yet.** Work through it session by session (section 7), tick the boxes, and commit at the end of each session.

## What was asked

1. **Translations in place.** No "Translate" links to Google Translate. Every text appears in the chosen language on the page itself.
2. **India-centric, every time.** Name an empire or kingdom only if it was Indian (based in the subcontinent) or is directly connected to Indian history. This applies to the map, the panel, the timeline and the chapter text.
3. **Event pages.** Chapters stay short synopses ("this king came, then he defeated that one…"). Every event in a chapter is a clickable link to its own sub-chapter page with the complete story, as long as it needs to be.
4. **More useful features** that are feasible without a server.
5. **Keep the map** (it works well) and make it India-centric too.

Everything from version 0.1 stays: the "Draft, not verified" banner, sources beside every chapter (and now every event), Report a problem on every section, desktop and phone layouts with the switch, no length limits, the evidence / tradition / debated labels, and modern borders as seen from India.

---

## 1. India-centric everywhere (do first: small, high impact)

### 1.1 The rule

Every polity gets one of three tiers, decided once at build time and used everywhere:

| Tier | Who | How it is shown |
|---|---|---|
| **A: Indian** | Polities based in the subcontinent: today's India, Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka, the Maldives, and the Kabul valley and Gandhara when ruled from or with India. Indian kings are always named. | Full colour and a name on the map; in the panel, the timeline and the text. |
| **B: Connected** | Outside powers that ruled part of the subcontinent (Achaemenid Persians in the Indus lands, Indo-Greeks, Shakas, Parthians, Kushans, Hunas, the Arab conquest of Sindh, Ghaznavids, Ghurids, Mongol raids, Timur, Safavids at Kandahar, Nadir Shah, Durranis, Portuguese, Dutch, French and British possessions), or that have a direct, named link in our chapters (Seleucids and Chandragupta's treaty; the Tibetan empire's wars in Nepal and Kashmir; Tang China and Wang Xuance's mission of 648; Srivijaya and Rajendra Chola's raid). | Lighter grey-blue fill, dashed outline, italic name, and a one-line **"Connection to India"** in its popup. |
| **C: Others** | Everyone else (for example Qin, Chu, Âu Lạc, Kara-Khanids, Song, Ming, Ayutthaya). | Not named and not coloured: drawn as plain land; left out of the panel and the timeline. |

### 1.2 Map data (`tools/build_map_data.py`)

- [x] Build a **subcontinent mask** from Natural Earth's India point-of-view countries (IND, PAK, BGD, NPL, BTN, LKA, MDV) plus Afghanistan east of 68°E (Kabul valley and Gandhara).
- [x] For each Cliopatria shape: tier A if at least half of its area lies inside the mask; tier B if it covers at least 1 square degree (or 10 % of its area) inside the mask, or if it is listed in the new `data/connections.json`; otherwise tier C.
- [x] Drop tier C shapes from the output files (this also makes the century files smaller). Write the tier into each feature (`k: "a"` or `"b"`).
- [x] New file `data/connections.json`: `{ "name": "Seleucid Empire", "wikidata": "Q93180", "tier": "b", "from": -312, "to": -63, "link": { "en": "Seleucus I fought Chandragupta Maurya; their treaty of c. 303 BCE gave the Mauryas lands west of the Indus, and Megasthenes came to Pataliputra as envoy.", "hi": "…", "kn": "…", "ta": "…", "te": "…", "ml": "…" } }`. Every tier B entry needs a link sentence in all six languages and a source.
- [x] Modern map (1947 onwards): colour and name India and its neighbours (Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka, Maldives, China, Myanmar, Afghanistan); draw every other country as plain land without a name. Keep the India point-of-view borders and the note.
- [x] New file `data/polity_names.json`: names of every tier A and tier B polity in all six languages, keyed by Cliopatria name (with the Wikidata id). The build script prints the list of names still missing.
- [x] Map labels (`assets/js/map.js`) use `polity_names.json` in the chosen language. Tier B labels in italic; tier B popups show the connection sentence and source.
- [x] Map view: keep the current bounds, centre on India; at the first zoom level show only tier A names unless a tier B power covers part of India in that year.

### 1.3 Panel, timeline and chapters

- [x] Rename the panel's "Neighbouring regions" to **"Connected powers"**: list only tier B powers active in that year, each with its one-line connection.
- [x] `data/dynasties.json`: add a `link` (connection sentence, six languages) to every entry in the neighbouring regions (Iran, Central Asia, Tibet and China, Southeast Asia); delete entries without a real link (for example Qin, Song, Ming, Ayutthaya).
- [x] Timeline: the neighbour lanes show only connected powers; the checkbox becomes "Show connected powers".
- [x] Chapter section "Meanwhile in the world" becomes **"Connections"**: only links between India and the outside world (trade, missions, invasions, ideas going out and coming in).
- [x] Re-read all 13 chapters: name a foreign ruler or state only where it acts in or on India, and say how.

---

## 2. Event pages (sub-chapters)

### 2.1 What the reader sees

- [x] **Chapter page:** the synopsis stays short. Every turning point becomes a link ("Read the full story →"). Events mentioned inside chapter text become links too, using the markup `[[event:kalinga-war|the Kalinga war]]` in the JSON, rendered as a link.
- [x] **Map panel:** each turning point keeps "click to move the slider" and gets a small "Read" link to its event page.
- [x] **New route `#/event/<id>`** with:
  - breadcrumb (Chapter N › event), title, date, place and region chips;
  - **"See it on the map"** (sets the year, flies to the place, highlights it);
  - the sections in 2.2, each with its own Report button;
  - a sources box beside the text on desktop and under the title on phones, as on chapter pages;
  - people and places involved, related events, previous and next event in the chapter;
  - the draft banner and "Draft, not verified" chip.
- [x] Map: the place of each event in the chosen year (± 25 years) shows a marker that opens the event page.

### 2.2 Content: `content/events/<id>.json`

```json
{
  "id": "kalinga-war",
  "chapter": "ch01",
  "y": -261, "when": "c. 261 BCE",
  "title": "The Kalinga war",
  "places": ["dhauli"], "regions": ["east"],
  "focus": { "year": -261, "place": "dhauli", "zoom": 5.5 },
  "summary": "…",
  "background": ["…"],
  "story": [ { "heading": "…", "when": "…", "text": ["…"] } ],
  "people": [ { "name": "Ashoka", "role": "…", "text": "…" } ],
  "aftermath": ["…"],
  "acrossRegions": [ { "r": "south", "text": "…" } ],
  "howWeKnow": [ { "label": "evidence", "text": "…" } ],
  "debates": ["…"],
  "timeline": [ { "y": -261, "when": "…", "text": "…" } ],
  "goSee": [ { "name": "…", "place": "…", "text": "…" } ],
  "readNext": [ { "level": "start", "text": "…" } ],
  "related": ["ashoka-edicts"],
  "sources": [ { "title": "…", "url": "https://…" } ]
}
```

Length guide (English, before translation): summary 80–120 words; background 300–600; **story 800–1,500 words in dated steps**; people 40–80 words each; aftermath 300–600; plus labelled "how we know", debates, a dated timeline, places to visit and books. About 2,000–3,500 words per event. At least three sources per event, at least one of them not Wikipedia (a book, an inscription or excavation report, a museum or university page).

- [x] `content/events/index.json`: `{ "id", "chapter", "y", "title", "place", "batch" }` for every event, in order. Appendix A has the first list: 112 turning points, which make 110 pages.
- [x] Two turning points that are one story share one page: the 1191 and 1192 battles of Tarain (`battles-of-tarain`); "Independence and Partition" in chapters 11 and 12 (`independence-and-partition`).
- [x] Translations of events: `content/i18n/<lang>/events/<id>.json`, same shape (see section 3).
- [x] Batch 1 (16 events, chosen for regional balance) is marked in Appendix A. Write batch 1 in English first, then translate each into the five languages before starting batch 2.
  - All 16 written in English: events 1–4 (Session 2), 5–10 (Session 3), 11–16 (Session 4). Translations next.

---

## 3. Full translations in place

- [x] **Remove the Google Translate links:** delete `translateLink()` and the link part of `textWithLink()` in `assets/js/i18n.js`, the `.tr-note` paragraph and the "open the main text" link in `assets/js/chapters.js`, and the `ui.translate.*` keys. If a text has no translation yet, show the English text with a small grey **"English"** chip (no external link), and count it in the content check.
- [x] **Store full translations** of every chapter: `content/i18n/<lang>/chapters/chNN.json` with exactly the same structure as the English file. Arrays keep the same length and order; ids, years and place ids are not translated, only text. The loader (`assets/js/data.js`) merges the translation over the English chapter.
- [x] Translate every text field: `bigPicture`, `regions`, `turningPoints`, `people`, `howWeKnow`, `debates`, `world`/connections, `recent`, `goSee` (names and text), `readNext` descriptions. Book titles stay in their original language with a translated description; source titles get a translated label (for example "ಮೌರ್ಯ ಸಾಮ್ರಾಜ್ಯ (ವಿಕಿಪೀಡಿಯ)").
- [x] Translate the data names: places (`data/places.json` gets `names: { hi, kn, ta, te, ml }` and translated `today`), dynasties (`names` per language), regions' `today` text, and the polity names of section 1.2.
- [ ] **Sources in the reader's language:** where a Wikipedia source has an article in the chosen language (found through Wikidata sitelinks, for example `kn.wikipedia.org`), link to it as well, marked with the language. Build this list with a script run on a machine with internet access (`tools/wiki_sitelinks.py`).
- [x] Keep terms consistent with a shared glossary `content/i18n/glossary.json` (term → six languages). Examples already used: Doctrine of Lapse = hi "व्यपगत का सिद्धांत", kn "ದತ್ತು ಮಕ್ಕಳಿಗೆ ಹಕ್ಕಿಲ್ಲ ನೀತಿ", ta "வாரிசு இழப்புக் கொள்கை", te "రాజ్య సంక్రమణ సిద్ధాంతం", ml "ദത്തവകാശ നിരോധന നയം". Era formats: ई.पू./ई., ಕ್ರಿ.ಪೂ./ಕ್ರಿ.ಶ., கி.மு./கி.பி., క్రీ.పూ./క్రీ.శ., ക്രി.മു./ക്രി.വ.
- [x] Style: plain, everyday language in each script, the words used in state school textbooks; no word-for-word English.
- [x] Keep the "Draft translation" chip on non-English pages until a native speaker has checked a chapter; Report → "A translation" already exists for corrections.
- [x] `tools/check_content.py`: fail if any `translate.google` link remains; warn for every English text field without a translation, per language and per file; check that translated arrays line up with the English ones.

---

## 4. More useful features (feasible, no server needed)

In order of value. Each is static HTML, CSS and JavaScript plus JSON files.

1. [x] **Search** (header box): chapters, events, people, places and polities, in all six languages, from a small prebuilt index (`content/search/<lang>.json`, built by a script).
2. [x] **"My state through time"** (`#/state/<id>`): pick a modern Indian state (or a city) and see who ruled that area century by century, from the map shapes (point-in-polygon in the browser) and `dynasties.json`, with links to the chapters and events. Strongly India-centric and personal.
3. [x] **Region pages** (`#/region/<id>`): one region's whole story in order, from its region stories in every chapter plus its events, so the south, the east and the northeast each read as one continuous history.
4. [x] **People pages** (`#/person/<id>`): rulers, saints, scholars and reformers with a short life, their events and places; linked from chapters, events and map popups.
5. [x] **Select text to report:** selecting a sentence in a chapter or event shows a small "Report this" button that opens the report form with the sentence filled in.
6. [x] **Read aloud** with the browser's own speech (Web Speech API) in the chosen language, shown only when the device has a voice for it.
7. [x] **Bookmarks and "continue reading"** (saved on the device), and **share** buttons (copy link, WhatsApp) for chapters, events and map years.
8. [x] **Text size (A− / A+) and dark mode**, saved on the device.
9. [x] **Glossary taps:** words such as janapada, dhamma, sultan, nayaka, zamindar and Doctrine of Lapse show a short definition in the chosen language.
10. [x] **Install as an app and read offline** (service worker caching the app, fonts and chapters already opened); "Add to home screen" on Android.
11. [x] **"Today's states" outline** on the map as a faint reference layer (Natural Earth India point-of-view states), off by default.
12. [x] **Print or save as PDF** for chapters and events (print stylesheet).
13. [ ] Later: quizzes and flashcards per chapter for students.

---

## 5. Other fixes found in review

- [ ] Check every source link with a script on a machine with internet access (`tools/check_links.py`, written 20 December 2026, still to be run online); replace the broken ones.
- [x] Make the names in `dynasties.json` match the map's names (via `polity_names.json`). Session 14: 162 entries list their map names under `map`; 81 map names now read the same as the list (`dyn` in `polity_names.json`), checked by `check_content.py`.
- [x] Add the missing post-1947 map changes: Pondicherry and the French settlements (1954), Dadra and Nagar Haveli (1954), Daman and Diu (with Goa, 1961).
- [ ] Switch on the FormSubmit inbox (one test report, then "Activate Form"); optionally add GitHub issue templates for reports.
- [ ] Recheck Indic rendering on a real Android phone and on Windows (fonts were added in 0.1).

---

## 6. Data and code changes at a glance

| File | Change |
|---|---|
| `tools/build_map_data.py` | Subcontinent mask, tiers A/B/C, drop C, modern neighbours only |
| `data/connections.json` | New: tier B powers with connection sentences (six languages) and sources |
| `data/polity_names.json` | New: names of tier A and B polities in six languages |
| `data/places.json`, `data/dynasties.json` | Names in six languages; `link` for connected powers |
| `content/events/*.json`, `content/events/index.json` | New: event pages |
| `content/i18n/<lang>/chapters/*.json`, `…/events/*.json` | New: full translations |
| `content/i18n/glossary.json` | New: shared terms |
| `assets/js/i18n.js` | Remove Google Translate links; merge translated chapters and events; "English" chip |
| `assets/js/chapters.js` | Event links, `[[event:…]]` markup, "Connections" section |
| `assets/js/event.js` | New: event page |
| `assets/js/map.js`, `panel.js`, `timeline.js` | Tiers, translated labels, connected powers, event markers |
| `assets/js/main.js` | Routes `#/event/`, later `#/region/`, `#/person/`, `#/state/`, search |
| `tools/check_content.py` | Translation and event checks |

---

## 7. Order of work

Each session ends with: `python3 tools/check_content.py`, a headless browser test at desktop (1440×900) and phone (390×844) size in all six languages, a commit to the working branch, and ticking the boxes above.

1. **Session 1: India-centric and no Google links.** Section 1 (tiers, connections, modern neighbours, panel, timeline, labels in English first) and the first item of section 3 (remove Google Translate links, "English" chip).
2. **Session 2: Event pages.** Route, page, links from chapters and the panel, `[[event:…]]` markup, event index, map markers, checks; then write batch 1 events 1–4 in English.
3. **Sessions 3–4:** Batch 1 events 5–16 in English.
4. **Sessions 5–8: Translations.** Full chapter translations (one language per session, all 13 chapters), names, glossary.
5. **Sessions 9+:** Translate batch 1 events; then batch 2 events (English, then translations), five or so per session; features from section 4 in order.

### Definition of done for version 0.2

- [x] No `translate.google` links anywhere; each language shows its own text on chapter and event pages (except book and source titles).
- [ ] Only Indian and connected powers are named on the map, in the panel, in the timeline and in the chapters.
- [x] Every turning point links to an event page; batch 1 is written and translated.
- [x] Search, region pages, "My state through time" and select-to-report work (not yet tested in a browser).
- [ ] Desktop and phone tests pass in all six languages.

---

## Appendix A: events (from the chapters' turning points)

Ids are suggestions and can be renamed before a page is written. **Batch 1** = the first 16 pages to write, chosen so that north, Deccan, south, east, northeast and west all get events early.

| Id | Ch. | When | Event | Place | Batch |
|---|---|---|---|---|---|
| `indus-cities` | 0 | c. 2600 BCE | The mature phase of the Indus cities begins. | Mohenjo-daro | **1** |
| `decline-of-indus-cities` | 0 | c. 1900 BCE | The large Indus cities decline. | Harappa | 2 |
| `rigveda` | 0 | c. 1500–1000 BCE | The Rigveda's hymns are composed (dates are debated). |  | 2 |
| `mahajanapadas` | 0 | c. 600 BCE | Sixteen mahajanapadas appear in early texts. | Rajagriha | 2 |
| `persian-rule-in-indus-lands` | 0 | c. 518 BCE | Darius I of Persia takes Gandhara and the Indus lands. | Taxila | 2 |
| `buddha-and-mahavira` | 0 | 5th century BCE | The Buddha and Mahavira teach in the Ganga plain. | Bodh Gaya | 2 |
| `alexander-and-porus` | 0 | 326 BCE | Alexander fights Porus on the Jhelum, then turns back. | Hydaspes (Jhelum) battle | 2 |
| `chandragupta-takes-magadha` | 1 | c. 322 BCE | Chandragupta Maurya takes power in Magadha. | Pataliputra | 2 |
| `treaty-with-seleucus` | 1 | c. 303 BCE | A treaty with Seleucus passes lands west of the Indus to the Mauryas; Greek writers say 500 war elephants went west. | Kandahar | 2 |
| `ashoka-becomes-king` | 1 | c. 268 BCE | Ashoka becomes king. | Pataliputra | 2 |
| `kalinga-war` | 1 | c. 261 BCE | The Kalinga war. | Dhauli | **1** |
| `third-buddhist-council` | 1 | c. 250 BCE | A Buddhist council at Pataliputra, according to Theravada tradition; missions go to Sri Lanka and beyond. | Pataliputra | 2 |
| `death-of-ashoka` | 1 | c. 232 BCE | Ashoka dies, and the empire begins to weaken. |  | 2 |
| `end-of-the-mauryas` | 1 | c. 185 BCE | The last Mauryan king, Brihadratha, is killed by his general Pushyamitra Shunga. | Pataliputra | 2 |
| `shunga-dynasty` | 2 | c. 185 BCE | Pushyamitra Shunga founds the Shunga dynasty. | Pataliputra | 2 |
| `menander-of-sagala` | 2 | c. 150 BCE | Menander rules the Indo-Greek kingdom from Sagala (Sialkot). | Sagala | 2 |
| `kharavela-hathigumpha` | 2 | c. 1st century BCE | Kharavela's Hathigumpha inscription in Kalinga. | Udayagiri and Khandagiri | **1** |
| `vikram-samvat` | 2 | 57 BCE | Start of the Vikram Samvat era, still used in many Indian calendars. |  | 2 |
| `shaka-era` | 2 | 78 CE | Start of the Shaka era, today the base of India's national calendar. |  | 2 |
| `kanishka` | 2 | c. 127 CE | Kanishka becomes Kushan emperor (the date is debated). | Purushapura | 2 |
| `rudradaman-girnar-inscription` | 2 | c. 150 CE | Rudradaman's Sanskrit inscription at Girnar. | Girnar rock | 2 |
| `end-of-the-satavahanas` | 2 | c. 225 CE | The Satavahana kingdom breaks up into smaller states. | Pratishthana | 2 |
| `rise-of-the-guptas` | 3 | c. 320 | Chandragupta I founds Gupta power. | Pataliputra | 2 |
| `samudragupta-campaigns` | 3 | c. 350–375 | Samudragupta's campaigns, recorded on the Allahabad pillar. | Prayag | **1** |
| `chandragupta-ii-and-the-satraps` | 3 | c. 400 | Chandragupta II defeats the Western Satraps. | Ujjain | 2 |
| `faxian-in-india` | 3 | c. 400–410 | The Chinese monk Faxian travels in India. | Pataliputra | 2 |
| `nalanda-founded` | 3 | 5th century | Nalanda monastery is founded under Kumaragupta I. | Nalanda | 2 |
| `skandagupta-and-the-hunas` | 3 | c. 455–460 | Skandagupta repels the Hunas. |  | 2 |
| `aryabhatiya` | 3 | 499 | Aryabhata completes the Aryabhatiya. |  | 2 |
| `toramana-and-mihirakula` | 3 | c. 500–530 | Huna rulers Toramana and Mihirakula hold parts of the north. |  | 2 |
| `harsha-comes-to-power` | 4 | 606 | Harsha comes to power. | Kannauj | 2 |
| `pulakeshin-stops-harsha` | 4 | c. 618–635 | Pulakeshin II stops Harsha's advance near the Narmada (the date is debated). |  | **1** |
| `aihole-inscription` | 4 | 634 | The Aihole inscription records Pulakeshin II's victories. | Aihole | 2 |
| `xuanzang-in-india` | 4 | c. 630–645 | Xuanzang travels in India and studies at Nalanda. | Nalanda | 2 |
| `pallavas-take-badami` | 4 | 642 | The Pallava king Narasimhavarman I takes Badami. | Badami (Vatapi) | 2 |
| `arab-conquest-of-sindh` | 4 | 711–712 | Muhammad bin Qasim conquers Sindh. | Debal | 2 |
| `chalukyas-take-kanchipuram` | 4 | c. 740 | The Chalukya king Vikramaditya II takes Kanchipuram. | Kanchipuram | 2 |
| `gopala-and-the-palas` | 5 | c. 750 | Gopala becomes the first Pala king. |  | 2 |
| `rise-of-the-rashtrakutas` | 5 | c. 753 | The Rashtrakuta Dantidurga overthrows the Chalukyas. |  | 2 |
| `kailasa-temple-ellora` | 5 | c. 760s–780s | The Kailasa temple at Ellora is carved. | Ellora | **1** |
| `borobudur` | 5 | c. 800 | Borobudur is built in Java. |  | 2 |
| `mihira-bhoja` | 5 | c. 836 | Mihira Bhoja becomes Pratihara king and rules much of the north. | Kannauj | 2 |
| `vijayalaya-takes-thanjavur` | 5 | c. 848 | Vijayalaya Chola takes Thanjavur. | Thanjavur | 2 |
| `battle-of-takkolam` | 5 | 949 | Battle of Takkolam: the Rashtrakutas defeat the Cholas. |  | 2 |
| `rajaraja-becomes-king` | 5 | 985 | Rajaraja I becomes Chola king. | Thanjavur | 2 |
| `mahmud-of-ghazni-raids` | 6 | c. 1000 | Mahmud of Ghazni begins his raids into India. | Ghazni | 2 |
| `brihadishvara-temple` | 6 | c. 1010 | The Brihadishvara temple at Thanjavur is completed. | Thanjavur | 2 |
| `chola-raid-on-srivijaya` | 6 | c. 1025 | Rajendra I's navy raids Srivijaya. | Gangaikonda Cholapuram | **1** |
| `sack-of-somnath` | 6 | 1025–26 | Mahmud of Ghazni sacks Somnath. | Somnath | 2 |
| `vijayabahu-ends-chola-rule-in-lanka` | 6 | 1070 | Vijayabahu I ends Chola rule in Sri Lanka. | Polonnaruwa | 2 |
| `battle-of-kasahrada` | 6 | 1178 | Gujarat's army defeats Muhammad of Ghor near Mount Abu. | Mount Abu | 2 |
| `battles-of-tarain` | 6 | 1191 | Prithviraj Chauhan defeats Muhammad of Ghor at Tarain. | Tarain | **1** |
| `battles-of-tarain` | 6 | 1192 | Muhammad of Ghor wins the second battle of Tarain. | Tarain | **1** |
| `delhi-sultanate-begins` | 7 | 1206 | Qutb-ud-din Aibak begins the Delhi Sultanate. | Delhi | 2 |
| `ahom-kingdom-founded` | 7 | 1228 | The Ahom kingdom is founded in Assam. |  | 2 |
| `razia-sultan` | 7 | 1236 | Razia becomes sultan of Delhi. | Delhi | 2 |
| `siege-of-chittor-1303` | 7 | 1303 | Alauddin Khalji takes Chittor. | Chittor | 2 |
| `malik-kafur-in-the-south` | 7 | 1310–11 | Malik Kafur's armies reach the far south. | Madurai | 2 |
| `founding-of-vijayanagara` | 7 | 1336 | Vijayanagara is founded. | Vijayanagara (Hampi) | **1** |
| `bahmani-sultanate-founded` | 7 | 1347 | The Bahmani Sultanate is founded. | Gulbarga | 2 |
| `timur-sacks-delhi` | 7 | 1398 | Timur sacks Delhi. | Delhi | 2 |
| `vasco-da-gama-at-calicut` | 7 | 1498 | Vasco da Gama reaches Calicut. | Calicut | 2 |
| `first-battle-of-panipat` | 8 | 1526 | Babur defeats Ibrahim Lodi at Panipat. | Panipat | 2 |
| `sher-shah-suri` | 8 | 1540 | Sher Shah Suri drives Humayun out of India. |  | 2 |
| `second-battle-of-panipat` | 8 | 1556 | Akbar's forces win the second battle of Panipat. | Panipat | 2 |
| `battle-of-talikota` | 8 | 1565 | Battle of Talikota; Vijayanagara's capital is sacked. | Talikota | **1** |
| `battle-of-haldighati` | 8 | 1576 | Battle of Haldighati. | Haldighati | 2 |
| `east-india-company-chartered` | 8 | 1600 | The English East India Company is chartered in London. |  | 2 |
| `taj-mahal` | 8 | 1632–1653 | The Taj Mahal is built. | Agra | 2 |
| `battle-of-saraighat` | 8 | 1671 | The Ahoms win at Saraighat. | Pragjyotishpura | **1** |
| `coronation-of-shivaji` | 8 | 1674 | Shivaji is crowned at Raigad. | Raigad | 2 |
| `founding-of-the-khalsa` | 8 | 1699 | Guru Gobind Singh founds the Khalsa. | Anandpur Sahib | 2 |
| `death-of-aurangzeb` | 9 | 1707 | Aurangzeb dies, and Mughal power begins to fragment. |  | 2 |
| `nizams-of-hyderabad` | 9 | 1724 | Hyderabad becomes a separate state under the Nizam. | Hyderabad | 2 |
| `nadir-shah-sacks-delhi` | 9 | 1739 | Nadir Shah sacks Delhi. | Delhi | 2 |
| `battle-of-colachel` | 9 | 1741 | Travancore defeats the Dutch at Colachel. | Colachel | **1** |
| `battle-of-plassey` | 9 | 1757 | Battle of Plassey. | Plassey | **1** |
| `third-battle-of-panipat` | 9 | 1761 | Third battle of Panipat. | Panipat | 2 |
| `battle-of-buxar` | 9 | 1764 | Battle of Buxar. | Buxar | 2 |
| `gorkha-conquest-of-kathmandu` | 9 | 1768–69 | The Gorkha conquest of the Kathmandu valley. | Kathmandu | 2 |
| `fall-of-srirangapatna` | 9 | 1799 | Tipu Sultan dies at Srirangapatna; Ranjit Singh takes Lahore. | Srirangapatna | 2 |
| `end-of-the-maratha-wars` | 9 | 1818 | The last Anglo-Maratha war ends; the Company dominates India. | Pune | 2 |
| `treaty-of-yandabo` | 10 | 1826 | Treaty of Yandabo: the Company takes Assam. | Pragjyotishpura | 2 |
| `ban-on-sati` | 10 | 1829 | Sati is banned in the Bengal Presidency. | Calcutta | 2 |
| `conquest-of-sindh` | 10 | 1843 | Sindh is conquered. | Hyderabad (Sindh) | 2 |
| `treaty-of-amritsar` | 10 | 1846 | The Treaty of Amritsar creates the princely state of Jammu and Kashmir. | Amritsar | 2 |
| `phules-girls-school` | 10 | 1848 | The Phules open a school for girls in Pune. | Pune | 2 |
| `annexation-of-punjab` | 10 | 1849 | Punjab is annexed. | Lahore | 2 |
| `first-passenger-train` | 10 | 1853 | The first passenger train runs from Bombay to Thane. | Bombay | 2 |
| `annexation-of-awadh` | 10 | 1856 | Awadh is annexed. | Lucknow | 2 |
| `revolt-of-1857` | 10 | 1857 | The revolt begins at Meerut. | Meerut | **1** |
| `crown-rule-begins` | 11 | 1858 | The Crown takes over from the Company. |  | 2 |
| `indian-national-congress-founded` | 11 | 1885 | The Indian National Congress is founded in Bombay. | Bombay | 2 |
| `partition-of-bengal-and-swadeshi` | 11 | 1905 | The partition of Bengal sparks the swadeshi movement. | Calcutta | 2 |
| `muslim-league-founded` | 11 | 1906 | The All-India Muslim League is founded in Dhaka. | Dhaka | 2 |
| `jallianwala-bagh` | 11 | 1919 | The Jallianwala Bagh massacre. | Amritsar | 2 |
| `salt-march` | 11 | 1930 | The Salt March to Dandi. | Dandi | **1** |
| `quit-india` | 11 | 1942 | The Quit India movement begins. | Bombay | 2 |
| `bengal-famine` | 11 | 1943 | The Bengal famine. | Calcutta | 2 |
| `independence-and-partition` | 11 | August 1947 | Independence and Partition. | Delhi | **1** |
| `independence-and-partition` | 12 | 1947 | Independence and Partition; the first war over Kashmir begins. | Delhi | **1** |
| `gandhi-assassination-and-hyderabad` | 12 | 1948 | Gandhi is assassinated; Hyderabad is integrated; Ceylon and Burma become independent. | Hyderabad | 2 |
| `constitution-of-india` | 12 | 1950 | India's Constitution comes into force. | Delhi | 2 |
| `states-reorganisation` | 12 | 1956 | India's states are reorganised by language. |  | 2 |
| `india-china-war` | 12 | 1962 | War between India and China. |  | 2 |
| `bangladesh-liberation-war` | 12 | 1971 | Bangladesh becomes independent. | Dhaka | 2 |
| `the-emergency` | 12 | 1975–77 | The Emergency in India. |  | 2 |
| `sri-lankan-civil-war` | 12 | 1983 | Civil war begins in Sri Lanka. | Colombo | 2 |
| `economic-reforms-1991` | 12 | 1991 | India's economic reforms begin. |  | 2 |
| `nuclear-tests-1998` | 12 | 1998 | India and Pakistan test nuclear weapons. |  | 2 |
| `kargil-war` | 12 | 1999 | The Kargil war. |  | 2 |
| `nepal-becomes-a-republic` | 12 | 2008 | Nepal becomes a republic. | Kathmandu | 2 |

Rows that share an id are one page (the two battles of Tarain; Independence and Partition).
- 21 December 2026, **real pictures**. 633 of 1,016 people (148 of the 159 life stories) now have a real picture in place of the drawn symbol: a painting, statue, coin, stamp or photograph. 40 of the 76 dynasties and groups have a coin, seal, flag or emblem of the house. Each picture is the lead image of the person's English Wikipedia article (for dynasties, chosen from the article's pictures), and only freely licensed files were used: public domain, CC0, CC BY, CC BY-SA, GODL-India. The credit, licence and Commons page are in `data/portraits.json` and shown under the picture on the person or dynasty page. Each match was checked by hand: by Wikidata years against the person's year in the app, by the article's description, and by a contact sheet of every picture. Removed were wrong namesakes (the Hoysala Vishnuvardhana for the Chalukya one, the Ramayana's Dasharatha for the Mauryan king, peerage titles for the viceroys), maps, buildings, inscriptions, crowds and far-off statues. Pictures are 272-pixel WebP files in `assets/img/people/` and `assets/img/dynasties/` (14 MB in all). New code: `dynastyPictureOf` in `portrait.js`, used by `emblem.js` and the dynasty page caption. Service worker version `v0.4-2`. Scripts and hand-made lists are in `tools/portraits/`. What is still missing is in PENDING_WORK.md, section 4.
- 21 December 2026, ten more life stories, in all six languages: P. V. Narasimha Rao, Sanjay Gandhi, Nawaz Sharif, Bhaskaravarman, Malik Kafur, Banabhatta, Rudradaman I, Bimbisara, Bindusara and Begum Hazrat Mahal (169 life stories). One spelling per language for Farooq Abdullah in Telugu (ఫరూక్ అబ్దుల్లా) and Alauddin Khalji in Kannada (ಅಲಾವುದ್ದೀನ್ ಖಿಲ್ಜಿ). Ten news and government sources for the 2026 events were opened and found to support the text (see PENDING_WORK.md, section 4.5); Wikipedia and Wikimedia Commons stayed out of reach of that session's network. `check_content.py`: 0 errors, 220 warnings. Not opened in a browser.
- 21 December 2026, **sources as a drawer**. On the desktop layout the sources box of chapter, event, person, dynasty, freedom and region pages no longer takes a column beside the text. It now sits off the right edge of the screen with a "Sources (n)" tab. Clicking the tab slides the box in, clicking again slides it back, and Escape closes it. Whether it is open is remembered between pages. The text now has the full width. The phone layout (sources under the text and in a fold-out list) and print are unchanged. New file `assets/js/sources-drawer.js`; service worker version `v0.4-3`.
- 22–23 December 2026, **130 more life stories, from the last chapter backwards** (299 in all). Chapter 13: 47 people (K. Chandrashekar Rao to Balendra Shah), chapter 12: 50 people (Rajendra Prasad to Baburam Bhattarai), chapter 11: 33 people (Lord Canning to Amartya Sen). Chapters 13 and 12 are in all six languages; chapter 11 in English, Hindi and Kannada, with the other three being written by a second session. Facts after mid-2024 were checked by web search and news pages; pages that were opened and support the text lost their `unverified` mark, the rest keep it. Small fixes found on the way: Harish Rawat's 1980 opponent was of the Janata Party, not the BJP; one sentence on Gyanendra's first reign made clearer. Points found but not changed are listed in PENDING_WORK.md, section 4.3. `check_content.py`: 0 errors. Not opened in a browser.
- 23 December 2026, **chapter 10 life stories**: 33 people of Company rule up to 1857, from Maha Bandula and Lord William Bentinck to Wajid Ali Shah, Kunwar Singh and Mangal Pandey, in all six languages (332 life stories). Chapter 11's Hindi and Kannada were brought in line with the second session's seven corrections. `check_content.py`: 0 errors. Not opened in a browser.
- 23–24 December 2026, **chapter 9 life stories**: 40 people of the long 18th century (1707–1817), from Azam Shah, Bahadur Shah I and the first Nizam to Nadir Shah, Ahmad Shah Durrani, Mir Jafar, Sadashivrao Bhau, Prithvi Narayan Shah, Purnaiah, Bapu Gokhale and Mountstuart Elphinstone, in all six languages (372 life stories). Points found in the chapter 9 event pages, and spellings that now differ between files, are listed in PENDING_WORK.md, section 4.3. `check_content.py`: 0 errors. Not opened in a browser.
- 24 December 2026, **chapter 7 life stories**: 28 people of the 1200s to 1500s, from Minhaj-us-Siraj, Bakhtiyar Khalji and Sukaphaa to Harihara and Bukka, Vidyaranya, Timur, Mahmud Gawan, Suhungmung, Vasco da Gama and Malik Muhammad Jayasi, in all six languages (400 life stories). Points found in chapter 7 and its event pages are listed in PENDING_WORK.md, section 4.3. `check_content.py`: 0 errors. Not opened in a browser.
- 24 December 2026, **chapter 5 life stories**: 26 people of 750–1050, from Gopala, Dantidurga and Govinda III to Parantaka I, Atisha and Taranatha, in all six languages.
- 24 December 2026, **life stories for chapters 8, 6, 4, 3, 2, 1 and 0**: 178 people, from Sudas, Panini and Alexander to the Guptas, Harsha's age, the Cholas' rivals and the Mughal court, in **English and Kannada only**, as the owner asked (604 life stories). Hindi, Tamil, Telugu and Malayalam wait for the owner's word; PENDING_WORK.md lists what each chapter lacks, and the points found in other pages. `check_content.py`: 0 errors. Not opened in a browser.
- 24–25 December 2026, **life stories for the 402 people named only on Dynasties & groups pages** (rulers, saints, viceroys, travellers and others with no event page of their own), in **English and Kannada only**: every person in the app now has a complete life story in both languages (1,006 of 1,015). Nine are left out on purpose: Pushyagupta and Tushaspha (one line of an inscription), Tatyasaheb Bhide and Usman Sheikh (too little known), and five present-day private people. Every Kannada file was checked against its English (same sections, same links). Stories of thinly recorded kings are short on purpose and say how we know; most sources stay marked `unverified`, because Wikipedia could not be opened from the writing sessions. Fixed on the way: five Manipur and Tripura stories had empty source entries; a garbled sentence in `namdev`; `shiladitya-vii` said "two centuries" after Dhruvasena II (about 125 years). Points found in other pages are listed in PENDING_WORK.md, not changed. Hindi, Tamil, Telugu and Malayalam still lack 580 stories and wait for the owner's word. `check_content.py`: 0 errors. Not opened in a browser.
