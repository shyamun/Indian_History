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
- Opened in headless Chrome with no errors: every page in English on desktop; all chapters, events and dynasties plus every third person in the other five languages on desktop and in English on a phone.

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

Tested on 20 December 2026 in headless Chrome (see Changes.md): phone layout in all six languages, map popups, timeline rows and panel names through to dynasty pages, offline reading after "Keep every chapter offline". Still open:
- [ ] Indic text on a real phone and on Windows (headless Chrome on Linux shows all five scripts correctly with the app's Noto fonts).
- [ ] Translate the ten new dynasty pages of 20 December (Kalachuris of Tripuri, Jaffna kingdom, Namgyal kings of Ladakh, Soomras, Sikkim, Kalabhras, Maitrakas, Gonds of Garha, Somavamshis, Maldives sultanate): they show the "English" chip in the other languages.

### 2. History up to December 2026: gaps
Checked 20 December 2026. Chapter 13 runs to December 2026, and the 31 new event pages reach 2026. The gaps:
- [ ] **Group pages that stop early although the group goes on today:** Sikhs (ends at 1984: nothing on the Punjab militancy, its end in the 1990s, or later), Muslim League (ends at 1954: nothing on the Indian Union Muslim League in Kerala or the Muslim Leagues of Pakistan and Bangladesh), Sangha (ends at 1956: nothing on Buddhism in India after Ambedkar), mathematicians (ends at 1913: nothing on Indian mathematics after Ramanujan). Former royal houses (Rajputs, Mysore, Nizams, Travancore and others) could add the end of the privy purses in 1971.
- [ ] **Leaders of 2009 to 2026 with no person page at all**, though the texts name them: for example Mamata Banerjee (chapter 13 and four event pages) and Nitish Kumar (three event pages). Go through chapter 13 and the new event pages for names that are not yet linked.
- [ ] **Present-day people with a page but no life story:** of the people active since 1940, 164 have only a short page. Among the most named: Sonia Gandhi, Rahul Gandhi, Amit Shah, L. K. Advani, M. K. Stalin, Arvind Kejriwal, Droupadi Murmu, Muhammad Yunus. The 111 existing life stories all reach the person's death or 2026.
- [ ] **Events of the 2010s with no page of their own** (some are mentioned in passing, some not at all): for example the Uttarakhand floods of 2013, the Doklam stand-off of 2017, the Kerala floods of 2018, Pulwama and Balakot in 2019, the G20 summit in Delhi in 2023.

### 3. More complete life stories (111 of 947)
The next ones, chosen because chapters and events name them often: Qutb-ud-din Aibak, Firuz Shah Tughlaq, Sher Shah Suri's rival Hemu, Bairam Khan, Nur Jahan, Shahu, Guru Tegh Bahadur, Banda Singh Bahadur, Ayyankali, Jagadish Chandra Bose, Meghnad Saha. Each story says how we know, keeps to what sources support, and gives sources (marked `unverified` until opened).

### 4. Pictures of people
Fill `data/portraits.json` with real pictures (coins, statues, paintings, photographs) whose licence allows it, with credit, licence and source page, starting with the 111 life stories. Never use a picture without a clear licence.
Not possible in the sessions so far, including the one of 20 December 2026: the network refuses commons.wikimedia.org, upload.wikimedia.org, en.wikipedia.org and api.wikimedia.org, the web-fetch tool is held to the same rules, and the request to allow these sites was rejected by the environment service. It needs a machine that can reach Wikimedia Commons, or pictures the owner supplies. Quickest route: the Wikipedia API `action=query&prop=pageimages&piprop=name` for 50 names at a time gives each person's lead picture; the Commons API `action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=400` gives its licence, author and a 400-pixel copy.

### 5. Check sources
1,661 of the 1,822 sources (1,381 different addresses: 813 Wikipedia, 319 Open Library searches, 98 Britannica, 50 UNESCO and about 100 others) are marked `unverified`: nobody has opened them.
- `tools/check_links.py` does the mechanical part: `--list` prints every source, the plain run finds malformed or doubled addresses (none left), and `--online` opens every address and reports its status. On 20 December 2026 it was run with `--online` in a cloud session whose network refuses Wikipedia, Britannica, Open Library and UNESCO, so every address failed there; asking for those sites to be allowed was rejected by the environment service. Run it on a machine with ordinary internet access and replace what does not answer 200.
- Then read each page and remove `unverified` only when the page supports the text. Add a book where a page cites only Wikipedia.
- **2026 claims, checked by web search on 20 December 2026** (search results only; the pages themselves were not opened, so the sources stay `unverified`): the state elections (Bengal, Tamil Nadu, Kerala, Assam, Puducherry; the swearing-in dates; Dharmendra Pradhan's resignation on 25 July), the delimitation and women's seats laws (the April defeat, the votes of 1 and 3 December, ratification by the states and the President's assent on 12 December), Nepal's election of 5 March and Balendra Shah's swearing-in on 27 March, Manipur's new government of 4 February, Bangladesh's election of 12 February, and chapter 13 (Amit Shah's statement on the Maoists, 30 March). Corrected: the BJP won 207 seats in Bengal, not 206; the Congress front 98 in Kerala, not 99; 354 votes were needed in the Lok Sabha, not about 353; and on 12 December the delimitation laws received the President's assent, they did not come into force (they start on dates the government notifies). The news reports found were added as sources.
- Still to check by opening: the Tamil Nadu figures for the AIADMK (47) and the BJP (1), and everything older than 2026.

### 6. Older open points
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
