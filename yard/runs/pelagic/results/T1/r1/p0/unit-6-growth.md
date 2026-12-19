# T1 r1 p0, unit-6-growth: a growing deck when the deck holds its own mana

Unit `growth` of the architect's plan, stage T1 (research) of `pelagic`, round 1. Written in the words lane. It answers
LN76 beside LN2004, LN2005, LN2008 and LN2031. Files:

- `docs/yard/pelagic/research/growth.md`: the reader (shape A). Beast's six games, with only the columns beast's D5
  lacks read again; Magic's Limited; Shandalar; Forge's Adventure mode; Hearthstone's Dungeon Run; Path of Champions;
  Eternal's Forge and Gauntlet; Star Realms, Hero Realms and Ascension. The D6 table (15 rows), LN76 with sources in
  the deck, basic sources pulled in (LN2005), rewards that lean (LN2008, LN2031), four copy checks, ten questions and
  23 references (R1 to R24; R12 was dropped as unused and its id left empty).
- `docs/yard/pelagic/research/belongs/growth.json`: 16 rows (shape B). Name rows for Dominion, Star Realms, Hero
  Realms, Ascension and Dicey Dungeons, the works shape B gives this unit. Mechanic and phrase rows only for works
  another unit holds (Hearthstone, Eternal, Inscryption, Shandalar, Legends of Runeterra, Slay the Spire, Monster
  Train), under shape B's fixed owner strings.

## Checks run

- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/growth.md`:
  exit 0, 162 blocks, 185 citations, nothing listed.
- `belongs.py lint` on growth.json alone, with shape H's `own.txt`, in scratch: exit 0, 16 rows. On the real folder
  (kin.json and growth.json, 47 rows): exit 0. Owner strings match kin's for the shared works.
- No address, host or home path in either file or in the notes (grep and tags.py's own address reader).
- The gate, `pnpm yard check --stage T1 --game pelagic` in the lane, fails with "examined 0: docs/yard/pelagic/research
  holds no research.md". research.md is the join's.
- No browser and no server started.

## Hand-off to the join

### Findings
- Every game whose deck holds its sources sets a floor under the deck's size: Limited and Forge's Adventure 40,
  Eternal a third of the deck as power, Shandalar 25, 30, 35 or 40 by difficulty. Most give the basic source for
  nothing. Shandalar alone sells basic lands, 20 gold at a town's par rate [read: growth.md R8, R9, R10, R13, R15].
- Magic's makers raised Constructed's floor to sixty and capped copies at four to stop degenerate decks, and left
  Limited at forty. Four copies give "some consistency" without a card "always drawn every game" [read: growth.md
  R16].
- With sources in the deck, a spell added past a Limited deck's 23rd brings about three quarters of a source with it,
  or cuts a spell [inferred: growth.md section 3.2, 17 lands over 23 spells].
- Shandalar prices a thin deck by copies: one copy under 20 cards, two under 40, three under 60, four from 60. No other
  game read ties copies to deck size [read: growth.md R9; inferred: growth.md sections 3 to 6].
- The starters of the games with sources in the deck are weak by design and their makers say so: Shandalar's
  "might not work well together", Dungeon Run's "a little under powered", Ascension's advice to banish the starter
  [read: growth.md R9, R2, R18].
- The deckbuilders keep a better basic source always on sale (Silver and Gold, Mystic, Explorer, Fire Gems), so a
  reward's bar is a spell's [read: growth.md R17, R18, R20, R21; inferred: growth.md section 8.2].
- The single-player roguelikes lock offers to a class, clan or faction (Slay the Spire, Monster Train, Eternal's
  Forge). None read grows a second colour from offers during a run [read: growth.md R22, R23, R8; inferred:
  growth.md section 10].
- Dungeon Run alone leans by what the deck took: a themed bucket taken comes "slightly more likely" after, to "help
  you build the deck" [read: growth.md R1, R2]. Forge's reward data can filter to the player's colours, and none of
  its 465 enemies' rewards uses it [counted: growth.md section 4.2, enemies.json at its 2026-11-28 commit].
- Where colours are open, the place leans and not the deck: Shandalar's towns and Forge's shops sell by the land
  around them [read: growth.md R9, R13].
- LN2031's "never to nothing" has no exact match among the games read: every lock offers nothing outside it, and
  every open game leans by nothing or by place [inferred: growth.md section 10].

### Copy checks
- Dominion: Copper, Silver and Gold from a basic supply beside a starter of seven Coppers (growth-2).
- Hearthstone's Dungeon Run: three bundles of three from twelve themed class buckets, a bucket taken coming more often
  (growth-8).
- Eternal's Forge: one of three until locked to two factions, then power added by the game (growth-9).
- Inscryption: a side deck of free resource cards drawn by choice (growth-10).

### Frames
none

### Questions
- Q-growth-1 (LN76, LN2004; T3): how weak the starter is beside its first rewards, and whether it is meant to be
  replaced.
- Q-growth-2 (LN76, LN2005, LN2030; T3): what a card taken must beat when a share of the deck is sources.
- Q-growth-3 (LN2005, LN2030; T3): whether pulling a basic source in, or taking one out, costs anything.
- Q-growth-4 (LN2008, LN2031; T3, A3): how the deck's colours steer rewards, and where a second colour comes from.
- Q-growth-5 (LN2006, LN2023, LN2030; T3): how the deck's size between fights prices the button's answer.
- Q-growth-6 (LN76, LN2005; T3): whether there is a minimum deck, and what fills a deck below it.
- Q-growth-7 (LN76; T3, T4): whether the copies allowed depend on the deck's size.
- Q-growth-8 (LN2008, LN2031; T3, A3): whether a better source is always on offer beside the basic one.
- Q-growth-9 (LN2031; T3): whether and how often a reward offers a colour the deck does not hold.
- Q-growth-10 (LN2004, LN2005; T3): whether the starter holds its own sources or the button supplies them.

### Kept words
none

### Saved lists
none

### For later stages
- T3: the reward lean (LN2008, LN2031) has no reference that matches it; Dungeon Run's bucket weight is the nearest
  lean by what the deck took, Shandalar's towns the nearest open one (growth.md section 10).
- T3: a free basic source sets the bar for every source a reward offers; every game read with sources in the deck
  sets a floor and fills a short deck itself (growth.md sections 8 and 9).
- T3: the button's answer (LN2030) moves with deck size; a thin deck keeps its share of sources only by shedding
  sources (growth.md section 8.1), which the mana reader's formulas price.
- T4, A3: Shandalar's copies by deck size and Magic's four-copy reason are the read reasons for any copy limit
  (growth.md sections 3.1 and 4.1).
- A3: the makers' reasons are few; take Kosak's, Rosewater's, Felder's and Gary's, and treat the rest as not reached.

### Not reached
- Wildfrost's offers: tried the Wildfrost Wiki's page and its API (a bot check each), the Wayback Machine's
  availability API (no copy) and the Steam store's appdetails (no rule on offers). The browser was not tried: one cell
  of beast's game.
- Dicey Dungeons' offers: the Dicey Dungeons Wiki's pages by API hold the table in a module and no rule on what a
  character finds. The browser was not tried, for the same reason.
- Shandalar's FAQ on GameFAQs: the page gave 403; its Wayback Machine copy was read instead.
- A maker's reason for free basic lands in Limited, for Slay the Spire's and Monster Train's locked rewards, and for
  Eternal's Forge adding power: web searches for interviews and designer columns found none.

### Asks filed
none

## Decisions

- **Beast's D5 is cited for the six games' starters, bars and removal, not read again.** Alternative: re-read each
  game. Evidence: the architect's rule 2 and the unit's "Reads first"; beast's rows are cited by path in the D6 table.
  Overrule: a later round re-reads those columns.
- **Wildfrost's and Dicey Dungeons' offer columns are left "not reached" without the browser.** Alternative: take the
  browser slot. Evidence: the page and API both failed; the columns are one cell each of games beast already read, and
  no question turns on them. Overrule: a round runs the browser through the lock for those two pages.
- **Dominion's and Ascension's name rows carry no one-word match string; they are checked by eye.** Alternative: match
  "dominion" and "ascension" with a `common` field. Evidence: both are dictionary words a deep-sea game may use for
  other ends; the rows give a `look` line instead. Overrule: add the strings with `common`.
- **For works kin or foe holds, only mechanic and phrase rows, with match [].** Alternative: name rows for them too.
  Evidence: shape B's partition; kin's file holds their name rows under the same owner strings. Overrule: the join
  moves rows.
- **R12 was dropped as unused and its id left empty.** Alternative: renumber R13 to R24. Evidence: ids are stable and
  cited across the file. Overrule: renumber at the join.

## Done

The reader and the belongs file above, checked by tags.py and belongs.py lint. The notes are in
`run/notes/T1-r1p0-unit-6-growth.md`.

## Open

- Wildfrost's and Dicey Dungeons' offer columns (not reached).
- The makers' reasons for free basic sources, class-locked rewards and Eternal's Forge's added power (none found).
- The gate waits on research.md, the join's.
