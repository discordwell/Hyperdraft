# HQ check seat notes (the independent checker)

Started 2026-12-10. Branch yard-hq at 351a3ef78 (merge base with trunk 28e5cf211).
Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hq-scratch/check/

## Progress
- [ ] read brief 5.9-5.11, 5.23, 5.24, 5.28-5.29; builder report; referee T3 r4
- [ ] read the code (strength.ts, far-stronger.check.ts, targets, jobs)
- [ ] 1 plants
- [ ] 2 owner case
- [ ] 3 first game
- [ ] 4 seed pools / tool randomness
- [ ] 5 hidden work
- [ ] 6 gate place
- [ ] 7 suites
- [ ] 8 live games
- [ ] merge trunk, push

## Log
- 21:10 Read brief 5.9-5.11, 5.23, 5.24, 5.28, 5.29; builder report; referee T3 r4 (DH 65.5% / 60.7% of strong player's damage).
- Read code: strength.ts (judgeWork, judgeContext, starterWork), far-stronger.check.ts, strength-result/make, plants, T5 job, targets.
- Scratch: check/yard (copy of yard-hq/yard, node_modules linked), check/b357/yard (git archive b357c55c0 + HQ's strength files, balance.ts, targets.ts), check/lane/yard (scratch yard + delve lane working tree at 21:25).
- Owner's build: runlogs name commits 2e351b61 and 3842eef2, content bcb6d3d98d2a7de2. b357c55c0 loads to the same content hash; games/delve/content and mechanics identical to 3842eef2 (only core text/observe/manifest differ). plan.ts line 49: "Drive Home hits for its size once, and once more for each fire before it this Work". Right commit.
- FOUND (defect candidate 1): seed pools overlap on games with few cases. fightSeed = seedBase + 1000k + i, seedBase = 7.1M + 10000*seed; with 3 cases (33 shuffles) seed 2 repeats 69 of seed 1's 99 fights exactly (measured, base plant). Soak (48 fights, 16 shuffles) shares 6 of 16. The fixture's "confirm" readings are mostly dev fights. Real games with >= 10 cases unaffected. My fixture seeds chosen 4 apart (6, 10; sweep 14..90).
- FOUND (defect candidate 2): DiskCache salt is content hash only; check remakes a stale-engine result through that cache, so a module change with the same content reuses old fights (to verify).
- FOUND (gap): the registered plants plant only the slot; no plant exercises the work reading (the one that catches Drive Home).
- FOUND (gap): work effort counts a name once a step (Set); in a game whose row fires in one step, copies' damage sums but effort does not.
- Hidden work (task 5) smoke: fuseNamed credits Fuse; fuseUnnamed -> unnamed (fault path); fuseWrong -> all on Strike (no fault, invisible); fuseLost (loseHp after naming the card) -> "Bleeding" (no fault, invisible).
- Queues: tool/jobs-a.txt (plants s6,s10; builder fixture s6,s10; delve b357 s3,s4; delve now s3,s4), tool/jobs-b.txt (hidden, lane, beast, four-dollars s3,s4). Results out/m/<name>-s<seed>.json; tool/sum.ts judges them.
- 21:30 Seed-6 plant verdicts (out/m/*-s6): right on 10 of 11; WRONG: lastWordGame (a reward card hitting 10 per card played before it, ~20 for 1 placed last) passes at seed 6 (1.3x Deflect, bound 1.0) where seed 3 failed it (1.7x, bound 1.3). The slot reading turns on a reward Drive Home. lastWordTwo fails by work only (+22.1); slot blind (1.1x). bastionStart fails by slot (3.7x); work blind.
- FIX 1 applied in yard-hq (uncommitted): strengthSeedBase(seed, shuffles) in strength.ts; bin and soak use it; test packages/discover/test/strength-seeds.test.ts (passes; old formula shares 69/99 and soak 18/48).
- FOUND D3 (by reading code): advance launches a job in the lane's tree (advance.ts launchOf: cwd lane/yard), and the T5 strength chunk has no --out, so it writes lane/yard/runs/<g>/lab/strength.json; the gate runs `yard check --runs <trunk runs>` and reads trunk runs/<g>/lab -> missing -> remakes. To verify in the gate test.
- FOUND D4: the remake (and a fixed job) write strength.json + strength-cache/cache.jsonl (6-10 MB a game, appended each remake) into the run folder; yard/.gitignore ignores runs/*/jobs/ and *.log only; commitRunFolder does `git add -A -- runs/<g>` -> the cache enters the public repo. routes-cache has the same exposure (not HQ's).
- T3 r6 referee finding 3 (worst 7): "The Fold is far ahead of every other ability (LN70)... No check would catch it (ask LN70-holder)". Round 6 is being built in the lane by T4 r4 now; T5 r8 meets the gate next.
- 21:36 FIX 3 (D3) applied: T5.job.ts strengthChunk(game, runs) passes --out <runs>/<game>/lab/strength.json; T5.md points at run/lab/strength.md. FIX 4 (D4): yard/.gitignore runs/*/lab/*-cache/. Test harness/test/strength-run.test.ts (passes).
- FIX 2 (D2) applied: strengthSalt(content, engine) keys the bin's cache. Test packages/discover/test/strength-cache.test.ts (passes; with content-only key it fails: 6 of 6 fights read back). Still to show end to end in the gate test.
- s10 plants: lastWordGame passes again (1.4x, bound 1.2): reward Drive Home missed at s6 and s10, caught only at s3. lastWordHalf2 s10 FAILS Deflect (an ordinary block-8 common) at 1.8x Wall, bound 1.3: a false fail of an ordinary card.
- 21:38 Owner's case, seed 3 (b357 tree): FAIL by work, Drive Home 58%/28% +29.9 [28.2, 31.4]; slot 1.4x Cairn bound 1.1 (passes slot). Message rendered by tool/msg.ts (does-the-work, next Pick 11% for 19%).
- FIX 5: the check's evidence and fault paths named the result by absolute path (verdicts/T5.json is in the committed run record; the routes check has the same pattern, not HQ's). Now strengthShown(ctx) = runs/<game>/lab/strength.json. Test in bold-far-stronger.test.ts (fails on as-built code: shown).
- FIX 6: plant bold.far-stronger-work (the owner's case: slot sound, work 58%/28%), registered; test added.
- Doc fixes: DESIGN "Nothing a module does is hidden" (false: fuseWrong, fuseLost) and "two cards fail together" (group is 1); check header said either deck decides.
