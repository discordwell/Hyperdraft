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

## 2026-12-06: first noir runs, and what they changed in the tool

Two smoke runs on noir Act 1 Hard at tiny budgets (2 shuffles; then 12 cards
only) to prove the whole loop. They changed the tool:

- A real mid-run build costs 0.7 to 2 thread-seconds a fight here (machine
  load 20 to 37 from other runs), against 0.3 for the start deck. A full noir
  run is hours, not minutes. Budget is the binding limit.
- The start deck wins 17% of the gauntlet, so cards are read in the
  reference's median build (the shell).
- The gauntlet is now at most 2 cases a tier, the ones that cost the reference
  most HP. As chosen from 200 reference runs: sorkins_vault at 54 HP,
  the_roofs at 44, the_school_on_cable_street at 60, twelve_dollars_and_a_watch
  at 65. The elite the reference takes in 99% of runs and never loses is not
  in it.
- "Always take X when legal" was the wrong arm for a day's choice (always Rest
  rests on full health). A kind with sibling kinds of the same action type is
  now forced "instead": taken whenever the reference picked a sibling and it
  is legal. Mirrored kinds (take a card, skip a card) run once.
- A bug: an action literal that is also a key of a content table read as a
  content entry (the day-off literal for the shop is a key of the economy).
  Content tables are now only records whose entries carry their own key as
  `id`. Caught by the smoke report, covered by `runs.test.ts`.
- The reference's runs hold at most 2 upgrades (90th percentile), because it
  Studies on a third of its days off. Bounding the search by the reference
  alone would hide what a player who always Studies or takes every elite can
  build. Bounds are now a union: one set for each way of spending a run that
  was played (the forced arms), and each best build says which runs reach it.
- Uses are read three ways (play, spent text, marks) with a best use.
- The pilot: every number of its leaf is doubled and halved on the best build
  and the shell; kept moves are confirmed together on held-out fights; a
  ladder (greedy, the pilot, twice the search, rollouts) is read on the same
  fights; regret is measured for the pilot and, if a refit is adopted, for the
  pilot before it. The regret judge also tries the pilot's own plays with
  other spends, because the search's leaf picks one spend a plan by its own
  prices.
- `pnpm discover:look` reads single claims of a report on fresh shuffles.

Planted proof after all of that: seeds 2 and 5 pass with fights given; seed 3
passes with whole runs (fights and bounds from the reference's runs).

## 2026-12-06 evening: the noir run, and the machine

The machine was loaded by other runs all evening (load average 100 to 380 on
16 cores; headless browsers and 8-worker sims from other sessions). At its
worst this run played 8 fights in 90 seconds. Three changes to the tool came
from that, and all three are worth keeping:

- **A disk cache** (`src/cache.ts`): every fight, harvest chunk and regret job
  is kept in `cache.jsonl` in the out folder, keyed by the game's content hash
  and everything that decides the result. A stopped run started again replays
  from disk (the planted game: 94 s the first time, 0.3 s the second), and a
  larger budget plays only what is new.
- **Stage snapshots**: each stage writes what it found to `stages/NN-name.json`
  as it ends.
- **First things first**: the shell-level findings are confirmed before the
  search, the horizon stage runs right after it, and the pilot refit and the
  regret are a second pass (`--set refit=0 --set regret=0` first).

Other changes from reading the first results:

- Fights of a real build cost far more than the start deck's: the shell 0.7
  thread-seconds, with a relic that makes every spent card its own choice 1.5
  to 1.9, with eight draw cards 1.2 (all under load). The search's builds
  are the slowest. Budget knobs `neighbours` and `neighbourRelics` limit how
  many cards and relics are read inside the best build.
- A claim its held-out fights leave open (mean on its side, interval across
  zero) gets twice the held-out fights, twice at most. The Spit claim was
  +3.2 [-0.1, 6.5] on 32 held-out fights and +4.8 [2.3, 7.4] on 64.
- The horizon stage (`src/later.ts`): the best build on Act 1's own fights is
  a Block engine that outlasts them in 15 turns. An act's own fights cannot
  say what a later act needs, so mechanics (by tag) and a short build search
  are read again with every enemy's HP times 1.5.
