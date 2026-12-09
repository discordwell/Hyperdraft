# T5 r1 p1: triage

Stage T5 (probes) of `delve`, round 1. I read the job's 26 chunks (`run/jobs/T5/r1/p0/`), all six players' reports,
`bible/forks.json`, `bible/plan.ts`, the course and noise modules and the forks runner. Then I closed the forks, wrote the
closed picks back into the pack and the plan, and wrote one failing test for each defect the players found. All work is
in the gameplay lane (`yard-trunk-lanes/gameplay`), uncommitted, on `5af2e8b98`.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** All nine forks in `yard/games/delve/bible/forks.json` keep the
  `measure` and `direction` T4 wrote before anything was measured. I changed neither. Each fork now also has a
  `settled` field: the arm picked and the numbers it was picked on, or for the open fork, its variant and what would
  settle it.
- **At most two forks stay open.** One fork stays open: `spike-bill`. It is the named variant `ring-and-a-half`
  (`yard/games/delve/variants/ring-and-a-half.ts`, wired as `game.tunings`). Its `settled.settles` field and the variant
  file's header say what would settle it. The other eight forks are closed. `test/variants.test.ts` checks that every
  fork is settled, that at most two are open, and that each open fork is a variant with its arm's sets.

## Each fork: the measure against its direction

The job ran 20 dev seeds per arm (40 for fell-light). The job's stated interval is about 7 points either way on a
share near one half. "Players" means the six seats of this round.

| Fork | Job, as decided | Job, other arms | Direction | Players | Settled |
|---|---|---|---|---|---|
| fell-turn | (a) 13.6%, (b) 38.0%, free blocks 2.54 | flat-wall-leaves 16.3% / 24.6% / 3.44; five blocks 14.7 / 37.5; first hand one 13.4 / 40.7; none 13.4 / 41.5; open 14.6 / 38.9 | (a) at least 44.8%, (b) under 8%; of the arms meeting both, highest (a) | 3 favour five blocks, 4 favour keeping the flat wall, 2 favour leaves | **Closed: flat-wall-leaves.** No arm meets either line. Leaves is best on both (a) and (b), and (b) moves 13.4 points, more than the interval. |
| fell-light | The light costs 4.19 more than never laying it, 4.46 more than a Brace; laid in 43.2% | lamp-free -1.19 / -0.92, laid 64.7%; lit-takes-a-tier +0.39 / +0.69, laid 23.3% | Less health lost with the light than in both controls; of those, laid most | 6 of 6 lamp-free | **Closed: lamp-free.** It is the only arm that meets the direction. |
| spike-bill | Bills: Temper 13.85, Fold -2.85, Light the Room -3.25, Lode 6.40; Pick clears 0 of 20 acts | ring-and-a-half 26.9 / -1.4 / -3.25 / 10.7; spike-two-blocks 2.15 / -2.75 / -3.1 / 1.35 | Bill above zero for all four spikes, acts cleared not below the Pick's; of those, largest bill | 3 favour ring-and-a-half, 1 as decided; 3 say the measure misses where the bill lands | **Open: variant ring-and-a-half.** No arm holds for all four spikes. |
| walls | A wall stands in 37.0% of turns; mason fights 7.61 turns | guard-first: 47.0%; 7.66 turns; walls built in the same share of each deck's fights | Walls built in more decks' fights than the mason's, mason fights no longer | 4 favour guard-first, 1 favours walls first weakly | **Closed: guard-first.** The measure is flat, so I took the larger swing. |
| won-fight | 9.2% of 1,019 dig turns are on the winning turn; 0.36 health to arrivals per ore | none: the other arm has no switch (ask T4-won-fight) | Fewer free digs, and a fight with a spike standing can still end | 3 favour the waiting arm; 4 say the measure undercounts free digs | **Closed: as decided.** An arm with no switch cannot be a variant. |
| seam-pay | part 28.0%, whole 25.75%, none 46.25% | pays-whole 21.6 / 26.5 / 51.9 | A middle share for each | 4 favour as decided | **Closed: as decided.** It is nearer the middle on every share. |
| course-length | Salt: budget 1.7%, order 14.6%, 7 cards, beam 86.7%. Hall: 2.35%, 29.2%, 8.0 cards, 63.5% | four-four-five: Salt 2.0 / 9.7 / 6 / 95.1; Hall 3.2 / 24.1 / 7 / 77.4 | Lower budget share, higher order share, cards the screen holds, beam share not falling | 6 of 6 as decided | **Closed: as decided.** It wins on budget and order. The beam share falls (see O2). |
| draw | Blocks bind 73.1 / 49.8 / 37.5% at 4 / 5 / 6 blocks; hand never short | fixed five: 65.7 / 34.3 / 18.4% | Blocks bind in most turns at every length | 6 of 6 as decided | **Closed: as decided.** It is higher at every length. Neither arm binds in most turns at 5 and 6 for the reference player; model players bound in 79% to 100% of turns. |
| dig-price | Best policy's ore share: Fell 47.6% (+0.14 acts over ore-none), Salt 6.0%, Hall 5.0% (ore-none) | forge-cheaper: Fell 48.3% (+0.29), Salt 44.4% (ore-twice), Hall 4.3%. forge-dearer: Fell 31.1%. act-step-eight: Fell 0% (fails). act-step-sixteen: Fell 47.6% (+0.29) | A share strictly between none and all in every act | 2 favour forge-cheaper, 2 the price as decided | **Closed: forge-cheaper.** Four arms hold the direction. Only this one makes the Salt's dig sometimes right, and it raises the most tiers. |

