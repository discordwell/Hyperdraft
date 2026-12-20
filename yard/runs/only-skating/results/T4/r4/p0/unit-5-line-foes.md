# T4 r4 p0 unit-5-line-foes: the parties on the line

Unit `line-foes` of the architect's plan, in the gameplay lane (`pnpm yard stage where T4 --game only-skating`). Paths
are under `yard/games/only-skating/`. Nothing is committed.

## What I built

| Path | What it is |
|---|---|
| `mechanics/line/foes.ts` | The 13 `LineFoeEv` words and their intent clauses; the line's hit words (cue, loot, lantern, oath, the Kick's and the Catch's `due-` flags); the Forewarned's hidden intent; `foesAtTurnStart`, `foesAtRide`; `foesBeforeBlock` (loot); `foesCheck`; the foes' statuses `FOE_STATUSES` (strongbox, lantern, oath, cue). |
| `test/helpers/foes.ts` | Test cards of their own (a trick of each kind, a plain card, a guard that joins no line), one test foe per word and hit word, a biter, a Forewarned, a dummy and a brood at its cap, and a fight for each. Laid over any base game with `FOE_STATUSES` added. |
| `test/foes.test.ts` | 36 tests: the words, each word through the engine, promises 39 and 42, the check, what an intent shows is what lands, three breaks. |

`npx vitest run games/only-skating/test/foes.test.ts`: 35 pass and 1 fails, in about 1 s. The failing test is loot
through the engine. It needs one line in `ride.ts`, listed under "For the integrator". `tsc -p games/only-skating`
shows no error in my three files.

## The words as built

- **A riding line** in their turn is one she ended her turn on a ride with, with a card in it (`riding`). An empty line
  that stays on is no riding line.
- **Polish** takes the last trick off a riding line: its points, and its print at its tier off the bar. A plain card is
  no trick, so polish leaves it. Under Four Under nothing comes off.
- **The net** takes 1 Grip off a riding line of `n` points or more. It does not bail the line (LN500, LN501).
- **The rope** stops grind tricks on her next turn. **The whistle** stops riding with a card in the line on her next
  turn. `payload.ts` ends both as that turn ends.
- **The grab** lasts while the grabber stands (11.4). She cannot ride with a card in the line, and she lands only on
  him. With an empty line she can still stay on. When he falls, she is free at her next turn's start.
- **The fee** takes `n` coin in their turn from a riding line, never below 0. **Sand** adds `n` to what her next
  landing loses. **The mark** makes her next landing a fifth smaller. A landing spends both (`payload.ts`).
- **The Teeming eat** the spot's bonus by a move their intent shows (LN651), never by a count of turns.
- **A seize** moves the trick nearest the top of her discard pile to the exhausted pile. It goes back to her discard
  pile at her first turn's start after the Wright falls.
- **Penance** is a separate hit of `n` for each trick she played in the turn just ended. The screen reads the count
  from LineView `tricksThisTurn`.
- **The load and wages** are carried from round 2.
- **The cue, the Lantern Men and the Oathless** make a hit harder through a `hitBonus` status of the line's own.
  Lantern and oath are sized at her turn's start: 2 for each blessing she holds, 3 for each debt she owes. The cue's
  size is put on a Mummer whose move that turn is a cue, as she rides, and taken off at her next turn's start. The Ride
  on price therefore shows the doubled hit (LN502), and the intent says "doubled if you ride".
- **Loot** takes as much coin as a hit passes her Block. Its words are the readers' own (T7-cold-words 1):
  "whatever your Block doesn't stop, you lose in coin".
- **The Forewarned** (party `seers`): the intent is hidden while she has not landed since her last turn's end and the
  line holds a card. A landing shows it at her next turn.
- **No clause says its move's verb again** ("Polish: takes your last trick if you ride"; ask T7-foe-words).

## Promises and breaks

- **Promise 39.** The searching player (`t2`) plays each plant to an end inside 40 turns. A landing is listed on every
  turn the line holds a card. 4.3's plants:
  - her last scoring card seized: a loss to the closing-in hit;
  - polish every turn: a win;
  - no Grip and a full brood: a win.

  The line's other driven states (Grabbed, Roped and Whistled every turn, the net, a mending bite, the sand) all end in
  a win.
  - Break: a grab that also forbids the landing. Caught by the example: "Grabbed every turn: no landing listed with a
    card in the line" (and by `fights.every-fight-ends`).
- **Promise 42.** The Forewarned's intent is hidden on the turn her line rode into, and shown after a landing. No other
  test foe's intent is ever hidden, whether she rides or not.
- **Promise 15, the foe's half.** Polish takes nothing under Four Under.
  - Break: polish on a line that did not ride. Caught by polish's example.
