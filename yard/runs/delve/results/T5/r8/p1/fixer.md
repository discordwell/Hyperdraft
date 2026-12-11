# T5 r8 p1: fixer

Stage T5 (probes) of `delve`, round 8, after the owner's send-back (LN44, LN70). I fixed the triage's findings F1 to F9
in the gameplay lane (`yard-trunk-lanes/gameplay`, on `6b5a9ac8d`, uncommitted), read every fork again on the new
starter, and ran the gate.

**The gate passes:** `pnpm yard check --stage T5 --game delve`, in the lane, on the final tree:
`pass band bold.far-stronger examined 22`. The starter's top card is the Pick (+4.3 points of damage over effort,
against Drive Home's +25.7 before). No card carries a deck with nothing arranged: the strongest, Light the Room, is
+15.2, 1.4 times the Cairn (bound 1.0, the line 1.6).

The delve suite is green: 601 passed, 5 expected failures (below), 2 skipped, 3 todo. All 286 files of the fast
gameplay projects (`vitest --project 'game*'`) pass. `tsc -p games/delve` is clean. I did not run the whole-game loop.

Every whole-run number is Hard, 200 dev seeds a road, paired by seed, played by the strong player: beam 60, ore at 3,
and the insertion search (LN105). My scratch folder holds every result:
`yard-trunk-lanes/delve/scratch/T5/r8/p1/fixer/`.
- `b1/`: the plain starter's readings before the write-back.
- `b2/`: every fight fork, read again on the plain starter.
- `b3/` and `b4/`: the final readings.
- `lr/` and `lr3/`: the Light the Room probes.
- `str/`: its strength probes.
- `fm.ts`, `p34.ts` and `lr.ts`: the readers.

## F1: the starter is plain hits and guards (LN109)

`STARTER` (`mechanics/course/kinds.ts`) is now three Picks, a Mattock, a Chisel, three Braces, a Drystone Wall and a
Lampstone. Drive Home, the Cairn, Read the Grain and Swing Through are rewards (each was already uncommon). Drive
Home is still the cairn road's first-morning card (`content/seeds.ts`). Each seed is now its road's scaler with none
of its partners. Drive Home's height is not cut.

**Promise 34 (LN84): a road is built during the run.** Each road's first-morning card with no reward taken, against
the same deck taking cards that are not copies of it (`p34.ts`, final tree):

| Road | Seed alone | Built | Act 1 cleared, built | Own cards' share of damage |
|---|---|---|---|---|
| cairn | 0% (dies at fight 5.3 on average) | two Cairns: 81.5%; and Read the Grain: 83.0% | 93.5% | Drive Home 54% |
| mason | 0% (Act 1 24%) | two drystone walls: 80.0% | 93.5% | walls 64%, Fold 26% |
| smith | no edge worked: 0%; every edge worked, no card: **97.5%** | two Picks 85.5%; Grain and Swing 95.5%; Sledge and Hone 89.0% | 96.5% to 100% | edges 100% |

It holds for the cairn road and the mason: a card taken is now better than the cards it sits among (LN77). It does
not hold for the smith if the forge counts as no reward. My theory: the starter's five edges are Temper's partners once
the forge works them, and any added card costs a draw.

**LN96, as it now stands.** Before LN109, five of the starter's ten cards raised, doubled or counted the others. Now
one does (the Chisel).

**Bosses felled on their first Work** (LN74): none for the cairn road or the mason. For the smith with every edge
worked: the Great Tor 5.5%, the Mason 3.0%, the King 0%.

## F2: Light the Room leaves its block after its Work (LN78, LN85 to LN88, LN102)

**The cause, tested (LN86).** On the plain starter, keeping its block for the fight, it lowered every road:

| Road | Without it | With it |
|---|---|---|
| cairn | 81.5% | 67.0% |
| mason | 89.5% | 80.0% |
| smith, two worked edges at most | 49.0% | 24.0% |

After it was set, a card waited with no block free in 81%, 67% and 54% of Works. Moving it off the course after its
Work lifted each road by 10 to 13 points. So on this starter its block is its cost (LN88). LN99 read no cost on the
old starter, where Drive Home and the Cairn ended fights first.

**The fix.** It now holds its block only for the Work it is set, then stands beside the course as Temper does
(`beside: true`). Promises 5 and 33 and rule `course.stands` say so.

**The fork's own runner** (`players/forks.ts --fork light-room`, final tree, forks as written back):

