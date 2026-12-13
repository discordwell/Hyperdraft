# T1 r1 p0, unit-6-cows: the cow

Unit `cows` of the architect's plan, for `last-train`, round 1. Written in the words lane
(`yard-trunk-lanes/last-train/words`), 2026-12-13.

## What was done

- **`docs/yard/last-train/research/cows.md`**: a reader in shape A. Sections: findings; cows in comedy, cartoons and
  games (D6, 16 rows); the animal's escape from death (D6 plus a "where it turns" column, 11 rows) and cows and trains;
  brands, mascots and slogans (D6 plus "Instead", 10 rows) and the cow catchphrases that belong to a work; pun craft
  (D6p, 6 rows), where puns land, the 17 cow puns found, and lines checked against WORDS.md; cow words (11 rows) and how
  works handle a hero's sex; jokes that carry real harm; the owner's name "Cow Hell"; copy checks (6 rows); frames (2);
  questions (10); Not reached; References (90 sources, each with its revision or API route).
- **`docs/yard/last-train/research/belongs/cows.json`**: 59 rows. Name, character, creature, place, brand, phrase and
  look rows, plus 7 mechanic rows. Six of the mechanic rows back the copy checks.
- **Checks.** `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research docs/yard/last-train/research/cows.md`
  exits 0. `belongs.py lint` exits 0 on my file alone (with `own.txt`) and exits 0 on the whole folder (8 files, 343
  rows). The stage gate in the lane fails only because `research.md` is missing, and the join writes that file.
- **How it was built.** The Markdown and JSON are generated from sources in my scratch folder
  (`scratch/T1/r1/p0/unit-6-cows/cows.src.md`, `cows.src.json`, `tools/sources.py`, `tools/build.py`). The build turns
  `@key` tokens into R ids in order of first use, so every citation resolves. Every fetched page is cached there.

## Hand-off to the join

### Findings
- **The slaughterhouse escape is taken, but a dead cow's escape is not.** Three Steam games (2021, 2023, 2026) and
  Ferdinand (2017) already have a bovine get out of a slaughterhouse, and the bulls in Ferdinand board a train. No work
  read has a cow who already died escape the afterlife. [read: cows.md section 1; counted: sections 2 to 4]
- **Cows already have a Hell in games.** Diablo II's secret cow level has upright Hell Bovines with halberds and a Cow
  King, and its makers pun on it ("Moophisto"). This is the nearest work. [read: cows.md section 2, F3; section 9]
- **A cow and the Devil, and cows on a Western train, already exist.** Cow and Chicken's Red Guy is the Devil. Home on
  the Range began as a supernatural Western after "Ghost Riders in the Sky", and its cows ride a steam train.
  [read: cows.md section 2, F4]
- **Strictly, a cow is a she.** 10 of the 14 named bovine leads read are female. Barnyard's bulls with udders were
  mocked. [counted: cows.md F20]
- **Puns go in names, titles and taglines.** Paper Mario has puns in 12 of 15 partner names but only 5 of 60 move
  names. Chicken Run's taglines are puns 9 times in 11, and Discworld's novel titles 17 times in 41. Undertale's maker
  cut some of Sans's puns. [counted: cows.md section 5; read: F16]
- **The moo pun is spent.** 9 of the 17 cow puns found are built on "moo". None plays on the railway's own cow words
  (cowcatcher, the mining "cow") or on cattle as chattel. [counted: cows.md section 5.2, F19]
- **In the real West, the train carried cattle to slaughter.** The cow's escape runs that trip backwards.
  [read: cows.md F9]
- **Companies own the cheerful dairy cow:** a red laughing cow with ear tags, a lilac cow, Holsteins holding signs,
  "contented cows", Elsie. [read: cows.md section 4]
- **Some jokes carry real harm:** mad cow disease, cattle wagons (the Holocaust trains), sacred cows, "cow" or "heifer"
  as a slur, a cow eating beef, and the cow-girl figure (4 of the first 10 Steam results for "cow" carry sexual-content
  notes). [read and counted: cows.md section 7]
- **Tone.** The owner put the joke on Cow Hell itself ("to add insult to injury"). Works that showed the slaughterhouse
  straight read as a message. [inferred: cows.md F7, F8]

