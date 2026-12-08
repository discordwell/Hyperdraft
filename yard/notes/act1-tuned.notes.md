# act1-tuned: the final independent check of the retuned Act 1 (progress notes)

Started 2026-12-07. Base: yard-core2 at 96032629 (main line already merged; rulings copies identical).
Report: notes/act1-tuned.md. Commit with break-*.md.

## Log
- 07:55 battery started (packages/sim/out/at/battery.zsh; lines as tc/forced.sh and xl/lines.sh; risky = --run
  elite=1000, safe = --run elite=-1000): A loose Hard confirm[0..500) 12 lines, B loose Regular 5, C extra loose Hard
  confirm[0..300) 12, D extra loose Regular 5, E dev[0..300) headlines. Reader: out/at/table.ts (the sim's own
  fightTable over a census file's fightRun rows).
- Run P1 (my play, text game, loose, Hard, seed 2000003 = confirm[0], unchosen): WON, 68/70 after the boss heal.
  Day by day (HP after the day's heal): d1 Fulton (cold open) 4 t, -3 -> 70, took Coffee Royale | d2 Fire Bell / Smoke
  over Tar St 4 t, -3 -> 70, Inside Man | d3 Study Rough Up+, Case File+ | d4 Chalk 3 t, -7 -> 66, Deduce | d5 Study
  Deduce+, Duck+ | d6 Big Sal (elite) 7 t, -40 (66 -> 26) -> 29, Field Glasses (of Reading Glasses), Haymaker | d7 Rest
  -> 50 | d8 wine cellar 2 t, -7 -> 46, Index Cards | d9 Sorkin Writes 3 t, -8 -> 41 (killed the runner), Filing System
  | d10 Rest -> 62 | d11 Jungle 3 t, -4 -> 61 (optional step: second card) Bourbon, Filing System | d12 Sorkin's Vault
  (boss) 11 t, -11 (61 -> 50) -> 68; Retainer; Bad Temper. Elites 1 of 3 offered. Biggest turn: boss t11, 38 landed (46
  available): Coffee Royale (Field Glasses 2), Bourbon, Rough Up+ 11 + 2 Exposed, Jab 9, Snoop (Field Glasses 2),
  Haymaker 22. Two Filing Systems turtled the boss (0 HP lost on 7 of 9 Ragman turns: spend any two cards = 8 Block).
  The expert preset on the same seed: won; Fence d3, Study d5/7/9; Big Sal d10 12 t -29, Twelve Dollars d11 11 t -8,
  the Ledger Cage 17 t -2 (turtled).
- Run P2 (my play, text game, extra loose, Hard, seed 2000010 = confirm[1], built for damage): WON, 65/70 after the heal.
  d1 Fulton 4 t -8, Get Under His Skin | d2 Wedding Band / Sorkin Writes 5 t -15 (no books in the starter: two Floors),
  Rotgut | d3 Fence: Jimmy (25, the half-price card), Throw the Book at Him (75) | d4 Chalk 2 t -6 (Rough Up then Jimmy
  for 4 x 6 into the Exposed gate bull: Defeat way filled), Jimmy | d5 Study Rough Up+, Jimmy+ | d6 Gray Homburg 4 t -6,
  Theory | d7 Rest | d8 Big Sal (80 HP) 5 t -7: turn 3 Jimmy+ 4 x 7 then Throw the Book (2 exhausted) 3 x 9 into Exposed 3:
  48 landed, Sal dead on turn 3; Calling Card (of Rap Sheet), Bar Brawl | d9 Twelve Dollars (Peacoat 77) 5 t -10: turn 2
  Jimmy+ 6 x 5, Jimmy 5 x 4, Bar Brawl 3 x 4: 62 landed; Rubber Stamp (of Reading Glasses), Spit on Your Hands | d10
  Study Jimmy+, Theory+ | d11 Jungle 4 t -5, Flurry, The Long Con | d12 Sorkin's Vault (Ragman 242) 7 t -36 (55 -> 19):
  boss t5 Jimmy+ 5 x 9 + Theory+ 3 x 9 = 72; t6 Jimmy+ 6 x 9, Flurry 4 x 6, Jab 10 = 88 landed (biggest turn), Long Con
  Bleeding 4 -> 16 by t7 (ticks 4, 7, 10, 13 = 34 of the 242); t7 Throw the Book 2 x 12 kills. Violin Case; Everybody
  Freeze. Elites 2 of 3 offered.
- Item 4 probe (out/at/probe-text.ts, the real rules through `step`, test content from protocol/test/truth/helpers.ts):
  all hold. Exposed 2 you apply reads 2, 2, 1, 0 over the next enemy turns (kept at the first drop, rule 76); Jab's face
  "Deal 9" into Exposed takes 9; Shaken 1 on a 10 hit: intent "Hit Ten 6", Incoming 6, 6 lost; you Exposed + it Shaken:
  10 shown, 10 lost; Bleeding 5 ticks 5,4,3,2,1 with stacks 4..0; Grit 30: Jab "Deal 36", Flurry "Deal 33 damage 3 times"
  took 99, Haymaker "Deal 105" took 105, Iron Jaw "Gain 64 Block"; Bleeding 50 ticks 50 then 49; Grit 999 on both sides:
  integers, the turn ends, the run ends at 0 HP; Drunk read 3/5/10 over 400 draws each: miss 19.4/38.1/79.0% (rule 20/40/
  80), dead 0/18.6/81.2% (rule 0/20/80); at Drunk 10 Shot of Rye and Bourbon are refused ("you refuse another drink at
  Drunk 10 (rule 81)"). The debuff after the drop names the Drunk now (5 read, debuff "Drunk 4: 20% miss, 20% dead
  symbols"): as rule 172 says, the chances of the Drunk you hold, which the next turn reads.
- Mutation check (scratch copy, `vitest --project game`, baseline 2,974 of 2,974 pass): M1 rule 76's fresh mark ignored ->
  6 tests fail (cards-bruiser-grifter rule 76, relics-a Calling Card, verify V34b, verify-4a Calling Card, hand-text
  kept Exposed, harness-books R26/R40); M2 Shaken 6667 -> 7500 -> 13 fail (verify-4a enemies' wiki sentences, rule 53/65
  order, wiki build); M3 just-in enemies act -> 17 fail (verify/waves rule 54 x3, rule 138, lint 1 Big Sal x5 and Sorkin's
  Vault, wiki build); M4 The Long Con 3 -> 2 -> 6 fail (its card tests, bible table, pairings, rares). Each new rule and
  the card is held by behaviour tests.
- Loose Hard confirm[0..500) (measured, shipped table): expert 89.0% [86.3, 91.7]; fixer 93.2 (+4.2 [1.0, 7.4] paired),
  owner 90.6 (+1.6), grifter 90.2, safe route 90.2 (+1.2 [-0.2, 2.6]), scholar 87.4, bruiser 85.4, legwork 68.8 (-20.2);
  mid 28.0, newcomer 20.0, careless 4.8. The every-elite route (`--run elite=1000`) 22.0% (-67.0 [-71.2, -62.8]): it
  takes Big Sal on days 2-5 with 0 upgrades and 2.5 cards gained, loses 48 HP there and dies in 39% of those fights;
  the expert takes Big Sal late (day 9-10, forced, 6 upgrades) in 93% of runs for 13.8 HP over 7.5 turns, 5% deaths.
  Expert ordinary: clean 39%, median 2, mean 4.0, P90 10, 11+ 9%, 3 deaths in 2,827, turns median 3 / mean 3.3, one-turn
  1%; growth thirds 4.0 / 4.1 / 3.9 (target: the top half the bottom: out). Elites 7.9 turns (median 7), 14.1 HP; boss
  11.5 turns (median 11), 12.8 HP. Deaths: elite 29 (Big Sal 25), boss 23, ordinary 3. Spit played 0.58 / spent 1.15 a run.
  Queued: phase2 (spread, ceilings, bench, luck), phase3 (timed risky routes at --run elite=100 and 200).
- Fixed (c3a796d4, tests with each): rule 43's sentence (a card or relic an optional step gives comes when the case
  closes), Sorkin's pass-by-fighting warning on the room's line (IfClearedView.text), the text game's lead line for rules
  120 and 132 from the first day. From the breakers: break-multi (rule 43), break-bleed (Sorkin, forced follows).
  Left for the maintainer: break-multi/break-spike's empty-pile scry firing no "whenever you scry" (rule 90 is the scry
  branch's, BRIEF 5.12: an empty pile will shuffle there); break-unlucky's fled person named in a Bleeding log line
  (cosmetic); break-unlucky's fight-tool stall (fight-only with cracking; not seen in whole runs: the expert's 16 boss
  fights of 20+ turns on loose Hard confirm are slow kills with the debts read, not stalls).
- Played-run record (the owner's BRIEF 5.13 ask, "the game state: what's played, what happens on each turn, and what
  cards they choose"): out/at/turnlog.ts replays a session (start + ordered actions, every hash checked) and writes a
  turn a block: status line, foes with intents as they land, the hand (the options), what was done, what followed.
  notes/act1-tuned-play/P1, P2: .log.jsonl + .session.json (replayable) and .turns.txt.
- Stage E reuses tune-cards' and tune-extra-loose's dev[0..300) files for mid, the owner's deck and Regular (symlinks); dev expert Hard is rerun on both tunings to check the reuse reproduces seed for seed.
- 08:28 the battery's extra-loose stages first ran with `$T` unsplit (zsh), so `--tuning extra-loose` reached the sim as
  one word and every run stopped at once ("unknown flag"); fixed to `${=T}` and rerun from stage C. The loose stages
  were unaffected (an empty `$T` expands to nothing).
- Phase 2 (spread, ceilings, starter, bench, luck) and phase 3 (risky routes timed by `--run elite=100/200`) done by
  09:52; the starter re-run at 20 samples (120 fights a tuning).
- Gates at 0a47bccf: `pnpm game` ok; `game:soak` ok on both tunings; trace 101 items identical; `sim:coverage` 0
  problems, 0 stalemates; `game:frames` ok on both tunings. Merged the main line again (d23ab79a, docs only).
  owner-late-notes.md unchanged since the start (read again before finishing); rulings copies identical.
- Report: notes/act1-tuned.md.
