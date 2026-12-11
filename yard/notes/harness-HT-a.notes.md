# harness HT-a, the players and the chassis's rules: notes

Branch `yard-ht-a` (cut from the trunk). Owns packages core (not core/src/text), sim, players, mechanics, lock,
discover's strength*.ts, lab.ts, harvest.ts, and their tests. Scratch: `yard-ht-scratch/a/`.

## Plan (the brief's order)

1. A harness player as strong as the second game's own good player (drive.ts): causes one by one, each with a probe.
2. A fight that cannot end is found: types first (pushed), then harvest/lab stalls, then the reading + command.
3. The run's first choice: core content, players/sims take it, text game prints it, contract test.
4. Open asks of delve and beast that are this builder's.
5. If time: Rest room that offers one thing or another.

## Progress

- 2026-12-11: read worker.md, poteto SKILL.md, harness-HS.md, harness-HS-check.md, harness-HS-a.md and its notes,
  BRIEF 5.27 to 5.29.
- f5cb24e5f (pushed): item 2's types alone for B (`packages/sim/src/fight-ends.ts`: FightEnds, LongFight, StallWhy,
  TurnFence, FIGHT_ENDS_FILE). Set aside: a fence per tier (a boss's few fights hide a 79-turn boss); the lab's single
  fights as the arm (whole runs are where a stall ends a run); keeping every fight's start state in memory (replay the
  run's prefix instead: the bot is deterministic).

## Item 1: what the numbers are on

- The trunk's delve is now T5 r10: the lane's driver (its flags) wins 0 of 200 bare Hard runs there (14.7 s; dies at
  fight_6/fight_7). The brief's 91 / 18 / 0 are on the T4 r4 build (0ef57c4f9). Scratch copies in my worktree, never
  committed: `games/zdelve` (trunk delve) and `games/zdelve4` (T4 r4), each with the T5 note applied (course value passes
  runWorth, tuning.runWorth 3). Driver copies: yard-ht-scratch/a/drive.ts (zdelve), drive4.ts (zdelve4), under the lock.
- Reproduced on zdelve4: driver 91/200 (15.6 raises, 16.0 fights a run); harness t2 beam 60: 18/200 (10.7 hub, 12.1 fights).
- Probe 1 (one change: the driver forges in the module's own order, `--forge module`): 35/200, 13.6 raises.
- Probe 2 (tools/diverge.ts, first differing action, seed by seed): on the first reward screen the driver forges and the
  harness skips: `optionFeatures` dropped mech acts on a reward screen (cause 1, a defect). Fixed bbdfe6dc3, test
  hub-on-reward.test.ts red before. Theory: 35 with 13.6 raises. Read: 35/200, 13.6 raises, 13.9 fights: exactly the
  driver's module-forge arm. So the whole remaining gap (35 -> 91) is the forge order (cause 2).
- Beam alone on zdelve4 after bbdfe6dc3 (module forge order): beam 2 0/200 (10.2 fights), beam 10 24/200 (21 s), beam 60
  35/200 (34 s).
- The plateau probe (tools/plateau.ts: each beam-10 turn searched again at beam 50 on the same sample). zdelve4 ore 3:
  9.2% beaten, none a loss plateau; zdelve4 ore 1: 13.1%, none a loss plateau; zdelve (trunk T5 r10) ore 3: 2.5%. The
  big gains are rows the wide search finds that end the fight (values 194 to 269 against about 100): a lethal row's
  prefix ranks below defensive prefixes, so the narrow beam drops it. Not "laying nothing" on these builds.
- Cause 2 mend, first form: P4 (lookahead run policy) gets a `hub` kind: each listed module act rolled out on the same
  futures (3 samples, horizon 1, the act's boss probe), death graded by the foes' health left. --la-kinds flag.
  Probe on 20 runs (p4, fights beam 60, rollouts beam 10, --draft none): 6/20 against the driver's 5/20 on the same
  seeds and t2 module order 0/20; 6.5 s a run a thread.
- Theory for the 200-run p4 hub reading: 70 to 95 of 200 (the driver 91), about 15 raises a run.
- 0f21202ab (pushed): item 2's reading, `readFightEnds`, `pnpm sim:ends`. The fault became three: game (neither ends
  it), slow (both end it, far past the fence: the stub's 3-dummy boss at 8 to 10 turns against ordinary fights by 7),
  player (the wider ends it). Plants in fight-ends.test.ts. Stub, 6 Hard runs: 25 fights, fence 7, 2 slow, verdict slow.
- READ p4 hub (fights t2 beam 60, rollouts beam 10, 3 samples, horizon 1 + boss probe, --draft none), zdelve4, Hard,
  dev 0-199: 88/200 (theory 70 to 95: right), 15.6 raises and 16.0 fights a run (the driver's 15.6, 16.0). Paired
  with the driver by seed: both 84, driver only 7, p4 only 4; diff -1.5 points [-4.8, +1.8]: within. Cost 5.26 s a
  run a thread (t2 beam 60: 0.34), 618 s wall on 2 threads.
- 3e1b23538: lab playOut and harvest cut a fight at STALL_TURNS with endAtCap (stall.test.ts red before).
- 9310b95c1: item 3, Content.firstChoice (cards/relics, at start or firstFight) as a reward screen marked opening.
  first-choice.test.ts. Not yet: a title line for it in the text game (protocol, C's) and the client (packages/client).
- Plateau probe at beam 60 vs 300 (t2, module order, zdelve4, 30 runs): 1296 turns, 23 beaten (1.8%), none a loss.
- Theory for sim:cause of p4 hub at beam 60 (zdelve4, 200 runs, width 5): turns beaten 1.5 to 3% (line 2%); runs
  won 88 -> about 90 with the wider player, interval across 0. Verdict on the line.
- sim:growth of the p4 hub rows (zdelve4) against the owner's 5 Hard delve runs (big-fluffy runlogs): trusted. 88/200
  (44%) against 2/5 (40%); growth acts 15.6 against 24.0 (hub 15.6 vs 16.4; taken 0 vs 7.6). The old t2 beam 60
  rows: player (9.0% under the person's lower bound 11.8%; 10.7 acts under half of 24).
- Kill-probe probe (tools/killprobe.ts, zdelve4, beam 10 vs 50, 426 turns): beam alone 9.2% beaten (4.07 HP a turn);
  with a second growth ranked by the foes' health left 5.6% (1.81); one arrangement per card set 12.7%; both 3.8%.
  Theory before: kill rows are most of the big gains. Half right: the HP gap halves, the share stays over 2%.
- Lesson: an edit to core or sim while a measure runs can reach the measure (the pool starts threads later). Set the
  kill-probe edit aside (yard-ht-scratch/a/turn-search.kill.ts) until the cause run ends.
- Stopped my own first sim:cause of p4 (9 min in) to read the final player instead (kill probe default).
- d629587ea kill probe (kill-probe.test.ts red before); c0fa01840 item 5 (StopDoes either; map-either.test.ts); the
  text game prints "Rest room, heal 18 at most, or make 2 cards better" and the actions "rest", "train".
- cab7ea4ce T5-armplay (session --arm); ebffafeaf T5-unknown-passed; 9091b5579 lab slot tier; a9e344d29 watch P4.
- Next: sim/core suites (running), then the final strongest player's sim:cause; the census player's cost frontier.
- T3-wave-leaf read: the chassis leaf prices waves with a turn (wavesToCome); a wave with no turn comes by a cleared
  room (or a step's call) and is not priced, so felling the last foe can read as a loss. The first game has 18 such
  waves (of 124; its bosses' among them), so the mend moves its leaf; delve prices its own (value.ts WAVE_TERM, T3 r6).
  Not built here: it needs the first game's trace read against the stall it would cure.
- Suite (fast project, sim+core+players+3 discover files): 763 of 765; two fails. (1) drafter.test "first takes a card
  at every card reward": offered counted at every decision on a reward screen, so a hub act taken there counted the
  offer twice (exposed by bbdfe6dc3); harness.ts now counts an offer as the step answers it. (2) damage-census "whole
  runs" (dev 1000052, the first game's Graves): the run is cut at 100 turns in Graves (HS's stall cap), the damage log
  closes the open fight and the fight log books only ended ones (20 vs 19): pre-existing since Act 3 met the stall cap;
  the census now leaves the cut fight out as the fight log does.
- My first suite run took every project (soak, soak-trace, sweeps): 45 min; stopped. Use --project game.
- Theory for sim:cause of the final strongest player (p4 hub, fights beam 60 with the kill probe, rollouts beam 10;
  zdelve4; 200 runs; width 5): runs won 88 to 95 (the kill probe adds a little); turns beaten about 1% (1.8% without the
  probe at beam 60, and the probe takes most of the big ones); the wider player's runs won within a few, interval
  across 0. Verdict trusted.
- Theories for item 2's readings, written before they run:
  - beast, Hard, dev 200 to 229 (216 is 1001515, S21), the expert: if its run meets Cell Nine, the fight is cut at the
    cap, stalled (the deck's Block covers every hit), "cannot end" (the wider player stalls too), why: no-health and a
    state kept (the burst brings the same things back each turn). The fence about 8 to 12 turns.
  - the first game, Regular, dev 0 to 9 (7 is 1000052), the expert: Graves on 1000052 cut at 100, stalled; the wider
    player stalls too: cannot end; why: Graves's count comes back (his Block, or his health mended by the Guest).
    Ashworth and the last boss "slow" if past the fence (20 to 79 turns against ordinary fights by about 8).
- READ sim:cause of the strongest player (p4 hub, fights beam 60 with the kill probe, rollouts beam 10; zdelve4; 200
  Hard runs; 2015 s): runs won 94/200 (47.0%; the driver's 91: paired +1.5 points [-2.5, +5.5], within); turns 136 of
  11138 beaten by a search five times as wide (1.2%, line 2%), mean gain 80 HP; runs won 0.470 -> 0.495 wider,
  +0.025 [-0.004, +0.054]: verdict TRUSTED. sim:growth on its rows: trusted (47% against the owner's 40%; growth acts
  15.5 against 24.0, hub 15.5 against 16.4). Theory: 88 to 95, about 1%, trusted: right on all three.
  The worst five turns (+1241 to +1292 HP) are the loss plateau the brief names: "Work, laying no card" where the
  wider lays a row that lives. Every short row loses (-1000, health clamped at 0), so the beam keeps the first ties.
- 8ec118c4f the loss plateau (loss-plateau.test.ts red before). t2 beam 10 with both mends, module order, zdelve4: 20/200
  (24 before; theory 35 to 45: wrong, the forge order is what wins runs there). Plateau probe with both mends at both
  widths, beam 10 vs 50: 8.1% beaten (9.2% before at both). A trusted player needs the wide fights: beam 60 read 1.2%.
- Theory for the cheaper run search (p4 hub, fights beam 60, rollouts beam 4, 2 samples, horizon 0): about 80 of 200
  at about 1.5 s a run a thread.
- READ the cheaper run search (p4 hub, fights beam 60, rollouts beam 4, 2 samples, horizon 0): 88/200, 15.5 raises,
  280 s wall, 2.8 s a run a thread (theory 80 at 1.5 s: wins right, cost wrong; the full p4 is 5.3).
- Theory for its sim:cause: turns about 1.2% (the fights are the strongest's), runs won within a few of the wider
  player's, trusted.
- Theories for HS's readings again with the cheap run search (zdelve4 = HS's "player that digs" build; scratch bins
  yard-ht-scratch/a/bins with YARD_HT_PLAYER):
  - boss (24 confirm runs, 3 shuffles): every boss and elite about 0% idle, as HS read (264 fights, 0%); the stronger
    player meets the bosses more often, so more fights.
  - growth (100 runs an arm): fails, more clearly than HS's digging player (none 12.5% runs won against 0.5%): taking
    none about 44% runs won, every first offer about 10%, at random about 20%.
  - census (Light the Room, Struck Lode, Pick; 100 runs an arm; strongest only): the starter wins about 44%; a place
    costs 10 to 15 points of runs won; Light the Room fails (HS: passes the fights line, runs won -2.0); Struck Lode
    stands (feeds; it may now pay outright); Pick passes as feeding (HS: fails, -3.0 points).
- READ sim:cause of the cheap run search (fights beam 60 with both mends, rollouts beam 4/2 samples/horizon 0; 953 s):
  runs won 0.440 -> 0.455 wider, +0.015 [-0.007, +0.037]; turns 137 of 11193 (1.2%): TRUSTED (theory right). But its
  worst turns are still "laying no card" (or one wall) against a row with Drive Home: rows that live because they fell
  the foe before it hits. Every short row loses by the same blow, so the shortfall ties, and the kill probe sent every
  losing row to the bottom. Mend: the kill probe ranks a losing row by the foes' health too.
- READ sim:ends beast, Hard, dev 200 to 229, the search rung (t2 --policy prior): 215 fights, ordinary ones end by
  turn 3 (quartiles 2 and 4), fence 10; 8 long: 6 slow (Cell Nine lost in 25 on 1001557, the Barricade 24, A Thousand
  Eyes 22, the Counting Man 13 to 15), 2 the player's (the Night Shift's Lockers lost in 28 where the wider won in 3; the
  Counting Man 11 against 8); verdict slow; 120 s. That rung dies at the Lockers on 1001515 and never meets Cell Nine.
- READ sim:ends beast on 1001515 alone, the expert (t2), the looker's player: Cell Nine CANNOT END: both players still
  going at turn 100, no health lost in the last ten (3 in all), and the board at turn 84 is the board at turn 82 (the
  burst lets them out with their Fright kept, they run straight back in at the next press against 0 bars). 2339 s (the
  wider replay). Theory: cannot end, no-health and a state kept: right but for no-health (3 health moved early).
- READ HS's boss reading again with the census player (scratch bins/boss.ts, zdelve4, 24 confirm runs, 3 shuffles; 98 s
  on 1 worker): 372 fights (HS: 264); idle after set-up: Ice Cave 0%, Great Tor 0%, Thing in the Lake 0%, Mason 0%,
  Shield-bearer 6%, King 1% (HS: every one 0%, the King 4% in the lab). Drive Home felled the Ice Cave on the first turn
  4 of 72. Theory (about 0%, more fights): right.
- READ sim:ends four-dollars, Regular, dev 0 to 9, the expert (3204 s on 1 worker; the wider replays are most of it):
  217 fights, ordinary ones end by turn 4 (quartiles 3 and 5), fence 11; 8 long. Ashworth's Mirrors (Graves's case) on
  1000052 CANNOT END: both players still going at turn 100, no health lost; why: the Faceless Guest's health keeps
  coming back (3 to 26, 17 times). Its board: Graves is defeated, "Look in the mirror: 4 of lens or book, 3 of 4" and
  "Break it: 0 of 4" open, "Clear the room and 2 Faceless Guests come in again (rule 182)", the player at Grit 798.
  The Ashworth House slow on five seeds (20 to 69 turns for the expert, 18 to 56 wider); the Ragman's Loft slow at 13;
  Ashworth's Mirrors on 1000066 the player's (18 against 8). Theory: Graves cannot end with a count that comes back,
  Ashworth slow: right (the count is the Guest's health, not Graves's Block: Graves is already down).
- READ growth / census with the census player: running.
- READ HS's census again with the census player, three cards (scratch bins/census.ts, zdelve4, 100 runs an arm,
  strongest only; 800 runs, 0.406 thread-hours, 1462 s on 1 worker): the starter wins 47 of 100; a place costs +1.98
  [+1.24, +2.72] fights a run and +23.0 [+13.4, +32.6] points of runs won (HS digging: 9.5 points). Light the Room:
  DUD, -1.07 [-1.83, -0.31] fights, -8.0 points (HS digging: passed the fights line, +0.24). Struck Lode: pay -2.79,
  runs won -20.0, stands as feeding (act 1 raises +0.37) (HS: the same verdict, pay -0.24). Pick: PAYS +0.12 [-0.43,
  +0.67] (HS digging: failed, -1.88). The first-hand rule lowers the deck for the Lampstone (-1.98). Theory: 44% (47:
  right), a place 10 to 15 points (23: wrong, dearer), Light the Room fails (right), Lode stands feeding (right), Pick
  passes as feeding (half right: it pays, by a hair).
- READ HS's growth reading again with the census player (scratch bins/growth.ts, zdelve4, 100 runs an arm, 1000 runs,
  1.168 thread-hours, 4204 s on 1 worker): FAILS, "No drafter beats taking none by the act's end". Taking none: act 2's
  boss beaten 73%, runs won 47%; every first offer 28% / 3% (-1.88 [-2.39, -1.36] fights by act 2's end); at random 43%
  / 6%; the table took nothing (no census of this content). The next card costs +1.98 fights dead, +1.56 live; five
  +9.33 dead, +1.09 live. HS digging: fails too (none 40.5% / 12.5%, first 17.5% / 0.5%). Theory: fails, none 44%, first
  10%, random 20%: the verdict and none right; first and random lower than I said.
- Theory for the census player's sim:cause at the head (57f6c41cf: the kill probe ranks losing rows too): turns about
  1% (the worst "laying no card" turns gone), runs won 88 to 92, trusted.
- READ at the head (57f6c41cf), the census player (p4 hub, fights beam 60, rollouts beam 4/2/0), zdelve4, 200 Hard runs
  (1706 s): runs won 95/200 (the driver's 91: +2.0 [-3.4, +7.4], within), 15.5 raises; sim:cause turns 126 of 11236
  (1.1%), mean gain 37 HP (61 before 57f6c41cf), runs won 0.475 both ways, +0.000 [-0.020, +0.020]: TRUSTED; the
  "laying no card" turns are gone from the worst five. sim:growth: trusted (47.5% against 40%; 15.5 acts against 24).
  Theory (about 1%, 88 to 92, trusted): right; it won a little more.
- Scratch games removed from the worktree after the readings. To rebuild zdelve4: `git archive 0ef57c4f9
  yard/games/delve/{bible,content,mechanics,players,variants,readers,style}` into yard/games/zdelve4, a game.json with id
  zdelve4 and its pack module, and two lines: mechanics/course/index.ts `value: (es, s, runWorth) => courseValue(es,
  st(s), runWorth ?? 1)`, content/index.ts `runWorth: 3` after `starterTier: 1`.
- Trace gate (node packages/sim/bin/trace.ts --workers 2 --game four-dollars, 1620 s): 101 items, 1 differs: "run expert
  regular 1063003" recorded "won act 3 day 12 actions 1144", now "stalled act 3 day 12 actions 1099". The same item at
  the trunk's head (tools/trace-one.ts, read only) reads the same moved line: the record was made on the Act 3 wave's
  branch (34fc09d2e) before HS's stall cap (3fbbf26fd) met it. Not this unit's; the first game's trace does not move
  from any change here. Re-recording is the checker's.
- pnpm game --game four-dollars --workers 2: 37 of 38 steps; the fast tests' one fail is loops/client.test.ts
  (harness/scaffold/client/test, HS-C's cddf84a1d): red at the trunk's head. Two steps timed out under load and passed
  alone. The first run also read delve's probes-r9 break red (the kill probe): de3f08e0e puts the probes behind
  --probes, off by default; the rerun is green there.
- Merged origin/yard-trunk at bdbff2b25 (9e543a8a3: a module's own pay; the live runs' records). After it: typecheck
  clean but games/delve/client; this unit's tests and fight-pay-own.test.ts green; harness/test 462 of 462.
- Report written: yard/notes/harness-HT-a.md.
