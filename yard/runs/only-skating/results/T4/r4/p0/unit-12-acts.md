# T4 r4 p0 unit-12-acts: the parties' fights and the Last Park

Unit `acts` of the architect's plan (`run/results/T4/r4/p0/architect.md`). Lane `yard-trunk-lanes/only-skating/gameplay`
at `16dda6b27`. Nothing is committed. Paths below are from the lane's root; a bare path is under
`yard/games/only-skating/`.

## What I built

| Path | What it is now |
|---|---|
| `content/act1.ts` | Act 1, and the builders every act shares. One case builder (`caseDefOf`) for all acts and the park. It gives each case its spot (`spotOf`: `mech.line` with `kinds`, the codex stars, the park), its way in (`lineOf`, LN548) and its marks. `actPackOf` moved here from `act2.ts`, so Act 1 is built the same way as Acts 2 and 3. `actNoOf` fights Act 4 as core's 3. The Provost's `example` flag is gone. |
| `content/act2.ts` | The Bought are keyed `bought` (LN550). Their act is `mark`, not round 1's pushed debt. The Huntsman's `net` takes 1 Grip instead of the line. The Cook's pot is 12, since `squeeze` is gone. |
| `content/act3.ts` | Every hit of the Oathless carries `oath`. Lord Alabaster's heave is a hit and Block 10, since `heave` is gone. *The Bailiffs* (a3-early) are three gods' Bailiffs. |
| `content/gods.ts` (new) | The four Bailiffs (`bailiffDefs`, `BAILIFF_OF`). Each has `mech.debt.god`, a Hook flagged `due-<kind>`, his god's name and his manner as a trait. The Carver's face hook is half again as hard. |
| `content/park.ts` (new) | The Last Park (`park()`, `PARK_ROOM`, `PARK_SEAM`). The room is Velvet in front (60 health; an offer that hands her Sign Here, and a shove) and two rails' Bailiffs (the park's 20 health and hook 3; the debt doubles the hook each turn). The Receiver has 8 times Lord Alabaster's health, and the line brings him in. The case wears all four kinds and the Ultimate bonus. |
| `test/acts.test.ts` | Rewritten (see Tests). |
| `test/park.test.ts` (new) | The park's case and foes, and the park fought directly. |
| `docs/yard/only-skating/story/synthesis.md` | 6.4 states the opening choice as built, in the words `test/story.test.ts` reads. 6.9 is marked built. Section 12 says Act 4 is built but not dealt, every fight's way in is placed, and the optional tricks wait. |

`bible/story.ts` needed no change. LN550's header count and the 7.2 quote were already mended at T2 round 5.

**Spots (LN616).** Every fight wears its shape's kind first (`SHAPE_KIND`). 33 of the page's 44 fights and bosses also
wear a second kind. Each act's shapes lean one way, so I chose the seconds to fill in the kinds the shapes miss. In
Acts 1 to 3, every kind is worn 4 to 9 times. Where the session attempt's simulation gave a fight a kind, that kind is
the second.

**Ways in (LN548).** All 45 cases open on their scene's first line. Scuff says hers. A zine note is narrated. Other
lines are said by a foe of the speaker's party, the one in the room where one stands. A named speaker carries the
cast's name, for example Sergeant Tolley.

The pack (`content/index.ts`) already adds `bailiffDefs()` and `park()`. The pack's own tests that read my exports pass:
`map`, `story`, `pack` and `game`, 140 tests.

## Tests

