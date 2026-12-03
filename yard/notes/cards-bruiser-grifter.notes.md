# cards-bruiser-grifter notes

- 2026-12-03: started. Bible part 4 sections 1 and 3. Samples already in src/cards/rewards.ts (not duplicated):
  Bruiser: Flurry, Haymaker, Knuckle Up, Dutch Courage. Grifter: Bluff, Mark, Every Angle, Con Artist.
- To write: Bruiser 9 (spit_on_your_hands, sucker_punch, combination, iron_jaw, mean_drunk, low_blow, throw_him_out, bad_temper, back_alley_rules);
  Grifter 9 (get_under_his_skin, cheap_shot, talk_him_down, cold_feet, twist_the_knife, mutual_friend, loose_lips, the_long_con, everybody_freeze).
- Wrote src/cards/bruiser.ts (bruiserCards, 9) and src/cards/grifter.ts (grifterCards, 9). Not wired into index.ts (integrator).
- Engine text matches the bible table exactly for all 18 cards, base and upgraded: no wording differences.
- test/cards-bruiser-grifter.test.ts: 72 tests pass (tables + slot lint + per-card behaviour, both branches of every condition).
- Mutation check: Twist the Knife threshold 4->3 fails 3 tests; Bad Temper without by:"enemy" makes the run fail (trigger loop).
- tsc clean for my files (only error in the shared test typecheck is cards-legwork-fixer.test.ts:221, another worker's).
