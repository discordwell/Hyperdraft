# T1 r3 p0, unit-2-threshold: mechanics of the pen's kind

Unit `threshold` of the architect's contract (LN188 (3)(b)). Lane: words, at `0f4ef5a6b`. Paths written, from the
repository's root:

- `docs/yard/beast/research/threshold.md`, the reader (shape A).
- `docs/yard/beast/research/belongs/threshold.json`, 23 rows (shape B): 12 `mechanic` rows and 11 `name` rows.

Nothing else in the lane was written. Fetched pages and scripts are in the seat's scratch folder.

## What the reader holds

- Fifteen mechanics of fourteen works, in the four kinds the contract names, three or more a kind: capture (Pokémon,
  Monster Hunter's capture, Palworld), charm (Persona 5, Deltarune, Griftlands), stun-to-kill (Sekiro, Library of Ruina,
  Honkai: Star Rail, Final Fantasy VII Remake), marks at a count (Slay the Spire 2's Doom, Magic's poison counters,
  Monster Hunter's statuses), and two beside them (Slay the Spire's last point of health and the Watcher's Mark;
  Darkest Dungeon's stress). Four deckbuilders: Slay the Spire, Slay the Spire 2, Griftlands, Library of Ruina.
- For each: what fills against what bar, what happens there, what the player decides, what going past does, and the
  hang counted by part (shape C) with its pool. The D2 table is section 3.
- Beast v0.5 beside them (section 4), read from the tag `beast-v0.5`: of 32 card kinds, 22 make Fright, none reads a
  thing at its nerve, 1 reads a thing past it (Duck), 4 read what is in the pen; of 10 trophies, 1 acts past the bar
  and 3 on a shut door.
- Eleven questions for the mechanic stage, `Q-threshold-1` to `Q-threshold-11` (section 5).

## Checks run

| Command (from the lane's root) | Exit |
|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research docs/yard/beast/research/threshold.md` | 0 |
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/beast/research` (12 files, 324 rows) | 0 |
| `python3 -B docs/yard/beast/research/entries/entries.py check docs/yard/beast/research/threshold.md` | 0 |
| `python3 -B yard/tools/research/titles.py check --dir docs/yard/beast/research docs/yard/beast/research/threshold.md` | 0 |

`belongs.py check` on the reader lists the works' own names, as research that names them to list them must. No SCP
entry is named (rule 12).

## Carried, dropped, not in hand

- **Carried:** capture.md whole. A work it read was read again only for its hang (Pokémon, Monster Hunter, Palworld,
  Library of Ruina), and the D2 table's last column says where.
- **Dropped:** nothing of round 1's.
- **The share count** (`docs/yard/research/reference-mechanic-share.md`) was read for its section 6, as the contract
  asks. It had no "Checked" section when this unit read it. LN189, added at 18:14 UTC, says the count is now made. This
  unit counts no Slay the Spire share again.

## Decisions

- **Monster Hunter is two rows.** Its capture (capture.md 2.4) and its status buildup are different kinds of bar, so
  each has its own row. Alternative: one row a work, as the contract's D2 says. Overrule: merge the two rows in section 3.
- **Slay the Spire and Darkest Dungeon are "other".** Slay the Spire's Mark pays out each time a card is played, not at
  a number, so its row is the kill as the bar (Fatal, Judgment). Darkest Dungeon's bar is on the player's own heroes.
  Neither counts toward the three a kind. Alternative: leave both out. Overrule: drop section 2.5 and its two rows.
- **Sekiro's hang is a sample.** No list of its skills with their words was reachable, so 18 pages from its wiki's
  search are counted and labelled a sample. Alternative: leave it uncounted. Overrule: strike the sample's numbers.
- **Common words are not match strings.** Infect, toxic, corrupted, Doom, End of Days, Hold Up, One More, Pacify and
  Tired would flag ordinary text, so the belongs rows give only specific strings and name the rest in the row's name.
  Alternative: list them. Overrule: add them to `belongs/threshold.json`.
- **No browser.** Every page answered through its API or a Wayback copy. The browser slot was free at 18:31 UTC.

## Done and open

**Done:**
- Read 14 works across 43 sources, counted each hang with its pool, and wrote the reader and its 23 belongs rows. All
  four checks pass.

**Open:**
- Final Fantasy VII Remake's ability pool has no denominator. Palworld's past-the-bar is not read. Darkest Dungeon's
  hang is not counted.
- No makers' talk was found on Doom, Weakness Break, Stagger Resist, posture or Mercy. The wikis' readings stand in.

## Hand-off to the join

### Findings
- Every bar is a moment that opens a choice: Persona 5's Hold Up offers three answers and Griftlands two. Beast v0.5's
  press offers held or shut (threshold.md section 1, finding 1; R17, R20, R25).
- A count that pays only at its bar makes the steps below it worth nothing. Magic added readings at one and three of
  ten for that reason. The hundred days read nothing before a hundred (finding 2; R8).
- Past the bar, stun-to-kill pays and capture and charm take the prize away. v0.5's panic is a price with no prize for
  stopping at the bar (finding 3; R22, R37, R38, R40).
- No work read lets a stopped foe stay stopped for free (finding 4; R11, R25, R31, R34, R37, R1).
- The share of a pool hung on a bar runs from 0 to 16.3%, and the thin ones hang the run on it instead. v0.5 holds no
  kind that reads a thing at its nerve (finding 5, section 4; R3, R13, R21, R27, R36).
- Two bars on one thing ask two decisions when each has its own way in (finding 6; R22, R23, R31, R37).
- D2 table: threshold.md section 3, 15 rows.

### Questions
- Q-threshold-1 (LN176, LN177): what reads the moment a thing reaches its nerve, runs in, or is shut in.
- Q-threshold-2 (LN170, LN173, LN174): what the player decides at the bar, and whether the press offers more answers.
- Q-threshold-3 (LN152 to LN154): what Fright past nerve does, with Duck standing.
- Q-threshold-4 (LN179, LN180): what brings a held thing back out, and whether it comes back stronger.
- Q-threshold-5 (LN171, LN172, LN7): readings below a hundred on the days.
- Q-threshold-6 (LN173, LN174): the pot as a second bar, an offer beside nerve.
- Q-threshold-7 (LN176): what a thing shut in gives back inside the fight.
- Q-threshold-8 (LN177): a weakness per thing.
- Q-threshold-9 (LN179, LN180): what a thing at its nerve does before the press, and a catch-now card.
- Q-threshold-10 (LN154): a thing that has burst once, easier or harder to bring back.
- Q-threshold-11 (LN175, LN176): Hype cards that read the bar.

### For later stages
- T3: the D2 table and section 4's v0.5 counts are a parts list for each count LN189 asks a draft to name.
- A3: the pool stage can hold a bar's hang by part, as section 3 counts it.
- A4: the things' classes could carry a weakness or a threshold that moves after a burst (Q-threshold-8, 10).
- T2: none.

### Not reached
- Bulbapedia: tried the page and its MediaWiki API, both 403 behind a bot check. Read the Wayback copies of 2026-12-11
  and 2026-12-06 instead; the browser was not needed.
- The MTG Wiki's own site: tried the page and its API, both 403. Read the Fandom MTG Wiki through its API instead.
- A separate Slay the Spire 2 wiki: answered "Not authorized". Read the official Slay the Spire Wiki's sequel
  namespace and data tables through its API instead.
- Sekiro's skills with their words: the Fandom wiki has no such list, and Fextralife's page names skills only. A browser
  would read the same pages, so 18 pages are counted as a sample.
- Final Fantasy VII Remake's ability pool: the tables did not parse into one list.
- Griftlands' Smith: the Battle Cards page lists none of his cards.
- Darkest Dungeon's trinkets, and what Palworld does at zero HP: not read.

### Asks filed
- none
