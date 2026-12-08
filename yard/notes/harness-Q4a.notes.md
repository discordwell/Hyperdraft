# Q4a: the leaf and the rollouts (notes as I go)

Started 2026-12-08 in yard-w5 at 81c2febd. owner-late-notes.md read at start (the join run's notes; nothing for Q4a
beyond "no sim line ever Rests", which is this unit's item 3).

## Progress

- Read BUILD.md 0, Q4a's row, DESIGN 4, BRIEF 5.10 to 5.15, teeth-check, teeth-design, trunk.notes (the stall), the
  owner's report.
- Snapshot of the bot before (packages at 81c2febd) in the scratchpad's q4a/base; the before battery runs from it
  (Act 1 alone through content-noir's noirAct1, confirm[0..300), 2 workers; whole runs confirm[0..40)).
- Leaf (eval.ts): statuses read from the game's table by behaviour and ticks; `statusTurns` prices each over the turns
  it has left (Grit by the deck's hits a turn over the fight's turns, up to the enemy HP left; an enemy's Grit by its
  pattern's hits over its life; Exposed/Shaken by the damage they change; Bleeding by what it ticks). The flat values
  stay as `enemyStatus`/`playerStatus` (now 0). `LEAF_AT_THE_TAG` plays the tag's leaf exactly: 24 of 24 sampled
  encounters give the snapshot's actions and search values.
- The stall reproduced from trace item `run expert hard 1063045` (loose): Ashworth's Mirrors 175 turns, 1,519 actions.
  Cause: every fill makes the Guests from Below flee (their anyStepFilled trigger), the room clears and the last wave
  comes again fresh (rule 182); the leaf compared that with the 5 HP remnant on the board. A first form (the times the
  wave comes again, at w.waves) moved the first stall but not the second (3 of 4 on the glass). The form kept
  (`waveAgain`, roomAgain): the room is priced at least at the fresh wave by the chance the case outlasts the board.
  Ashworth from the dumped state: the tag's leaf 60+ turns; tag + waveAgain 8 turns; new statuses alone 10; both 10.
- The Grit card (leaf-turns.test.ts): a brute's long fight; hand Spit, 2 Ducks, 2 Hangovers (an energy to spare). The
  new leaf holds Spit and spends it for the Grit, the tag's plays it for 5. Played out, turn 1 by each leaf and the rest
  by the new leaf, over 40 orders: brute 260 HP, 6x2: 26 against 9 fights won, HP +8.9 [6.5, 11.4]; 220/5x2 +8.0
  [6.1, 9.9]; 150/4x2 +5.9 [4.5, 7.2]. Enemy strikes read their `attack` ops (enemies hit with `attack`, not `damage`),
  and only Attack cards' hits count for the player (core isAttack).
- The stall's tests: room-again.test.ts (a cut-down Mirrors: the expert spends the key, the tag keeps it; closes in 3
  turns against 8) and room-again.soak.test.ts (the trace run's own positions as fixtures, stall-ashworth-*.json: at
  turn 8 the expert fills the gate, the tag spends nothing; from turn 1 the room closes within 20, measured 10).
- The anchor's pinned expert: content-anchor's "pins every leaf weight" fails on the two new weights, as designed. For
  the integrator: shippedSpec() in content-anchor/bin/baseline.ts takes `eval: { ...LEAF_AT_THE_TAG, ...s.eval }`.
  The run policy adds no weight: `restLow` (0 in the tag's table and held at 0 in the trunk's) is redefined (actRisk),
  so the anchor's table pins it at 0 and its play is unchanged.
- Rest (policy.ts actRisk): the chance the act's fights still to come kill the run at this HP (an elite first when one
  is on the board, the ordinary days left at their mean cost less a case's heal, then the boss; the census's loss
  quantiles). `restLow` on a Rest = that chance at this HP less at this HP plus the heal. Board scores on the every-elite
  line (dev seeds): at 20 HP on day 6 Rest 249.9 against Study 241.8; at 8 HP on day 8 Rest 280.8 against the Fence 148.5.
- Wrong way (discover pilot.ts wrongWay, wrong-way.test.ts): a card whose best use is clear while the pilot mostly
  takes the other way.
- The owner's run log is refused here (content 9f4baa10 at 096dab53, yard-anim, dirty); the claims are read as lab
  questions on this head's content instead: Act 1 on Hard from a given deck, paired seeds (scratchpad claim.ts).
- Rest measured on dev[0..150), Act 1 Hard, loose, new leaf both arms, restLow 0 against 305.69 (the table's own price
  of a death, -eliteDeath): every elite 32.0% to 48.7% (+16.7 [+10.1, +23.2]), 0.65 rests a run, boss deaths 10 to 3,
  HP into the boss 24.9 to 33.6; the expert 87.3% to 88.7% (+1.3 [-0.5, +3.2]), 0.12 rests a run. Set in the table
  (about.edited says so) and PRIOR_WEIGHTS.restLow 130 (prior eliteDeath's 130); policy/prior.json follows PRIOR_WEIGHTS
  (run-policy.test holds them equal). A refit holds restLow at the prior (bin/fit.ts --hold), 130 against the fitted
  eliteDeath 305: open, for the next refit.
- The newcomer's table keeps restLow 3.2, fitted to the old feature ((0.5 - HP share) x 10): its Rest at low HP is now
  priced at most 3.2 (about 10 at a fifth of its HP before). Not refit here: `sim:calibrate --fit` moves every board
  weight of it (the run policy table it starts from moved since 2026-12-07), which is the newcomer's own step.
- How the policy scores the owner's choices (pick.ts): day 1, Train of Thought -42.8 (habit -20, cost -28, energy at
  weight 0, draw 0.15 a turn), Index Cards 155.6, Applejack 115.7; the Study, Gumshoe's upgrade 48.5 (2 damage, 2
  Block) against The Fix Is In's 28.2 (cost 2 to 1).
