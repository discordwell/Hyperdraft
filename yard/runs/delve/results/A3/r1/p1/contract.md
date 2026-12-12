# A3 r1 p1: contract, the pool as typed skeletons

Seat `contract`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`. Lane: `yard-trunk-lanes/gameplay` at
`f364e58e6`, uncommitted (the stage's end commits). Notes: `run/notes/A3-r1p1-contract.md`. Scratch:
`yard-trunk-lanes/delve/scratch/A3/r1/p1/contract/` (the skeleton's generator in `gen/`, every test and check log).

The pool is `run/results/A3/r1/p0/synthesis.md`, with LN167's rulings and the referee's findings taken where they decide
a shape. No card, keepsake or status body was written: every number is the parts'.

## 1. In short

- **The skeleton.** `yard/games/delve/content/pool/skeleton.ts` names every card (the starter's 6 kinds and 100 reward
  cards: 39 common, 40 uncommon, 21 rare), every keepsake (54) and every status (5): id, part, archetype tag, rarity,
  width, kind, type, effect shape (its ops in order), standing fields, the decks it is for, the asks it waits on, and the
  synthesis's draft in words. It also holds the starter deck, the six roads (scaler, count, partners), the run's rules
  the pool sets (seeds, bench, offers) and the split (`PARTS`).
- **The types.** `mechanics/types.ts` gains every new effect shape (`PoolOp`, 51 ops, S1 to S45), the widened `Count`,
  `StatusWord`, `FeedKind` `light`, `Who` `arrived`, the pool's card and wall fields, `CourseState` `beyond`, `extra`,
  `kept`, the port's pool verbs (`PoolPort`), 14 course events and the switches `temperCopies`, `foldCopies`,
  `drawPerFound` (LN167 R1: "every Temper counts" is its own switch beside `temperPer`; "no wait" is `temperSet`).
- **The dispatch, so parts share no file.** `mechanics/course/ops/family.ts` (the handler type, the Work as a fire sees
  it, the parser's field tests, stubs) and `ops/index.ts` (the registry; `tsc` holds it whole). One family file a part
  under `ops/` and `client/ops/`. The parser, the Work, the words, the leaf, the measure and the client line dispatch a
  pool op through the registry. Each new op parses now and throws "not built; P-x builds it" until its part builds it.
- **Moves.** `rise`, `onCourse`, `fedCount` went to `ops/counts.ts` (the one count reader, `countOf`); the dig went to
  `ops/dig.ts`; the 22 existing kinds went to `content/pool/<part>.ts`, and `kinds.ts` joins them in their old order (the
  pack deals by it). Behaviour is unchanged: the 33 existing test files pass (746 before, 746 now), the client's 385 pass.
- **Tests.** `test/pool/contract.test.ts` holds the brief's five rules and the skeleton; one test file a part plays each
  new op once on a fake fight (77 tests fail by design, each on "not built" or the unbuilt behaviour; 2 are todo on asks).
- **Scaffold.** The pack carries no scaffold mark (T4 replaced it). Its name stays `delve-probe`: replay refuses a run
  log whose game name differs, and the owner's recorded runs carry that name.

## 2. The split

Twelve parts; no path is two parts'. The contract's files, which no part writes: `mechanics/types.ts`,
`mechanics/course/ops/family.ts`, `ops/index.ts`, `mechanics/course/kinds.ts`, `content/pool/skeleton.ts`,
`client/ops/line.tsx`, `client/ops/index.tsx`, `test/pool/contract.test.ts`, `test/pool/kit.ts`,
`client/test/pool-lines.test.tsx`. `bible/**`, `game.json` and `tsconfig.json` are the integrator's.

| Part | Writes | Builds |
|---|---|---|
| P-roads | course `work.ts`, `standing.ts`, `value.ts`, `words.ts`, `scales.ts`, `tuning.ts`, `data.ts`, `tiers.ts`; `client/*.tsx`, `client/intro.ts`, the existing client tests; the existing course tests and `test/helpers/**`, `test/fixtures/**`; `test/pool/roads.test.ts` | B1 Temper and LN167 R1's arms, B2 Drive Home's separate hits, caps 1, 3, 4, 5, 8, S16 in a wall's fire, S38 overflow; their leaf terms, words and lines |
| P-rules | course `index.ts`, `forecast.ts`, `forge.ts`, `row.ts`, `port.ts`; `content/index.ts`, `seeds.ts`, `map.ts`, `words.ts`, `content/pool/starter.ts`; `examples/**`, `players/**`, `variants/**`; the run's tests; `test/pool/rules.test.ts` | starter rarity (LN77), caps 2 and 9, B12's draw, offers and rare pity, bench, seeds, keepsake hooks wired, forgeStep and forgeFree, S16 on a foe's hit, the players' fit (LN166) |
| P-counts | `ops/counts.ts`, `client/ops/counts.tsx`, `test/pool/counts.test.ts` | S10, S12, S14, every pool count; tierPer, countDouble, guardPer, guardRise |
| P-cairn | `content/pool/cairn.ts`, `ops/stones.ts`, `client/ops/stones.tsx`, `test/pool/cairn.test.ts` | the cairn cards; cairnfall (S23) |
| P-mason | `content/pool/mason.ts`, `ops/walls.ts`, `client/ops/walls.tsx`, `test/pool/mason.test.ts` | the mason cards; S17 to S21, fromDiscard |
| P-edge | `content/pool/edge.ts`, `ops/edges.ts`, `client/ops/edges.tsx`, `test/pool/edge.test.ts` | the smith's cards, Temper's data; S15, `workedNow`, `keptTiers` |
| P-lamplight | `content/pool/lamplight.ts`, `ops/lights.ts`, `client/ops/lights.tsx`, `test/pool/lamplight.test.ts` | the lamplight cards, Light the Room as B3 (LN167 R2); spread, reveal |
| P-lode | `content/pool/lode.ts`, `ops/dig.ts`, `client/ops/dig.tsx`, `test/pool/lode.test.ts` | the lode cards; the dig, S25 to S31, the ore beyond the seam's own (LN167 R5) |
| P-quarry | `content/pool/quarry.ts`, `content/statuses.ts`, `ops/status.ts`, `client/ops/status.tsx`, `test/pool/quarry.test.ts` | the quarry cards, the five statuses' table; S1 to S8 and the port's status verbs |
| P-neutral | `content/pool/neutral.ts`, `ops/row.ts`, `client/ops/row.tsx`, `test/pool/neutral.test.ts` | the neutral cards; S32 to S34, S37, S40, S41, S45, Long Shift's second fire |
| P-noise | `mechanics/noise/**`, `ops/noise.ts`, `client/ops/noise.tsx`, `test/noise.test.ts`, `test/pool/noise.test.ts` | repeat, noise, hush; marks, hush, arrived; the noise keepsakes |
| P-keepsakes | `content/keepsakes/**`, `mechanics/course/keepsakes.ts`, `test/pool/keepsakes.test.ts` | the other 46 keepsakes as RelicDefs with words from data; each course hook point (`atPoint`) |

The full paths are `PARTS` in the skeleton and `units` in the result. A part that needs the Work to read its op at a
point the registry does not name says so in its report, and the integrator joins it. A part whose change breaks a test
in another part's file names the test and the cause in its report (for instance, a new edge changes Temper's words in
`pack.test.ts`, and keepsakes break `probes-findings.test.ts` F8's empty relics).

## 3. Tests

- `test/pool/contract.test.ts` (16): the skeleton's counts and inner ids; no id holds the title or the hook; the split
  shares no path, and each op's family file is its part's; every skeleton thing written and nothing else in the pack;
  rarity and tag on every card; each written card's name, width, kind, type, rarity, tag, standing and ops in its
  shape's order; no stub on a dealt card; every status applied by a written card (Ravenous alone by the caves' rule); no
  text field (`authoredText`); each archetype's scaler, tagged, growing with its road's count; the seeds. Now 12 pass, 4
  fail, each listing per part what is left: all six archetypes' cards, starter rarity, Temper's `beside`, Hone's kind,
  Light the Room's count, Burst the Vein's count, Feather and Plug missing, Cracks, Undermined, Blinded unapplied.
- One file a part (`test/pool/<part>.test.ts`): each new op played once (S1 to S45 but those waiting on asks), and the
  part's cards written. Two tests pass now and are kept: Struck Lode's loose ore counts as `oreBeyond` and a Pick's dig
  does not (LN167 R5, built in `work.ts`), and `arrived` reads the port.
- `client/test/pool-lines.test.tsx`: every pool op has a line, and no dealt card draws a stub (LN107).
- Checks in the lane, all pass: `mechanic.contract`, `engine.text-from-data`, `engine.promise-examples`,
  `content.owner-numbers`, `engine.player-text-words`, `content.map-made`. `tsc` is clean on the game, its client and
  client tests, `tsconfig.test.json`, the harness, the loops, and the sim, discover, players, protocol, client and shell
  packages.

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The ops the course fired before the pool stay in `work.ts`, `words.ts`, `value.ts`, one part's (P-roads); only new ops dispatch | move every family's code out, as the synthesis's 12.3 asks | about 30 planted-source tests (`work.test.ts`, `value.test.ts`, `ends.test.ts`) pin exact lines of those files; moving them rewrites those tests | move Temper's and the Fold's code to `ops/edges.ts` and `ops/walls.ts` and re-point the planted tests |
| Landslide is its own op `cairnfall` (P-cairn) | widen `topple` (S23) | Topple is the mason's; one op in two parts would share a file | merge `cairnfall` into `topple` and give both to P-mason |
| Keld's Heirloom is worked at any tier (`worked: true`) beside `forgeStep: 2` | cut it | the referee's finding 2: as written it is the Pick with one number changed; LN167 puts findings 1 to 16 with the building part | drop `worked` from its shape and fields |
| Burst the Vein reads `oreBeyond` now; loose ore adds to it | wait for a routes reading | LN167 R5: "take the lode's fix now" | set its count back to `oreDug` |
| Temper stands on its block (no `beside`), `temperSet` "whole", `temperCopies` "add"; Light the Room stands, `beside` "may" | keep both beside | B1, B3, LN167 R1 and R2 (R2's other way is open to P-lamplight on its measure) | set `beside` in the skeleton |
| Brittle Ground's and Hold the Split's sizes are Sizes (by M), Undermined and Blinded may stay flat | flat stacks | the referee's finding 1; their stacks count turns | the parts' numbers |
| Set a Prop may drop its ring (`may: ["noise"]`) | ring fixed | the referee's finding 10 | remove `may` |
| The starter's wall and Lampstone are tagged mason and lamplight; the other four kinds starter | all six starter | the roads count them; their course data already says so | retag in the skeleton |
| Ravenous is the one status no card applies | add a card that gives it | synthesis 5: the caves' dark puts it on and every light takes it off | add a card to its `appliedBy` |
| Ore Cart's and Lucky Find's ore go to `CourseState.extra`, read by no count; Mother Lode's second count to `beyond` | count them as dug | synthesis 8.5: "unheard and not counted as dug"; 10.1 lists Mother Lode's second count among the ore beyond | the fields' docs in `types.ts` |
| The new switches default to the rule before the pool (`largest`, `largest`, 0); the parts flip them | defaults as decided now | the 746 existing tests stay green until the part that builds a rule changes its test with it | set them in `tuning.ts` |
| The pool's keepsake course hooks share one call, `atPoint(point, {n})` | one typed hook a keepsake | 19 points across files of three parts; one signature the callers wire now and P-keepsakes fills | type each point |
| `plan.ts`'s promises are not rewritten here | rewrite 12.4's list now | `engine.promise-examples` holds each promise to a test; a promise is true when its build lands | the integrator writes them from each part's report |
| `content.name` stays `delve-probe` | rename it `delve` | `protocol/src/runlog/replay.ts` refuses a run log of another name; the owner's runs carry this one | rename it and re-record the runs |
| `T5-first-minute` and `T5-lightroom-want` stay open, neither answered nor declined | decline them | both want a reading on the built pool, which this round's integrator takes (LN167 R2 gives the light's to P-lamplight's measure) | answer or decline them |

## 5. Open, worst first

1. The pool is unbuilt: the 77 part tests and 4 contract tests fail by design until the parts build it (`content.fire-census`,
   `bold.spike-proved` and the stage's other gates read the joined pool).
2. Three cards and five keepsakes wait on harness asks (`A3-block-strip`, `A3-move-foe`, `A3-run-keepsakes`, `A1-bread`):
   the plan counts them, and `unfired` must name them if the build skips them (the referee's finding 16).
3. The quarry's ticks are nobody's damage to the measures until `A3-tick-credit` lands; the census reads a card worth
   its partner as nothing until `A3-fit-partner`; the smith at the tiers a run reaches until `T3-routes-tier`.

## 6. Left

- Every card, keepsake and status body, and every new op's Work, words, leaf price and line: the parts'.
- LN30's items: the cards that answer them are in the skeleton (Night Eyes, Pocket Mirror, Follow the Vein, Auger,
  Dowsing, Ambush, Hush); arrivals that outgrow long fights go to A4 by an ask (LN167), which the integrator files.
- The measures LN51, LN58, LN63, LN113, LN140 and LN167 ask for (whole Hard runs, routes at seeds 1 to 12, Temper's
  most a Work beside the act's boss): the parts' and the integrator's, on the built pool.
- `plan.ts` promises 4, 5, 12, 13, 20, 25, 28, 29, 32, 33 and the seven new ones (synthesis 12.4, the referee's
  findings 3 and 7): the integrator.

## 7. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes and before this report. LN167 and LN168 came in
while working: LN167's rulings are taken in the skeleton and the split; LN168 is G2's. The result lists every row.
