# T4 r1 p0 integrator: the line and the debt, joined

The lane is `yard-trunk-lanes/only-skating/gameplay`, from `e6b091188`. Paths below are under
`yard/games/only-skating/` unless they start with `yard/` or `docs/`.

## Result

The eleven units' work and the architect's contract are one change, committed as fifteen checkpoints: one for the
contract, one for each unit, and three for the integrator's fixes. The head is `eeee640f0`.

- `pnpm yard check --stage T4 --game only-skating`, at the head: all 10 checks pass, including the 6 gates and the
  band `content.card-words`.
- `pnpm game --game only-skating`, at the head: ok in 598 s. The fast tests ran 6,316 tests in 421 files, and all
  passed.
- The game's own suite: 421 tests in 26 files, all passing. The one sweep-tagged test runs in the soak.
- On one worker, the game's soak file passed 10 of 10, and the offer sweep (LN345) passed.

## Checkpoints

| Commit | Unit | What it holds |
|---|---|---|
| `e7ccfc6b8` | architect contract | plan, types, state readers, both tunings, cards, keys (with the id fix below), the fight helper, tsconfig |
| `31edfa3fe` | line-turn | data, state, landing, card ops, payload, index, the fixture, 4 test files |
| `28dff14d2` | line-ride | ride.ts, ride.test.ts |
| `c50c43267` | line-foes | foes.ts, the test foes, foes.test.ts |
| `6bb2f8155` | line-words | words, scales, 2 test files |
| `a75a101fa` | line-value | value, counts, observe, 3 test files |
| `0aa3dedbe` | debt-fight | debt index, fight, observe, 2 test files |
| `71014a9ef` | debt-hub | run, hub, weigh, value, 3 test files |
| `b2ddd48f9` | pack | the probe pack, Act 1, parts, the map, 7 test files |
| `d3cd4c222` | acts | Acts 2 and 3, acts.test.ts |
| `cf2b2bd5b` | forks | players/, the job in forks.json, 2 test files |
| `f6d8947d6` | docs | the mechanic page |
| `e45c808b6` | integrator | Tier 0 holds a payload to its own plan (yard/packages/sim) |
| `35728dd07` | integrator | the units' contract asks |
| `eeee640f0` | integrator | the Cook's pot, the free-flip arm dropped, the page's last notes |

No checkpoint shrank a tracked file.

## What the join needed, and what I changed

1. **The pack did not load.** `content/keys.ts` `fight()` made case ids from the story's page keys, which hold
   hyphens. Core refuses a hyphen in an id. `fight()` now turns each hyphen into an underscore. Every unit reported
   this, and every pack test, the gate and every forks chunk waited on it.
2. **Tier 0 failed every landing.** The screen's Incoming is the turn ended on the module's `none`, and while a line
   is open `none` is a ride, which raises every hit by 2 for each turn ridden. A landing commits no card, so
   `tier0Step` held it to that Incoming. I fixed the check: `yard/packages/sim/src/bot.ts` now holds every payload that
   is not `none` to its own plan, as it already held a spend. This file belongs to the gameplay lane. Regression test:
   `yard/packages/sim/test/contract/tier0-payload.test.ts`, which fails without the fix. Ask `T4-incoming-payload` is
   answered and closed. Every game's fast tests pass with the change (6,315 in the loop).
3. **Promise 8's example.** Its words hold as built: each hit she takes is the hit the intent showed before that
   ride. While a line is open, the intents count the ride she is about to make. `test/ride.test.ts` now reads the
   intents as she ends each turn, and checks the foes' closing-in stacks after two rides. The page says this in 2.2.
4. **A grab was freed by the landing before it.** `settleFoes` freed a grab whenever `landedOn` held the grabber, so a
   grab put on her in their turn fell off at once. The landing now frees the grab itself (`landing.ts` `land`), and
   `settleFoes` frees a grab only when its foe has fallen. The grab example in `ride.test.ts` passes, and its planted
   break is now the old rule.
5. **The line's worth ignored fork quick-line's `seven` arm.** `value.ts` read a reader's step from its data. It now
   reads the step through `readerAt`, as the words and the landing do. Regression test in `value.test.ts`.
6. **Progress gave no credit for damage in a fight with a mender.** `LineState.mostTaken` keeps, for each foe, the
   most health a landing has left it down. `lineProgress` counts that or the foe's present loss, whichever is
   larger, so a mend takes nothing back. Regression test in `value.test.ts`.
7. **The other units' contract asks:**
   - the plan's `scalesSaid` now has words for hold-reader's other arm;
   - `closeIn` is exported, and `counts.ts` uses it instead of a copy;
   - `LINE_EV.saved` is a new event: Marble Bearings' save is now said;
   - the cue's words are "Hold saves it", which stays true with Marble Bearings;
   - Slate Grip Tape's Hold and the curve arm's multiplier at the 720 are now `LineTuning` keys (`parts.slateGrip`,
     `curveAt720`).
