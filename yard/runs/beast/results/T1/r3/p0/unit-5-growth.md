# T1 r3 p0, unit-5-growth: how a growing deck is made worth it (LN76)

Unit `growth` of the architect's contract (`run/results/T1/r3/p0/architect.md`, unit 5), in the words lane of `beast`.

## Paths written

- `docs/yard/beast/research/growth.md`: the reader (shape A), sections 1 to 10, Not reached, References R1 to R20.
- `docs/yard/beast/research/belongs/growth.json`: ten belongs rows (shape B), `growth-1` to `growth-10`.
- This report and `run/notes/T1-r3p0-unit-5-growth.md`.

Nothing else was written. Every fetched page, PDF and working script is in the seat's scratch folder.

## What the reader finds

- Every reference starter is a floor that most reward cards clear. Of Slay the Spire's 76 class commons (the wiki's
  Cards table, Slay the Spire 1 only, read 2026-12-12), 39 do more of a Strike's or Defend's job with no condition,
  6 do the same plus a rider, 15 do a job no starter card does, and none is a bare Strike or Defend. Every card is
  listed by bucket, so the count can be done again.
- One maker said why a start is kept weak. Dicey Dungeons' Witch began with six useful spells, players did not
  replace them, and Cavanagh cut her start to two and made the found spells stronger (Game Developer, 2018).
- Where a hand is drawn, a card costs the draws it dilutes, and each game holds a means to shed cards. Slay the Spire
  prices removal above a common card (75 against 45 to 55 gold).
- Harder tiers make the starter heavier: Ascension 10's unremovable curse (made unremovable, then Ethereal, by Mega
  Crit's patches 17 and 18) and Monster Train's Covenant ranks (starter copies and Deadweight, 15 to 22 cards).
- Beast v0.5 has Dicey Dungeons' shape and Slay the Spire's prices. Its hand of half the deck makes a card's presence
  cost nothing (synthesis 2.2, 14.9), yet its shop sells a take-out at 15 (+5) above a common card at 10
  (`content/index.ts` at `beast-v0.5`).
- Ten questions for the mechanic stage, `Q-growth-1` to `Q-growth-10`.

## Checks run, with exit codes

- `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research docs/yard/beast/research/growth.md`: exit 0
  (119 blocks, 85 citations, nothing listed). A copy with a planted untagged line and `[read R99]` was refused,
  exit 1, with both listed.
