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
