# A6 r1 p0 builder notes

## 2026-12-21 start
- Lane: the gameplay lane of delve (from `pnpm yard stage where`). Scratch: from `pnpm yard stage scratch`.
- Read worker.md, brief, diagnosis-a, diagnosis-b, refuter. Late notes: 257 rows, LN1..LN749; A6-placed: LN419-422, LN427-431, LN438, LN441, LN463, LN679, LN680, LN688, LN689, LN749.
- First work by LN749: the fire census's 20. Refuter: drafter's take score is the card's weight alone, so a buff alone cannot move the census.

## Done so far
- LN463: `games/delve/mechanics/noise/counts.ts` toward: `lands: 4`, `does: [{spurs, foes}]`, comment brought up to date.
- LN421/LN679: `games/delve/mechanics/course/counts.ts` Cairns count `set` now builds Cairns (made for the fight, exhausted pile, first free block) when set above what stands. Test `games/delve/test/pool/cairn-count-set.test.ts` (fails without: 0 vs 2).

## Probes (scratch `out/`), all reference = t2 + committed run policy, Hard, dev seeds
- Base arms reused (same content, play unchanged by counts.ts): diagnosis-b `fights-ref-dev200.json` = dev[0..200); refuter `out/base200.json` = dev[200..400). Pair tool: scratch `tools/pair.py` (reproduces refuter's LR +18.0 [+11.7, +24.3]).
- `--run card.X=N` does not work (path split on "."); policy copies via scratch `tools/policy.py`.
- P1 running: policy lr60-t55 (Light the Room 60, Temper 55) on dev[0..400).

## Buff plan v1 (each card at least a starter's block of work, growing with tier; LN77, LN88, LN733)
Hush +guard M+1; Muffle +tier next 1; Shake Loose +hits every M x1; Dowsing +drawNext 1 (or d 2); Bar from none, stacks M;
Fault Line onBuild Cracks M every foe; Split +status every Cracks M first; Counting +drawNext 1; Read the Stones +tier next 1;
Night Eyes +guard M+1; Wheelbarrow +tier next 1; Clear the Rubble +drawNext 1; Peg +hit front M; Lamp Niche, Anvil and the
four trader cards: probe as they are on the mended drafter first; Look for Flaws 2M; Lucky Coin: drafter never buys keepsakes.
- 18:2x: machine contended (beast's gate holds 3 of 4 slots). Switched card probes from whole-run --prefer (queue1, dropped)
  to census.no-dud's own measure (queue2): `--draft none --card X`, plain vs buffed, dev[0..200), metric fights a run;
  0.84 s/run vs 3.7. Base on confirm: A5 job reference rows merged to scratch `out/ref-confirm-300.json` (153 of 300).
- Drafter test `games/delve/test/drafter-takes.test.ts` written; fails on the committed table (expected until weights move).
- Stall seed 1002460 (Marl's Lamp): runlog shows the reference lays no edge from turn 37 to 100 while holding Picks,
  Mattock, Adze; walls mend 18 a Work against the Crawlers' hits. Leaf behaviour; no cheap rule mend found. Left open.
- P1 done: drafter lr60-t55 vs base, dev[0..400): won +17.0 [+12.3, +21.7] (204 -> 272), fights a run +1.59 [+1.24, +1.94],
  ended Act 1 -13.5 [-16.9, -10.1], stalls 4 and 4. Confirm arm queued: confirm[0..300) vs A5 job reference rows.
- Lone pay vs Rubble (dead card): Rubble vs none -0.46 fights a run [-0.82, -0.09]. Cairn Hammer plain +0.27 [-0.06, +0.60] over Rubble.
- Lone pay (fights a run, dev[0..200), vs Rubble / vs none): Hush plain +0.94/+0.49; Hush buffed (+Guard M+1) +1.57/+1.12,
  buff over plain +0.63 [+0.31, +0.95], won +4.5 [+1.0, +8.0]. Anvil plain +3.81 over Rubble (won 45 vs 12): strong alone,
  drafter -17.8 is wrong. Through-Stone plain -0.97 under Rubble; Claim Cairn plain -4.02 (150 of 200 die in the first fight:
  its seamAdd every Work feeds endless digging and noise); fix variant queued (Cairn + ore once as built).
- Calibration for weights: Hail alone +2.26 fights over none at weight 41.6; skip costs 12.6; k ~ 12.8 a fight.
- 18:3x drafter confirm: lr60-t55 vs A5 job reference, confirm[0..300): won +15.7 [+10.1, +21.2] (153 -> 200), fights a run
  +1.34 [+0.94, +1.74], ended Act 1 -8.7 [-12.7, -4.6]. Set in `games/delve/players/run-policy.json` (about.a6); drafter test passes.
- Applied: Hush (+guard M+1) and Muffle (+tier next 1) in `content/pool/lode.ts`, skeleton shapes. Muffle buff +1.28 vs none,
  over plain +0.68 [+0.37, +0.98].
- Pay is over Rubble (census.pay-line): Rubble -0.46 vs none. So Hush plain +0.94 and Muffle plain +1.06 were already above the
  line: low weights, not duds. Plain Cairn (stands, tier right 1) +3.80 vs none: a standing Cairn is no cost by itself.
- Claim Cairn's loss: its ore every Work makes the Pick on the face dig (noisy) instead of hit; 6 arrivals in 10 turns, dead in
  the first fight (runlog cc10). Ore once (onBuild) still -3.44. "Tier right 1" = the common Cairn's own act (a clone): dropped.
  Queued: ore every Work + hush 3. Through-Stone -1.43: stands for now.
- Look for Flaws at 2M: +4.79 vs none (won 71 of 200 vs 16). Plain queued. Remaining arms at 120 seeds (machine contended).
- Late notes: 257 rows, unchanged.
- 19:4x decided (lone pay over Rubble, dev): buffs kept: Shake (+hits every M), Fault Line (onBuild Cracks M every foe),
  Split (Cracks M front, then tick; Cracks on every foe read +5.2 and copied Drill the Line), Lamp Niche (tier next 2),
  Wheelbarrow (+guard M+1), Clear (+hit front M), Read the Stones (+tier right 1), Hush, Muffle. Weight only: Anvil, Flaws
  (plain +4.00 over Rubble), Peg (+0.32 [+0.01, +0.63]), Cairn Hammer (+0.27, at the line). Stand: Bar (LN297/LN460: a
  self-starting Bar pays for the starter's edges; tried and reverted, 6 tests pin A3's rule), Night Eyes (the starter's
  Lampstone already shows every move once lit; +guard lifted it 0.39, not to the line), Through-Stone, Claim Cairn and
  Dowsing (seam ore turns the face Pick from hit to dig; 3 Claim Cairn variants all lose), Counting Stones (+guard holds 0),
  Lucky Coin (no keepsake buy weight).
- Tests updated for the new words/numbers: lamplight, quarry, neutral, cairn, course words, examples noise-heard (a Brace
  between Muffle and the Pick) and lode-ore (Lode fires at tier 2). All delve tests pass but these, now passing.
- content.core-share after the Cairn setter: cairn's payers read (56 of 119 cards); fails now on trophies: 0 of 48 act on
  cairn or lamplight (the share probe adds a trophy after a fight's start). Was unread before.
- Running: package confirm (lane content + lane policy, confirm[0..300)), fire census (scratch coverage.json). Confirm lone
  arms paused (SIGSTOP on queue9/10) to give them the slots. Fault Line confirm +3.02 [+2.32, +3.72]; Shake +5.03 [+3.99, +6.07].
- Late notes: 257 rows, unchanged.
- 20:0x confirms (confirm[0..100), after vs as it was): Split +5.21, Shake +5.03, Fault Line +3.02, Read the Stones +1.48,
  Niche +1.36, Wheelbarrow +0.68, Muffle +0.49 [+0.05, +0.93], Hush +0.35 [+0.001, +0.70]; Clear +0.17 [-0.27, +0.61]:
  Clear's buff and weight put back (it stands).
- First package confirm (with Clear's buff): 214 of 300 (71%); vs drafter alone won +4.7 [-0.7, +10.0], Act 1 -4.0
  [-7.4, -0.6]. First census: 13 cards + Lucky Coin never fired: the 6 standing cards and 7 the old drafter took 1 to 13
  times (Brittle 13, Freeze and Thaw 8, Mother Lode 3, Counterweight 3, Waymark, Foot, Prospector 1), now 0.
- Census and package confirm rerun on the final content (Clear put back); `run/lab/coverage.json` will hold it. The
  check run with `--runs` wrote the tracked `run/verdicts/check.content.fire-census.json`: I put it back from git.
- Late notes: 257 rows, unchanged.
- 20:5x (session back after a close at 20:13). Final package confirm (Clear put back): 213 of 300 (71%); vs drafter alone
  won +4.3 [-1.0, +9.7], Act 1 -3.7 [-7.0, -0.3]; vs A5 +20.0 [+13.5, +26.5]. Final census (ended whole, 20:19, on the
  final content): 14 never fired: Clear, Bar, Night Eyes, Counting, Through-Stone, Claim Cairn, Dowsing, Lucky Coin, and
  six at the old census's edge now untaken (Mother Lode, Brittle Ground, Freeze and Thaw, Counterweight, Set the Foot,
  Prospector's Lamp). Placed in `run/lab/coverage.json`; the check's verdict file put back from git again.
- Owner's rule of today (BRIEF 5.89): a gate advises; no work started only to turn it green. The six newly untaken were
  not probed. `run/changes.tsv`: 10 rows appended; the gate's `proposalFaults` reads them with no fault.
- Late notes: 257 rows, unchanged. Report written; finishing.
