# T5 r10 p0: looker-rules

The game as it stands at the lane's head (`82671b52a`: T5 r9's checkpoint with the trunk merged; the lane is clean),
held against the module's rules, the plan's 34 promises and the owner's rows. I fixed nothing. Late notes read: LN1 to
LN111.

Every whole-run number below is Hard, played by the strong player as the forks seat it (t2 at beam 60, ore at 3, the
module's search), on dev seeds 0 to 99, paired by seed. Each run uses a road's plan from `players/forks.ts`
(`ROAD_PLANS`). Intervals are 90%, by resampling seeds. Every probe, its output and its reader are in my scratch folder,
`yard-trunk-lanes/delve/scratch/T5/r10/p0/looker-rules/`. Each finding names the file that shows it again.

## Findings for the fixer, worst first

### R1. The second Raise the Fold (LN111): each theory read by its own probe

At this head (mason-blow on strike-whole) a second Fold, given after the third fight won, drops the mason from 90% to
50% (−40 [−49, −31]; 2 runs gained, 42 lost). LN111's numbers (78.0% to 21.5%) were read on strike-base.

`fold2.ts` changes one thing per row (`fold2-100.json`, `p34-100.json`, `fold3-100.json`). Rows marked "player" change
only what the player does. Rows marked "rule" change a rule for the probe.

| Row | What changes | Mason runs won | Against |
|---|---|---|---|
| mason | nothing (no second Fold) | 90% | |
| second Fold | a Fold given after fight 3 | 50% | −40 [−49, −31] mason |
| a Pick instead | deck place: a Pick in its place | 82% | −8 [−15, −1] mason |
| a dead card instead | deck place: a Dazzle the course never lays | 82% | −8 [−15, −1] mason |
| second Fold, no two on the course | player: the search never leaves two Folds standing | 65% | +15 [+9, +22] second Fold |
| second Fold, forge one | player: the forge raises only the first Fold | 44% | −6 [−17, +5] second Fold |
| second Fold, forge one, first hand larger | player, and rule: the first hand deals the larger Fold (R3) | 73% | +23 [+13, +33] second Fold |
| all three | the three above together | 82% | 0 [−2, +2] a Pick instead |
| mason, rings silent | rule: `tuning.mech.noise.ring` 0 | 98% | +8 [+4, +13] mason |
| second Fold, rings silent | rule: ring 0 | 95% | −3 [−7, +1] mason, rings silent |

What each row says:

- **The deck place is not the cause.** A Pick in the second Fold's place costs 8 points. So does a card the course never
  lays (a Dazzle made dead by the tuning's `dead`), so a draw that cannot be laid costs no more than a plain one.
- **Two Folds on the course cost about 15 points.** Two Folds stand on the course as 896 of 7,658 Works begin. A Fold
  that the Work does not count ("If two of these stand, only one counts") still holds a block for the fight, lies flat
  and keeps it at no health, and rings at every fire. Forbidding the row brings back 15 points (+15 [+9, +22], 17 runs
  gained, 2 lost), and leaves the mason 25 points under its own reading.
- **The forge.** The run's forge order (`FORGE_MASON`: `fold` first, each kind's lowest tier first) sends 204 of 890
  raises to the second Fold. Forging only the first Fold, alone, reads −6 [−17, +5] against the plain second Fold: no
  gain. R3 is why that row is not a clean test: with the Folds at different tiers, the first hand deals the stone Fold
  in about half the fights. With the first hand dealing the larger Fold, forging one Fold brings back 23 points.
- **All three player fixes together leave a deck place's cost.** The second Fold then costs exactly what a Pick costs
  (82% against 82%; 1 run gained, 1 lost). LN75 excuses that.
- **Noise is how the misplays cost.** With every ring silent the second Fold costs 3 points, inside the noise. The rings
  are the spikes' bill (P1): each Fold rings at every fire, and the mason pays 8 points for them. A Fold that stands and
  counts nothing, a stone Fold opening the fight, and walls left a tier low by wasted raises all make fights longer, and
  each longer fight rings more and wakes more arrivals.

**Theory, for the fixer to test (LN85, LN86):** a second Fold is not a rule working against itself. Three plays work
against it, and they cost through the noise each longer fight makes:
1. The run's forge plan (`players/forks.ts` `FORGE_MASON` with `players/runs.ts` `forgeChoice`, "each kind's lowest
   tier first") raises a Fold that the rules say does not add up.
2. The first hand deals either Fold (R3).
3. The search stands the second Fold beside the first on a block a drystone wall would count from.

Mend all three and the fall is a deck place's. The first two are the lane's own code. The third is the module's search
and its leaf (`value.ts`), or the sim's search; LN111 says which way that one goes. By LN90, the mason readings with a
second Fold (the r9 census's −77 and LN111's 21.5%) are not trusted until these plays are mended.

**Regression test, once the cause is mended:** on dev seeds 0 to 99, the mason given a second Fold after fight 3 wins
within a deck place's cost (8 points, the Pick row) of the mason without it.

### R2. Promise 34 and LN110's deck are read on copies of each road's own kind (LN84, LN110, LN75)

The words:
- Promise 34 (`bible/plan.ts`): "a deck that takes rewards other than copies of its own kind wins more Hard runs than
  its first-morning card with no reward taken".
- Rule `course.count`: "Each road counts its own kind ... Drive Home counts the Cairns standing, Raise the Fold the
  drystone walls standing". So a road's own kind is the Cairn for the cairn road and the drystone wall for the mason.
- LN84: the built deck beats the seed alone "by cards other than copies". LN110: the second fight's deck is "the
  starter with each road's first-morning card and its first reward not a copy".

What was read:
- T5 r8 (`results/T5/r8/p1/fixer.md`, "Promise 34") read the cairn road's built deck as two Cairns (81.5%) and the
  mason's as two drystone walls (80.0%), "cards that are not copies of it", that is of the seed card.
- T5 r9 wrote LN110's deck the same way (`test/helpers/first-minute.ts` `SECOND_FIGHT_DECKS`: Drive Home and a Cairn,
  the Fold and a drystone wall, Temper and a Pick). Its comment reads LN110 as "not a copy of it". The wall and the Pick
  are also copies of the starter's own cards.

