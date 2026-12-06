# Fixes check: rule 129, bookkeeping and bots, checked without trusting them

Goal: the balance numbers mean what they say. Three fix steps on `yard-fixes`
(7e4793de bookkeeping, b4f14a7c bots, 792a5352 rule 129) claim to close
review-4a's R3, R10, R17, R23/R39, R24, R25/R43, R26/R40, R27, R29, R42 and two
forecast readings (rules 47, 154). This step checks each claim by its own
probe or by breaking the fix, merges the main line, runs the whole suite and
measures T2, the mid dial and greedy against the branch's start 16582ba1.

Labels: measured (I ran it), inferred (read from code), guess.

Branch start: 16582ba1. Head at the start of this check: 2b222e73.
Machine load at the start: 45-56 on 16 cores (measured, `uptime`).

## Verdict

- Every fix the three steps claim holds where it was put: each of the 24
  one-line reversals fails its regression test, except two half-pins (R42's
  street fallback had no test, now added; R17's test pins the start record but
  not the sampled plays). Measured.
- Rule 129 is still broken in two places the fixes did not reach (measured over
  300 seeds, pinned as `it.fails` in packages/sim/test/rule129-probe.test.ts):
  **F1**, a card's place in every deal follows the run-wide card counter, so
  any card gained, skipped or made earlier moves every later card (1,378 moved
  shuffles in 149 of 300 seeds); **F2**, an intent roll follows the
  encounter's arrival counter, so in Big Sal's back office a Goon killed early
  changes a later Goon's punches and grabs (14 picks in 11 seeds). Inferred:
  neither biases balance (each draw is still fair); both break the rule's
  sentence and loosen sim:ab's pairing whenever two arms gain different cards.
- Hidden information holds: the hidden-state and screen-truth tests pass and
  an own twin probe finds no difference a public sample can see. Measured.
- The main line merged twice with no conflict; one main-line test needed the
  cellar's forced turn-1 hand after rule 129's deals. Nothing fails on the main
  line alone. Measured.
- Against 16582ba1: T2 and greedy unchanged; the mid dial (epsilon 10) wins
  +3.0 points [-0.5, +6.5] and ends Act 1's last fight +3.39 HP [+0.94,
  +5.84]; T2 and the mid dial run about a fifth faster. Measured.

## Progress log

- Started. No earlier notes file.
- Rule 129 table, probe, 300 seeds; mutations; twins; merge fe7e8549; suite;
  measurements; second merge bcd1a2a7 (main line dad3ee86).

## 1. Rule 129, derived from the code

Every place the engine takes a random number (inferred, from a grep of
`packages/core/src`, `packages/mechanics/src` and `packages/content-noir/src`
for every function of rng.ts; mechanics and content take none):

| Where | Function | Keyed by | Can a choice the rule calls unrelated change it? |
|---|---|---|---|
| new-run.ts cold open (rule 161) | rollBelow(coldOpen, 0, opens) | seed | No. Fixed list. |
| leads.ts eliteDays (rule 121) | rollBelow(eliteDays(act), i, window) | act, i | No. Fixed windows. |
| leads.ts day's new lead | rollFrom(lead(act, day)) by lead id | act, day; candidate's own roll | Only through the pool (offered, playable), which the rule allows. |
| leads.ts day 2's leads | drawFrom(openingLeads(act), n) by lead id | act, n | Same. n counts draws; the day-2 elite comes from a roll. |
| leads.ts street fallback | same draw as the caller | as above | Same. |
| days.ts walkBeat (rule 111) | rollIndex(street(act, day), cases) | act, day | No. The list is the act's street leads, fixed. |
| rewards.ts card offer | rollBelow rarity n, drawFrom card n+1, rollBelow upgrade n+2 | case (street: act, day), slot | Rarity threshold reads rarePity (rule 124, named); the pool is every reward card. No. |
| rewards.ts elite relic, bonus relic, boss relics | drawFrom(relic(enc) / bonus(enc, i) / bossRelics(act)) by relic id | as named | Only through owned relics (the pool). |
| fence.ts stock | rollBelow rarity 2i, drawFrom card 2i+1, rollBelow half price, drawFrom relic | act, visit | Cards: no (whole card list). Half price: a slot of 6. Relics: owned ones only. |
| encounter.ts cast name (rule 146) | rollFrom(cast(enc, slot)) | case, slot | Only closed cases (the pool). |
| summon.ts arrival cast | rollFrom(cast(enc, arrival, uid)) | case, **enemy uid** | **Yes (F2).** The uid is the encounter's arrival counter. |
| zones.ts first shuffle and reshuffles (rules 95, 19) | rollShuffle(shuffle(enc, n)), each card by itemRoll of its **uid** | case, shuffle count, card uid | **Yes (F1).** A card's uid is the run's card counter. |
| intents.ts pattern pick (rule 48) | rollPick(intent(enc, actor, turn)), actor = **enemy uid** | case, uid, turn | **Yes (F2).** |
| bill.ts Blur, Reeling (rules 166, 169) | rollIndex(blur(enc, turn, place) / reeling(enc, turn)) | as the rule names | Chance reads Drunk, which the rule ties to it. No. |
| public-sample.ts | hash32, shuffled on sample keys | the public key | Not a game roll: samples only. |

