# Pending work: read this first

Hand-off for the next person or Claude session continuing Itihāsa.
Last updated: 20 December 2026. Working branch: `v0.4-people-and-dynasties` (made from `main`, no pull request yet).
Finished work is not listed as a to-do here; its history is in [Changes.md](Changes.md). When something below is done, delete it from section 4 and say so in Changes.md. Write new pending work into section 4.

## 1. What the owner wants (19 December 2026)

1. **A "People" tab** in the main menu: everyone who appears anywhere in the app, each with a picture and a link to their **complete story**. In the chapters, a person's name links to that story.
2. **A "Dynasties & groups" tab** in the main menu: the important dynasties and groups, each with one combined story, told only from the side of the dynasty or group. Anything personal about one king or leader belongs in that person's own story.
3. **Stories until 2026**, as far as possible.
4. This file lists what is pending: delete finished things, write in the new ones.

Still true from before: India-centric everywhere; "Draft, not verified" banner; sources beside every page; Report a problem on every section; desktop and phone layouts with the switch; text shown in place in six languages (no Google Translate links); no length limits.

## 2. Where things stand

| Branch | What it holds | State |
|---|---|---|
| `main` | Everything up to the freedom struggle collection (pull request #7); live on GitHub Pages | merged |
| `v0.4-people-and-dynasties` | People tab, Dynasties & groups tab, chapter 13 and 31 new events (1967–2026) | **open: the working branch, no pull request yet** |

Older branches (`mvp-v0.1`, `v0.2-*`, `v0.3-freedom-struggle`) are all merged and can be deleted. No pull requests are open.

Done on `v0.4-people-and-dynasties`:

- **People tab** (`#/people`, `#/person/<id>`): 947 people, each with a page and a drawn portrait. 111 have complete life stories (`content/people/stories/`; 96 before 19 December), the 201 freedom fighters have short lives from the freedom collection, and the rest gather what the chapters, events and dynasty pages say about them. Names in chapters, events, freedom pages and dynasty pages link to these pages in all six languages.
- **Dynasties & groups tab** (`#/dynasties`, `#/dynasty/<id>`): 66 pages (42 dynasties, 24 groups), linked from the map, the panel, the timeline, person pages and search.
- **Chapter 13 "Our own time" (2009–2026)**, 5 story pages; chapter 12 now ends in 2008. **31 new event pages** from Naxalbari (1967) to December 2026, each 2,000–2,700 words, in all six languages.
- `tools/check_content.py`: 0 errors, 209 warnings (mostly unverified sources and some short older chapter pages). `tools/check_links.py` (new) lists and checks every source.
- Opened in headless Chrome with no errors: every page in English on desktop; all chapters, events and dynasties plus every third person in the other five languages on desktop and in English on a phone. Only `#/event/founding-of-the-khalsa` in Malayalam still said "Loading" when the script looked; open it once by hand.

## 3. How the new pieces work

### People
- `content/people/index.json` is **built**, never edited: run `tools/build_people.py`. People come from the chapters' and events' `people` lists, the freedom fighters, the life stories and the dynasties' `rulers` lists. `SAME` in the script joins different spellings of one person; `SPLIT` separates two people with one name; `NOT_PEOPLE` lists groups.
- `content/people/extra.json`: small hand corrections per person id: `kind` (ruler, queen, warrior, saint, monk, poet, scholar, traveller, leader, fighter, reformer, official, merchant, artist, person: decides the drawn portrait and the filter), `f: 1` for a woman, `y` a year of activity, `also`/`alsoTr` other names to link, `nolink`, `nopage`.
- `content/people/links/<lang>.json` (built): the names that become links in texts.
- **Life story**: `content/people/stories/<id>.json` with `id, name, tagline, life, summary, story [{heading, when, text: [...]}], legacy, howWeKnow [{label, text}], related, sources`. Copy `ashoka.json` as the model. The format is described at the top of `tools/build_people.py`.
- **Pictures**: `data/portraits.json` (empty so far). Key = person id; `src` (file under `assets/img/people/`), `credit`, `license`, `url`. A person without an entry keeps the drawn symbol (`assets/js/portrait.js`); it is a symbol for the role, not a likeness.

### Dynasties & groups
- One file per page, `content/dynasties/<id>.json`; the format is at the top of `tools/build_dynasties.py`. Copy `mauryas.json` as the model. `rows` ties a page to the names in `data/dynasties.json`, which is how the map, the panel and the timeline find it. `emblem` is a sign from `assets/js/emblem.js`.
- `content/dynasties/index.json` is built by `tools/build_dynasties.py`.
- Told from the side of the house or group. Personal matters go in the person's life story.

### Links inside text
`[[person:id|label]]`, `[[event:id|label]]` (also `#step-N`, `#background`, `#aftermath`, `#people`, `#how`), `[[dynasty:id|label]]`, `[[fs:id|label]]` for the freedom collection. In translations keep the link and translate only the words after `|`.

### Translations
All new content is translated into hi, kn, ta, te and ml (machine drafts, not yet read by native speakers). Files: `content/i18n/<lang>/chapters/ch13.json` (`pages`), `content/i18n/<lang>/events/<id>.json`, `content/i18n/<lang>/people/<id>.json`, `content/i18n/<lang>/dynasties/<id>.json`. A missing name is filled when the text that names the person is translated (a chapter, an event, or the `rulers` list of a translated dynasty page), or with a `names` entry in the life story.

### Build order after changing content (run in `tools/`)
1. `build_freedom.py` (only if freedom pages changed)
2. `build_people.py`
3. `build_dynasties.py`
4. `build_people.py` again (it reads dynasty membership)
5. `build_event_teasers.py`
6. `build_search.py`
7. `check_content.py`: 0 errors before every commit

The last session made its JSON with small scripts that are not in the repo. Edit the JSON files directly.

## 4. Work still to do, in order

### 1. Tests still open

Tested on 19 December 2026 (branch opened through raw.githack.com in a cloud browser, since no browser could be installed here; data and code checked with scripts):
- Search: people, dynasty pages, chapter 13, the new events and freedom entries are in all six search lists; "Hoysala" in Malayalam finds the people and the dynasty page. Fixed: a dynasty page came up twice (once from the ruler list); now once, with the ruler-list names as other names.
- Dark mode and phone layout on a person page and a dynasty page (Kannada), the About page and an event page (Malayalam): fine. Fixed: "Dark mode" showed two check marks.
- `#/event/founding-of-the-khalsa` in Malayalam opens fully.
- Old freedom-fighter links (`#/freedom/<id>`) send the reader to the person page (code checked; all 201 fighters have a page).
- Map popups, the timeline and the panel link to dynasty pages through `rows`/`map` (code checked); 125 of 190 names in `data/dynasties.json` have a page.
- Offline: `sw.js` lists the new files. Fixed: "Keep every chapter offline" did not save the freedom struggle collection.
- Fixed: person cards whose only description came from a dynasty list ("Founder", "That minister") now name the house ("Vakatakas · Founder"). About page: version 0.4.0, and the language note no longer says event pages are English only.

Still to test by hand: phone layout in Hindi, Tamil and Telugu; clicking map popups, timeline rows and panel names through to dynasty pages; turning the network off after "Keep every chapter offline".

Found while testing, still open:
- [ ] Malayalam names for the Hoysalas differ (ഹൊയ്സാലർ on the page, ഹൊയ്സളന്മാർ in the ruler list); other names may differ too. For the native review.
- [ ] Some role lines repeat the years ("king of Magadha, 6th–5th century BCE" under "6th–5th century BCE").
- [ ] Indian powers in the ruler list with no dynasty page yet: Kalachuris of Tripuri, Jaffna kingdom, Namgyal kings of Ladakh, Soomras of Sindh, Sikkim, Kalabhras, Maitrakas of Valabhi, Gonds of Garha, Somavamshis of Odisha, Maldives sultanate.

### 2. More complete life stories (111 of 947)
Written on 19 December 2026: Humayun, Jahangir, Iltutmish, Balban, Muhammad bin Tughlaq, Sambhaji, Tarabai, Didda, Rudrama Devi, Malik Ambar, Guru Arjan, Ibn Battuta, Srinivasa Ramanujan, C. V. Raman, Sree Narayana Guru.
Next ones, chosen because chapters and events name them often: Qutb-ud-din Aibak, Firuz Shah Tughlaq, Sher Shah Suri's rival Hemu, Bairam Khan, Nur Jahan, Shahu, Guru Tegh Bahadur, Banda Singh Bahadur, Ayyankali, Jagadish Chandra Bose, Meghnad Saha. Each story says how we know, keeps to what sources support, and gives sources (marked `unverified` until opened).

### 3. Pictures of people
Fill `data/portraits.json` with real pictures (coins, statues, paintings, photographs) whose licence allows it, with credit, licence and source page, starting with the 111 life stories. Never use a picture without a clear licence.
Not possible in the sessions so far: their network refuses commons.wikimedia.org, upload.wikimedia.org, en.wikipedia.org and api.wikimedia.org. It needs a machine that can reach Wikimedia Commons, or pictures the owner supplies.

### 4. Check sources
1,661 of the 1,822 sources (1,381 different addresses: 813 Wikipedia, 319 Open Library searches, 98 Britannica, 50 UNESCO and about 100 others) are marked `unverified`: nobody has opened them.
- `tools/check_links.py` (written 20 December 2026) does the mechanical part: `--list` prints every source, the plain run finds malformed or doubled addresses (none left), and `--online` opens every address and reports its status. It could not be run online here, because this environment's network refuses these sites. Run it on a machine with ordinary internet access and replace what does not answer 200.
- Then read each page and remove `unverified` only when the page supports the text. Add a book where a page cites only Wikipedia.
- Check first the newest pages: what they say about 2026 (the state elections, women's seats and delimitation, Nepal's election, Manipur's new government, chapter 13) rests on sources nobody has opened. When the event pages were lengthened on 20 December, only background that could be stood behind was added, and those 2026 statements were left as they were.

### 5. Older open points
- Native-speaker review of all translations (they are machine drafts).
- FormSubmit inbox activation (owner only; see README).
- Indic text rendering on a real phone and on Windows.
- Sources in the reader's language (Changes.md section 3).
- Places named in events but missing from `data/places.json`; check event text against it when editing.
- Write the `v0.4-people-and-dynasties` pull request when the owner asks.

## 5. How to work

- Run locally: `python3 -m http.server 8000`, open <http://localhost:8000>.
- Test in headless Chrome (Playwright) at 1440×900 and 390×844 in all six languages; launch Chrome with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` so the map draws.
- Commit and push after every small chunk (one story, one dynasty page, 5 to 10 translated items), so little is lost if a session stops. Pull before you start: more than one session may work on the branch.
- When the list of files in `sw.js` changes, change its `VERSION` too.
- **Never send a test report**: the form emails the owner.
- If `gh pr create` fails, use `gh api repos/shyamun/Indian_History/pulls -f title=… -f head=… -f base=main -f body=…`.

## 6. Writing and translation rules

- Plain, calm language. Say how we know: "inscriptions say…", "later chronicles claim…", "historians disagree…". Never invent a source.
- India-centric: name foreign rulers and states only where they act in or on India, and say how.
- Move across the regions; do not let the Ganga plain take over.
- Living politicians and disputed events are described neutrally, with each side's view and what courts or official inquiries found.
- Private people named in one event only get no page (`nopage` in `extra.json`). A 15-year-old girl in the COVID page is left unnamed. Do not name minors.
- Translations: the same pages, sections and paragraphs, in the same order as the English. Keep every link, translating only the words after `|`. Use the glossary terms and era words in `content/i18n/glossary.json` and `content/i18n/<lang>.json`. Natural, school-textbook language, not word for word. Keep years, numbers and names the same.
- `check_content.py` reports a page or paragraph count that does not match the English, and a link that points nowhere.
- Grep for `U+FFFD` (�) before committing a translation.
