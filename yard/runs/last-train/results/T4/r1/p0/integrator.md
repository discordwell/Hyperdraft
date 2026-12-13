# T4 r1 p0 integrator: the train and the ash, joined

The lane is `yard-trunk-lanes/last-train/gameplay`, branch `yard/last-train/T4`, from `67cd867a0` to `08f31748a`. Every
path below is from the lane's root. The tree is clean.

## Result

- `pnpm game --game last-train`: ok in 109.4 s at the head (116.9 s at `661a7cb8e`), against `loop.game`.
- `pnpm yard check --stage T4 --game last-train` at `08f31748a`: all ten pass. The six gates (`content.board-ways` 124
  boards, `content.map-made`, `engine.promise-examples` 24 of 24, `mechanic.contract`, `mechanic.scales` 30,
  `mechanic.scales-said` 30), the band `content.card-words` (64 faces), and the three advisories.
- `games/last-train/test/game.soak.test.ts`: 11 pass in 79 s.
- The game's fast tests: 23 files, 365 tests.

## Checkpoints

| Commit | Unit | Paths |
|---|---|---|
| `b0407c370` | architect contract | core `afterDraw` and its test, `bible/plan.ts`, `bible/forks.json`, `mechanics/types.ts`, both tunings, `cards.ts`, `keys.ts`, the fake port, `tsconfig.json` |
| `cf5647ddc` | words | `words.ts`, `scales.ts`, their tests |
| `923ffbf62` | fire | `acts.ts`, `run.ts`, `whistle.ts`, their tests |
| `aa71408af` | foes | `aim.ts`, `foes.ts`, their tests |
| `49b5b3e5f` | payload | `payload.ts`, its test |
| `b6773706e` | ash | `ash/index.ts`, its test and fixture |
| `2f02275bb` | module | `index.ts`, `port.ts`, `data.ts`, `runstate.ts`, their tests, the train fixture |
| `1ee7a2ec5` | value | `value.ts`, `counts.ts`, their tests |
| `c4bb83b65` | pack | `content/` (index, foes, fights, fittings), six test files |
| `94d62cd74` | forks | `players/` (forks, measures, decks, record), two tests |
| `823fe8083` | docs | `docs/yard/last-train/mechanic/synthesis.md` |
| `661a7cb8e` | integrator contract join | below |
| `b1aa76428` | integrator counts on the view | below |
| `08f31748a` | integrator docs | 6.1's port and view rows |

No checkpoint shrank a file by half.

## What the join changed

