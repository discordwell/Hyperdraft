# T4 r4 p0 verifier: the three roads and what stands beside the course, checked

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, head `6d5fb4f52`. Its status is clean, and I changed
nothing in it. Every break, probe and scratch test ran in a copy of the lane's `yard/` and `docs/yard/` in my scratch
folder (`yard-trunk-lanes/delve/scratch/T4/r4/p0/verifier`). After every run the copy's `games/delve` matched the
lane's (`diff -r`), and the one harness line I changed for a probe was put back.

I worked from the plan's promises (`bible/plan.ts`), the course's `RULES`, synthesis 2.4, 2.5, 16.0 and 16.3, and the
owner's rows LN44, LN70, LN74, LN75, LN78, LN80, LN84, LN87 to LN92 and LN94. I read the builders' reports only as
what they say they built.

## Result

The build does what the rules say. 112 deliberate breaks of the real modules: 104 fail a test, 8 pass every test.
Five of the 8 are in the player's leaf. One is the starter's tier that the Work reads in play. Two are details of the first hand and of a measure. None of them is a wrong rule.
Each is a rule or a price that no test holds. One of them changes the player's row: the leaf's price of what stands
beside the course (finding 1).

## The gate and the runs

| Run | Result |
|---|---|
| `pnpm yard check --stage T4 --game delve`, on the copy, verdicts in my scratch | all five gates pass: `content.map-made` (examined 0: delve has no map until A1), `engine.promise-examples` (34), `mechanic.contract` (7), `mechanic.scales` (22), `mechanic.scales-said` (22); both advisories pass |
| `tsc -p games/delve` in the lane | clean |
| delve's fast tests, 2 slots of the worker lock | 22 files, 494 pass, 3 todo (the integrator's count) |
| `first-minute.soak.test.ts`, 2 slots | **fails its two line tests**: order beats a random order in 44.33% (Regular) and 42.54% (Hard), against 44.8%. The no-turn-1-win and careless-Tor tests pass. This matches the integrator (44.3%, 42.5%). |
| `tsc -p games/delve/client` in the lane | 6 errors in `client/table.tsx`: `case "follow"` (the base had it, ask `T4-drive-op`), and `edgeTier.at` and `foldMend.per`, new this round (ask `T4-road-ops`). The client is the graphics lane's. |
| `discover:routes --game delve --runs 0`, the tool's seed, with one line of the tool changed (below) | The Fold **arranged**: 4.51 with three walls, 0.81 without them. Drive Home 14.55 with three Cairns, still pool-fed (16 of 96 hands). Light the Room and Struck Lode self-starting. Temper and Topple dead. |

### The routes reading and its cause

The integrator read no arranged route on the trunk's tool and named the cause: since `d6967fb5f` the tool takes each
partner card once (`packages/discover/src/routes.ts`: `if (chosen.includes(c)) continue;`), and delve's roads count
copies of a kind. I tested that cause. I removed that one line in the copy and kept the rest of the tool as it is,
then ran the measure at the same seed. Every reading that does not pick partners is the same as the integrator's.
The partners become three of the road's kind. The Fold reads arranged and Drive Home reaches 14.55. That is 13.15's
shape, which 16.0 item 12 expects. So ask `T4-routes-copies` names the right cause. The record is
`routes-copies/routes.md` in my scratch folder.

Two readings from it for T5 and the holder of LN70:

- At full build, Drive Home's road reads about three times the Fold's: 14.55 against 4.51. The share of read decks
  won is 98% against 92%.
- Light the Room reads 6.65 alone, against the line of 2.50. With LN92 it is offered again and stands beside the
  course, and it clears the line with no partner. 16.0 item 12 accepts this ("self-starting, as round 5 read them").
  LN44's rule ("fails if it clears the growth line with filler alone") is what T5's retune (LN93) reads it against.

## Deliberate breaks

Each break is a find and replace in one file of the copy. For each I ran delve's fast tests (with the sweeps), and the
gate where the break touches what the gate reads. Then I put the file back. The lists are `bin/breaks1.ts`,
`bin/breaks2.ts` and `bin/breaks3.ts`, the runner is `bin/run-breaks.ts`, and the records are `logs/breaks*.jsonl`. All
are in my scratch folder.

