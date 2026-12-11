# HT check: progress log (the checker's seat)

Started 2026-12-11. Branch yard-ht-a (builder A's), the checker merges B, C and the trunk here.
Scratch: yard-ht-scratch/check/.

## Log

- Read worker.md, HS, HS-check, BRIEF 5.29, the three builders' reports.
- Merged origin/yard-ht-b (85b358341) and origin/yard-ht-c (abeef7667), both with no conflict. The trunk had not moved
  past 9e543a8a3 (already in A). The first game's wave (origin/yard-her-acts, 20 commits) is not on the trunk yet.
- Typecheck at the merged head: red only in games/delve/client (the trunk's own table.tsx).
- C's left line: herd.test.ts:146 reads the caged foe numbered (b47c1bb4c).
- A's left change: the measures play by the run search (measuringRung, cdd3a45ca): P4 hub + probes on the reference
  (else search) rung, at the beam games/<id>/players/search.json states. A game with no hub plays seed for seed as its
  rung (test on the scaffold). T5's text names the beam file (cb9bb4dd1, 97463c0ff; the page is 500 words at most).
- A's left change: Words.opening titles the run's own first choice (0dcc15118); absent prints nothing.
- Either-stop words: already the game's (Words.dayOffAction, protocol names.ts). Nothing to do.
- FightOut cut (A's note to B): not built; LabOut carries it, consumers read a cut fight as not won.
- Suites at cdd3a45ca+ (before my state/stale fixes): harness/test 487/487, brief 91, story 53+1 skipped, intake 129,
  stage 69, lanes-run 25, screen 235. harness/stop/test is in no vitest config here (the root config's projects leave
  it out): to run by --root.
- Item 3, patterns (tools/item3.ts, read/item3-patterns.json): Stowe as the owner met him (one person's fight, turn 3 a
  blow worn on a standing wall) FAILS 1 of 1; pauses then nothing (50 fights) fails 300/300; sets up two then ramps
  with one first-turn kill in 50 passes 0/196; slow burn all blocked passes; felled first turn 10 of 50 passes. A raise
  on turn 3 the player's kill on turn 4 never lets land (every fight) FAILS 50/50: defensible (a third turn of set-up,
  past boss.setup 2), noted. People's verdict rests on one turn of one fight.
- Item 6 (tools/item6.ts, read/item6.json): noteExcuses catches the beast fixer's three own phrasings; five of my eight
  paraphrases pass unrefused ("Out of scope ... per LN42", "Per LN42 this round does one thing", "LN42 says this round
  only reads", "Not addressed this round (LN42)", "Waiting on LN42's routes work"). DEFECT 1. A worst-4 item that names
  an open ask is placed `waiting`: listed, never the fix ladder, the stage passes. DEFECT 2 (the "never only listed"
  promise). Both fixed after the dry run finishes (patch-state.py).
- DEFECT 3: player-cause.json and fight-ends.json are stale by content only. A rule mended in a module's code (or a
  changed measuring player) leaves the old reading read as the tree's: at A1 a mended loop is failed on the old
  reading for good (stranding), a broken one passes. Fix drafted (patch-stale.py): a `code` stamp (engine, players,
  measuring flags), written by the gate's makers and T5's chunks (cause-chunk.ts, ends-chunk.ts), compared on read.
  readLab also compares the strongest player's `what` (flags), which playerHash does not see.
- Fixed: 6f9f5c481 (defects 1, 2), 7c09b5835 (defect 3). Live open items read by the wider excuse rule: the same 21
  (beast) and 4 (delve) as C read, none new.
- Item 1, THEORY before running (bare starter, Hard, dev 0-199): the trunk's delve (T5 r10, no runWorth): driver 0/200
  (A read 0), the strongest player (P4 hub, beam 60, probes) 0 to 5, the measuring player at the default beam 0 to 5,
  the old census player (t2 prior, beam 10) 0. The T4 r4 copy with the T5 runWorth note (games/zdelve4, untracked,
  never committed): driver 91 (A, HS), strongest 88 to 95 (A read 95).
- Item 8 (tools/item8.ts, read/item8.json; the rule API on the first game as this tree holds it; the CLI check needs the
  LFS pictures, pointers in this worktree): the house's 10 forms read as 1 boss scene (the trunk's code: 10); 3 step
  lines, 0 unread (trunk: 3 unread); the late case union_hall_the_last_rally act 2 day 11 (trunk: none). Rule 9 with
  the bible's onePerson: butler/Graves and Ashworth/Reflection not faulted; emptied, both faulted; with only the first
  pair, only Ashworth faulted. Pre-existing (the trunk reads them too): 5 more pairs faulted on the first game
  (mugger/Fritz Haller, pickpocket/Stanley Kowalczyk, mack/Leon Hatch, pale_crawler/Pale Crawler,
  benny_lusk/Benny Lusk); the last two read an id beside its own display name as two names.
- Item 1 so far: driver on the trunk 0/200 (34 s), on the T4 r4 copy 91/200 (283 s on a loaded machine); the strongest
  player (P4 hub beam 60 probes) on the trunk 0/200 (310 s, 3.07 s a run a thread; every run dies by fight 7,
  delve_lead_5 kills all 200).
- Item 1 READ (bare, Hard, dev 0-199): T4 r4 copy: driver 91, strongest (P4 hub, beam 60, probes) 95, paired +2.0
  [-3.4, +7.4]: within (A's numbers exactly; theory right). Trunk (T5 r10): driver 0, strongest at 60 0, measuring at
  the default beam 0, old census player (t2 prior 10) 0 (theory right). On the trunk the driver's runs end at its
  fight_6/7, the strongest player's reach act 2 in 189 of 200 (the old player's in 54): the driver's named lists are
  T4 r4's, and on T5 r10 the harness's player outplays it. Cost: the measuring player 0.82 s a run a thread at beam 10
  on the trunk, 3.07 at beam 60; 2.20 at 60 on T4 r4; the old player 0.09.
- THEORY sim:cause: trunk, the measuring player at the default beam: 1.5 to 3% of turns beaten (line 2%), runs won 0
  both ways: borderline, "player" more likely than not. T4 r4 at beam 60: trusted near 1.1% (A).
- b-test (see git log): a census played by another measuring player is stale (red with the compare turned off).
- THEORIES before q2 (read/q2.summary):
  - item 7 (stub-map with its own words): every named word prints, no "gold", no "has no", no "rest"/"train" action;
    "relic" still printed by the reward lines ("Choose a relic:"), since Words.relic is read by the screen check only.
  - item 4 (Brace raised to Block 60, foes at 8x health): ordinary at tier 0, carries at tier 1.
  - item 2 (my plant on stub-map: foes brace, starter only blocks): fails as the game's, why "no-health"; control passes.
  - item 9: every plant fails its check; the only-wide control passes.
  - delve census by the measuring player (trunk, 100 runs, strongest only): starter wins 0; a place 0.5 to 1.5 fights;
    3 to 6 cards fail, Light the Room among them; Struck Lode stands (feeds); every number untrusted if sim:cause
    reads "player". Growth: fails (taking none beats every first offer by act 2). Boss: every boss and elite under
    15% idle. Tiers: Temper carries at tier 2 as B read (no run reaches act 2's boss: B's 24 runs; with this player
    189 of 200 reach act 2, so the tiers read may come from runs this time).
- sim:cause READ, trunk delve, the measuring player at the default beam (10), 200 runs: 80 of 15,437 turns beaten
  (0.5%, line 2%), mean gain 21 HP, runs won 0 both ways: TRUSTED (247 s). Theory (1.5 to 3%, "player") wrong: the
  probes and the run search leave fewer beaten turns on T5 r10 than A's plateau probe read before them (2.5%). Its
  worst turn (+1,164 HP, "Brace on 1" against a row of three) is the loss plateau the probes mend; it remains once.
  So the trunk's delve needs no players/search.json today.
- THEORIES before q3 (read/ends/summary.txt): beast, the measuring player, 200 dev Hard runs (what the gate reads at
  A1): passes, no fight that cannot end, a few slow (the Barricade, Cell Nine) as B read at 40; on dev 216 (run seed
  1001515) the measuring player dies before Cell Nine, and the expert meets it and it cannot end (A); the first game,
  the expert, Regular, dev 7 (1000052): Ashworth's Mirrors cannot end, the Guest's health comes back (A).
- Asks: drafted 40 answers (scratch answers.md). Found two answered by C without a command: delve T7-loop-projects and
  beast T7-scaffold-projects (C's 62f13649a). beast T5-relic-value NOT answered: the measuring player takes the hub kind
  alone, so the measures and the cheap run policy still never take a trophy; A's claim holds only for a P4 given
  --la-kinds relic,fence, which no measure plays. beast T5-unknown-passed is built twice (A in core map.ts `hidden`, C
  in protocol text.ts `hiddenAhead`), the same count: consistent, C's copy could read `m.hidden`.
- The stop tests run inside harness/intake/test's config (it includes stop/test): the 129 count them.
