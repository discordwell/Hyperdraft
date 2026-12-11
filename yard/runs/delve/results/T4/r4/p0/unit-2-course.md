# T4 r4 p0 unit-2-course: the module over the fight, its words and its check

Lane: `yard-trunk-lanes/gameplay` at `28e5cf211`, uncommitted. Paths below are under `yard/games/delve/`. I wrote only
the paths the architect gave unit `course`. Nothing is committed.

## What changed

| Path | Change |
|---|---|
| `mechanics/course/index.ts` | `init` deals a spike first (the first the shuffle gave), then the other built things in the shuffle's order, `firstHand` in all (promise 20, round 6). `RULES`: `course.spike` rewritten (grows or counts, on its block or beside the course); `course.count`, `course.fold-strike` and `course.temper-row` added; `course.stands` says a Lampstone, a Temper and Light the Room stand beside the course and fire there; `course.first-hand` says a spike first. `observe` gives each thing that stands, and each thing beside the course, its number and what it grows by. |
| `mechanics/course/words.ts` | Each road's card says its count in numbers at its tier, read through `standing.ts`'s own functions (`driveTimes`, `foldSteps`, `temperTiers`): Drive Home "Hit 5. Each Cairn standing on the course makes it hit harder: 10 with one, 20 with two, 35 with three, 55 with four ...". The Fold gives 5, 15, 30 more for two, three, four drystone walls and says the first strike. Temper names the edges, the bar ("bluesilver or better", from the game's starter tier) and what it lifts in the Work it is set. Every word follows its fork switch. Light the Room, Temper and the Lampstone say they hold their block for one Work and then stand beside the course. A spike says "It hits every foe for 5, then 10, then 15, 5 more each time it fires". It no longer says "its number" (ask `T7-spike-words`). A wall "gains 5 health each time it fires after it is built" (ask `T7-wall-mend-words`). The new event `beside` has a line in `tell` and in `tellAbout` ("Light the Room leaves block 1 and stands beside the course."). A fire from beside the course reads "Beside the course: Light the Room fires." The course line says "Beside the course: Light the Room (fired once)". A spike that counts shows no number (the Fold's number is always 0). |
| `mechanics/course/data.ts` | The architect's parse is kept. The archetypes are read from `DELVE_ARCHETYPES`. |
| `mechanics/course/port.ts`, `forecast.ts` | Comments: a fire at `at` -1. No code needed: `fireText` names a fire from beside the course. |
| `test/course.test.ts` | Promise 20 (round 6): a Fold deck opens with the Fold in all twenty shuffles. A deck with no spike opens as before. Breaks: three built things, and round 5's order with no spike first. Promises 28 and 29 through the engine: 9.0's mason (18, 8; then 32, 32; then five strikes of 32) and smith on each `temperSet` (44, 54 as decided; 12, 24 waiting; 104, 114 whole; then 190, 6 ore, 94), with Temper leaving block 1. Promise 30: `forecastWork` matches the Work on 9.0's rows, and a worked Pick to the Mattock's right lifts it from 5 to 11. Break: a forecast blind to what stands beside the course. Promise 33 (LN87) in each place: Light the Room hits every foe 5, leaves its block (`beside`), still lights, hits 10 from beside the course at the next Work, and the text game says where it went. Break: Light the Room that keeps its block. A fire from beside the course is at -1 in `forecast` and in the narration. Section 3's table at stone, the roads at bluesilver, the words under every fork switch and the starter tier, no card saying "its number", and the new rules held whole. Promise 27's unlit case follows LN94 (below). The spike-two-blocks test uses Struck Lode, which keeps its block. |
| `test/course-check.test.ts` | Each fault from planted JSON: a spike that neither grows nor counts, one that does both; `feeds` naming no kind, or on a move or a spike; `beside` on an edge, or not a yes or no (`beside: false`, fork `light-room`'s arm, is no fault); round 4's `edgeTier` (`at`, `per`), `foldMend` (`per`), `hitStanding` (no `count`, no `base`) and a `from` of 0; each of the seven road keys out of its set, and every fork arm in it. |
| `test/scales.test.ts` | Rewritten for round 5's statement: Drive Home the Cairns, the Fold the drystone walls, Temper the worked edges, Burst the Vein the ore, Topple the walls' health, Light the Room and Struck Lode the turns. The agreement example also fails a word no card's data reads. Breaks: Drive Home stated as every thing standing (round 4), or by the fires before it (round 2); Temper as `turns`; the Fold as `turns`; Topple missing. |
| `test/probes-r2.test.ts`, `probes-r3.test.ts`, `probes-r4.test.ts` | The new words. probes-r3's forecast: one Cairn standing, Drive Home a tier up hits 16. probes-r4's S27 lays Temper on the last block, since a Temper standing on a block after its Work no longer happens. |

`forge.ts`, `forecast.ts`'s code, `test/helpers/course-fixture.ts` and `test/probes-findings.test.ts` needed no change.
The forge offers no raise for Temper, Light the Room or a Cairn, since their words do not change with a tier. It
offers one for Drive Home and the Fold.

## Checked

- `tsc -p games/delve`: no error in my files. The remaining errors are siblings': `content/index.ts` sets
  `firstMoveShown`, which the lane's core lacks, and `test/forks.test.ts` and `test/helpers/first-minute.ts` have their
  own.
- My seven files and `pack.test.ts`: 210 pass, 1 fails (LN94's, below). Scratch log: `vitest-final.txt` in this seat's
  scratch folder.
- Every fast delve test with the siblings' work as it stood: 490 pass and 3 are todo. The one failure is LN94's.
- `pnpm yard check --stage T4 --game delve` in the lane: `content.map-made`, `engine.promise-examples` (examined 34),
  `mechanic.contract` and `mechanic.scales` (examined 22) pass, and both advisories pass.
- The client's own `tsc` shows no error from the changed view fields. Its errors are the op shapes (asks `T4-road-ops`,
  `T4-drive-op`).

## LN94 (filed while I worked)

The row asks for three things. My part is `course.test.ts`'s unlit case. Promise 27's text-game example now expects each
repeating foe's first move to be marked next on a fight's opening turn, unread or not. After one Work with no light,
unread, no move is marked. A new break shows a pack without `firstMoveShown` being caught. The test fails in the lane
today because the core that reads `firstMoveShown` is harness unit HR's, from `7c8d0c516`. That commit reached the
trunk in `35ea5240b`, after the lane's last merge. The lit and moved cases pass. Unit pack has already set the flag in
`content/index.ts`. The plan's `scalesSaid` belongs to the contract's `bible/plan.ts`, so the integrator writes it.
For the join, the integrator merges the trunk into the lane and adds `scalesSaid`. The test then passes.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A thing that goes beside the course opens with "It holds its block only for the Work you lay it in, then stands beside the course". A light says that last. This drops the Lampstone's "Stays on its block and fires at every Work". | Keep the Lampstone's old lead, and give the new sentence only to Temper and Light the Room | One predicate, `goesBeside`, decides all three. The old lead contradicted the Lampstone's own last sentence. | `standsText` in `words.ts` |
| A spike that grows says its hits ("5, then 10, then 15, 5 more each time it fires") | Section 3's "Shine +1, 5 for each point" | Ask `T7-spike-words`; WORDS.md rules 3 and 4 | The `hitPer` case of `opText` |
| The course line says how many times a growing spike has fired. A counting spike shows no number. | Keep ", number N" for every spike | The Fold's `n` stays 0 by the contract (types.ts `Built.n`). The card no longer says "its number". | `firedLine` in `words.ts` |
| Temper's bar is named from the game's starter tier ("bluesilver or better"). `courseText` takes an optional `starter` that defaults to stone. | A phrase with no tier | Section 3: "an edge of bluesilver or better". `pack.test.ts` calls `courseText` with four arguments and compares the result with `cardText`. | `STONE` and `courseText`'s signature |
| The roads' numbers in the words come from `standing.ts` through a small course made for the purpose (`standingWith`) | Write the rise and the step again in `words.ts` | One holder for each count. The Work, the leaf and the words read the same functions. | `standingWith` |
| The first hand deals one spike first (the first the shuffle gave), then every other built thing, a second spike among them, in the shuffle's order | Every spike first | 2.12: "a spike first and then in the order the shuffle gave them" | `init` in `index.ts` |
| 9.0's mason and smith are played on the fixture's caves fight against the Great Tor, each deck made only of the rows' cards | Replay the pack's Mason with the reference player | The rows and numbers are the document's. A search player would turn the example into a test of the leaf, which is unit player's. | `mason` and `smithRows` in `course.test.ts` |
| LN94's unlit case is written strict now and waits on the trunk merge | Leave the case as it was for the integrator | LN94 outranks the brief. The case is in my path. | Revert the `textMoves` change in `course.test.ts` |
| The rules state as-decided numbers and the pack's card names, as the existing rules do | Rules worded from the tuning | `MechRule` text is static. A variant's player reads the card's words, which do follow the tuning. | `RULES` in `index.ts` |

## Carried and dropped

- **Carried from round 3:** the parse and its faults, the forge, the port, the forecast, the place and dark words,
  `light.order` and promise 27's module part, the forge examples, Drive Home's count said at the card's tier, and
  every key.
- **Dropped:** "its number" and "for each point" on every pack card; "At each later Work" on walls; ", number N" on the
  course line; Temper's words for standing on its block; Drive Home counting things standing in words and in `scales`;
  promise 20's shuffle-order-only example.

## Late notes

As `run/late-notes.md` stood at my last read: 94 rows, LN1 to LN94. LN94 was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The three places keep their keys. Promise 33 runs in each of them. |
| LN2 | taken | The turn is unchanged. Only the roads' words and rules changed. |
| LN3 | taken | `check` still refuses a block that asks for a kind. `feeds` names what a road counts and gates no block. |
| LN4 | taken | The roads' words name what is built (Cairns, walls) and what is forged (worked edges). |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No new name. Every name in the words is a card of the pack. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Built things keep their block. The Lampstone, Temper and Light the Room leave it after their Work (rule, words, tests). |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No key or id changed. Only strings a player reads changed. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Each place's dark still has its answer. Light the Room lights from beside the course in every place (promise 33). |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Built on the contract's members. The gate was run in the lane. Nothing was done by hand. |
| LN18 | not mine | T6's. |
| LN19 | taken | The course stands. Every spike still rings. |
| LN20 | taken | The base stands. The first hand deals a spike first (its item 1's built things). |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | taken | Each road switch is a tuning fault when out of its set, and the words follow each arm. |
| LN24 | taken | Only contract members are used. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in. |
| LN27 | not mine | T5's first minute. probes-r3's forecast reads the pack's sizes as they stand. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's pool. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. Its forecast and words items hold, and the forecast now shows a fire from beside the course. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | Every new or rewritten string is a whole sentence with no rule id. The spike and wall words were rewritten for the two asks. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. `canPlay` still cites no rule id. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. These words answer asks `T7-spike-words` and `T7-wall-mend-words`; the integrator closes them. `T7-lamp-words`, `T7-dig-words` and `T7-lamp-place` are untouched. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | not mine | A2's. No meadow number changed here. |
| LN44 | taken | Each road's card says its own count. `scales` states each kind, and its breaks run. |
| LN45 | taken in part | Its (2): `init` deals a spike first (promise 20). Its (1) and (3) are A4's. |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | The rules stand. Only the roads' words and rules changed. |
| LN49 | taken | My open list is empty. Any item would carry `ask` and `band`. |
| LN50 | taken | The starter's scaler, Drive Home, says its Cairn count. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | Round 6's spike first is built. A first hand of every built thing is A2's (LN66). |
| LN53 | taken | `light.order` and promise 27 stand. Light the Room leaves its block, as a Lampstone does. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | `scales` is tested for every count. `mechanic.scales` passes (examined 22). |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. I started no process that outlives the seat. |
| LN62 | not mine | T3 round 4's fence. |
| LN63 | not mine | A3's. |
| LN64 | not mine | Unit player's leaf. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | taken | Promise 27's text-game half still holds `movesShown`. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | not mine | The harness's check (ask `LN70-holder`). |
| LN71 | taken | The roads' words and rules, and 9.0's mason and smith through the engine (promises 28 and 29). |
| LN72 | taken | As LN84 and LN92 change it: promise 33. |
| LN73 | taken | Three roads' words and rules. No fourth is asked. |
| LN74 | taken | No rule forbids a first-Work kill. `course.temper-row` says "one step fewer". The smith's example runs on each `temperSet`, and Temper's words follow it. |
| LN75 | not mine | No test of mine reads copies. Promise 34 is unit pack's. |
| LN76 | not mine | T1's research. |
| LN77 | not mine | The starter is unchanged. |
| LN78 | taken in part | Light the Room leaves its block (rule, words, promise 33). Its retune is T5's. |
| LN79 | not mine | T5's measure. |
| LN80 | taken | Struck Lode's rule and numbers are unchanged. Its words now read as whole sentences. |
| LN81 | not mine | T5's measure. |
| LN82 | taken in part | As LN78. |
| LN83 | not mine | T5's. |
| LN84 | taken in part | Promise 33 and Temper's fork are in the words, the rules and the tests. Promise 34 is unit pack's. |
| LN85 | not mine | The retune is T5's. I changed no number. |
| LN86 | not mine | T5's theories. |
| LN87 | taken | Held by promise 33 in all three places. Light the Room leaves its block and emits `beside`, and the text game says where it went. The break (it keeps its block) is caught. |
| LN88 | taken | Light the Room holds a block only for the Work it is set. |
| LN89 | not mine | Unit player's example. |
| LN90 | not mine | Unit player's. |
| LN91 | taken | As LN87. |
| LN92 | taken in part | (2): Light the Room leaves its block (words, rule, promise 33). (4): Temper's Work of setting is a fork, followed by the words and the rule and run on every arm. (1), (3) and (5) are units pack's and player's. |
| LN93 | not mine | T5's play rounds. |
| LN94 | taken in part | `course.test.ts`'s unlit case and its break are written. They pass once the trunk's HR core is merged into the lane. Unit pack set `firstMoveShown`. The plan's `scalesSaid` is the contract's, for the integrator. |

## Open, worst first

None of my own.

## Left

- Promise 27's unlit case (LN94) fails in the lane until the trunk's `35ea5240b` (harness unit HR, core
  `firstMoveShown`) is merged in. The integrator does that merge and also writes `scalesSaid` in `bible/plan.ts`.
- Asks `T7-spike-words` and `T7-wall-mend-words` are answered by these words. The integrator closes them with
  `pnpm yard ask --answer`.
- The client's spike chip (`client/course.tsx`) still says "Its number grows each time it fires" for every spike, the Fold
  and Temper among them. It draws what stands beside the course as a Lampstone. Both belong to graphics, under asks
  `T4-beside` and `T4-road-ops`. The view now carries `grows` and the beside things' numbers for it.
- My engine examples for promises 28, 29, 30 and 33 read unit work's Work as it stood when I ran them. They pass now. If
  the Work moves before the join, their numbers move with it.