| Area | Breaks | Caught by |
|---|---|---|
| The counts (`standing.ts`): the rise as k*k; a flat thing counted; any fed kind counted; Drive Home with no base, or linear; the Fold from the first wall; `foldShape`, `temperBar`, `temperPer` and `lampFree` ignored; a stone edge worked; `temperSet` fewer as whole, waits as fewer, fewer as nothing; spikes, or Light the Room alone, kept on their block | S1 to S16 (17) | `work.test` (promises 5, 12, 25, 28, 29, 32, 33), `course.test`, `first-minute.test`, `forks.test`, probes |
| The Work (`work.ts`): things beside never fire, or fire after the row, or in reverse order; edges blind to Temper beside; Tempers that add up; Temper counting stone edges or edges to its left, or lifting edges to its left; Temper's ring always, never as set, or `temperRings` ignored; a flat Fold paying; Folds that add up; `foldFresh` ignored or striking the base alone; walls that never strike, or strike only the Fold's part; `toppleFold` ignored; no `beside` event; a thing beside that does not grow, ring, strike or light; Drive Home counting Cairns to its right, or built this Work only from the next; Temper set read as beside; the move skipped when the room is empty; a double fire from beside | W1 to W27, B1 (28) | `work.test`, `course.test`, `forks.test` |
| The data and the tuning (`kinds.ts`, `tuning.ts`, `seeds.ts`): each road's op number, `beside` on each of the three, Light the Room's 5 and its growth, the Cairn's kind, both spikes' rarity, every as-decided arm, the first hand of three, the seeds' order and cards | K1 to K10, T1 to T9, SE1, SE2 (21) | `work.test`, `course.test`, `pack.test` (promises 31 and 33's offer), `variants.test` |
| The module (`index.ts`, `data.ts`, `words.ts`, `scales.ts`, `forecast.ts`): no spike first; three built things; rule texts for `course.temper-row`, `course.fold-strike` and `course.stands`; nothing listed beside; intent shown only by a light on a block; each new parse fault accepted; the text game's `beside` line; Temper's later numbers; beside cards saying they stay; Drive Home's words counting every thing; Temper stated as `turns`; the Fold stating nothing; a forecast blind to what stands beside | I1, I3 to I8, D1 to D5, WD1 to WD4, SC1, SC3, FC1 (19) | `course.test`, `course-check.test`, `scales.test`; the gate's `mechanic.scales-said` also fails WD4, SC1 and SC3 |
| The leaf (`value.ts`): Drive Home's term counting walls; a road's kind paid with no scaler in the deck; blind to the wave, or to where a Cairn stands; Temper's term on stone edges; Temper's road bonus with no worked edge; no road bonus; no Drive Home term; no mend | V1 to V5, V7, V9, V10, V12 (9) | `value.test` |
| The whole runs (`players/`): no Cairns granted; Light the Room never granted; the smith working no edge (two ways); no Topple for the mason; (b) of light-room reading only Works on the block; (b) of mason-blow at two walls; (c) of mason-blow over the smaller rival; beside things recorded as standing; flat walls recorded as standing | F1 to F5, M1, M3, M4, R1, R2 (10) | `forks.test`, `runs.test` |
| **Missed** | **V6, V11, V15, V16, D6, V8, I2, M2** | Nothing (findings 1 to 4) |

## Findings for a fixer, worst first

1. **No test holds the leaf's price of what stands beside the course.** `worst` 4.
   - V16: the leaf prices nothing that stands beside the course. V15: it bills each such thing a block it does not
     hold. Both pass every test.
   - V16 changes the player's row. I tested this in a scratch test on the copy (`bin/zz-verifier.test.ts.txt`,
     `logs/zz-probe2.json`). At the Great Tor with three walls standing and one block free, the real leaf sets Light the
     Room in 9 of 9 positions. The V16 leaf lays a Pick or a Chisel there instead. With Light the Room beside the
     course at number 3, the leaf values the position at 117 for the real leaf, 0 for V16 and 99 for V15.
   - It matters because fork `light-room` and LN88's weighing of the card read Light the Room through this player.
     LN90 says not to trust a measure by a player that misses such a play. The Lampstone and Temper beside the course
     are priced by the same loop.
   - *Missing:* an example by behaviour of the price beside the course, such as the one-free-block row above, with its
     two breaks.
