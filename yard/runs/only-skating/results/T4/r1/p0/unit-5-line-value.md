# T4 r1 p0 unit-5-line-value: the line's worth, progress, counts and screen

Unit `line-value` of the architect's plan, in the lane `yard-trunk-lanes/only-skating/gameplay` at `e6b091188`. Every
path below is under `yard/games/only-skating/`. Nothing is committed.

## What I wrote

| Path | What it is |
|---|---|
| `mechanics/line/value.ts` | `lineValue`: an open line at a search's leaf is worth what it lands for next turn over a fresh line. That is the tricks in it plus the next hand's likely tricks, at the spin it keeps with the next hand's spin on top (a half turn unwound first, none with Air; a quarter more with Air), plus a reader in it at what the next hand's tricks of its kind add, plus a reader the next hand brings at what the line holds. It is priced at the leaf's 0.6 a foe health and `KEEP` (0.85) of it, with Hold above a fresh line's at `HOLD` (2) a pip. It is 0 once the fight is won (promise 20). `runWorth` multiplies nothing, because the line carries nothing into the run. `lineProgress`: the share of the fight's starting foes' health that the landings took. `lineRelicWorth`: the nine parts the line reads, in health a fight. The debt prices Cracked Deck, Hook Bearings and Bailiff's Receipt. |
| `mechanics/line/counts.ts` | The five counts of 13.6 (`line`, `ridden`, `hold`, `held`, `spin`), each with its read, set, sentence, claims and core mechanic ("the line", "spin"). Each `set` leaves a state the rules can reach: the line at 0 is a new empty line, Ridden moves closing in on every foe, and a lower spin takes the Wind Ups first. |
| `mechanics/line/observe.ts` | `LineView`: the line and its tricks; `lands` by foe uid (`landingOf`'s `deals`, only the grabber while she is Grabbed); spin in degrees with its multiplier; Ridden and closing in; Hold left and spent; the spot; her marks; sand, the net, seized tricks. `narrate`: "Lands for 84 (line 21 ×4, a 720).", "Rides on with 28 in the line, spin 180: Ridden 1, every hit on you is 2 more." `tell`: one line per line event ("Bail: the line of 40 is lost."). `amountNow`: a reader's number now ("15"). |
| `test/observe.test.ts` (12), `test/value.test.ts` (17), `test/counts.test.ts` (10) | On line-turn's fixture game. 39 pass in about 6 s. |

`tsc` is clean on these files.

## Promises and breaks

- **Promise 3.** It holds on every state of random and greedy walks through the fixture's fights with three decks. For
  each `land:<foe>` the menu lists, the screen's number equals the plan's `landed`. The step then takes exactly that
  from the foe's Block and health, and carries the rest through the next foes' Block, with core's reckoning for a
  Rattled foe. No payload commits a card, and the line states no `forecast`.
  - Break: a screen that shows count × spin and ignores the hit a Rattled foe takes. Caught by the example.
  - Break: a payload whose `cards` lists a card. Caught by the example.
- **Promise 23.** Progress never falls on the walks, including a fixture with a mending bite planted. A foe that comes in
  later counts for nothing, and the starting foes down make it 1.
  - Break: a progress that does not account for a mend. Caught by the example.
  - Break: a progress that falls each turn. Caught by `mechanic.contract`'s probe.
- **Value by behaviour.**
  - In the example, a 540 under three Braces on the rail, from a deck rich in spin, makes the searching player (t2)
    ride with the value and land without it. At that position, the ride's leaf is above the landing's with the value
    and below it without.
  - Over the fixture's fights it rides on 7 of 45 turn ends.
  - Break: a value of 0. Caught by the example, which then lands.
  - Break: a value that writes what it reads. Caught by `mechanic.contract`'s probe (`mechanic.value`).
- **Counts.** The tests check five things:
  - Each count reads what the screen shows at every state a greedy player reaches.
  - Each `set` reads back.
  - Each source a claim names shows on a position.
  - Each claimed move shows at its gate, read as sim `counts.ts` reads it: taken away before the step, or for Ridden's
    first ride, set back between the turns.

## Read on the pack

The pack does not load in the lane: `content/keys.ts` `fight()` makes hyphenated case ids. The pack unit reports that
fault. I loaded the pack through the pack unit's patched `keys.ts` copied into my scratch
(`scratch/T4/r1/p0/unit-5-line-value/redirect.mjs`), and read the following.

- **The T4 gate** (patched keys): all 10 checks pass, including `mechanic.contract` (which runs the probe over the
  value, progress and counts), `mechanic.scales-said` and `engine.promise-examples`. The verdicts went to the game's
  scratch, `scratch/checks/only-skating/verdicts/T4.json`. That run used the patch, so the integrator runs it again
  after the keys fix.
- **Promise 3 and progress on all 44 cases.** Random and greedy walks with three decks reached 5,978 states and listed
  5,863 landings.
  - The screen equals the plan's `landed` on every landing.
  - Progress never fell, through the Wrights', the Greedyguts' and the Cook's mends. It rose 764 times.
  - The value was finite and wrote nothing.
- **The riding share** over whole runs (t2, Regular, 10 dev seeds): 51 of 727 turn ends ride (7%); greedy rides 5%. The
  page reads about one in seven.
  - The share depends on the size of the value: ×1.2 rides 24% and ×1.5 rides 36%. On a plain line, the margin between
    riding and landing is 1 − `KEEP`, so the share is a knife edge.
  - I kept T3's `KEEP` and leave the reading to T5 (LN350).
- **`content.counts-explained`** (T5's band), run as T5 will run it: 12 dev Hard runs with greedy and the first-time
  player.
  - `line` and `spin` read as claimed.
  - `hold`: no plain run played a grab, and the turn raised it in 3 fights (Grip's or Slate Grip Tape's Hold on a new
    line). Its claim is corrected to `raisedBy: ["card", "turn"]`; grabs raise it as well by the rules.
  - `held`: Hang On was never drafted, so the count stands in 3 fights and shows nothing (LN353's question).
  - `ridden`: shows in 16 fights where 24 are needed. Under cover, closing in costs Block, and the reading counts only
    health. It shows when a hit passes on a Hold.
  - I filed ask `T4-counts-payers` to the harness: the reading skips the re-read with a count's own cards once the turn
    has raised the count, so the reading never meets Hold with grabs or held with Hang On.

## For the integrator: contract changes I need

1. **Progress memory.** "The largest share" needs memory, which `LineState` does not keep. Under the contract as
   written, `lineProgress` reads the case's starting foes. Where a foe of the case can mend, it credits only foes that
   are down; elsewhere it credits each foe's health lost. That never falls, but in a fight with a mender it gives no
   credit for partial damage. The change:
   - Add to `LineState` (`mechanics/types.ts`) `start: number` (the foes' health as `initLine` makes the line) and
     `taken: number` (the health `land` took from foes, never lowered).
   - In `landing.ts` `land`, add to `taken` the health each hit took.
   - Make the body of `lineProgress` this line, and drop `mends`:

     ```ts
     return s.start <= 0 ? 0 : Math.min(1, s.taken / s.start);
     ```
2. **`closeIn`.** Export `closeIn` from `mechanics/line/ride.ts`. `counts.ts` `setRidden` has a copy of its five lines.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Progress reads the case's starting foes, with kill-only credit in a fight where a foe can mend | Wait for the memory fields | No `LineState` field remembers health; a Wright's mend lowers any share that does not remember it. The pack walk: 0 falls in 5,978 states | Make contract change 1 |
| `KEEP` 0.85, `HOLD` 2 and `READER_PLAYED` 0.5, taken from T3's `sim7.py` `line_worth` | Sizing up to hit one ride in seven | 11.4: sized by behaviour. The share is between none and all (fixture 16%, pack runs 7%). The plain line's margin is 1 − `KEEP` | Change the constants in `value.ts` |
| The value reads the unwinding as still to come at a search's leaf (`phase` "enemy"), and as done in her turn | Unwind always | The leaf is read after their turn and before her turn starts (core `endTurnThroughEnemyTurn`) | `value.ts` `kept` |
| `amountNow` gives the card's own number with its count read now; the spot's 2 and the parts' bonuses are left out | Include every bonus that holds now | The card's words say the number; the spot and parts show where they are | `observe.ts` `lineAmountNow` |
| The screen shows only the five counts 13.6 declares; the fight's bails are left off | Show "Bailed this fight" | A count the screen shows and does not declare is read as unexamined (LN172, LN174); Everybody Falls shows bails in its number now | Add `bails` to `LineView` and declare a count for it |
| `hold` claims the turn as well as a card | 13.6's card alone | 12 pack runs: turn 3 fights, card 0; the rules raise Hold both ways | `counts.ts` |
| `line` keeps 13.6's claim of a card alone | Add the turn (Hang On reading a spent Hold) | No plain run of the pack showed it; a test shows the rule | `counts.ts` |
| `tell` says a ride as "The line rides on: Ridden N." and `narrate` says the page's "Rides on with N in the line, spin D" | `tell` alone | `tell` sees only the event's number; `ride` gives no `say` | Give `ride`'s `emitMech` a `say` |

## Late notes

When I last read `late-notes.md` it held 50 rows, LN257 to LN361. None came in while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's: the sixth game exists. |
| LN258 | not mine | T1's theme. The line the units build is skating's turn; mine is its worth, counts and screen. |
| LN259 | not mine | The Levy's loot is line-foes' and the acts'. |
| LN260 | not mine | The brutes are the acts' work. Their mending bite never lowers progress (pack walk). |
| LN261 | not mine | The collector is the acts'. |
| LN262 | not mine | The debt units'. |
| LN263 | not mine | The 720 is the architect's tuning and debt-fight's let-off. My screen says "a 720" at four half turns. |
| LN264 | not mine | The gods' line is debt-fight's `tell`. |
| LN265 | not mine | The owner's verdict. |
| LN266 | taken | My files add no name, figure or text of the setting. The screen's words are the line's own: line, spin, Hold, the spot. |
| LN267 | not mine | T6's finish. |
| LN268 | taken | My files hold no copyright notice. |
| LN269 | not mine | The parties' design. |
| LN270 | not mine | I name no character. |
| LN271 | not mine | T6's style. |
| LN272 | not mine | T6's style. |
| LN273 | not mine | The parties are the acts' and line-foes'. |
| LN274 | not mine | Names and roles are the architect's keys and the acts'. |
| LN281 | not mine | T6. |
| LN282 | not mine | T7. |
| LN283 | not mine | A4. |
| LN314 | not mine | T7. |
| LN315 | not mine | The readings are T3's and the forks unit's. |
| LN316 | taken | Its count rule: the line's screen shows only counts it declares, each with its 13.6 sentence. The foes' unseen growth is line-foes' (promise 30). |
| LN317 | not mine | debt-hub. |
| LN318 | not mine | debt-hub and the architect. |
| LN319 | not mine | debt-hub. |
| LN320 | not mine | debt-hub and forks. |
| LN321 | not mine | debt-hub. |
| LN322 | not mine | debt-hub. |
| LN323 | not mine | debt-hub. |
| LN326 | not mine | debt-hub. |
| LN324 | not mine | debt-hub and forks. |
| LN325 | not mine | The plan and the map. |
| LN327 | not mine | The plan and the map. |
| LN329 | not mine | T7. |
| LN331 | not mine | T7. |
| LN343 | not mine | T7. |
| LN344 | not mine | debt-fight. |
| LN345 | not mine | debt-hub. |
| LN346 | not mine | T5's. My `relicWorth` prices Bell-Metal Bearings on its built arm. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. |
| LN349 | not mine | T5's. |
| LN350 | not mine | T5's to measure. Above: the built value rides on 7% of turn ends in whole pack runs, and the share is sensitive to the value's size. |
| LN351 | not mine | T5's. |
| LN352 | not mine | T5's. |
| LN353 | not mine | T5's. Above: held shows nothing in 12 pack runs because Hang On is never drafted. |
| LN358 | taken | I added no player-visible name; my words name the line's counts and the spot's shapes, as the page does. |
| LN361 | not mine | The pack's and the acts' marks. |

## Done

- Built `value.ts`, `counts.ts` and `observe.ts` to the architect's stubs, reusing line-turn's `landingOf`,
  `lineCount`, `countOf`, `landingHalf`, `trickWorth` and `grabber`; line-ride's `unwound` and `closingFor`; and
  line-turn's `newLineHold`.
- Wrote 39 tests: promises 3, 20 and 23, the value's parts, the value by behaviour, the five counts, and six breaks.
  Each break runs its example on a planted copy, and two of them also run `mechanic.contract`.
- Read the pack, through patched keys: the T4 gate passes; promise 3 and progress hold on all 44 cases; the riding share
  is 7%; and I read the counts as T5 will.
- Corrected `hold`'s claim. Filed ask `T4-counts-payers`.

## Open, worst first

1. **The pack does not load in the lane** until `content/keys.ts` `fight()` makes valid case ids. That fault is the
   pack unit's and goes to the integrator. My tests run on the fixture.
2. **Contract change 1** (progress memory) is still to make. Until then, a fight with a mender credits only foes that
   are down.
3. **The riding share is 7% in whole pack runs**, where the page reads one in seven. That is T5's to read (LN350).
4. **`ridden` and `held` show too little** in T5's counts reading.
   - `ridden`: closing in costs Block under cover, which the reading does not count.
   - `held`: Hang On is not drafted (LN353). This waits on ask `T4-counts-payers` and on T5.

## Not done

- The value's whole-run test runs on the fixture's fights and not on the pack's runs. It moves to the pack's `game`
  after the join.
- No confirm seeds were used.