**F1 (defect, measured).** `createCard` (engine/lookup.ts:47) numbers every
card from one run-wide counter (`run.nextCardUid`), and rollShuffle gives each
card the item roll of that uid. Every card gained before a card (a reward taken
or skipped, a Fence buy, a Ragpicker's Bruise, a card a card makes) shifts its
uid, and so its place in every later deal. Within an encounter, two cards made
in the other order swap uids, so the order of plays still changes a deal.
**F2 (defect, measured).** `newEnemy` (engine/encounter.ts:70) numbers enemies
from the encounter's arrival counter, and the intent key and an arrival's cast
key use it. In Big Sal's back office, Call the Boys brings a Goon only while
fewer than 2 stand, so killing a Goon earlier gives every later Goon another
uid, and so other punches and grabs. Act 1's only random pattern is the Goon's,
so F2 reaches play only there. The boss's Debtors draw their faces on the
same uid-keyed key (summon.ts), so a Debtor killed earlier can change a later
Debtor's face: inferred from the code; the 300 seeds below saw no face move.

Probe: packages/sim/test/rule129-probe.test.ts wraps rng.ts's six roll
functions (vi.mock), logs every roll taken inside a real `step` or `newRun`,
and plays greedy (SearchBot G1) runs that differ in one choice: another play
(`play`), the same card at another enemy (`target`), skip or another card at
a reward (`reward`), another board action (`board`). Later rolls are matched by
what they decide, with cards named by where they were gained (day, screen,
card, ordinal) and enemies by case, arrival turn and type, never by uid. Checks:
a shuffle keeps the cards both piles hold in the same relative order; a pool
draw whose pick is in both pools picks the same; an intent, index or below
roll with the same inputs gives the same result.

Measured, 300 dev seeds (dev[0..300), 1,196 forked runs, 132 s):
checked 15,378 shuffles, 6,901 intent picks, 34,111 pool draws, 33 index
and 123,053 below rolls. Moved: 1,378 shuffles in 149 of 300 seeds, every one
with a card whose uid differs between the runs (F1); 14 intent picks in 11
seeds, every one a Goon in big_sals_back_office whose uid differs (F2), e.g.
seed 1000220, target fork (card 10 at e2 instead of e1): a Goon that arrives
on the same turn in both runs is e4 in one and e5 in the other, and its
turn-6 intent is a Punch in one and a Grab in the other. Nothing else moved: no shuffle out of order among cards with the same
uid, no pool draw, no intent with the same uid.
The same probe at the branch start 16582ba1 (30 seeds): 459 shuffles out of
order with no uid difference in all 30 seeds (R3, as found), plus F1 and F2.
So the probe sees R3, the fix removed it, and F1 and F2 were there before.
The probe is committed with F1 and F2 pinned as `it.fails` on six seeds where
the 300-seed run saw them (`YARD_PROBE_SEEDS=300` reruns the full check).

## 2. Each fix broken on purpose (measured)

Script: scratchpad `fixcheck/scripts/mutate.py` puts one line back (plus an
import where the old line needs one), runs the fix's regression test, and
restores the file from memory. 24 mutations of the fixes (and three of
public-sample.ts, for section 3's probe):

| Fix | Mutation | Regression test |
|---|---|---|
| R3 | rollShuffle back to Fisher-Yates over the pile's order | reshuffle-129: 2 R3 tests fail |
| R3 | the same, read by rule 95's first shuffle | reshuffle-129: first-shuffle test fails |
| R42 | day's new lead by position (rollIndex) | pool-draws-129 fails |
| R42 | day 2's leads by position | fails |
| R42 | street fallback by position, as the base had it | **no test failed**; the new street test fails (below) |
| R42 | card offer by position | fails |
| R42 | elite, bonus and boss relics by position (rollRelics) | 3 tests fail |
| R42 | Fence cards by position | fails |
| R42 | Fence relics by position | fails |
| R42 | cast name by position | cast-129 fails |
| rules 47/155 | an actor that never acts read as it stands | forecast-readings: 2 tests fail |
| R10 | a soured return counted as an offer | harness-books R10 fails |
| R10 | souring counted as cold | fails |
| R23/R39 | encounters opened only on arrival from another screen | harness-books R23/R39 fails |
| R23 | playRun counts only steps from outside an encounter | harness-books R23 playRun fails |
| R26/R40 | A/B headline back to final HP | harness-books R26/R40 fails |
| R26/R40 | fightHp read after the heals | fails |
| R24 | each one-sided test at the full alpha | sprt: 2 tests fail (9.07% > 5%) |
| R27 | relics credited from the final state | harness-books R27 fails |
| R27 | relic ties to the first listed | harness-books R27 fails |
| R17 | sampled encounters' plays back in the run table (one of the fix's two lines) | **census-reach still passes** |
| R17 | sampled starts and plays both back in the run table | census-reach fails |
| R25/R43 | planKey reads the hidden parts again (nodeKey of the state) | plan-cache: 3 tests fail |
| R29 | rollouts play `horizon` ends of turn again | c3-horizon fails |

Two gaps, neither a wrong fix:
- **R42's street fallback had no test.** The base's positional draw put back
  into drawLead's street branch passed every test. Added "R42: a street lead on
  the board changes the street fallback only when it is the one drawn" to
  pool-draws-129: it passes on the fix and fails with the base's draw ("seed 1:
  s3 out of the pool, not drawn: expected [ 's1' ] to deeply equal [ 's2' ]").
  A draw that always takes the first street lead still passes it, as it does the
  other stability tests: stability cannot see a draw that never varies.
- **R17's test pins half the fix.** census-reach reads only boss relics, which
  are static and count when held at a start (recordStart). Putting the sampled
  encounters' plays (their fired triggers) back into the run table alone leaves
  it green. Inferred, not fixed: the fix itself does split both.

Rule 154 ("current Block") changed only its sentence, so there is no line to
break. Read against the code (inferred): forecast.ts plays the end of your
turn and the enemy turn on a copy, and Incoming's after-Block number is the
hits as they land on the copy's Block, so Block gained during the enemy turn
(Mouthguard) counts. forecast-readings' rule 154 test checks this case.

## 3. Hidden information (measured)

`pnpm vitest run packages/protocol/test/truth packages/sim/test/hidden.test.ts
packages/sim/test/plan-cache.test.ts`: 14 files, 70 tests pass.

Own probe: packages/sim/test/hidden-twins.test.ts. From whole greedy runs
(every screen, every turn) and sampled encounters, each state gets twins that
differ only in a hidden part: the run seed, the unseen pile's order, and the
pick of an enemy or Scene intent the screen does not show (rule 155). A twin
counts only when its observation is identical. On every counted twin the
PublicModel's key, samples 0-2, planKey and the greedy bot's decision must
match. 60 runs: 7,891 seed twins and 5,210 unseen-order twins, 0 differences.
300 sampled encounters: 4,848 seed, 3,388 unseen-order and 10 hidden-pick twins
(encounters 53000134, 53000150, 53000184), 0 differences; no twin was skipped
for showing on the screen. Its teeth: a sample that keeps the true unseen
order, the true seed, or a pick the screen shows as nothing each fails it.

## 4. The main line merged (measured)

`git merge hyperdraft-yard-design-64a80661` at a52db4b2 (12 commits: client
skin B, art tools, notes, the Act 1 diagnosis docs) merged with no conflict:
fe7e8549.

On the merge: `pnpm typecheck` passes; `pnpm lint` passes (20 tests).
`pnpm test` at load 100-205 on 16 cores: 17 failed of 2,677. Sixteen were
timeouts (5 s, 6 s and one 120 s), and the same 11 files rerun at load 35-48
with 3 workers pass (395 of 395). The 17th was real and the merge's:
client/test/encounter/skin-b.test.ts (new on the main line) played Snoop from
the cellar fixture's turn-3 hand, which an unforced reshuffle deals; rule
129's keyed shuffle deals that turn Duck, Shot of Rye, Jab, Gumshoe, Jab.
Fixed in 079e9e5b: the check takes the cellar's turn 1, whose hand the
example's stated first shuffle deals.
`pnpm wiki:check`: every check ok (174 rules, 55 examples, 59 enemy
statements, manual 11,977 words, 14,893 links).
`pnpm sim:coverage --workers 4`: exit 0, 0 problems, 0 stalemates; T2 493 of
500 won. Never in a run: 3 cards, 17 relics (10 are boss relics, never held
in a fight while Act 1 is the last act), 2 Habits, the Chorister's 2 actions
(the Act 3 sample), the_paddy_wagon_act1 and its Scene action. Of those, only
hair_of_the_dog and the Chorister's actions never fired in a sampled
encounter either.
`pnpm client:build`: builds.

The main line alone (a52db4b2, a scratch worktree): typecheck passes, lint
passes, `vitest run --maxWorkers=4` passes 2,638 of 2,638 at load 7-15.
Nothing fails on the main line alone.

## 5. The numbers after everything (measured)

Base: 16582ba1 in a scratch worktree (removed after). Head: 079e9e5b (the
fixes, this check's tests and the merge). Script: scratchpad
`fixcheck/scripts/measure.ts` drives each commit's own engine and bots
(`makeBot` from the same flags sim:runs takes) on dev[0..500) with 4 worker
threads, and reads every number from the events `step` returns, so both
commits are measured the same way whatever their harness books: Act 1 won (the
boss's encounterEnded is a victory), HP at the boss's encounterStarted, HP at
the act's last encounterEnded before any heal (0 on a loss), wall time per run.
Paired by seed; intervals are 95%. Check on the script: its base T2 (493 won,
boss-start HP 68.98) and base mid dial (451 won, 460 reach the boss, 57.41)
equal the bots step's own "before" through the harness.

| Bot | Act 1 won, base / head | Paired diff (points) | HP as the boss starts | Paired diff | HP as the last encounter ends | Paired diff |
|---|---|---|---|---|---|---|
| T2 | 493 / 493 | +0.0 [-1.5, +1.5] | 68.98 / 69.10 | +0.11 [-0.28, +0.50] (499 pairs) | 62.75 / 62.86 | +0.11 [-1.08, +1.30] |
| Mid dial (T2 fallible 10) | 451 / 466 | +3.0 [-0.5, +6.5] | 57.41 / 58.84 | +1.64 [-0.00, +3.29] (435 pairs) | 41.35 / 44.74 | +3.39 [+0.94, +5.84] |
| Greedy | 478 / 479 | +0.2 [-2.3, +2.7] | 60.05 / 59.92 | -0.07 [-1.50, +1.36] (466 pairs) | 48.50 / 48.76 | +0.25 [-1.80, +2.31] |

Reading (inferred): T2 and greedy did not move; every interval holds 0. The
mid dial is stronger: it ends Act 1's last fight 3.4 HP higher and the
boss-start and win intervals sit at or just past 0. That matches the bots
step's own reading: a turn now takes about half as many searches, and the
fallible pick is made at each search, so epsilon 10 errs about half as often.
The skill dial's table (balance-bots.notes.md) was measured on the
re-planning bot and no longer says what epsilon 10 means.

Time per run. The 500-seed passes ran one commit at a time while the
machine's load swung from 8 to 69, so their times compare loads, not code
(T2 1.05 -> 1.48 s, mid dial 4.15 -> 1.33 s; not used). Timed again with base
and head running at once, 2 worker threads each, on dev[0..300) (load 16-25):

| Bot | s per run, base / head | Paired diff | p90 base / head |
|---|---|---|---|
| T2 | 1.664 / 1.293 | -0.371 [-0.541, -0.201] | 2.91 / 2.33 |
| Mid dial | 1.873 / 1.571 | -0.302 [-0.484, -0.120] | 3.12 / 2.70 |
| Greedy | 0.061 / 0.060 | -0.001 [-0.003, +0.002] | 0.09 / 0.09 |

T2 and the mid dial are about a fifth faster (the plan cache now hits);
greedy, which never caches a plan, is unchanged. Each pass's outcomes agree
seed by seed with the 500-seed pass on the 300 seeds both played (0 of 1,800
rows differ), so the runs are deterministic and the timing pass measured the
same games. On those 300 seeds alone the mid dial wins +4.7 points [+0.3, +9.1]
and ends the last fight +4.40 HP [+1.29, +7.52]: the same direction as the
500-seed table, which is the one to quote.

## Second merge and the final suite (measured)

The main line moved to dad3ee86 during the check (skin B's verify fixes and the
Act 1 diagnosis docs; no engine, sim, content or wiki file). Merged again with
no conflict: bcd1a2a7. Then: `pnpm typecheck` passes; `pnpm lint` 20 passed;
`pnpm test` 2,681 passed, 2 expected fail (F1, F2), 1 failed: players'
cli.test.ts timed out at 5 s at load 75 and passes alone (3 of 3). It spawns
the session CLI as subprocesses and timed out in the first merged run too;
its 5 s budget does not hold under this machine's load (it passed on the main
line alone at load 7-15). `pnpm wiki:check` all 8 checks ok. `pnpm
client:build` builds. `pnpm sim:coverage` was run on fe7e8549 (section 4);
the second merge changed no file it reads.

## For the next step

- F1: name a card's shuffle roll by something earlier choices cannot shift,
  for example its card id and its copy number among cards of that id (a card
  stores the number when created), not `run.nextCardUid`. Fix at createCard /
  rollShuffle's item id. Every seed-pinned deal moves with it.
- F2: name an enemy's intent and arrival-cast rolls by its slot (a case's
  enemies) or by where it arrived (the summoning actor, turn, operation and
  index), not by `enc.nextEnemyUid`. Fix at newEnemy / rngKeys.intent.
- Re-measure the skill dial's table before reading any mid-dial arm.
- R17's test: add a trigger relic that only a sampled encounter fires.
