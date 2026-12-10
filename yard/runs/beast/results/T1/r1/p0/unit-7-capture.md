# T1 r1 p0, unit-7-capture: how a fight ends in a cage

Unit `capture` of the architect's split, stage T1 (research) of `beast`, words lane. Paths written:
`docs/yard/beast/research/capture.md` and `docs/yard/beast/research/belongs/capture.json`, plus this report and
`run/notes/T1-r1p0-unit-7-capture.md`.

## What was done

- **capture.md.** 20 works read for what is scarce, what a capture costs, what a caught thing gives back, and how
  failure, escape or breach works (section 2), each with its reason (L80). Sources are named by site and title, 41
  rows, R1 to R41, none addressed.
- **One card pool.** Magic's imprison effects counted through Scryfall's search API on 2026-12-10, nine queries
  with their counts (section 3): 150 cards hold a thing until their holder leaves play. Hearthstone's Dormant and
  Freeze read.
- **Typology.** Seven kinds of capture decision, marked over the 20 works and counted (section 4): conversion is
  the commonest main mark (9), escape and breach the most often present (12, tied with conversion).
- **Nearest deckbuilders.** delve's `deckbuilders.md` cited by path for its eighteen games, Wildfrost's Snow and
  Griftlands' negotiation. Capture angle added for Library of Ruina, Lobotomy Corporation, Cult of the Lamb and
  Inscryption (section 5).
- **Copy checks.** One line per nearest work's capture mechanic, plus the standing check against Slay the Spire's
  turn (section 6), each a `mechanic` row in `belongs/capture.json`.
- **What a cage fight needs** (section 7): a win without hit points at zero, a reason not to overkill, a price per
  attempt, a hold that can fail on screen, an escape route the player can close, what the run keeps, one idea per
  enemy.
- **belongs/capture.json.** 37 rows: 21 mechanic rows (no match strings) and 16 name, brand, character, phrase or
  interface rows with match strings. Two rows go beyond the brief: the patent-litigated "throw an item at a
  creature in an open world" (capture-2) and the Pokémon slogan (capture-24).

## The gate, for this unit's part

The gate's words: every claim tagged read, counted, inferred or judged; 40 references with no stops.

- **Every claim tagged.** `python3 tools/tags.py capture.md` exits 0: no untagged block, no unresolved
  citation, no address. A probe planted a bad own id (R77) and a bad path-form id
  (`docs/yard/delve/research/deckbuilders.md R999`) in memory; both came back unresolved, so the zero is real.
- **40 references.** The `look` unit's; nothing here.
- **Belongs.** `python3 tools/belongs.py lint` exits 0 (2 files, 75 rows, at 04:20 UTC).

No code was written, so no test is owed. No defect was found.

## Decisions

- **The Wayback Machine, not the browser, for Bulbapedia and BoardGameGeek.** Bulbapedia's page and API gave 403
  behind a bot check; BoardGameGeek's XML API gave 401 (it needs a registered application) and its pages 403. The
  Wayback Machine's availability API, one of rule 9's routes, returned copies (Bulbapedia 2026-12-06; the
  BoardGameGeek pages 2026-10-03 to 2026-12-08), so the browser lock was never taken. Alternative: take the lock
  and read the live pages in the browser. Overrule: a later round reads them with the browser.
- **Horrified from its rulebook.** No Wikipedia article; the publisher's rulebook was read as a PDF lending copy
  on a public library's site. Alternative: BoardGameGeek's files (API refused). Overrule: replace R38 with the
  publisher's own copy.
- **The typology marks are my reading.** The counts in section 4 count my marks, tagged so. Alternative: two
  readers mark and reconcile. Overrule: re-mark the table; the counts are a script over it.
- **Lobotomy Corporation's names are left to `genre`.** Its rows here are mechanic rows only, so no match string
  can clash with genre's owner wording in lint. Alternative: list "qliphoth" and the box names here. Overrule: add
  them to `belongs/genre.json`.
- **Two rows beyond the brief** (capture-2, the patent-litigated thrown-item catch; capture-24, the slogan). A
  cage game's comedy and capture could drift onto either. Alternative: leave both to `format`. Overrule: delete
  the rows.

## Late notes (as read at 04:20 UTC: LN6 to LN12)

