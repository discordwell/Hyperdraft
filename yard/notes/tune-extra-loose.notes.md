# tune-extra-loose: the switch between named tunings, and extra loose

Task (2026-12-07; BRIEF 5.11: "make it loose, and then I want you to additionally go and make it extra loose. And let me
play both"): (1) one source tree carries named tunings (overrides on numbers, costs, caps, rarities, economy and
enemy sizes; never a fork of the card list or of the rules' structure), chosen as a run starts and written in its
state; the sim, the text game and the client build each select one; default loose. (2) Extra loose: a visible step
further than loose. (3) Measure both, Hard first with the strongest line, Regular after. Labels: measured, inferred,
guess.

## Progress

- start: merged hyperdraft-yard-design-64a80661 (41183b6a, two process files). rulings.md identical to the main
  line's. owner-late-notes.md read (5.14 items; the maintainer's 2026-12-07 discover findings: spending Spit is the
  card, an upgrade is worth ~15 points on Hard, a Block engine outlasts every Act 1 fight and long fights need teeth,
  Grit x multi-hits barely multiplies in Act 1, the turn-search pilot is itself a limit).
- the switch built (unit 1): core `tunings.ts` (NamedTuning: name, title, about, `sets` of content path -> value; a
  value replaces a leaf of the same kind, so a tuning cannot fork the card list or the rules' structure;
  `withNamedTuning` memoized one Game a name; `gameForRun`); `Game.tunings`/`Game.tuningName`; `RunState.tuning`
  (absent for the default, so a loose state serializes as before: trace 101 items identical); `RunSetup.tuning` (the
  new-run action's field); `RunView.tuning {name, title, isDefault}`. content-noir: LOOSE (sets nothing) and
  EXTRA_LOOSE. Selected by: sim `--tuning NAME` (a bare name; `path=value` stays an override) -> `Overrides.named`;
  `GameRef.tuning` for jobs without overrides (trace, frames); text game `pnpm play --tuning NAME`, `play:session new
  --tuning NAME` (SessionMeta.tuning; replay re-derives the game); `game:soak --tuning NAME` (YARD_TUNING for the slow
  tests, `--tuning` for the census, the trace against `digest.<NAME>.txt`); `game:frames --tuning NAME` ->
  `loops/frames.<NAME>.jsonl`; wiki `--tuning NAME`, every page's footer names the tuning, a Tunings page lists every
  difference with card and relic text under each. Client ask written (build default VITE_YARD_TUNING, new-run choice,
  the top bar). Tests: content-noir tunings.test.ts, sim pools.test.ts, players session.test.ts. `pnpm game` ok.
- What a tuning may change, found while designing: the numbered rules state the economy (rule 96 heals 5, 100 the
  gold, 110 Study's 2 and Rest's 30%, 123 the offers and odds, 124 pity, 127 prices, 133 Hard's heals) and the status
  factors (74 Exposed 50%, 75 Shaken a third; protocol's status notes too), as fixed text in rules.json, which the wiki
  and the client's glossary read. A tuning that moved one of them would make a rule's text lie under it. So extra loose
  moves only numbers the game prints from its data (card faces, rarities, relics, enemies), each read correctly under
  either tuning (`out/xl/diff.ts` prints both texts). A tuning of the economy needs the rules to read their numbers
  from the game first (Open).
- Extra loose v1 (cards and relics only, 117 paths): the Demon Forms uncommon (offered before the boss), Bad Temper
  +3/+4, The Long Con 4, Dead to Rights +2, On the Payroll 1/0, Airtight Case 3+3, Method 3; multi-hits hit more
  (Flurry 4 times, Sucker Punch 3, Bar Brawl 3); cash-ins per Grit/Bleeding/scry/status up; every starter's upgraded
  face more (Study); Brass Knuckles 2, Lead Pipe 2, Calling Card 2, Switchblade 3, Field Glasses 3.
- Probe x0 (measured; the shipped table, the expert, Hard, dev[0..300), paired with tune-cards' loose fin): won 99.7%
  (+6.0 [3.2, 8.8]), act damage 40.8 (-13.1 [-15.4, -10.8]); ordinary 3.3 turns 4.0 HP (as loose: the starter decides
  them); elites 5.0 turns 6.1 HP (loose 7.7 / 13.4); boss 7.4 turns 9.7 HP (11.6 / 14.0), best turn 60/109/178 (loose
  39/59/145).
- Growth probes, HP only (measured, same pairing): g1 elites x1.3 and the Ragman 230: won 99.7%, act damage 46.6, elites
  6.2 t / 8.3 HP, boss 8.7 t / 12.4 HP. g2 elites x1.5, Ragman 260: won 99.0%, 49.9, elites 6.8 / 9.5, boss 9.3 / 14.3.
  HP alone lengthens the fights and never threatens: a built deck outlasts them (the maintainer's discover finding 3).
  Disproved as the growth by itself; next, teeth that grow with a long fight (enemy Grit) beside the HP.
- Growth probes with teeth (measured, same pairing; teeth = Big Sal's Shakedown 10 and Count the Money 3 Grit, the
  Professor's Rap 10 and Hold Forth 3 Grit, the Peacoat's Two Swings 6x2 and Laugh It Off 2 Grit, the Ragman's Hooked
  Pole 12, Call in a Debt 2 Grit, Count It Twice 8x2 and 2 Grit): g3 with g1's HP: won 94.0% (+0.3 [-3.3, 4.0]
  against loose), act damage 55.1, elites 6.2 t / 11.8 HP, boss 8.6 t / 16.4 HP, the boss 13 of 18 deaths. g4 with
  HP x1.45 (Sal 72, Peacoat 70, Professor 90, Ragman 250): won 93.3% (-0.3 [-4.0, 3.3]), act damage 57.1 (+3.2 [0.8,
  5.7]), elites 6.6 / 11.6, boss 9.1 / 18.6, the boss 17 of 20 deaths. Both in every elite and boss band on the
  loose-fitted table; g4 built (it leaves room for the refit, which plays extra loose better). Lint 1 (a deck of one
  symbol, 5 attacks of 6 and 5 guards of 5, closes every case) is loose's lint: its deck does not grow with a tuning,
  and extra loose's boss and Peacoat are past its edge on purpose (Open 1 of tune-cards asked whether to relax it for
  the boss; extra loose is where that is tried). Lints 3, 12, 13 (a tuning's reading) and 22 run on every tuning
  (content-noir tunings.test.ts).
- 03:00 the refit for extra loose started (`sim:fit --hard --tuning extra-loose --runs 40 --rounds 1 --build-value
  out/tc/build-value.json --bench-acts 1 --dir out/xl/fit`): extra loose moves what every changed card and relic is
  worth, and the expert must draft by extra loose's values, not loose's. The build model is loose's (tc; a build model
  on extra loose's builds would cost another bench round): it reads an extra-loose card at its loose worth, so the
  labels' look past Act 1 undervalues the changed cards a little (inferred). Bots under a named tuning play that
  tuning's own table when `policy/run-policy.<name>.json` exists (sim task.ts tableOf).
- 03:05 the first cases (measured, `out/xl/early.py`, fights by day): with g4, days 1-4 ordinary fights dealt 11.8 a turn
  (loose 10.8), best turn P90 24 (19): barely apart. The starter and the cold open decide the first two cases, and
  their base faces stay as written (the cold open is the owner's encounter). So the refit stopped (20 labels in) and
  extra loose v2 pushed the first divergences harder: every starter's upgraded face jumps (Jab+ 12, Duck+ 10, Rough Up+
  14 and 3 Exposed, Snoop+ Scry 5 and draw 2, Sweet Talk+ 5, Case File+ draw 3, Gumshoe+ 8/7), Spit on Your Hands 7
  (10), Cheap Shot 6 (9). x2a (v2, g4's growth): won 93.0% (-0.7 [-4.5, 3.1] against loose), act damage 55.4;
  elites 6.0 t / 10.9 HP; boss 8.5 t / 18.2 HP, best turn 69/135/192; days 5-8 elites dealt 21 a turn (loose 14),
  days 9-12 ordinary fights 19 a turn (13) for 3.3 HP (3.8).
- Probe x2b, ordinary enemies x1.15 (not the rats: the cold open is the owner's): won 89.0% (-4.0 [-8.1, 0.1] against
  x2a), ordinary 4.5 HP, clean 31%, days 1-4 ordinary 4.2 HP (3.7). Disproved for extra loose: it makes the first cases
  harder in the tuning meant to feel looser; a built deck should pay less in late ordinary fights, as x2a's does.
- 03:08 the refit restarted on v2 (the same command, a fresh dir).
- The wiki under extra loose fails its own worked examples (48 of 58 pass: they check loose's numbers, as Shakedown 12
  and Bleeding 4 do), so the wiki stays loose's: `wiki:build --tuning` is removed again; every page's footer says the
  numbers are loose's and links the Tunings page, which lists every number extra loose changes (cards and relics in
  the text each prints, enemies' HP and changed intents).
- 05:04 the refit finished (785 labels, 6,963 s; held-out decisions lost 47.7 HP of act-and-bench value against the
  start table's 49.0: cards 60.4 against 73.6, the board days 41.0 against 34.4, lambda 1000). Played on extra loose
  (x2r, paired with x2a on dev[0..300), Hard): won 88.3% against the shipped table's 93.0% (-4.7 [-9.3, -0.1]),
  elites 7.9 turns (6.0), the boss 11.0 (8.5), 15 deaths at Big Sal's office. Measured: the refit table is the weaker
  player on extra loose, so it is not installed, and extra loose is measured with the shipped table (the strongest
  expert found for it). The per-tuning table code (bots play `policy/run-policy.<name>.json` when present) went out
  with it: nothing would use it. Inferred why: loose's build model reads every extra-loose card at its loose worth,
  and 40 runs' labels are too few to move the board days (Open).
- v3: the window's 3 at 2 on Eyes Open, Case Board, Telegraphed and Flashlight (legwork's identity, not a cap for
  safety: one Snoop opens it). The measuring battery runs on v3 with the shipped table (`out/xl/after.sh`).
- 05:27 the battery on v3 (measured, the shipped table, Hard, dev[0..300)): the expert 93.0% (-0.7 [-4.5, 3.1] against
  loose), but every committed line fell further behind it than on loose: the owner's deck 83.7% (-9.3 [-14.4, -4.3]
  against the expert; loose -2.7), the forced bruiser 77.0% (-16.0), grifter 85.7% (-7.3), fixer 85.3% (-7.7), scholar
  77.3% (-15.7), legwork 55.0% (-38.0). They kill the Ragman sooner than the expert (7.3-8.4 turns against 8.5) and pay
  more for it (24-27 HP against 18.3): the boss's raised hits land on decks with less Block, so the growth punished the
  bold builds and spared the cautious one, the opposite of BRIEF 5.10's "a deck that never built falls behind". The
  battery stopped there (its fight-only and bench parts would read stale content). Next: teeth that punish a long
  fight only (enemy Grit), the hits back at loose's.
- Teeth probes on three bracketing lines (measured, the shipped table, Hard, dev[0..300); `out/xl/lines.sh`):

  | growth | expert | forced bruiser | owner's deck | expert's boss t / HP | owner's boss t / HP |
  |---|---|---|---|---|---|
  | loose (tc fin, for reference) | 93.7% | 88.3% (-5.3) | 91.0% (-2.7) | 11.6 / 14.0 | 9.2 / 18.3 |
  | v3: HP x1.45 and 250, hits and Grit up | 93.0% | 77.0% (-16.0) | 83.7% (-9.3) | 8.5 / 18.3 | 8.4 / 24.9 |
  | v4a: hits back at loose's, Grit up as v3 | 97.3% | 88.0% | 90.3% | 8.5 / 14.3 | 8.5 / 20.5 |
  | v4b: v4a, elites' Grit 4/4/3, the Ragman's 3/3 | 94.7% | 86.3% (-8.4) | 85.3% (-9.4) | 8.5 / 14.5 | 8.5 / 22.4 |
  | **v5**: v4a's elites with Grit 4/4/3, the Ragman 220 with Grit 2/2 | 96.3% | 90.3% (-6.0 [-9.9, -2.1]) | 93.0% (-3.3 [-6.8, 0.1]) | 7.9 / 12.1 | 8.0 / 17.9 |

  Raised hits punish decks with less Block whatever their speed; Grit teeth punish length, but the turn gap between the
  fast and the slow lines at the boss is about one turn, so teeth alone cannot part them; the Ragman's HP moves every
  line together. v5 is built: the committed lines sit at loose's gaps behind the expert (the bold lines are not
  punished), the owner's deck inside the boss band (8.0 turns, 17.9 HP), the expert a little easy (96.3%, the boss
  12.1 HP, under the 15-22 band): the expert's Block-and-draw build is the cautious deck the growth cannot reach
  without reaching the bold ones first (Open).
- 05:45 the battery on v5 (`out/xl/after2.sh`; suffix x2).

## 1. The switch

One source tree, named tunings (core `tunings.ts`; DESIGN.md 2.2): a `NamedTuning` is a name, a title, a sentence and a
map of dotted content paths to values. A value replaces a leaf of the same kind (number, word, yes-or-no, list of
numbers or words) and must change it (`tuningFaults`), so a tuning moves a cost, an amount, a rarity, a condition or an
enemy's HP and cannot fork the card list or the rules' structure. `Game.tunings` holds the content as written (the
default's) and the list; `withNamedTuning(game, name)` gives one memoized Game a name. Generic: the next game lists its
tunings beside its content the same way (`noirTunings(content)` in content-noir).

- **Written in the run's state**: `RunState.tuning` (absent for the default, so a loose state is byte for byte as
  before: the trace held identical, 101 items), and the state's `contentHash` is the tuned content's, so a save or a
  replay of the other tuning is refused by the checks already there. `gameForRun(game, state.run)` gives the game a
  saved or replayed state plays under.
- **Selected by**: the new-run action's field `RunSetup.tuning` (core `newRun`); every sim tool's `--tuning NAME` (a
  bare name; `--tuning path=value` stays a number override) through `Overrides.named`, and `GameRef.tuning` for jobs
  with no overrides (the trace, the frames); the text game's `pnpm play --tuning NAME` and `play:session new --tuning
  NAME` (`SessionMeta.tuning`, replayed under it); `pnpm game:soak --tuning NAME` (YARD_TUNING for the slow tests, the
  census under it, the trace against `test/trace/digest.<NAME>.txt`); `pnpm game:frames --tuning NAME` (writes
  `loops/frames.<NAME>.jsonl`). The client build: `VITE_YARD_TUNING` as a build default and a choice on the new-run
  screen, the title on the run bar (`RunView.tuning`), in gameplay-client-asks.md.
- **The wiki** is loose's (its worked examples check loose's numbers): every page's footer says so and links the
  Tunings page, which lists every number extra loose changes, cards and relics in the text each prints.
- **What a tuning may not touch here**: the numbered rules state the economy (heals, gold, Study's 2, the offers and
  their odds, pity, prices) and the status factors (Exposed 50%, Shaken a third) as text; a tuning that moved one would
  make that rule lie under it. Extra loose moves only numbers the game prints from its data.
- Tests: content-noir `tunings.test.ts` (each tuning applies; extra loose's numbers are in its content and its text;
  one game a name; structure refused; a run records and replays its tuning; the default writes nothing new; lints 3,
  12, 13 and 22 on every tuning), sim `pools.test.ts` (`--tuning NAME` with overrides on top; a worker loads the
  ref's tuning), players `session.test.ts` (a session under a tuning records, plays and replays under it).

## 2. Extra loose: every difference from loose

Loose a step further the same way, on purpose and visibly: each deck's power (its Demon Form) uncommon, so it is offered
before the boss, and growing faster; multi-hits that hit more often, so Grit multiplies them (the owner's own line);
cash-ins that pay more for each Grit, Bleeding, scry or status; Study's upgrades that jump (every starter's upgraded
face); relics that feed a system feed it more; the window's 3 at 2 where it is legwork's identity, and two Exhausts
opened where a turn still ends (Knuckle Up+, Throw the Book+); and the elites and the Ragman grown again with teeth only a
long fight brings. 141 paths, 59 things, every one printed by the game from its data (`out/xl/table.ts` wrote this
table; the wiki's Tunings page is the same list). Format: cost: text / up cost: text.

| thing | loose | extra loose |
|---|---|---|
| Jab (starter, starter) | 1: Deal 6 damage. / up 1: Deal 9 damage. | 1: Deal 6 damage. / up 1: Deal 12 damage. |
| Duck (starter, starter) | 1: Gain 5 Block. / up 1: Gain 8 Block. | 1: Gain 5 Block. / up 1: Gain 10 Block. |
| Rough Up (starter, starter) | 2: Deal 9 damage. Apply 1 Exposed. / up 2: Deal 11 damage. Apply 2 Exposed. | 2: Deal 9 damage. Apply 1 Exposed. / up 2: Deal 14 damage. Apply 3 Exposed. |
| Snoop (starter, starter) | 1: Scry 3. Draw 1 card. / up 1: Scry 4. Draw 1 card. | 1: Scry 3. Draw 1 card. / up 1: Scry 5. Draw 2 cards. |
| Sweet Talk (starter, starter) | 1: Apply 2 Shaken. / up 1: Apply 3 Shaken. | 1: Apply 2 Shaken. / up 1: Apply 5 Shaken. |
| Case File (starter, starter) | 1: Draw 2 cards. / up 0: Draw 2 cards. | 1: Draw 2 cards. / up 0: Draw 3 cards. |
| Gumshoe (starter, starter) | 1: Deal 4 damage. Gain 4 Block. / up 1: Deal 6 damage. Gain 6 Block. | 1: Deal 4 damage. Gain 4 Block. / up 1: Deal 8 damage. Gain 7 Block. |
| Bad Temper (bruiser, rare -> **uncommon**) | 2: At the start of your turn, gain 2 Grit. / up 2: At the start of your turn, gain 3 Grit. | 2: At the start of your turn, gain 3 Grit. / up 2: At the start of your turn, gain 4 Grit. |
| Spit on Your Hands (bruiser, common) | 1: Deal 5 damage. Spent: gain 1 Grit. / up 1: Deal 8 damage. Spent: gain 1 Grit. | 1: Deal 7 damage. Spent: gain 1 Grit. / up 1: Deal 10 damage. Spent: gain 1 Grit. |
| Flurry (bruiser, common) | 1: Deal 3 damage 3 times. / up 1: Deal 4 damage 3 times. | 1: Deal 3 damage 4 times. / up 1: Deal 4 damage 4 times. |
| Sucker Punch (bruiser, common) | 1: Apply 1 Exposed. Deal 3 damage twice. / up 1: Apply 2 Exposed. Deal 3 damage twice. | 1: Apply 1 Exposed. Deal 3 damage 3 times. / up 1: Apply 2 Exposed. Deal 3 damage 3 times. |
| Haymaker (bruiser, common) | 2: Deal 15 damage, plus 2 for each Grit you have. Spent: gain 1 Grit. / up 2: Deal 20 damage, plus 4 for each Grit you have. Spent: gain 1 Grit. | 2: Deal 15 damage, plus 3 for each Grit you have. Spent: gain 1 Grit. / up 2: Deal 20 damage, plus 5 for each Grit you have. Spent: gain 1 Grit. |
| Knuckle Up (bruiser, uncommon) | 1: Gain 2 Grit. Exhaust. / up 1: Gain 3 Grit. Exhaust. | 1: Gain 3 Grit. Exhaust. / up 1: Gain 4 Grit. |
| Combination (bruiser, uncommon) | 1: Deal 4 damage once for each card you played this turn. / up 1: Deal 5 damage once for each card you played this turn. | 1: Deal 5 damage once for each card you played this turn. / up 1: Deal 6 damage once for each card you played this turn. |
| Iron Jaw (bruiser, uncommon) | 1: Gain 4 Block, plus 2 for each Grit you have. / up 1: Gain 6 Block, plus 3 for each Grit you have. | 1: Gain 4 Block, plus 3 for each Grit you have. / up 1: Gain 6 Block, plus 4 for each Grit you have. |
| Mean Drunk (bruiser, uncommon) | 1: Whenever you play a Drink card, gain 1 Grit. / up 0: Whenever you play a Drink card, gain 1 Grit. | 1: Whenever you play a Drink card, gain 2 Grit. / up 0: Whenever you play a Drink card, gain 2 Grit. |
| Low Blow (bruiser, uncommon) | 1: Deal 4 damage. Apply Exposed equal to your Grit. / up 1: Deal 7 damage. Apply Exposed equal to your Grit. | 1: Deal 6 damage. Apply Exposed equal to your Grit. / up 1: Deal 9 damage. Apply Exposed equal to your Grit. |
| Throw Him Out (bruiser, uncommon) | 2: Deal 12 damage. If this defeats the target, deal 8 damage to all enemies and Fill 1. / up 2: Deal 16 damage. If this defeats the target, deal 10 damage to all enemies and Fill 1. | 2: Deal 14 damage. If this defeats the target, deal 10 damage to all enemies and Fill 1. / up 2: Deal 18 damage. If this defeats the target, deal 14 damage to all enemies and Fill 1. |
| Dutch Courage (bruiser, rare) | 0: Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust. / up 0: Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Gain 1 energy. Exhaust. | 0: Gain 2 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust. / up 0: Gain 3 Grit, plus 1 for each Drunk you have. Double your Grit. Gain 1 energy. Exhaust. |
| The Long Con (grifter, rare -> **uncommon**) | 1: At the start of your turn, apply 3 Bleeding to all enemies. / up 0: At the start of your turn, apply 3 Bleeding to all enemies. | 1: At the start of your turn, apply 4 Bleeding to all enemies. / up 0: At the start of your turn, apply 4 Bleeding to all enemies. |
| Cheap Shot (grifter, common) | 1: Deal 5 damage. Apply 2 Bleeding. / up 1: Deal 7 damage. Apply 3 Bleeding. | 1: Deal 6 damage. Apply 3 Bleeding. / up 1: Deal 9 damage. Apply 4 Bleeding. |
| Mark (grifter, uncommon) | 1: Apply 4 Bleeding. / up 1: Apply 6 Bleeding. | 1: Apply 5 Bleeding. / up 1: Apply 8 Bleeding. |
| Twist the Knife (grifter, uncommon) | 1: Apply 2 Bleeding. Deal 4 damage, plus 2 for each Bleeding on the target. / up 1: Apply 3 Bleeding. Deal 4 damage, plus 3 for each Bleeding on the target. | 1: Apply 3 Bleeding. Deal 4 damage, plus 3 for each Bleeding on the target. / up 1: Apply 4 Bleeding. Deal 4 damage, plus 4 for each Bleeding on the target. |
| Rub Salt In (grifter, uncommon) | 1: Apply 2 Bleeding. Double the target's Bleeding. Exhaust. / up 1: Apply 2 Bleeding to all enemies. Double each enemy's Bleeding. Exhaust. | 1: Apply 3 Bleeding. Double the target's Bleeding. Exhaust. / up 1: Apply 3 Bleeding to all enemies. Double each enemy's Bleeding. Exhaust. |
| Every Angle (grifter, uncommon) | 1: Deal 4 damage, plus 4 for each different status on the target. / up 1: Deal 5 damage, plus 5 for each different status on the target. | 1: Deal 5 damage, plus 5 for each different status on the target. / up 1: Deal 6 damage, plus 6 for each different status on the target. |
| Mutual Friend (grifter, uncommon) | 1: Apply 1 Exposed, 1 Shaken and 1 Bleeding. / up 1: Apply 2 Exposed, 2 Shaken and 2 Bleeding. | 1: Apply 2 Exposed, 1 Shaken and 2 Bleeding. / up 1: Apply 3 Exposed, 2 Shaken and 3 Bleeding. |
| Get Under His Skin (grifter, common) | 1: Apply 2 Exposed and 1 Shaken. / up 1: Apply 3 Exposed and 2 Shaken. | 1: Apply 3 Exposed and 1 Shaken. / up 1: Apply 4 Exposed and 2 Shaken. |
| Con Artist (grifter, rare) | 1: Whenever you apply a status to an enemy, deal 4 damage to it. / up 0: Whenever you apply a status to an enemy, deal 4 damage to it. | 1: Whenever you apply a status to an enemy, deal 5 damage to it. / up 0: Whenever you apply a status to an enemy, deal 5 damage to it. |
| Dead to Rights (legwork, rare -> **uncommon**) | 1: Whenever you scry, gain 1 Grit. / up 0: Whenever you scry, gain 1 Grit. | 1: Whenever you scry, gain 2 Grit. / up 0: Whenever you scry, gain 2 Grit. |
| Paper Trail (legwork, uncommon) | 1: Deal 3 damage, plus 1 for each card you have scried this encounter. / up 1: Deal 3 damage, plus 2 for each card you have scried this encounter. | 1: Deal 3 damage, plus 2 for each card you have scried this encounter. / up 1: Deal 3 damage, plus 3 for each card you have scried this encounter. |
| Shoe Leather (legwork, common) | 1: Deal 5 damage. Scry 2. / up 1: Deal 7 damage. Scry 3. | 1: Deal 7 damage. Scry 2. / up 1: Deal 9 damage. Scry 3. |
| Dragnet (legwork, uncommon) | 2: Deal 4 damage to all enemies. Scry 3. / up 2: Deal 6 damage to all enemies. Scry 4. | 2: Deal 5 damage to all enemies. Scry 3. / up 2: Deal 7 damage to all enemies. Scry 4. |
| Eyes Open (legwork, uncommon) | 1: Scry 3. If your window holds 3 or more cards, gain 1 energy. / up 1: Scry 4. If your window holds 3 or more cards, gain 1 energy. | 1: Scry 3. If your window holds 2 or more cards, gain 1 energy. / up 1: Scry 4. If your window holds 2 or more cards, gain 1 energy. |
| Case Board (legwork, rare) | 2: If your window holds 3 or more cards, your spend limit is 1 higher. / up 1: If your window holds 3 or more cards, your spend limit is 1 higher. | 2: If your window holds 2 or more cards, your spend limit is 1 higher. / up 1: If your window holds 2 or more cards, your spend limit is 1 higher. |
| Telegraphed (bridge, uncommon) | 2: Deal 4 damage twice. If your window holds 3 or more cards, deal 4 damage twice. / up 2: Deal 5 damage twice. If your window holds 3 or more cards, deal 5 damage twice. | 2: Deal 5 damage twice. If your window holds 2 or more cards, deal 5 damage twice. / up 2: Deal 6 damage twice. If your window holds 2 or more cards, deal 6 damage twice. |
| Flashlight (relic) | At the end of your turn, if your window holds 3 or more cards, next turn, gain 1 energy. | At the end of your turn, if your window holds 2 or more cards, next turn, gain 1 energy. |
| Stakeout (legwork, common) | 1: Gain 3 Block, plus 1 for each card in your window. / up 1: Gain 4 Block, plus 2 for each card in your window. | 1: Gain 4 Block, plus 2 for each card in your window. / up 1: Gain 5 Block, plus 3 for each card in your window. |
| On the Payroll (fixer, rare -> **uncommon**) | 2: At the start of your turn, draw cards equal to the number of Paired cards in your hand. / up 1: At the start of your turn, draw cards equal to the number of Paired cards in your hand. | 1: At the start of your turn, draw cards equal to the number of Paired cards in your hand. / up 0: At the start of your turn, draw cards equal to the number of Paired cards in your hand. |
| Jimmy (fixer, common) | 1: Deal 3 damage twice, plus once for each Paired card in your hand. / up 1: Deal 4 damage twice, plus once for each Paired card in your hand. | 1: Deal 4 damage twice, plus once for each Paired card in your hand. / up 1: Deal 5 damage twice, plus once for each Paired card in your hand. |
| Double Cross (bridge, uncommon) | 1: Deal 7 damage. Paired: deal 7 damage again. / up 1: Deal 9 damage. Paired: deal 9 damage again. | 1: Deal 8 damage. Paired: deal 8 damage again. / up 1: Deal 11 damage. Paired: deal 11 damage again. |
| Inside Man (fixer, common) | 1: Gain 6 Block. Paired: gain 1 energy. / up 1: Gain 9 Block. Paired: gain 1 energy. | 1: Gain 7 Block. Paired: gain 1 energy. / up 1: Gain 10 Block. Paired: gain 1 energy. |
| Airtight Case (scholar, rare -> **uncommon**) | 2: At the start of your turn, deal 2 damage to all enemies, plus 2 for each filled step. / up 1: At the start of your turn, deal 2 damage to all enemies, plus 2 for each filled step. | 2: At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step. / up 1: At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step. |
| Method (scholar, uncommon) | 1: Whenever you get a Hunch, gain 2 Grit. / up 0: Whenever you get a Hunch, gain 2 Grit. | 1: Whenever you get a Hunch, gain 3 Grit. / up 0: Whenever you get a Hunch, gain 3 Grit. |
| Throw the Book at Him (scholar, uncommon) | 1: Exhaust up to 3 cards from your hand. Deal 5 damage once, plus once for each card Exhausted this encounter. Exhaust. / up 1: Exhaust up to 3 cards from your hand. Deal 7 damage once, plus once for each card Exhausted this encounter. Exhaust. | 1: Exhaust up to 4 cards from your hand. Deal 6 damage once, plus once for each card Exhausted this encounter. Exhaust. / up 1: Exhaust up to 4 cards from your hand. Deal 8 damage once, plus once for each card Exhausted this encounter. |
| Theory (bridge, uncommon) | 1: Deal 3 damage once, plus once for each different symbol among the other cards in your hand. / up 1: Deal 4 damage once, plus once for each different symbol among the other cards in your hand. | 1: Deal 4 damage once, plus once for each different symbol among the other cards in your hand. / up 1: Deal 5 damage once, plus once for each different symbol among the other cards in your hand. |
| Closing In (neutral, uncommon) | 1: Deal 4 damage, plus 4 for each filled step. / up 1: Deal 5 damage, plus 5 for each filled step. | 1: Deal 5 damage, plus 5 for each filled step. / up 1: Deal 6 damage, plus 6 for each filled step. |
| Burned Bridges (neutral, uncommon) | 1: Deal 4 damage, plus 3 for each card Exhausted this encounter. / up 1: Deal 5 damage, plus 4 for each card Exhausted this encounter. | 1: Deal 4 damage, plus 4 for each card Exhausted this encounter. / up 1: Deal 5 damage, plus 5 for each card Exhausted this encounter. |
| Needle Beer (drink, common) | 0: Deal 3 damage twice, plus once for each Drunk you have. Drink. / up 0: Deal 4 damage twice, plus once for each Drunk you have. Drink. | 0: Deal 4 damage twice, plus once for each Drunk you have. Drink. / up 0: Deal 5 damage twice, plus once for each Drunk you have. Drink. |
| Bar Brawl (bridge, uncommon) | 2: Deal 4 damage to all enemies twice. / up 2: Deal 6 damage to all enemies twice. | 2: Deal 4 damage to all enemies 3 times. / up 2: Deal 5 damage to all enemies 3 times. |
| Brass Tacks (neutral, common) | 1: Deal 8 damage. If this defeats the target, draw 1 card. / up 1: Deal 11 damage. If this defeats the target, draw 1 card. | 1: Deal 10 damage. If this defeats the target, draw 1 card. / up 1: Deal 13 damage. If this defeats the target, draw 1 card. |
| Big Sal (enemy) | HP 50; Count the Money: gains 10 Block and 2 Grit | HP 72; Count the Money: gains 10 Block and 4 Grit |
| The Peacoat (enemy) | HP 48; Laugh It Off: gains 12 Block and 1 Grit | HP 70; Laugh It Off: gains 12 Block and 3 Grit |
| The Professor (enemy) | HP 62; Hold Forth: gains 12 Block and 2 Grit | HP 90; Hold Forth: gains 12 Block and 4 Grit |
| The Ragman (enemy) | HP 180; Call in a Debt: 1 Debtor arrives, up to 2 Debtors and gains 1 Grit; Count It Twice: 7 damage twice and gains 1 Grit | HP 220; Call in a Debt: 1 Debtor arrives, up to 2 Debtors and gains 2 Grit; Count It Twice: 7 damage twice and gains 2 Grit |
| Brass Knuckles (relic) | Start each encounter with 1 Grit. | Start each encounter with 2 Grit. |
| Lead Pipe (relic) | Whenever an enemy is defeated on your turn, gain 1 Grit. | Whenever an enemy is defeated on your turn, gain 2 Grit. |
| Calling Card (relic) | At the start of each encounter, apply 1 Exposed to all enemies. | At the start of each encounter, apply 2 Exposed to all enemies. |
| Switchblade (relic) | Whenever you apply Bleeding to an enemy, deal 2 damage to it. | Whenever you apply Bleeding to an enemy, deal 3 damage to it. |
| Field Glasses (relic) | Whenever you scry, deal 2 damage to all enemies. | Whenever you scry, deal 3 damage to all enemies. |

Kept as loose's (each a rule or a job, not safety): the economy and the status factors (the rules state them); Dutch
Courage's and Rub Salt In's Exhaust (an un-Exhausted 0-cost doubler with a 0-cost draw is a doubling every play up to
rule 160's 30: a true near-infinite, lint 12's job); Prize Belt's 2 (a real loop with Double Shift and kills); Index
Box's 5 (a free play-and-spend every turn at 4); Drunk 10 (the owner's); Thermos 10 (a meter's top). The starters' base
faces and the cold open stay as written (the cold open is the owner's encounter), so the first two cases play alike in
both tunings and extra loose shows from the first reward and the first Study.

## 3. Measured: both tunings, Hard first (dev[0..300), the shipped run policy table; loose is tune-cards' fin at the same content and table, the switch changed no play)

The strongest line found, and how known: on extra loose the shipped expert (T2's turn search, the run policy fitted on
loose) is the strongest of every line tried, by survival and by what it leaves; the extra-loose refit was weaker
(below), and the forced decks and the owner's deck are each behind it (paired). All numbers measured unless marked.

### The presets (whole runs)

| preset | tuning | Hard won | act damage | ordinary t / HP | elite t / HP | boss t / HP | boss best turn med/P90/max | Study/Rest/Fence | Regular won |
|---|---|---|---|---|---|---|---|---|---|
| expert | loose | 93.7% | 53.9 | 3.29 / 4.0 | 7.7 / 13.4 | 11.6 / 14.0 | 39/59/145 | 2.94/0/1.06 | 99.7% |
| expert | extra loose | 96.3% (+2.7 [-0.5, 5.9]) | 48.7 (-5.1 [-7.5, -2.7]) | 3.36 / 4.0 | 6.0 / 10.4 | 7.9 / 12.1 | 67/117/228 | 2.89/0/1.11 | 99.7% |
| mid | loose | 30.0% | 84.7 | 3.5 / 7.9 | 9.1 / 28.0 | 12.4 / 21.2 | 33/70/134 | 2.86/0/1.05 | 78.3% |
| mid | extra loose | 56.3% (+26.3 [19.4, 33.3]) | 78.1 | 3.6 / 7.7 | 7.0 / 19.2 | 8.5 / 15.1 | 57/114/198 | 2.85/0/1.08 | 92.0% |
| newcomer | loose | 23.3% | 113.0 | 3.6 / 9.4 | 6.0 / 29.8 | 7.7 / 27.9 | 36/59/107 | 0.33/1.31/1.34 | |
| newcomer | extra loose | 35.3% | 102.7 | 3.7 / 8.4 | 5.6 / 27.3 | 6.5 / 24.7 | 62/106/181 | 0.82/0.96/1.29 | |
| careless | loose | 5.7% | 111.1 | 3.9 / 12.5 | 6.4 / 37.2 | 6.7 / 25.1 | 32/54/123 | 0.24/1.28/1.09 | |
| careless | extra loose | 14.3% | 105.8 | 3.9 / 12.1 | 5.9 / 32.7 | 6.4 / 23.5 | 51/95/166 | 0.67/1.04/1.02 | |

- Ordinary fights, the expert, Hard: loose clean 38%, median 3, mean 4.0, P90 10, 11+ 9%, turns 3 / 3.29, one turn 1.4%;
  extra loose clean 39%, median 3, mean 4.0, P90 10, 11+ 9%, turns 3 / 3.36, one turn 1.3%: both on every target.
- Elites (bands 5-6 turns, 10-18 HP): loose 7.7 / 13.4, extra loose 6.0 / 10.4 (in). Boss (8-10, 15-22): loose 11.6 /
  14.0, extra loose 7.9 / 12.1 (short and cheap for the expert; the committed decks are in the band, below).
- Each weaker preset pays clearly more in both. Extra loose lifts the floor more than the top: mid +26 points, the
  newcomer +12, careless +9, the expert +2.7 (the spikes design warned the same of the powers).
- confirm[0..200), the expert: loose Hard 89.5%, Regular 98.5%; extra loose Hard 96.0% (192), Regular 100% (200).
  Regular sits 3.4 points over Hard on extra loose's dev (loose 6.0).

### The lines (whole runs, Hard, paired with the expert of the same tuning)

| line | loose won (vs expert) | extra loose won (vs expert) | extra loose vs loose | extra loose boss t / HP | boss best turn med/P90/max |
|---|---|---|---|---|---|
| the owner's deck | 91.0% (-2.7 [-6.6, 1.3]) | 93.0% (-3.3 [-6.8, 0.1]) | +2.0 [-1.9, 5.9] | 8.0 / 17.9 | 64/111/240 |
| forced fixer | 90.7% (-3.0) | 94.7% (-1.7 [-4.8, 1.5]) | +4.0 [0.4, 7.6] | 7.3 / 17.3 | 74/116/252 |
| forced grifter | 89.3% (-4.3) | 93.0% (-3.3 [-6.8, 0.1]) | +3.7 [-0.4, 7.7] | 7.2 / 17.6 | 70/111/184 |
| forced bruiser | 88.3% (-5.3) | 90.3% (-6.0 [-9.9, -2.1]) | +2.0 [-2.3, 6.3] | 7.2 / 20.0 | 73/120/206 |
| forced scholar | 87.0% (-6.7) | 90.7% (-5.7 [-9.0, -2.3]) | +3.7 [-0.8, 8.1] | 7.7 / 20.1 | 66/105/332 |
| forced legwork | 68.7% (-25.0) | 72.7% (-23.7 [-29.1, -18.3]) | +4.0 [-2.2, 10.2] | 7.3 / 21.3 | 62/102/209 |

Every committed deck gains 2 to 4 points and keeps loose's gap behind the expert; each kills the Ragman in 7.2 to 8.0
turns for 17 to 21 HP, inside the boss band, with a best turn of 184 to 332 at the top.

### The ceiling: fight only, each line's leaving builds with its deck's power added (40 builds a line, every elite and boss form twice, 70 HP on day 11; `out/xl/fights.sh`)

| builds + power | tuning | elite t / HP | boss t / HP | the Cage | boss dmg a turn med/P90/max | boss best turn med/P90/max | Grit t3/t6 |
|---|---|---|---|---|---|---|---|
| expert | loose | 7.2 / 6.1 | 11.5 / 6.9 | 10.1 | 18/44/246 | 48/83/246 | 1.1/2.5 |
| expert | extra loose | 5.2 / 5.6 | 7.8 / 7.0 | 7.3 | 28/77/252 | 85/146/252 | 3.5/6.0 |
| expert + Bad Temper | loose | 5.3 / 6.2 | 8.5 / 8.7 | 7.2 | 22/66/220 | 79/126/220 | 2.8/9.4 |
| expert + Bad Temper | extra loose | 4.5 / 5.6 | 6.5 / 8.7 | 6.0 | 33/107/276 | 113/176/276 | 5.7/16.6 |
| bruiser + Bad Temper + Dutch Courage | loose | 3.9 / 6.4 | 6.0 / 10.8 | 5.4 | 30/92/250 | 98/153/250 | 5.8/14.2 |
| bruiser + Bad Temper + Dutch Courage | extra loose | 3.3 / 5.4 | 4.8 / 9.0 | 4.6 | 46/143/314 | 140/217/314 | 11.0/19.6 |
| grifter + The Long Con + Rub Salt In | loose | 5.1 / 7.6 | 7.2 / 9.4 | 7.0 | 28/63/218 | 68/109/218 | 1.0/2.5 |
| grifter + The Long Con + Rub Salt In | extra loose | 4.4 / 7.0 | 6.1 / 10.3 | 5.7 | 41/98/249 | 100/157/249 | 1.6/3.8 |
| legwork + Dead to Rights | loose | 5.6 / 9.7 | 8.6 / 12.5 | 7.7 | 24/59/213 | 66/100/213 | 1.9/5.0 |
| legwork + Dead to Rights | extra loose | 4.4 / 8.1 | 6.5 / 13.1 | 6.3 | 36/91/292 | 95/147/292 | 4.2/7.4 |
| fixer + On the Payroll | loose | 5.2 / 7.9 | 8.4 / 9.6 | 7.5 | 22/61/219 | 72/114/219 | 1.4/3.0 |
| fixer + On the Payroll | extra loose | 4.0 / 5.4 | 6.1 / 8.5 | 5.8 | 37/103/362 | 110/161/362 | 3.4/5.4 |
| scholar + Airtight Case | loose | 6.5 / 10.3 | 9.6 / 12.8 | 9.2 | 23/47/128 | 50/77/128 | 0.5/1.1 |
| scholar + Airtight Case | extra loose | 5.6 / 10.5 | 8.0 / 14.3 | 7.6 | 33/69/196 | 74/114/196 | 1.5/3.1 |
| the owner's deck + Bad Temper | loose | 4.6 / 7.6 | 7.6 / 10.1 | 6.9 | 27/72/246 | 81/117/246 | 3.0/9.2 |
| the owner's deck + Bad Temper | extra loose | 4.1 / 5.4 | 6.2 / 8.7 | 5.8 | 37/106/471 | 109/169/471 | 5.4/14.0 |

Against a Ragman of 220 (loose 180), every build kills him 1.2 to 2.1 turns sooner, deals half again as much a turn,
and its best turn's P90 rises from 77-153 to 114-217 (inferred: clearly more broken, not 5% more).

### The first cases against the rest (fights by day; `out/xl/early.py`)

| fights | loose: dmg a turn / best turn P90 / HP | extra loose |
|---|---|---|
| days 1-4, ordinary, the expert | 10.8 / 19 / 3.6 | 11.8 / 24 / 3.7 |
| days 5-8, ordinary, the expert | 13.3 / 32 / 4.8 | 15.9 / 41 / 4.6 |
| days 5-8, elites, the expert | 14.3 / 42 / 16.4 | 21.5 / 66 / 16.5 |
| days 9-12, ordinary, the expert | 13.3 / 40 / 3.8 | 19.3 / 54 / 3.6 |
| days 5-8, ordinary, the owner's deck | 15.0 / 34 / 7.0 | 18.2 / 38 / 6.1 |
| days 9-12, ordinary, the owner's deck | 16.6 / 45 / 5.1 | 22.1 / 58 / 4.5 |

The first two cases play the starter in both tunings; extra loose shows from the first reward (a power offered at
uncommon odds: the expert took Bad Temper on 55 of 55 offers, The Long Con 51 of 51, Airtight Case 51 of 52, and played
Bad Temper in 199 fights of its 300 runs, against 12 fights for loose's forced bruiser) and the first Study.

### Luck (the runs split by the first three rewards' value, tdc's card arms)

| line | tuning | poorest quartile | best quartile |
|---|---|---|---|
| expert | loose | 94.7% [89.6, 99.8] | 97.3% |
| expert | extra loose | 93.3% [87.7, 99.0] | 96.0% [91.6, 100.0] |
| the owner's deck | loose | 88.0% [80.6, 95.4] | 98.7% |
| the owner's deck | extra loose | 92.0% [85.9, 98.1] | 92.0% [85.9, 98.1] |

Luck is not the gate in either.

### The builds that leave Act 1, on the STAND-IN bench (Hard, dev[0..40), each tuning's own bench)

| line | loose | extra loose |
|---|---|---|
| expert | -15.3 [-18.7, -11.9] (37) | -8.2 [-9.5, -6.9] (39) |
| the owner's deck | -14.5 [-16.9, -12.1] (35) | -10.6 [-12.5, -8.7] (34) |
| forced bruiser | -15.5 [-18.4, -12.5] (34) | -10.1 [-11.5, -8.7] (36) |
| mid (those that lived) | -10.2 [-12.8, -7.5] (10) | -7.4 [-8.8, -6.0] (21) |

Each tuning's builds on its own bench (the bench's enemies are the tuning's): not a comparison of the same fights.

### Every changed card in whole runs (taken of offered; fights played in; its deck's forced line beside)

Every changed card is taken and played in whole runs by the expert or its deck's line (`out/xl/fire.py`): the powers by
the expert itself (above), the bruiser's cards by the forced bruiser (Flurry 103 of 125, 339 fights; Haymaker 114 of 129,
384; Sucker Punch 131 of 153, 423; Mean Drunk 47 of 48, 127), the grifter's (Cheap Shot 137 of 145, 399; Twist the
Knife 61 of 66, 231; Rub Salt In 41 of 43, 157; Con Artist 78 of 82, 28), legwork's (Dead to Rights 46 of 60, 110; Paper
Trail 43 of 47, 104; Shoe Leather 115 of 125, 419; Eyes Open 37 of 44, 125), the fixer's (On the Payroll 35 of 40, 118;
Jimmy 116 of 127, 455), the scholar's (Method 40 of 43, 69; Throw the Book 49 of 57, 161; Burned Bridges 38 of 44, 116;
Closing In 44 of 48, 165), and the starters' upgraded faces thousands of times. Two thin: Stakeout (taken 5 of 141 by
the expert, 15 fights; legwork's forced list leaves it out since tune-cards' probe) and Case Board (taken 64 of 70 by
legwork, played in 3 fights: tune-cards' Open 3, the turn search seldom plays a Habit for a later spend). The fire
census on extra loose (`coverage.ts 2000 200 60 --tuning extra-loose`): no crash, no broken invariant, no run that
never ends.

## 4. Open

1. **The expert is a little easy on extra loose** (96.3% dev, 96.0% confirm; the boss 7.9 turns, 12.1 HP, under the
   15-22 band), while the committed decks sit in the band. Its Block-and-draw build is the cautious deck that every
   growth probe reached only after reaching the bold decks: raised hits punished the decks with less Block (v3, the
   owner's deck -9.3 behind it), Grit teeth cannot part a one-turn gap (v4b). An answer is a mechanic, not a number
   (a tooth that reads Block, or a fight that grows each turn the room is not cleared), so it is not a tuning's.
2. **Extra loose's own run policy**: the refit on extra loose (40 runs, loose's build model) played 4.7 points weaker
   than the shipped table and is not installed. A fair refit needs a build model fitted on extra loose's builds and more
   labeled runs (about 3 hours at today's load).
3. **The economy cannot be tuned yet**: the numbered rules state it as text (and the status factors). A tuning of
   Study's count, the heals, the offers or Exposed needs the rules (bible part 1, rules.json, protocol's status notes,
   the client's glossary) to read those numbers from the game first.
4. **Lint 1 is loose's**: its deck (5 attacks of 6, 5 guards of 5, one symbol) does not grow with a tuning, and extra
   loose's Ragman (220) and Peacoat (70) are past its edge on purpose; tune-cards' Open 1 asked whether to relax it
   for the boss.
5. **Mid gains 26 points on extra loose** (30.0% to 56.3%): the stronger cards lift the floor more than the top. Each
   preset still pays clearly more than the one above; if the owner keeps extra loose for Hard, its gap is the thing to
   watch.
6. **Acts 2 and 3**: extra loose names Act 1's content only (its elites and boss, Act 1's cards and relics). When the
   acts join, extra loose needs their enemies grown on top of acts-growth-targets.md, by the same probes.
7. One extra-loose soak of five reported one unhandled error with its output lost; four reruns alone and the default
   soak passed clean. If it returns, it is a flaky slow test, not the tuning (inferred).
8. Not built (each needs a rule or a structural change a tuning cannot make): Black Coffee's energy, On the Payroll's
   energy, Rub Salt In's triple, Exposed x1.75 (a rule's factor), Again (One-Two, Sap).

## Progress (end)

- Gates: `pnpm game` ok; `pnpm game:soak` ok on loose (the trace 101 items identical) and on extra loose (5 runs, 4
  clean, Open 7), the census under extra loose ok; `pnpm game:frames` ok on both (`loops/frames.jsonl`,
  `loops/frames.extra-loose.jsonl`). Merged the main line again (30f59c87, docs only); rulings.md identical;
  owner-late-notes.md unchanged since the start (read at the start and before finishing). No new picture: extra loose
  changes numbers, never a card's, relic's or enemy's look, so art-topup-2.md gains no line.