8. **The Walking Cathedral did nothing of the Wrights'.** It now opens with the Wrights' seize, once in a fight. A
   seize in its two-act cycle would strip the deck, the soft-lock the pack unit found. `acts.test.ts` lists no known
   exceptions now. The Wrights' ask is the seize alone, because the Cathedral stands alone and has no one to mend.
9. **The Cook's pot was 8 where the page has 22 while she is grabbed.** The line has a new foe word, `squeeze`: a hit
   of its own, dealt only while that foe has her grabbed. The pot is now 8 plus a squeeze of 14. A turn she ends
   without landing on the Cook while he holds her costs 22, and a landing on him spares her 14 (LN352's waiter). The
   intent says it in words ("hits 14 more if it has you grabbed"), and Incoming adds it. Promise 30's reading counts a
   squeeze the intent says while the foe holds her. Test foe `tf_squeeze` and its example are in `foes.test.ts`.
10. **Fork quick-line's `freeFlip` arm had no rule.** The page names "a free flip that draws" but gives it no card or
    rule. The arm played exactly as the built arm, so T5 would have measured two equal arms. I took it out of
    `forks.json` and out of `LineTuning`. The fork keeps `six` and `seven`, the job has 25 arms, and the page's 13.3
    says why.
11. **Names (LN358).** The units searched 37 names into scratch copies, because the research folder was not their
    path. It is mine, so their rows are now in `docs/yard/only-skating/research/names/searched.json`, each judged
    "as proposed", as their reports judged them. I searched "Strongbox" and judged it the same way (a plain word;
    books, songs and a paper). `names.py lint` is clean.
12. **The page.** As-built notes were added where the build made a sentence untrue:
    - 2.2: what the intents show while a line is open;
    - 2.5: the weighing's cost includes breath for the boss's fight, half of it at the chance p;
    - 4.1: the cue's words;
    - 9: the example ends on 53 health, not 48 (core rule 54, and the strongbox);
    - 10: the follow-ups' own kind of stop;
    - 13.3: the quick-line fork's arms.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Tier 0 holds every non-`none` payload to its own plan | Change the line's `none` so the screen shows plain hits | The contract's probe ends turns on `none`, and `""` is refused while a line is open (line-turn's report). Riding is what a turn with nothing chosen does. | Revert `e45c808b6`; make `none` a landing |