- `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/beast/research`: exit 0 (11 files, 301 rows at the
  last run, with the other units' files as they stood).
- `python3 -B docs/yard/beast/research/entries/entries.py check growth.md`: exit 0. The reader names no SCP entry.
- `pnpm yard check --stage T1 --game beast` in the lane's `yard/`: pass, `research.tags` examined 1419. It does not yet
  read `growth.md`: research.md's table names it only after the join's step 2.

## Carried and dropped

- Carried: the shop prices, reward odds and skip rates of `docs/yard/research/spire-economy.md` sections 6 to 9 and
  the A20 starters of `reference-spikes.md` section 3, cited by path; delve's Wildfrost readings (R60, R63). Round 1's
  readers are untouched.
- Dropped: nothing of round 1 or round 2 bears on growth; this reader is new.

## Decisions

- **D1. Six games, not five.** The brief asks for Slay the Spire, Dominion, Monster Train, Wildfrost and one of four.
  I read Dicey Dungeons as that one, because a game with no draw is the nearest kin to v0.5's hand of half the deck. I
  added Inscryption for its side deck, which keeps the free weak cards out of the deck. Alternative: Balatro or
  Griftlands. Evidence: section 6 and section 7. Overrule: drop section 7 and `growth-10`.
- **D2. The commons are bucketed by my rule.** A common counts as "more" when it beats a Strike's 6 damage or a
  Defend's 5 Block per card and per energy, or levels on one and beats on the other, with no condition; 0 energy
  counts as more per energy. Alternative: per energy only, which would move the 0-energy cards from "less" to "more".
  Evidence: section 2.2's lists. Overrule: recount with another rule from the same lists.
- **D3. Two relic names are checked by eye.** "Empty cage" and "smiling mask" are ordinary phrases in a cage game
  with a grinning host, so `growth-2` has no match strings and a `look` line. Alternative: match strings, which would
  flag ordinary prose. Overrule: add them to `growth-2`'s `match`.
- **D4. New owner strings for Monster Train and Wildfrost.** Both appear only inside look-26's combined owner string.
  A row about one game uses `a video game (Monster Train)` and `a video game (Wildfrost)`. The names `monster train`
  and `wildfrost` stay look-26's match strings and are not added again. Overrule: rewrite the owner strings.
- **D5. v0.5's prices are read from one file outside the architect's piece table.** `yard/games/beast/content/index.ts`
  at the tag holds the shop's card and take-out prices that `Q-growth-4` rests on. Alternative: the synthesis alone,
  which gives no prices. Overrule: drop section 9's price bullet and `Q-growth-4`.

## Done and open

**Done:** the reader and its belongs rows, to the contract's shapes A, B, D5 and E; the checks above.

**Open:**
- No Mega Crit or Shiny Shoe statement of why their starters are weak, or why removal and Covenant weight are priced
  as they are, was found ("Not reached"). The reasons in the D5 table for those two games are read from patch
  history and tables and marked inferred.
- `growth.md` is read by the gate only after the join adds it to research.md's table.

## Hand-off to the join

### Findings
- Starters are floors: 39 of 76 Slay the Spire commons do more of a starter card's job unconditionally, and none is a
  bare Strike or Defend [counted: growth 2.2, over R2].
- A weak start is kept so found cards replace it: Dicey Dungeons' Witch went from six starting spells to two [read:
  growth R19].
- A drawn hand prices a card by dilution, and each game holds a take-out; Slay the Spire's costs more than a common
  [read: growth R3; inferred: growth 1].
- Harder tiers add weight to the starter: Ascension 10's curse and Monster Train's Covenant [read: growth R4, R5, R13].
- Beast v0.5 prices a take-out above a card in a hand where size costs nothing [read: growth section 9, from beast-v0.5].
- D5 table: `growth.md` section 8.

### Questions
- Q-growth-1 (LN76, LN77): what a card taken costs, and must beat, when it costs no draws.
- Q-growth-2 (LN76, LN77): which starter card is the weak one rewards clear.
- Q-growth-3 (LN75, LN76): what makes a large deck worth building when every card comes round every two turns.
- Q-growth-4 (LN77): what a take-out buys when a card's presence costs nothing.
- Q-growth-5 (LN75, LN76): whether Loud alone makes a player turn a card down.
- Q-growth-6 (LN76, LN176, LN177): whether the starter should lack the makers of the core counts.
- Q-growth-7 (LN76): whether Hard can make the starter heavier when a dead card costs nothing.
- Q-growth-8 (LN76): whether a skipped reward should pay.
- Q-growth-9 (LN76): the pen's answer to the "equipment problem" of a set that meets every room alike.
- Q-growth-10 (LN76, LN77): how plain the starter must be for a found card to replace it.

### For later stages
- T3: questions Q-growth-1 to Q-growth-10. Under LN75 a thin deck being stronger is no fault. The first five turn on
  2.2's hand rule, which removed what the references charge for growth.
- A3: the D5 table's "what a card taken must beat" column, beside section 2.2's buckets, when the pool's commons are
  set against the starter.
- A4: none.
- T2: none.

### Not reached
- A Mega Crit statement on why starters are weak or removal costs what it does: tried a web search for interviews,
  the GDC 2019 slides, Neowsletter 27, and a Giovannetti podcast page. No browser: no page failed, and no source was
  found to fetch.
- The Dominion Strategy Wiki: the page and its API returned a bot check. Wayback copies of Chapel, Estate and Copper
  were read instead; the Trashing page's copy timed out.
- A Shiny Shoe statement on the Covenant's added cards: tried a web search; none found.

### Asks filed
- none
