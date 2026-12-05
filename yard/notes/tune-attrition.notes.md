# tune-attrition: ordinary cases that can cost health (retuning step 2)

Task (2026-12-05, retuning step 2): say why the expert has its ordinary cases clean, case by case, from traced fights;
add to the fight-by-fight tool what it lacks (HP by thirds of growth for the day, the draw spread, closed in one and in
two turns, cracked against passed, per case); then give every ordinary Act 1 case (cold opens, pool, street) the spread
the rulings describe with levers a player can see and answer, the expert first and the mid, newcomer and careless
presets after; size ordinary cases by the day they are met (ruling 22) and make lint 25 pass; then the whole act at
every preset on 300 dev seeds paired with the starting commit. Labels: measured, inferred, guess.

## Progress

- (start, base fdab558c = 2c5754fe's code plus notes) Read worker.md, BRIEF 5.2 to 5.4, rulings 1 to 29 (the main
  line's copy is the same as this branch's), encounter-v2 sections 2 to 3, game2-players and tune-rules notes,
  act1-rulings, the README's commands. The baseline outputs of step 1 (`tr/f3-*.txt|json` in the session scratchpad,
  HEAD 2c5754fe) are this step's "before": fdab558c changed only the notes.
- Work dir for scratch: the session scratchpad's `ta/`.

## Instruments (committed 3696c173)

- `sim:fights` prints each ordinary case against the rulings' lines: fights, clean, median, mean, P90, 11+, deaths,
  turns median and mean, closed in one turn and in two or fewer, passed (of won), HP cracked and HP passed, and the
  growth thirds. Growth is scored as a point each for a card gained, a starting card removed (the Fence), an upgrade and
  a relic (FightBuild.added/removed, new); "for the day" ranks a fight by its growth less the median growth of every
  ordinary fight met on that act and day, so a case met on day 4 is ranked against day 4's decks. The pooled growth
  thirds use the same ranking. Tests: fight-log.test.ts (three new).
- `sim:cases` (src/case-bench.ts): harvests every ordinary case's board from a preset's runs (the state it was
  followed from and the follow; a cold open as its seed), then plays each board again on K shuffles (run seed changed
  before the follow) under any content overrides, every replay booked by the fight log; prints the lines above per
  case and the draw's spread per board (SD within, best to worst, between, a clean and a 5+ shuffle on one board).
  `--a/--b` pairs two arms by board and shuffle. Tests: case-bench.test.ts.
- The bench reproduces the whole-run baseline: expert, dev[0..300) boards (2,098), 60 a case, 4 shuffles: 74% clean,
  mean 1.1, P90 4, turns 3.1 (the runs: 75%, 1.1, 4, 3.0). A full pass of every case takes 2.5 min at 4 workers.
- Scratch: `ta/boards-expert.json` (the base boards), `ta/probe.ts` (a probe module's content overrides on chosen
  boards, paired against a saved base), `ta/diag.ts` (per case and turn: incoming, Block as the turn ends, HP lost),
  `ta/trace.ts` (one fight turn by turn).

## Why the expert has its ordinary cases clean (measured, base fdab558c, `ta/diag-base-expert.txt`, traces)

Per turn over 24 boards a case, the expert's own play: incoming shown as the turn starts / Block as it ends / HP lost.

- Every first wave shows 3 to 6 incoming on turns 1 and 2: one or two enemies hitting 2 to 5 (Rat 2, Pickpocket 4,
  Mugger 0 on turn 1 then 4, Goon 5 or 2, Ragpicker 5 then a Bruise, Yard Bull 8 every other turn behind 8 Block). One
  Block card (Duck 5, Gumshoe+ 6, Fire Escape, Index Cards, Sleeve Card) covers it; the expert ends turns 1 and 2 with
  2.5 to 5 Block and is hit on 4 to 40% of them for 1 to 2 HP.