| Road | Without it | With it | Gained, lost | (b) a card waits for a block | (c) its share of damage |
|---|---|---|---|---|---|
| cairn | 81.5% | 80.5% | 20, 22 | 70.5% | 8.5% |
| mason | 80.0% | 83.0% | 25, 19 | 63.9% | 15.1% |
| smith | 7.5% | 5.0% | 9, 14 | 42.4% | 20.2% |

The direction holds: (a) is at or above none for the mason, and (b) is lower on every road.

**Tried and not taken.** LN102 asks it to save health. A Guard at every Work did that, but it carries the starter with
nothing arranged:
- Guard 6: +3.5, +13.5 and +5.0 points, but `bold.far-stronger` failed: +23.6 health a fight, 2.1 times the Cairn.
- Guard 3: 1.8 times the Cairn, which also fails.

I filed ask `T5-lightroom-leaves` to graphics: LN108 draws a built Light the Room as a light that keeps its block.

## F3 to F8: words and one event

- **F3.** The seam line counts a lift the hand can lay to the digger's left: one or two cards with a tier op, in the
  free blocks before it. A dry run of the Work decides it (`tierAt` takes `before`). The line now reads: "dig it with
  Pick on block 4 once Cairn is laid to its left."
- **F4.** A heard Struck Lode emits a new course event, `loosed` (n: ore), before its ring: "Struck Lode on block 1
  shakes 1 ore loose." The noise still hears only `dug` and `rang`.
- **F5.** The Fold's words: "At 0 health it lies flat and keeps its block, and stands again only when it next fires."
- **F6.** Temper's words: "..., one laid on the face to dig counted too". Rule `course.temper-row` says it too.
- **F7.** A row laid over a thing that stands while blocks are free: "Cairn stands on block 2, and a card is laid over a
  thing that stands only when no block is free (blocks 1, 3 and 4 are free)".
- **F8.** A Work that passes two marks: "The dark heard you twice over. One thing wakes for it, and it will come
  heavier."

## F9 and the forks

I read every fork again on LN109's starter. The changes moved several forks past the job's interval, so I say so in
each fork's `settled.why`.

| Fork | On the plain starter | Ruling |
|---|---|---|
| fell-turn | (a) 28.8%, (b) 22.7% (was 51.3 / 1.8); five blocks 38.9 / 13.6; first hand one 31.0 / 21.7; none 31.1 / 21.4; flat wall keeps 19.2 / 41.8; open 21.6 / 42.6 | **Moved far past the interval, and no arm holds a line.** Kept at four blocks (LN43, LN20 (2)). Open item 1. |
| fell-light | light less than never laid by 1.25, more than a Brace by 0.29 (was 4.28 more) | Closer, still unmet. Kept. |
| spike-bill | the meadow's act clears 0 of 20 for the Pick, Temper and the Fold; Fold bill +30.75 | Open as ring-and-a-half, for A2 (LN29). |
| walls | a wall stands 42.3%, mason 4.86 turns | Kept. |
| won-fight | 4.4% of dig turns dig on the winning turn (was 11.4%) | Kept: the direction's way. |
| seam-pay | part 32.7%, whole 13.5%, none 53.8% | Kept: moved toward the direction. |
| course-length | unchanged (no starter card in its decks) | Kept. |
| draw | blocks bind 66.9% on four blocks (was 76.2%) | Kept. |
| dig-price | the meadow's best share 40.5% (ore at half) | Kept: every arm holds the direction. |
| mason-blow | as decided 90.5%, (b) 31.24%, (c) +9.0. **strike-base 83.0%, 28.98%, +1.5.** strike-none 23.0% (fails (a)); fold-squares 90.0% and topple-fold 93.0% (both raise (b)) | **strike-base**, as the triage picked. |
| temper-step | as decided 99.5% and 4.0 / 7.0 / 18.5% first Works. **two-a-step 97.5%, 5.5 / 3.0 / 0%.** waits 93.0%, never; whole 96.0%, 39 / 28.5 / 29.5%; quiet 100% and as decided's (b); bar-by-place 0.5% | **two-a-step**, as the triage picked. |
| light-room | above | Closed on its one arm. |

**The write-back.**
- `tuning.ts`: `foldFresh` "base" and `temperPer` 2, each with a dated comment.
- Arm `strike-base` became `strike-whole` (it sets "whole" back), and `two-a-step` became `three-a-step` (it sets 3
  back). The job's chunk ids and commands are renamed to match.
- Promises 28 and 29 are rewritten.
- Rules `course.fold-strike` and `course.temper-row` are now read off the tuning, so they follow it.
- `OPENED_FOR_T5` is empty.

**The write-back checked.** On the written-back tree, each fork's as-decided arm reproduces its picked arm's reading
exactly:
- mason-blow: 83.0%, 28.98%, +1.5.
- temper-step: 97.5%, 5.5 / 3.0 / 0%.

