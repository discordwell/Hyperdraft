# T7 r10 p0 premise: notes

- Start. Lane: the `words` folder beside the trunk (branch `yard/delve/T7`, head 65a93ac3d, clean). Scratch: the game's scratch, `T7/r10/p0/premise`.
- The last gate (r9, at 65a93ac3d): one gate blocks, `screen.harder-way`, 10 faults on 10 pages of two kinds:
  `screen.harder-pay-undrawn` on `run-elite` (The Ice Cave pays "card choices 1", nothing a word could draw) at 5 sizes,
  `screen.one-way` on `run-last-hard` (one way on, Bear in the Hill) at 5 sizes. Every other gate passed.
- LN117 (maintainer, placed T7, filed ten seconds before launch) outranks the brief: both faults are mended in this stage, content and module paths named in game.json's lanes; ore for the elite; a forced day goes straight on; if the harness cannot count the module's ore, an ask and the item waits.
- What r9 p0 and p1 assumed: the two faults are the content's, so an ask to gameplay (A4, A1) carries them and T7 can end.
- Probe (scratch `probe.ts`, `probe.log`; headless, 2.5 s, nothing in the lane changed):
  - P1: A1 and A4 both need T7 (graph.ts needsOf). The asks cannot be answered before T7's gate. Assumption false.
  - P2: the harness's reading (sim fight-pay.ts) of the three elites: Ice Cave and Thing in the Lake pay no word; the Shield-bearer its shield. A relic choice adds no word either (payWords has none for a relic). A take of rares gives "Power". Ore paid by the module's close: no word (not data).
  - P3: 12 dev seeds (2000 to 2011), foes at 1 health, t2 beam 4, every run walked to its end: Regular 25 of 144 run pages offer one way (4 with nothing else legal), Hard 49 of 144 (10). They are day 5's midpoint (both difficulties) and Hard's day 4 elite. `hard.firstEliteBy` 99 changes nothing: core caps it at the day before the last free day. So the one-way day is the core's must-follow rule (rules 120, 132), not `content.economy.hard`, and Regular has it too. The ask's "likely cause" and "on Regular every page offers two or three" are both wrong.
- Also read: `fights.harder-pays` (the content's own gate that a harder fight pays) is held at A4 and F1 only; `screen.harder-way` reads the same pay at T7. No stage before T7 is held to what T7's gate reads. Harness ask to file.
- Plan (LN117, no step back):
  1. Elite pays ore: tuning `mech.course.harderOre` [3, 4, 6] by place (one raise's price), paid in the course's close; `harderPay` exported; rule line; test in games/delve/test. Client: the harder way draws it (grid.tsx), the reward names it (views.tsx). Harness cannot count it (P2): ask `T7-pay-module`, item waits.
  2. Forced day: client engine goes straight on when a step arrives at a run page with one way and nothing else legal (engine.tsx), the fight's name over its first frame (slice.tsx openingOf), the dug row kept (onStep). Core's board rule is the harness's: ask for the text game. Frame `run-last-hard` re-scripted.
  3. game.json lanes.graphics: the module and test paths.
  4. Loops, gate, cold read, report.
- Done in the lane (uncommitted): module pays the harder fight's ore (`harderOre` [3,4,6], `harderPay`, event `harder`, rule `course.harder-pay`); test `games/delve/test/harder-pay.test.ts` (8, fails 4 without the pay). `course.test.ts`: two fakes of the close now pass the fight's own sim.
- Client: grid.tsx draws the ore on the harder way (`+3`, tooltip with the metal); engine.tsx `packStep` goes straight on from a step that comes to a run page with one way on (hub offers are no way: the reward before it holds the forge, as before a boss), `onlyWay`, `paidOf`, `nextFight` by the same step; views.tsx `nextWords` names the fight, `nextPays`, `paidWords`; slice.tsx `wentStraightOn`, `straightDug`, opening with the fight's name. Frame `run-last-hard` is now `reward-one-way` (the reward before a forced day on Hard).
- Decision: every one-way day goes straight on even with a raise on offer, as the boss's day does (LN117 "as before a boss"); the reward page says the forge comes first.
- Tests: `client/test/one-way.test.tsx` (8; 3 fail without `packStep`), run-page and facts tests updated. Client suite 364 pass, tsc clean. game.json lanes.graphics names `mechanics/course/**`, `mechanics/types.ts`, `test/**`.
- Late notes at this append: 115 rows, LN117 the newest.
- Asks filed to the harness: T7-pay-module, T7-forced-day, T7-pay-order.
- Reward page words: the first cut read 55 at rest against the client's own 30 (gfx frames FAIL). Now "Next: <fight>" with the "Harder" and "+3" tags and a tooltip; the paid ore is the same tags; FORGE_FIRST is 8 words. gfx green (60 frames, 190.7 s).
- gfx:input: 35 pass, 2 fail, both the base's with asks open: contract.spec (port 4838 held; T7-input-port) and play.spec flash (T7-flash-turn). Running again on YARD_GFX_PORT=4950.
- pnpm game --game delve: all green but one harness test of the base, loops/client.test.ts "finds the projects of a folder at any depth" (harness/scaffold/client/test has its own tsconfig since HS-C; same on the trunk).
- Gate in the lane (scratch gate-2.log): every gate passes but screen.harder-way, 5 faults, all `screen.harder-pay-undrawn` on run-elite (the harness cannot count the ore: ask T7-pay-module). The 5 one-way faults are gone. art.screens reads "nothing examined" off a stage end: only the gate's own run files the stamp; the screens tool composed 25 screens and 15 scenes for this build, its own check 0 out.
- Cold read: 1 reader seated, 0 lines asked, no model call (T7-cold-read-seat-2 open).
- Look by mouse at 1024x768 and 1440x900 (scratch look/): Skip on the reward goes straight to the Ice Cave, which opens under "A harder fight / The Ice Cave"; the harder way's tooltip says the ore; no page error.
- Late notes at this append: 115 rows, LN117 newest.
- gfx:input on port 4950: 36 pass, 1 fail (flash, T7-flash-turn). Asks T7-elite-pay and T7-hard-one-way answered (LN117). Ask T7-loop-projects filed.
- Report written: results/T7/r10/p0/premise.md. No step back. Open: the gate's pay fault waits on T7-pay-module. No browser or server left running.
- Last read of the late notes: 115 rows, LN1 to LN114 and LN117; nothing new.
- FORGE_FIRST is 7 words ("Raise a card before the next fight."), so the fullest reward keeps to the client's 30. Final tree, client build 84f930dc23e3: gfx green 200.0 s; gfx:input (port 4950) 36 pass, 1 fail (flash); screens composed (own check 0 out); gate: only screen.harder-way blocks, 5 pay faults (T7-pay-module).
- Last read of the late notes before the result: 115 rows, LN117 newest; nothing new.
