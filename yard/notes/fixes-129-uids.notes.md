# Rule 129's two uid keys (F1, F2) and R17's test gap

Goal: paired-seed balance measurements share every roll an unrelated earlier
choice should not move. Fix F1 (a card's shuffle roll keyed by the run-wide
card counter) and F2 (an enemy's intent and arrival-cast rolls keyed by the
encounter's arrival counter) at the root, so the probe
(packages/sim/test/rule129-probe.test.ts) passes with no `it.fails`; close
R17's test gap (sampled plays back in the run table).

Branch `yard-fixes`, start 954bee49. Labels: measured, inferred, guess.

## Progress log

- Started. No earlier notes file. Read fixes-check.md, the probe, rule 129
  (bible 01-mechanics.md:214, wiki rules.json: names no uids), DESIGN.md 2.1
  and 2.7, rng.ts, rng-keys.ts, lookup.ts, encounter.ts, summon.ts, zones.ts,
  intents.ts, clone.ts, the example builders and coverage.ts.

## Design (decided before code)

Uids stay the engine's handles. Each card and enemy gets an `origin` beside
its uid: a string naming where it came from, which no unrelated choice moves.
Rolls read the origin; nothing else does.

- Card (`CardInstance.origin`, set once by `createCard`, kept by upgrades):
  - a starting card: its place in the starting deck, from 1 ("1".."n"), the
    same strings its uid gave the hash, so a deal of starting cards alone is
    unchanged;
  - a card gained later: `${place}/${card}#${k}`, where place is
    `${encounterKey}/t${turn}${p|e}` inside an encounter (turn and phase),
    `a${act}d${day}/reward/${choices after this one}` at a reward, or
    `a${act}d${day}/fence/${slot}` at the Fence; k counts cards of that id
    already gained there. No card leaves the deck between two gains at one
    place (encounter cards leave as it ends; the Fence slot gives one card),
    so counting the deck is exact.
- Enemy (`EnemyState.origin`):
  - a case's enemy: `s${slot}` (its slot in the case, flag-skipped slots
    keep their numbers);
  - an arrival: `t${turn}${p|e}/${enemy}#${k}`, k counting earlier arrivals
    of that type at that moment. Dead enemies must still count, so the
    encounter keeps `arrived: EnemyOrigin[]` (every arrival's origin in
    order), which replaces `nextEnemyUid` (a uid is its place there from 1).
  - Two of one type on one turn: told apart by k, in the order they arrive.
- Keys: `intent/${enc}/${scene | origin}/${turn}`,
  `cast/${enc}/arrival/${origin}`; `shuffle` unchanged, rollShuffle's item id
  is the card's origin.
- Forced rolls: an example names enemies by arrival order (the bible's R1 to
  R6), which it can state before the run; an arrival's origin it cannot. So a
  stated pick stays keyed by arrival order (`rngKeys.statedIntent`, the old
  key) and rollPick looks it up there; the hash reads the origin. Rejected:
  examples stating each arrival's turn and type (format change, and the
  builder would copy the engine's slot and flag logic).
- Rejected: source-keyed arrivals (summoning actor + op): the same fix for
  the measured cases, more state (a dead summoner's name), and same-moment
  same-type enemies are interchangeable either way.

## Done so far (measured unless labelled)

- 8d98017d: the fix. Typecheck clean. Test fallout, each read and fixed:
  - fixtures that build states by hand: cards get origin `${uid}` (a
    starting deck), case enemies `s${i}`, `arrived` lists them;
  - shape pins (ops.test rule 63/144, difficulty.test) now state origins;
  - enemy-turn.test's forced pick moved to rngKeys.statedIntent;
  - reshuffle-129's fairness test shuffled uids not in the deck: given a deck;
  - protocol hand-run: seed 1's recording stopped replaying (a gained card's
    place moved). record-hand-run.ts 1..17 each miss a situation (seed 1:
    the Both line only); seed 18 meets all. hand-run-seed1.txt ->
    hand-run-seed18.txt (158 actions); asserts now read Lead Pipe and
    Smoking Gun #15 (Index Box / Cross-Reference #17 were seed 1's).
  - wiki behaviour.test R37 first pick: 55.2% at 100 seeds against a 5-point
    band. Hash checked fair (20,000 seeds per key: 49.98-50.78; 40 keys of
    the new shapes over seeds 1..400: 50.18). simulateFights at 400 seeds
    52.1%, at 1600 seeds 49.83% (SE 0.47); base 49.5% at 100 and 400. So a
    2.8-SE draw on 100 seeds; the test now runs at the check's SEEDS (400).
  - players cli.test timed out at load 35-40, passes alone (load, as before).
  - SCHEMA 1 -> 2: the client refuses an older save (session/save.ts) rather
    than crash on a card with no origin. Test fixtures say schema 2.
- Probe, pinned 6 seeds: before 28 shuffles (3 seeds) and 3 picks (3 seeds)
  moved; after 0 and 0.
