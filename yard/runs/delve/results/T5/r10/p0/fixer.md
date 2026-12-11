# T5 r10 p0: fixer

Stage T5 (probes) of `delve`, round 10, a look-fix round. I tested LN111's defect one theory a probe, changed the rule
the probes named, fixed the lookers' findings in the gameplay lane (`yard-trunk-lanes/gameplay`, on `82671b52a`,
uncommitted), filed four asks, and ran the gate.

**The gate passes:** `pnpm yard check --stage T5 --game delve`, in the lane, on the final tree:
`pass band bold.far-stronger examined 22`. The strongest card is 1.2 times the next (the line is 1.6). Light the Room
(+15.5) and the Cairn (+12.9) lead. No card carries a deck, and no starter card does the starter's work. The gate wrote
its lab output into the lane's `yard/runs/delve/lab/`. I moved it to my scratch (`gate-lab/`) and wrote the lane's
committed copy back.

**Tests:** `vitest --project 'game*' --tags-filter '!sweep'`: 288 files, 4,786 passed, 4 expected failures (the first
minute's lines, LN110), 23 skipped, 3 todo. `tsc -p games/delve` is clean. I did not run the whole-game loop.

Every whole-run number is Hard, played by the strong player as the forks seat it (t2 at beam 60, ore at 3, the
module's search), 100 seeds a plan, paired by seed, with 90% intervals by resampling seeds. The probes and their
output are in my scratch folder, `yard-trunk-lanes/delve/scratch/T5/r10/p0/fixer/`: `fold2.ts` (looker-rules' probe,
with a seed pool added), `patch.py`, the snapshots `base/`, `larger/`, `silent/`, `lsil/`, `fixed/`, and the results
`b1/`, `b2/`, `all1.json`, `all2.json`.

## LN111: a second Raise the Fold

### One probe per theory

Plan `m2f` is the mason given a second Fold after the third fight won. Every row is on dev seeds 0 to 99. A "rule" row
changes one rule on a copy of the lane. A "player" row changes only what the player does.

| Row | What changes | Mason runs won | Against `m2f` (50%) |
|---|---|---|---|
| mason | no second Fold | 90% | |
| a Pick instead | the deck place: a Pick in the second Fold's place | 82% | |
| player: no two Folds standing | the search never leaves two Folds on the course | 65% | +15 |
| player: forge one Fold | the forge raises only the first Fold | 44% | -6 |
| rule: larger first | the first hand deals the larger of two Folds (R3) | 49% | -1 [-5, +3] |
| rule and player | larger first, forge one Fold | 77% | +27 |
| **rule: silent** | **a Fold that the Work does not count rings nothing** | **72%** | **+22 [+14, +30]** |
| silent, no two Folds standing | | 65% | +15 |
| **both rules** | **larger first and silent** | **78%** | **+28 [+19, +37]** |
| both rules, forge one Fold | | 85% | +35 |
| both rules, forge one, no two standing | | 84% | +34 |

What the rows say:
- **The deck place costs 8 points.** A Pick in its place: 90% to 82% (looker-rules R1 read the same, and a card the
  course never lays costs the same).
- **The second Fold's ring is the largest single cause.** A Fold that the Work does not count stood on the course in
  12% of Works and rang at every fire: the spike's bill for a count it does not make. Silent, it is worth more than
  not laying it at all (72% against 65%). The search's laying is then no cost: forbidding two Folds standing on top of
  both rules gives 84% against 85%.
- **The first hand works with the forge.** A Fold raised at the forge counts over a stone one, but the first hand dealt
  either by the shuffle (R3). Alone that costs nothing (49%), because the plan's forge raises both Folds in turn.
- **The forge plan's waste is what is left.** With both rules the plan's forge, which raises the Fold that does not
  count, costs 7 points [-1, +14] (14 runs gained, 7 lost by raising one). That is the player's. It is filed as ask
  `T5-forge-fold`, and the round changes no player.

**Theory (tested; LN85, LN86):** a rule works against itself. "Two Folds do not add up: the larger counts", but the
Fold that does not count still rang, and a second Temper already rings nothing (work.ts, round 5). Each extra ring
brings an arrival sooner: with every ring silent, looker-rules read the second Fold at -3 points.

### What I changed

- **The second Fold rings nothing** (`work.ts`). A Fold rings only while it is the Fold the walls mend by, the
  larger one; of two alike, the left one. A Fold lying flat that fires now is read as standing, so a lone Fold still
  rings as it stands again.
- **The first hand deals the larger Fold** (`index.ts` `init`, looker-rules R3). Of two counting spikes whose kind the
  deck holds alike, the higher tier comes first, then the shuffle's order.
- **The words say both:**
  - rule `course.fold-strike`: "the larger counts, and the other is a wall that rings no noise";
  - rule `noise.heard`, rule `course.first-hand`, and promises 20 and 28 (`bible/plan.ts`, with dated comments);
  - the Fold's card: "If two of these stand, only the larger counts, and the other is a plain wall that makes no
    noise";
  - synthesis 2.4, 2.10 and a T5 r10 entry.

### Read on the fixed lane

| Plan | Dev seeds 0 to 99: before | after | Confirm seeds 0 to 99: before | after |
|---|---|---|---|---|
| mason | 90% | 90% (every run the same) | 91% | 91% (every run the same) |
| a Pick instead | 82% | 82% (every run the same) | 79% | 79% (every run the same) |
| a second Fold | 50% | 78%, +28 [+19, +37] | 51% | 75%, +24 [+16, +33] |

A second Fold now costs the mason 4 points more than a Pick in its place on both seed sets (dev -4 [-12, +5], confirm
-4 [-13, +5]), inside the noise. LN75 accepts a second copy that adds less than the first. Every deck with one Fold
plays exactly as before.

## The lookers' other findings

| Finding | What I did |
|---|---|
| looker-rules R3 | Fixed: the first hand deals the higher tier of two Folds (above). |
| looker-rules R4 | Temper's and the Fold's words go on past their last number: "and more with each one after", as Drive Home's do. |
| looker-rules R5 | `forks.json` light-room's `direction` no longer says Light the Room keeps its block. |
| looker-rules R2 | A decision (below), and ask `T5-p34-kind` to A3. |
| looker-first-timer F2 | The noise module states `coming` (told plus owed; LN38). The screen now says "Beat the 1 standing to win the fight before the one told comes in." and no longer "The last of them are in". |
| looker-first-timer F3 | The Fold's words: "gains more with more drystone walls on the course, not counting this one", and what a second Fold is. |
| looker-first-timer F4 | Temper's words: "fires 2 tiers up if one laid that Work is bluesilver or better". 112 words, under r9's 113. |
| looker-first-timer F5 | Drive Home's words end "You find Cairns among the rewards." while the starter holds no Cairn. |
| looker-first-timer F6 | The chassis's Incoming line: ask `T5-hidden-incoming` to the harness (LN35). |
| looker-first-timer F1 | Open: Temper from one forged edge. It waits on asks `T5-strength-tier` and `T5-smith-forge`. |
| looker-screen S1 | Ask `T5-fold-chip` to graphics: the spike chip's false "grows" line, and two Folds drawn alike. |
| looker-screen S2 | The refusal is one sentence, "Drystone Wall is on block 1, so lay Mattock on free blocks (2, 3 and 4)". The page and the forecast close it, as they close every refusal. |

## Regression tests (each fails on the lane before its fix)

- `test/work.test.ts`, promise 28:
  - "two Folds: only the larger rings";
  - "the flat Fold rings as it stands again";
  - planted breaks "a second Fold that rings" and "a Fold lying flat read as down when it rings".
- `test/course.test.ts`: "R3: a deck with a Fold at tier 3 and a stone Fold opens with the tier-3 Fold in every one
  of twenty shuffles". I checked that it fails with the fix taken out.
- `test/probes-r10.test.ts`:
  - F2, two tests. The first fails with `coming` taken out (checked).
  - R4, F3, F4 and F5 on the words.
  - S2 on the refusal.

## Asks filed

| Ask | To | For |
|---|---|---|
| `T5-fold-chip` | graphics | S1: a Fold's spike chip, its count, and the Fold that does not count |
| `T5-hidden-incoming` | harness | F6: Incoming leaves out a hidden foe's named move |
| `T5-p34-kind` | gameplay, A3 | R2: promise 34 as worded fails for the cairn road and the mason |
| `T5-forge-fold` | gameplay, A2 | LN111: the forks' forge plan raises the Fold that does not count |

## Decisions

- **LN111's change is the ring rule, not the player.** No player changed. The alternative was to also mend the forks'
  forge plan, for 7 more points [-1, +14]. Overrule: take ask `T5-forge-fold`.
- **R2: LN110's deck keeps "a copy" as a copy of the first-morning card**, as T5 r9 built it. LN110 says "its first
  reward not a copy", and each road's plan takes its kind first. On the looker's reading the reward is outside the road's
  kind. On six such decks the order line reads 24.0% to 34.9%. The budget line fails for Drive Home with Swing Through
  or Read the Grain (27.7%, 27.2%) and for Temper with Read the Grain (26.6%).
  Promise 34 is a separate case: its words say "other than copies of its own kind". Read as rule `course.count` defines
  "own kind", the promise fails for the cairn road and the mason: the seed alone 0% and with Read the Grain and Swing
  Through 0%, on both roads. I left the promise's words as they are and filed that failure to A3. Overrule: either
  rewrite `SECOND_FIGHT_DECKS` to a reward outside the road's kind, or change promise 34's words to "copies of its
  first-morning card".

## Done, and open

Done:
- LN111: one probe per theory, the rule named and changed, confirmed on confirm seeds.
- R3, R4 and R5; F2 to F5 in this lane; S2.
- Four asks filed.
- The gate passes and the suite is green.

Open, worst first:
1. **Temper breaks the game from one forged edge** (looker-first-timer F1). Asks `T5-strength-tier` and
   `T5-smith-forge`; band `bold.far-stronger`, which passes and cannot see it.
2. **A standing Fold's chip says it grows, and two Folds look alike** (S1). Ask `T5-fold-chip`.
3. **Promise 34 as worded fails for the cairn road and the mason** (R2). Ask `T5-p34-kind`.
4. **The played game has no first morning** (r9's open item 3). Ask `T5-first-morning`.
5. **The forks' run player raises the Fold that does not count.** Ask `T5-forge-fold`.
6. **Incoming leaves out a hidden foe's named move** (F6). Ask `T5-hidden-incoming`.

Left to other stages, each on its filed ask: the first minute's order line (`T5-first-minute`, A3), Light the Room's
reading (`T5-lightroom-want`, A3), the King idling (`T5-king-idles`, A4), starter copies in the offers
(`T5-pool-copies`, A3), and looker-screen's routed V1, V2, V4 to V6 and V8 to V10. The integrator commits the tree.