1. **The contract names what the foes read.** `TrainCtx.foe` (a foe kind's train data) and `TrainPort.foeHit` (a
   foe's hit on Daisy through `dealHit`) are in `mechanics/types.ts`. The stopgap types `FoeReads` and `FoeHit` and
   their casts are gone from `foes.ts`, `index.ts`, `port.ts` and the tests. The fake port has both members.
2. **One context.** `ctxOf` moved from `index.ts` to `port.ts`. The counts' own `ctxHere` and the value's context
   lacked `foe`, so a foe's data read null there. Now every member, the counts and the value build one context.
3. **A boarder is shown where he boards.** The port bracketed a boarding with its own reading (`namedCar`). A
   Repossessor serving papers on the third car of a two-car train showed no car, then boarded the rear one. The port
   now reads foes.ts `flatcarNamed`, the reading the word lands by. `namedCar` is deleted.
4. **The view reads each car at its tier.** `index.ts` `cardsOf` passed no tier, so an upgraded car's chip showed the
   plain card's numbers. The tier is now required (`ObservedCard`).
5. **Every declared count is on the screen.** The view lacked three of the train's eight counts: repeat fires this
   run, cards drawn past the hand, and each car's damage last run (LN286). `TrainView` has `repeats`, `drawnPast` and
   each flatcar's `last`, and the text game says them when they are above 0.
6. `TrainRun.berths` is documented as keyed by the Berth fitting's key, as the module keeps it.

Regression tests: `test/port.test.ts` (items 3 and 4; both fail on the old code, checked by mutation) and
`test/counts.test.ts` "each count reads what the screen shows" (item 5, now read from the view for all eight).

## Found

1. **The harness's players draft no train card.** `packages/sim/src/policy.ts` `firedByModule` counts a card as fired
   by its module only when its face has no operation. Every train card's face is one `mech` operation, so the run
   policy prices it at its cost and skips each reward (the pack unit: 10 of 12 t2 runs died at the Hangman on a
   9-card deck). A census lift table cannot fix it, because the card carries no feature of its own. I did not change
   it: beast has 47 cards of the same shape, and the change would move another game's drafter. For T5 or A2 (LN288).
2. **`content.counts-explained` (T5's band) fails on five counts**, read once at `b1aa76428` on the plain player's
   runs: Drag showed what it does in 4 of 25 fights; models built in 0 of 1; repeat fires in 19 of 46; nothing raised
   the hardest car's damage in 100 fights; free flatcars claims a card raises it and none did. The ash's Cinders
   passes. Most of it follows item 1 (the plain runs end early on near-starter decks). Ask `T4-counts-reading`.
3. **The Company Town at 120 health is not beaten under the built rule** (the pack unit's 0 of 6 with a 20-card Act 2
   deck; 4 and 6 of 6 at 60). For T5 and A4.
4. **The searching player misses the hook's answer**: from three cards on the hook it won 0 of 6; taking the answer
   first won 6 of 6 (the pack unit).
5. **The foes' events have tell lines but nothing emits them** (`drag`, `board`, `pull`, `drop`, `build`, `sendOff`
   in `words.ts` `TRAIN_TELLS`). The text game tells a foe's move by its intent words. A Devil's pull reads "Car N is
   knocked loose."
6. **`pnpm game` runs 109 to 117 s against 120 s.** A problem of the base: the architect measured 100 to 127 s before
   any unit.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `ctxOf` lives in `port.ts`, and every member, the counts and the value use it | Keep it in `index.ts`; counts keeps its copy | `counts.ts` cannot import `index.ts` (a load cycle), and both copies lacked `foe` | Move `ctxOf` back and give `counts.ts` and `value.ts` the `foe` member |
| The ash stays exported as `Mechanic<AshState>`; the pack's one cast stays | Export it as core's `Mechanic`, as `train` is | Five type errors in `ash.test.ts`, whose planted copies are typed on the ash's state | Export `ash` as `Mechanic` and type the plants by hand |
| The view carries every declared count | Leave three counts off the screen | The brief: each module declares every count it keeps on a fight's screen; LN286 | `words.ts` `TrainView` |
| `firedByModule` is not changed here | Count a face of only `mech` operations as fired by its module | beast has 47 such cards; the change moves its drafter while its run goes on | Change `policy.ts` line 349 and run beast's and delve's loops |
| `T3-drawn-this-turn` is left open for the harness to decline | Decline it from this seat | The brief gives this seat no write to an ask's status; the build does not need it (the train counts its draws) | `pnpm yard ask --decline T3-drawn-this-turn` |

## Late notes

As `late-notes.md` stood at my last read: 39 rows, LN209 to LN225, LN275 to LN280, LN284 to LN290, LN304, LN305 and
LN307 to LN313. Each row's handling is in the result's `late_notes`.

## Done

- Read every unit's report, committed each result as its own checkpoint, made the contract changes the units asked
  for, and fixed the four faults the join found, each with its test.
- Ran the whole-game loop, the gate, the soak file and `content.counts-explained`.

## Open, worst first

1. `content.counts-explained` fails on five counts (Found 2; ask `T4-counts-reading`).
2. The harness's players draft no train card (Found 1), so the forks' whole runs read near-starter decks. The order
   of T5's job waits on ask `T4-forks-lift`.
3. The Company Town at 120 health (Found 3).
4. The searching player and the hook (Found 4).
5. The harness's contract page and `mechanic.contract` do not know `afterDraw` (ask `T4-after-draw`).
6. The run's stops (a Pick-up, The Back Car, The Offer) are rules with examples and no home until A1's chart (asks
   `T2-scene-stop`, `T2-herd-count`, `T2-trouble-mark`). Act 2 has no hard fight. Act 3 has one plain fight of each
   trouble mark (ask `T3-act3-marks`).
7. The foes' tell lines (Found 5).

## Not done

- No confirm seeds were run. Dev seeds only.
- The module's `rules` gives the built arms' words. A fork arm that changes a rule is shown in the built arm's words
  (`words.ts` `rulesAt` gives an arm's words).
- Long Siding's draw is a constant in `index.ts`, not a tuning key. `trainPayloads` still takes a `game` it never reads.
