# A1 r1 p0: integrator

Stage A1 (rules and engine) of `beast`, round 1, shape `build`. Lane: the gameplay lane of `beast`, branch
`yard/beast/A1`, base 7fabe1f15. Paths are from the lane's root.

**In one line.** The six units' work is joined and committed in seven checkpoints. `pnpm game --game beast` is green,
every gate check of A1 passes, `mechanic.contract` still passes, and the four asks this stage must close are closed.

## Checkpoints

| Unit | Commit | Paths |
|---|---|---|
| unit-1-core | 1b68b4d60 | `yard/packages/core/src/examples/types.ts`, `run.ts`, `src/run/map.ts`, `test/run/map-budget.test.ts`, `test/examples/module-example.test.ts`; `yard/games/beast/test/map.test.ts` |
| unit-2-story | a3b2865d3 | `yard/games/beast/bible/story.ts`, `content/fights.ts`, `content/intro.ts`, `client/intro.ts`, `test/story.test.ts`; `docs/yard/beast/story/synthesis.md` (amended). `client/intro.ts` shrank with its reason: the client draws the pack's intro, so its own copy went (ask T7-intro-lines). |
| unit-3-examples-door | f3af0a57e | `yard/games/beast/examples/door.ts` |
| unit-4-examples-cards | b7d7a90a9 | `yard/games/beast/examples/cards.ts`; `docs/yard/beast/mechanic/synthesis.md` section 11 (amended; ask T7-example-stale) |
| unit-5-examples-dare | 3b86b5518 | `yard/games/beast/examples/dare.ts` |
| unit-6-rules | fc52fd721 | `yard/packages/core/src/examples/rules-file.ts` and its test; `yard/games/beast/bible/rules.json`, `bible/sync-rules.ts`; `mechanics/cage/words.ts`, `mechanics/cage/port.ts`, `mechanics/dare/index.ts`; `test/words.test.ts`, `test/rules-file.test.ts`, `test/examples.test.ts`, `test/put-back.test.ts`, `test/end-said.test.ts`; the architect's shape: `examples/index.ts`, `content/index.ts`, `tsconfig.json` |
| integrator | 644655730 | `docs/yard/beast/words/VOICE.md` (amended; ask T7-tenant-moth) |

The lane holds no uncommitted file. No unit's work broke the loop.

**My one change.** The voice page quoted *The Tenant*'s old way in as a right line. T7-tenant-moth found that line
wrong: it named a man, not the moth the room deals. The page now quotes the room's line.

## The loop and the gate

| What | Result |
|---|---|
| `pnpm game --game beast`, at fc52fd721 | ok in 295 s: 40 steps ok, the wiki step not run (beast names no wiki). Fast tests 6,715 pass. The beast client's typecheck and suite pass, 292 of 292. |
| `pnpm yard check --stage A1 --game beast`, at fc52fd721 | every check passes: `content.board-ways` (290), `content.map-made` (500), `content.owner-numbers` (0), `engine.player-text-words` (328), `engine.promise-examples` (25), `engine.text-from-data` (77), `fights.every-fight-ends` (1,521), `page.every-card-renders` (25,931), `page.says-true` (59,923); advisory `research.entries-list`, `research.names-list` |
| `pnpm yard check --check mechanic.contract --game beast` | passes (examined 6) |
| `pnpm play --game beast --example put-back` | deals the example's fight, with Read Me the Rules' words rendered from its effects |

- `fights.every-fight-ends` read a fresh `sim:ends` reading made by the gate on this code (engine and player stamps
  new). Its verdict is "slow": boss fights of 7 to 9 turns, each won or lost by both players. None fails.
- `content.map-made` failed 2 of 500 at the base. Core's map budget, now 120 tries (`MAP_ATTEMPTS`), mends it. The
  regression is `yard/games/beast/test/map.test.ts`, which fails at 40 tries on seeds 1 and 466.
- The VOICE.md change came after the loop and the gate. It touches no section a check reads (the voice reader reads
  "Period and trade").

## The promises: rule, example, test

