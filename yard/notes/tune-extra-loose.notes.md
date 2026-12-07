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
