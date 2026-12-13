# T1 r1 p0, unit-1-genre: the kind, placed pieces, two-use cards

Unit `genre` of the architect's split, stage T1 (research) of `last-train`, round 1. Lane: words. Written 2026-12-13.

## Paths written

- `docs/yard/last-train/research/genre.md`: the reader (shape A), sections 1 to 7, Not reached, References R1 to R47.
- `docs/yard/last-train/research/belongs/genre.json`: 50 rows (shape B), ids genre-1 to genre-50.

Nothing else in the lane. Notes: `run/notes/T1-r1p0-unit-1-genre.md`. Fetched pages, scripts and counts are in this
seat's scratch folder (`pnpm yard stage scratch T1 --game last-train --round r1 --part p0 --seat unit-1-genre`).

## Checks run

| Command (from the lane's root) | Result |
|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research docs/yard/last-train/research/genre.md` | exit 0; 98 blocks, 181 citations, nothing listed |
| `python3 -B yard/tools/research/belongs.py lint --dir <scratch copy holding own.txt and genre.json>` | exit 0; 50 rows |
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/last-train/research` | exit 0; 7 files, 284 rows at the last run |

The gate (`research.tags`) reads research.md, which is the join's; it is not run here.

## Hand-off to the join

### Findings
- The reference game already has an install: a Power is played once a combat and stays. 51 of 300 cards; none
  common; 19 act every turn by themselves; every Form costs 3 and is rare (genre.md 1, 3.1).
- Every game read prices a staying piece by something other than its one-shot rate: Monster Train by floor room
  (Cooke's quote), Slay the Spire by rarity and a dead turn, Dominion by coin raised in testing (Prince 6 to 8,
  Hireling first at 7), Star Realms by answers (Kastle) (genre.md 5).
- Placed pieces leave the draw in every game read; destroyed ones return through the discard pile (Star Realms, Hero
  Realms) or are gone for the fight (Monster Train's consume pile) (genre.md 1, 3.2).
- The kind's foes answer placed pieces: outposts and guards first, Aeon's End's nemesis against prepped spells, any hit
  destroys a Cobalt Core drone, Slay the Spire's boss against Powers (genre.md 1, 3.2).
- Two-use cards keep both uses live by a floor and a trade; Imperial Settlers (build or raze) is the nearest to
  play-or-install; no source counts how often the second use is taken (genre.md 4).
- Monster Train is the nearest work: a train in Hell, cards placed that fight alone, and Monster Train 2's rooms are
  "installed on a floor" (genre.md 1, 6).
- Cobalt Core's drone turn (after the player's, left to right) is the nearest firing order; its Heat has the shape of
  the owner's Runaway Boiler (genre.md 1, 6).
- A train could lose four things the kind expects: a chosen route with stops shown, the hand as the main decision, a
  full hand each turn, every threat shown before it lands (genre.md 2).

### Copy checks
- Monster Train and Monster Train 2: genre-9, genre-17.
- Slay the Spire's Powers: genre-7.
- Star Realms' bases: genre-19.
- Cobalt Core: genre-32.
- Dominion's Prince (added; the nearest card that turns another card into an every-turn piece): genre-29.

### Frames
none

### Questions
- Q-genre-1 (LN214, LN212; T3): what a card is worth played and installed so both stay live.
- Q-genre-2 (LN212, LN214, LN215; T3): what installing costs.
- Q-genre-3 (LN212, LN215; T3, A3): an every-turn carriage priced against an event or static one.
- Q-genre-4 (LN219, LN217, LN218; T3): where a destroyed carriage's card goes; whether a carriage can be taken back.
- Q-genre-5 (LN219, LN212; T3): which foes are built against a full train.
- Q-genre-6 (LN214, LN222, LN219; T2, T6): what the kind's screens need beside a train.
- Q-genre-7 (B5.25-kind, LN213; T2): how the run keeps a chosen route on a railway.
- Q-genre-8 (B5.25-kind, LN214, LN215; T2, T3, T6): what keeps last-train from reading as Monster Train.
- Q-genre-9 (LN216, LN217; T3): the Runaway Boiler against Cobalt Core's Heat, owner's words kept.
- Q-genre-10 (LN223, LN212; T3, A3): how rare a self-playing train is, and how it is reached.
- Q-genre-11 (LN215; T3): at which point of the turn carriages act.
- Q-genre-12 (LN218, LN214; T3, T4): what a full hand costs once the deck is thin.

### Owner's names
none checked here (the owner's names are the rails, underworld and cows units'). The owner's Runaway Boiler is
reported as a fact against Cobalt Core's Heat, not renamed (Q-genre-9).

### For later stages
- T2: Monster Train is the copy check to beat (genre-9, genre-17); keep the kind's chosen route visible ahead.
- T3: price every-turn carriages with a reason, as each maker did (genre.md 5); decide where a destroyed carriage's card
  goes; Runaway Boiler against Cobalt Core's Heat.
- T4: Slay the Spire puts no every-turn piece at common and every 3-cost Power at rare (genre.md 3.1).
- T6: the train takes the hero's place in the kind's left-right layout; the intent must name a carriage.
- A3: Mega Crit keeps a deck that plays itself rare because "It makes the actual playing of the game trivial".

### Not reached
- Makers' reasons for Hero Realms' champions, Ascension's constructs, Cobalt Core's drones, Wildfrost's clunkers,
  Monster Train 2's rooms: tried web search: no designer statement; Monster Train's GDC postmortem is behind a login.
- Monster Train's base floor capacity: tried the Fandom wiki's page and search API, the Monster Train 2 wiki's API:
  not stated.
- How often players take a card's second use: tried a search for Twilight Struggle's share: no count anywhere read.
- The wikis on one shared wiki host (Slay the Spire, Cobalt Core, Monster Train 2): page and API answered 403; read on Fandom,
  Miraheze and the Wayback Machine instead; browser not used.
- The DominionStrategy Wiki: page and API answer a bot check; read through the Wayback Machine's 2024 copies.

### Asks filed
none

## Done and open

**Done:** genre.md with D1e (13 rows), the Powers count (51 Powers by class), D1 (15 rows), D1d (12 rows), the makers'
reasons, 5 copy checks and 12 questions; belongs/genre.json with 50 rows; tags.py and the belongs lint pass.

**Open:** the makers' reasons and the figures listed under Not reached. research.md and the gate are the join's.