Every example runs in `yard/games/beast/test/examples.test.ts`, under a title that names its rules and its promises.
`yard/games/beast/test/rules-file.test.ts` holds that every rule's examples exist, every promise has its rule and
example or its named test, and the modules' `rules` say the file's sentences.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | cage.nerve, cage.door | past-nerve | examples.test.ts |
| 2 | cage.hand, cage.loud | hand-five, loud-everything | examples.test.ts |
| 3 | cage.run-in | run-in | examples.test.ts |
| 4 | cage.push, cage.panic | push-by-class, panic-duck | examples.test.ts |
| 5 | cage.door | door-shuts, empty-keeps | examples.test.ts |
| 6 | cage.short | hold-door, hold-not-offered | examples.test.ts |
| 7 | cage.short, cage.cornered | burst, tenant-burst | examples.test.ts |
| 8 | cage.cornered | cornered-twice | examples.test.ts |
| 9 | cage.their-turn, cage.count | their-turn, prize-move, count-prize | examples.test.ts |
| 10 | cage.door, cage.short | forecast-shut, forecast-hold, forecast-burst | examples.test.ts; end-said.test.ts |
| 11 | cage.win | last-bursts, last-shut | examples.test.ts |
| 12 | cage.hand, cage.put-back | hand-five, played-stays-out, put-back | examples.test.ts; put-back.test.ts |
| 13 | cage.first-hand | first-hand | examples.test.ts |
| 14 | none (the shop; cage.kept's example is kept-alone) | none | pack.test.ts "promise 14" |
| 15 | cage.hider | hider-found | examples.test.ts |
| 16 | cage.hype | hype-holds, megaphone-turn | examples.test.ts |
| 17 | none (a property of the whole pool) | none | rules.test.ts "promise 17" |
| 18 | cage.picks | hundred-days, hundred-empty, last-one-in | examples.test.ts |
| 19 | dare.bet, dare.door, dare.burst, dare.won, dare.lost, dare.cleared | dare-met, dare-held, dare-burst, dare-empty, dare-slam, dare-after-slam, dare-hundred, dare-slam-empty, dare-clears-met, dare-clears-owed, dare-slam-clears, dare-owed-lands, dare-last-fight | examples.test.ts; end-said.test.ts |
| 20 | dare.step, dare.bet | dare-three, dare-used-up | examples.test.ts |
| 21 | none (every dare member the engine calls) | none | pair.test.ts "promise 21" |
| 22 | cage.win | cells-pay | examples.test.ts |
| 23 | none (no example check reads `progress`) | none | cage.test.ts "promise 23" |
| 24 | none (every fight) | none | game.soak.test.ts "promise 24" |
| 25 | none (the whole pack) | none | cage-check.test.ts "promise 25" |

`bible/rules.json`: 27 rules, 25 promises, 56 examples. No promise is dropped, and none is one the engine cannot
keep. The six held by a test are claims over a whole class, which one stated fight cannot show
(`run/results/A1/r1/p0/architect.md`).

## Module defects mended, each with a regression test

1. **The put-back did not stack** (L26; the brief's first trap). A second Read Me the Rules drew the card the first put
   back. Mend: `mechanics/cage/port.ts` `drawBelowPutBack`. Test: `test/put-back.test.ts`.
2. **The hold's end-of-turn line left out the bars.** Mend: `mechanics/cage/words.ts` `cageNarrate`. Test:
   `test/end-said.test.ts`.
3. **The dare said where a lost forfeit lands for one end only.** Mend: `mechanics/dare/index.ts` `landsNow`. Test:
   `test/end-said.test.ts`.
4. **`cage.push` said a thing's class sets its push.** Each push is the thing's own data. The sentence now says so
   (`test/rules-file.test.ts` holds the file to the modules).
5. **The map made a faulty map on seeds 1 and 466** (`content.map-made`). Mend: core `MAP_ATTEMPTS`. Tests:
   `test/map.test.ts`, `packages/core/test/run/map-budget.test.ts`.
6. **The example forms' `can` check read only listed actions.** Mend: core `legalAction` in
   `packages/core/src/examples/run.ts`. Test: `packages/core/test/examples/module-example.test.ts`.

## The three measures

**Two operations on one zone, at its edge.** These are the rules unit's readings.

| Zone | At its edge | Same? |
|---|---|---|
| The draw pile | The turn's draw takes the cards put back first. A card's draw takes them last. Both shuffle the discard in beneath when the pile is empty. | Differs. `edge` on `cage.put-back` says why: a card put back waits for the next hand. |
| The cage, empty | A Hundred Days and Squeeze In are refused. Slam the Door plays and lands only its Loud. The turn's end keeps the bars. | Differs. `edge` on `cage.picks` says why: a used-up card that would do nothing is refused. |
| The bars, none | Double Up, Rattle the Bars, Behind the Bars and Check the Locks play and do nothing, each with its line. | Same. |
| Hype, none | Every reader plays. The Unboxing and Crowd Barrier land their floor. | Same within the zone. Go Viral, upgraded and quiet, is used up for nothing at no Hype, where Squeeze In would be refused (open, A3). |
| The big noise, none | Air Horn and Wall of Sound land their floor. | Same. |

**The second use against the first** (`stack.second-use`, whose value is unset: "at least its value once").

| Stacks rule | Example | First | Second | Second at least the first |
|---|---|---|---|---|
| cage.put-back | put-back-twice | 2 cards drawn, 1 card of the next hand set | 2 cards drawn, 1 more set, on top of the first | yes (no before the mend) |
| cage.big-noise | big-noise-twice | big noise 3: Wall of Sound reads 9 bars | big noise 6: reads 18 | yes |
| cage.cornered | cornered-twice | Dive 6 lands as 9 | lands as 12 | yes, +3 each; a cost to the player |
| dare.step | dare-three | forfeit 7 | forfeit 10, then 13 | no, as promise 20 says: each open dare raises the next one's price |

**The fizzle census** (`fizzle.share`, unset). No tool counts it. The rules unit wrote a scratch tool: 100 whole runs
on Hard on dev seeds from 0, by the measuring rung (beast has no fitted reference rung). Each real step that played a
card was stepped again on a copy with each `cardOp.apply` wrapped. A resolution did nothing when both modules' state,
the things, the player, the piles, his health and his prize money were unchanged. 6,619 plays.

| Operation (cards) | Nothing / all | Share | Most often in |
|---|---|---|---|
| scareByStatuses (Never Seen Anything Like It) | 9 / 9 | 100% | a thing with no status |
| scareByNoise (Air Horn) | 1 / 1 | 100% | no big noise |
| barsByNoise (Wall of Sound) | 11 / 12 | 92% | no big noise (its floor lands) |
| scareByHype (The Unboxing) | 54 / 79 | 68% | Hype 0 (its floor lands) |
| barsByHype (Crowd Barrier) | 39 / 63 | 62% | Hype 0 (its floor lands) |
| drawByHype (Turn It Up) | 73 / 119 | 61% | Hype under 4 |
| calm (Duck, Hold Still) | 503 / 1,033 | 49% | an empty cage (Duck's Block lands) |
| double (Double Up) | 1 / 4 | 25% | no bars |
| spook (Creepy Mask) | 5 / 54 | 9% | already Spooked |
| amp, prize, prizeAll, loud | 2% to 6% | | already set; Loud 1 under Indoor Voice |

Every other operation did something every time. The readers that most often do nothing are played before their count
is made: the pool's and the player's to read (A3).

## Other checks

- **The loop finder** (`pnpm sim:loops --game beast`) cannot read beast: its policy ends a turn only on the empty
  payload, and the cage's is `press`. Ask `A1-loops-press` (harness) is open. No loop can be built as the rules stand:
  no card is played twice in a turn.
- **The text** is rendered from effects. The rules unit read it on a Hard run in `pnpm play --game beast`.
- **Art.** No card, relic, foe or place is added, renamed or dropped, so the art handoff is not written again.

## Asks

- **Closed by this stage** (the story unit): T7-tenant-moth, T7-close-true, T7-ruth-cold, T7-cell-nine-line, the
  four that block the end. Also T7-room-lines, T5-room-story, T5-barricade-close, T7-intro-lines (story),
  T7-one-way-rests (core) and T7-example-stale (cards).
- **Filed this round:** `A1-map-tries` (harness: the check's header names forty tries), `A1-loops-press` (harness:
  the loop finder), `A1-nine-crowd` (graphics: Cell Nine's picture).

## Decisions

Each is reversible. Each says how to overrule it.

- **The map is mended by more tries (120), not looser rules.** Only a map that failed every one of the first 40 tries
  changes, so no passing map of any game moves. To overrule: widen beast's rows, or bias the walk toward forks.
- **Core gains two example forms, `choose` and `can`.** Without them, promises 3 and 12 have no example the text game
  can play. To overrule: drop both, and hold promises 3 and 12 by tests.
- **The modules stay the rules' source, and `rules.json` mirrors them through core's `syncRules`.** To overrule:
  load `rules.json` in the modules.
- **A card's draw takes from below the cards put back.** This makes the put-back stack (L26). To overrule: put
  `draw: (n) => drawCards(es, n)` back in `port.ts`, and word `cage.put-back` to match.
- **The story's lines change to name what each room deals; the deals stay, since T5 tuned the fights on them.** There
  is one intro, the pack's. To overrule: deal what the old lines named in `content/fights.ts`.
- **The voice page quotes the Tenant's new line.** To overrule: restore the old quote in
  `docs/yard/beast/words/VOICE.md`.

## Open

- Go Viral, upgraded and quiet, is used up for nothing at no Hype. It is the pool's (A3).
- `A1-loops-press` (harness): the loop finder cannot read beast.
- `A1-map-tries` (harness): a comment in the map check names forty tries.
- `A1-nine-crowd` (graphics): Cell Nine's picture shows no thing until it is painted.

## What is not done

- `pnpm sim:loops` on the pile rules waits on `A1-loops-press`.
- Delve's `bible/sync-rules.ts` keeps its own copy until a delve stage moves it onto core's `syncRules`.
- Asks open to the gameplay lane that are later stages': T7-days-job, T7-plays-itself, T7-cold-words and T7-name-five
  (A3); T7-first-script, T7-won-speaker, T7-loss-report, T6-smudge-shape, T5-gus-early and T5-walked-hard (A4);
  T7-act1-wall, T5-block-job, T5-second-route and T5-larger-deck (tuning and the pool).
- The new story lines have no cold reader's answers yet. The next words reading reads them.
