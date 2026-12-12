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
- sim:cause READ, T4 r4 copy, the strongest player at beam 60: 120 of 11,718 turns beaten (1.0%), runs won 0.460 to
  0.465 wider, +0.005 [-0.012, +0.022]: TRUSTED (709 s). Theory right (A: 1.1%).
- Item 5 READ (tools/item5.ts on the X4 fixture, firstChoice at start): the run opens on it (reward, opening true;
  three takes and a skip); random skips, greedy, t2, c3, P4 every kind and the measuring player take Brace, draft none
  skips, draft first and draft random take Heavy; the text game lists it; the plain fixture opens on its fight with no
  opening. Right.
- Item 7 READ (tools/item7.ts, stub-map with its own words, 12 greedy runs, 2.07 M chars read): "chits" 1,936 times,
  the reached form ("hits for 6: 5 into Block, and you take 1"), the opening title 24 times, no "has no", no "taken"
  form. NOT on every line: the map's Ahead line still says "15 gold and a card", "spend gold on cards" (core run/map.ts
  saysOf, C's T4-money-words rest). Status ends, the day-off actions and the relic word were not reached by these runs
  (no status fell to 0, the rest stops act on entry, the pack has no relic). Theory half wrong: I expected "relic" in
  the reward lines; no relic was offered. The text game's "Choose a relic:" does not read Words.relic (only the screen
  check does): beast's trophies print as relics in the text game.
- Item 4 READ (tools/item4.ts; Brace made Block 2 as found, Block 60 and a draw raised; foes at 8x): tier 0 Brace +0.6,
  ordinary (the scaffold's Guard carries this hard fixture as found, 15x); tier 1 Brace +15.5, 2.95 times Guard: it
  carries, named at tier 1. Right (the first try, Brace Block 4 and a draw as found, was already the strongest at tier 0
  under the line; read/item4.log).
- Item 2 READ (tools/item2.ts, my plant on stub-map: every act-1 foe braces 7, every starter card blocks 4): FAILS as
  the game's, 2 faults (Scaffold Brawl, Scaffold First), seed and board each; why: no-health over 20 turns, the board
  kept from turn 82 every turn, the player played nothing. Control (the fixture as it is): passes, 21 fights, every one
  ended. Right.
- Item 9 READ (tools/item9.ts, the registry, stub): every plant fails its check (both-block, boss-waits, boss-walled,
  the four far-stronger, dud-card, dealt-first-dud, growth-never-pays); the two controls pass (only-wide-ends listed,
  player-is-cause an advisory). Right.
- sim:growth READ (--rows, against the owner's 5 Hard delve runs in big-fluffy's playtests/runlogs): the strongest
  player's T4 r4 rows TRUSTED (95/200 47.5% against his 2/5; 15.5 growth acts against 24.0, hub 15.5 against 16.4).
  The measuring player's trunk rows read "player" (0/200; 3.9 acts): his runs are of another build (2e351b611), and
  on T5 r10 nobody wins; sim:growth does not check the build of the runs it compares (a command, held by no check).
- Text digest sample at the head: 2 of 2. The trace: no file that plays the first game changed since A's reading at
  0905f7872 (only core/text, protocol text words and the bible), so A's trace reading stands (1 item moved, by HS's
  stall cap meeting Act 3, a pre-existing record).
- 4dda163c7: the player-cause listing names its mend (the beam file) at every stage it gates; T5's text alone did.
- Census READ (trunk delve T5 r10, the measuring player only, 100 runs an arm, 4,000 runs, 1.277 thread-hours, 2,312 s):
  starter 0 of 100; a place costs +1.92 [+1.41, +2.43] fights a run. Fail (dud): Raise the Fold -2.01 (dealt as any
  other card -3.42; dealt first is +1.41 better, so the first-hand rule is not its cause; 53 more runs lost in act 1),
  Hone -0.90 (dealt any other -0.94; -2.0 damage a turn to turn 6; 26 more lost in act 1), Lampstone -0.23
  [-0.56, +0.10], Topple -0.20 [-0.53, +0.13], Sledge -0.14 [-0.44, +0.16] (these three reach the line inside their
  interval). Pass in a grown deck: Burst the Vein, Set a Prop. Pays: Struck Lode +4.75 and +13.0 points of runs won
  [+6.4, +19.6] (the only card that wins runs), Light the Room +3.93, False Dawn, Swing Through, Muffle, Read the Grain,
  Cairn, Temper +2.99 (dealt first lowers the deck by 3.57: the first-hand rule hurts it), Chisel, Wall, Brace,
  Mattock +0.58, Pick +0.56, Dazzle, Drive Home +0.33. Theory: place 0.5-1.5 (wrong: 1.92), 3-6 fail (right: 5),
  Light the Room fails (WRONG: it pays second best; T5 retuned it, LN78), Lode stands by feeding (half: it pays outright).
