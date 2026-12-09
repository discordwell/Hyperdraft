# X4, checked

The independent check of BUILD.md's unit X4 (the mechanic contract), 2026-12-08, on branch `yard-x4`. I built none of
X4. The builder's record is `yard/notes/harness-X4.md`; the contract is `docs/yard/harness/X4-contract.md`. My notes
are `yard/notes/x4-check.notes.md`.

## The answer

**The second game's T4 can write its two modules on this today.** I wrote a rough first cut of delve's `course` and
`noise` the way T4 would, from the mechanic document's round 2 (`docs/yard/delve/mechanic/synthesis.md` sections 2,
6, 11, 16 and 17, read again after the revise round rewrote it at 17:15), with no change to the engine. It plays: ten
fights in the text game, typed as keys; ten by the searching player and ten by the greedy one; Tier 0's deep
invariants over 30 fights and two runs; and `pnpm yard check --stage T4 --game delve` passes. The document's rules
said through the contract: a row of four blocks with width as cost; Work firing left to right with "next" and "to the
right"; built things keeping their block; a wall taking the hit before Guard, batter doubling on it and reach passing
it; the Fell's back foe unread and striking past Guard until a lamp stands, and night things shying; the last block
the seam's face, a pick there digging ore; the noise counting what was heard, a mark telling one arrival that comes in
two turns later and sits out a turn, heavier by the level; ore and the act's count carried in the run; the first hand
holding the two built things; the draw two more than the blocks.

What it cannot say yet is below, worst first. The worst is not in the contract's eight: the searching player cannot
see a module's state, so it never digs.

I fixed twelve things in the contract, the gate's check, the tests and the recipe, each with a test that fails
without its fix (listed under "Defects fixed"). The first: `pnpm game` was red at the builder's head (99 run-level
tests threw), which the builder's record does not say. Two were L62 holes: a risk module could write the defining
module's state from its `init` or its `observe`, and neither the engine nor the gate saw it. And the gate's probe
ended every turn on the empty payload, so the document's own first deliberate break ("`noise` freezes a block when it
bills") passed the gate on the delve cut; it fails now.