Notes on the three hard calls:

- **fell-turn.** In round 2 the wall kept its block because the simulation's leaving wall left nothing built in about 12%
  of the Fell's turns. On the real module, keeping the wall gives 38% (b), and leaving it gives 24.6%. I probed the
  closed picks together on 20 dev seeds (`probe-closed.ts` in my scratchpad, under the worker lock). With lamp-free,
  guard-first and forge-cheaper on, leaves gives (a) 17.9% and (b) 17.5%, against 11.3% and 28.2% when the wall keeps
  its block. The reference player wins 97.9% of Fell fights alone instead of 91.0%. Salt and Hall wins do not move
  (89.3% against 87.1%; 63.8% against 63.1%). Both lines stay far off in every arm. That is a broken promise of the plan
  (below), not a reason to keep the fork open.
- **spike-bill.** On the Fell, Raise the Fold's walls and Light the Room's light answer their own arrivals (0.4 and 0
  health a Fell act), and the Pick's deck clears no Fell act. So the measure cannot show a bill for those two spikes in
  any arm. Players found the bill in the Salt and the Hall, carried by the act's count, and paid in Works: model-b's two
  spikes died to it at Maren, model-d's run 2 died at Maren from 70 of 70, and first-timer-a died to an eel nearly every
  Work. What settles it: the run in order over all three acts (forge between fights, health and the act's count
  carried), each spike against a Pick: health lost and Works added by arrivals per run, and acts cleared.
- **won-fight.** I closed it to keep it out of the open count. Its waiting arm needs ask T4-won-fight. Players showed
  that the measure misses the main free dig, which is the turn before the win: the win cancels what was told. model-a
  saw 39 told arrivals cancelled over two runs; model-d saw 29. If the core path lands, the fork reopens with that count
  as its measure.

## What was written back (gameplay lane)

- `games/delve/mechanics/course/tuning.ts`: `wallFlat` "leaves", `wallsFirst` false, `lampFree` true, `forgeOre` 3, 4,
  6. Each has a comment naming its fork.
- `games/delve/mechanics/course/words.ts`: the wall's text follows `wallsFirst` and `wallFlat`, and a spike that is a
  wall still keeps its block. The Lampstone's text says it stands beside the course on the Fell.
- `games/delve/mechanics/course/index.ts`: the rule texts `course.stands`, `course.wall-flat` and `course.guard-first`
  (renamed from `course.walls-first`; no file named it).
- `games/delve/mechanics/course/forge.ts`: the comments match the new price.
- `games/delve/bible/plan.ts`: promises 5, 6, 18 and 23 rewritten to the closed picks.
- `games/delve/bible/forks.json`: a `settled` field on every fork. A closed fork's picked arm is now the pack's own, so
  the arm that restores round 2's value takes its place: `flat-wall-keeps`, `lamp-keeps-its-block`, `walls-first`,
  `forge-at-a-seam`. The job's chunks follow. One seed of each renamed arm ran through `players/forks.ts`.
- `games/delve/variants/` (`as-decided.ts`, `ring-and-a-half.ts`, `index.ts`), wired in `content/index.ts` as
  `tunings`.
- Tests that held round 2's values now follow the closed picks, or name round 2's way under its switches:
  `test/course.test.ts` (promises 6, 16, 18 and 23, card texts), `test/pair.test.ts` and `test/forks.test.ts`. New:
  `test/variants.test.ts`. The delve suite passes except the twelve finding tests below, and `tsc -p games/delve` is
  clean.