Read with the words (`fold2.ts`, plans `*-seed` and `*-nc`, 100 seeds a plan):

| Road | Seed alone | Seed, Read the Grain after fight 3, Swing Through after fight 6 | With two of its own kind |
|---|---|---|---|
| cairn road | 0% (acts 0.01) | 0% (acts 0.15) | 92.0% (T5 r9, 200 seeds) |
| mason | 0% (acts 0.36) | 0% (acts 0.56) | 90% |

The first minute on decks whose reward is not a copy of the road's kind (`fm.ts`, fork fell-turn's runner, the
reference player, the meadow's seven fights, confirm seeds 100 to 299, Hard, 1,400 fights a deck):

| Deck | Order beats random (line: at least 44.8%) | Budget turn (line: under 8%) |
|---|---|---|
| Drive Home and a Cairn (LN110's deck as built) | 30.3% | 0.3% |
| Drive Home and Swing Through | 30.0% | 27.7% |
| Drive Home and Read the Grain | 32.5% | 27.2% |
| the Fold and a wall (as built) | 30.5% | 1.1% |
| the Fold and Read the Grain | 34.9% | 6.2% |
| the Fold and a Cairn | 28.0% | 0.4% |
| Temper and a Pick (as built) | 25.5% | 30.7% |
| Temper and a Cairn | 24.0% | 0.4% |
| Temper and Read the Grain | 30.4% | 26.6% |

So:
- Promise 34 holds for the cairn road and the mason only through copies of their own kind. With other rewards each wins
  what its seed alone wins (0%). The roads grow by their own kind alone, which is LN77's and LN93's question again
  ("a card taken is better than the cards it sits among").
- `first-minute.test.ts`'s new plain test ("the cairn road's and the mason's decks have no budget turn on the first
  fight") holds because each of those decks holds a second built thing of the road's kind. On the cairn road's deck
  with a reward that is not a Cairn, a budget turn could stand in for 27% of turns.

**What a fixer does:** either the decks and the promise's arms take a reward that is not a copy of the road's kind
(and the readings, the asks `T5-first-minute` and `T5-smith-forge`, and the new plain test are read again on them), or
the maintainer rules that "a copy" means a copy of the seed card, and promise 34's and the helper's words say so. I
cannot settle the word for him; `decisions` holds my reading.

### R3. The first hand deals either of two Folds by the shuffle, not the larger (rule `course.first-hand`, LN88, LN90)

`index.ts` `init` picks the counting spike by `feeding` (the walls the deck holds), and two Folds count the same walls,
so the tie goes to the shuffle's order. Rule `course.fold-strike` says "Two Folds do not add up: the larger counts",
and the first hand then holds the other Fold out ("no second of the first's kind").

Probe (`foldtie.ts`, the fixture's pack fight, 40 shuffles of a deck with a Fold at tier 3 and a stone Fold): the
first hand dealt the raised Fold in 15 hands and the stone Fold in 12 (both came in 13). A player who forged one Fold,
the plain play when two do not add up, opens about half his fights with the weaker one, and the larger counts only
once it is laid on a second block (R1).

Fix: of two spikes of one road, deal the one of the highest tier. Regression test: a deck with a Fold at tier 3 and a
stone Fold opens with the tier-3 Fold in every one of twenty shuffles.

### R4. Temper's words stop at three worked edges; the rule has no top (rule `course.spike`, promise 4)

Temper's words: "fires 2 tiers up if one of them is bluesilver or better, 6 if two are, 12 if three are". Rule
`course.temper-row` also stops at three. The count has no top (promise 29: k(k+1) tiers; `standing.ts` `temperTiers`):
four worked edges give 20 tiers and five give 30. Five are within reach: the starter's five edges (three Picks, a Chisel,
the two-wide Mattock) fill the Old Country's six blocks exactly, and the smith works every edge it draws.

Drive Home's words already say "and more with each one after". The Fold's stop at four walls ("18 with four"), which a
six-block course with five drystone walls passes.

Fix: Temper's and the Fold's words end as Drive Home's do. Regression test: each of the three scalers' words says what
comes past its last number.

### R5. Stale words in the lane's own paths (small)

`bible/forks.json`, fork `light-room`, `direction`: "so Light the Room keeps its block for the fight as decided". Since
T5 r8 it holds its block only for the Work it is set (promise 33, rule `course.stands`, `kinds.ts` `beside`).

## Checked and holding

- **Card words against the rules (`texts.txt`, every card at three tiers).** Every number matches its rule: Drive
  Home's 1 + c(c+1)/2 sizes, the Fold's (w−1)w/2 times its size, Temper's 2, 6, 12 and one step fewer in the Work it is
  set, Light the Room's 5 more each fire, Struck Lode's 3 more and its loose ore. Since T5 r9 the Fold and Light the
  Room say "1 noise each time it fires" (rule `noise.heard`).
- **Rule `course.first-hand` against `init`.** It holds but for R3: a spike first only where the deck holds its kind,
  the Fold with a wall, no second of its kind, no light that lights nothing, Light the Room and Struck Lode as any card.
- **The Fold's count and its first strike (promise 28, strike-whole).** `work.ts` reads the walls of its kind from the
  second, the larger Fold, and a drystone wall built under it strikes for its mend and the Fold's step.
- **LN110 in the build.** `first-minute.test.ts` and its soak read the lines on `SECOND_FIGHT_DECKS` with dated comments,
  and asks `T5-first-minute` (A3), `T5-smith-forge` (A2) and `T5-lightroom-want` (A3) are filed with numbers and causes.
  R2 is about which decks those are.
- **LN74.** Ask `T5-king-idles` is filed to A4. Nothing in this lane forbids a first-Work kill.
- **LN79.** No census is in the lane yet (asks `LN79-holder`, `T5-census-smith`).
- **The gate.** `bold.far-stronger` passes at this head (`run/verdicts/T5.json`, 1.2 times the next). It still reads
  cards at the starter's tier (ask `T5-strength-tier`). In its slot reading, Raise the Fold added to the starter is the
  weakest card (−10.0, 18 points of fights lost): with one wall in the deck it counts nothing, yet the first hand deals
  it first.
- **LN89, LN90: the Cairn goes first.** In 100 cairn-road runs (`grain2.ts` with `LIFTERS=cairn`, `cairn-100.json`), a
  Cairn was laid in 2,604 of 8,241 Works and never to the right of a card it lifts.

## Done

- Read the module's rules, every card's words at three tiers, the plan's 34 promises and the forks file, and held them
  against the owner's rows and LN110 and LN111.
- Ran five probes under the worker lock: 1,700 whole runs (the second Fold, one theory a row; promise 34 with and
  without copies; the Cairn's place), 14,000 first-minute fights on ten decks, and 40 first hands with two Folds.
- Wrote five findings, each with where it shows and how to see it again.

## Open

- R1 to R5 are for the fixer. R1 is LN111's defect; its probes give the theory the fixer tests next.
- R2 needs a word from the maintainer, or the decks read again; my reading is in `decisions`.