The first game is unchanged: its full text digest (with every item's behaviour line) is the same as at the base, its
trace gate's 101 items replayed in the old shapes equal the record before and after merging the trunk, the old wiring
is gone, and saves made by the build before X4 load and play on as that build plays them. The trace gate files are
recorded again in X4's shapes, with that proof.

## How I checked

- **The recipe, as T4 would.** A temporary worktree of `yard-x4`, with `yard/games/delve/` given: `bible/plan.ts` (the
  plan of section 17), `mechanics/course.ts` (367 lines), `mechanics/noise.ts` (97), `mechanics/cards.ts`,
  `content/index.ts` (a probe pack: section 3's starter, five Fell foes with `batter`, `reach` and `rime` flags, five
  Fell fights) and two test files. It is kept as evidence in `yard/notes/x4-check-tools/delve-cut/`; every place it
  reaches around the contract is marked `REACH`. Not delve's modules: T4 writes those in its lane.
- **Plants.** 19 faults in the engine, one at a time, against the builder's tests and the cut's
  (`notes/x4-check-tools/plants.py`); 10 more against L62 and the gate (`delve-cut/test/x4-check-plants.test.ts`); and
  the document's two deliberate breaks that the gate should catch, on the cut.
- **The first game.** The text digest (which carries every item's behaviour line) recorded at a clean worktree of the
  base `8e0fca85` and read at the head; the trace gate's items replayed in the old shapes, before and after merging the
  trunk; real schema-12 saves made by the base build, loaded and played on by the head; a grep for the old wiring.

## What the recipe met, worst first

Each is a place the cut had to reach around the contract, or a thing the document says that the cut could not say.
None needed a change to the engine to get the cut playing.

1. **The searching player cannot see a module's state, so it never digs.** In 20 fights by `t2` and `greedy` on the
   cut: 0 digs, 0 tells, 0 arrivals, and the two players played every fight to the same end in the same turns. The
   leaf (`sim/src/eval.ts` `evaluate`) scores HP, enemies, the case's steps, Drunk and the hand; ore dug and a told
   arrival are module state it never reads, and a won fight's leaf returns before anything else. Walls and the lamp
   were built (11 times) only for what they stop in the same enemy turn. The dig is the theme's first verb; T5's
   forks F4 and F10 measure the reference player's dig share; section 11 of the mechanic document says the leaf needs
   a price for a standing thing. Smallest change: `Mechanic.value?: (es, s) => number`, the module's state in the
   leaf's units (the course's ore dug and its standing things; the noise's told arrivals, negative), added by
   `evaluate` beside `drunkCost`, the won leaf included. It belongs with the players' unit, which owns the leaf and
   is landing on the trunk; I did not build it.
2. **No module action between fights: the forge cannot be written.** Round 2's ask (4) and promise 23 ("at the forge
   the ore of one plain seam raises one card one tier") need a hub act that spends `run.mech.course.ore` and raises a
   card. The contract has no action off the fight screen. Smallest change: A.2's `{ t: "mech", id, payload }` on the
   board, listed by `hub.menu(game, run, r)` and applied by `hub.apply(sim, r, payload) => r`, named in the
   observation as `endTurnNames` are, the risk module's under the L62 comparison. It touches `actions.ts`, `step.ts`'s
   board actions, `observe.ts` and the text game's names.
3. **A card the module fires has no text.** The chassis renders a card's text from its face's operations. A delve
   card has none (the course fires it from its own table, as section 16.1's "the Work as one pure function" asks), so
   the hand, the deck, rewards, the Fence, the wiki and the browser show it blank. The cut's `narrate` prints its own
   hand list as a stopgap. Smallest change: `Mechanic.cardText?: (game, card: CardId, tier: number) => string | null`,
   read by `observe.ts` `faceViewOf` and `text/hand.ts` when it gives a string.
4. **The first game's parts print in every fight.** The cut's screen reads "Energy 0/0, Block 0, Drunk 0, Spend limit
   2", "Fight: [now] 1. Clear the room: 99 of boot, 0 of 99" and "Clear the room and the case is passed (rule 181)",
   and every hand card "cannot play: it costs 1 energy and you have 0 (rule 15)": the chassis's energy reason comes
   before the module's `canPlay` reason. Promise 2 ("the observation has no energy") cannot be said. The builder lists
   these parts as open (its item 3). Smallest change: the encounter view shows energy, Drunk, the spend limit and the
   case's steps only for a game whose economy and goals use them, and rule 15's check is skipped at an energy of 0.
5. **An enemy can tell a module nothing but a hit.** Rime (the one operation the course lends to intents) rides in the
   cut on a damaging attack's `rime` flag, read in `beforeBlock`. A foe whose move is only rime cannot reach the
   module: `dealHit` asks the modules only for a hit above 0, and no enemy operation is a module's. Smallest change:
   ask the step before Block for a hit of 0 too, or an enemy operation `{ op: "mech", id, ev, n }` routed to the
   module that names `id`.
6. **Two verbs the module wrote itself.** A night thing shying ("loses its next move", the chassis's Hesitate) has no
   exported verb: the cut sets `intent.hesitate` and emits the intent event by hand. An arrival's weight needs its
   `maxHp`, a readonly field: the cut casts it away. Smallest change: export `hesitate(es, uid)` (the `changeIntent`
   operation's body) and an `addEnemy` arrival option `hp`.
7. **Content carries no module data.** A.2's `CardDef.mech` and `EncounterDef.mech` are not built. The cut keeps card
   kinds, the seam by act and the night things by id in the module, so A3's pool writer keeps two tables in step
   (`course.check` can hold them). Smallest change: an optional `mech?: Record<MechanicId, Json>` on `CardCommon`,
   `CaseDef` and `EnemyDef`.
8. **No starting tier.** `RunSetup.deck`, the sim's `EncounterSetup.deck` and the `addCard` operation still carry
   `upgraded: boolean`, so a card starts at tier 0 or 1. Delve's starter is slate and a found card can be bare; the cut
   reads tier 0 as slate. Smallest change: `tier?: number` beside `upgraded` in those three.
9. **A module cannot word its events.** The text game prints them as "Course: built." and "Course: walled 5.". Smallest
   change: `Mechanic.tell?: (ev, words) => string | null`, read by `protocol/src/narrate.ts`.
10. **A case must have a step** (the builder's recipe step 6). The cut gives every fight one that never fills, and it
    prints (item 4).
11. **The opening is unchecked.** A defining module's `init` may reorder the draw pile (round 2's first hand), but
    nothing checks it returns the same cards, where the document's `opening` had the chassis check the set. A nit.
12. **The first game's spend has two keys.** `endTurn:7,6` is legal beside `endTurn:6,7` (before X4, `legalAction`
    refused the unsorted key). The builder's test asserts the case module takes any order on purpose, so I left it.
    Anything that counts keys counts one spend twice. A nit.
13. **A migration step that does not raise the schema hangs `migrateSave`** (an endless loop; found by a plant that
    left a save at schema 12, which hung its test instead of failing it). No step does that today. A nit: a step that
    returns its own schema should throw.

The document's eight, against what was built:

| # | Section 6.4 asks | Built | Delve can say it |
|---|---|---|---|
| 1 | `playerHit(es, s, { amount, by, tags }) => { pass, block }` | `beforeBlock(es, s, { amount, attack, flags, source })`, the same answer | yes; a hit of 0 is never asked (item 5) |
| 2 | `plans(es, s, value, width)`, `accepts` | `endTurn.search.seeds`/`grow` under the leaf's beam, `problem` | the rows, yes; their value, no (item 1) |
| 3 | `draw`, `opening(es, s, pile)` | `draw`; the opening is `init` after the first shuffle | yes (item 11) |
| 4 | `initRun`, `actStarted`, `closed(..., outcome) => { run, rewards }`, `hub` | `run.init`/`run.close` on a win, keyed by `run.act`; rewards by `gainGold` and `bonusRewards` | ore and the act's count, yes; the forge, no (item 2) |
| 5 | `tellArrival(owner, enemy, due, scale)` | no path: `addEnemy` in the risk module's `turnStart` | yes; its weight by hand (item 6) |
| 6 | `hidesIntent(es, s, enemy)` | `intentHidden`, read at each site | yes |
| 7 | `level`, `levels`, `{ count: "cardLevel" }` | `tier`, `Tuning.topTier`; no count | yes, as the module fires its cards; no text (item 3), no starting tier (item 8) |
| 8 | list order; `{ e: "mech", id, name, data }`; `heard` | fixed by role; `{ by, ev, n }`; `heard` | yes |

## Defects fixed

Each has a regression test that fails without its fix (`notes/x4-check-tools/revert.py` undid each fix in turn and
ran the tests).

| # | Defect | Fix | Test |
|---|---|---|---|
| 0 | `pnpm game` was red at X4's head (`d686497a`): the run-level tests' stand-in game (`core/test/run/world.ts`) has `rules: {}`, and part 3 made a run's start ask the modules for their run state (`initRunMech`), so 99 tests of `packages/core/test/run` threw | the stand-in has a defining module that keeps none (`f07ad941`) | those 99 tests |
| 1 | L62: a risk module's `init` ran outside the comparison, after the defining module's state was made: a write to it passed the engine and the gate | `initEncMech` runs it under `guarded` | `contract.test.ts` "a risk module's init runs under the comparison" |
| 2 | L62: a risk module's `observe` ran outside the comparison, on the real state: reading the screen wrote the defining module's state | `observeMech` runs it under `guarded` | `contract.test.ts` "a risk module's observe runs under the comparison" |
| 3 | The risk module did not hear the turn end that wins the fight, so delve's act's count would lose the winning Work's digs (section 2.10: everything heard goes on) | `runTurnEnd` runs the risk module's `turnEnd` on that turn end too; what it tells never comes | `contract.test.ts` "the risk module hears the turn end that wins the fight" |
| 4 | A row's price could not be shown before Work (sections 2.3, 2.10): `endTurnPlan` had no module part | `EndTurnPlan.mech`, the modules' events of that turn end, absent when none | `contract.test.ts` "the plan of an end of the turn names what the modules say" |
| 5 | The gate's probe ended every turn on the empty payload: a risk module that writes only when it bills passed, and so did a defining module that throws on any real payload. On the delve cut, the document's deliberate break 1 passed | three runs, each turn ending on a listed payload grown at random, cards played half the time | `mechanic-contract.test.ts` two tests; on the cut the break now fails with L62 |
| 6 | The gate counted growth names with repeats: two systems, one written twice, passed L9 | distinct, non-blank names | `mechanic-contract.test.ts` |
| 7 | A game whose rules still carry the scaffold's modules (the first game's `case` and `drink`), with a plan naming them, passed: its own modules never loaded | the check refuses the first game's modules for any other game | `mechanic-contract.test.ts` |
| 8 | Module state that is not plain JSON passed (the engine's clone turns a `Date` into `{}`) | the probe holds the modules' state to plain JSON after each step | `mechanic-contract.test.ts` |
| 9 | No `progress` (A.2): delve's promise 16 and deliberate break 2 ("`progress` counts built things standing") had no check | `Mechanic.progress?`; the probe fails a progress that falls inside a fight | `mechanic-contract.test.ts` two tests; break 2 fails on the cut |
| 10 | `bible/plan.ts` was never typechecked (only the harness imports it), and `Plan` could not hold DESIGN 6.1's archetypes, hub places and promises | the scaffold's `tsconfig.json` includes `bible/` and `mechanics/`; `Plan` gains the three optional parts; the recipe says to add the includes to delve's | `new.test.ts` |
| 11 | `yard/DESIGN.md` still named the deleted `caseTrack` and `drink` slots | rewritten | (docs) |

## Plants

Engine plants, one at a time, against the builder's tests (`packages/sim/test/contract/contract.test.ts`,
`packages/sim/test/save-migrate.test.ts`) and the cut's: every one but the last migration plant (which hangs, item
13) failed at least one of the builder's tests.

| Extension point | Plant | Caught by (builder's) |
|---|---|---|
| 1 before Block | the engine never asks the modules | 4 tests of ask 1, ask 8's order |
| 1 | `block: false` ignored | the dark lob |
| 1 | the forecast ignores `taken` | Incoming follows |
| 2 payload | `step` refuses what `problem` passes | ask 2, the players, ask 5 |
| 2 | the leaf never grows | ask 2, the players |
| 3 draw | the modules do not size the draw | ask 3 |
| 3 | `init` runs before the first shuffle | the opening hand |
| 4 run | no `run.close` as a fight is won | ask 4 |
| 4 | no run state at the run's start | ask 4, ask 5, L62, the players |
| 5 arrival | the modules start the turn before it is the player's | ask 5, ask 8 |
| 6 hidden intent | only the static hides | ask 6 |
| 7 tier | Study sets tier 1 | ask 7 |
| 7 migration | an old save's upgraded card reads tier 0 | save-migrate "upgraded" |
| 7 migration | an old save's reward offers keep `upgraded` | save-migrate "reward" |
| 7 migration | an old save's Fence keeps `upgraded` | save-migrate "fence" |
| 7 migration | the step leaves the save at schema 12 | hangs (item 13) |
| 8 order | the defining module first at the start | ask 8 |
| 8 | the risk module hears nothing | ask 8 |
| L62 | the engine's comparison is gone | the planted write |

Plants against L62 and the gate, each green before this check: a risk `init` that writes the defining state (engine
and gate); a risk `observe` that does (engine); a risk module that writes only as it bills (gate); a plan with two
growth systems written three times, and with a blank name (gate); a game whose own modules never loaded (gate); a
defining module whose turn end throws on a real payload (gate); module state not plain JSON (gate). All fail now. Two
more were not green to begin with: a module whose `init` or `check` throws makes the check throw, and `yard check`
records a thrown check as failed.

## The first game

- **The text digest is the same.** I recorded it at a clean detached worktree of the base `8e0fca85` (101 items, 1411
  s on 3 threads): it equals the builder's baseline, which says `8e0fca85-dirty`. At the head (`47c9f53b`, the first
  game's code as it stands at the end; the commits after it touch the harness, docs and ledger) it reads "the same
  text" (1093 s on 3). Each item's line carries its behaviour line (the legal actions offered, the action taken, the
  health and the result), so the behaviour digest is the same too.
- **The trace gate.** It hashes the state, so X4's shapes (schema 13; `tier` in place of `upgraded`) change every item
  that ends in a state. I played its 101 items once and hashed each two ways (`notes/x4-check-tools/trace-both.ts`,
  the builder's mapping back to schema 12's shapes, and the gate's own hash): in the old shapes all 101 lines equal
  the record, so the game and the bots played the same, action for action and event for event; in the new shapes 100
  differ (the bench's line hashes no state). I did it twice. Before the merge, against `f5d14ff5`'s record. Then the
  trunk moved (the story rewrite, `b1301c7d`, recorded both trace files again for its new words), so after merging it
  I did it again on the merged head for both tunings: the default's 101 and extra loose's 101 old-shape lines equal
  the trunk's records. I recorded the new shapes as `packages/sim/test/trace/digest.txt` (`cc59784b`) and
  `digest.extra-loose.txt` (`324dff41`), after checking items against `packages/sim`'s own `traceLine` (seven before
  the merge, three after). Whichever of X4 and the one-tuning unit lands second records the trace files again, with
  the same proof.
- **The old wiring is gone.** No `caseTrack`, `CaseTrack`, `DrinkRules` or `rules.drink` in the code; `endTurnSpend`
  is the case module's own. `yard/DESIGN.md` named the slots and is rewritten. The first game's `upgraded` remains
  only where the first game creates cards (`RunSetup.deck`, `addCard`, the examples' deck), as tier 0 or 1.
- **A save made before X4 loads and plays on.** Real schema-12 saves made by the base build (a card reward, the Fence,
  a board after Study, a fight on turn 2 with an upgraded card) load through `migrateSave` and play on 55 to 71 greedy
  steps exactly as the base build plays them (`notes/x4-check-tools/saves.ts`). The builder's own test writes this
  build's states back in the old shape; these are the old build's.

## Loops

- **`pnpm game` was red at X4's head.** At 4 workers (bench 1.31) the fast tests failed: 99 tests of
  `packages/core/test/run` threw (defect 0 above). The same tests fail at the builder's head `d686497a`, checked in a
  scratch worktree. Fixed in `f07ad941`; the next run was green (fast tests 113.5 s, harness tests 80.6 s; 1411 s in
  all, most of it the fast tests waiting for the machine's worker lock, held by four other runs' sims).
- **Merged the trunk twice.** First `b1301c7d` (the story rewrite, which recorded both trace files again): the trace
  records conflicted and were proved and recorded again on the merged head (above); a new client test read an end
  turn's `spend` and now reads it through `parseSpendPayload`, the same mechanical edit the builder made in the client.
  Then `66d98eb3` (HB, X5b, the art tools): HB's `planPath` (its answer to T3-plan-path) replaces X4's `planFile`, and
  `mechanic.contract` reads it; HB's lint against tests that name a live game failed the gate's tests, which read
  delve's pack, so they read the scaffold's pack under another id; T4's text had two paragraphs on the plan, now one.
  The packages the players' unit owns (`packages/sim`'s leaf, run policy and turn search; `packages/discover`) had not
  moved on the trunk; nothing of theirs was touched.
- **At the final head** (`bd9f7c09` and the report's commits): `pnpm game` at 4 workers is green (bench 1.27, all of the busy cores from outside the harness): 37
  steps, the fast tests 3587 passed in 138.4 s (the text sample of `packages/sim/test/text-digest.test.ts`, which the
  trunk recorded after the story rewrite, among them), the harness tests 126 in 62.1 s; 1222.6 s in all, most of it
  waiting for the worker lock. The delve cut, copied onto it,
  passes its 15 tests and `pnpm yard check --stage T4 --game delve`.
- **The last trunk commits** (`4eea1f0a`: the sim's worker pool gives a slot back; a loop's forgiven wait for the
  lock) came after that run and touch neither the contract nor the first game's play: merged (`c705096f`), with the
  typecheck, the lock's pool tests, the contract's tests and the gate's tests green on it.
- **The soak's harness steps, run directly** (before the second merge, which brought only harness, shell and art
  changes that `pnpm game`'s harness tests cover): the dry run 28 tests, lanes-run 8, machine 39, all green; the
  stage tests' 28 passed but the file reported an error while `pnpm game` ran beside it, and run again alone it is
  green.
- **`pnpm yard ledger check`**: ok, with L18 and L62 no longer pending.

## For the maintainer

After merging `yard-x4` into the trunk:

```
pnpm yard ask --game delve --answer T3-contract --by harness --how "X4 on the trunk at <commit>: core/src/mechanic.ts, docs/yard/harness/X4-contract.md; the eight as built and what delve cannot say yet in yard/notes/harness-X4-check.md"
pnpm yard ask --game delve --answer T3-contract-r2 --by harness --how "round 2's three grown things: { pass, block } built; the opening is init after the first shuffle; hub not built (harness-X4-check.md item 2)"
pnpm yard ask --game delve --answer T3-plan-path --by harness --how "yard/games/<id>/bible/plan.ts (harness/cmd/check.ts planPath), written by T4 (harness/stages/T4.md); typechecked with the pack"
```

T3's gate: round 1 was judged failed and round 2 (the revise) was launched, so `--regate T3` is refused (a regate
reads again only a round whose fix round is not yet launched). When round 2 returns, read
`yard/runs/delve/results/T3/r2/p0/revise.md` and the document's section 6 against `docs/yard/harness/X4-contract.md`,
then judge it:

```
pnpm yard advance --game delve --judged T3=pass --why "<the contract fits: the eight as built; what is not built is in harness-X4-check.md, items 1 to 3>"
pnpm yard advance --game delve
```

T4's gate then runs `mechanic.contract` on the plan and modules T4 writes (`pnpm yard check --stage T4 --game delve`).
T4 adds `bible/**/*.ts` and `mechanics/**/*.ts` to delve's `tsconfig.json` (recipe step 1). The ledger's L18 and L62,
pending on X4, are held now (`adbd325f`): L18 by the case module's `secondWay`, L62 by the risk role's comparison.

## What is left

- Item 1 (a module's value at the leaf), with the players' unit; until then the searching player does not dig, and
  T5's forks on the dig (F4, F10) and A2's spike test read nothing.
- Item 2 (the hub's action) before promise 23; items 3 and 4 (a card's text; the first game's parts on screen) before
  T7 draws a delve fight, and item 4 before the text game reads as delve's.
- Items 5 to 9: small, each with its smallest change above; T4 can work around each as the cut did.
- The builder's open items stand: the browser draws no module's view, payload or per-enemy hidden intent (T7); A.2's
  `won`, `features`, `frameTags` and the hooks `cardPlayed`, `cardDrawn`, `enemyDefeated` are not built.
- Not done here: the full text digest after the merges (the trunk's story rewrite changed the words, so it would need
  a new base at the trunk); `pnpm game`'s own text sample (`packages/sim/test/text/digest.txt`, recorded by the trunk)
  holds the merged head, and the trace proof holds its play. The client's tests were not run (the graphics loop's).
