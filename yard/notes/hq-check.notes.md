# HQ check seat notes (the independent checker)

Started 2026-12-10. Branch yard-hq at 351a3ef78 (merge base with trunk 28e5cf211).
Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hq-scratch/check/

## Progress
- [x] read brief 5.9-5.11, 5.23, 5.24, 5.28-5.29; builder report; referee T3 r4
- [x] read the code (strength.ts, far-stronger.check.ts, targets, jobs)
- [x] 1 plants
- [x] 2 owner case
- [x] 3 first game
- [x] 4 seed pools / tool randomness
- [x] 5 hidden work
- [x] 6 gate place
- [x] 7 suites
- [x] 8 live games
- [x] merge trunk, push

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
- 21:41 Two pools (s6, s10) on 16 fixture plants: one verdict turns, lastWordHalf2 (pass -> fail on Deflect, an ordinary block-8 card: a false fail). lastWordGame (reward Drive Home) passes both pools: missed. five s10 1.8x with bound 0.9 (passes by the bound). Builder's plants hold on both (hammer 2.5/2.3x; centre 1.2x; equal 1.0x).
- delve now s3: work DH 51%/26% +24.3 [22.5, 25.9] FAIL (builder +23.9/+24.7). Builder's reading reproduced.
- Committed 772aa9dd0 (fixes 1-6 with tests; comments cleaned of workshop words).
- Next: queue b (hidden, lane, beast) -> tool/gate.sh as-built (runs-asbuilt) -> copy fixes to scratch -> gate.sh fixed -> queue c (four-dollars) -> queue d (sweep).
- 21:44 Hidden work (s6): Fuse at burn 20/11/8 caught by the slot in all four tellings (2.3x to 5.4x). Work reading: named -> credits Fuse (+30.3 at 20; +15.3 at 11; +8.1 at 8); unnamed -> as-built hidden fault (60%); wrong card -> all on Strike, no fault; lost health -> "Bleeding", no fault (as built). FIX 7 committed 761c145f6: uncredited share (not only unnamed) fails as hidden; fuseLost now fails bold.strength-hidden. Real games' uncredited = unnamed (delve 0%, first game 0.7%), so no verdict moves.
- Beast lane (T4 in progress, uncommitted): pen module takes Fright with core loseHp (port.ts) -> would read as Bleeding: the as-built work reading would be blind on the third game with no fault. Beast content/index.ts is still the scaffold in the lane snapshot (module not wired yet).
- delve lane (T4 r4, round 6 built, snapshot 21:25): s3 FAIL Cairn by slot 1.7x Wall bound 1.3; s4 pass (Cairn 1.5x bound 1.0); work DH 41%/25% +16.2 and 40%/25% +15.1 (under 18). With beam 60 (s3): work DH 48%/27% +20.6 [18.8, 22.3] FAIL; slot Cairn 1.4x. Raise the Fold reads -0.4 (default) and -3.1, fights won -13 pts (beam 60): the check does not see the Fold the T3 r6 referee called far ahead (72.2% alone vs 13.5% bare starter, whole runs, strong player).
- Gate test (tool/gate.sh, out/gate-asbuilt.log, out/gate-fixed.log): as built, the T5 job wrote lane runs/hqfix/lab, run folder empty, gate remade (26 s); stale engine remade from cache in 0 thread-hours, still failing Fuse on the old engine's fights; cache.jsonl 3.0M kept by git; evidence absolute paths. Fixed: job writes run folder, gate reads it (0 s), stale engine replayed (0.019 th) and passes (burn 2), cache ignored, evidence runs/hqfix/lab/strength.json. Remake impossible -> bold.stale-strength fail (both). A band never blocks a merge: fail = another round, at the ceiling listed (state.ts policy).
- 21:53 Report draft at yard/notes/harness-HQ-check.md (placeholders FIRST-GAME, POOLS, SUITES, LIVE, NOTHELD, COMMANDS, COST-FIRST). Queue c (four-dollars s3 full, s4 --drafts 0) running; queue d next: reward-card work probes (lastWordAdded, slashAdded, freebieAdded at s6, s10), then the 20-seed sweep (seeds 14..90 step 4, --drafts 0) of lastWordGame, lastWordHalf2, five, base, bastionGame, freebieGame, b-hammer, b-centre.
- Band policy: bold.far-stronger is cls band: a fail sends another round, at the ceiling listed; never blocks a merge.
- Typecheck at 761c145f6: only games/delve/client errors (pre-existing, 8, "follow").
- 21:58 b4d82d649: lost-health hiding -> verdict untrusted (band: listed, no change, no round); names-no-card still fails. 7d381bc8e: work plant robust to a one-card starter. edb4058ab: drafts + targets note on overlapping confirm pool.
- 21:59 origin/yard-trunk moved 65 commits (HR: core changes; balance.ts reworded, walkStep unchanged). Merged clean: aadc6e994. Touched tests pass after merge (34 harness, 10 discover).
- delve lane committed 6d5fb4f52 (T4 r4, based on the current trunk, differs only in games/delve and runs). Scratch lanemerged/yard = merged head + that delve = what T5 r8 gates. Queue d now starts with delve-t5r8 seeds 1-4 and beam 60 seed 1, delve-now-merged s3, beast-merged s3, then probes, then the sweep.
- 22:01 Beast lane wired its modules (content/index.ts modified, uncommitted at 22:00). Scratch beastnow/yard = merged head + that games/beast. 3 fights of its starter: all 80 damage credited "Bleeding" (the pen's loseHp): the starter's work is blind on the third game, as predicted. Queued beast-lane s3, s4.
- Pushed 2123bf618 to origin/yard-hq (checkpoint).
- 22:08 First game s3 (full, 1155 s wall on 2 slots, pool 0.606 thread-hours): pass both. Slot: The Long Con +15.3 [10.9, 19.6], Loose Thread +13.7, Index Cards +12.2; 1.1x (bound 0.8); Airtight Case 18th +3.7; Bad Temper 4th +9.7. Work: Jab 48%/38% +10.2 [9.0, 11.3]. Unnamed 0.3%. No accepted card fails.
- 22:30 First game s4 (drafts off): pass; Loose Thread 1.0x; Jab +11.4 [10.1, 12.6].
- 22:40 delve as T5 r8 will gate it (merged head + lane 6d5fb4f52): s1 PASS (Cairn 12.2 vs Wall 7.8 = 1.56x, bound 1.2; DH 39%/24% +15.0 [13.8, 16.1]); s2 pass (1.5x; +16.2); s3 FAIL Cairn (1.7x, b1.3; +16.2); s4 pass (1.5x; +15.1). Beam 60 s1: FAIL DH work 48%/28% +20.7 [19.1, 22.1]; Cairn 1.3x. The Fold: 20th of 22 (-2.0) default, median (0.0) beam 60. HR's core leaves delve's fights as they were (t5r8 s3 = pre-merge lane s3; now-merged s3 = now s3, +24.3).
- 22:46-22:52 Beast lane (wired module, uncommitted 22:00) s3, s4: slot Lean on It 1.2x / 1.7x (bound 0.8 / 0.9); work: no starter card credited (100% Bleeding). As built pass (work unread); fixed check: untrusted (900e00156 words the evidence "no card of the starter is credited with any damage").
- Reward-card work probe (starter + 1 card): Last Word +24.2/+23.9 (52%/27%), Freebie +20.4/+20.3, ordinary Slash +4.8/+4.1. The starter's-work reading extended to reward cards would catch the reward Drive Home on the same 18-point line.
- 22:59 suites-a at merged head 900e00156: harness 411/52 files pass, brief 84, story 50 (+1 skipped), dryrun 33, intake 128, discover strength 10, typecheck: only games/delve/client (8, pre-existing on trunk; branch touches no games/core/client file), ledger ok.
- 23:37 Sweep done (20 seeds, 14..90 step 4, drafts off): control pass 20 (1.05-1.60); five pass 20 (to 3.63, bound holds); centre pass 20; half Last Words pass 15 / fail Deflect 5; Bastion fail 19 / pass 1; Freebie fail 18 / pass 2; hammer fail 20; Last Word reward pass 20 (missed every seed).
- 23:40 Trunk moved 32 more (delve T4 r4 checkpoint 0ef57c4f9 23:09; beast T4 r1 22:59; beast T5 r1 running on a trunk without this check). Merged a0380bf80. delve trunk s1 FAIL DH 55%/29% +25.9 [24.2, 27.3], s3 +21.9; slot Cairn = Wall (1.0-1.1x); Fold at the median. beast trunk s1 pass as built (work blind), untrusted with fixes; s3 same as lane.
- 23:57 suites at the final head (a0380bf80 + notes): harness 411, brief 84, story 50+1 skipped, dryrun 33, intake 128, strength unit 10, ledger ok, typecheck only games/delve/client (12 now, the trunk's; branch touches no game). Soak (lab-soak) s1 and s2 (now independent) 3 pass each.
- 00:25 Reports final: yard/notes/harness-HQ-check.md, yard/notes/harness-HQ.md. Pushed to origin/yard-hq after the last fetch (trunk tip 7bb932b18 merged).
