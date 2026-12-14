# T4 r1 p0 unit-2-line-ride: riding, the bail and Hold

Unit `line-ride` of the architect's plan. The lane is `yard-trunk-lanes/only-skating/gameplay`. Paths are under
`yard/games/only-skating/`. I wrote only `mechanics/line/ride.ts` and `test/ride.test.ts`. Nothing is committed.

## What I built

`mechanics/line/ride.ts`, to its header and the architect's contract:

- `ride`: Ridden +1. Every foe's closing-in stacks are set to `closing` × Ridden. Emits `rides`.
- `lineTurnStart`: resets this turn's tallies (`landedOn` first), then calls `settleFoes`. A riding line their turn left
  with no trick becomes a fresh line. A line that came through sets `cameThrough`, unwinds a half turn (fork `unwind`'s
  `turn` arm: all of them; none while Air works), and gives closing in to any foe that came in since the ride.
- `lineBeforeBlock`: while the line rides through their turn (`riding`), a hit bigger than her Block, or flagged `cue`,
  spends a Hold. A hit that spends one emits `held`, and with Grip working a third less passes. With no Hold, Marble
  Bearings saves the first bail of the fight. Otherwise the line bails, and a hit flagged `example` costs `exampleCost`
  more health. Then a `loot` hit takes what passes her Block (`foes.ts` `takeLoot`, as line-foes' header asks).
- `bail(es, s, by?)`: `bails` +1. Emits `bailed` with the count lost. The line is fresh. Wire Pads keeps a third of the
  count as one plain trick on the new line.
- Exports the siblings already use: `riding`, `bail`, `closingFor`, `unwound`. They are stable.

`test/ride.test.ts`: 17 tests, about 1 s. Each example is a function of the game. The examples run on the fixture with
six foes of the file's own, each with one fixed move.

| Test | What it shows |
|---|---|
| promise 7 | A 540 ridden lands at 360 next turn, its tricks kept (`spun` n 2). With Air, at 540 |
| promise 8 | After two rides each foe's hit is +4. The intent shows that number, and the hit taken equals it. The game states `closing` as a `hitBonus` that never ticks |
| promise 9 | Riding with 5 Block into a hit of 9 loses the line and 4 health (`bailed` n 6). A landed line takes a hit of 9 and loses only health |
| promise 10 | A grab gives Hold 1. The same ride spends it, keeps the line, costs 4 health and shows one spent pip. With Grip, 6 of the 9 pass. A Hold left unspent at a landing does not carry to the next line |
| promise 21 | Every status ticks `never` or `sideEnd`. Each `sideEnd` status is put on one stack at a time. No tuning key counts turns. No file under `mechanics/` reads `enc.turn` |
| promise 30 (Ridden half) | Hits run 9, 11, then 7 after a landing. No closing in is left |
| Marble Bearings, Wire Pads | The first bail of a fight does not happen and the second does. A bail of 18 keeps 6, and the screen names the landing "for 6" |
| grab order | A grab put on her in their turn holds her next turn, though she landed on the grabber the turn before |
| loot, example, cue | Loot reads the step's pass (Grip's cut included). An example bail costs 8 more and an example hit held costs nothing more. A cue bails through 99 Block, and a Hold saves the line |

Breaks, each the same example on a planted line, expected to fail with an assertion (`toThrow(/expected /)`):

| Break | Caught by | Failure seen |
|---|---|---|
| a bail on a landed line | promise 9 | a `bailed` event on the landed line |
| Hold kept past the line's end | promise 10 | the next line holds 1 |
| a ride that does not unwind | promise 7 | half 3, not 2 |
| closing in missing from the intent | promise 8 | the hits taken are plain, not +2 and +4 |
| a turn start that frees a grab by last turn's landing | the grab example | a fresh grab freed |

## Verification

- `npx tsc -p games/only-skating` is clean at 18:36. A scratch tsconfig with my test alone is clean at the end.
- `vitest run --project game games/only-skating/test/ride.test.ts` in the lane: 16 of 17 pass. The grab-order test
  fails on line-foes' code (open item 1).
- In my scratch, the same file with `foes.ts` replaced by a copy carrying the one-line fix of open item 1: 17 of 17.
- I printed each planted line's failure. Each fails at the assertion named above, not at a crash.
- Before line-value landed, the file ran 12 of 12 with `observe.ts` stood in (scratch only).
- `pnpm yard check --stage T4 --game only-skating` does not run yet: the pack fails to load (open item 2).

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Closing in is set to `closing` × Ridden on every foe, at a ride and again at the turn start of a line that came through | +2 stacks per ride on the foes then standing | 2.2: "every hit on her is 2 more for each turn it has ridden". A Bailiff who comes in mid-ride hits her too | In `ride.ts`, raise by `closing` in `ride` and drop the turn-start sync |
| Roped is not ended at the turn start, though the stub's header said so | End Roped at the turn start | The rope is put on in their turn for her next turn, so a turn-start end kills every rope. `sim7.py` ends it at her turn's end. line-turn read my header, and `lineTurnEnd` now ends Roped beside Whistled | none needed |
| Marble Bearings saves the first bail of the fight, a cue's included, and only once no Hold is left | Marble does not save a cue ("only Hold saves it") | Its words: "the first bail each fight does not happen". `sim7.py` does the same | Add `!hit.flags.includes("cue")` to the Marble branch |
| Wire Pads keeps floor(count × `wirePadsKeeps`) as one plain trick (uid 0, key `wire_pads`) on a fresh line. Ridden is 0, so no second bail that turn and no `cameThrough` | Keep the bailed line riding and keep its spin (`sim7.py`) | 2.4: "the line is lost, tricks, spin and all". `freshLine`'s contract | In `bail`, keep `ridden` |
| A Provost's `example` cost is core `loseHp` (Block does not stop it) | Make the hit bigger | `HitAnswer.pass` cannot exceed the hit. The total equals `sim7.py`'s on every bail but a cue-flagged one, and no pack foe has both words | Change core's hit step (an ask to the harness) |
| Grip's cut is floor(hit × (1 − `pass`)): 9 passes 6, 11 passes 8 | Round the pass down | `sim7.py`: `amount - amount // 3`. Promise 10's 6 of 9 | `heldPass` in `ride.ts` |
| Wind Ups stay with a riding line until it ends | Reset them each turn start (`sim7.py`) | `LineState.windUps`: "Wind Ups played into this line". line-turn ends them only with an empty line | Set `s.windUps = 0` in `lineTurnStart` |
| A bail happens only in the foes' phase (`riding` reads `enc.phase === "enemy"`) | Any hit while Ridden > 0 | Promise 9: "only in their turn" | `riding` in `ride.ts` |