**The routes each arm leaves.** Every arm still leaves all three roads.
- strike-base asks the mason to stand its walls before they hit.
- two-a-step keeps the smith's arrangement: worked edges laid in one Work.
- The smith is now the strongest road, at 97.5% (open item 2).

## LN65: the first minute on confirm seeds

Fork fell-turn's runner, as decided, confirm seeds 100 to 299, Hard, 7,000 fights: (a) 27.6%, (b) 25.4%. LN30's
lines are at least 44.8% and under 8%. LN65 says the first foes then ask for an order. I measured the levers the
first foes and the fork have, on 20 dev seeds:

| Lever | (a) | (b) |
|---|---|---|
| snaps on every meadow foe, up to 10 | 38.2% | 19.7% |
| lit-takes-a-tier | 36.1% | 24.9% |
| a Hone for a Brace | 33.2% | 13.2% |
| two Hones | 30.0% | 8.7% |
| Read the Grain and Swing Through kept in the starter | 43.7% | 22.4% |
| every fork arm (best: five blocks) | 38.9% | 13.6% |

None reaches the lines. **What stands in the way:** (b) counts a turn with nothing standing or built as a budget
turn, and (a) needs cards whose worth depends on their place. A starter of plain hits and guards has neither in most
turns. The lines were a property of the row-engine starter that LN109 removes.

**What I did with the tests.** `first-minute.test.ts` (two tests) and `first-minute.soak.test.ts` (two line tests,
and the reference player beating the Tor) hold the broken lines as `it.fails`, with the numbers in their comments. A
test turns red if its line is reached again. The careless Tor still loses (0%). The no-turn-1-win test passes again.

## Broken promises

1. **LN30's first-minute lines (LN20 (1), LN23 (1), LN27, LN65)**, by LN109's starter. Open item 1.
2. **Promise 34, for the smith.** The forge alone wins 97.5%, and any card taken lowers it. Open item 2.
3. **The meadow's decks no longer beat the Great Tor alone** (LN32 (1)'s other clause): the reference player wins 14%
   at Regular and none on Hard. Whole runs with a road built clear Act 1 in 93.5% to 100%.
4. **fell-light's direction**, as before: the light now loses only 0.29 more than a Brace.
5. **spike-bill's direction**: still open.

## Carried from round 6, and dropped

Carried:
- the fork table and the `settled.why` form, with the triage's round-8 texts kept and my re-read appended to each;
- spike-bill open for A2;
- fell-turn kept at four blocks by LN43;
- LN100's regression seeds (below).

Dropped:
- T5 r2's starter (LN27), by LN109. The tests that read old traces now name the deck they were read on:
  `runs.test` `LN100_DECK`, `value.test` `TRACE_STARTER`, and the looker's starter in `probes-r3`.
- LN99's "Light the Room keeps its block", on the new measure.
- The pinned round-6 numbers (3 / 9 / 18, the whole first strike), rewritten to the picks.

## Decisions

See `decisions` in the result. In short:
- the starter is LN109's first arm;
- the first-minute lines are held as known failures;
- Light the Room moves beside the course, with no Guard;
- strike-base and two-a-step are written back;
- the cairn road's seed stays Drive Home alone;
- fell-turn stays at four blocks.

## Done, and open

Done:
- F1 to F9, each fixed at its cause.
- The gate passes.
- Every fork read again on LN109's starter, and the two picks written back and checked.
- Promise 34 read in whole runs.
- LN95 and LN96 written into `docs/yard/delve/mechanic/synthesis.md` (the head and section 3).

Open, worst first:
1. **The first minute's two lines are broken by the plain starter** (above). It waits on a ruling: either the lines
   (LN30) give way to LN109's starter, or the first foes get a new kind of ask. Overrule: put Read the Grain and Swing
   Through back in the starter. That comes within about a point of (a), leaves (b) at 22%, and is untested at the gate.
2. **The smith is the strongest road, and promise 34 fails for it.**
   - Every edge worked, the smith wins 97.5% against the cairn road's 81.5% and the mason's 80.0%, with no card taken.
   - With two worked edges at most it wins 7.5%: the smith is all forge.
   - `bold.far-stronger` cannot see it, since it reads cards at the starter's tier (ask `T5-strength-tier`, open).
   - The cause is the starter's five edges. A2's Hard tuning (LN52, LN66) and A3's pool take it.
3. **Light the Room is a card a deck wants only for the mason** (+3.0). It is no longer a dud by the fork's direction,
   and the gate rejects every Guard tried. LN102's "saves health in Act 3" is not met.