- **What an intent shows is what lands** (round 2's promise 30, whose class still holds). Each foe stands alone with no
  line and acts 12 times. Every intent's hit equals the health it takes, and every act but a boss's deals the same each
  time. This holds on the fixture's foes, the test foes and every foe of the pack.
  - Break: a size that grows by an oath stack each turn with no words. Caught by the example.
- **The check.** On the test foes it reports nothing. Each of these is named:
  - a missing status;
  - a load before its act's hit;
  - wages with no call;
  - a word or a hit word no module reads;
  - a word of another party;
  - a size on some hits of a foe and not others;
  - a cue move with a hit that is no cue.

  The pack passes.
- `pnpm yard check --stage T4` (06:45, others mid-build): `engine.promise-examples` names promises 3, 4, 24, 40, 47 and
  49 as having no example. 39 and 42 are not among them. `mechanic.contract` failed on the Carver's Bailiff's face hit,
  which is the debt's. Neither fault is in my paths.

## For the integrator

1. **`mechanics/line/ride.ts` `lineBeforeBlock` must call `foesBeforeBlock(es, s, hit, answer)` before it returns its
   answer.** Without it, loot takes no coin. Two tests fail on this: `foes.test.ts` "loot through the engine" and
   `acts.test.ts` "the Levy".

   ```ts
   const answer = { pass: hit.amount, block: !passes };
   foesBeforeBlock(es, s, hit, answer);
   return answer;
   ```
2. `content/index.ts` already states `FOE_STATUSES`. If a game's foes say `load`, `cue`, `lantern` or `oath` and its
   statuses lack the matching status, `foesCheck` names it (`line.foe-status`) and the word throws when it first acts.
3. Answers to the asks addressed to the gameplay lane, for `pnpm yard ask --answer`:
   - `T7-foe-words`. Every clause in `foes.ts` is rewritten. None repeats its move's verb. Penance has no trailing
     comma. The Provost's example flag is gone with the bail. "Until it falls" now reads "until this foe falls". The
     Wright's mend words ("heals Wright for 5" beside a twin) are core's `mend` text, not the line's, so that part
     stays open for the harness.
   - `T7-penance-sum`. The penance part's `n` stays the rate, because an enemy's operation takes a whole number. The
     count is LineView `tricksThisTurn` (the contract; `line/observe.ts` builds it), so the chip can show rate times
     count.
   - `T7-ridden-forecast`. Ridden is gone (synthesis 17). No foe status counts a ride. The closing-in hit is the line's
     own hit, priced on the Ride on button.
   - `T7-cold-words`, part (1). Loot now uses the readers' sentence, and the other clauses are rewritten as above. Part
     (2): the Strongbox note no longer says "stack", and Ridden is gone. Parts (3) to (5) belong to other paths.

## Carried and dropped from round 2

- **Carried, refit to a line that is never lost.** Polish on a riding line only, with its break. The fee. Sand. The
  whistle. The grab and the grabber's fall. The seize and the Wright's fall. Penance. The load and its place in the
  act. Wages. Loot. The Forewarned. The words' clauses. Round 2's promise 22 states, now promise 39. Round 2's promise
  30 example and its break. The check's load and wages faults.
- **Dropped because the rule is gone (synthesis 17).** The heave and the squeeze (the lord's and the Cook's words). The
  Provost's `example` flag. The cue's bail and Hold. The net's bail. Polish leaving a fresh line. The rope closing the
  spot until the roper falls, and its promise 26 spot tests (spots belong to line-bar). Ridden. The debt's half of round
  2's promise 22 (Winded is gone; a standing Bailiff belongs to debt-fight).
- **Dropped as unused.** `saysToLine`, `settleFoes` (now `letGo`, private), `netMark`, `takeLoot` (now
  `foesBeforeBlock`). I also wrote `foesAtTurnEnd` and removed it, because `payload.ts` already ends the rope and the
  whistle and spends the sand and the mark.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The cue, the Lantern Men and the Oathless grow a hit through `hitBonus` statuses of the line (`FOE_STATUSES`) | A core hook that grows a hit | `HitAnswer.pass` can take from a hit and never add to it; statuses are how round 2's strongbox grew one | A core verb that sizes a hit; drop the statuses |
| Lantern and oath sizes are set at her turn's start, so the intent's number is what lands that turn | Refresh after every debt opened or let go | No line hook runs between the debt's settlement at a landing and their turn | Call a refresh from the debt after `letGo` and Sign Here |
| Polish takes the last trick, a card that prints a symbol, and its print at its tier, never a plain card | Take the last card of any kind | 2.1's word "trick"; LN450 (one word, one meaning) | `foes.ts` `polish`: drop the `plain` skip |
| The fee is said in the Licensed's intent and taken in their turn on a riding line | Charge it in `foesAtRide` | The intent shows it as a clause, and the coin goes as the foe acts | Move it into `foesAtRide` |
| The Forewarned hide while `closing > 0` and the line holds a card | Hide only a line that rode in with cards | The state keeps no "played this turn" for line cards | Add that mark to `LineState` and read it in `lineIntentHidden` |
| Each word is checked against its party (`SAID_BY`); the Lantern Men's word is not checked yet | No party check | 2.12 gives each party its move; the Lantern Men are no party yet (ask T3-page-adds) | Edit `SAID_BY` |
| Loot is read before Block, so its coin is told before the hit | Read it in `afterHit` from the health the hit took | `ride.ts` keeps that health in a private table | Compute it in `lineAfterHit` and drop `foesBeforeBlock` |

## Open

1. Loot takes no coin through the engine until `ride.ts` calls `foesBeforeBlock`. The Levy's, the Licensed's and the
   Pay Wagon's loot does nothing until then.
2. After an empty stay-on, the Forewarned's intent hides for the rest of the turn once she plays a card. She saw it at
   her turn's start.
3. The Lantern Men have no party and no foe (ask `T3-page-adds`). Their hit word, size and status are built and tested
   on a test foe.

## Done

- Read the brief, the architect's report, synthesis 2.1 to 4.3, 9, 11 and 12, the round 1 foes report, core's
  `Mechanic`, `dealHit` and statuses, and the late notes (230 rows, LN257 to LN658), read again before finishing.
- Built `foes.ts`, `test/helpers/foes.ts` and `test/foes.test.ts` to the contract. Ran my tests on the joined line, and
  ran the T4 gate once.
