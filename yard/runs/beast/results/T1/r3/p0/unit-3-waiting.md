# T1 r3 p0, unit-3-waiting: how reference games price waiting

Unit `waiting` of the architect's contract (unit 3), for LN179, LN180 and LN188 (3)(c), in the words lane of `beast`,
2026-12-12.

## What I wrote

- `docs/yard/beast/research/waiting.md`: a reader of shape A. Eight games, five of them deckbuilders (Slay the Spire,
  Monster Train, Wildfrost, Inscryption, Griftlands; with Darkest Dungeon, Hearthstone and Pokémon). Slay the Spire
  first, every way it prices a safe player: foes that grow, Statuses that clog, the last bosses against loops,
  healing taken out. Darkest Dungeon's stall penalty read whole, with its makers' patch notes from 2015 to 2018. A
  table of how each game prices a held foe (section 6), the theme's own formats and v0.5's held door beside them
  (section 7), the D3 table (15 rows: 14 reference rows and a v0.5 row) and the D3s count, 12 questions, 53
  references.
- `docs/yard/beast/research/belongs/waiting.json`: 10 rows (shape B). Mechanic rows for Darkest Dungeon's stall
  penalty, Inscryption's Starvation, Griftlands' Impatience, Hearthstone's Fatigue, Monster Train's Relentless boss
  and Slay the Spire's last bosses against loops. Name rows for Darkest Dungeon, Griftlands, Hearthstone and three
  Slay the Spire names (Corrupt Heart, Beat of Death, Time Eater). I dropped my row for Wildfrost's Snow after the
  `depth` unit wrote its own (depth-5, depth-6).

Nothing of round 1 was rewritten. No picture was fetched. No SCP entry is named.

## Checks, with exit codes

- `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research docs/yard/beast/research/waiting.md`: exit 0,
  with 118 blocks, 145 citations and nothing listed.
- A plant on a scratch copy of the folder (an untagged line, a host, `[read R999]`): all three listed, exit 1.
- `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/beast/research`: exit 0. At my last run it read 10 files and 291
  rows, with the other units' files in place.
- `python3 -B docs/yard/beast/research/entries/entries.py check docs/yard/beast/research/waiting.md`: exit 0.
- `pnpm yard check --stage T1 --game beast` in the lane: pass, examined 1419. It does not read `waiting.md` until the
  join adds the file to research.md's table.
- I checked both files for addresses and for forum account names: none.

## Hand-off to the join

### Findings

- **No game read here lets a safe player wait for free:** all eight put a price on waiting, using six of the
  contract's kinds and one other kind. Six of the eight use two kinds or more [counted: waiting D3s, section 8.2].
- **The reference game uses foes that grow:** 8 of its 10 boss fights and 5 of its 10 elites hurt more as the fight
  runs. The Heart gains 50 Strength on turn 16. Its makers removed in-combat healing from random cards and named slow,
  grindy optimal lines as what they most wanted to remove [counted and read: waiting sections 2.1, 2.4].
- **Every reference hold breaks by itself:** Darkest Dungeon's stun leaves a resist, Wildfrost caps a boss at one
  Snow, Monster Train's bosses cannot be Rooted, Hearthstone's Freeze lasts one attack, and Pokémon's sleep and
  freeze end by turns or by chance. No game read here charges a hold a flat cost each turn, as v0.5's rattle does
  [read and inferred: waiting section 6].
- **Holds were cut after players stalled with them:** this happened in Darkest Dungeon in 2015 and 2018, in
  Wildfrost after its demo, and in Pokémon across its generations. The Pokémon competitive players also added a
  Sleep Clause [read: waiting section 1].
- **Players hate a price that hits a player who was not waiting:** examples are Darkest Dungeon's misfires and its
  hidden counter, Inscryption's Starvation and Griftlands' Impatience [read: waiting sections 3.3, 4.3, 4.4].
- **The theme's formats put a price on staying:** in "Every day you last, paid" each day costs the room an item
  [read: format R14, R30, through waiting section 7].
- **v0.5's held door rewards waiting instead of pricing it:** it costs a flat 1, 2 or 4 bars a turn, and each bar
  taken chalks a day toward the lock at a hundred [read and inferred: waiting section 7].

### Questions

