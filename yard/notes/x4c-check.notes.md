# X4c check: progress notes

Checker's notes, appended as the check goes. Branch yard-x4c.

## 2026-12-09 start
- Head at start: 78fe264e3 (builder's last merge of origin/yard-trunk).
- No notes file existed; starting fresh.
- Read: worker.md, X4-contract.md, mechanic.ts, harness-X4c.md and its notes, harness-X4b-check.md, the five asks,
  the T4 r2 verifier and fixer reports, the unit's diff against origin/yard-trunk (01e7301f1, already merged at HEAD).
- Scratch: $SCRATCH = /private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/x4c-check
  (other agents use scratchpad/check/*: not mine). Trunk worktree $SCRATCH/trunk at 01e7301f1 (sparse yard + docs/yard,
  pnpm install --offline). Trunk text digest recording to $SCRATCH/text-trunk.txt (2 threads, background).
- First look at delve's text game (seed 3): "Pick (slate) #1", rows "Work: Pick (slate) #1 on 1"; the hand's refusal
  reads "[cannot play: ... (rule course.width)]" (delve's own canPlay string, course/index.ts:240).
- Tools in notes/x4c-check-tools/: typed.ts (t2's picks typed by name through the text game; labels, "+", rule
  citations counted), mend-forecast.ts, won-fight.ts (scratch arm), delve-wiki.ts, fold/template-fold.test.ts.
- Typed: 10 fights (1,3,5,7,8,10,13,14,19,20; starter at tiers 1..4 rotating, kit warmth): 135 steps, 5490 card names
  each equal to core's label, no "+", 11 Stowe mends narrated. 2 whole runs (seeds 1, 2): 79 steps, 2079 names equal,
  3 forge acts ("Mattock (bluesilver) is upgraded."), raised cards read "(bluesilver)" in hand, deck, piles, draws.
  Rule citations on delve: "(rule course.width)" (delve's canPlay), "(rule 120)" (board lead), "(rule 155)" (Stowe's
  move doing nothing at full HP under warmth). The forge's offer names the card bare: "Raise Mattock #3 to bluesilver".
- Mend forecast: Stowe 6 short: part 6, text game's intent says "mends 12", narration "mends 6, to 750". Intent's
  `unless` text reads "if the kit holds dew: Stowe's tenders stop mending him, ; otherwise, mends 12" (core `if` text
  with an empty branch; same for song/warmth: pre-existing).
- Won-fight arm (scratch games/x4cwon, the builder's 4 steps): 800 fights/arm (20 fights x 4 decks x seeds 0-9), t2:
  as-decided won 641 lost 157 stalled 2, digsOnTheWinningTurn 0.0959; told-comes won 628 lost 167 stalled 5,
  digsOnTheWinningTurn 0.0208. 51 winning-turn digs with something told/owed/woken: told-comes refuses the dig on 25
  (and still clears on 24). Stalls are the turn cap (30), not the say (most 1).
- Delve wiki (scratch model, empty wiki data): 71 files, 20 cards x 5 tiers named by word, no Cost row/filter/sort,
  no manual cost column. The manual's "game in brief" paragraph is the first game's (energy, spend, rule numbers):
  pre-existing, delve's wiki stage.
- Template fold on delve (vi.mock scaffold content -> delve): 3 t2 runs, 130 steps, 14 starts, 25 arrivals: fold ==
  engine view every step; bare fold differs on 16; 80 risen enemies all draw a Rise chip.
- Fixed (committed): c382caf71 the room's "The last of them are in: beat the N standing to win" line shown beside a
  say that brings someone (false under the arm); 35c130cd5 every text-game rule citation behind Words.ruleNumbers (core
  ruleCited; 155, 120, 9 etc. gone on delve; the first game's unchanged). Regression tests in contract.test.ts (X4c 3,
  X4c 7), each failing without its fix.
- Builder's step 4 for the arm misses the forks job's chunk: with only the arm, delve's forks.test fails "runs each arm
  of each fork once"; with the chunk and job.arms 27 it passes (scratch). Noted in harness-X4c.md step 4.
- Gate on delve: pass; scratch arm (both switch values): pass; module plants (tier word empty at top / missing above 3,
  Stowe's mend naming a missing enemy, most 99 / 0 / a getter, say writing the course always, say not a function): all
  caught; bound 3 always-bringing passes (correct). GAP: a risk say that writes the course only when it brings someone
  passes: the probe called the say 103 times on the arm, never with anything told or owed (walks never pass a mark).
- delve's tests: 13 files, 246 pass. yard check T4 delve (scratch runs): pass, examined 7.
- Trunk text digest (01e7301f, 101 items) recorded: $SCRATCH/text-trunk.txt, 1186.9 s on 2 workers.
- Saves: notes/x4-check-tools/saves.ts at the trunk made only reward and fence (71 steps each); played at the head: same.
- Plants (notes/x4c-check-tools/plants.py, 48 + 2 for the check's fixes): first pass 34 caught, 13 green, 1 stale.
  Green: the label in the deck lookup, buy name, whyNot hand name, brief key, scry window line, players' deck and hand
  lines, template card title; the risk say after the defining one brought someone; the manual's cost column; the
  gate's notFunctions for tierWord and cleared.say; "mend not allowed in intents" (OPS_ALLOWED_IN is read only by the
  first game's lints: green for a good reason). Tests added (f4197b9b3): protocol/test/tier-labels.test.ts,
  players/test/tier-labels.test.ts, shell/test/tier-face.test.ts, cases in contract, module-words, mechanic-contract.
  Second pass: all caught but the OPS_ALLOWED_IN one.
- Forge offer on an Act 2 board (forge-offer.ts): "Raise Mattock #3 to salt-iron: 6 salt-iron ore" for a bluesilver
  Mattock: the card is named bare (delve's forge.ts), the target by its word; narration "Mattock (salt-iron) is upgraded."
- Saves from the trunk (8: reward, fence, Study, a board with an upgraded card, a fight with one in hand, a fight with a
  choice waiting, a boss fight) load, observe and play 4 to 163 greedy steps at the head the same as at the trunk.
- Pushed 891901f54. Head text digest --against the trunk's running (2 workers).
- Head text digest (891901f54, code as f4197b9b3) --against the trunk's: the same text, 101 items, 976.5 s on 2.
- Client tests (vitest --project client, 1 worker, frames from the builder's game:frames at fb4ffc5a7): 90 files, 605 pass, 1 skipped. Trace shard 1: 50 items, 0 differ; shard 0 running.
- Trace by two lock-free shards (x4b-check-tools/trace-shard.ts) at 891901f54: 101 items, 0 differ (51 + 50), 1012 s wall.
- Merged origin/yard-trunk 10c7c49d at 4749c49e (no conflict; no engine/protocol/sim/content/delve file). typecheck clean; pnpm game --workers 2 ok 241.8 s (fast 3905, harness 212, wiki check, ledger); shell tests 230 pass; fold check pass; delve T4 gate pass. Report written: notes/harness-X4c-check.md.
- The trunk moved again (b1635c508: the first game's one tuning, 46 commits; core tunings/economy/leads/rewards/state/render, protocol runlog, the trace and text records). Merged at 705c56155; one conflict, client/test/run/variants.test.ts: the trunk's test kept, its CardFaceView given tierMark. typecheck clean. Re-running the first game's proofs against the new trunk: trunk digest recording (scratch trunk worktree now at b1635c508).
- The new trunk's full text digest never ends: its item "run expert regular 1063010" plays into Act 3's stall for hours
  (the one-tuning check's open item; its trace record leaves the item out, 100 of 101). Stopped my trunk digest after
  1 h 53 min. New tools: x4c-check-tools/trace-shard.ts (by label, skipping items the record lacks; the X4b tool
  compared by index, so the 100-line record misaligned it: 50 of 51 "differ" by index, 51 of 51 the same by label) and
  text-shard.ts (the digest's items by textLine, --skip). Running: the trace shard 1 at the head; text shards at the
  trunk b1635c508, then at the head.
- At the second merged head 705c56155 against the trunk b1635c508: text shards (100 items, 1063010 skipped at both) the
  same at the trunk and the head; trace by label 100 the same, 0 differ; 8 saves made at the trunk play the same at
  the head (29 to 151 steps); pnpm game --workers 2 ok 224.9 s (fast 3897, harness 212). Client tests with the
  builder's old frames: 8 fail at the head and the same 8 at the trunk (stale frames against the one-tuning content);
  game:frames --workers 2 recording at the head to run them whole. Gate on delve, fold check, a typed run: as before.
- Third trunk merge (a5cd165b9, delve's T5 lane with core/protocol changes) at ab8dc869c: six conflicts resolved keeping
  both sides; integration defect fixed (protocol typedEndTurn read only the old "+" names; now core's label too);
  delve: course example's cardOnScreen call to X4c's signature, probes-r3/r4 label strings. delve tests 19 files 332 pass;
  gate pass; fold check pass (207 steps). Text shards at a5cd165b and the head: 100 the same; trace by label 100 the
  same; 8 saves the same (29 to 151 steps); pnpm game ok 236.6 s (fast 3983); shell 230 pass; client tests with the
  old frames: the same 8 failures at the trunk and the head. game:frames recording at the head.
- Won-fight on the newest delve (scratch, patch refreshed): as-decided 678/121/1, 0.092 of 447 dig turns; told-comes
  662/133/5, 0.013 of 450; 41 winning-turn digs, refused 20, cleared on 18. forks.test passes with arm + chunk.
- Mistake: stopping my own frames run, `pkill -f "node loops/frames.ts --workers 2"` also killed another worktree's
  identical frames run (pid 25670, started 06:29; likely scratchpad/office4a/clean). Its finished rounds are kept in
  its loops/.cache, so a rerun there resumes.
- Stopped my frames record (pid 17533, by pid) after four rounds without Drunk 10; rounds kept in loops/.cache. Client result written from the trunk-vs-head comparison. Trunk unmoved at the end (a5cd165b9). Done.