### Copy checks
- Diablo II's secret cow level (cows-10)
- Home on the Range (cows-6)
- Chicken Run (cows-28)
- Ferdinand, 2017 (cows-36)
- Cow and Chicken (cows-4)
- Abattoir: Cow Escape and Slaughterhouse (cows-20)

### Frames
- F-cows-1 (the stock car run backwards: she is property that stole the Devil's property)
- F-cows-2 (Cow Hell as a dairy company's town with cheerful mascots invented for the game)

### Questions
- Q-cows-1 (LN210; T2): the hero's sex and whether her name puns.
- Q-cows-2 (LN211; T2, T4, A3): which names carry puns, with rules text plain.
- Q-cows-3 (LN210; T2, T6): whether the slaughterhouse is ever on screen.
- Q-cows-4 (LN210, LN211; T2): which jokes are off limits.
- Q-cows-5 (LN210, LN213; T2): who the damned are.
- Q-cows-6 (LN211, LN220; T2): whether the bosses' names take the cow plot, and avoiding marked puns.
- Q-cows-7 (LN210, LN221; T6): whether the hero is drawn on four legs or upright.
- Q-cows-8 (LN211; T2, T4): which pun forms to use beyond the moo pun.
- Q-cows-9 (B5.26-send-up; T2, T6): a dairy mascot of the game's own.
- Q-cows-10 (LN211; T2): which character makes the puns.

### Owner's names
- "Cow Hell" (checked 2026-12-13). No game, book, film or song has that title. Near hits: Cowboy Hell (a Steam game,
  2022); No More Cows In Hell (a game on the itch store); "Coww Helll" (a recording on MusicBrainz); Cow Hell Swamp (a
  real swamp in Georgia, on Wikidata). Open Library has no title with the phrase. BoardGameGeek was not reached.

### For later stages
- T2: Who says the puns, and where; the tone line (the death is behind her, and the joke is Cow Hell); the off-limits
  list in section 7; the cheerful-mascot send-up with no company's cow.
- T3: Nothing on mechanics. The cow plot reads the damned as cattle, so whatever T3 calls them, the stock-car picture
  has the cattle-wagon risk (section 7).
- T4 | A3: Card, carriage and foe names may pun. Rules text stays plain. Moo puns are spent, and the railway's cow
  words are not. Check names against belongs/cows.json (59 rows).
- T6: No upright armed cows (Diablo); no busty upright cow-woman (the cow-girl genre); no red laughing cow, lilac cow
  or sign-holding Holstein.

### Not reached
- BoardGameGeek, search for "cow hell": the page (403), the XML API (401), the JSON search route (403), then a
  headless browser through the browser slot, which stopped at the site's bot check (403).
- Gary Larson's own reason for drawing cows: neither English Wikipedia page gives one.
- The words of "Cows with Guns": the singer's page lists only the song and its charts.

### Asks filed
- none

## Decisions

- **Clarabelle Cow's owner string** is `a company (The Walt Disney Company)`, read as a character mark. The
  alternative was `a film (Plane Crazy, 1928)`, her first appearance. To overrule it, change the owner in
  `cows-8`.
- **"the red guy" is in `underworld-65` only.** `cows-3` drops it so the folder lints clean, although the contract
  gives Cow and Chicken to `cows`. To overrule it, the join moves the string to `cows-3` and removes it from
  `underworld-65`.
- **"moo moo farm" is held by the Mario Kart 64 row (`cows-15`).** It is also the official name of Diablo II's cow
  level, which `cows-11` notes. Lint lets one match string have only one owner.
- **Wikipedia, Wiktionary and the Fandom wikis were read through their APIs**, which give revision ids, rather than
  page first. Wikipedia was rate-limiting at the time (HTTP 429).
- **No owner ask on the hero's sex.** "Cow" strictly means a female, and BRIEF 5.37 leaves the cast to T2, so the
  question goes to T2 as Q-cows-1.
- **Real animals (Cincinnati Freedom, the Tamworth Two) have no belongs rows**, because no owner format fits them.
  Section 7 bars naming them.
- **Three copy checks beyond the three the contract asks for** (Ferdinand, Cow and Chicken, the Steam slaughterhouse
  escapes). Each was the nearest work on one axis.
