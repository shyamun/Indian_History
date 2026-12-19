# Pending work: read this first

Hand-off for the next person or Claude session continuing Itihāsa.
Last updated: 19 December 2026. Working branch: `v0.4-people-and-dynasties` (made from `main`, which already holds `v0.3-freedom-struggle`).
Finished work is no longer listed here; its history is in [Changes.md](Changes.md).

## 1. What the owner wants now (19 December 2026)

1. **A "People" tab** in the main menu: everyone who appears anywhere in the app, each with a picture and a link to their **complete story**. In the chapters, a person's name is a link to that story.
2. **A "Dynasties & groups" tab** in the main menu: the important dynasties and groups of people, each with its own combined story. These pages tell things from the side of the dynasty or group. Anything personal about one king or leader belongs in that person's story in the People tab, not here.
3. **Stories until 2026**: the detailed stories stopped in 2008. Cover the years up to today as far as possible.

Still true from before: India-centric everywhere; "Draft, not verified" banner; sources beside every page; Report a problem on every section; desktop and phone layouts with the switch; text shown in place in six languages (no Google Translate links); no length limits.

## 2. Where things stand

| Branch | What it holds | State |
|---|---|---|
| `main` | Everything up to the freedom struggle collection (pull request #7) | merged |
| `v0.4-people-and-dynasties` | The three items above | **open: the working branch** |

Older branches (`mvp-v0.1`, `v0.2-*`, `v0.3-freedom-struggle`) are all merged and can be deleted.

## 3. Plan

### A. People tab
- [ ] "People" in the top menu and the phone menu (`#/people`), with filters for era, region, kind of person and name
- [ ] One list for everybody: people from chapters, events and the freedom struggle collection, each person once
- [ ] A picture on every card and page
- [ ] Complete stories, `content/people/stories/<id>.json`
- [ ] Names in chapters, events and freedom pages link to the person's page, in all six languages

### B. Dynasties & groups tab
- [ ] "Dynasties & groups" in the top menu and the phone menu (`#/dynasties`, `#/dynasty/<id>`)
- [ ] Stories told from the side of the dynasty or group, `content/dynasties/<id>.json`
- [ ] Links both ways: rulers and members to their own stories, people back to their dynasty, and from the map, the panel and the timeline

### C. Stories until 2026
- [ ] New event pages from 1984 to 2026
- [ ] Chapter 12 story pages carried on to 2026

### D. Translations of everything new
- [ ] Hindi, Kannada, Tamil, Telugu, Malayalam. Until then the English text shows with the small "English" chip.