## Promises the plan made that play broke

1. **LN20 (1) and LN23 (1), the Fell's first minute.** Order beats a random order in at least 44.8% of turns, and a
   budget turn could replace under 8% of turns. No arm comes near: (a) 13.4% to 16.3%, (b) 24.6% to 41.5%. With the
   closed picks, (a) is 17.9% and (b) is 17.5%.
2. **Promise 21, the shy.** A night thing in the dark when the light is set down does not shy if the front foe falls in
   the same Work (F4).
3. **Promise 23, the forge.** Twelve of the twenty kinds take a raise that changes nothing (F5). The forge cannot be
   used on a forced day, between the day-5 fight and the boss, or between acts (F2).
4. **LN20 (3), a spike's bill.** On the Fell, the Fold and Light the Room pay no bill in any arm (fork kept open).
5. **LN20 (4), the dig is sometimes right.** It holds on the Fell (48%) and in the Salt (44% with forge-cheaper). In
   the Hall the best policy takes 4% to 5% in every arm, so the roots-metal jump at the top of the ladder rarely lands
   in a run.
6. **LN8, a layer between fights of the game's own.** The board shows the first game's words (F8).

## Findings for the fixer

Each finding has a test in `yard/games/delve/test/probes-findings.test.ts` that fails now and passes once the defect is
fixed at its cause. Duplicate reports are merged. Six asks that players sent to `harness` (T5-hub-days, T5-must-follow,
T5-board-words, T5-elite-day, T5-row-reason, T5-if-text) name files in `yard/packages/core` and
`yard/packages/protocol`. `harness/run/lanes.ts` gives those to the gameplay lane, so they are findings here
(F2, F3, F6, F8), and the fixer can close the asks.

| # | Worst | Finding | Seats | Where | Test |
|---|---|---|---|---|---|
| F1 | 5 | The intent shows a hit's name and number only. Reach (passes walls), batter (double on walls) and rime (freezes blocks) are never shown. It killed first-timer-a's run 1 and cost run 2 31 HP in one turn. | ft-a F1, ft-b 7 | `packages/core/src/ops/attack.ts` text drops `op.flags` | "F1: a reach hit, a battering hit and a hit that leaves rime say so where the intent is read" |
| F2 | 4 | The forge's raises are listed on a forced day but refused (`days.ts` `boardActions` returns the forced follow first). No board sits between the day-5 fight and the boss, or between acts. The printed offer name is refused as a command. | all six; ask T5-hub-days | `packages/core/src/run/days.ts`; `packages/protocol/src/text.ts` | "F2: on a day a lead must be followed, the forge's raises are still offered" |
| F3 | 4 | Hard's first elite is rolled on day 2, 3 or 5, but a 6-day act brings new leads only on days 3 and 4. A day-5 roll never arrives, so about a third of Hard acts have no elite. When the midpoint and the elite are both due on day 5, the midpoint is dropped. | a, b, c, d; asks T5-elite-day, T5-must-follow | `packages/core/src/run/leads.ts` `FIRST_ELITE_DAYS`, `eliteDays` | "F3: every day the act's elites are rolled for is a day a lead arrives, and not the midpoint's" |
| F4 | 3 | The shy is judged after the Work (`turnEnd` calls `shy` after `work`). A wolf in the dark when the Lampstone is set down does not shy if the front foe dies later in that Work, and it is marked so it never shies. | a 1, c 1 | `games/delve/mechanics/course/index.ts` `shy`, `turnEnd` | "F4: a Lampstone laid, then a Mattock that kills the front wolf..." (its twin, which passes now, guards the other order) |
| F5 | 3 | The forge offers raises that change no number on twelve kinds, for example Swing Through, Read the Grain, Lampstone, Pail, Temper and Struck Lode. It names "Raise Raise the Fold". It makes one offer per card and tier, so the player cannot pick a copy, and it never shows the card's next face. | a, b, d, ft-a F4, ft-b | `games/delve/mechanics/course/forge.ts` `raisable`, `forgeMenu` | "F5: every card the forge offers to raise reads differently a tier up, and no offer names its card twice" |
| F6 | 4 | A turn of several cards cannot be typed in the action list's words. "Work: A on 1, B on 2" is refused, and only the key form with 0-based blocks works while the screen counts from 1. A refused row says only "rejected by the game: illegal". | all six; ask T5-row-reason | `packages/protocol/src/names.ts` `parseCommand`; `packages/players/src/session.ts` | "F6: two one-card Works from the list, joined as one row, are one legal Work"; "F6: a row the game refuses says why, in the module's words" |
| F7 | 2 | The seam line lists "#N reach it" while a built thing covers the face, because `observe` builds `reach` without `faceOf`. The noise line also says "on the face" when there is no face. | a 12, b, c 4, d 5, ft-a | `games/delve/mechanics/course/index.ts` `observe` (line 172) | "F7: with a wall built on the last block, no card in hand reaches the face" |
| F8 | 2 | The board uses the first game's words. A forced lead names day 11 or day 10 in a 6-day act. It also shows "Hints: boot.", "(red pencil)" and "a relic" when the pack has none. An `if` with an empty then-branch prints ", ;" (Stowe's Blow). | all six; asks T5-must-follow, T5-board-words, T5-if-text | `packages/protocol/src/text.ts` `MUST_FOLLOW`, `board`; `packages/core/src/run/leads.ts` `hintSymbol`; `packages/core/src/ops/if.ts` | "F8: a forced lead names this act's day..."; "F8: an `if` with nothing in its then-branch..." |
| F9 | 2 | A card's width, its only cost, is never shown. The ore the pack holds is never shown. | ft-a F5, ft-b | `packages/protocol/src/text.ts` | "F9: the hand shows a card's width, its only cost"; "F9: the board shows the ore the pack holds" |

