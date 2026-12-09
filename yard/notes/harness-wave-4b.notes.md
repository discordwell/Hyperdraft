# Wave 4b: the integrator's notes as I go

Started 2026-12-08 in yard-w5 at 12b81026 (HA committed as efde838c; Q4a uncommitted). owner-late-notes.md read at
start: its newest section says integrate Q4a only (HA is committed, HA2 lands by the trunk, a harness or art-check
conflict takes the trunk's side).

## Progress

- git status: every changed path is Q4a's (sim eval, policy, run-policy, prior.json, run-policy.json, the two trace
  digests and the text digest, discover pilot.ts, the new tests and fixtures, its notes). No path without a unit.
  policy.ts, run-policy.ts and the two policy tables are Q4b's paths in BUILD.md's table; the brief for Q4a in this wave
  named Rest and the stall, which live there, so they are Q4a's here.
- origin/yard-trunk at 8e0fca85, 91 commits past efde838c; in the gameplay packages it changed only
  packages/core/src/manifest.ts, so the trace digests do not meet it.
- The integrator's line: content-anchor/bin/baseline.ts shippedSpec() reads `{ ...LEAF_AT_THE_TAG, ...s.eval }`;
  anchor.test.ts's "pins every leaf weight" failed before it (34 paths against 36) and passes after (67 of 67).
