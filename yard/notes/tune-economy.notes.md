# tune-economy: the mid check's defects, then the economy (retuning step 4)

Task (2026-12-06): fix what the mid check (tune-midcheck.md) found in the game (T1, B2, the small text points, the
coverage gate), then step 4: the heal after a case and after the boss, the valve (Study, Rest, the Fence) measured
for the expert first with the refit run policy and bench-aware labels, then the whole act on 200 confirm seeds at
every preset with the leaving builds and their bench scores. Labels: measured, inferred, guess.

Scratch: `yard/packages/sim/out/te/` (git-ignored).

## Progress

- 07:41 start. Merged hyperdraft-yard-design-64a80661: already up to date (bb7ab4f5). rulings.md identical to the
  main line's. Load 32-98 on 16 cores (other projects).
- 07:46 the mid check's text defects fixed (0ac03cde), a regression test each that fails without its fix:
  T1 (observe tells a step swap only when it changes the actor's action given the swaps in force, intents.ts
  `stepSwapChanges`; the wiki opens a boss case with every flag but those that choose an earlier boss case, so the Cage
  and the Vault keep their swap clause and the Roofs says "When it fills, every Debtor flees."); an enemy that comes in
  during a play "intends X" rather than "changes its intent"; rule 146's roll skips names the encounter has shown,
  defeated or fled (the bible's sentence says so, number kept); the text game takes "the Ragman's yard man (Mugger) 4";
  Big Sal's lead and hook say one of his boys. Trace: outcomes and action counts identical in all 101 items, digests
  re-recorded (content and names).
- 07:50-08:05 B2 (the drunk lock). Probe `--eval drunkLater=0.9`, dev[0..300) paired (`out/te/b2-*.txt`, measured):
  expert every elite: won 294 / 294, act damage +0.1 [-0.1, 0.3]; mid (own route): won +1.0 [-1.2, 3.2] points, act
  damage +0.4 [-0.2, 0.9]. Fights with 3+ turns read at Drunk 6+ (`out/te/drunkab.ts`): mid 12 -> 8 (lost in them 5 ->
  1), expert every elite 9 -> 4 (0 lost either way). Replaying seed 2007570 to Twelve Dollars and asking each turn's
  decision of both weights (`out/te/drunkseed.ts`): the first divergence is turn 4 at Drunk 5, where 0.7 spends its 3
  energy on Gumshoe and Rough Up, draws Absinthe with Case File and drinks it (to 7) for three cards it cannot play; 0.9
  plays Rough Up, Case File and Duck. At Drunk 8-9 both still drink Shot of Rye and Absinthe for clean draws (rule
  169), which is a choice the deck was built for, not a defect. Kept 0.9 (eval.ts, dated comment); behaviour test
  drunk.test.ts "T2 does not drink for cards it cannot use" on that turn-4 state (fixture
  test/fixtures/drunk-lock-turn4.json), failing at 0.7. B2 is small: 2 of 2,399 expert fights in the mid check, so no
  run-level number of the expert moves; trace re-recorded (play changed).

## Step 1a: the heal after a case (measured; dev[0..300), the expert, content 6eb2895b, not refit: a probe)

| table, heal | won | act damage | HP as the boss starts / after | Rest a run (share of days off) | boss deaths |
|---|---|---|---|---|---|
| trunk, 5 | 300 | 45.6 | 64.7 / 49.7 | 0.10 (2.5%) | 0 |
| trunk, 3 | 296 | 47.0 | 60.9 / 45.1 | 0.32 (8%) | 4 |
| trunk, 2 | 300 | 48.3 | 58.7 / 42.0 | 0.54 (13.5%) | 0 |
| elite-bench, 5 | 288 (96.0%) | 53.1 | 55.2 / 43.7 | 0.00 | 3 |
| elite-bench, 3 | 286 (95.3%) | 53.3 | 46.1 / 34.9 | 0.00 | 8 |
| elite-bench, 2 | 283 (94.3%) | 52.4 | 41.5 / 30.5 | 0.00 | 10 |

- Paired, trunk 2 against 5: survival +0.0, act damage +2.8 [1.6, 3.9], Rest +0.4 [0.4, 0.5] a run, Study -0.4. The trunk
  table rests when hurt (its rest weight is held at the prior's 63 a missing fraction), so its HP at the boss falls only
  6. elite-bench (the bench-aware refit of tune-fights) never rests at any heal (restBase -5.8: a Rest scores at most
  63.3 x 0.3 - 5.8 = 13.2, a Study about 20): at heal 2 it starts the boss at 41.5 HP and the boss kills 10 of 300,
  the largest share of its 17 deaths, which is the shape the rulings ask for.
- Why the expert never needed Rest (inferred from the rows): its ordinary case cost a mean of 4.4 HP (trunk) or 3.2
  (elite-bench) and the heal after it was 5, so ordinary cases cost nothing over the act; only the elites' 15 HP were
  ever missing, and Study (two upgrades, about 3 bench points a fight) beat Rest's 21 HP at every health the expert held.
- Chosen: 2 (Hard 1), the low end of the rulings' 2 or 3: a bad ordinary fight (11+ HP, one in ten) is still 9 or more
  short at the next case, and the act's ordinary fights now bleed the expert 1 to 2.5 HP a case. Provisional (final with
  Acts 2 and 3); rule 96 and 133 reworded, numbers kept; the bible's 7.3 example and four wiki examples follow.
  Tests that read 5 now read 2; four that pinned seeds found again by a finder (harness-books: 1000164 chained boss,
  1000010 greedy won); trace re-recorded.
- 08:13 refit started on a snapshot of this content (`out/te/snaps/fit1`, `out/te/fit1`): `sim:fit --runs 30,15
  --rounds 2 --policy elite-bench --build-value build-value-paired.json --bench-acts 1 --hold ""` (rest and restLow
  fitted, not held: at heal 2 the labels hold hurt board days). Round 1 is 570 label jobs; about 2.5 h at load 100-170.