2. **The leaf's Fold term and Temper term are each held by no test.** `worst` 3.
   - V6 (no Fold term) and V11 (no Temper term) pass every test. The value tests' blind breaks (`BLIND_TO_FOLD`,
     `BLIND_TO_TEMPER`) remove each term together with its road's bonus. So the examples pass on the road bonus
     alone, and none shows what either term adds.
   - *Missing:* for each term, either an example that only the term passes, or the term deleted (16.0 item 8 keeps
     them as round 5's probe terms).
3. **No test holds the starter's tier that the Work reads in play.** `worst` 3.
   - D6: `workRules` in `data.ts` passes starter tier 0 in place of the game's `starterTier`. With that change every
     stone edge is a worked edge. Temper beside the course then lifts the starter's own Picks by 9 or 18 tiers. Every
     test passes.
   - The Work's tests set `starterTier` themselves (`test/helpers/fake-port.ts`). The smith's rows through the engine
     in `course.test` lay only bluesilver edges.
   - *Missing:* through the engine, a stone edge laid with Temper beside the course is not lifted and does not ring.
4. **Three details no test pins.** `worst` 1.
   - I2: with two spikes in the deck, the first hand may deal the last spike the shuffle gave. `init`'s comment says
     the first. Promise 20's tests use one spike.
   - V8: the Fold's road bonus is paid with no drystone wall in the deck. Every deck holds the starter's wall, so this
     reaches no play today.
   - M2: a boss's first-Work fall can be counted on a fight that was lost. A boss fight lost on its first Work is rare.

## What I checked by reading

- The rules against the plan: Drive Home's 1, 2, 4, 7, 11 sizes; the Fold's 0, 1, 3, 6 steps with promise 28's row (8
  and 8, 8 and 24, 8 and 48, the fourth wall's 56); Temper's 3, 9 and 18, and one step fewer on its set Work (3 for two,
  9 for three); Light the Room's 5, then 10 from beside the course. The cards' words at each tier say the same numbers.
- LN87: Light the Room leaves its block in every place and in every way it is set. It does so alone, fired twice, on
  the last block, and laid over a thing on a full course. Six of my breaks of that rule fail tests (S15, S16, K3,
  W17, WD1, I6).
- LN74: no rule forbids a first-Work kill. A Temper that waits under "fewer" fails promise 29 (S12b).
- LN75: no test asks that copies of a road's kind lift it. Promise 34 is an `it.todo` that waits on T5.
- LN67 and LN94: the content sets `movesShown` and `firstMoveShown`. Breaking `scalesSaid`'s words fails the gate's
  `mechanic.scales-said`.

## Carried and dropped

- **Carried from round 3's verifier:** the method (breaks on a copy, restored and diffed), the scans of the gate,
  `tsc` and the client's `tsc`, the first-minute soak and the routes measure at the tool's seed.
- **Dropped:** round 3's sweep of every string for the old story's words. This round changed no name (LN48), and the
  fast tests hold the cards' words.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I measured on a copy of the lane | Measure in the lane | The brief gives me no path in the lane. The copy matched the lane after every run | none needed |
| The routes probe changed one line of the copy's harness tool | Take the integrator's pre-merge reading as the proof | That reading ran on a whole older tree (`73f3cc028`), so other harness changes moved it too (Light the Room 5.23 there, 6.65 here). One line isolates the cause. LN86 asks that a theory be tested | Read the integrator's `routes-pre` instead |
| The first minute's red soak is open, not a finding | Give it to this stage's fixer | LN65 places the mend at T5 ("the first foes ask for an order") | The runner moves it to the fixer |
| No ask filed on promise 34's `it.todo` passing the gate | An ask to the harness that `engine.promise-examples` counts a todo's title | delve's own `promises.test` accepts a waiting todo by design, and LN84 with LN92 (3) makes promise 34 a T5 whole-run reading | File the ask |
| Light the Room's self-starting reading is a reading for T5, not a finding | A finding under B5.24 and LN44 | 16.0 item 12 accepts it, and LN92 re-offers the card | Send it back to T3 or T4 by name |

## Late notes

`run/late-notes.md` had 94 rows (LN1 to LN94) at my first read and at my last. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | T0's: three acts through the harness. |
| LN2 | not mine | T3's: how a turn plays. I verified the course as built, not the comparison with another game. |
| LN3 | taken | A road counts a kind that stands, by `feeds`. Breaking that (K6, D3) fails tests. |
| LN4 | not mine | T1's: the theme. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | not mine | Names are the story's and A3's. This round added no name. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's. |
| LN10 | not mine | T3's drafts. |
| LN11 | not mine | T1's second round. |
| LN12 | not mine | No identifier was added that I could check against it. `story.test` passes. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story's base. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | I checked through the harness's own gate, lock and routes tool. The tool's gap is ask `T4-routes-copies`, and I tested its cause. |
| LN18 | not mine | T6's. |
| LN19 | not mine | T3's drafts. |
| LN20 | not mine | T3's judgment. Its first minute is LN30's line, read below. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | Painting. |
| LN23 | taken | Every fork switch I broke (S8, S9b, S13, S14, W9, W13, W16) and every population I broke (F1 to F5) fails a test. |
| LN24 | taken | `mechanic.contract` passes. The modules use only contract members. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in. Each `it.todo` names what it waits on (A1, T5). |
| LN27 | not mine | T5's round 2. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | taken | I re-ran the first minute's soak. The order line is under, at 44.33% and 42.54%, and the budget line holds. Listed in open. |
| LN31 | not mine | T7's. |
| LN32 | taken | No first fight is won on turn 1, and a careless row loses the Tor. The soak passes both. |
| LN33 | not mine | T7's intro. |
| LN34 | not mine | The new strings are A1's and T7's to judge by cold reading. I read them for meaning only. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | not mine | A2's. |
| LN44 | taken | I verified each road's count by breaks and read the routes measure, with its cause tested. The Fold is arranged once copies count, and Drive Home is pool-fed. |
| LN45 | taken | Its (2) only: a spike first in the opening hand (I1 and I3 caught; I2 is finding 4). |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | not mine | No name moved. Names are T3's and A3's. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | not mine | T3's. The starter's scaler counts Cairns (K1 and K6 caught). |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's. |
| LN53 | not mine | T3's. The Lampstone leaves its block in every place (K9 and T7 caught). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | `scales` states each road's count. Breaks SC1 and SC3 fail `scales.test` and the gate. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. I followed its practice anyway: no process of mine outlives the seat, and the gate's verdicts went to my scratch folder. |
| LN62 | not mine | T3's fence. |
| LN63 | not mine | A3's. I read the routes measure at the tool's seed only. |
| LN64 | taken | The leaf's mend and Drive Home's term are held (V10 and V12 caught). |
| LN65 | not mine | T5's. The red soak is handed to it. |
| LN66 | not mine | A2's. |
| LN67 | taken | `movesShown` is set. |
| LN68 | not mine | T7's. |
| LN69 | not mine | G1's. |
| LN70 | taken in part | The check is the harness's (ask `LN70-holder`). I report the routes reading: Drive Home's full road reads about three times the Fold's. |
| LN71 | not mine | T3's round 5, as LN84 changes it. |
| LN72 | not mine | Replaced by LN84. |
| LN73 | not mine | T3's verdict. |
| LN74 | taken | No rule forbids a first-Work kill (S12b caught the wait made a rule). |
| LN75 | taken | No test fails a road on copies. |
| LN76 | not mine | T1's research. |
| LN77 | not mine | T5's (LN93). |
| LN78 | taken in part | Light the Room is offered and leaves its block (K3, K7, S15, S16 caught). Its retune is T5's. |
| LN82 | taken in part | As LN78. |
| LN79 | not mine | T5's measure. |
| LN83 | not mine | T5's. |
| LN80 | taken | Struck Lode is offered (K8 caught) and plays as round 5 built it. |
| LN81 | not mine | T5's measure. |
| LN84 | taken | Promise 34 waits on T5, and both spikes are offered. Every road prints its first-Work bosses (M2 is finding 4). |
| LN85 | not mine | T3's rule for a weak card. Nothing in this round threw a round out. |
| LN86 | taken | I tested the integrator's theory of the routes reading, and showed finding 1 by its effect on the player's row. |
| LN87 | taken | The regression is held by tests. Six breaks of it fail. |
| LN91 | taken | As LN87. |
| LN88 | taken | Light the Room holds a block only for the Work it is set. The leaf's price of it beside the course is finding 1. |
| LN89 | taken | Cairn, Cairn, Drive Home is held (V4 caught). |
| LN90 | taken | Finding 1 is a play the player can miss with no test failing. |
| LN92 | taken | I broke each of its five changes, and a test fails each time. |
| LN93 | not mine | T5's play rounds. |
| LN94 | taken | `firstMoveShown` and `scalesSaid` are in. The gate fails WD4, SC1 and SC3. |

## Done

- Read `worker.md`, the brief, late notes LN1 to LN94, the architect's, the units' and the integrator's reports, the
  last round's verifier, the plan, the course's modules, the leaf, the forks' populations and measures, and synthesis
  2.4, 2.5 and 16.0 to 16.3.
- Ran the gate, `tsc` for the game and its client, the fast tests, the first-minute soak and the routes measure with
  one line changed.
- Made 112 breaks of the real code and a scratch probe of the leaf.

## Open, worst first

1. `first-minute.soak.test.ts` fails at this head. The order line is 44.33% (Regular) and 42.54% (Hard), against
   44.8%. The integrator's tested cause is Drive Home's narrower count, which is LN44's rule. LN65 places the mend at
   T5. Ask: none. Band: none.
2. The routes measure on the trunk's tool reads no arranged route, because it takes each partner once. The cause is
   confirmed above. Ask: `T4-routes-copies`. Band: none.
3. The game's client fails `tsc` on the roads' op shapes, and it does not draw what stands beside the course. Asks:
   `T4-road-ops`, `T4-drive-op`, `T4-beside`. Band: none.

## Not done

- Promise 34 has no example that runs. Its `it.todo` waits on T5's whole runs (LN84). The gate reads the todo's title
  as an example.
- I did not run the whole-game loop (the integrator's), the game soak, the census or the forks' arms.
- Readings for T5 and LN70's holder: Drive Home's road at about three times the Fold's, and Light the Room
  self-starting at 6.65 alone.