- Probe, 300 seeds (dev[0..300)), after: checked 15,398 shuffles, 6,609
  picks, 34,271 draws, 30 index, 123,736 below; moved 0; unmatched 0.
- Mutations (scratchpad fix129/mutate.py, each restored after):
  - F1 reverted (shuffle by uid): origins-129 F1 x2 fail; probe 33 shuffles
    in 4 pinned seeds.
  - F2 reverted (intent by uid): origins-129 "earlier turn" fails; the probe
    PASSED: it read an enemy's name in a key only as an origin, so 345 uid
    keys went unmatched. Fixed in b056f58a (maps origin or uid; F2 case fails
    on any unmatched roll): now 3 picks in the 3 F2 seeds.
  - arrival count dropped: "two of one type at one moment" fails.
  - arrival count over the living only: "killed before it" fails.
  - gained card named by place alone: "two cards in the other order" and the
    ops shape pins fail.
  - Both reverted, 300 seeds: 1,378 shuffles in 149 seeds, 14 picks in 11:
    the check's numbers exactly (34,116 draws checked: 5 more than the
    check, the Debtors' arrival casts it could not match before).
- R17 (3497bdc3): census(0) vs census(150) must give the same lists. Plays
  put back: fails, cardsNeverPlayed 90 -> 0. Boss-relic case still passes
  then, as the check found.

## Gates at 3497bdc3 (measured)

- `pnpm typecheck` exit 0. `vitest run --maxWorkers=4` (load 11-15): 147
  files, 2,690 passed, 0 failed, 0 expected fail (the check's 2,681 + 2
  expected fail + 1 load timeout, plus 5 origin tests and 1 census test).
  `pnpm lint` 20 passed. `pnpm wiki:check` all 8 ok (55 of 55 examples,
  59 of 59 enemy statements over 400 seeds).
- `pnpm sim:coverage --workers 4 --out <scratch>`: exit 0, problems 0,
  stalemates 0, T2 496 of 500 won (check: 493), 200 s. Never in a run:
  old_partner (card and Habit), 16 relics (10 boss), the Chorister's 2
  actions, the_paddy_wagon_act1 and its Scene action, and
  the_ragmans_cart_act1 (started in the check's census; the runs now take
  other paths, inferred). The tracked packages/sim/out/coverage.json is not
  rewritten.

## The numbers, 954bee49 against this head (measured)

Method: the check's scripts (copied to the scratchpad, fix129/scripts:
measure.ts drives each commit's own engine and bots from `git archive`
exports, reads every number from `step`'s events; analyze.py pairs by seed,
95% intervals), dev[0..500), 4 worker threads, base and head interleaved per
bot. Decision written first: a change is noise unless its paired interval
leaves 0. Expected (inferred): none, since every roll keeps its odds and only
which roll a card or enemy reads changed; but the runs are not the same runs
after the first gained card, so pairing tightens little.

Check on the tool: base T2 493 won, boss-start HP 69.10; base mid 466,
58.84; base greedy 479, 59.92: the check's head (079e9e5b) numbers exactly,
as they should be (954bee49 changed no engine file since).

| Bot | Act 1 won, base / head | Paired diff (points) | HP as the boss starts, base / head | Paired diff | HP as the last encounter ends | Paired diff |
|---|---|---|---|---|---|---|
| T2 | 493 / 496 | +0.6 [-0.4, +1.6] | 69.10 / 68.86 | -0.24 [-0.63, +0.16] (500 pairs) | 62.86 / 63.39 | +0.53 [-0.28, +1.34] |
| Mid dial (T2 fallible 10) | 466 / 468 | +0.4 [-2.2, +3.0] | 58.84 / 59.09 | +0.39 [-1.06, +1.84] (458) | 44.74 / 45.16 | +0.43 [-1.42, +2.27] |
| Greedy | 479 / 478 | -0.2 [-1.9, +1.5] | 59.92 / 60.82 | +1.03 [-0.04, +2.10] (477) | 48.76 / 49.73 | +0.97 [-0.41, +2.35] |

- Every interval holds 0. Greedy's boss-start HP sat at the edge, so greedy
  (cheap) ran again on dev[0..2000): won 1918 / 1914, -0.2 [-1.1, +0.7];
  boss-start HP 60.36 / 60.38, +0.02 [-0.52, +0.56] (1,901 pairs); last end
  +0.17 [-0.53, +0.88]. The 500-seed +1.03 was noise.
- Seeds whose outcome row differs, base to head: T2 428, mid 488, greedy 479
  of 500. So the head plays other deals in almost every run, as F1 said it
  must (every seed-pinned deal after a gained card moves).
- Determinism: greedy at head run twice on dev[0..500): 0 of 500 rows differ.
- Time per run is not compared: load ran 11 to 85 across these passes
  (head T2 1.23 s at load 85 against base 1.79 s at load 41 says load, not
  code).
