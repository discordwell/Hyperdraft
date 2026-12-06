# discover: the strategy-discovery player (notes)

Branch `yard-meta` (cut from `yard-core2` 2562539f on 2026-12-06). Append-only
working notes. The result is in section "Report" at the end once it exists.

## 2026-12-06 start

Task: a tool, generic to any content package on this engine, that plays a game
nobody explained to it and reports what a strong player would learn. Proven on
a planted synthetic package, then run on Four Dollars Act 1 on Hard.

Read first: `docs/yard/harness/audit-players.md` (methods A to M, tests 1 to 7),
`owner-ledger.md`, `audit-tools.md`, `audit-process.md`.

Baseline measured here before any change (`sim:runs --skill expert --hard
--runs 80 --workers 4`, dev[0..80), content 2562539f): 63 of 80 won Act 1
(79%); 1.10 s a run a thread. Deaths: sorkins_vault 6 of 17, the_ledger_cage 7
of 53, the_roofs 2 of 8 (the three boss variants), one each at
ninth_street_shakedown and wine_cellar. Elite big_sals_back_office is entered
79 times of 80 and never lost. Most fights are won on the case track ("by
symbols"), boss fights last 9 to 10 turns.

Plan:

- `packages/discover` (`@yard/discover`): lab, masks, values, pairs, search,
  between-fight actions, gap, regret, report; `bin/discover.ts`.
- `packages/content-plant`: a generated package with hidden answers.
- No content id or name in `packages/discover`; a test scans for them.

## 2026-12-06: the tool and the planted proof

Built `packages/discover` and `packages/content-plant`.

- Lab unit: HP left as a fight ends, a loss counts minus 40% of max HP. Every
  arm is cached and paired on the same fights and shuffles.
- Events cost nothing measurable (noir elite and boss fights: 290 to 340 ms a
  fight with or without them), so every lab fight records card uses and damage
  by turn.
- First pair measure failed and was replaced. On HP left the planted pair read
  -1.0 [-6.8, 4.9] beyond its two cards while each card alone read +4 and +7:
  the outcome saturates (two cards that each save a fight cannot save it
  twice; the audit saw the same, section 2.2). Pairs are now also read by
  damage a turn, which does not saturate. A pair is flagged when its
  interaction stands more than 3 robust SDs from the other pairs' and its
  interval is above 0, then measured again on held-out shuffles.
- The first plant was too weak to be a combo (source 2 stacks, user 2x3: +3
  beyond). Now: the source gives 3 lasting stacks, the user hits 1 six times.
- Planted proof, six seeds, small budget with 12 working and 16 confirm
  shuffles, 4 workers: all six find the pair, the spend card and the upgrade;
  no decoy is flagged as good. Seeds 1 and 6 also flag a second pair (the
  multi-hit user with the spend card, whose spent text gives the same lasting
  stacks): a real combination the generator did not intend, not a decoy.
  Cost: 6 thread-minutes and 7,360 fights a game (96 s wall on a quiet machine).
- A noir fight in the lab costs about 0.3 thread-seconds. The start deck wins
  1 of 18 elite and boss fights at 50 HP, so on noir the shell cards are read
  in is the reference player's median build, not the start deck (the tool
  picks this itself when the start deck wins under a quarter of the gauntlet).