- Growth READ (trunk delve, the measuring player, 100 runs an arm, 1,000 runs, 0.295 thread-hours, 558 s): PASSES,
  "table beat taking none": +2.05 [+1.56, +2.54] fights by act 2's end, act 2's boss beaten 36% against 0%, runs won 3%
  against 0%; every first offer -0.79 [-1.54, -0.04] fights (boss 10%), at random -0.27 (7%). The next card costs 1.92
  fights dead and 1.45 live; five cost 6.17 dead and 0.87 live. Theory (fails) WRONG: T5 r10's plain starter (LN109)
  makes growing pay where T4 r4's did not (HS's player that digs, A's census player).
- Boss READ (trunk delve, the measuring player, 24 confirm runs x 3, 258 fights, 35 s): every boss and elite passes:
  Ice Cave 1%, Great Tor 1%, Thing in the Lake 1%, Mason 0%; Shield-bearer 0% and the King 14% in the lab (no run
  reached act 3). Theory right (under 15%). B's t2 reading the same within a point.
- Tiers READ (trunk delve, 42 s): the measuring player's decks at act 2's boss (17 boards of 24 runs; B's t2 reached
  none and read tiers 2 to 4 off the top) hold tier 2: Temper carries the starter raised to tier 2, +25.5 [+20.3,
  +31.2] health a fight, 3.4 times Cairn (+7.5), bound 2.5: bold.far-stronger fails it at tier 2. Theory right.
- games/zdelve4 removed.
- Item 3, Stowe on the owner's build READ (B's tools/owner-steps.ts and owner-boss.ts, this tree's booking, his five
  delve runs re-stepped, every state hash matched; his boards each played 3 times by that build's t2): Aldous Stowe
  FAILS ("idles"): people's fights 1 of 1 turns after the set-up did nothing (his turn 3: a board move and his blow worn
  on a standing wall; the owner won on turn 4); t2 on his boards 2 of 10 (20%), under the line: its Great Blow (40)
  comes due on turn 4 in 4 of 6 fights, and in 2 fights t2 wins on turn 4 after his raise (pattern 5's case). Also
  idle on that build: Maren 77%, the Sea Serpent 51%, Two Cage-Tenders 89%, the Household 41% and most act-2/3 rooms
  ("set-up that never came due": t2's walls take every hit whole). Theory (fails, by his own fight) right.
- Trunk merged (a0be77a63, no conflict): typecheck 37 projects clean (delve's client mended by its T7 r11); ledger ok.
- Item 2, beast READ (sim:ends, the measuring player, 200 dev Hard runs: what the gate reads at A1; 933 s): 1,505
  fights, fence 10 (median 3); 0 cannot end, 36 slow (Cell Nine 5 times, 19 to 53 turns; the Barricade 19 to 100
  turns; the Counting Man), 1 the player's; verdict slow, the gate passes and lists them. One slow fight is odd: the
  Barricade on 1000703 is lost by both players in exactly 100 turns with "the board at turn 83 is the board at turn
  81": a loop that bleeds the player out at the cap's own turn. Theory (passes; a few slow) right.
- S21 READ (sim:ends, dev 216 = run seed 1001515, Hard): the measuring player plays 5 fights and dies before Cell Nine
  (4 s); the expert meets Cell Nine and it CANNOT END: both widths still going at turn 100, no health lost, the board at
  turn 84 the board at turn 82 (2,030 s). Theory right (A's reading reproduced). The gate (measuring player, dev 0-199)
  never meets it.
- Suites at a0be77a63+: all green (harness/test 491, brief 91, story 53+1, intake 130, stage 69, lanes-run 25, screen
  235, dryrun 38); stage and lanes-run first failed on the lanes' 5 GiB disk floor (4.1 GiB free while other sessions
  wrote), green on a rerun with 20 GiB free.
- Graves READ (sim:ends, the expert, Regular, dev 7 = run seed 1000052; 754 s): Ashworth's Mirrors CANNOT END, both
  widths at turn 100 with no health lost, the Faceless Guest's health back between 3 and 26, 17 times; Sluice Gate Nine
  slow (10 turns). Theory right (A reproduced).
- Packages' fast tests (--project game, one worker): 4,668 passed, 2 failed (the first game's wiki flag-clauses, the
  wave's to mend).
- Trace gate at 2c6273e80 (after the wave): 101 items, 0 differ, identical (1,313 s).
- Final head suites (2c6273e80): harness/test 492, brief 91, story 53+1, intake 130, stage 69, lanes-run 25, screen 235, dryrun 38; typecheck clean; ledger ok.
