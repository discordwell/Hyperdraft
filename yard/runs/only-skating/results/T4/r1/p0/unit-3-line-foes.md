# T4 r1 p0 unit-3-line-foes: the parties on the line

Unit `line-foes` of the architect's plan, in the gameplay lane (`yard-trunk-lanes/only-skating/gameplay`). Paths
below are under `yard/games/only-skating/`. Nothing is committed.

## What I built

| Path | What it is |
|---|---|
| `mechanics/line/foes.ts` | The twelve `LineFoeEv` words and their intent clauses, the three hit words' clauses, `takeLoot`, `lineIntentHidden`, `settleFoes`, `foesCheck`, and the strongbox status (`STRONGBOX_STATUS`, `STRONGBOX_PER`). |
| `test/helpers/foes.ts` | One test foe per word and hit word, plus a biter, a Forewarned and a dummy. Each says its word on every act. One fight per foe at a rail, and the pairs promise 26 needs, over line-turn's fixture. `withFights` adds fights to any game. |
| `test/foes.test.ts` | 25 tests: each word and hit word through the engine, promises 22, 26 and 30, the foes' check, and four breaks. |

The siblings already call my code: `ride.ts` calls `settleFoes` at the turn's start and `takeLoot` from
`lineBeforeBlock`. `payload.ts` calls `settleFoes` at the turn's end. `index.ts` puts `foesCheck` in the module's
`check`. Every export has a production caller.

## The words as built

- **Polish and heave** take the last `n` tricks from a line riding through their turn (`ride.ts` `riding`). A line
  left with no tricks starts again empty (`freshLine`), so its spin, Ridden and closing in go too. Neither counts as a
  bail.
- **Rope** sets Roped and closes the spot until that foe falls. An eaten spot stays eaten. The **eat** closes the spot
  for the rest of the fight.
- **Grab** holds until she lands (she can land only on the grabber) or the grabber falls.
- **Whistle** sets Whistled.
- **The net** (`mark`) falls at the foe's act on a riding line whose count is `n` or more. The line bails through
  `ride.ts` `bail`, so the debt hears a bail. The net is not a hit, so Hold does not save the line. `net` keeps the
  mark for the screen while a foe that throws a net stands.
- **Fee** takes `n` coin while the line rides, and never takes her coin below 0.
- **Sand** adds `n` to what her next landing loses. The landing spends it.
- **Seize** moves the trick nearest the top of her discard pile to the exhausted pile. It stays there until that
  Wright falls, then it goes back to the discard pile.
- **Penance** is a hit of its own: `n` for each trick of the turn she just ended. It reads `tricksThisTurn`, which her
  next turn's start resets. Slowed and closing in apply to it as they do to any hit.
- **Load** takes up to `n` coin. For each 5 it takes, the foe gets one stack of `strongbox` (`hitBonus`, lasts the
  fight). Every hit of that foe grows by its stacks, and the intent shows the larger number.
- **Hit words.** Cue: "bails a riding line through Block; only Hold saves it". Loot: "takes as much of your coin as
  gets past your Block". Example: "a bail in front of it costs 8 more", read from `exampleCost`.
- **The Forewarned** (party `seers`): the intent is hidden while the line has ridden and still holds a trick. A
  landing or a bail shows it again.
- Each word that changes something emits a line event (`FOE_EV`) with its own words, so the text game says what the
  foe did.

## Promises and breaks

- **Promise 22, the line's half.** The test plants each driven state and the searching player (`makeBot` `t2`) plays
  it out: Grabbed, Roped and Whistled every turn, polish every turn, a mending bite, the net, the heave and the sand.
  Each fight runs 3 to 6 turns and ends in a win inside the turn limit (40).
  - Break: Grabbed also forbids the landing. The grab fight then does not end. Caught by promise 22.
- **Promise 26.** A grind at a rail adds 2 more. A rope closes the spot, and she cannot play a grind on her next
  turn. When the roper falls, the spot opens and the bonus returns. A spot the Teeming eat stays closed after the
  eater falls.
  - This test also guards against Roped ending at her turn's start. The architect's header for `ride.ts` said it did,
    which would make every rope do nothing. `line-ride` and `line-turn` built it to end at her turn's end.