- The case closes in the player's turn 3 (median 3 turns), so the enemies act twice. Turn 3's incoming is never met.
- The expert kills one 14-HP first-wave enemy on turn 1 or 2 (Rough Up+ and a Jab are 15) and holds the other, which
  hits for 4 behind one Block card (ruling 17: after a kill was left, 0.2 HP an enemy turn). Nothing it holds grows:
  the Mugger's Size Up is one Grit once, the Buzzard's Swig every other turn. The last wave is met in 12% of fights.
- The fire and the cold water (Tar Street, the Truck) burn 4 a turn, then 6 and 5, against the same one Block card.
- Traced: Ninth Street on day 6 (seed 1000010): t1 Mugger Size Up (0) and Pickpocket Jostle 4 against Gumshoe+'s 6
  Block, the Pickpocket killed by Gumshoe+ and Cheap Shot+; t2 Mugger Swing 4 against Duck; closed on t3. 0 HP.
  The wine cellar on day 4 (seed 1000003): 3 rats biting 2 each (6), then 4 rats (8); Gumshoe+ and two Ducks; 4 HP.
- Case by case (base case bench `ta/cb-base-expert.txt`: clean share and mean HP; then `ta/diag-base-expert.txt`'s
  incoming on turns 1 / 2 against the Block the expert ends them with, and why):
  - Coffee in the Jungle (95%, 0.1): a Buzzard opens with Swig (no damage) and the new man hits 4; one step of 3 closes
    in turn 3, and 38% of fights are passed by killing the two.
  - The Ragman's Cart (88%, 0.4): 8 on turn 1 against 6.8 Block, the bull leans on the wall (drawn, no target); half
    close in two turns.
  - The Jungle (88%, 0.6): the Buzzard's Swig and the kid's 4; *Not a bull* (2 lips) sends both off and the bull comes
    in behind Lantern Up (8 Block, no hit), so turn 2 is 5.4 against a turn the bull spends blocking; 30% in two turns.
  - Two Drunks (87%, 0.5): the big one Sizes Up on turn 1 (0), the little one jostles 4; 32% in two turns.
  - Ninth Street (83%, 0.6): Size Up (0) and Jostle 4 against Gumshoe+'s 6; the Pickpocket dies on turn 1 or 2 and
    the Mugger's 4 meets a Duck.
  - Ashworth (83%, 0.7): the Butler never attacks; the footman's 3.6 on turn 1, then 1.4; the cufflink's key is free.
  - The Anchor (84%, 0.7): Haller drinks with his friend (2.9 on turn 1), 7% closed in one turn.
  - Sorkin (82%, 0.8), the Gray Homburg (77%, 0.8): one hitter at 4 or 5 against 4.5 to 5 Block on turns 1 and 2.
  - Night Court (78%, 0.8): 4 on turn 1, 1.5 on turn 2 (one enemy, mostly blocking).
  - The Shell Game (78%, 0.8): the muscle's 4; the beat cop drawn and no target until the last wave.
  - The Paddy Wagon (80%, 1.1): 4, then 5.8 against 6.1 Block.
  - The coal cellar (65%, 1.2): 6 from rats on turn 1 (hit 42% of fights for 0.8), then 3.5 against 6.4 Block.
  - A Clean Pair of Hands (75%, 1.2): 5 against 7 Block, then 1.3.
  - The Truck (71%, 1.3): the water's 4, then 5; 40% closed in two turns.
  - The wine cellar (55%, 1.6): 3 rats biting 6, then 4 rats biting 8 against Gumshoe+ and two Ducks.
  - Somebody's Been in Her Room (71%, 1.6): one Ragpicker's Hook 5 against Duck's 5, then Rags (a Bruise, no damage).
  - The Dips (60%, 1.6): 8 from two dips on turn 1 (hit half the time), then 0: both Duck Away on turn 2.
  - Tar Street (70%, 1.8): the fire's 4 and 4 against one Block card; hit on 58% of turn 2s for 1.3.
  - The Water Tower (63%, 1.8): the gate bull opens with Lantern Up, so turn 1 is the Ragpicker's 5 and turn 2 a Bruise;
    36% close in two turns.
  - Fulton (54%, 1.8), the only case the starter deck plays: Size Up and Jostle 4, then the Mugger's 4 and the next
    Jostle (38% of turn 2s hit, 1.3); it closes on turn 4 because the starter's symbols are thin.
