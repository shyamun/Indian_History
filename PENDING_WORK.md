# Pending work: read this first

Hand-off for the next person or Claude session continuing Itihāsa.
Last updated: 24 December 2026. Working branch: `v0.4-people-and-dynasties`. [Pull request #8](https://github.com/shyamun/Indian_History/pull/8) (People, Dynasties & groups, history to 2026) and [pull request #9](https://github.com/shyamun/Indian_History/pull/9) (pictures) are merged into `main`. Later commits on the branch (173 life stories in six languages, source checks, the sources drawer) are not in `main` yet; they need a new pull request.
**Rule from the owner (24 December 2026): new life stories are written in English and Kannada only.** Hindi, Tamil, Telugu and Malayalam wait until the owner says to start them; then take them from the table below. Any translation in those four languages that was already written stays.

| Chapter (latest event a person appears in) | Life stories | Kannada | Hindi, Tamil, Telugu, Malayalam |
|---|---|---|---|
| 13, 12, 11, 10, 9, 7, 5 | all written | all | all |
| 8 | 48 | all | 14 (34 missing) |
| 6 | 24 | being written | 5 (19 missing) |
| 4 | 27 | all | 7 (20 missing) |
| 3 | 32 | all | 3 (29 missing) |
| 2 | 34 | all | 5 (29 missing) |
| 1 | 22 | all | 4 (18 missing) |
| 0 | 32 | all | 3 (29 missing) |
| People named only on dynasty pages | 63 of 465 | the 63 | the 63 |

**Who is doing what (24 December 2026, 15:00 UTC):** Session A has written chapters 13 to 0 (chapter 11 with Session B) and is now writing chapter 6's Kannada, then the 402 people named only on Dynasties & groups pages (rulers and members with no event page), in English and Kannada. Session B has pushed nothing since 23 December, 19:50 UTC; change this line before starting anything.
- Fetch before starting a batch, push the claim before writing, and change this list when a chapter is finished or handed over. Twice today both sessions wrote the same files (30 translations, 12 stories).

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
| `main` | Everything up to v0.4: freedom struggle (#7), People and Dynasties & groups tabs, chapter 13 and the 2026 events (#8), pictures (#9); live on GitHub Pages | merged |
| `v0.4-people-and-dynasties` | All of the above, plus later commits: the life stories written since 21 December (every public figure named in chapters 13, 12, 11 and 10, and ten earlier ones) with their translations, spelling fixes, sources checked, the sources drawer | **ahead of `main`: open a new pull request and merge** |

Older branches (`mvp-v0.1`, `v0.2-*`, `v0.3-freedom-struggle`) are all merged and can be deleted. No pull request is open.

Done on `v0.4-people-and-dynasties`:

- **People tab** (`#/people`, `#/person/<id>`): 1,015 people, each with a page; 632 have a real picture (23 December 2026), the rest a drawn symbol. 604 have complete life stories (`content/people/stories/`, 24 December 2026; 96 before 19 December), the 201 freedom fighters have short lives from the freedom collection, and the rest gather what the chapters, events and dynasty pages say about them. Names in chapters, events, freedom pages and dynasty pages link to these pages in all six languages.
- **Dynasties & groups tab** (`#/dynasties`, `#/dynasty/<id>`): 76 pages (52 dynasties, 24 groups), linked from the map, the panel, the timeline, person pages and search.
- **Chapter 13 "Our own time" (2009–2026)**, 5 story pages; chapter 12 now ends in 2008. **36 new event pages** from Naxalbari (1967) to December 2026, most of them 2,000–2,700 words, in all six languages.
- `tools/check_content.py`: 0 errors, 220 warnings (mostly unverified sources and some short older chapter pages). `tools/check_links.py` (new) lists and checks every source.
- Opened in headless Chrome with no errors: every page in English on desktop; all chapters, events and dynasties plus every third person in the other five languages on desktop and in English on a phone.

## 3. How the new pieces work

### People
- `content/people/index.json` is **built**, never edited: run `tools/build_people.py`. People come from the chapters' and events' `people` lists, the freedom fighters, the life stories and the dynasties' `rulers` lists. `SAME` in the script joins different spellings of one person; `SPLIT` separates two people with one name; `NOT_PEOPLE` lists groups.
- `content/people/extra.json`: small hand corrections per person id: `kind` (ruler, queen, warrior, saint, monk, poet, scholar, traveller, leader, fighter, reformer, official, merchant, artist, person: decides the drawn portrait and the filter), `f: 1` for a woman, `y` a year of activity, `also`/`alsoTr` other names to link, `nolink`, `nopage`.
- `content/people/links/<lang>.json` (built): the names that become links in texts.
- **Life story**: `content/people/stories/<id>.json` with `id, name, tagline, life, summary, story [{heading, when, text: [...]}], legacy, howWeKnow [{label, text}], related, sources`. Copy `ashoka.json` as the model. The format is described at the top of `tools/build_people.py`.
- **Pictures**: `data/portraits.json`, `portraits` (key = person id, file under `assets/img/people/`) and `dynasties` (key = dynasty id, file under `assets/img/dynasties/`); each entry has `src`, `credit`, `license`, `url`. A person or house without an entry keeps the drawn symbol (`assets/js/portrait.js`, `assets/js/emblem.js`); it is a symbol for the role, not a likeness. How the pictures were fetched and checked: `tools/portraits/README.md`.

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

The last session made its JSON with small scripts that are not in the repo. Edit the JSON files directly. The picture scripts are the exception: they are in `tools/portraits/` (see its README).

## 4. Work still to do, in order

### 1. Tests still open

Tested on 20 December 2026 in headless Chrome (see Changes.md): phone layout in all six languages, map popups, timeline rows and panel names through to dynasty pages, offline reading after "Keep every chapter offline". Still open:
- [ ] Indic text on a real phone and on Windows (headless Chrome on Linux shows all five scripts correctly with the app's Noto fonts).

### 2. History up to December 2026: gaps
Checked 20 December 2026. Chapter 13 runs to December 2026, and the 36 new event pages reach 2026. The gaps:
- [ ] **Present-day people with a page but no life story:** every public figure named in chapters 12 and 13 now has one (22–23 December 2026). Four left out on purpose because they are private people or too little is known: Syed Adil Hussain Shah, Nyima Tenzin, Bilkis Dadi and Kalpana Kalahasti (chapter 13), and J. Radhakrishnan (chapter 12).
- [ ] **Event pages a little under the 2,000-word guide:** Doklam (2017) and Pulwama and Balakot (2019).

### 3. More complete life stories (604 of 1,015, 24 December 2026)
Written chapter by chapter from the last one backwards. Done: every public figure named in the event pages of all chapters (435 stories on 22–24 December; 604 life stories in all). The languages each group still lacks are in the table at the top. Next: the 402 people named only on Dynasties & groups pages, in English and Kannada. Left out because too little is known: Tatyasaheb Bhide and Usman Sheikh (chapter 10), Pushyagupta and Tushaspha (chapter 2); a few present-day private people in chapters 12 and 13 have none on purpose. Each story says how we know, keeps to what sources support, and gives sources (marked `unverified` until opened); stories of people known from one inscription or text are short on purpose. The new stories have no picture yet unless the person already had one.
- [ ] **Small points found while writing the new stories (not yet changed):**
  - Kerala 2026: the app says the UDF won 98 seats (`state-elections-2026`, `pinarayi-vijayan`); news reports give 97, 98 or 102. Check the Election Commission result before changing.
  - Role lines taken from event pages read like spans of office but are lifetimes: Tajuddin Ahmad "prime minister of the provisional government, 1925–1975" (`bangladesh-liberation-war`), Velupillai Prabhakaran "leader of the LTTE, 1954–2009" (`sri-lankan-civil-war`); Tshering Tobgay's role should add "and since 2024" (`doklam`).
  - `mumbai-attacks-2008` calls Tukaram Omble "the constable"; he was an assistant sub-inspector. The same page names a child witness who was nine at the time.
  - `kashmir-1990`, section "January 1990": two paragraphs repeat each other and give different counts for Gawkadal; the Rubaiya Sayeed kidnapping is also told twice.
  - Freedom collection: `e11.json` calls Aruna Asaf Ali "forty-three" in August 1942 (she was 33); `f02.json` says Aurobindo "passed the Indian Civil Service examination" (he passed the written part but was not admitted).
  - `telangana-statehood` story[1] repeats the KCR fast paragraph; Madhav Gadgil died on 7 January 2026; Vikram Misri was followed as foreign secretary by Pavan Kapoor from 30 December 2026; `manipur-violence-2023` has a Scroll address that looks broken.
  - Chapter 10 checks: `treaty-of-amritsar` says Gulab Singh sent troops to Delhi and "died later in 1857" (he died on 30 June 1857; the troops went under his son); `annexation-of-punjab` dates the attack on Vans Agnew and Anderson to 20 April 1848 (most accounts: attacked on the 19th, killed on the 20th) and gives two wordings for Jind Kaur's exile; freedom `e01` says Mangal Pandey attacked "two British officers" (the second was a sergeant-major).
  - Index rows with wrong houses or places: Bagyidaw and Maha Bandula (Burmese) are filed under Ahom and Manipur houses; Sheikh Imam-ud-din and Jind Kaur under the Dogras; Mrityunjay Vidyalankar and Radhakanta Deb list the place Eran; Kunwar Singh, Vikram Batra, Shaitan Singh and Godse list places from their events, not their lives. The places come from the events' `places` lists, so fix them with `extra.json` or in the build script.
  - Chapter 9 checks: `fall-of-srirangapatna` has Wellesley planning the war from Calcutta (he moved to Madras for it); `death-of-aurangzeb` gives Aurangzeb "two sons" at the succession fight (three sons fought: Azam, Muazzam, Kam Bakhsh); `third-battle-of-panipat` calls Najib "Najib-ud-Daula" in 1761 as if newly titled (he had the title earlier); `end-of-the-maratha-wars` spells "Nana Saheb" where the rest of the app has "Nana Sahib"; the chapter 9 text says the Nizams were "centred on Hyderabad" from 1724 (Aurangabad was the capital until 1763); the battle of Ashti is dated 19 February in one place and 20 February in another (20 February 1818 is usual).
  - `sada-kaur` (English): the link on "the events of 1799" goes to `fall-of-srirangapatna`, a Mysore event, where Ranjit Singh's taking of Lahore is meant. All five translations kept the same link, so change it in all six files together.
  - Index rows for chapter 9 people: Sada Kaur lists places from the Srirangapatna event; Purnaiah, Ibrahim Khan Gardi and Anand Ram Mukhlis list places from their events, not their lives.
  - Spellings that now differ between files (the new translations followed `data/places.json`, older event files use another form): Kathmandu (Tamil காட்மாண்டு / காத்மாண்டு), Gorkha (Kannada ಗೂರ್ಖಾ / ಗೋರ್ಖಾ, Malayalam ഗൂർഖ / ഗോർഖ), Pune and Buxar in Malayalam (പൂനെ / പുണെ, ബക്സാർ / ബക്സർ), Kanpur in Telugu (కాన్పోర్ / కాన్పూర్), Colachel in Hindi (कोलाचल / कोलाचेल), Travancore in Kannada and Telugu. Pick one form per language and change `places.json` or the texts.
  - Chapter 7 checks: `ch07.json` says Timur's "own memoirs boast of" the sack of Delhi, but `timur-sacks-delhi` says those memoirs were written in the 1600s and are probably not his; it says both Vijayanagara origin stories "agree on the role of the sage Vidyaranya" and calls the Hoysala origin "favoured by Kannada tradition", where `founding-of-vijayanagara` puts Vidyaranya in one story only (his role debated) and gives the Hoysala view as a historians' argument; it says the Hoysalas "fell to Delhi's armies" by 1343, but Ballala III was killed by the sultan of Madurai; it says Malik Altunia "captured" Razia, where `razia-sultan` says her own nobles seized her and handed her over. `harihara-and-bukka` dates Kumara Kampana's end of the Madurai sultanate "about 1370", the events "around 1378" (his victory is usually put about 1370–71, the sultanate's end 1378; the new story gives both).
  - Index rows: Muhammad bin Bakhtiyar Khalji is filed under the Palas and Senas; `manavikrama` is called "the Zamorin who received Vasco da Gama", but `vasco-da-gama-at-calicut` says that Zamorin's name is not certain.
  - Chapter 5 checks: `rajaraja-becomes-king` calls Uttama Chola "Rajaraja's cousin" (he was the cousin of Rajaraja's father Sundara Chola; the page's own background quotes the plates calling him Rajaraja's uncle); the app calls the governor of the 812 Baroda grant "Karkaraja (Karka II)" (index row and `kailasa-temple-ellora`), a number usually given to other men, and his index year is 770 though his records run 812 to about 824; the order of Nagabhata II's wars differs (`ch05` and `dharmapala` put Kannauj first, `mihira-bhoja` puts Govinda III's attack first; historians disagree); `vijayalaya-takes-thanjavur` dates Tellaru to the 830s, while Nandivarman III's reign is usually given as about 846–869; the Rashtrakutas page says Krishna III reached Rameswaram and the Cholas page says Vijayalaya took Thanjavur as a Pallava vassal, both called uncertain on the event pages; the `amoghavarsha-i` story says he was "about thirteen" when crowned in 814 (sources give six to fourteen).
  - Index rows for chapter 5: Mahinda V has year 1050 (he died about 1029); Krishna II has the regions of the Mihira Bhoja event rather than the Deccan; Manalera, a Ganga officer, is filed under the Rashtrakutas; Sthanu Ravi's dates (c. 844–870) may be too early, since an inscription links him with Aditya I (from c. 871).
  - Chapters 4, 3 and 2 checks: `ch04` states as fact that Paranjoti took Badami and that Dahir's queen and the women chose death by fire, both only tradition or the Chachnama on the event pages; `ch04` dates the Arab raids into Gujarat and Malwa to "the 730s" (the event: Junayd in the 720s, Navsari grant 739) and speaks of thirteen years with no Chalukya king; `chalukyas-take-kanchipuram` says Dantidurga "overthrew" Kirtivarman II about 753 (other pages: Krishna I finished the conquest later); Shashanka's dates differ (index c. 600–625, `harsha-comes-to-power` "until about 620", `gopala-and-the-palas` "around the 630s"); `gopala-and-the-palas` has Yijing land and sail from Tamralipti "in the 670s" (he sailed home about 685); `mathematicians` dates the Tantrasangraha to 1501 (finished about 1500); `ch03` dates Skandagupta's Huna victory "around 460" (the event: by about 455–458), calls the Hunas Hephthalites as fact, and calls Goparaja "a Gupta general"; `nalanda-founded` has Kumaragupta "riding a peacock" on his coins (he feeds one); `faxian-in-india` has Huijing die "in his arms"; `skandagupta-and-the-hunas` calls Ghatotkacha the "earliest king" (Shri Gupta came first); `ch02` and the Indo-Greeks page say as fact that Agathokleia ruled for Menander's son (the event: likely, not proven); the `kanishka` story calls Bala's statue a Buddha (it is a Bodhisattva).
  - Index rows for chapters 4 to 2: Brahmagupta, Bhaskara I and Nilakantha list Pataliputra and Ujjain (from the Aryabhatiya event); Azes I lists Ujjain, Kathmandu and Ahmedabad, and Chashtana and Nahapana list Badami and Aihole (from their events); Ghatotkacha and Kumaradevi have year 350, Demetrius I and Heliodorus −150 (both too late).
  - Left out because almost nothing is known beyond one line of the Junagadh inscription: Pushyagupta and Tushaspha.
  - Deimachus's index row has year −303 and the treaty places; his embassy was to Bindusara at Pataliputra, about 20 years later. `ch02` calls Vasishthiputra Satakarni Rudradaman's son-in-law as fact (only "Ru-" survives in the Kanheri inscription).
  - Chapters 1 and 0 checks: the `ashoka` story says Tissarakkha "harms the Bodhi tree and blinds his son Kunala", mixing the Mahavamsa and the Ashokavadana (the `death-of-ashoka` event keeps them apart); `ashoka-becomes-king` says the ministers were "led by" Radhagupta (in the Ashokavadana it is Khallataka who turns the court against Susima); `ch00` dates the Behistun inscription to "around 518 BCE" (the event: c. 520), puts Alexander's Jhelum crossing "in the monsoon rains" (the event: spring) and places the Malloi fight near Multan as fact (the event: not certain); `rigveda` and `ch00` call Max Müller's the "first printed edition" (first complete one; Rosen printed a part in 1838); the start of the Dholavira dig is 1990 on two pages and 1989–90 on a third; the place id `balakot` is the town in Khyber Pakhtunkhwa, not the Indus site.
  - Chapter 8 checks: `battle-of-saraighat` says Chakradhwaj Singha died in 1669 before the defeat at Alaboi (August 1669); other sources put Alaboi in his reign and his death after it (late 1669 or April 1670), so his index role "r. 1663–1669" may be wrong too; `taj-mahal` says the court histories do not name Ustad Ahmad Lahori (true for the Taj, but Muhammad Waris names him for the Red Fort); `east-india-company` has Hawkins leave India in 1611 (he left Agra in November 1611 and sailed early in 1612); the `guru-gobind-singh` story dates Sainapati's account to 1711 without saying the date is debated.
  - Chapter 6 checks: `ch06` and the `muhammad-of-ghor` story give Naikidevi's leadership at Kasahrada as fact (it comes from Merutunga, writing in 1305); the `prithviraj-chauhan` story calls Govindaraja Prithviraj's "brother-in-arms" (the event: "a brother or close relative"); the index ids `lokamahadevi` (a Chalukya queen) and `trilochanapala` (the Shahi prince) share names with other people, so links need care.
  - Translations: Telugu and Malayalam give Mirwaiz Yusuf Shah as Mirwaiz Farooq's father's brother, where the English says only "uncle"; check. Hindi and Kannada `gyanendra-shah` still say the Rana government "left him behind" (the English was made clearer on 23 December).

### 4. Pictures of people and dynasties
Done on 21 December 2026 (merged in pull request #9): 633 of 1,016 people and 40 of the 76 dynasties and groups have a real, freely licensed picture with credit (see Changes.md and `tools/portraits/README.md`). Still open:
- [ ] **Life stories without a picture (15 of 169):** Alauddin Khalji, Amoghavarsha I, Banabhatta, Bhaskaravarman, Bhoja, Bindusara, Chandragupta II, Dharmapala, Kalhana, Karikala Chola, Kharavela, Lachit Borphukan, Lalitaditya Muktapida, Malik Kafur, Qutb ud-Din Aibak. For some the article's lead image is not a likeness (a temple, inscription, map or tomb). Look in the article or on Commons for a coin, statue or painting with a free licence. Chandragupta II's horseman coin was left out only because it was also the lead image for Shri Gupta; it can be added for him. Lachit Borphukan's statue was refused by Wikimedia (HTTP 429), so run `tools/portraits/download.py` again.
- [ ] **About 15 more people with a free picture that Wikimedia refused to send (HTTP 429)**, for example Gadadhar Singha, Ramayyan Dalawa, Hoshu Sheedi, Veer Surendra Sai, Barkatullah and Hemu Kalani. Run `tools/portraits/download.py` again later.
- [ ] **About 330 other people without a picture.** Most have no free picture: ancient and early medieval kings known only from texts, and recent people with only non-free photographs. Some were left out on purpose (`tools/portraits/wrong.txt` for wrong namesakes, `badimg.txt` for crowds, far-off statues and non-likenesses). 96 people found only by search have no article chosen (`pick` in the cache); many are minor figures with no article.
- [ ] **36 dynasties and groups still show the drawn emblem.** Their article has only a map, or only a doubtful modern flag; examples are the Chalukyas, Rashtrakutas, Pallavas, Kakatiyas and the Deccan sultans. The kings of Lanka coin was refused by Wikimedia (HTTP 429). A freely licensed photo of a coin or seal from a museum collection would do.
- [ ] **Captions:** many pictures are later paintings or statues, not made in the person's lifetime. A short note under the picture ("later painting", "coin of his reign", "modern statue") would help readers.

### 5. Check sources
1,905 of the 2,082 sources (1,606 different addresses; counted by `tools/check_links.py` on 21 December 2026) are marked `unverified`: nobody has opened them.
- **21 December 2026:** the shell of the session that wrote the life stories still could not reach en.wikipedia.org or commons.wikimedia.org (refused by its network settings, also with the new Wikipedia plugin, which uses curl), so it skipped Wikipedia-based checks. Ten news and government pages for the 2026 events were opened with the web-fetch tool, support the text, and lost their `unverified` mark: All India Radio (Satheesan, 18 May), Business Standard (Pradhan, 25 July), Dawn and Al Jazeera (Balendra Shah, 5 and 27 March), PBS and Al Jazeera (Bangladesh, 12 and 17 February, 212 and 77 seats), Business Today (Rajya Sabha 177 to 65; assent on 12 December), Swarajya (14 states ratified by 10 December) and Bar & Bench (Lok Sabha vote on 1 December). The Lok Sabha figures 363 to 166 are not yet confirmed by an opened page.
- **New route:** in the later session of 20 December 2026 the web-fetch tool could open stored copies of many pages, Wikipedia included, though the shell (and so `check_links.py --online`) still could not. Use it to read sources page by page. Pages opened that day and found to support the text, now without `unverified`: the ISAS paper on the 2026 elections (Tamil Nadu 108/59/47/1, Stalin's defeat at Kolathur, BJP 207 in Bengal), All India Radio on Suvendu Adhikari's oath of 9 May 2026, Amnesty International (August 2026) and Dawn (December 2025) on Imran Khan, ThePrint on Mayawati's announcement of 15 January 2026. The India TV results page gives Bengal as both 206 and 207, so it stays `unverified`. The Wikipedia pages on the 2013 and 2018 floods and the G20 summit support most but not all of the new event pages' claims, so they stay `unverified`.
- `tools/check_links.py` does the mechanical part: `--list` prints every source, the plain run finds malformed or doubled addresses (none left), and `--online` opens every address and reports its status. On 20 December 2026 it was run with `--online` in a cloud session whose network refuses Wikipedia, Britannica, Open Library and UNESCO, so every address failed there; asking for those sites to be allowed was rejected by the environment service. Run it on a machine with ordinary internet access and replace what does not answer 200.
- Then read each page and remove `unverified` only when the page supports the text. Add a book where a page cites only Wikipedia.
- **2026 claims, checked by web search on 20 December 2026** (search results only; the pages themselves were not opened, so the sources stay `unverified`): the state elections (Bengal, Tamil Nadu, Kerala, Assam, Puducherry; the swearing-in dates; Dharmendra Pradhan's resignation on 25 July), the delimitation and women's seats laws (the April defeat, the votes of 1 and 3 December, ratification by the states and the President's assent on 12 December), Nepal's election of 5 March and Balendra Shah's swearing-in on 27 March, Manipur's new government of 4 February, Bangladesh's election of 12 February, and chapter 13 (Amit Shah's statement on the Maoists, 30 March). Corrected: the BJP won 207 seats in Bengal, not 206; the Congress front 98 in Kerala, not 99; 354 votes were needed in the Lok Sabha, not about 353; and on 12 December the delimitation laws received the President's assent, they did not come into force (they start on dates the government notifies). The news reports found were added as sources.
- The Tamil Nadu figures (AIADMK 47, BJP 1) are now checked. Still to check by opening: everything else, older pages first.

### 6. Older open points
- Native-speaker review of all translations (they are machine drafts).
- FormSubmit inbox activation (owner only; see README).
- Sources in the reader's language (Changes.md section 3).
- Places named in events but missing from `data/places.json`; check event text against it when editing.
- `data/places.json` names some places by their old name (Guwahati as Pragjyotishpura, Peshawar as Purushapura, in English too), with the modern name under `today`/`todayTr`. That is by design for the map; translators of modern pages rightly write the modern names in the text.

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
