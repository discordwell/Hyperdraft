# T1 r1 p0, unit-3-genre: the roguelike deckbuilder and the chain turn

Unit `genre` of the architect's plan. Lane: words, at `4f39e6467`. Paths written:

- `docs/yard/only-skating/research/genre.md`
- `docs/yard/only-skating/research/belongs/genre.json` (40 rows)

Scratch (fetched pages, API output, search results, the belongs generator):
`yard-trunk-lanes/only-skating/scratch/T1/r1/p0/unit-3-genre/`.

## Checks

| Check | Result |
|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/genre.md` | exit 0; 107 blocks, 215 citations, nothing listed |
| `belongs.py lint` on a scratch folder holding own.txt and genre.json alone | exit 0, 40 rows |
| `belongs.py lint --dir docs/yard/only-skating/research` | exit 0, 6 files, 274 rows |
| `pnpm yard check --stage T1 --game only-skating` | research.tags fail: no research.md yet (the join writes it) |

No titles file: the unit's catalogues are short lists, held as belongs rows.

## Done

- D2e: last-train's 13 rows of the kind, each with what a skating turn changes.
- D2: ten chain deckbuilders, each with its makers' reason or a "not found":
  - the Silent and the Watcher;
  - Balatro, Fights in Tight Spaces, Neon White, Cobalt Core and Shogun Showdown;
  - Hearthstone's Combo and Magic's storm;
  - Grab Your Deck.
- D2s: Steam searched by tag and term. Nine rows: four skating card games and five sports deckbuilders.
- D3: beast's six games with the chain column added, then five chain games.
- The LN177 share: cited for Slay the Spire, counted for Balatro and Fights in Tight Spaces.
- Seven copy checks and 14 questions.
- Filed `T1-cite-carry`, an ask to the harness (below).

## Hand-off to the join

### Findings

- The nearest work is Grab Your Deck, a skating deckbuilder released on 2026-11-11 [read: genre R27, R28]:
  - cards fuse into named tricks, and manual or grind links raise the multiplier;
  - a balance meter of ten pips is spent with each trick;
  - a bail keeps a quarter of the line;
  - stickers change the scoring, and a run is three cities with a boss in each.

  Skate Summer (tabletop, 2022) already lays a line of tricks on a balance track, landed or bailed [read: genre
  R31]. Section 1.
- The founder's combo scores base times multiplier, the same shape as Balatro's chips times mult. Balatro's maker
  says he could swap "chips" for "points" [read: genre R2, R5, R25]. Sections 1 and 7.
- Where the player chooses when to cash a chain, something can break it [read: genre R10, R25, R28, R31]:
  - Fights in Tight Spaces cashes with End Combo cards and loses combo when the agent moves;
  - the founder's series cashes on landing;
  - Grab Your Deck keeps a quarter on a bail, and Skate Summer loses half.
- Most chains end with the turn. Three chains read here carry on: the Watcher's stance, and Balatro's Ride the Bus and
  Obelisk [read: genre R6, R12, R23].
- The makers cap long chains or answer them [read: genre R19, R22, R24]:
  - Time Eater ends the turn at 12 cards, Normality allows 3 and Velvet Choker 6;
  - Mega Crit keeps infinites rare;
  - Rosewater calls storm "probably the most broken mechanic";
  - McCall nerfs combo decks that become popular.
- A thin deck finds its chain more often: Balatro's 40-card deck, the Watcher's slimmed infinite, Cobalt Core's loop at
  10 cards. A large deck stays worth building where the chain's multipliers sit outside the deck, as jokers, relics or
  stickers do [read: genre R4, R5, R23, R27]. Whether a repeat decays (the founder's series, Obelisk) or pays (Grab
  Your Deck) decides which deck wins [inferred: genre section 1]. Section 5.
- Share of each pool that acts on its chain [counted: genre section 6]:
  - Balatro: 95 of 150 jokers (63.3%);
  - the Watcher: 24 of 75 cards (32.0%);
  - Fights in Tight Spaces: 32 of 141 card pages (22.7%);
  - the Silent's shivs: 6.7% strict, sitting on counters that many other cards read.

### Copy checks

- Grab Your Deck: the nearest work (genre-22, -23, -24, -40).
- Skate Summer: a line of trick cards on a balance track, landed or bailed (genre-25, -26).
- Balatro: a count multiplied at the cash-in, with jokers outside the deck (genre-5, -6, -7).
- Fights in Tight Spaces: combo built by hits, lost by moving, cashed by finishers (genre-8, -9).
- Neon White: a card is a gun, or is discarded for a move (genre-10, -11, -12).
- The Silent's chain: Shivs and cards-played counters (genre-2, -4).
- The Watcher's chain: stances (genre-3).

### Frames

None. Frames are not this unit's.

### Questions

- Q-genre-1 (LN258, LN263, B5.25-kind; T3): what a chain risks and what a bail costs.
- Q-genre-2 (LN76; T3, T4): what a trick card taken must beat when the turn is a chain.
- Q-genre-3 (LN76, LN177; T3): whether a repeated trick decays or pays.
- Q-genre-4 (LN177; T3, A3): what share of the pool acts on the line, through which counters.
- Q-genre-5 (LN76; T3, A3): whether the chain's multipliers live in the deck or outside it.
- Q-genre-6 (LN259, LN260, LN261; T3): what a pursuer does to a line in progress, and whether its intent shows it.
- Q-genre-7 (LN258, LN263; T3): whether a chain ends with the turn.
- Q-genre-8 (LN263, LN264; T3): whether the 720 is a mark the turn's count crosses.
- Q-genre-9 (B5.25-kind; T2, T3): what keeps only-skating from reading as Grab Your Deck.
- Q-genre-10 (B5.25-kind; T3): what keeps the score from reading as Balatro's chips times mult.
- Q-genre-11 (B5.25-kind; T3): what keeps the turn from reading as Fights in Tight Spaces.
- Q-genre-12 (B5.25-kind, LN258; T2, T6): how the kind's screens hold a skating turn.
- Q-genre-13 (B5.25-kind, LN258; T3): whether the skater moves in the fight, and what a move costs the chain.
- Q-genre-14 (L80, LN76; T3, A3): how rare a line that never ends should be.

### Kept words

- genre-17 `hearthstone`. It is a dictionary word, but in a card game about skating in a grim far future it names
  Blizzard's card game. No other single dictionary word is a match string. Dominion (genre-37) is checked by eye, with
  `match: []`.

### Saved lists

None.

### For later stages

- T2: check the game against Grab Your Deck and Skate Summer before choosing the run and the screens. The kind expects
  a map of chosen stops, and skating offers sessions at spots (D2e).
- T3: decide what breaks a line (pursuers, moves, balance), whether a chain outlives the turn, and whether repeats
  decay. Where the line's multipliers live decides LN76 (section 5).
- T4: a starter trick is weak when reward tricks beat it in a line. No starter read is a chain by itself (D3).
- T6: the line and its count are a fourth place on the fight screen, beside the piles (D2e).
- A3: chain share in the references: Balatro 63.3% of jokers, the Watcher 32.0% of cards, Fights in Tight Spaces 22.7%
  of card pages, the Silent's shivs 6.7% strict (section 6).

### Not reached

- BoardGameGeek: its XML API answered 401, because it now needs a registered token. The search page answered with a
  browser challenge. Headless Chromium, run in the machine's browser slot through `lock.ts --browser`, stayed on the
  challenge for all six queries.
- A Mega Crit reason for the stances and the Shivs, a Blizzard reason for Combo, and a Balatro reason for chips times
  mult: none found.
- Grab Your Deck's reviews: the reviews endpoint redirected to the store's front page.
- 16 of the 157 card pages that the Fights in Tight Spaces wiki's Cards page links do not exist.
- The Epic Games Store's Fights in Tight Spaces article answered 403.
- Hearthstone's Wild list of Combo cards was not counted.

### Asks filed

- `T1-cite-carry` (to harness). tags.py carries a bracket's source across ";" even when the next segment opens with a
  new tag word. In `[read: <path>, section 2; read R25]`, R25 is resolved against the other file, with no fault shown
  when that file also has an R25. This unit had 14 such brackets. tags.py caught only the 2 whose ids the other file
  lacked. All 14 are now split into separate brackets.

## Decisions

- **D2s holds every skating card game found, plus four sports deckbuilders.** There are 48 games under Steam's Sports
  and Roguelike Deckbuilder tags, and 144 under Sports and Deckbuilding.
  - Chosen: the four most-reviewed of those sports games: Golfie, NUTMEG!, Clutchtime and Squiggle Football. Mark Out!
    is added as a card game made of a sport's moves.
  - Alternative: a row for each of the 48.
  - Evidence: most of the 48 are unreleased or show no review count (R29, R30). None of the sports games chains moves
    within a turn.
  - Overrule: add rows from `steam/search.json` and `steam/details.json` in the scratch folder.
- **Grab Your Deck and Skate Summer get copy checks and belongs rows held by genre.** The architect's list did not
  name them.
  - Evidence: shape B gives genre "any sports deckbuilder it finds". Both games are the nearest works to the theme's
  verb.
  - Overrule: the join may move the rows to `skate`.
- **The founder's combo arithmetic is read here from one page of the Tony Hawk's Games Wiki (R25, R26).** It is used
  only to compare the combo with Balatro's score. No founder row is written.
  - Alternative: leave the comparison to the founder unit.
  - Evidence: rule 2 asks for claims from this unit's own reading.
  - Overrule: cite the founder's file in place of R25 at the join.
- **No belongs row matches a common word.** These are rows with `match: []`: Kickflip, the trick-named tabletop game;
  Dominion; and the mechanic rows, among them Fights in Tight Spaces' momentum. NUTMEG! is matched by its subtitle.
  - Evidence: own.txt and the rule against single dictionary words; "momentum" and "kickflip" are words a skating game
    uses freely.

## Late notes

18 rows, LN257 to LN274, unchanged at the last read.