## Open, for later stages (not the fixer's)

- **O1 (worst 4). Arrivals outgrow long fights.** At noise levels above about 10, an arrival comes every Work and
  outgrows the spikes. Hall fights ran 10 and 13 turns and ended only when the arrival roll skipped a Work. Maren and
  Stowe fights run on after the boss falls. (model-a 7, model-b 7, model-d 1, first-timer-a) For A3 and A6, and for
  the open spike-bill variant.
- **O2 (worst 3). The reference player reads weaker than the model players.** It clears 0 of 20 Fell acts with the
  starter and a Pick, and 21% to 39% of acts with the place's decks (dig-price, as decided). Model players cleared Act 1 in 10 of 10 runs. Part
  of the gap is the population: fixed decks, no card rewards, seven fights. Its row is within 5 health of a 4x-wider
  beam in 63.5% of Hall turns, and its blocks bind in 37.5% of six-block turns against 79% to 100% for the model players.
  A2 should check this player before the tuning gates lean on it.
- **O3 (worst 3). The Hall's first turn can be unanswerable.** The glare hides every intent. model-d took 47 hidden
  damage on turn 1. model-a's first hand held no wall. (model-d 2, model-a 3)
- **O4 (worst 2). The Fell costs a strong player little.** model-d's two runs ended Act 1 at 70 of 70, and the closed
  picks make the Fell easier (97.9% of fights won for the reference player). For A3 and A6.
- **O5 (worst 2). Gold has no use.** `offDutyPerAct` is 0 and there is no shop, so 350 to 550 gold went unspent.
- **O6 (worst 2). Night things are not marked**, so the Pail and the shy silently do nothing to other foes.
  (first-timer-a F9)
- **O7 (worst 2). No front page or manual exists** for a first-timer. That is W1's.
- **O8 (worst 1). Smaller lines, reported but not checked here:** "The last of them are in" printed while a told
  arrival is due; "Exhausted: 1" for a standing wall; the "Incoming" line counts walls under "after Block", once not
  at all; a played case listed as a new lead; "Muffle" removes Struck Lode's bill (a design point for the open fork).
- **O9. The forks' measures have blind spots for the record.** fell-turn's count does not count a flat wall as
  standing, which LN23 set. won-fight counts only same-turn digs. spike-bill looks at the Fell alone.
  `lit-takes-a-tier` was a buff to the front foe, because the Fell's front foe is always lit by the splinter
  (`work.ts` `litFoe`). So that arm never tested a light that pays by tier.

## Done, and open

Done: the job and six reports read; eight forks closed on their measures and written into the module's tuning, its
words, its rules, the plan's promises and `forks.json`; one fork kept open as the variant `ring-and-a-half`, with what
settles it; the tests that held round 2's values updated; one failing test for each of nine findings (twelve tests),
handed to the fixer.

Open: F1 to F9 for the fixer; spike-bill, to be settled on a run-in-order population; the promises above that play
broke; O1 to O9 for later stages.