- Q-waiting-1 (LN179, LN180): what the held door costs the longer it is held.
- Q-waiting-2 (LN171, LN179, LN7): what feeds the days if waiting is not to pay, with the hundred kept as given.
- Q-waiting-3 (L75, LN180): which price kinds are open under L75.
- Q-waiting-4 (LN179, LN12 (3)): which price fits a cage: the hold, the room, or the Beast.
- Q-waiting-5 (LN180): what the loose things do while the door is held.
- Q-waiting-6 (LN180, LN154): how the price tells a player who waits from one who cannot finish yet, without
  becoming a fight the player cannot leave.
- Q-waiting-7 (LN172, LN180): how the wait's price is shown before it bites.
- Q-waiting-8 (LN180): how the harness's players name and report the safest slow line.
- Q-waiting-9 (LN176, LN177): whether the cards that act on the pen should include cards that answer the price.
- Q-waiting-10 (LN179): whether the hand can clog when a hand is half the deck and every card is free.
- Q-waiting-11 (L76, LN7): whether a lock at a hundred days counts as a payment for lingering.
- Q-waiting-12 (LN180, LN19): what, in the theme, presses the Beast to finish.

### For later stages

- T3: D3, D3s, the hold table (section 6) and the twelve questions. Take the makers' reasons, not their numbers
  (L80). Darkest Dungeon's definition of a stalling round (foes left, damaging acts) is a model for LN180's measure.
- T3: the mechanic rows in `belongs/waiting.json` are copy checks. The stall penalty, Starvation, Impatience,
  Fatigue and Relentless are each one game's own.
- A3 and A4: a price on waiting that sits on the things and the room needs things that grow or a room that worsens.
  That is content work, the way Slay the Spire puts its price into its foes and statuses (section 2).
- T2: Darkest Dungeon tells its price in its fiction (the heroes grow uneasy, and the noise draws more foes).
  Q-waiting-12 asks what plays that part in beast.
- Every stage (B5.26-licence): the wiki text quoted in `waiting.md` is under each wiki's own licence and stays in
  the research as cited quotation. The game takes no wording from it.

### Not reached

- Steam's review API (`appreviews`): every call redirected to the store's front page, under filter all, recent and
  updated, with each parameter given. The store page itself answered. I read players' words from each game's own
  community discussions through their search, so the browser was not needed.
- Reddit's search JSON returned 403. I did not try it in the browser because the forums answered.
- Bulbapedia's page and API both returned 403. The Wayback Machine's availability API returned copies, which I
  read.
- On the Wildfrost Wiki (Fandom), the "Counter" and "Battle" pages do not exist. I took the waves from delve's
  research instead.
- The Hearthstone Wiki cites a source for its Fatigue story (its reference 5). I did not open that source, so the
  story is cited as the wiki tells it.

### Asks filed

- none

## Decisions

- **D1. Players' words came from each game's forums, not store reviews.** Steam's review API redirected. Alternative:
  read store reviews in the browser. Evidence: the Not reached list. Overrule: ask for a browser pass over the store
  reviews.
- **D2. The eight games.** Each has its own price and its own players' talk about it. I left out Balatro (it has no
  foe to wait on), Library of Ruina (`capture.md` read it) and Into the Breach (its clock is Monster Train's kind).
  Alternative: swap any of these in. Overrule: name the game to add.
- **D3. I put Darkest Dungeon's stress penalty under "other", not "a rising cost".** The stress comes once, after
  three rounds; the reinforcements are counted under "foes grow". Alternative: "a rising cost". Overrule: change the
  row's kind and the D3s count.
- **D4. A v0.5 row sits in D3 and in the hold table for comparison, and D3s leaves it out.** Alternative: keep v0.5
  in prose only. Overrule: delete the two rows.
- **D5. For Pokémon, the players' words are the Smogon Sleep Clause,** a rule the players wrote themselves, rather
  than a forum quote. Overrule: ask for a forum quote.
- **D6. Common words get no match string.** Starvation, Impatience, Fatigue, Snow and Freeze are common English, so
  they get mechanic rows with no match strings. Only the titles and Slay the Spire's three boss and power names get
  name rows. Overrule: add the words as match strings.

## Done and open

**Done:** `waiting.md` and `belongs/waiting.json` are written to the contract, and every check named above passes.

**Open:**
- The join still has to add `waiting` to research.md's table and copy the twelve Q ids into section 10.6.
- Store reviews were not read; the forums stood in for them.