- Because nothing costs much, the deck's growth and the draw decide little: growth thirds 1.1 / 1.0 / 1.1, the draw's
  spread within a board SD 0.7 to 2.2, a clean shuffle and a 5+ one on the same board in 0 to 58% of boards.
- Probes on the bench (expert, 30 boards a case x 4 shuffles, paired with the base):
  - every regular at twice its HP and twice its hits (encounter v2's tough C): clean 34%, median 4, mean 5.0, P90 13,
    11+ 16%, turns 3.2; +3.9 [3.7, 4.1] a fight. By case from 1.2 (the Truck: no enemies) to 9.8 (the Water Tower).
    The growth thirds stay flat (4.8 / 5.3 / 4.9).
  - hits about 1.4 times (Rat 3, Jostle 6, Punch 7, Hook 6, Club 10, Razor 6, Bottle 6), HP up a sixth, the Mugger
    gaining a Grit each Swing (roster A): mean 1.7, clean 65%, P90 5: +0.6 [0.5, 0.7]. The expert answers bigger hits
    with the Block it holds; what costs it is enemies that stay up and keep hitting.
  - roster A with about 1.6 times the HP (roster B): mean 2.5, clean 54%, P90 7, 11+ 3%; Fulton (a cold open) 6.4.
  - Reading (inferred): the cost is enemy turns times the enemies standing, more than the size of one hit; the length
    is the case's symbols and moved by at most 0.1 turn in every probe.

## The design (built in the working tree; probes measured on the bench, expert boards, 40 a case x 3 shuffles)

- How the day sizes a case: rule 185, word gets around. Act 1's calendar sets *word_out* from day 5 and
  *ragman_paying* from day 9 (ActDef.calendar, set as the day starts, before leads go cold; rule 115's order). Every
  ordinary case with people reads both through `ifFlag` slots (the engine's existing rule 105/139 machinery): from day
  5 one more person in its first wave and one in its last wave (lint 25 holds by construction), from day 9 a harder
  person on turn 2, shown a turn ahead by the tell. Rule 105 shows each flag's sentence on the leads that read it, so
  it is on the lead ("Word is out that a precinct man is asking after the Pruitt girl, and harder men are turning
  up."), in the tell and in the intents. Who comes is each case's own (Haller's two friends down the cellar stairs, the
  corner boy, the second footman, the Ragman's picker, a razor man in the jungle, a harbor cop, ...). The fire and the
  cold water have no people and are not sized by the day (the expert's late decks pay the same there: 1.9/1.8/1.8 by
  stage at the old numbers).
- Lint 6's model reads the calendar apart from its search (its flags come by the day, which the model does not play;
  with them in the search the model ran out of memory). Rule 185, 104 and 115 written in the bible.
- The regulars (enemies.ts): Pickpocket 18 HP, Jostle 5; Mugger 32 HP, swings from turn 1 for 3 and gains 2 Grit each
  swing (3, 5, 7, 9: ruling 17's grower; Size Up is gone, it made every arriving Mugger harmless for a turn); Goon 18 (20 failed lint 1 at Big Sal for a deck of one symbol),
  Punch 7, Grab 3 and 2 Exposed; Ragpicker 18, Hook 6; Yard Bull 24, Club 11 (Lantern Up first still shows it a turn
  ahead); Mack 18, Razor 6; Buzzard 18, Bottle 6. The Sewer Rat is unchanged (5, Bite 2): the owner's wine cellar and its
  replay in part 1 section 7 are played with it.
- Steps lengthened where the expert closed in two turns (as committed): Coffee's one step 3 -> 4, the Anchor's letter
  4 -> 5, the Truck's belt 2 -> 3, the Jungle's way out 3 -> 5, Ninth's *Run them off* 4 -> 5, Tar Street's *Out the
  window* 2 -> 3, Night Court's June 3 -> 4; Fulton's corner 3 -> 2 (a cold open the growing Mugger made cost 4.5).
  Ninth's and Tar's +1 went on the last step, not the first (the first steps are what the wiki's worked examples and
  section 7 replay). The Water Tower's mark went to 5 in v8 and back to 4 in v10 (11+ 24% at 5-8 with it at 5).
- Fire 5 then 8 (was 4, 6); cold water 5 then 7 (was 4, 5).
- Probe history (measured, bench): roster C alone (hallway numbers, no day sizing) by stage day 1 / 2-4 / 5-8 / 9-11:
  2.9 / 2.6 / 1.4 / 1.2 HP: the expert's grown deck shrugs off later cases, which is why the day must size them. A Goon
  added from day 5 adds 2.7 at 5-8; a Yard Bull from day 9 another 3.6 (too much): calibration (`pr-g1`). v2 to v7 moved
  people case by case; v5 (the Yard Bull clubbing first) put the Paddy Wagon at 10.3 and the Water Tower at 9.2:
  reverted. v7 on its own boards: clean 36%, median 3, mean 3.8, P90 9, 11+ 6%, turns 3.2; by stage 2.2 / 2.9 / 4.1 /
  4.9. v8 (Mugger +2 Grit a swing, Haller a Mugger, four steps +1): clean 33%, mean 4.1, P90 9, 11+ 8%, turns 3.5; by
  stage 2.3 / 3.6 / 4.3 / 5.2. Coffee in the Jungle at 7.5 (P90 25) with the day-9 bull on turn 2: moved to its last
  wave.
- Whole runs on v7 (the old run policy, not refit; labelled so): expert dev[0..300) won 300, act damage 40.0 [38.2,
  41.7] (from 21.3), ordinary clean 33%, median 3, mean 3.7, P90 9, 11+ 6%, turns 3.2, deaths 0; Rest 0.06 a run (19 at
  HP 55.9); boss 14.1; lethal left standing 16% of turn ends (was 36%).
- v9 (Coffee's day-9 bull to the last wave, Jungle 2 bulls -> bull and stoolie, the Water Tower's mark 5): clean 34%,
  median 3, mean 3.9, P90 9, 11+ 7%, turns 3.4; by stage 2.3 / 3.6 / 4.2 / 4.7. v10 (`ta/p-v10.ts`: the Water Tower's
  mark 4, Ninth's and the Dips' day-9 person a Pickpocket, Coffee's day-9 person a Goon on turn 2, the Jungle's way out
  5): clean 34%, median 3, mean 4.0, P90 9, 11+ 8%, turns median 3 mean 3.4, one-turn 0%; by stage 2.3 / 3.4 / 4.2 /
  5.0. Highest: Ninth 6.1 (P90 13), the Clean Pair of Hands 6.0, the Dips 5.5; lowest: Night Court 1.2 (79% clean: June's
  plea, no enemies hit before turn 2), the cold opens 2.7 and 2.9. The draw's spread on one board: SD 1.7 to 3.4 within,
  best to worst 3.3 to 6.3, a clean and a 5+ shuffle on the same board 23 to 43% (was 0 to 58%, mostly near 0).
- Committed b094d3a4 = v10 with the Goon at 18 (lint 1), the wine cellar's people in its first and last waves (not a
  turn-2 wave: section 7's coin is wave 0), last-wave Goons beside a Mugger made Pickpockets (lint 8's 18 for a wave
  alone), the Jungle's last wave a bull and a Pickpocket, Anchor and Two Drunks' spots moved left (lint 20), and the
  calendar's people shown with no cast name (the client's catalog has a bust only for named casts; they wear their own
  art). Every lint passes, lint 25 included.
- The refit begun on v10's snapshot was stopped at 50 min (it lacked the Goon at 18 and the wine cellar's layout) and
  begun again on b0ad776e (`ta/fit2`), so the run-level numbers below are read on a table fit to the committed content.