| While a line is open, the intents show the ride's hits | Intents at the current Ridden | That is core's forecast on `none`. A landing takes less than shown, never more. | As above |
| The landing frees the grab | Check the phase in `settleFoes` (line-ride's fix) | One place frees it, at the moment the rule says | `landing.ts` `land`, `foes.ts` `settleFoes` |
| Progress keeps the most each foe was down | Kill-only credit where a foe mends | line-value's request; a mender fight showed no progress until a kill | `LineState.mostTaken`, `value.ts` `lineProgress` |
| The Cook's pot is a squeeze the intent words, not a hit the intent counts | An `if` on a player status "grabbed" | Core has no condition that reads a module, and a second grab record would have to stay in step with `grabbedBy`. Penance is built the same way. | `content/act2.ts` the Cook; `foes.ts` `squeeze` |
| The Walking Cathedral seizes once, in its opener | Stained Glass seizes in its cycle (acts' suggestion) | A seize every other act strips the deck (the pack's soft-lock, LN154) | `content/act1.ts` `shrine_walker` |
| The Wrights' ask is the seize alone | Keep the mend in the ask, and exempt the Cathedral | 4.1's ask is "fell the one who holds it" | `test/acts.test.ts` `ASKS.priests` |
| `STOP_KINDS` and `STATUS` stay as they are | Add `again`, `strongbox`, `dues` to keys.ts | The modules own their statuses and the map types its own kind; nothing reads them from keys | `content/keys.ts` |
| Names judged "as proposed" in the research's file | Leave the rows in the units' scratch | LN358; the units judged them so in their reports | `names.py taken` |
| Fork quick-line loses its free-flip arm | Invent a card for "a free flip that draws" | The page gives the arm no card or rule; built as written, it plays as the built arm | Define the card, then add the arm back to `forks.json` and `LineTuning.quickLine` |

## Verification

- The gate, in the lane at the head: 10 of 10 pass (verdicts `scratch/checks/only-skating/verdicts/T4.json`).
- `pnpm game --game only-skating`: ok in 809 s at `35728dd07`, and ok in 598 s at the head (`eeee640f0`). The logs
  are `game-1.log` and `game-2.log` in my scratch (`yard-trunk-lanes/only-skating/scratch/T4/r1/p0/integrator`).
- Each regression test was run on the old code and failed there:
  - the Tier 0 plant: "Incoming showed 9, but the enemy turn did otherwise after endTurn:";
  - the reader step: 0 where 0.765 was expected;
  - mender progress: 0 where 0.3 was expected.
- On one worker after the Cathedral's and the Cook's changes: `test/game.soak.test.ts` passed 10 of 10 (promise 22 on
  the pack's foes, and no fight at the turn cap). The offer sweep in `test/hub.test.ts` passed, so both players take
  more gifts than none and fewer than they are shown (`soak-1.log`).

## Late notes

As `late-notes.md` stood at my last read, it held 50 rows, LN257 to LN361. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | The line is joined and plays: tricks, a landing, a ride, a bail, spin |
| LN259 | taken | The Levy's loot hit word and the Pay Wagon's load, joined; Tier 0 now holds on their fights |
| LN260 | taken | The brutes' grab holds as the rule says (fix 4), and the Cook's pot costs a grabbed waiter (fix 9) |
| LN261 | taken | The collector's polish, rope, heave and sand play in the pack; no name of the setting's |
| LN262 | taken | The offer with Walk on, and breath and the Bailiff, joined |
| LN263 | taken | `seven20: 4` keeps its dated comment; promise 11 and 12's tests pass |
| LN264 | taken | The gods' line at a let-off (`OWNER_LINE`), once, in debt.test |
| LN265 | not mine | The owner's verdict |
| LN266 | taken | Names searched and judged in the research's file (fix 10); `research.names-list` passes |
| LN267 | not mine | T6's |
| LN268 | taken | No copyright notice anywhere |
| LN269 | taken | Each party's act is in its fights (acts.test, with no known exception now) |
| LN270 | taken | The collector is the lord; no name of the setting's |
| LN271 | not mine | T6's |
| LN272 | not mine | T6's |
| LN273 | taken | All fifteen parties fight in the probe, each asking its act (fix 8) |
| LN274 | taken | Keys by role; names the game's own, searched |
| LN281 | not mine | T6's |
| LN282 | not mine | T7's |
| LN283 | not mine | A4's |
| LN314 | not mine | T7's |
| LN315 | taken | The forks job's five readings on every arm, joined (forks unit) |
| LN316 | taken | As built by the units: two gifts at a Rest, Owe It on gifts held, the spot's switch, no unseen growth (promise 30) |
| LN317 | taken | Any number of the gifts shown can be taken (promise 29) |
| LN318 | taken | The `unasked` arm with its dated comment; fork `offer` measures it |
| LN319 | taken | Fork `offer`'s direction reads it |
| LN320 | taken | Fork `offer`'s arms |
| LN321 | taken | `weighed` with Walk on is the default |
| LN322 | taken | Promise 29's sweep prints the refusing share; it is too high (found 2) |
| LN323 | taken | Promise 29's test fails a player that takes every gift |
| LN326 | taken | Walk on is an act of the hub, and the run policy plays the weighing's order |
| LN324 | taken | Fork `offer` puts take-everything last |
| LN325 | taken | The plan's growth says how each system is reached |
| LN327 | taken | As LN325 |
| LN329 | not mine | T7's |
| LN331 | not mine | T7's |
| LN343 | not mine | T7's |
| LN344 | taken | Speed is `debt.hooks.afterDraw`; core has no new member |
| LN345 | taken | Promise 29's sweep plays both players; the table and its rule are on the page |
| LN346 | not mine | T5's measure; the part is on the second trick, with the switch `line.bellMetal` |
| LN347 | not mine | T5's; `measures.ts` reports wins by route |
| LN348 | not mine | T5's; fork `offer` gives the three arms |
| LN349 | not mine | T5's; fork `gift-size` has `round1-flat` |
| LN350 | not mine | T5's; `measures.ts` reports the riding share and bails |
| LN351 | not mine | T5's; `measures.ts` reports gifts by gift |
| LN352 | not mine | T5's to measure; the Cook's pot now makes a grabbed waiter pay (fix 9) |
| LN353 | not mine | T5's; `measures.ts` reports Winded and Held a run |
| LN358 | taken | Fix 10 |
| LN361 | taken | Each case's party and spot are its `marks` |

## Open, worst first

1. **The refusing share is not "well between" none and all** (LN322). debt-hub's sweep reads 0.93 for the run policy
   and 0.99 for the lookahead, and 1.0 in Act 3. The decks the run policy drafts never hold five half turns, so the
   weighing reads `pBlind` everywhere. T5's forks draft populations and read it again, which needs ask
   `T4-forks-lift`.
2. **Scout the Spot takes "the best" by a stated rule**, not by the player's pick (ask `T4-pick-shown`).
3. **A follow-up stop shows no party or spot** until it is reached (ask `T4-follow-marks`).
4. **`ridden` and `held` show too little** in T5's counts reading (ask `T4-counts-payers`).

Left for T5, not defects of this build:
- The riding share is 7% in whole runs, where the page reads about one in seven (LN350).
- The forks' neutral read stands in for 15.5's: a growing hit is read at its base.
- An offer a person leaves without taking any act is not kept in `offers`. Harness players always answer.

## Not done

- No fork was measured, and no confirm seed was used. That is T5's work.
- Cans are not built (ask `T3-cans`, from T3).
