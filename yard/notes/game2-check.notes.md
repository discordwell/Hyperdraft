# game2-check notes: the game run checked without trusting it

Progress for `game2-check.md`. Started at b7d74886 (2026-12-04). Scratch tools and outputs in the session scratchpad's
`g2c/`. Labels: measured, inferred, guess.

## Progress

- Read worker.md, BRIEF 1.4, 5.2 to 5.4 (and 5.5 on the main line), rulings 1 to 15 (16 to 21 on the main line),
  encounter-v2 2, 3, 6.6, core2-check, game2-drink, game2-players, the 27 cases' sources.
- Gates at b7d74886 (measured): typecheck clean; test 167 files, 2,999 passed, 1 failed: fight-log.test.ts "lethal left
  standing ... is booked by the fight log" timed out at 5.9 s under load 50 on vitest's default 5 s (it plays two whole
  T2 runs; its siblings that play T2 runs carry 60 s). Passes alone (24 s for the file). Fixed: 60 s timeout.
- street.ts's Dips doc comment says the car barn rewrites to "4 of key or book"; the code and its test say 5.
- Measured: the expert, confirm[0..300) (`g2c/expert-confirm300.txt`): 300 of 300 won, act damage 14.4 [13.4, 15.3];
  ordinary 2,090 fights 85% clean, mean 0.6, P90 3, median 3 turns, 2% one-turn; 10 elite fights in 300 runs; boss 9.8
  HP (P90 20) over a median 9 turns; turns read at Drunk 3+: ordinary 3%, boss 20% (46% of boss fights).
- Rule 129's probe, 300 dev seeds: 0 moved, 0 unmapped, 0 drift (14,776 shuffle, 3,307 pick, 40,610 pool draw, 3,972
  index, 127,779 below rolls). Fewer shuffles a seed than core2-check's (49 against 362) because the greedy bot no longer
  sits 95 turns at Big Sal (it wins 39 of 40 runs in 8 fights each, measured).
- Rule 165 against the engine's own marks (`g2c/odds.ts`, 1,500 run seeds a Drunk, mixed deck): every cell of the
  owner's table inside its 95% interval (e.g. 3: 19.8% miss, 0.0% dead; 4: 19.8 / 20.4; 5: 39.9 / 20.4; 10: 79.9 /
  80.8); the Drunk read is the one set and drops by 1 after.
- Drinking traced in the text game (`g2c/drinktext.txt`): three Gins to Drunk 6 on turn 1, the debuff and the forecast
  ("Next turn reads Drunk 6 ...; then Drunk 5 ..."); turn 2 "This turn's draw was read at Drunk 6", a Cheap Shot marked
  "Miss. Apply 2 Bleeding." played: "Cheap Shot misses.", enemy HP 14 -> 14, Bleeding 2 lands; the dead Cheap Shot in 0
  of 11 end-turn spends; at Drunk 10 every Drink card "cannot play: you refuse another drink at Drunk 10 (rule 81)",
  Hip Flask's free one too; at 9 Hip Flask's first drink stays 9, the next goes to 10.
- Case tracer (`g2c/cases27.ts`, idle / kill / crack on 10 seeds, Regular and Hard+soured): every ordinary case with
  enemies passed by ten upgraded Jabs, every elite and boss still open at turn 41; every wave on its turn told the
  turn before except capped waves that bring nobody.
- Tell and aim preview against arrivals over random play (`g2c/tells.ts`, 40 seeds each case, Regular, Hard, Hard
  soured): no turn with two waves; ifCleared always named who came. Two classes found:
  1. DEFECT (fixed): a wave that brings nobody (rule 55's cap, the Jungle's Goon without fire_unanswered) was narrated
     "More come in." / "The room is cleared: more come in." over an empty doorway (twice in a row in the Jungle).
     protocol narrate.ts says a waveIn only when an arrival follows; test `protocol/test/truth/waves-said.test.ts`
     (fails before: 2 failures, passes after).
  2. Truth gap (design question): the tell is read before your end-of-turn spend, so a step whose on-fill changes the
     board changes who comes untold: the Coal Cellar's Block the chute, filled at the end of the turn of the tell, stops
     the Scene's rat and the wave brings 3 where the tell said 2 (5 of 40 random seeds); Cable Street's Talk Stanley out
     sends him off and a capped class wave with no tell brings 1.
- Hand run 1 (dev 1000007, `g2c/hand/r1.txt` and `.log`), two narration defects found and fixed, each with a test in
  `protocol/test/truth/waves-said.test.ts` that fails before the fix:
  3. DEFECT (fixed): a wave that comes in and a case that closes in one spend named the arrival "Enemy 3 arrives (HP
     16)." (the Jungle, Not a bull filled with beat 2 pre-loaded by held symbols, so no screen ever showed the bull).
     The narrator now names an arrival by its kind from any screen of the step (waiting figures, ifCleared, the tell).
  4. DEFECT (fixed): held symbols placed when a kill opens the next beat were said as a Fill ("Fill: 3 on Out the rag
     chute (3).", the Ledger Cage), and held symbols lost then as "Fill wilds". Now "Held: 3 on ...".
