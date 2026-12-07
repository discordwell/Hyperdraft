# teeth: build of teeth-design.md, and its measure

Notes as I go (append; continue from here if it exists). Branch `yard-core2`, from 61e0b2e4 (teeth-design on d4c8900f).

## Progress

- 2026-12-07: read the design, the late notes, BRIEF 5.8-5.15, act1-tuned. Designer's probe tooling is in
  `packages/sim/out/td/` (gitignored): `arms.ts` (the `--content` overrides), `run.zsh`, `b1..b8.zsh`, `combine.mjs`,
  `an.mjs`, `ar.py`.
- Baseline: a clone of the tree at 61e0b2e4 (APFS `cp -c`) in the session scratchpad `teeth-base/`, with only the sim's
  damage census instrumented as in the worktree (`acts`, `mainGrit`: what the boss and the Scene did). Battery:
  `packages/sim/out/teeth/battery.zsh ROOT TAG STAGES` (F fights, L/X whole runs loose/extra loose confirm[0..300), R
  Regular). Base started 13:26.
- Built: Ragman opener + fighting cycle; loft Scene countdown 5 then interest 1 (xl 2); elite take; forecast shows a
  Scene's empty action by name; named one-of-a-kind reads by name; scry line + rule 90 sentence.
- Kept the two stepFilled swaps (the design's text says removed; its `phase` arm kept them, so every whole-run number was
  measured with them; without them Call in a Debt brings a Debtor back after the read and "he calls no more" lies).
- Lint 1 (a deck of one symbol closes every case) fails Sorkin's Vault after the change (mono decks 1-4 of 20, need 10).
  Probe (20 seeds, upgraded mono decks, Regular): built 2/4/2/4/1; interest off 19/16/19/16/11; old pattern with interest
  2/1/2/1/1; neither 17/14/19/14/11; a countdown of 8 in the Vault 10/10/10/10/8. The interest is the cause, and book was
  already at the edge (11). The lint's own comment says its boss runs are about symbols, not HP (it upgraded the deck
  because "a one-symbol deck loses the Ledger Cage on every seed, by HP, not by its symbols"); under BRIEF 5.10 a deck
  that never built falls behind at the boss. Decision: lint 1 plays the boss cases from 999 HP so it checks the symbols.
- 4c built as a bend, not design B's +100,000: T2 averages chance nodes and subtracts standard errors (turn-search.ts
  chanceValue), and takes differences of evaluations (line 400), so a win 100,000 above everything would swamp those
  means. `underTheWin` keeps an open state's value as it is up to 50 under a win with its HP, then bends it toward
  win - 1: open states keep their order and never pass the win. The repro (run D build, extra loose, the Cage, sample 3)
  closes on turn 7 (still open on turn 32 with the shipped evaluation, Grit 244); `sim/test/won-outranks-open.test.ts`
  fails on the shipped evaluation and passes with the bend.
- Wiki: the manual went to 12,061 words (rule 90's sentence, the Loft's three rows, rule 100's take). Folded a Scene that
  does the same in several cases into one row, shortened rule 90's sentence, and lowered the glossary's quote threshold
  25 -> 20 words (the lever earlier steps used): 11,897.
- The hand run (seed 16) re-recorded: still meets every check.
- 4b (Regular keeps Hard's enemies) not built yet: it moves two knobs out of core's `economy.hard` (core type and three
  test fixtures), and lint 1 runs on Regular, where the Peacoat at 53 (48 x 1.1) breaks it ("fails his case from 50").
  Measure Regular against Hard first.
- Commits: f8dc0d88 (the build), cb672c66 (a lead says the take: `LeadPay.rares`, "30 gold, a relic, a card and a rare
  card"; the trace re-recorded on both tunings: every item moved, as the content hash, every Scene's shown intent, the
  boss, the take and the bots' evaluation all move it), the client's asks, 7c2bef51 (the wiki's worked example of the
  loft's interest, teaching rules 48 and 49; the fight table's growth thirds marked no longer a target).
- The new battery plays a snapshot of the tree at f8dc0d88 (`teeth-new/`); cb672c66 onward change text and views only,
  which no sim reads. `teeth-evalonly/` is the base content with the new evaluation, to split the bots' change from the
  game's (expert, both tunings).
- Soak: rule 129's probe (`rule129-probe.soak.test.ts`) flagged Ledger Cage shuffles "out of order": it named a reward
  screen's card by day and card alone, while the engine names it by its place among the screen's choices (lookup.ts
  gainPlace). With the take an elite's reward screen has two card choices, so the same card taken at either got one probe
  name and two origins. The probe now names it by its place too; the engine was right (the base tree passes the old
  probe, the worktree passes the new one).
