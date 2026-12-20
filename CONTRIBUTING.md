# Contributing

Thank you for helping. Everything here is a draft, so corrections are the most useful contribution of all.

## Report a mistake (no GitHub account needed)

Use **Report a problem** in the app. Choose what it is about, say what is wrong, and add the correct information or a source if you have one. The report is emailed to the maintainer.

With a GitHub account you can also [open an issue](https://github.com/shyamun/Indian_History/issues). Please include the chapter or year, what is wrong, and a source.

## Fix a chapter

Chapters live in `content/chapters/ch00.json` … `ch13.json`. Each file has:

| Field | What it holds |
|---|---|
| `title`, `oneLine`, `summary` | The chapter brief (also translated in `content/i18n/`) |
| `bigPicture` | A few paragraphs of overview |
| `regions` | One story per region: `{ "r": "south", "text": "…" }` (region ids are in `data/regions.json`) |
| `turningPoints` | `{ "y": 1025, "when": "1025–26", "text": "…", "place": "somnath" }` (place ids are in `data/places.json`) |
| `people` | `{ "name", "when", "text" }` |
| `howWeKnow` | `{ "label": "evidence" \| "tradition" \| "debated", "text" }` |
| `debates`, `world` | Short lines |
| `readNext` | `{ "level": "start" \| "deeper" \| "primary", "text" }` |
| `goSee` | `{ "name", "place", "text" }` |
| `places` | Place ids shown on the map for this chapter |
| `sources` | `{ "title", "url" }`, shown beside the chapter |

Rules of thumb (the full version is in [docs/EDITORIAL_POLICY.md](docs/EDITORIAL_POLICY.md)):

- Every new claim needs a source in `sources`.
- Say how sure we are: use the `evidence`, `tradition` and `debated` labels.
- Keep the regions balanced: what was happening in the south, the east and the northeast matters as much as the Ganga plain.
- Plain, calm language. No praise or blame of communities; describe what people did.
- Years: negative numbers are BCE (`-322` is 322 BCE). There is no year 0.

## Write a life story or a dynasty page

- **Life story** (People tab): `content/people/stories/<id>.json`, where the id is the person's id in `content/people/index.json`. Copy `content/people/stories/ashoka.json` as a model: `name`, `tagline`, `life`, `summary`, `story` (sections with `heading`, `when` and paragraphs), `legacy`, `howWeKnow`, `related` and `sources`. The format is explained at the top of `tools/build_people.py`.
- **Dynasty or group page**: `content/dynasties/<id>.json`. Copy `content/dynasties/mauryas.json`; the format is at the top of `tools/build_dynasties.py`. Tell the story from the side of the house or group. What is personal about one ruler or leader belongs in that person's life story.
- **Pictures of people**: add them to `data/portraits.json` with `src`, `credit`, `license` and `url`. Only pictures whose licence allows it.
- **Links inside text**: `[[person:id|label]]`, `[[event:id|label]]`, `[[dynasty:id|label]]`, `[[fs:id|label]]` (freedom struggle collection).
- Small corrections for one person (kind, woman, other names, no page) go in `content/people/extra.json`.
- After a change, run in `tools/`: `build_people.py`, `build_dynasties.py`, `build_people.py` again, `build_event_teasers.py`, `build_search.py`, then `check_content.py` (see [tools/README.md](tools/README.md)).

## Translate

Each language has one file in `content/i18n/` (`hi`, `kn`, `ta`, `te`, `ml`) with the same keys as `en.json`, plus `chapters` with each chapter's `title`, `oneLine` and `summary`. The current translations are drafts; native speakers are very welcome to correct them. Full texts are translated in `content/i18n/<lang>/chapters/`, `events/`, `freedom/`, `people/` and `dynasties/`, with the same sections and paragraphs as the English and every link kept (translate only the words after `|`). Anything missing falls back to English with a small "English" chip.

## Fix the map

- Places: `data/places.json` (`lon`, `lat` in degrees; positions are approximate).
- Who ruled each region, for the panel and the timeline: `data/dynasties.json` (`f` and `t` are the first and last year).
- Territory shapes come from Cliopatria. To report a wrong shape, use the Report button on the map. To rebuild the map files, see [tools/README.md](tools/README.md).

## Code

Plain HTML, CSS and JavaScript modules, no build step and no framework. Run `python3 -m http.server` in the project folder and open <http://localhost:8000>.

Before sending a pull request, run the content check:

```sh
python3 tools/check_content.py
```

By contributing you agree that code is licensed under MIT and text under CC BY-SA 4.0.
