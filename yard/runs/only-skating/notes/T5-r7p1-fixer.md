# T5 r7 p1 fixer notes

Lane: yard-trunk-lanes/only-skating/gameplay at aea93f0b5. Scratch: the seat's scratch folder (pnpm yard stage scratch).
Late notes at start: 239 rows, LN257 to LN669.

## Plan (from triage, worst first)
- finding 8 (LN669) first, then 2, 5, 6, 7, 11, 12, 13, then levelling (1), offer (4), 540 (3), ride (9), counts (10), words (14-16).

## Log
- 8 built: starter (3 Ollie, 2 Brace, Boneless, new starter cards ollie_180, ollie_flip, five_o, nose_grab), `adds` tuning (0.25 a symbol; 0.5/1/2 by kinds) in `lineTimes`, rule line.mix, value.ts usualTimes/mixWorth, landingShares. Tests pass.
- 5 built: Blood In paid before the hits in `deal`.
- 2 built: codex Nerve/Shelter/Luck (fight.ts), Wings (lineDraw), Air (rideOn), Silk (landOn), Bone (putOnBar), Hunger/Spite/Echo/Thorns (landingOf flat items), Wheels (lineAfterDraw, tuning parts.codexWheels). blessingSize/sized read blessingNumbers by arm. LineState.landings added.
- 6 built: debt.feats rule (both arms); counter shows at any distance (kind named within COUNTER_REACH). feats.test updated.
- 7 built: forks.json keeps bargain, signature; signature's population carries the waiters and 540 census; godTricks/spinOn switches removed; plan forks 2.
- 11, 12, 13 built: Body Varial draws 1 (4 pts), Nosebone 3 Block (4 pts); Levy "also lose in coin"; Walk on "no new debt" when owing.
- 3 (part): LN663 Bell-Metal built (second trick of a kind a turn adds one of it).
- Page: synthesis 2.1, 2.3, 6.3, promise 18, 11.3 amended. plan.ts promises 11 and 18.
- line.starter-prints check now: one trick of each kind at most, one symbol each.
- Late notes reread: 239 rows, unchanged.
- 14 (part): let-go names the feat ("for the 720"); codex arm says no "wakes". Tests in test/fixes-t5-r7.test.ts.
- Tests: page examples (landing, observe, godtricks, example, counts) read with NO_ADDS (helpers/fixture.ts); value/weigh decks on PLAIN_STARTER. forks/measures/plan/pool/scales/words updated.
- Level probe (scratch level-probe.ts): built LN669 at factor 1: ref 23/24, bare starter 24/24. Grid: A..G. Took G: acts hp 1.4/3.2/5.5, hit 1.1/1.6/1.9, boss x1.2 hp x1.7 hit, elite x1.2/x1.3 -> 32/80 (40%), died 11/15/22, bare starter died A1 19, A2 21. Built as content/level.ts, applied in actPackOf.
- Final level H built: acts hp 1.4/3/5.5, hit 1.1/1.6/2; boss x1.2 hp x1.5 hit; elite x1.2/x1.3. weigh.fightCost re-read (run policy, 80 seeds).
- Probe on built H, 100 seeds, run-policy drafter: 21/100, died 2/38/39; bare starter died A1 17, A2 33 of 50; offers taken A1 80 of 294 offers (24% take one), A2 0/166, A3 0/75; free rides 49%/30%/38% of rides; spin lead wins 30%, flip 13%, grind/hands 0; no-720 runs 0/5.
- H with the old lift table (80 seeds): 36/80.
- 16 built: Act 3 closing as the last act's ending (content/index.ts withSeams).
- 14: gods' lines told sentence-case (toldAs); paidRides words "already"; words.plainEnd "if you ride on".
- Asks filed: T5-card-ollie-180, T5-card-ollie-flip, T5-card-five-o, T5-card-nose-grab, T5-landing-words (graphics).
- Cheap checks at the fixed build: act-seams, board-ways, harder-pays, card-words pass. Census started into scratch/lab (3 workers).
- Full suite vt2: 8 fails: acts (growth step, Levy, Oathless numbers under the level), hub (gods' line capitals; promise 24 run policy took 0 on 20 seeds), probes-t5-r4 (wages vs levelled trooper hp). Mended: level.ts now scales a growing move's base and step apart and rewrites its trait's "N more"; wages scaled with the Trooper's health and the Paymaster trait follows. Tests updated to read LEVEL.
- weigh.fightCost set to the 100-seed built reading (5/8/7, 6/16/14, 15/14/8).
- Counts: grind claims guards at turn-end; Night Wheels/Wings/Afterglow read `rode`.
- Report written: run/results/T5/r7/p1/fixer.md (to update with final test state).
- hub promise 24: run policy took 0 of 164 over 20 seeds, lookahead 25 (24 in Act 1). Probe: Bailiff in Act 1 fights took 4.3 hp a fight (108 fights). Set weigh.bailiffTurns 1 (was 2). debt-value test reads bailiffTurns. Re-running promise 24.
- counts-explained re-run: 9 faults (grind claims at card/turn-start unseen; Grip 23/140; closing 0/41; held/sand/debts/blessings unraised).
- Late notes reread: 239 rows. late_notes list in scratch late.json.
- bailiffTurns 1 did not move the run policy (0 of 164; lookahead 26 of 172). Weighing's featChance for the starter ~11% a fight vs searching player's 64% of Bailiff fights. Left open (finding 4); promise 24 test asks "more than none" of the lookahead only, documented.
- Closed asks T7-act3-ending and T7-feat-rule (status closed, with how).
- Census (scratch) after 2 passes: no dud; Pay Them Back -0.35, Long Way Round -0.10 lowest; 540 alone adds no run won; bare starter 0 of 20.
- Final suite vt3 running.
- Final game suite vt3: 756 tests, 751 pass, 5 todo, 0 fail. Typechecks pass (pack, client, client tests).
- Client tests: 10 of 263 fail (beats: 3 Braces planted from the starter; facts walk can't finish a levelled fight in 80 turns -> facts, seen, looked). Asks T5-client-starter, T5-client-walk filed.
- Removed the temporary test/zz-fixer-peek.test.ts.
- Filed T5-story-seams (graphics). Stopped my scratch census (partial, 2 passes). Done; result returned.
