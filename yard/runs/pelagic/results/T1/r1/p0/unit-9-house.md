# T1 r1 p0, unit-9-house: the engine, what binds, and the yard's own names

Stage T1, research, game `pelagic`, unit `house` of the architect's plan, 2026-12-19. Lane: the words lane, read at
`afd7a92af`. No web reading, by the brief.

## What I wrote

| Path (from the lane's root) | What it holds |
|---|---|
| `docs/yard/pelagic/research/engine-costs.md` | D8's table K1 to K13, each sized from the code; the engine's delta since only-skating's account at `4f39e6467`; the search probe's numbers; the Python prior art; the harness checks that will read the fight, by limit id; nine questions |
| `docs/yard/pelagic/research/what-binds.md` | Every-game rows that bear on pelagic, with the 38 added since only-skating's account; Pelagic's rows LN2001 to LN2035 and where each is placed; the yard's spent stories, turns and looks; shape G copy checks; contradictions and forks; seven questions |
| `docs/yard/pelagic/research/engine/probe-search-{four-dollars,beast,delve,last-train,only-skating}.json` | Delve's search probe, run unchanged at `afd7a92af` on dev seeds, Hard, a wide beam of 50, one worker slot |
| `docs/yard/pelagic/research/belongs/house.json` | 61 rows for the yard's own six games' names, places, cast, mechanics and frames; each `instead` says a reuse is a choice |
| `docs/yard/pelagic/research/belongs/own.txt` | Shape H, as the architect gave it |

Checks: `tags.py` exits 0 on both reader files; `belongs.py lint` exits 0 on this unit's files alone and on the folder's
seven belongs files together (194 rows); `pnpm yard ledger check` ok, writing nothing.

## Hand-off to the join

### Findings
- The engine is a Slay the Spire chassis. A Magic-like fight lands on it in three sizes: module-only (sources and spells
  in one deck, colours and a pool that empties, creatures that stay, attacks, blocks against shown intents, sources
  added and removed between fights, the button); a small core change (a foe's hidden hand, offers weighted to the deck,
  an energy pool read from sources); a large one (blocks chosen after the foe declares, any answer in the foe's turn)
  [inferred: engine-costs.md section 3, K1 to K13].
- Nothing the player does can happen in the foe's turn: `cannotPlay` refuses, and `endTurn` runs the foes' turn whole.
  So instant speed, the stack and priority have no place in core today [read: engine-costs.md finding 2].
- `hasEnergyPool` reads only `economy.energy > 0`, so a game whose energy comes only from sources draws no energy
  counter; `rollOffer` draws at even odds within a rarity, so rewards cannot lean to the deck's colours without a core
  weight [read: engine-costs.md findings 6 and 7].
- The search changed after `4f39e6467`, so delve's probe was run again on the five built games. No decision hit the
  cap. The median decision made 110 to 243 engine calls on four games and 3,918 on Her Mark; the wide beam beat the
  default in 1% to 9% of searches [counted: engine-costs.md section 4, R16].
- The cap counts nodes, not engine calls. Unbounded, as the probe runs it, Her Mark's search passed the limit
  `search.decision-steps` in 220 of 2,008 decisions (the costliest 6,921,634 engine calls, 148 s, 28 plays at the
  root); the other four games passed it in none. A Magic-like hand has more plays at the root, so a pelagic pack will
  lean on that bound [counted: engine-costs.md section 4, against `yard/harness/targets.ts`; inferred: K1 to K4].
- The harness reads the fight by check and limit id (engine-costs.md section 6). `pace.*`, `bold.goes-off` and
  `bold.big-turn` are read by no check [counted: grep over `yard/harness/checks`].
- Magic's rules were built once in this repository, in Python, at about nine thousand lines, the stack and priority more
  than half of it; the repository's mana base picker takes the land count as given [counted: engine-costs.md section 5].
- Pelagic has eight ledger rows (LN2001 to LN2008, each held by a judge) and 27 late notes in no ledger row; LN2009 to
  LN2018 are every-game rows; LN2019 to LN2021 are set aside by LN2022 [counted: what-binds.md finding 1, section 2].
- The every-game rows grew from 253 to 291 since only-skating's account, none removed, five changed [counted:
  what-binds.md finding 2].
- The yard has spent the sea once (Mothlight, at its surface by night) and the deep in names three times (Only
  Skating's Deep End, Everybody Back In's Deep Cells, Her Mark's Diver and Deep Shift) [read: what-binds.md finding 3,
  section 4].
- LN412 loosens names in words for every game; LN2003, LN2026 and LN2027 take none of Magic's names for Pelagic. The
  reading taken: the later, narrower rows hold for Magic here [judged: what-binds.md section 5 item 1].

### Copy checks
- Mothlight: the sea, its creatures and night water; Pelagic goes down, names its own creatures and places, and grows
  its turn from the board (house-37, house-38, house-43).
- Last Train: cards that stay and fire by themselves; an act between fights that sets the deck; Pelagic's creatures act
  only when named, and its between-fights act sets mana (house-50, house-52).
- The King Below: a descent and things that stay and act; Pelagic's deep is water, not a king's country (house-13,
  house-18).
- Only Skating: "deep" for the goal and a turn's end that decides; Pelagic's deepest place has its own name and its
  fight is decided over turns (house-55, house-58).
- Everybody Back In: "deep" and foes held on a board; Pelagic's foes are fought through (house-31).
- Her Mark: a foe named the Diver who shields a boss; a diver is the sea's (house-12, house-61).

### Frames
none

### Questions
- Q-house-1 (LN2028, LN2029; T3): blocks against shown intents in the payload, or inside the foe's turn.
- Q-house-2 (LN2028; T3): which answers at instant speed are kept, and how each is armed.
- Q-house-3 (LN2029, L8; T3, T5): a foe's deck, its hand hidden from the search, and what the screen shows of it.
- Q-house-4 (LN2003, LN2027; T3, T4): mana as core's energy read from sources, or the module's pool by colour.
- Q-house-5 (LN2008, LN2031; T3, A3): the weight each offer gets from the deck's colours, tied to the seed.
- Q-house-6 (LN2005, LN2006, LN2030; T3, T7): adding, removing and the button as hub offers, and their screens.
- Q-house-7 (LN2029, L8; T3, A4): what a boss takes when every attack is blocked.
- Q-house-8 (LN2028; T3, A2): how the payload's seeds and growth keep attacks and blocks inside the search's cost.
- Q-house-9 (LN2033, LN2035; T6, T7): whether the look fills the shell's 3D renderer slot.
- Q-house-10 (LN2002, B5.16-own-turn; T2): how the way down differs from the King Below's dig.
- Q-house-11 (LN2028, B5.16-own-turn; T3): a board of creatures against cars and a course that fire by themselves.
- Q-house-12 (LN2002, LN2027; T2): which sea creatures and places Pelagic names, kept from Mothlight's and the Deep End.
- Q-house-13 (L7, LN2003; T3): the fight's life as the run's health, told to a Magic player.
- Q-house-14 (LN2005, LN324; T3): whether a free source and the button are offers the taking-everything check reads.
- Q-house-15 (LN2011, LN238; T3, T4): which words are keywords, and which synergies stay unnamed.
- Q-house-16 (LN2025, LN2034; T6): which look carries the deep away from Mothlight's and Last Train's nights.

### Kept words
none

### Saved lists
none

### For later stages
- T2: a way down that is not the King Below's dig; sea creatures and places named Pelagic's own; a deepest place that
  is not the Deep End; every name held to `belongs/*.json` (what-binds.md sections 4 and 5).
- T3: say which foe is built first and why; how blocks are made; which answers are kept and armed; whether energy is
  core's or the module's; keep a free source and the button out of the taking-everything check's offers
  (engine-costs.md section 7, what-binds.md section 5).
- T4: a foe's hidden hand, offers weighted by colour, and any choice inside the foe's turn are asks to the harness when
  a draft takes them (engine-costs.md K4, K5, K6, K10).
- T6: measure the look away from Mothlight's night sea and Last Train's coloured nights; the shell's cinema route has a
  renderer slot three games fill (engine-costs.md K13, what-binds.md section 4).
- A2: the probe's wide measure on T4's pack tests the beam on a turn of attacks and blocks, and reads how often
  `search.decision-steps` stops a decision (engine-costs.md section 4).
- A3: the reward lean needs a weight `rollOffer` does not have (engine-costs.md finding 7).

### Not reached
- The web: not tried, by the brief (the house reads the repository only).
- A Magic-like turn in the yard: none exists to probe; section 4's numbers are the built games'.
- The Python engine, the harness's checks and the shell's cinema route: read by their code, not run or drawn.
- The yard's looks: read in their style packets' words, not measured.

### Asks filed
none

## Decisions

- **The probe was run on the five built games, not on a pelagic pack.** Alternative: wait for a pack. Evidence: pelagic
  has no pack at T1, and D11 asks for the probe when the search changed. Overrule: A2 runs it on T4's pack.
- **No ask was filed for the search's cost on Her Mark.** Alternative: ask the harness to bound chance searches by
  nodes. Evidence: `T2Params.maxSteps` and the limit `search.decision-steps` already bound a decision on the measuring
  rungs; the probe runs without them by design. Overrule: the join files one if A2 finds the bound stops too many
  decisions.
- **No core ask was filed.** Alternative: file asks for K4b, K5, K6, K10 and `hasEnergyPool` now. Evidence: each turns on
  T3's design (which foe, which blocks, which pool); the architect places them at T3 and T4. Overrule: the join files
  them.
- **The yard's own names already in only-skating's belongs file were carried over and checked against each game's
  files, and Mothlight's, Last Train's and Only Skating's were read from their games.** Alternative: cite only-skating's
  rows. Evidence: belongs lint needs this folder's rows; each match string was found in its game's files or the docs.
  Overrule: the join merges rows.
- **One-word names that are dictionary words got a `look` line, not a match string.** Alternative: match them with
  `common`. Evidence: Harrow, Diver, Daisy, Clinker, Scuff, Wheels and Nibs are in the dictionary and a deep-sea game
  may use them otherwise. Overrule: add them with `common`.
- **The Deep Shift was added as house-61, after the others.** Alternative: renumber. Evidence: the copy-check table
  cites the earlier ids. Overrule: renumber at the join.

## Done

The two readers, the five probe outputs, the belongs rows and own.txt, checked as above. Notes:
`run/notes/T1-r1p0-unit-9-house.md`.

## Open

- The gate waits on research.md, the join's.
- K4's second way and K5 (choices inside the foe's turn) are sized L with no design to size against; T3 settles them.