## Late notes

As `late-notes.md` stood at my last read, it held 50 rows, LN257 to LN361. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | The skating line's ride, bail and Hold (`ride.ts`) |
| LN259 | taken | A loot hit takes what passes her Block, read after the line's step (test: loot) |
| LN260 | taken | My turn start keeps a grab put on her in their turn. The grab's early free is line-foes' (open item 1) |
| LN261 | taken | A riding line polished or heaved to nothing becomes a fresh line. Roped lasts her next turn |
| LN262 | taken | `bails` and `bailed` are what bring the Bailiff after a bail |
| LN263 | not mine | The let-off is debt-fight's and line-turn's |
| LN264 | not mine | debt-fight's line |
| LN265 | not mine | The owner's verdict |
| LN266 | taken | My files hold no name, figure or text of the setting. The test foes' names are test-only |
| LN267 | not mine | T6/T7's finish |
| LN268 | taken | No copyright notice |
| LN269 | not mine | Parties are line-foes', the acts' and T6's |
| LN270 | not mine | I name no one |
| LN271 | not mine | T6's style |
| LN272 | not mine | T6's style |
| LN273 | not mine | line-foes' and the acts' |
| LN274 | not mine | I add no party or name |
| LN281 | not mine | T6's |
| LN282 | not mine | T7's |
| LN283 | not mine | A4's |
| LN314 | not mine | T7's |
| LN315 | not mine | T3's and T5's measures |
| LN316 | not mine | T3's revision. The bail is built as decided, and T5 measures how often it comes |
| LN317 | not mine | debt-hub's |
| LN318 | not mine | debt-hub's |
| LN319 | not mine | debt-hub's (a judge's row) |
| LN320 | not mine | debt-hub's |
| LN321 | not mine | debt-hub's |
| LN322 | not mine | debt-hub's |
| LN323 | not mine | debt-hub's |
| LN326 | not mine | debt-hub's |
| LN324 | not mine | debt-hub's |
| LN325 | not mine | the plan's and the map's |
| LN327 | not mine | the plan's and the map's |
| LN329 | not mine | T7's |
| LN331 | not mine | T7's |
| LN343 | not mine | T7's |
| LN344 | taken | `cameThrough` is set in the line's turn start, before `afterDraw`, where Speed reads it |
| LN345 | not mine | debt-hub's |
| LN346 | not mine | T5's |
| LN347 | not mine | T5's |
| LN348 | not mine | T5's |
| LN349 | not mine | T5's |
| LN350 | not mine | T5's. The ride and bail are built as decided, and T5 reads why they are rare |
| LN351 | not mine | T5's |
| LN352 | not mine | T5's |
| LN353 | not mine | T5's |
| LN358 | not mine | My unit adds no name |
| LN361 | not mine | The pack's and the acts' |

## Done

- Read the brief, `worker.md`, the late notes, the architect's report and the synthesis (2, 3, 4.1, 5, 7, 8, 11, 13
  and 14). Read core's mechanic contract, damage, statuses, turn order, forecast and observation, and `sim7.py`'s ride,
  bail and hit.
- Built `ride.ts` and `test/ride.test.ts` as above.

## Open, worst first

1. **A grab is freed by the landing that came before it** (line-foes' `foes.ts`). `lineEnemyOp.apply` calls
   `settleFoes` after every foe operation. During their turn, `landedOn` still holds her landing on the grabber, so the
   grab he puts on her is freed at once. The grab then holds only after a turn she did not land on him, though landing
   on him is the one answer it asks. One-line fix, in `settleFoes`:
   `(es.enc.phase === "player" && s.landedOn.includes(s.grabbedBy))` in place of `s.landedOn.includes(s.grabbedBy)`.
   With my turn start clearing `landedOn` first, this lets a landing free the grab at her turn's end and nowhere else.
   My grab-order test fails until the fix lands, and passes with it in scratch.
2. **The gate does not load the pack** (not mine). `content/keys.ts` `fight("a1-knees")` makes a CaseId of the story's
   page key, and core's content id refuses the hyphen (`content/map.ts:60`). The pack and the integrator own it.
3. **No event says Marble Bearings saved a bail.** `LINE_EV` has none, so the screen cannot say it. Contract change for
   the integrator: add `saved` to `LINE_EV` in `types.ts`, and I emit it in the Marble branch.
4. **The cue's words** in `foes.ts` ("only Hold saves it") are false for a player holding Marble Bearings. Saying
   "bails a riding line through Block" makes both texts true.

## Not done

- The whole gate and `pnpm game` were not run: the pack does not load yet, and `pnpm game` is the integrator's.