- **Promise 30.** Each foe stands alone with no line and acts 12 times. Every act deals the same each time it comes
  round, except a boss's. Every intent's shown hit equals the health its act takes. This holds on the fixture's foes
  and on all 18 test foes.
  - Break: every foe hits 1 harder each act (round 1's ramp). Caught by promise 30.
  - Break: a load placed before its own hit in the same act. The hit then deals 2 more than its intent shows. Caught by
    promise 30's shown-against-taken reading and by `foesCheck` (`line.load-before-hit`).
- **Polish on a line she did not ride.** The example: a riding line loses its last trick, and the line a Wire Pads
  bail leaves (Ridden 0) keeps its trick.
  - Break: polish takes from any line. Caught by that example.

`vitest run games/only-skating/test/foes.test.ts`: 24 pass in about 2 s. The 25th is promise 30 on the pack's foes.
It cannot run yet, because the pack does not import (see Open). `tsc -p games/only-skating` shows no error in my
files. The 8 errors it reports are in sibling files that are still in progress.

## For the integrator

1. **The pack's `STATUSES` (`content/index.ts`) must include `STRONGBOX_STATUS` (from `mechanics/line/foes.ts`).**
   Without it, the Pay Wagon's load throws when it first acts, and the module's check reports `line.strongbox`. It is
   the only `hitBonus` status that lasts the fight: `closing` is cleared at every landing.
2. **The Pay Wagon's "Load the Strongbox" (`content/act1.ts`) puts `line("load", 10)` before `hit(5)`.** The intent
   then shows a 5 and the hit deals 7. Put the hit first. `foesCheck` reports `line.load-before-hit`, and promise 30's
   test on the pack fails on it.
3. `content/keys.ts` `fight` passes the story's page keys (`a1-knees`) to `caseId`, which refuses a hyphen. Until this
   is fixed, the pack does not import, and neither `pnpm yard check` nor any pack test can run. This is the
   contract's or the pack's to fix.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The strongbox is a `hitBonus` status that lasts the fight, with one stack for each 5 coin taken in one load | Keep the box's coin total in `LineState` and count stacks from the total | An enemy's attack can grow only through a status or a core count. `LineState` has no box field. The two rules differ only when partial loads together cross a 5 | Add a box field to `LineState` and count stacks from the total in `foes.ts` `load` |
| The net is a bail, and Hold does not save the line | A net that Hold stops, or a net that only hits | 4.1: "his net falls on a riding line of 25 or more"; "stay under his mark, or land". A bail lets the debt bill it | `foes.ts` `net`: spend a Hold first |
| Penance is a second hit by the Sister, after her base hit | Raise the base hit's number | Neither an enemy op nor an intent's words can change another op's amount. Closing in therefore applies to both hits | Give penance a status the attack reads |
| A seized trick waits on the exhausted pile | Take it out of every pile | It shows on a screen, and core's `toExhausted` and `toDiscard` move it | `foes.ts` `seize` |
| A seize takes the trick nearest the top of the discard pile | A random trick, as the T3 simulation chose | The same state always gives the same result, and the intent can say which trick | `foes.ts` `seize` |

## Late notes

The file held 50 rows (LN257 to LN361) at every read. No row was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's. |
| LN258 | taken | The parties act on the line, which is the skating turn: its tricks, the landing and the ride. |
| LN259 | taken | The Levy's loot is the `loot` hit word, the Licensed's fee and the Pay Wagon's load. Each takes coin and is tested. |
| LN260 | taken | The brutes' grab (no riding; land only on the grabber) and the mending bite are tested in promise 22. |
| LN261 | taken | The collector's side: polish, rope, heave and sand, each built and tested. |
| LN262 | not mine | The debt units'. |
| LN263 | not mine | The debt units'. |
| LN264 | not mine | The debt units'. |
| LN265 | not mine | The owner's verdict on the publisher. |
| LN266 | taken | No name, figure or text from the setting. Test foes are named "Test <word>". |
| LN267 | not mine | T6's. |
| LN268 | taken | No copyright notice is written. |
| LN269 | taken | Each word acts its party's want in 4.1, in the game's own words. |
| LN270 | taken | Nothing names the setting's collector. |
| LN271 | not mine | T6's. |
| LN272 | not mine | T6's. |
| LN273 | taken | Every party's act on the line is built: 12 words and 3 hit words, each tested. |
| LN274 | taken | Roles and wants, with the game's own words. |
| LN281 | not mine | T6's. |
| LN282 | not mine | T7's. |
| LN283 | not mine | A4's. |
| LN314 | not mine | T7's. |
| LN315 | not mine | The forks unit's measures. |
| LN316 | taken | Its part on unseen growth: promise 30's test shows no foe's hit grows unless its words say so. |
| LN317 | not mine | The offer (debt-hub). |
| LN318 | not mine | The offer. |
| LN319 | not mine | The offer. |
| LN320 | not mine | The offer. |
| LN321 | not mine | The offer. |
| LN322 | not mine | The offer. |
| LN323 | not mine | The offer. |
| LN326 | not mine | The offer. |
| LN324 | not mine | The offer. |
| LN325 | not mine | Growth systems (the plan). |
| LN327 | not mine | Growth systems (the plan). |
| LN329 | not mine | T7's. |
| LN331 | not mine | T7's. |
| LN343 | not mine | T7's. |
| LN344 | not mine | Speed (debt-fight). |
| LN345 | not mine | The weighing (debt-hub). |
| LN346 | not mine | T5's. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. |
| LN349 | not mine | T5's. |
| LN350 | not mine | T5's. |
| LN351 | not mine | T5's. |
| LN352 | not mine | T5 measures which parties change the turn's end. The words that party acts use are built as 4.1 gives them. |
| LN353 | not mine | T5's. |
| LN358 | taken | `names.py check` was run on the one new name a player sees, "Strongbox": it has not been searched. The lane has no `names/searched.json`, so the search is left to the integrator, together with the pack's "Load the Strongbox". |
| LN361 | not mine | The pack's and the acts' marks. |

## Done

- Built the parties' words to the line, the hit words, the hidden intent, the let-go of a fallen foe and the foes'
  check, as types.ts and 4.1 describe them.
- Wrote 18 test foes and 25 tests. 24 pass. The test that waits on the pack is listed under Open.

## Open, worst first

1. Promise 30 on the pack's foes cannot run until the pack imports (`keys.ts` `fight` on hyphenated keys). It will
   then fail on the Pay Wagon's load order until item 2 of "For the integrator" is fixed.
2. The pack's status table does not include `strongbox` (item 1 of "For the integrator").
3. "Strongbox" has not been searched with `names.py search`.
