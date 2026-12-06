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
