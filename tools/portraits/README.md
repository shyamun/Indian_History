# Fetching pictures of people and dynasties

These scripts filled `data/portraits.json` and `assets/img/people/` and `assets/img/dynasties/` on 21 December 2026. They need a network that can reach `en.wikipedia.org`, `www.wikidata.org` and `upload.wikimedia.org`. Run them from this folder, in this order. Each step writes a cache file here (`cands.json`, `wd.json`, `info.json`). The cache files are not committed.

1. `python3 find.py` finds the Wikipedia article for every person, 50 exact titles at a time. A life story's Wikipedia source is used when there is one. Then `python3 find.py --search` searches for the rest. The search endpoint is heavily rate-limited, at about two searches a minute.
2. `python3 wd.py cands.json` reads the birth, death and floruit years from Wikidata. `score.py` uses them to flag articles that are about someone else, such as a namesake from another century.
3. `python3 info.py` reads each picture's licence, author and Commons page. Only free files are considered (`pilicense=free`).
4. `pick.py` decides, person by person, using these hand-made lists:
   - `wrong.txt`: the article found is about someone else.
   - `badimg.txt`: the article is right, but the picture is not a likeness (a crowd, a far-off statue, a building).
   - `allow.txt`: a picture the automatic filter would drop, such as a stamp or a relief, that is in fact a likeness.

   For searched people, a person gets a picture only if the chosen article is stored as `pick` in `cands.json`.
5. `python3 download.py` saves a 272-pixel WebP for each person and writes the credit, licence and Commons page. Files that keep answering 429 are skipped. Run it again later to fetch them.
6. `python3 dynpick.py` does the same for dynasties and groups, from a hand-picked list of coins, seals, flags and emblems.

Always look at the result. Make a contact sheet of all the pictures and remove any that do not show the person. Never add a picture without a clear free licence.