- Claim 1, Train of Thought over Index Cards (the starter deck on Hard with one or the other, Act 1, loose, the expert
  with the new leaf and Rest, dev[1000..1300) paired): Act 1 won 90.7% against 90.0%, +0.7 [-3.8, +5.1] points; HP at
  the act's end -3.3 [-5.7, -0.8], into the boss -3.2 [-5.4, -1.0]. It does not hold: no feature added for it.
- Before (the snapshot's bot), whole runs loose, Hard, confirm[0..40): 47.5% won, none capped, and the stalls on
  confirm seeds: Ashworth's Mirrors 301 and 172 turns (2000010, 2000143), the Spur 316, 344, 122, 86, 50 (2000010,
  2000143, 2000255, 2000206, 2000017). The Spur's opening of 2000255 dumped as fixture stall-spur-open.json: under the
  tag's leaf it holds 4 of 5 boot on the black lamp and farms Grit off the returning Guests (Grit 117, case open at turn
  40); the new leaf closes it in 14 turns; tag + waveAgain alone 11, new statuses alone 13 (the Grit cap: a stack is
  worth at most the enemy HP left, so farming more stops paying). In room-again.soak.test.ts.
- Claim 2, The Fix Is In's upgrade over Gumshoe's (the owner's day-8 deck and relics, Hard, Act 1 from day 1, dev
  [1000..1300) paired): both arms won every run (100.0% each); HP at the act's end -1.2 [-2.4, +0.0], into the boss -0.7
  [-1.6, +0.3]. It does not hold here, and the reading is at a ceiling: the owner made the choice at 4 HP on day 8. A
  fight-level reading on the lab (Act 1's elites and bosses at 40 HP, two seeds of shuffles) is queued (claimlab.ts).
- The after battery started 06:44 from the worktree (leaf + waveAgain + restLow); the sim's code is frozen while it runs.
- The anchor lab (lab.ts: 16 builds from the new expert's anchor Act 1 runs, the 3 Act 1 bosses at 70 HP, 4 shuffles):
  the first leaf (every status over its turns) lost to the tag's, -1.8 [-2.7, -0.9] HP a boss fight (192 paired);
  waveAgain alone -0.1 [-0.3, +0.1]. Each derived term alone against the tag's flat values (labvar.ts on a scratch
  copy with a scale per term, builds by the tag's bot, 180 paired): the player's Grit +0.9 [0.0, 1.7]; an enemy's Grit
  -2.7 [-3.5, -1.9], Exposed -1.1 [-1.8, -0.5], Shaken -0.1, Bleeding 0.0; the player's other three never came up.
  Capping an enemy's turns by the case's changed nothing (the cases outlast the bosses' lives). So the leaf now prices
  the player's statuses over the fight's turns and keeps the enemies' flat fitted values: against the tag, 8 shuffles
  (360 paired), +1.1 [0.5, 1.7] without waveAgain and +0.8 [0.2, 1.5] with it (the default).
- The after battery started 07:00 was stopped at the change (four loose lines done, moved to out/stale); restarted at
  08:15 on the final code.
- The claims fight by fight (claimlab.ts: Four Dollars' Act 1 elites and bosses, Hard, 40 HP, 48 fights an arm at
  each of two seeds of shuffles, the expert's T2): Train of Thought over Index Cards in the Hard starter deck -0.9
  [-2.3, +0.5] and -2.0 [-4.3, +0.3] (the starter deck wins 0 to 6% of those fights either way); The Fix Is In's upgrade
  over Gumshoe's in the owner's day-8 deck -1.1 [-3.4, +1.1] and +0.8 [-2.7, +4.3]. Neither holds at either seed, nor in
  whole Act 1 runs: no feature is added for them. What the owner's report measured (3 futures from his own run, at 4 HP
  for the Study) is one run's luck at those futures, not a finding; the policy's own reading of them stands (pick.ts).
- The check's boss reading on the final code (lab.ts, builds from the final expert's own anchor runs, 14 builds, 8
  shuffles, 336 paired): +0.2 [-0.5, +0.9], both 100% won. On the tag's builds (labvar, 15 builds, 360 paired) the same
  leaf read +0.8 [+0.2, +1.5]. A third reading at the check's size is queued before it is read (bosses.ts: the final
  builds, 24 shuffles on a fresh seed base, about 1,000 paired fights); all three are reported.
- Seed-bound sim tests moved by the bot's play (re-pinned, each with a comment): behaviour-digest.test.ts (the share's
  first item takes 33 decisions, was 32); harness-books.test.ts R26/R40 and R27 (greedy now loses Act 1 on dev seed
  1000010; they take the first of ten dev seeds greedy wins, wonAct1); fork-meter.test.ts (four greedy runs, was three:
  the second seed's run, which held the only Paired cards, now dies on day 3). text-digest.test.ts waits for its
  re-record with the trace.
- The claims and the boss check (see above) left the code as it stands; the after battery restarted at 08:15 runs it.
- The mode table on the anchor's Act 1 (lab2: the final expert's median build as the shell, 22 cards, the 3 bosses at
  70 HP, 48 fights an arm). Used the wrong way (wrongWay as written before the reading: the best use's low end above
  every other use's mean, the pilot taking another use more often): the new leaf lists jab (marks +2.1 [0.0, 4.2], played
  53% against spent 17%), duck (play +3.9 [2.2, 5.5], spent 25% against played 22%) and haymaker (marks +2.0 [0.2, 3.9],
  played 68%); the tag's leaf lists duck (play +3.6 [1.8, 5.4], 25% against 21%), cheap_shot (marks +3.6 [1.3, 5.8],
  played 82%) and haymaker (marks +2.2 [0.1, 4.4], played 71%). The line fails for both. Spit on Your Hands, the card
  the gate was written for: new leaf spent text +4.7 [2.7, 6.6], spent 85%, played 5%; tag's leaf its best use read as
  its marks (+4.6), spent text +2.0 [-0.1, 4.0], played 29%. What is left on the list is the pilot playing attacks whose
  symbols are worth more in the anchor's boss cases, and a Duck spent as often as played: a matter of the leaf's step
  weights against enemy HP in boss cases (the pilot refit, refitPilot, is the tool; hours of the lab not spent here).
