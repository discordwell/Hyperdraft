# T1 r1 p0, unit-3-growth: report

Unit `growth` of the architect's contract (LN76, LN218), in the words lane of `last-train`, 2026-12-13.

## What was done

- Wrote `docs/yard/last-train/research/growth.md`: for each reference where a played card leaves the draw, how it
  leaves, how many leave, what a shrinking deck does to a large deck, and the makers' reasons; the two bars (as played,
  as placed); the D3 table for ten games; 12 questions. Beast's six games' first five columns are cited from beast's D5,
  not read again.
- Wrote `docs/yard/last-train/research/belongs/growth.json`: 6 rows (Trains' title, its starter card names, its Waste
  rule; The Awakened One's rule; Inscryption's Starvation; Dominion's Island). Rows that `genre` had already written
  (Prince, Endless, The Awakened One's name, Wildfrost's recall) were left out so no match string is held twice.
- Counts made (scripts and fetched pages in this seat's scratch folder, not in the repository):
  - Slay the Spire: 105 of 300 class cards leave the draw when played (51 Powers, 54 exhaust themselves); 0 of 15
    starters, 5 of 76 commons, 52 of 140 uncommons, 48 of 69 rares.
  - An expert's 120 won A20 runs (30 a character, seeded draw from 1,432 wins): deck median 33, of which 11.5 leave
    (34%); bigger decks hold more leavers at the same share.
  - Monster Train: 147 of 249 clan cards leave when played (87 units, 60 Consume spells).
  - Dominion: 77 Durations, median $4; the four that stay all game cost $6 to $8.
  - Star Realms: 25 of 80 trade cards are bases; 15 scrap from hand or discard.
  - Wildfrost: 89 field cards and 21 Consume items of 171.

## Checks

- `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research docs/yard/last-train/research/growth.md`:
  exit 0 (131 blocks, 120 citations, nothing listed).
- `python3 -B yard/tools/research/belongs.py lint` on a scratch copy of `own.txt` and `growth.json` alone: exit 0;
  on the real folder (7 files, 284 rows at the last run): exit 0.
- The gate was not run: research.md is the join's, and without it the gate fails before it reads any reader.

## Hand-off to the join

### Findings
- The cards that leave the draw are the rarer ones: in Slay the Spire 0 of 15 starters, 5 of 76 commons, 52 of 140
  uncommons, 48 of 69 rares; in Monster Train 38%, 64% and 65% by rarity (growth.md 2.1, 3) [counted].
- A strong player's winning deck is large, and a third of it leaves when played: median 33 cards, 11.5 leave; bigger
  decks hold more leavers at the same share; Strikes and Defends cut to a median 2 to 5 (2.2) [counted].
- After its leavers are played, such a deck cycles about 21 cards, a pass of about 4 turns instead of 6.6 (2.3)
  [inferred].
- A piece that stays and acts every turn is priced at the top: Dominion's all-game Durations at $6 to $8 against a
  median $4; Prince weakened to $8 "how good playing the same card every turn turned out to be"; Mega Crit tuned down
  The Awakened One, which taxes Powers (2.4, 4) [read; counted].
- A placed piece is priced by a slot, a fight to survive or its payback; a played card by the draw it dilutes (9)
  [inferred].
- A destroyed base or stunned champion returns to the discard; a dead Monster Train unit is out for the battle unless
  Endless (3 of 87 units) or Reform (3, 5) [read; counted].
- Where nothing is reshuffled, the deck's size is the fight's fuel (Inscryption's Starvation); Aeon's End's no shuffle
  is for control, and its random turn order answered a game "too deterministic" (6, 7.2) [read].
- Trains runs opposite to LN218: building the board fills the deck with Waste (8) [read].

### Copy checks
- none (growth writes no shape G table)

### Frames
- none

### Questions
- Q-growth-1 (LN76, LN218; T3): what keeps a large deck worth building when installing thins every fight.
- Q-growth-2 (LN76, LN214; T3, T4): whether a starter card is worth installing.
- Q-growth-3 (LN76, LN214; T3, T4): what a card taken must beat as played and as installed.
- Q-growth-4 (LN76, LN214, LN218; T3): how deck size between fights and carriages inside one price each other.
- Q-growth-5 (LN218, LN219; T3): where a destroyed carriage's card goes.
- Q-growth-6 (LN212, LN215; T3, T4): what a card that acts every turn costs against a one-shot.
- Q-growth-7 (LN212, LN223, LN219; T3, A3): whether a foe taxes a train with many carriages, and how hard.
- Q-growth-8 (LN76, LN218; T3): what a combat looks like when the draw is nearly empty after many installs.
- Q-growth-9 (LN76, LN218; T3, T4): whether a take-out still earns its price.
- Q-growth-10 (LN214, LN224; T3): the player's way out of an install that turns bad, LN214 standing.
- Q-growth-11 (LN76, LN218, LN177; T4): whether the share of cards worth installing rises with rarity.
- Q-growth-12 (LN218; T3): whether any carriage pays by adding a dead card to the draw, as Trains' rails add Waste.

### Owner's names
- none

### For later stages
- T3: LN218's thinning is the in-fight shape of Slay the Spire's Powers and exhaust and Monster Train's units; price a
  carriage by its payback over the turns left and by the carriage cap, and decide where a destroyed carriage's card goes.
- T4: the references put leaving or staying cards mostly at uncommon and rare, none in Slay the Spire's starter.
- A3: a foe that taxes placed pieces (The Awakened One) was tuned down by its makers when it bit too hard.

### Not reached
- A Mega Crit statement on why a Power is played once per combat, or how exhaust was priced: tried web searches and
  Game Developer's 2018 article; none says it. Browser not tried (a question of a source's existence).
- Shiny Shoe's reason for floor capacity and the consume pile: tried web searches; PC Gamer's Monster Train 2 Q&A came
  back as navigation only; Digitally Downloaded's Q&A has no line on it. Browser not tried.
- Hisashi Hayashi's reason for Waste: tried web searches; no interview found.
- The Dominion Strategy Wiki's live pages: page and API gave a bot check, and so do the Wayback Machine's 2026 copies;
  its 2024 copies were read.
- A hosted copy of Aeon's End's rulebook: the request returned nothing; the game's wiki was read instead.
- Monster Train's base floor capacity: no wiki page; not needed for any count.
- Per-fight plays in Slay the Spire: the run files log decks, not plays.

### Asks filed
- none

## Done and open

**Done:** growth.md and belongs/growth.json written to the contract; tags and belongs lint clean; late notes LN209 to
LN225 read at start, at each notes append and before finishing (no new rows).

**Open:** the makers' reasons listed under Not reached; Hero Realms' market and starter values not read; the expert
sample is 120 of 1,432 wins, one player's; how many cards leave in one fight is not counted anywhere read.