- Q4a's fast tests pass (leaf-turns, rest, room-again, wrong-way, text-digest, run-policy, anchor).
- Plants in a scratch copy (scratchpad w4b/plant: yard/ by rsync, its node_modules a link to the worktree's):
  - P1, the player's hit bonus priced over one turn, not the turns left: leaf-turns.test.ts red, 3 tests. Caught.
  - P2, the leaf values a status only under its classic id (Q4a claims "by behaviour, never by id"): every fast test
    of sim, discover, content-probe, content-anchor and players stayed green (3 failures, bench, game-arg, players,
    are the copy's: lock waits past their timeouts and the playtests folder left out). A defect: no test held it.
    Fixed with two tests in leaf-turns.test.ts (a fifth hit bonus that fades; the classic hit bonus under another id,
    on the player and an enemy). Both red on P2, green without it.
- The lab reading (BUILD's two anchor lines) started 13:47 at 2 workers on fresh seeds: builds from dev[600..624),
  bosses at seed base 95M with 8 shuffles, the mode table at 96M with 16 (scratchpad w4b/lab.ts, a copy of Q4a's).
- Committed: Q4a as built with the anchor line 607e394f; the plant's tests and the report's wrong-way line 7bd15705.
- Merged origin/yard-trunk 8e0fca85 at 9f9c6d2b, no conflict; `pnpm install --offline --frozen-lockfile` up to date.
- `yard ledger check` exit 0, pending 115 (none on Q4a).
- `pnpm game --workers 4` four-dollars: ok, 728 s wall, fast tests 3,534 pass in 706 s, of which most waiting on the
  worker lock (8 of 8 held by other runs' labs; it held 1 slot of the 3 it asked). Bench 1.65 before, 2.23 after.
- `pnpm game --workers 4` anchor: ok, 1,227 s wall, fast tests 581 s (granted 1 slot; 8 of 8 held by other runs'
  labs). Bench 2.39 before, 1.96 after.
- The lab's boss line on fresh seeds (19 builds of 24 Act 1 runs dev[600..624), the 3 Act 1 bosses at 70 HP, 8
  shuffles at seed base 95M, 456 paired fights, 2,394 s on 1 slot): new leaf 55.29, the tag's 58.23, new - old -2.9
  [-3.6, -2.3]; both won every fight. The line fails, as the builder read it (-1.4 and -1.8).
- The trace gate on loose started 14:46 at 2 workers (at 9f9c6d2b).
- `pnpm game --workers 4` probe: ok, 1,298 s wall, fast tests 287 s once granted (waited ~17 min). Bench 2.11, 1.43.
- Soak harness steps at 9f9c6d2b: lanes-run 8 pass (65 s), machine 39 (49 s), dry run 28 (315 s). Stage: 28 tests
  pass and the file fails its afterAll: it compares `git worktree list --porcelain` of the live repository, whose
  HEAD lines move when another session commits in its own worktree (yard-shell moved during the run). Fixed in the
  test (compare paths and branches, not HEAD), 2bbf8388; rerun 28 pass, exit 0 (70 s).
- `pnpm game --workers 4` delve: ok, 652 s wall, fast tests 299 s once granted. Bench 1.56 before and after.
  All four games green (199 files, 3,534 pass, 22 skipped each); none inside 90 s: the fast tests wait for 3 free slots
  of the worker lock behind every older claim, and other runs' labs held 8 of 8 for the whole hour.
- room-again.soak.test.ts run directly: 4 pass (108 s, 1 worker).
- sim:coverage started 14:59 at 2 workers.
- The lab's mode table on fresh seeds (the median build of the 19 as the shell, 20 cards and 2 relics, 21 cards in
  the table, 48 fights an arm, seed base 96M, 1,670 s): the new leaf's wrong-way list is empty. Spit on Your Hands:
  spent 80%, played 6%, its spent text +8.5 [5.5, 11.5]. Marked Bill's marks +5.6 [2.8, 8.5] is the nearest to a
  listing (low end under the spent text's mean 3.5). The builder's shell (dev[400..424)) listed Index Cards; this one
  does not: the line depends on the shell.
- The trace gate on loose at 9f9c6d2b: 101 items, 0 differ, identical to Q4a's record (2,527 s on 2 workers asked,
  1 granted most of the time).
- The lab finished (1 h 44 min): the tag's leaf on the same shell lists Duck (play +4.2 [1.6, 6.8], spent 22% against
  21%) and Walk It Off (play +3.6 [1.1, 6.0], 29% against 26%); Spit's spent text +2.8 [0.5, 5.0], spent 52%, played
  36%.
- Found while writing "For the second game": model.ts nodeKey and outcomeKey (the search's state keys) read the classic
  four ids alone (wave 4a named it beside the leaf). Two states that differ only in a game's own status shared a key
  and the turn search pruned one as seen. Fixed: the keys read the table's ids in order (f9c5bfbf), with a test in
  leaf-turns.test.ts, red on the old model.ts in the scratch copy. Byte-identity on the classic games, by script
  (scratchpad w4b/keys/keys.ts, greedy runs, Hard): noir 858 encounter states and anchor 374, 0 status parts differ;
  probe 690 states, its keys gain Rush's ",0" (Rush is in every probe table, 0 but in probeFive). The keys are only
  compared for equality (turn-search seen sets, plan kinds, bots.ts planKey), so play is unchanged where the classes
  are.
- Q4a's cost in `pnpm game`: the fast tests alone (vitest `game*`, 3 workers, json reporter), alternating the trunk
  without Q4a (8e0fca85, a git archive copy with the worktree's node_modules) and this head, at load 18 to 29: base 81,
  73, 79, 83 s; head 96, 98 (before the sample change), 107, 107 s. Summed test time base 162 to 181 s, head 230 to 239.
  The largest growth: behaviour-digest.test.ts 20 to 52 s. Cause: the sample's first greedy run reaches Act 3 now (160
  actions to 668), and the expert plays encounter 7300001 through other positions (32 decisions either way; 51 ms a
  decision at base, 104 ms at head, cold). On the same 32 positions, warm, the expert costs the same (base 1,564 ms,
  head 1,573 to 1,596 ms; the tag's weights at head 1,424 to 1,496 ms; search steps 142,802 against 144,903): the leaf
  is not slower, the play visits costlier positions.
- The sample now takes the shortest run of each kind by the trace's record (87999e0d); behaviour-digest.test.ts 52 to
  43 s in the suite, 12 pass. Encounters stay the first of their kind (a test pins 7300001's 32 decisions).
- `pnpm game --workers 4` at 87999e0d: four-dollars ok 111.6 s, fast tests 111.5 s, bench 1.65 before (scale 1.60) and
  1.78 after (scale 1.39, half the busy cores my census); anchor ok 223 s with a lock wait, fast tests 131.6 s, bench
  1.53 and 1.95. Earlier at 9f9c6d2b with the lock free: four-dollars 120.8 s (bench 1.17, 1.76), delve 176 s (wait;
  fast tests 90.6 s; bench 1.73, 1.20).
- `pnpm game --workers 4` probe at 87999e0d: ok 139.8 s, fast tests 122.3 s after a wait; bench 1.79 (scale 1.55),
  after 2.24 (1.84).
- The census is slow: at 17:00 it had used 187 CPU-minutes in 2 h 4 min on 2 workers asked. One census task of T2
  (2 dev seeds, Regular, Tier 0 deep) timed alone: base 26.3 s, head 56.7 s (the head's expert won one of the two and
  so played longer). The T2 part costs about twice what it did before Q4a.
- `pnpm game --workers 4` delve at 87999e0d: ok 594.7 s (8 minutes waiting on the lock), fast tests 121.9 s; bench 2.22
  and 2.12.
- origin/yard-trunk moved to 36f8b6b8 after the merge (23 commits: X5's client shell, the forks and slice stage texts).
  No file in common with this branch's changes since 8e0fca85; not merged again (it touches loops, the lockfile and
  core's manifest, and would want every loop again on a full machine). The maintainer's merge is clean by file.
- Scratch copies (plant, base, profile) removed.
- The soak-size census (300 30 20, 2 workers): 0 stalemates, 0 problems, 20 T2 runs 14 won 0 capped, 2,132 s.
- The stall: a finder (scratchpad w4b/speed/stall.ts: T2 Regular, dev seeds one at a time, tier 0 off, cap 5,000)
  capped dev 1000059 (260.7 s); at base it won in 59.2 s. where.ts: Act 2 boss Sluice Gate Nine, 757 turns, 4,175
  actions, then victory; turn 30's state dumped as the fixture. turns.ts from it: the shipped leaf spends nothing for 6
  turns; the tag, tag + waveAgain, the flat values with statusTurns 0, and the shipped leaf with playerStatusWorth
  removed all close it in 2 turns; with enemyStatusWorth removed it still stalls. Recorded as it.fails (79f9bc4a);
  the fix (the horizon at the search's root) left to a unit: it moves the trace and the players' numbers.
- 21:46: the full census stopped (6 h 46 min, 674 CPU-minutes, its last task unfinished) and the stall finder stopped
  after 18 seeds (1000122 won in 313.6 s, under the cap), so neither holds the machine's slots after this session.
  Scratch copies removed.