- `test/acts.test.ts`, data part (runs without the game):
  - the census of fifteen parties, and `missingAsks` with its break (polish removed; the Huntsman's room replaced);
  - `strayWords`: no foe says a word the modules lack, with a break (the Cook's `squeeze` planted);
  - LN550, the marks, the bosses' acts (with a break) and the growing acts;
  - the Bailiffs' gods, coin and traits;
  - the spots: shape first, more than half wear two, every act wears every kind, codex stars. Break: `spotOf` throws on a wrong first kind and on a repeated kind;
  - the ways in: `silentOpens` with a break, the speaker rules and the named speakers;
  - the optional tricks are not placed, with an `it.todo` for them.
- `test/acts.test.ts`, engine part: each party's act planted once in its own fight, and the stage line at a fight's
  start.
- `test/park.test.ts`:
  - the case and room, the spot and the opening;
  - each foe's role, Velvet's health and moves, the Receiver as the run's largest foe, the rails' face;
  - `PARK_SEAM`;
  - engine: the board, the rails' hook 3 and then 6, and the Receiver at his health when Velvet is hit at 1.

At this head, 37 of the 38 acts tests and all 14 park tests pass. The Levy engine test waits on
`mechanics/line/ride.ts` `lineBeforeBlock` calling `foesBeforeBlock`: a `loot` hit takes no coin yet.

The gate run in the lane (`pnpm yard check --stage T4 --game only-skating`, last run after my changes):
`content.board-ways`, `content.map-made`, `content.card-words`, `mechanic.*`, `page.look-alike` and
`research.names-list` pass. `engine.promise-examples` fails on promises 24, 47 and 49. Those are the debt-hub unit's,
not this unit's.

## Carried from round 1's result, and dropped

- **Carried:** the party census and its break, the bosses' acts that take health, the growing acts shown round by round,
  and each party's act planted in its own fight. The foes' numbers are as T5 left them.
- **Dropped:**
  - the tests of the bail, the line lost to the net, the pushed debt, Dues by party and `role: "bailiff"`, since those rules are gone;
  - the `example` flag, `squeeze` and `heave`;
  - round 1's T5 history comments, where the number they explained stands unchanged.

## Decisions made where the owner might have been asked

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| The second kind of a spot is chosen to fill in the kinds the act's shapes miss | a fixed second kind for each shape | Act 1's shapes are 15 of 18 Hands or grind, so a fixed rule leaves spin and flip rare there | edit `SPOT_KINDS` in `content/act1.ts` |
| The codex stars are each act's hard fight that every page holds, and one pool fight from the act's second half | the codex attempt's road positions 5 and 8 | the map is not a line, so road positions do not apply | edit `STARS` |
| *The Bailiffs* are the Scab's, the Catch's and the Kick's | all four gods | the debt sizes a Bailiff the case placed as Sign Here's walk-in, which is the Catch's size, so the Carver's "half again" trait would be false there | add `BAILIFF_OF.spin` once the debt sizes a placed Bailiff by his own god |
| Velvet's offer is the gods' Sign Here (draw 2, the Catch's Bailiff walks in) | an offer move with no rule | synthesis 2.10: "her own moves are offers and a small hit"; a move that does nothing is a turn idle (LN74) | change Velvet's cycle in `content/park.ts` |
| The Receiver has 8 times Lord Alabaster's health (1000) | the session attempt's 9,000 at its own scale | that attempt proposed "about eight times an Act 3 boss's health" | `RECEIVER_HP` |
| The rails' Bailiff has a flat face, and the debt doubles his hook | a doubling pattern in the content | the debt already doubles every Bailiff by `dues` (`mechanics/debt/bailiff.ts`), and two mechanisms for one rule would compound | n/a |
| The fights' optional tricks are not placed | place core optional steps now | core fills an optional step only through its own end-turn spend (`:opt`), which this game's line never makes. A step placed now would stand on the screen and never fill | build the line's fill (Open 1) and place them |
| A fight's line is said by a foe of the speaker's party, carrying the cast's name, and the pack's people are unchanged | a person speaker (`person_<role>`) | the pack's `PEOPLE` holds only the map's and the seams' speakers | n/a |
| The park's case stands as core's Act 3 | leave it out of the content | the plan's encounter count and the tests read it, and core's `ActNo` is 1 to 3 (ask `T2-fourth-act`) | n/a |

## Asks: answer lines for the integrator

- `T7-act-seams`: answered. Each act's closing and the next act's opening are placed by `content/map.ts` `SEAM_SCENES`
  through `content/index.ts` `withSeams`. Act 3 closes on *One Session*.
- `T7-act3-ending`: waits on `T2-fourth-act`. The run's ending is Act 4's (`a4-down`, `a4-free`, `a4-page`), and a won
  run ends on Act 3's closing until the map deals the park (LN634).

## Open

1. **LN548's optional tricks are not placed.** The bible has 14. The contract change they need is:
   - a case's trick in line terms, for example `CaseLine.trick?: { kind: Kind; count: number }`;
   - the line, at a landing whose bar holds the trick, fills the case's optional step with core's `fill` (`on: "optional"`).

   With that change, each fight's `OptionalStepDef` can be placed with the bible's name and pay. That includes the two
   tips (LN549).
2. **The debt sizes a Bailiff that the case placed as Sign Here's walk-in, the Catch's size**
   (`mechanics/debt/bailiff.ts` `firstHitOf`). A placed Carver's Bailiff would lose his half again. a3-early leaves him
   out until the walk-in size takes the Bailiff's own god.
3. **9 of the 45 ways in are longer than core's 12-word line** (`content.ts` lint 20, the shell's `CAPTION_WORDS`): 13 to
   19 words, on `a1-pilgrims`, `a1-knees`, `a1-hung`, `a1-bells`, `a1-walker`, `a1-marble`, `a2-seal`, `a3-seen` and
   `a4-park`. They are the bible's words, unchanged. T2 can trim them, or the stage can wrap them.
4. **Act 4 is not dealt** until ask `T2-fourth-act` gives core a fourth act. The park is fought only in tests.
5. **Five new foe names are not yet searched** with `yard/tools/research/names.py`: Bailiff on the Rails and the four
   "<god>'s Bailiff". The pool unit was writing `docs/yard/only-skating/research/names/searched.json` at the time, and
   that file is not in my paths.
6. **The Levy engine test** waits on `foesBeforeBlock` being wired into `lineBeforeBlock` (line-ride and line-foes).
7. **Two more hard fights and the Lantern Men** wait on ask `T3-page-adds`, as the architect planned.
