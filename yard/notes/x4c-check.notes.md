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
