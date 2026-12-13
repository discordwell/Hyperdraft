# Mothlight pool tune: progress notes

The tuner's seat. Report: `moth-pool-tune.md`. Scratch: `.../scratchpad/moth/tune/` (called `tune/`).
Branch yard-moth-pool. Start head a73f80068 (the build's last commit).

## Log

- 2026-12-13 05:00 Read the map, plan and build report. Build's first reading (dev[0..100), Hard): c3 38 (base 59),
  expert 26 (base 43); 16 new cards never taken by c3; Slow Match taken 100/100. The drafter (packages/sim deck-policy.ts,
  prior weights) is used by Mothlight alone on this branch (usesDeckEngine: beast false, delve false, the first game has a
  spend limit). It scores Grit at 3.5 a stack (same as 1 energy) and topdeck/exhaustFromHand/addCard/mech as misc 0.875.
- Queue 1 started: strength on the new pool, c3 Hard dev[100..200) to complete the map's 200.
- 05:05 strength (tune/strength0/strength.md), new pool, starter as dealt: strongest alone Oil Flask +7.3 and Fresnel Lens
  +7.3 excess, Gutter +6.9, Moth Rain +5.4, Ghost Light +4.9, Low Tide +4.7, Tallow +3.8. Weakest alone (partner cards
  expected low): Brine Squall -3.1, Fireflies -2.7, Kindle/Pyre/Corposant/Brine Lash/Shingle -2.5ish, Moth Swarm -2.4.
- 05:05 c3 Hard dev[0..200), pool as built: 84/200 = 42.0% [35.4, 48.9] vs map 108/200 = 54.0% [47.1, 60.8]; paired
  base-alone 60, pool-alone 36. Act 2 cleared 175 vs 170 (same); the loss is all in Act 3. Likeness 0.293 (0.521);
  relic trio 7/84; Slow Match 200/200 lanterns. Kinds (tune/kinds.py): Lamp 36%, Lamp/Trail 25%, Ash/Lamp 18%,
  Ash/Trail 12%; no Brine or Fog winner, Wick 1-2. Baseline kinds: Ash/Trail 54%.
- Tools: tune/pairs.ts (2x2 fixed decks, real game), tune/arms.ts (named prefer/omit arms), tune/kinds.py, tune/paired.py.
- Queue 2: 29 pairs (31 with 2 split) in the pairs designer's mid deck, c3, 60 a cell, Act 2 elite + Act 1 boss.
- Queue 3: route arms (prefer lists by the plan's route tables), c3 Hard dev[0..100).
- 05:10 HP by act (tune/hp.py), c3 Hard dev200, map base vs pool: boss fights cost LESS now (Act 2 26.0 vs 31.0, Act 3
  27.2 vs 34.6) but normal fights cost more (Act 3 4.5 vs 1.1 a fight, 1.66 turns vs 1.25) and HP at the Act 3 boss is
  40.3 vs 49.0. Deaths moved to Act 3 normal/elite (pier 10, deep 13). The pool's decks are slower in normal fights.
- p4 (`--bot p4 --la-kinds card`) is cheap and weak (1 of 4 smoke); not a candidate for the strongest player.
- 05:12 The drafter mend, prototyped in a scratch copy of yard (tune/yard; old pool as game `mothold` from b7823f0ca):
  deck-policy.ts `deckSense` (timing of energy/played readers, Grit worth by the deck's hits, hits worth the deck's
  Grit, deck-aware status reads, added and module-returned cards) added to take/buy/remove/upgrade scores in
  run-policy.ts when the deck drafter is on (Mothlight only). deck-policy tests pass (5/5), tsc clean.
- Queue 4 (copy): mended c3 Hard dev200 on the new pool, then on the old pool.
- 05:18 Synergy screen done (tune/syn/mid60-out.txt; mid deck, c3, 60 a cell, Act 2 elite / Act 1 boss; negative =
  together better). Real at 2 se on a case: 1 Relight+Bell -6.8(2.2)/-2.9(1.2); 3 Candle+Spark -4.1(1.6); 8 Last
  Drop+Spark boss -3.3(1.3); 15a Moth Flame+Tern -5.6(1.8); 15b Moth Flame+Spark -7.1(1.8)/-6.1(1.3); 17 Lamp
  Oil+Chorus -9.3(2.3); 19 Sounding+Spark -4.7(1.8)/-2.9(1.2); 22 Kindling+Soot(Ember) -4.5(2.0)/-4.2(1.2); 24
  Chime+Shatter -5.2(1.7); 26 Ember Pot+Stub -4.7(1.7). Borderline: 2a, 5, 6, 10, 11, 13. Refuted (>= 0): 2b, 9,
  12, 14, 16, 18, 23, 25, 27, 28, 29; anti: 20 Gutter+Flask +11.2/+7.1, 21 Singe+Low Tide +7.5/+2.7.
  Alone (2 copies, elite HP vs base 38.0): strong Tide Clock -18.6, Bell -20.6, Salt -15.6, Low Tide -14.3, Gutter
  -13.8, Watch -12.7 (fights 9.4 turns!), Flask -12.5, Ship's Bell -11.8, Chime -9.1, Last Drop -7.9, Candle -6.6;
  harmful: Moth Flame +5.1 (played 2.87/fight, self-Bleeding stacks), Spark +3.7, Moon Glass +3.6, Shatter +3.1,
  Moon Jar +2.5, Arc +2.2, Relight +2.1, Swarm +1.9, Hatch +1.8.
- 05:23 MENDED DRAFTER IS WORSE: c3 with deckSense, new pool, Hard dev200: 50/200 (25%) vs 84/200; paired unmended
  alone 41, mended alone 7. The sense drafts the Grit and many-hit cards, which the fixed decks show are weak. Not
  ported in this form.
- 05:22 Route arms (c3, always take a route's cards, dev[0..100), base 38): Wick 2, Ash+Wick 5, Lamp+Wick 6, Brine
  11, Brine+Fog 16, Ash 23, Lamp 28, Trail 32, Fog 33. Every forced route is worse than the drafter; Wick is dead.
- 05:28 Mended drafter on the OLD pool (game `mothold` in the copy): 96/200 vs map 108/200 (paired 25/13). The mend
  hurts on both pools. Dropped; a timing-only variant is being measured (q6).
- 05:30 Route decks at the bosses (tune/decks/routes40-out.txt; c3, 40 a cell; engine Fan x2, Wisp, Bell, Lens,
  Salt + route cards + route relic). Act 3 boss deaths of 40: T-Energy 19, T-Trail 0, T-Wall 0 (15.3 HP, 8.85 t),
  Wick 40 (maxGrit 9.3), Ash 1, Trail 34, Lamp 14, Brine 6, Fog 7, Salt+Fog 1, Ash+Wick 2, Lamp+Wick 12,
  Wall+ 0 (10.2 HP, 11.95 t). FAILS: Wick and new Trail below today's Energy; Wall+ is safer AND longer than the old
  wall (the wait-in-safety bar). Queued: variant screens (wick1, brine1; tune/var), wall decomposition (q8).
- 05:33 Grit-aware leaf (`--eval playerStatus.grit=5`, tune/decks/grit5-out.txt): Wick deck 35/40 deaths at the
  Act 3 boss vs 40/40; every other deck the same or worse. The fight player's Grit sense is not why Wick fails: the
  cards are. No wick.ts `value` mend.
- 05:35 Timing-only drafter sense: c3 Hard dev200 74/200 (37%) vs 84/200; paired 19/9. Also worse. Both mends dropped
  (variants kept in tune/drafter/variants/); the copy's sim is restored to the branch's. The drafter leaves most new
  cards because the cards are weak in play, as the fixed decks say: fix the cards.
- 05:41 Variant screens (tune/var): wick1 = Spark 4x3, Swarm 2x5, Fireflies 3x3 all, Moth to the Flame Exhaust +3
  Grit; brine1 = Glass 4+6, Hook 3, Squall 4, Shingle 3+1/played, Salt Fog 3. Mid deck (elite, vs base 37.3): Spark
  +5.7 -> +2.5, Swarm +2.7 -> +3.0, Fireflies +7.9 -> +5.6, Moth Flame +4.7 -> -2.3, Glass +1.7 -> -1.5, Hook -1.5 ->
  -4.4; pairs Candle+Swarm -10.3 (2.2), Glass+Lash -6.8 (2.1), Moth Flame+Spark -6.9 (2.2). Route decks at the Act 3
  boss: Brine 6 -> 1 deaths, Salt+Fog 40.5 -> 33.4 HP, Wick 40 -> 36 (still dead). Small hits floor under Shaken
  (x2/3 per hit, rounded down): 1-damage hits deal 0 when the player is Shaken (Organ Ray opens with it).
- 05:42 Wall decomposition (tune/decks/wall30-out.txt, Act 3 boss, 30 a cell): wall 14.1 (1.6) / 8.9 t; +Low Tide x2
  14.5, +Watch x2 14.3, +Ship's Bell x2 11.6, +Bell+Relight 11.0, +Fog Bank x2 13.0 / 9.8 t, +Tallow 16.3, +Drift
  15.2, Long Night for North Star 33.7 / 11.5 t, Barrel 15.7, Tide Clock for North Star 11.3 / 8.2 t, all 9.3 / 12.2 t.
  No single card makes the wall; "all" does. Suspect Long Night + a Shaken source (Shaken never drops). q10 tests it.
- 05:50 Lantern arms (c3 Hard dev[0..100), prefer each lantern): Slow Match 38 (the drafter's own pick), Twin Flint 33
  (-5 [-13.5, +3.5]), Oil Jar 29 (-9), Hot Coals 22 (-16). Slow Match is the best lantern for c3 but Twin Flint is
  inside the noise: a real fork. No change.
- 05:49 Wall, second cut (tune/decks/wall2-out.txt): wall 14.1/8.9 t; Fog Bank x2 + Long Night 16.1/11.3 (longer,
  not safer); + Ship's Bell x2 + Relight x2 12.2/12.2; all new pieces with North Star kept ("all-nonight") 7.1 (0.9)
  / 10.1 t; same with Long Night 9.7/12.1; Ghost Light x2 + Long Night 13.3/8.1. Long Night is not the wall; the
  stack of new defensive pieces is (Ship's Bell + Relight the largest single part). q13: without the Bells, and the
  Bells at cost 3.
- 05:54 Route decks with r2 (wick2 = wick1 + Candle End 3 Grit, Lamp Wick +2 Grit, Plumb 6+5/Grit, Kindle cost 0
  (up: +1); trail1 = Shatter cost 0, Lantern Swing 9): Act 3 boss deaths Wick 40 -> 20 (maxGrit 13.1; at the Energy
  bar of 19), Lamp+Wick 12 -> 6, Ash+Wick 2, Trail 34 -> 30 (still below the bar).
- 05:54 wall3: wall 14.1/8.9; all new pieces (North Star kept) 7.6/10.2; without the Bells 9.7/9.4; Bells + Relight
  only 10.4/9.4. Any added defence makes the old wall safer and longer: the wall's root is that no foe grows over a
  fight (every boss repeats one fixed cycle), so a deck that blocks one cycle blocks them all. Testing a price on long
  fights: the Act 2 and 3 bosses' Low water also gives the boss 2 Grit (q14, "tide").
- Copy's cards.ts now holds round 1: wick2 + brine1 + trail1 + Oil Flask cost 1 / +3 next turn (up +4).
- 05:56 Ship's Bell at cost 3 (up 2): wall + Bells + Relight 10.4 -> 14.7 HP (the old wall's 14.1); the full stack
  7.6 -> 8.0. The Bell's own part of the wall is priced away; added to round 1 in the copy.
- 05:59 Tide +2 (Low water gives the Act 2/3 boss 2 Grit; tune/decks/tide-g2-out.txt, Act 3 boss, as-built cards):
  wall 14.1 -> 20.7 HP, nobell 9.7 -> 12.8, full stack 7.6 -> 8.2; the 4-7 turn decks unchanged within noise. Too
  small to break the full stack. q17: tide +4 with round-1 cards (copy). q15: round 1 whole runs (copy, c3 dev200).
- 06:07 Round 1 decks at the Act 3 boss (copy; tune/decks/tide-r1-g0-out.txt, 30 a cell): Wick 11/30 deaths (was
  40/40), Brine 1, Salt+Fog 0, Fog 10, LAMP 29/30 (was 14/40): Oil Flask at cost 1 kills the Lamp deck. Revert Oil
  Flask to the built face (0 cost, +2 next turn); it is strong (taken 82%) and it is the Lamp route's engine.
- 06:08 Round 1 whole runs (copy, c3 Hard dev200): 71/200 (35.5%) vs pool-as-built 84; paired 23/10 against r1.
  Oil Flask's nerf (c3 takes it 77-82%) and the Brine buffs drafted into decks that end fights before Bleeding pays
  (Shingle taken 68%, Squall 47%; winners hold them less) are the suspects. r2a = r1 with Oil Flask as built; r2b = r2a
  with Brine as built (q18).
- 06:10 Tide +4 on round-1 cards (Low water gives the Act 2/3 boss 4 Grit; tune/decks/tide-r1-g4-out.txt): old wall
  14.1 -> 28.2 HP; full stack 8.5 -> 13.9 / 10.3 t (the old wall's 14.1 / 8.9: no longer safer); without the Bells
  9.7 -> 14.1; the 4-7 turn decks +1 to +4 HP. Taking the tide as 2 x (act - 1) Grit on Low water.
- 06:20 r2a (r1 with Oil Flask as built): 74/200; r1 and r2a share 174 of 200 final decks and differ on 7 seeds: Oil
  Flask's price does not move c3's runs. r2b (r2a with Brine as built): 86/200 (43.0%) = pool as built (84); paired
  r2a/r2b 4/16. The Brine buffs cost c3 twelve runs: it drafted the bigger Bleeding (Shingle 68%, Squall 47%) into
  decks whose fights end before Bleeding pays. Brine as built already passes the route bar (6/40 at the Act 3 boss,
  Salt+Fog 1/40). Decision: Brine stays as built; Oil Flask stays as built.
- 06:22 Prefer arms on the pool as built (tune/arms/prefer1-c3-dev100.txt; c3, dev[0..100), base 38): Ship's Bell
  +10 [+4.1, +15.9] (10/0), Night Watch +4 [+0.1, +7.9], Low Tide +4, Ghost Light +3, Tallow +1, Candle End 0, Moon
  Jar -1, Gutter -1, Oil Flask -2, Nightjar -3, Last Drop -4; all seven "blind strong" forced together +15 [+4.4,
  +25.6] (23/8) = 53. The drafter's blind spot is Ship's Bell (taken on 0 of 60 offers, worth +10 when forced).
- 06:27 r3 = r2b + the rising tide (Low water gives the Act 2 boss 2 Grit, the Act 3 boss 4): c3 Hard dev200 84/200
  (42.0%) vs r2b 86 (paired 4/2): the tide costs the 3-4 turn boss fights nothing measurable. Kept. Ported the tide
  to the worktree (content/index.ts).