- The revised leaf (the player's statuses over turns, the enemies' flat) lost where it counts. On Four Dollars' Act 1
  (confirm[0..300), paired against the first leaf's after runs): every elite -13.7 [-19.1, -8.2], timed -11.3 [-16.5,
  -6.2], the expert -3.7 [-7.4, +0.1], safe -2.0. On the anchor's whole Act 1 (Hard, confirm[0..200), the expert with
  the new run policy): the first leaf 81.5% against the revised 70.5%, +11.0 [+5.0, +17.0], elite deaths 24 against 46
  (measured on a scratch copy whose enemies' turns were capped by the case's, which moved nothing on the bosses). So the
  boss fights at full HP, which all three leaves win every time, read HP that the runs pay back in the elites: the first
  leaf ships (every status over its turns), and the boss line of the check is reported as it reads.
- eval.ts back to the first leaf; 10 of 10 confirm seeds replay the first after battery's runs exactly, so its four
  loose lines (expert, safe, risky, timed) stand; ready and owner (made on the revised leaf) are run again. The
  re-pinned seed tests were reverted: on the first leaf they pass as they were.
- The anchor's whole Act 1, the leaves against each other with the same run policy (Hard, confirm[0..200), 2 workers):
  the tag's leaf 71.0%, the first (shipped) leaf 81.5%, +10.5 [+3.9, +17.1]; elite deaths 52 against 24. The revised
  70.5%.
