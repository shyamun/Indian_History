# Pending work: read this first

Hand-off for the next person or Claude session (for example Claude Duet) continuing Itihāsa.
Last updated: 18 December 2026 (evening). Working branch: `v0.2-session-14`. Update the "Where things stand" and progress tables at the end of every session.

## 1. What the owner wants now (18 December 2026)

1. **Long chapters with pages.** Each of the 13 chapters must be **5 to 10 pages** of reading (today each is only about 700 words, about one and a half pages). Show them with **pagination**: page numbers, Previous and Next, and one page on screen at a time.
2. **Links to the events inside that text.** When a chapter page mentions an event, the words link to that event's own page. Where it helps, the link jumps straight to the right part (subtopic) of the event, for example the part about Ashoka's remorse inside the Kalinga war page.
3. **A "Specific Events" tab** in the top menu, between Chapters and Timeline: every event in time order, each opening its detailed story.
4. **Everything translated in place** (no Google Translate links): event pages and the new chapter pages in Hindi, Kannada, Tamil, Telugu and Malayalam.
5. Still true from before: India-centric everywhere; "Draft, not verified" banner; sources beside every chapter and event; Report a problem on every section; desktop and phone layouts with the switch; no length limits.

## 2. Where things stand

**All work now happens on one branch: `v0.2-session-14` (PR #3).** Pull before you start and push after every small chunk, because more than one session may be working on it.

| Branch / PR | What it holds | State |
|---|---|---|
| `main` | Version 0.2 sessions 1–13 | merged |
| PR #3 `v0.2-session-14` | Everything since: people pages, glossary taps, offline app, post-1947 map changes, the Specific events tab, chapter pagination, subtopic links, chapter 11 written out, this file, and all event translations so far | **open: the working branch** |
| PR #5 `v0.2-batch2-translations` | Kannada translations of the batch 2 events | already merged into `v0.2-session-14`; can be closed |
| PR #6 `v0.2-chapters-and-events` | Events tab, pagination, chapter 11 | already merged into `v0.2-session-14`; can be closed |

**Chapter pages in English: done for all 13 chapters** (18 December 2026). Every chapter now has 7 story pages (chapter 12 has 8), about 37,000 words in all, so each chapter shows 10 pages (11 for chapter 12) with pagination. Every event of every chapter is linked from the story text, with subtopic links (`#step-N`) and person links. Each chapter also gained 3–4 book sources.

Chapter pages in the other languages: **done for all 13 chapters in Hindi, Kannada, Tamil, Telugu and Malayalam** (18 December 2026). Same pages, paragraphs and links as the English; machine-drafted, not yet read by native speakers.

Event translations (of 110 events): **all 110 in Hindi, Kannada, Tamil, Telugu and Malayalam** (18 December 2026). Teasers, people and search indexes rebuilt; `check_content.py` reports 0 errors.

## 3. How the new pieces work (now in `v0.2-session-14`)

- **Chapter pages** come from a new `pages` array in `content/chapters/chNN.json`:
  ```json
  "pages": [
    { "title": "From Company to Crown", "when": "1858–1880",
      "body": ["Paragraph with [[event:crown-rule-begins|the Crown took over]] …", "…"] }
  ]
  ```
  Route `#/chapter/ch11/3` opens page 3. Page 1 is the overview (in brief, big picture, the list of pages, the chapter's events). Then the story pages, then "Across the regions", then "People, evidence and reading".
- **Links inside text:**
  - `[[event:salt-march|the Salt March]]` opens the event page.
  - `[[event:salt-march#step-3|salt at Dandi]]` opens it at the third part of its "story" (count the headings in the event file, starting at 1). Other targets: `#background`, `#aftermath`, `#people`, `#how`.
  - `[[person:mahatma-gandhi|Gandhi]]` opens a person page (ids in `content/people/index.json`).
- **Events tab** `#/events`: all events in time order, grouped by chapter, with filters for era, region and words. Teasers come from `content/events/teasers.json`, built by `python3 tools/build_event_teasers.py`. Rerun it after adding or translating events.

## 4. Work still to do, in order

### A. Write the chapter pages (English): DONE

All 13 chapters are written. The notes below stay as the rules for any later rewrite or new chapter. If you change the number of paragraphs on a page that is already translated, change the translations in the same commit, or check_content.py will report an error.

For each chapter without `pages`, write 6–8 story pages of 400–650 words each (2,500–4,500 words per chapter; chapter 11 is the model: 7 pages, about 2,800 words), in time order:

- Give each page a title and years. Tell the story: who came to power, what they did, who they fought, what changed. Plain, calm language.
- Move across the regions: north, Deccan, far south, east, northeast, west, Kashmir and the Himalaya, Sri Lanka. Do not let the Ganga plain take over.
- Link every event of the chapter at least once, and add subtopic links (`#step-N`) where the text discusses one part of an event. Link important people with `[[person:…]]`.
- Say how we know: "inscriptions say…", "later chronicles claim…", "historians disagree…".
- India-centric: name foreign rulers and states only where they act in or on India, and say how.
- Add any new sources to the chapter's `sources` (aim for two or more that are not Wikipedia). Never invent a source.
- After each chapter: `python3 tools/check_content.py`, look at it in the browser, commit and push. One chapter per commit.

Suggested order (one chapter per sitting): ch01, ch08, ch06, ch07, ch09, ch12, ch02, ch03, ch04, ch05, ch10, ch00.

### B. Translate the chapter pages: DONE

All 13 chapters in all five languages (18 December 2026). The notes below stay as the rules for any later change. For each chapter, add `"pages"` to `content/i18n/<lang>/chapters/chNN.json` for `hi`, `kn`, `ta`, `te`, `ml`: the same number of pages and paragraphs, in the same order. Keep every `[[event:…]]` and `[[person:…]]` link, translating only the words after `|`. Use the glossary terms and era formats already in `content/i18n/glossary.json`. Natural, school-textbook language; not word for word.

```json
"pages": [
  { "title": "ಮೌರ್ಯರ ಉದಯ", "when": "ಸುಮಾರು ಕ್ರಿ.ಪೂ. 322–297",
    "body": ["… [[event:chandragupta-takes-magadha#step-3|ನಂದರನ್ನು ಸೋಲಿಸಿದನು]] …", "…"] }
]
```

- Suggested order: Kannada first (the owner reads it), then Hindi, Tamil, Telugu, Malayalam; chapters in order ch00 to ch12.
- One chapter in one language per commit, then push. A chapter is about 2,500–3,500 English words.
- Keep years, numbers and names the same as the English; write years in the language's own era words (see the `era` entries in `content/i18n/<lang>.json`).
- After each commit run `python3 tools/check_content.py`: it reports a page or paragraph count that does not match the English, and a link that points nowhere.

### C. Finish the event translations: DONE

All 110 events in all five languages (18 December 2026).

Tamil, Telugu and Malayalam for the remaining batch 2 events (and anything missing in Hindi and Kannada). Same structure as the English file. Then run `python3 tools/build_event_teasers.py` and `python3 tools/build_search.py`.

### D. Keep the indexes in step

After content changes: `tools/build_event_teasers.py`, `tools/build_search.py`, `tools/check_content.py`.

## 5. How to work

- Run locally: `python3 -m http.server 8000`, open <http://localhost:8000>.
- Test in headless Chrome (Playwright) at 1440×900 and 390×844 in all six languages; launch Chrome with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` so the map draws.
- Push after every small chunk (one chapter, or 5 to 10 translated events), so little is lost if a session stops.
- Never send a test report: the form emails the owner.
- If `gh pr create` fails, use `gh api repos/shyamun/Indian_History/pulls -f title=… -f head=… -f base=main -f body=…`.

## 6. Progress

### Chapter pages (✔ done, ✘ not yet)

| Chapter | English pages | hi | kn | ta | te | ml |
|---|---|---|---|---|---|---|
| ch00 Prologue | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch01 Mauryan empire | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch02 Many kingdoms | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch03 Gupta age | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch04 Harsha, Chalukyas, Pallavas | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch05 Contest for Kannauj | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch06 Cholas, Rajputs, raids | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch07 Sultanates, southern empires | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch08 Mughals and rivals | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch09 Long 18th century | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch10 Company rule | ✔ (7 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch11 Raj and freedom struggle | ✔ (7 pages, model) | ✔ | ✔ | ✔ | ✔ | ✔ |
| ch12 Independent South Asia | ✔ (8 pages) | ✔ | ✔ | ✔ | ✔ | ✔ |

### App changes

- [x] Events tab (`#/events`) between Chapters and Timeline, desktop and phone menus
- [x] Chapter pagination (`#/chapter/chNN/N`)
- [x] Subtopic links (`#step-N`, `#background`, …) and person links in text
- [x] Event teasers file and script
- [x] check_content.py checks the new pages and links

### What is still open (needs the owner or a machine with a browser)

- Native-speaker review of all translations (they are drafts).
- Browser tests at 1440×900 and 390×844 in all six languages (no browser could be installed in the session that did the translations).
- Check every source link (`tools/check_links.py`) and replace broken ones; all event sources are marked unverified.
- Places named in events but missing from `data/places.json`: Pokhran, Kargil, Tawang, Jaffna and Kushinagar were added on 18 December 2026 and pinned on their events (Kargil war, 1998 nuclear tests, India–China war, Sri Lankan civil war, and the Buddha, Faxian and Xuanzang pages). Samarkand is left out, because it is outside South Asia and only named as Babur's homeland. Others may remain; check event text against `places.json` when editing.
- Changes.md open items: sources in the reader's language, FormSubmit inbox activation (owner only), Indic rendering on a real phone and on Windows.
- English `treaty-of-yandabo`: the two paragraphs of the last story section were swapped on 18 December 2026, in English and all five translations, so Scott is introduced before he is named.
- PR #5 and PR #6 are already merged into this branch and can be closed.

## 7. Note

The link `github.com/shyamun/aiml-academy/tree/claude/tasks-190-onward` given on 18 December points to the AI/ML Academy app, not Itihāsa. Nothing was changed there.