- LN6 taken: the whole file reads caging as the Beast's verb; nothing proposes killing.
- LN7 taken as input: the hundred days sits in the typology as "hold for a time" and as a fork; the format itself
  is `format`'s.
- LN8 taken: findings 4 and section 7 turn "lock everything up" into holds that pay and can breach.
- LN9 taken: section 7's "what the run keeps" is the roguelike's between-fight layer.
- LN10 not mine: ability seeds from the videos are `format`'s.
- LN11 not mine: tone is `comedy`'s; this file proposes no lines.
- LN12 taken: (3) is section 7 and finding 2; (1) and (4) by naming works only to list them, with belongs rows and
  no real target; (2) is `licence`'s.

## Hand-off to the join

### Findings

- **How far to push**: a cage game needs a reason not to overkill; Pokémon loses a knocked-out target, Cassette
  Beasts protects it during the attempt [read: capture R1, R2, R5, R8].
- **Win without hit points at zero**: Horrified's six monster mats use no kill verb; Undertale spares; Library of
  Ruina's Stagger is a second bar [read: capture R16, R24, R38; counted: capture R38].
- **The hold that can fail, on screen**: shakes, a tug, rifts, a holder that can be broken [read: capture R1, R12,
  R15, R30].
- **Holding costs and breaches**: Lobotomy Corporation and Cult of the Lamb make held things the income and the
  threat [read: capture R21, R23, R26, R28].
- **Caught-into-card is a copy check**: Inscryption's camera and Library of Ruina's books [read: capture R24, R29].
- **The thrown-item catch is in court**: Nintendo and The Pokémon Company v. Palworld's maker [read: capture R3].
- **Magic's hold tied to its holder**: 150 cards; the cleanest breakable cage in cards [counted: capture R30].

### Frames

- none

### For later stages

- T2: a room lit up when its last ghost is caught, and a running tally of damage caused, are two ways a catch reads
  as a beat [read: capture R12, R14].
- T3: start from "the fight is won when every enemy is held"; say how overkill is prevented; check each draft
  against `belongs/capture.json`'s mechanic rows; keep the cage a card in a turn, not a thrown item in a field
  [inferred: capture §7; read: capture R3].
- T4: the hold tied to a holder card is the cheapest breakable cage; a caught enemy that becomes a card is the
  copy check against Inscryption and Library of Ruina [inferred: capture R24, R29, R30].
- T6: a cage's state must read at a glance, as a containment unit shows its counter and a ball shakes [read:
  capture R1, R23].
- W1: the wiki states each cage's rule and odds exactly; Palworld shows a number below the real chance, a gap a
  wiki would have to explain [read: capture R4].

### Forks

- Chance or condition opens the cage: odds that rise as the target weakens (Pokémon, Cassette Beasts) or a
  per-enemy task (Undertale, Horrified); settled by T3's worked encounters.
- What a caught enemy becomes: a card, a cage that pays and can breach, or both; settled by T3 against the copy
  checks and `house`'s engine costs.
- What wears an enemy down: hit points with a protected floor, a second meter, or tasks alone; settled by T3.
- The hundred days as a hold for a time: per enemy or across the run; settled with `format`'s reading and
  `house`'s two variants.

### Disagreements

- none

### Not reached

- Bulbapedia, catch rate: tried the page (403), its API (403), then the Wayback Machine's API, which gave a
  2026-12-06 copy, read; browser not needed.
- BoardGameGeek, five games: tried the pages (403), the XML API (401, needs a registered application), then the
  Wayback Machine, which gave each publisher's description, read; full rules of Pandemic, Arkham Horror and Eldritch
  Horror not read there.
- Monster Hunter Wiki (Fandom): no capture page by search or title; item guide and skill pages read; the exact
  capture threshold not found.
- English Wikipedia's API: 429 for a while; plain pages read for Arkham Horror and the Pokémon pages.
- Eldritch Horror's gate rules and Palworld's party and base limits: not read.

### Asks filed

- none

## What is done and what is open

**Done:** `capture.md` and `belongs/capture.json` as above; tags clean; lint clean.

**Open:** `universal monsters` and any Lobotomy Corporation or Inscryption names other units list may need one
owner wording when the join lints all files together. Monster Hunter's capture threshold, Eldritch Horror's gate
rules and Palworld's limits are not read.
