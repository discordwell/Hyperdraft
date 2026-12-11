# T4 r1 p0 unit-6-map: Act 1's pieces on the Site's plan

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). I wrote only my three paths. Nothing is committed.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/content/fights.ts` | Act 1's 25 pieces as `PIECES`, one row each: key, bible scene, kind on the plan, things, hiders. From them: `CASES`, `FLAGS`, `LOOSE`, `HARD`, `COLD_OPENS`, `BOSS`, `OWN_ROWS`, `FOLLOWS`, `casesOf`, `hidersOf`, `HOST`. Each case's name, way in and way out come from `bible/story.ts`. |
| `yard/games/beast/content/map.ts` | `PLAN`, synthesis 10.6's `MapRules` as written; `SCENES` from the bible by row; `PEOPLE`, the speakers of those scenes. |
| `yard/games/beast/test/map.test.ts` | 19 tests and one expected failure (`it.fails`) for `T3-map-rules` (2). Runs in about 0.4 s. |

**The cases.** Every case has `beats: []` and is won by clearing the room. Every room is built from the eight things.
The eight measured fights use keys.ts `fightId`, with the things and tiers that keys.ts writes. The coat rack and
*A Thousand Crates* list their hiding chair in `mech.pen.hides` (enemy ids). Unknown rooms hold one or two small
things. The middle room and the guard post have `opening: null`, because their row scene says the way in. A case
gets `told` only when its way out is the Beast's own line.

**The plan.**
- 11 rows, `width: [3, 4]`.
- `through` rows: `open` 0, `middle` 5, `post` 9. `beforeLast`: `rest` and `page`.
- `from: { odd: 1, hard: 6, rest: 3, page: 3, shop: 3, stores: 3 }`. `hard: 6` carries LN33's dated comment.
- `notTwice`: the five 10.6 names. Weights: fight 10, hard 16, Unknown 5, Stores 2, Rest 2, Read 1, Shop 3.
- `passed` is `LOOSE`. `caseRows` is each pool piece's bible row less one. `follows` is *The Third Chair* after
  *Two Chairs*.
- Stores is `{ does: "prize", relics: 1 }`. `counts: { hard: { least: 3, most: 3, ways: 2 } }` carries LN39's dated
  comment.
- `SCENES` rows: the call 0, *Cell One* 1, *Shut Out* 2, the middle room 5, Cell Nine 9. A scene's lines go two to a
  picture (`scene/<bible key>`).

## Verification

- `content.map-made` passes on the real pack in the lane (`pnpm yard check --stage T4 --game beast`, examined 500): 0
  faults, 0 stranded stops, 0 routes with no choice. Each kind is on the maps of 86% (Stores) to 100% of runs, against
  a 50% line.
- `map.test.ts` passes (19 tests, plus the expected failure). `story.test.ts` passes with these keys in the pack.
  `tsc -p games/beast` shows no error in my files.
- I made two breaks in `PLAN` and the test caught both: Hard rooms from row 2 (three tests fail, `mapFaults` first),
  and `counts` dropped (the LN39 test fails). I put the file back.
- A text-game smoke run of the plan, on the scaffold's cards, printed each row scene once at its row, the kinds by
  their words, Unknown rooms hidden, and the middle room's way in said once. Output:
  `yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-6-map/smoke.txt`.
- `entries.py check` exits 0. `belongs.py check` finds one hit, the core's hero speaker literal (ask
  `T4-hero-speaker`, below).

## For the integrator

1. **The pen does not read the case's hiders.** `pen/index.ts` checks `thingOf(...).hides`, the thing's own data.
   The architect put the coat rack's hider on the case (`mech.pen.hides`), and `players/record.ts` reads the case's
   list. The pen does not, so no thing in the probe hides in a fight, and fork `hidden` measures nothing real. The fix
   is in the pen's `aimed` and `intentHidden`: also count an enemy that `fights.ts` `hidersOf(caseDef(es.enc.caseId))`
   lists.
2. **The pack's `people` is empty.** `content/index.ts` should set `people: indexById(PEOPLE)` from `content/map.ts`.
   Without it, the row scenes name Nan, the Director and Ruth by their ids (`beast_keeper: ...`), because core
   `panelsOf` falls back to the id.
3. **One soak failure I saw belongs to unit 5.** Unit 5's `game.soak.test.ts` fails under vitest with "events do not
   add up after upgrade:11" at a Read stop. The same run (seed 1, t2) in plain node, with the same fold check on every
   step, passes. So the cause is not the map's data. I left it alone.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The Unknown kind's id is `odd` | `unknown`, as 10.6 writes it | Core reserves `unknown` (`UNKNOWN_STOP`) for a stop shown hidden. The shell's `UNKNOWN_KIND` and `screen.map-shows-ahead` count stops of that kind. The stub-map worked example of this plan uses `odd` | Rename the key in `PLAN` (kinds, `from`) |
| Hiders are listed on the case as enemy ids (`mech.pen.hides: ["beast_chair"]`) | `hides: true` on the case; a hiding thing in `things.ts` | Section 8: only the hider hides, not the whole room. `players/record.ts` already reads this shape | Make the list a boolean, or add a hiding thing |
| *The Barricade* holds three guards, not the story's four | Four guards | Four guards hit 32 to 44 a turn against his 70 at the bible's row 3. 10.5 gives Act 1 two or three heads | One more `"guard"` in its row |
| *The Third Chair* is a chair and a night guard; *Side by Side* is two rat swarms; the other rooms' things as the table says | Other mixes | The probe has eight things. 10.5 gives Act 1 two or three heads. A Keter stays in the Hard rooms that name one | The row in `PIECES` |
| Scenes are derived from `bible/story.ts`, and the middle room's and guard post's scene says the way in (case `opening: null`). Lines after the fight (Gus at the midpoint) are not carried | Write the scenes by hand; keep the opening on the case | 10.6 puts the midpoint's and late scene's at rows 6 and 10. Derived scenes keep the bible as the one source | `SAID_BY_ROW` in `fights.ts` |
| `T3-map-rules` (2) is an `it.fails` test | A red test | It fails on that rule alone and keeps `pnpm game` green. When the core can say the rule, it flips and asks for the plan to join Rest and Read | Make it `it` |
| The Beast speaks through one constant, `HOST = { by: "augie" }` | A literal in each place | The core has no game-neutral hero speaker. One constant gives one names hit, and the ask covers it | Ask `T4-hero-speaker` |

## Asks filed

- `T4-hero-speaker` (to harness, `yard/packages/core/src/content.ts`). The core's hero speaker is the first game's
  hero's name. `research.names-list` lists it in beast's pack now (advisory), and `research.names` gates it at the
  integration.

## Late notes

As `late-notes.md` stood at my last read: LN6 to LN40, with no row added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | not mine | The hundred is the pen's (unit 1, pen tuning). |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | not mine | Abilities are cards (A3, unit 5). |
| LN11 | not mine | T2's. |
| LN12 | taken | (3): every case is won only by clearing the room, which a shut door does. No key carries a title word (`story.test.ts` passes with the pack). |
| LN13 | not mine | Routes are the modules' and A3's. |
| LN14 | not mine | `scales` is unit 3's. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch is my seat's own folder. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | taken | The run is on the Site's plan: `PLAN` with `scenes`, the prize Stores, `dealt`, `caseRows` and `follows`, read by the text game. `content.map-made` passes on the pack. |
| LN22 | taken | Every kind shows its word from the act's start. Only the Unknown room is hidden, on purpose (test "names each kind in the key's plain words"). |
| LN23 | not mine | T6's drawing. |
| LN24 | not mine | T6's. |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | taken | `from: { hard: 6 }` with its dated comment. The test holds Hard rooms on the bible's rows 7 to 9, and catches a plant at row 2. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | not mine | Fright and panic are the pen's (units 1 and 2). |
| LN37 | not mine | T5's. |
| LN38 | not mine | The modules' and the pack's. |
| LN39 | taken | `counts: { hard: { least: 3, most: 3, ways: 2 } }` with its dated comment, next to `passed`. The test holds three Hard rooms on every dev seed, each reached by two or more routes, and catches a plant without it. |
| LN40 | not mine | T7's. |

## Done

- Built `fights.ts`, `map.ts` and `map.test.ts` to the architect's unit 6.
- `content.map-made` passes on the pack in the lane.
- The test holds every part of 10.6 and story 7.1, and two planted breaks fail it.
- Filed `T4-hero-speaker`.

## Open

1. The pen ignores the case's hiders (integrator item 1). Until that is fixed, fork `hidden` reads fights with no
   hider.
2. The pack's `people` is empty (integrator item 2).
3. `T3-map-rules` (2) is still open at the harness. Rest and Read stay two kinds under two words.
4. `T4-hero-speaker` is open at the harness.
5. Lines after the fight (Gus at the midpoint), *Cell Nine*'s last line, Unknown rooms' optional steps, and Nan's
   opening choice belong to A1.
