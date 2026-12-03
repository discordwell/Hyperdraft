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

## Progress log

- Started. No earlier notes file.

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
so F2 reaches play only there (and the boss's Debtors' cast names, cosmetic).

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
restores the file from memory. 26 mutations:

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