- The final lab reading on the anchor (lab.ts, the shipped leaf's own builds, 16 builds): the 3 Act 1 bosses at 70 HP,
  8 shuffles, 384 paired fights: new against old -1.4 [-2.1, -0.7], both winning every fight. The mode table (the median
  build as the shell, 17 cards, 48 fights an arm): the new leaf uses one card the wrong way, Index Cards (its play +3.0
  [1.1, 4.9] the best use, spent 46% of draws against played 26%); the tag's leaf none on the same shell (it reads Index
  Cards' play at -0.6 and Spit's text at +3.7 [1.8, 5.7] while playing Spit 42% and spending it 47%). The new leaf
  spends Spit 59% and plays it 18%, its text +7.4 [5.1, 9.7].
- The trace's 40 whole runs on loose with the shipped bot (scan2.ts, the same runs through the worker pool): none capped,
  no fight past turn 60, the longest 20 turns (the old record had `run expert hard 1063045` at 2,605 actions with
  Ashworth's Mirrors at 175 turns).
- Recorded again, loose: packages/sim/test/trace/digest.txt, 101 items in 1,062 s on 2 workers: 85 items' results
  moved (every expert, mid, newcomer, careless and greedy run, most sampled encounters, the bench), 16 kept their
  result with a new digest, none identical (tracediff.py; the list is in the result). The text digest
  (packages/sim/test/text/digest.txt) recorded again: its three greedy items all moved.
- The sim soak tests that read the bots pass on the shipped code (one worker each): leaf, search, presets, ladder,
  hidden, lead-board, rule129-probe, fork-meter, fight-log, hidden-twins, room-again.
- The trace's 40 whole runs on extra loose with the shipped bot: none capped, no fight past turn 60, the longest 17
  turns (the old record had `run greedy regular 1063024` capped at 20,000 actions in Act 3, day 6).
- The claims fight by fight again on the shipped leaf (the reading above was made while the revised leaf was in place):
  Train of Thought over Index Cards -0.8 [-3.0, +1.5] and -1.5 [-4.3, +1.3] (won 2 to 6% either way); The Fix Is In's
  upgrade over Gumshoe's -5.1 [-9.3, -1.0] at seed 1 (94% won against 100%) and -1.0 [-3.9, +1.9] at seed 2. Neither
  holds at either seed; the first seed's reading against the claim does not repeat.

## The report (Hard, confirm seeds, the snapshot's bot against the shipped one, paired by seed)

Act 1 alone (content-noir's noirAct1), confirm[0..300), 2 workers:

| line | loose before | loose after | paired | rests a run | xl before | xl after | paired | rests a run |
|---|---|---|---|---|---|---|---|---|
| expert | 85.0% | 88.3% | +3.3 [-0.3, +7.0] | 0.00 to 0.11 | 98.0% | 99.3% | +1.3 [-0.3, +2.9] | 0.00 to 0.07 |
| safe (no elite) | 85.3% | 87.0% | +1.7 [-1.9, +5.2] | 0.00 to 0.11 | 97.0% | 98.3% | +1.3 [-0.9, +3.6] | 0.00 to 0.05 |
| every elite | 26.3% | 49.0% | +22.7 [+17.2, +28.1] | 0.00 to 0.62 | 22.3% | 35.0% | +12.7 [+8.1, +17.3] | 0.00 to 0.35 |
| timed | 39.0% | 62.7% | +23.7 [+18.3, +29.0] | 0.00 to 0.98 | 42.3% | 57.0% | +14.7 [+9.9, +19.5] | 0.00 to 0.49 |
| ready | 71.3% | 82.7% | +11.3 [+6.7, +16.0] | 0.00 to 0.57 | 81.7% | 91.3% | +9.7 [+5.6, +13.7] | 0.00 to 0.31 |
| owner's deck | 87.7% | 92.0% | +4.3 [+0.6, +8.1] | 0.00 to 0.12 | 91.3% | 94.7% | +3.3 [+0.1, +6.5] | 0.00 to 0.03 |

Elites in Act 1 a run (loose): expert 1.30 to 1.31, safe 1.07 to 1.07, every elite 1.98 to 2.35, timed 2.17 to 2.47,
ready 2.24 to 2.41, owner 1.26 to 1.28. Deaths in fights entered under half HP (loose): every elite 94 to 67, timed 83
to 32, ready 52 to 31, expert 23 to 18; HP into the boss: every elite 27.1 to 32.9, timed 30.6 to 37.7, ready 35.9 to
41.6. Rest by HP band, after (share of board days at that HP that rested; loose): every elite <25% 64%, 25-50% 9%,
50-75% 0%, >=75% 0%; timed 63%, 32%, 5%, 0%; ready 39%, 31%, 6%, 0%; expert 5% (of 20), 13%, 6%, 0%.

Whole runs (three acts), confirm[0..40), the expert: loose won 47.5% to 52.5% (+5.0 [-7.1, +17.1]), Act 1 87.5% to
90.0%, capped 0 to 0, fights past turn 60 6 to 0 (the longest 344 turns to 16), rests a run 0.00 to 0.82, elites a
run 4.58 to 4.62.
Whole runs on extra loose, confirm[0..40), the expert: after, won 72.5%, Act 1 97.5%, capped 0, the longest fight 16
turns, rests a run 0.55, elites a run 5.83 (Act 1 1.32). Before: not read. The snapshot's bot ran 7 hours 4 minutes on
2 workers (844 thread-minutes) and finished 13 of its 20 jobs (26 of 40 runs) before it was stopped to free the
machine's lock for the extra-loose trace; its last two runs had been in play for hours, the stall this unit removes
(the old trace's record holds `run greedy regular 1063024` capped at 20,000 actions in Act 3 on extra loose). The
measure script writes only at its end, so the 26 finished runs were not kept.
- Recorded again, extra loose: packages/sim/test/trace/digest.extra-loose.txt, 101 items in 2,211 s on 1 to 2 workers
  (the lock was shared): 81 results moved, 20 kept their result with a new digest, none identical; `run greedy regular
  1063024` capped at 20,000 actions in Act 3 now loses on day 11 at 591 actions. Three recorded lines replayed the same
  (tline.ts: expert hard 1063052 loose, encounter greedy 7300005 extra loose, greedy regular 1063010 loose). The trace
  gate's own soak (both tunings, about an hour on 2 workers) was not run again after recording.
- The anchor's pin with the integrator's line: { ...LEAF_AT_THE_TAG, ...file.eval } names all 36 leaf paths, and plays
  statusTurns 0, waveAgain 0, the tag's flat values and its drunkLater 0.7.
- owner-late-notes.md read again at the end: its newest section (wave 4b's integrator) says integrate Q4a only.

## The recorded items whose results moved

Loose (packages/sim/test/trace/digest.txt), old record -> new:

```
101 items: result moved 85, same result with a new digest 16, identical 0
  run expert regular 1063003: won act 3 day 12 actions 856 -> won act 3 day 12 actions 932
  run expert regular 1063010: lost act 3 day 12 actions 630 -> lost act 3 day 12 actions 600
  run expert regular 1063017: won act 3 day 12 actions 642 -> won act 3 day 12 actions 671
  run expert regular 1063024: lost act 3 day 12 actions 721 -> lost act 3 day 12 actions 824
  run expert regular 1063031: won act 3 day 12 actions 704 -> won act 3 day 12 actions 705
  run expert regular 1063038: won act 3 day 12 actions 699 -> won act 3 day 12 actions 778
  run expert hard 1063045: won act 3 day 12 actions 2605 -> won act 3 day 12 actions 1219
  run expert hard 1063052: won act 3 day 12 actions 880 -> won act 3 day 12 actions 846
  encounter expert 7300002: victory actions 15 -> victory actions 28
  encounter expert 7300003: victory actions 11 -> victory actions 22
  encounter expert 7300004: loss actions 51 -> loss actions 60
  encounter expert 7300005: victory actions 64 -> victory actions 95
  encounter expert 7300008: victory actions 20 -> victory actions 27
  encounter expert 7300011: victory actions 16 -> victory actions 18
  encounter expert 7300012: victory actions 37 -> victory actions 40
  run mid regular 1063003: lost act 1 day 12 actions 184 -> lost act 1 day 12 actions 200
  run mid regular 1063010: lost act 1 day 12 actions 201 -> lost act 1 day 12 actions 193
  run mid regular 1063017: lost act 1 day 12 actions 174 -> lost act 1 day 12 actions 173
  run mid regular 1063024: lost act 3 day 11 actions 731 -> lost act 3 day 11 actions 840
  run mid regular 1063031: lost act 1 day 12 actions 252 -> lost act 3 day 12 actions 722
  run mid regular 1063038: lost act 2 day 12 actions 454 -> lost act 3 day 12 actions 855
  run mid hard 1063045: lost act 1 day 10 actions 123 -> lost act 1 day 10 actions 140
  run mid hard 1063052: lost act 1 day 12 actions 191 -> won act 3 day 12 actions 894
  encounter mid 7300001: victory actions 35 -> victory actions 31
  encounter mid 7300002: victory actions 15 -> victory actions 22
  encounter mid 7300003: victory actions 21 -> victory actions 29
  encounter mid 7300004: loss actions 41 -> loss actions 46
  encounter mid 7300005: loss actions 65 -> victory actions 73
  encounter mid 7300006: victory actions 19 -> victory actions 17
  encounter mid 7300008: victory actions 22 -> victory actions 15
  encounter mid 7300010: victory actions 55 -> victory actions 36
  encounter mid 7300011: victory actions 20 -> victory actions 19
  encounter mid 7300012: victory actions 27 -> victory actions 47
  run newcomer regular 1063003: lost act 2 day 12 actions 388 -> lost act 1 day 11 actions 207
  run newcomer regular 1063010: lost act 1 day 12 actions 255 -> lost act 1 day 11 actions 163
  run newcomer regular 1063017: lost act 2 day 12 actions 456 -> lost act 1 day 12 actions 201
  run newcomer regular 1063024: lost act 2 day 12 actions 458 -> lost act 1 day 12 actions 224
  run newcomer regular 1063031: lost act 3 day 5 actions 595 -> lost act 2 day 12 actions 381
  run newcomer regular 1063038: lost act 1 day 12 actions 189 -> lost act 1 day 9 actions 148
  run newcomer hard 1063045: lost act 1 day 12 actions 200 -> lost act 1 day 6 actions 89
  run newcomer hard 1063052: lost act 1 day 12 actions 169 -> lost act 3 day 5 actions 628
  encounter newcomer 7300001: victory actions 36 -> victory actions 32
  encounter newcomer 7300002: victory actions 31 -> victory actions 32
  encounter newcomer 7300003: victory actions 28 -> victory actions 25
  encounter newcomer 7300004: loss actions 49 -> loss actions 47
  encounter newcomer 7300005: victory actions 78 -> victory actions 65
  encounter newcomer 7300006: victory actions 12 -> victory actions 19
  encounter newcomer 7300007: victory actions 28 -> victory actions 25
  encounter newcomer 7300008: victory actions 18 -> victory actions 20
  encounter newcomer 7300010: victory actions 48 -> victory actions 51
  encounter newcomer 7300011: victory actions 19 -> victory actions 20
  encounter newcomer 7300012: victory actions 31 -> victory actions 34
  run careless regular 1063003: lost act 1 day 7 actions 99 -> lost act 1 day 5 actions 99
  run careless regular 1063010: lost act 1 day 12 actions 194 -> lost act 1 day 8 actions 150
  run careless regular 1063017: lost act 1 day 2 actions 40 -> lost act 1 day 12 actions 212
  run careless regular 1063024: lost act 1 day 12 actions 198 -> lost act 1 day 12 actions 215
  run careless regular 1063031: lost act 2 day 3 actions 275 -> lost act 1 day 8 actions 158
  run careless regular 1063038: lost act 1 day 12 actions 168 -> lost act 2 day 8 actions 352
  run careless hard 1063045: lost act 1 day 7 actions 74 -> lost act 1 day 7 actions 107
  run careless hard 1063052: lost act 1 day 9 actions 108 -> lost act 1 day 7 actions 105
  encounter careless 7300002: victory actions 12 -> victory actions 15
  encounter careless 7300003: victory actions 31 -> victory actions 30
  encounter careless 7300004: loss actions 40 -> loss actions 45
  encounter careless 7300005: loss actions 64 -> loss actions 48
  encounter careless 7300006: victory actions 12 -> victory actions 18
  encounter careless 7300007: victory actions 16 -> victory actions 24
  encounter careless 7300008: victory actions 23 -> victory actions 21
  encounter careless 7300010: victory actions 58 -> victory actions 54
  encounter careless 7300011: victory actions 19 -> victory actions 20
  encounter careless 7300012: victory actions 31 -> victory actions 42
  run greedy regular 1063003: lost act 1 day 12 actions 160 -> lost act 3 day 9 actions 668
  run greedy regular 1063010: lost act 3 day 8 actions 418 -> lost act 1 day 12 actions 159
  run greedy regular 1063017: lost act 1 day 12 actions 149 -> won act 3 day 12 actions 614
  run greedy regular 1063024: lost act 2 day 12 actions 348 -> lost act 3 day 11 actions 616
  run greedy regular 1063031: lost act 1 day 10 actions 98 -> lost act 1 day 12 actions 136
  run greedy regular 1063038: lost act 2 day 12 actions 259 -> lost act 3 day 12 actions 667
  run greedy hard 1063045: lost act 1 day 10 actions 106 -> lost act 1 day 12 actions 147
  run greedy hard 1063052: lost act 1 day 12 actions 129 -> lost act 1 day 12 actions 144
  encounter greedy 7300001: victory actions 28 -> victory actions 27
  encounter greedy 7300003: victory actions 14 -> victory actions 24
  encounter greedy 7300005: loss actions 145 -> victory actions 88
  encounter greedy 7300007: victory actions 23 -> victory actions 22
  encounter greedy 7300008: victory actions 11 -> victory actions 8
  encounter greedy 7300012: victory actions 29 -> victory actions 33
  bench expert-build 1063003: fights 10 lost 32 -> fights 10 lost 49
```

Extra loose (digest.extra-loose.txt):

```
101 items: result moved 81, same result with a new digest 20, identical 0
  run expert regular 1063003: won act 3 day 12 actions 819 -> won act 3 day 12 actions 898
  run expert regular 1063010: lost act 3 day 12 actions 507 -> lost act 3 day 12 actions 511
  run expert regular 1063017: won act 3 day 12 actions 572 -> won act 3 day 12 actions 589
  run expert regular 1063024: won act 3 day 12 actions 809 -> won act 3 day 12 actions 786
  run expert regular 1063031: lost act 3 day 12 actions 538 -> won act 3 day 12 actions 627
  run expert regular 1063038: won act 3 day 12 actions 718 -> won act 3 day 12 actions 679
  run expert hard 1063045: won act 3 day 12 actions 1035 -> won act 3 day 12 actions 1082
  run expert hard 1063052: won act 3 day 12 actions 698 -> won act 3 day 12 actions 736
  encounter expert 7300001: victory actions 32 -> victory actions 25
  encounter expert 7300005: victory actions 60 -> victory actions 48
  encounter expert 7300007: victory actions 27 -> victory actions 25
  encounter expert 7300010: victory actions 43 -> victory actions 31
  encounter expert 7300012: victory actions 22 -> victory actions 34
  run mid regular 1063003: won act 3 day 12 actions 878 -> lost act 3 day 12 actions 837
  run mid regular 1063010: lost act 3 day 10 actions 489 -> lost act 3 day 10 actions 597
  run mid regular 1063017: won act 3 day 12 actions 715 -> won act 3 day 12 actions 737
  run mid regular 1063024: lost act 1 day 11 actions 143 -> lost act 3 day 12 actions 721
  run mid regular 1063031: won act 3 day 12 actions 714 -> lost act 3 day 12 actions 615
  run mid regular 1063038: won act 3 day 12 actions 674 -> lost act 3 day 12 actions 757
  run mid hard 1063045: lost act 1 day 10 actions 141 -> lost act 1 day 8 actions 126
  run mid hard 1063052: won act 3 day 12 actions 772 -> won act 3 day 12 actions 796
  encounter mid 7300001: victory actions 44 -> victory actions 33
  encounter mid 7300002: victory actions 25 -> victory actions 17
  encounter mid 7300003: victory actions 23 -> victory actions 25
  encounter mid 7300004: loss actions 49 -> loss actions 38
  encounter mid 7300005: victory actions 117 -> victory actions 71
  encounter mid 7300007: victory actions 26 -> victory actions 33
  encounter mid 7300008: victory actions 17 -> victory actions 12
  encounter mid 7300010: victory actions 54 -> victory actions 50
  encounter mid 7300012: victory actions 33 -> victory actions 35
  run newcomer regular 1063003: lost act 2 day 10 actions 385 -> won act 3 day 12 actions 586
  run newcomer regular 1063010: lost act 3 day 12 actions 672 -> lost act 2 day 12 actions 462
  run newcomer regular 1063017: won act 3 day 12 actions 509 -> won act 3 day 12 actions 537
  run newcomer regular 1063024: lost act 2 day 2 actions 319 -> lost act 1 day 12 actions 225
  run newcomer regular 1063031: won act 3 day 12 actions 705 -> lost act 3 day 5 actions 503
  run newcomer regular 1063038: lost act 1 day 12 actions 232 -> lost act 2 day 3 actions 263
  run newcomer hard 1063045: lost act 1 day 9 actions 136 -> lost act 2 day 10 actions 349
  run newcomer hard 1063052: lost act 1 day 7 actions 123 -> won act 3 day 12 actions 624
  encounter newcomer 7300001: victory actions 30 -> victory actions 36
  encounter newcomer 7300002: victory actions 28 -> victory actions 20
  encounter newcomer 7300003: victory actions 32 -> victory actions 24
  encounter newcomer 7300004: loss actions 70 -> loss actions 57
  encounter newcomer 7300005: victory actions 63 -> victory actions 33
  encounter newcomer 7300006: victory actions 18 -> victory actions 19
  encounter newcomer 7300007: victory actions 28 -> victory actions 26
  encounter newcomer 7300010: victory actions 37 -> victory actions 35
  encounter newcomer 7300012: victory actions 35 -> victory actions 30
  run careless regular 1063003: lost act 3 day 6 actions 515 -> lost act 1 day 12 actions 174
  run careless regular 1063010: lost act 1 day 7 actions 116 -> lost act 1 day 12 actions 239
  run careless regular 1063017: won act 3 day 12 actions 504 -> lost act 2 day 12 actions 407
  run careless regular 1063024: lost act 2 day 5 actions 350 -> lost act 1 day 7 actions 162
  run careless regular 1063031: lost act 3 day 8 actions 538 -> lost act 3 day 12 actions 668
  run careless regular 1063038: won act 3 day 12 actions 777 -> won act 3 day 12 actions 891
  run careless hard 1063045: lost act 1 day 6 actions 93 -> lost act 2 day 2 actions 200
  run careless hard 1063052: lost act 1 day 7 actions 113 -> lost act 3 day 9 actions 558
  encounter careless 7300001: victory actions 32 -> victory actions 38
  encounter careless 7300002: victory actions 28 -> victory actions 14
  encounter careless 7300003: victory actions 21 -> victory actions 19
  encounter careless 7300004: loss actions 45 -> loss actions 48
  encounter careless 7300005: loss actions 58 -> victory actions 47
  encounter careless 7300006: victory actions 9 -> victory actions 20
  encounter careless 7300007: victory actions 31 -> victory actions 23
  encounter careless 7300010: victory actions 68 -> victory actions 48
  encounter careless 7300011: victory actions 16 -> victory actions 21
  encounter careless 7300012: victory actions 28 -> victory actions 34
  run greedy regular 1063003: lost act 3 day 12 actions 641 -> won act 3 day 12 actions 821
  run greedy regular 1063010: lost act 3 day 12 actions 415 -> lost act 3 day 11 actions 420
  run greedy regular 1063017: lost act 1 day 12 actions 124 -> lost act 3 day 12 actions 487
  run greedy regular 1063024: capped act 3 day 6 actions 20000 -> lost act 3 day 11 actions 591
  run greedy regular 1063031: lost act 3 day 11 actions 441 -> won act 3 day 12 actions 479
  run greedy regular 1063038: won act 3 day 12 actions 560 -> won act 3 day 12 actions 582
  run greedy hard 1063045: lost act 2 day 12 actions 475 -> lost act 2 day 12 actions 500
  run greedy hard 1063052: won act 3 day 12 actions 585 -> won act 3 day 12 actions 652
  encounter greedy 7300001: victory actions 22 -> victory actions 20
  encounter greedy 7300002: victory actions 13 -> victory actions 15
  encounter greedy 7300003: victory actions 21 -> victory actions 25
  encounter greedy 7300005: loss actions 41 -> loss actions 40
  encounter greedy 7300007: victory actions 25 -> victory actions 13
  encounter greedy 7300011: victory actions 23 -> victory actions 18
  encounter greedy 7300012: victory actions 27 -> victory actions 25
  bench expert-build 1063003: fights 10 lost 59 -> fights 10 lost 61
```

The text digest (packages/sim/test/text/digest.txt): all three items (run greedy regular 1063010, run greedy hard
1063052, encounter greedy 7300005) read new text, since greedy plays them otherwise.
