# T5 r3 p0 fix: last-train's probes

The lane is `yard-trunk-lanes/last-train/gameplay`, from `6cfcf3ec3` (the trunk merged in), uncommitted. Round 2's
gate passed every gate check and failed at the stage's end alone: at the merged head, `pnpm game` failed six tests
that pass on the trunk (late note LN409). Each failure is mended at its cause. No content and no number of the game
moved: no card, foe, fight or tuning value changed.

## The six failures

| Test | Cause | Mend |
|---|---|---|
| sim `players.test.ts`: "unknown card cold_feet" | Round 2's `removableAt` (core `run/fence.ts`) read each card through `cardDef`, which throws on a card the game lacks. The newcomer's deck was recorded on the first game and priced on the scaffold. | A card the game lacks is not removable and counts as no attack (LN395). |
| discover `census.test.ts`: a card that can never be played paid -0.21, not 0 | The census's drafters remove no card: its run loop turns a removal into leaving the Fence. But its player still priced a removal into every Fence visit. Before round 2, every Hard deck's priced removal was the hard junk that never leaves, the same in both arms. Since round 2, the card under test (removable) and the census's dead card (never leaves) gave the two arms different Fence prices, so the arms played different runs. A probe with removal pricing off passed both census tests. | sim `BotSpec.removesNone` and `RunPolicy.removesNone`: `fenceFeatures` prices no removal for such a player. discover `censusJob` sets it for every arm whose drafter is not `own`. |
| discover `hyck-census.test.ts`: the route's dead card read "open", not "dud" | The same cause. | The same mend. |
| harness `fights.test.ts`: "the follow into scaffold_last was rejected" | The scaffold's player now studies on the last day of its act, so the step into the boss is a Study's `upgrade` of a card in the run's deck. The answer probe swaps in its own deck (empty) and replays that step, which is illegal there. On a deck that held that card's uid, it would have upgraded the probe's card. | sim `fight-asks.ts` `playBoard`: on a probe's deck, a step that changes the deck is replaced by the same screen's way out (`upgrade` becomes `finishStudy`, a buy or a removal becomes `leaveFence`, a reward's card becomes `skipCard`). Each of these ends the day the same way. |
| discover `hzck-sample.test.ts`: its plant moved nothing | The plant marked each card arm's runs as won. The greedy player now wins every run of the probe pack: it rests and studies where it used to visit the Fence for nothing. | The plant marks each card arm's runs with the result that arm played least, so runs won always move. |
| discover `idck-cause.test.ts`: the estimate was 15.0 s, not the 40.2 s left of the budget | A start's estimate is the budget left or, if smaller, the chunks still lacking at their measured cost. The test held only while the full sample cost more than its budget, which needs a stub chunk to take over 1.8 s. The stub's runs got cheaper for the same reason as above: 551 fight decisions in 10 runs against 618. A chunk took about 0.75 s at the stage's end. | The test's sample is 600 runs an arm, not 60, so a chunk may take as little as 0.2 s and the sample still outlasts the budget. |

The last two are tests whose premise was a player that wasted its days off. Round 2's price makes the player better,
and the tests now hold for any player.

Also done: the counts `built` and `hardest` declare `standsIn` (`a2_town`, `a3_devil`), as the harness's answer to ask
`T4-counts-reading` allows. Round 2 said the next round would do this. A reading where no run reaches the Devil now
lists `hardest` apart and no longer faults it as unmade. `games/last-train/test/counts.test.ts` checks the declaration.

## Tests

Each new test fails when its fix is reverted (checked) and passes with it:

- `packages/sim/test/run-policy.test.ts`, "prices a Fence visit on a deck that holds a card the game lacks: that card
  is not removable, and nothing throws". Without the fix it throws "unknown card".
- `packages/sim/test/run-policy.test.ts`, "prices a Fence visit with no removal for a player that removes none".
  Without the fix it reads 20, not 0.
- `packages/sim/test/fight-asks-probe.test.ts`, "opens the boss's fight on the probe's cards alone, at their own
  tiers". Without the fix the follow into `scaffold_last` is rejected.
- The census mend is also held by `packages/discover/test/census.test.ts`, "fails a card never playable and passes a
  plain heavy hit", which fails without it.

Runs, on a machine at load 40 to 150 (another session's sims):
- `tsc` is clean on core, sim, discover, protocol, the game, the harness and `tsconfig.test.json`.
- sim, discover, `core/test/run` and protocol's Drunk test: 156 files, 1042 tests passed.
- The six failing tests pass alone, each in its own run.
- The game's suite: 27 files, 414 tests passed. The harness suite: 107 files, 706 tests passed, `fights.test.ts`
  among them.

## Open

1. `content.counts-explained` (band; LN172, LN174, LN408): 7 faults at the gate. Heat shows in 20 of 24 fights, and
   its sentence claims a take of health as the next turn starts that play shows as a card is played. Drag shows in 6
   of 28. Models built shows in 0 of 3. The hardest car is never met; this round's `standsIn` lists it apart. The
   band round takes the rest.

## Left

- `content.pool-seen-census` (advisory) failed: rares are shown in 98% of runs and uncommons in 70%, against a line of
  67%. A pool of 9 rares and 16 uncommons at these offers would reach it; the game has 4 rares and 14 uncommons
  (LN332, LN363). Widening the pool means new cards, and A3 builds the pool.
- `players.growth-use` is untrusted, not failed. There is no reading at `runs/last-train/lab/growth-use.json`, and no
  person has played this build. It is advisory.
- 12 asks from T7 to gameplay stay open (words, scenes, highball, named cars, the siding cap). Each changes content or
  words, and this stage is not named to close any of them.
- A problem the base already has: the census's drafters buy no card, but their player still prices card buys into a
  Fence visit. The price is the same in both arms of a pair, so no test reads it.
- Every game's census will read differently at its next measure, since the census's player no longer prices
  removals. The gate is not measured again this round (LN377).

## Decisions

1. The census's player is told it removes none. I did not make the dead card removable, and I did not revert round 2's
   price. Removability is a real property of a card. The census forbids removal, so a price for it is noise.
   Evidence: with removal pricing off, both census tests pass. To overrule, drop `removesNone` in `censusJob`.
2. A probe's deck takes the deck-free version of the follow (`playBoard`). I did not change what `harvestBoards`
   keeps: the boss's board is kept as the run met it, and only the probe needs a step that does not name a card. To
   overrule, revert `DECK_FREE` in `fight-asks.ts`.
3. The two test premises are mended in the tests, not by making the player worse. To overrule, revert
   `hzck-sample.test.ts` and `idck-cause.test.ts`.
4. `standsIn` is declared on two counts in a round whose note carries counts-explained. It is a declaration, with no
   number and no rule. To overrule, delete the two `standsIn` lines in `mechanics/train/counts.ts`.

## Late notes

62 rows at my last read. LN411 was added while I worked (art.screens, placed at G1). Each row's handling is in the
result's `late_notes`.
