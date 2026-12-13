# T4 r2 p0 unit-8-map: Act 1's pieces on the Site's plan (12.6)

Lane `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Nothing is committed: the integrator commits. Paths written:
`yard/games/beast/content/fights.ts`, `yard/games/beast/content/map.ts`, `yard/games/beast/test/map.test.ts`.

## What changed

- **`content/fights.ts`.** A case's hiders are written as `mech.cage` (`mechanics/types.ts` `CaseData`, keyed by
  `CAGE`) instead of `mech.pen`. `hidersOf` now reads `mech.cage`. The pieces have not changed. The comments now cite
  round 5's sections (12.5, 12.6, 10).
- **`content/map.ts`**, written to 12.6:
  - The Rest room is now one kind, `rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 3 }`,
    with LN125's dated comment. Round 1's `page` kind ("Read") is gone.
  - Spacing: `beforeLast: ["rest"]`, `from: { odd: 1, hard: 6, rest: 3, shop: 3, stores: 3 }` and
    `notTwice: ["hard", "rest", "shop", "stores"]`. LN33's and LN39's dated comments and `counts` are kept.
  - `post` is worded "Fight". The call is no longer a row scene: `SCENE_SOURCES` takes only the home scenes, and the
    `rowOf` comment no longer mentions it. Both changes are copied verbatim from the parked branch's hunks
    (`git diff 1a541e848 yard/beast/T7 -- yard/games/beast/content/map.ts`), dated comments included, so a later
    merge of that branch meets the same lines. This answers asks `T7-post-word` and `T7-call-twice`.
- **`test/map.test.ts`**:
  - Updated tests: the Rest row holds only bunk rooms, and the kind words include `post: "Fight"` (no Read).
  - Scenes by row: four scenes, with no `a1-call`.
  - Round 1's `it.fails` T3-map-rules test now passes as a plain test: the Rest room is one `either` kind (LN125).
  - New: the map says what every Rest room offers, both ways, from the act's start (LN22).
  - New: no two Hard, Rest, Shop or Stores rooms come in a row along any path.
  - New: no row scene says the call's lines (copied from the parked branch).
  - New: the named kinds are `middle` and `post`.

## What I kept, and why

- **The Unknown kind's id stays `odd`**, as round 1 recorded it. Core reserves `unknown` (`UNKNOWN_STOP`) as the kind a
  hidden stop shows as. The shell's `UNKNOWN_KIND` and `screen.map-shows-ahead` count stops of that kind. The stub-map
  worked example uses `odd` too. Its word, weight, `hidden`, `dealt` and spacing are 12.6's.
- **The pieces, the eight measured fights, the scenes' lines and the people** are unchanged, as the architect asked.
  12.6 says a Hard room's things "come in threes with a Keter among them". The three Hard pieces keep two heads each,
  because `keys.ts` and 16.1 fix the measured eyes and Monitor fights at two. That is a content matter for A1/A4 (see
  Open).

## Verification

- `npx vitest run games/beast/test/map.test.ts`: 23 passed (round 1: 19, plus 1 expected to fail).
- With round 1's `map.ts` swapped back in for one run and then restored (`cmp` confirms the restore), 6 tests fail:
  the Rest row, the kind words (`post`), the `either` kind, the Rest room's text ahead, the scenes by row, and the call
  told once. These are the regression tests for `T7-post-word`, `T7-call-twice` and LN125.
- `npx tsc -p games/beast --noEmit` reports no error in my three files. The 168 errors left are in files other units
  rewrite (pen leftovers).
- Both gates pass, run in the lane against the pack as it stands, with verdicts in my scratch folder:
  - `yard check --check content.map-made --game beast`: **pass**. 500 maps with 0 faults, 0 stranded stops and 0
    routes with no real choice. Each kind's share of runs: fight, hard, odd, rest, open, middle and post 100%, shop
    97%, stores 86% (line 50%).
  - `yard check --check content.board-ways --game beast`: **pass**. 316 boards: 0 offer only one way on, and 26 offer a
    harder way next to a plain one.
- The same census, run on the scaffold with only this unit's data, gives the same numbers.

## Asks

I filed none. The integrator closes `T7-post-word` and `T7-call-twice` with this unit's lines.

## Late notes

As `late-notes.md` stood at my last read: LN6 to LN256, 109 rows. No row came while I worked.

| Rows | | How, or why not |
|---|---|---|
| LN21, LN22 | taken | The Site's plan as 12.6 writes it. Every kind's word shows from the act's start, and each Rest room says both offers ahead (test) |
| LN33, LN39 | taken | Hard rooms from row 7 and the hard count of three reached two ways, kept with their dated comments and tests |
| LN119 | taken | The call is told once: no row scene says it. The parked hunk is copied verbatim with its dated comment, and a test holds it |
| LN125 | taken | The Rest room is one `either` kind of rest or study, with its dated comment. Round 1's `it.fails` now passes |
| LN12 | taken | Keys carry no title word. A room is won by clearing it (no beats) |
| LN154 | taken | Every stop of the plan is on a way to the last fight (map test, `content.map-made`) |
| LN170 to LN184, LN186, LN187 | taken | This round's rebuild on the send-back: the cases carry the cage's data in place of the pen's |
| LN192, LN194, LN195, LN199 | taken | The story's pieces, scenes and lines are used as they stand. Nothing of the story changed |
| LN248, LN249 | not mine | The dare's judging and the cage's rules (units 2, 3, 6, 10) |
| The rest | not mine | Other stages' rows (T1, T2, T5, T6, T7, A1 to A4, G4, G5, W1, the harness), or other units' (LN14, LN36, LN38, LN229, LN232, LN246) |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The Unknown kind's id stays `odd` | `unknown`, as 12.6's table writes it, and as the architect's unit text points to | Core's `UNKNOWN_STOP` is `unknown`. A taken Unknown room with that id would show as the hidden kind. The shell's `UNKNOWN_KIND` and `screen.map-shows-ahead` count that kind. Stub-map uses `odd`. Round 1 made the same choice | Rename the key in `PLAN.kinds` and `spacing.from`, and in `map.test.ts` |
| The Rest row under the stair is all bunk rooms (3 or 4 `rest` stops) | One Rest stop every path runs through (`through: { 10: "rest" }`) | 12.6 says `beforeLast: ["rest"]`. Slay the Spire's row before the boss is all rest sites | Add `10: "rest"` to `through` and drop `beforeLast` |

## Open, worst first

1. **The Hard pieces are not 12.6's "threes with a Keter".** *Side by Side* is two rat swarms with no Keter, and the
   measured eyes and Monitor fights hold two heads, as `keys.ts` and 16.1 fix them. This is the content of A1 and A4,
   who give the rooms their final things.
2. **Room lines that name things the room does not deal** (`T5-room-story`, `T7-tenant-moth`, `T7-room-lines`) and the
   walked-past flag's wording (`T5-walked-hard`) are still open, assigned to A1, A4 or no stage. The architect kept
   the pieces as they are.

## Done

- Read the brief, `worker.md`, the late notes, the architect's report, synthesis 12 and 10, core's `MapRules` and
  `map.ts`, both map checks, the stub-map worked example, round 1's map unit, and the parked branch's map hunks.
- Built the three paths, ran their test, showed that the new tests fail on round 1's map, and ran both map gates.
