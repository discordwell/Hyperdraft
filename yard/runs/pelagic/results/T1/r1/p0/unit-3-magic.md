# T1 r1 p0, unit-3-magic: the report

Unit `magic` of the architect's plan, in the words lane, 2026-12-19.

## What was written

- `docs/yard/pelagic/research/magic.md`: the reader file (shape A). It holds the findings, the method, D3r (23 rules,
  LN2028's list first, each with where Magic states it, since when, the makers' reason read, and its Arena row), a
  summary of Arena's screens, D3s (11 mechanic rows over two sets), D3b (three rows), two copy checks, questions
  Q-magic-1 to Q-magic-9, Not reached, and 52 references.
- `docs/yard/pelagic/research/parity.json`: Arena's screens in shape J, 24 rows. Each row has affordances, words at
  rest, a tagged `serves`, its source by site and title, and the date read.
- `docs/yard/pelagic/research/belongs/magic.json`: 15 rows for Arena's own interface and look (kinds `interface`,
  `look`, `mechanic`), all under `a video game (Magic: The Gathering Arena)`, with `match: []`, a `look` line, and an
  `instead` that names the cues any game may use. There are no name rows.

## Checks run

- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/magic.md`: exit 0.
- `belongs.py lint` on a scratch copy with shape H's `own.txt` and this unit's file: exit 0 (15 rows). On the real
  folder: exit 0 (6 files, 128 rows).
- The parity load from the lane's `yard/` printed `[ 15, 24 ]`, so both tables load.
- An address scan (readers.py `addresses`) of the three files found none.
- `pnpm yard check --stage T1 --game pelagic` fails only because there is no `research.md`, which the join writes.
  The check wrote its verdict to the lane's scratch `checks/` folder.

## Decisions

- **The two sets: Lorwyn Eclipsed and Secrets of Strixhaven.** They are the two most recent Limited sets with
  designer handoffs. One has ten pairs, five of them typal, with hybrid at the joins. The other has five colleges, with
  fixers and converge at the joins. Between them they cover both kinds of joins. The alternative was Foundations or
  Bloomburrow: older, with ten pairs each, and closer to the norm. The evidence is in section 6's makers' reasons.
  Overrule by naming other sets; the scratch scripts rerun on any set code.
- **Third-party guides for the play screen.** Wizards' pages and the help centre describe no play screen in words.
  The MTG Arena Zone guides (2020 to 2022, through the Wayback Machine) and Draftsim (2025) do, and each row dates its
  sources. The alternative, reading screenshots, is barred by rule 8. Overrule with the browser on a page that shows
  the screen in words, if one is found.
- **Role rules for makers and readers.** The rules are written regular expressions over Scryfall's rules text, named
  in each D3s row's "How counted" cell. Readers come from Scryfall's keyword search where one exists. The alternative
  was reading every card by hand. Evidence: the rules are kept in the unit's scratch folder (`classify.py`). The ECL
  multicolour count uses Scryfall's own `c:m` (49), because my colour union counted seven two-faced cards that have
  one colour on each face. Overrule by recounting by hand.
- **No name row for anything Magic's.** The contract gives `magic` interface and look rows only. Sparky is written as
  a look row; its name row belongs to whichever unit holds a named AI opponent or Arena's names.

## Hand-off to the join

### Findings
- **Magic's rules on sight, and why they are as they are:** the How to Play page teaches what shows on the table, and
  leaves the stack, priority, several blockers, the hand limit and the empty library to the Comprehensive Rules
  [read: docs/yard/pelagic/research/magic.md, section 1]. Every big rules change read was made to fit a player's first
  instinct or to drop a rule that rarely came up: the stack in 1999, Magic 2010, mana burn, damage assignment order
  [read: docs/yard/pelagic/research/magic.md, section 3].
- **Arena keeps the rules and hides the waits:** it skips "priority passes in the least used cases", gives stops back
  by Full Control, steps and smart stops, smooths the best-of-one opening hand, and already has a button (Suggest
  Lands) that adds basic lands by colour [read: docs/yard/pelagic/research/magic.md, sections 1 and 4; parity.json].
- **The share (LN2013):** in both sets every mechanic but prepare has more cards that start it than cards that read
  it, and among commons from 1.4 to 14 times as many [read: docs/yard/pelagic/research/magic.md, section 5].
- **The joins (LN2014):** Lorwyn Eclipsed puts a hybrid common in every pair, has 10 hybrid uncommons and 16
  changelings, and gives one or two two-colour uncommons to each pair. Secrets of Strixhaven keeps five pairs, with 19
  fixers, 9 converge cards and 7 two-colour uncommons a college. A three-colour cycle the handoff planned is not in
  print [read: docs/yard/pelagic/research/magic.md, section 6].

### Copy checks
- Magic: The Gathering Arena, its play screen: rows magic-1 to magic-5, magic-8, magic-14 and magic-15.
- Magic: The Gathering, its turn and combat as rules: the standing Magic row (not this unit's), and magic-1 for Arena's
  look of the steps.

### Frames
- none

### Questions
- Q-magic-1 (LN2003, LN2028; T3): which rules a single fight keeps and which may go.
- Q-magic-2 (LN2028, LN2029; T3, T6): how the stack and priority show when only one side is a person.
- Q-magic-3 (B5.25-kind, LN2003; T2, T6): which of Arena's screens a roguelike keeps, changes or drops.
- Q-magic-4 (LN2005, LN2006, LN2030; T3, T6): what the owner's mana button does that Suggest Lands does not.
- Q-magic-5 (LN177, LN2013; T3): what share of a pool makes each mechanic, commons among them.
- Q-magic-6 (LN2014; T3, T4): which cards join the lines, and of what kind.
- Q-magic-7 (LN2003, LN2028; T3): which rule changes the fight takes as settled.
- Q-magic-8 (LN2004, LN2028; T3, T4): whether the opening hand gets help, and whether the player sees it.
- Q-magic-9 (LN2009; T6): which of Arena's pointer and key controls a phone's touch must replace.

### Kept words
- none

### Saved lists
- none

### For later stages
- T2: mark each of parity.json's 24 rows ours, changed or absent (DESIGN 6.6). The events row (a run that ends at a
  set number of wins or losses) and the Color Challenge are the nearest things Arena has to a run.
- T3: take D3r's rules and their reasons for the fight; D3s and D3b for the pool's share and joins; the deck builder's
  Suggest Lands row beside LN2006 and LN2030; the best-of-one hand rule beside LN2004.
- T4: D3s's commons per mechanic and D3b's joins, for the pool.
- T6: the seven play-screen rows; belongs magic-1 to magic-15 as Arena's own cues not to copy; Q-magic-9 for touch.
- A3: the belongs rows, for the check of the game's words. Also, for whoever holds Magic's names: Wizards lists a
  coming Magic set, "Nauctis: The Sunken Realm" (Scryfall's code NAU, release 2027-02-05, 24 cards listed on
  2026-12-19), a sunken world of Magic's own. Every name a later stage proposes for a deep-sea card game should be
  checked against it. This unit writes no name rows, so it is handed on [read: Scryfall's set list through its API,
  and Wizards' How to Play page's menu, 2026-12-19].

### Not reached
- Rosewater's "Mana Action" (2011): the page answered 404 at two addresses; the Wayback Machine's availability API
  holds no copy; the browser was not tried.
- The Arena forum post on best-of-one hands: the Wayback Machine's copy held no post body; the MTG Wiki's quote was
  used; the browser was not tried.
- The play screen's words at rest (life totals, library, graveyard) and the end screen's words: no page gives them in
  words. Pictures were barred (rule 8), and the browser was not tried because it would only show pictures.
- The makers' reasons for tapping, for a new creature's wait, for damage wearing off, and for Suggest Lands' totals:
  none read in any article or in the help centre.

### Asks filed
- none

## Done and open

Done: the three unit files above, checked by tags.py, the belongs lint (scratch and real), the parity load and an
address scan. Notes are in `run/notes/T1-r1p0-unit-3-magic.md`. Every late-note row, LN2001 to LN2035, was read at
the start, at each append to the notes, and before finishing.

Open: no screen of Arena was seen in play. The play screen's words at rest and the end screen are unread, and the
parity rows say so. The guides that describe the play screen date from 2020 to 2025, so later patches may have
changed details. Several rules in D3r have no makers' reason read, and their rows say "Not read". The D3s role rules
are regular expressions over rules text: they overcount where a broad pattern matches, and a hand count could move
them by a few cards.
