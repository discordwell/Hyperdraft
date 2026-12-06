# Fixes: rule 129, the lead table, the forecast readings (2026-12-03)

Task: R3 (a reshuffle from the discard in canonical uid order), R42 (stable
keyed sampling for every pool that earlier choices change: leads, Fence
relics, elite and bonus relics, card offers), R10 (the lead table's double
count), rule 154's "current Block" and rule 47's fleeing enemy. Regenerate
what is generated, repair seed-pinned tests with their own finders, run the
gates, and T2's win rate on 500 dev seeds before and after.

Base: 1fcdc1c6. Labels: measured, inferred, guess.

## Progress log

### 14:25 start
- No notes file existed; starting fresh. No other process running in yard-fixes.

### 14:40 R3 and R42 written (measured unless labelled)
- Design: one primitive, rng.ts `itemRoll(seed, key, n, id)`: each candidate's
  own n-th roll of the key's stream, hashed from its id, so it reads nothing
  about the other candidates. `drawFrom(seed, key, n, pool, id)` takes the
  lowest; `rollFrom(run, key, pool, id)` is the single-roll form and honours a
  forced index (rollIndex's contract). `rollShuffle` sorts the cards by their
  own item rolls (by uid), so the deal is a function of the set only, and a
  card more or fewer keeps every other card's relative place. The existing
  counters stay (an offer's slot i draws at n = 3i+1, the Fence's relic j at
  200+j, day 2's k-th lead at k), so a multi-draw is one draw per slot, each
  excluding the slots before it.
- Call sites: leads.ts drawLead (newLeadArrives on rngKeys.lead, openingLeads
  on rngKeys.openingLeads; the street fallback too), fence.ts cards and
  relics, rewards.ts rollOffer's card pick and rollRelics (elite, bonus and
  boss relics), encounter.ts castName (rule 146, closed cases: a choice), and
  zones.ts's shuffles through rollShuffle. Left as they were (pools no choice
  changes): eliteDays windows, the street case list, the cold open, rarity
  and upgrade and half-price rolls.
- Test fakes (core/test/run/fakes.ts) gain drawFrom/rollFrom that keep the
  old index semantics on the scripted rolls, so the calendar and reward tests
  that script `${key}#${n}` keep meaning what they say.
- Tests (core/test/stable-draw.ts expectStable: for every candidate of the
  pool, out of the pool and not drawn -> identical draw; drawn -> the places
  before its own unchanged, every other drawn one drawn again, one other in
  its room): pool-draws-129.test.ts (day's lead, day 2's leads, Fence relics,
  Fence cards, elite relic, bonus relic, boss relic choice, card offer, and a
  fairness check), engine/cast-129.test.ts (cast name), engine/
  reshuffle-129.test.ts (every order of a 5-card pile deals the same; a card
  fewer moves no other; the first shuffle likewise; fairness; forced order).
- Before/after: copied into the base snapshot (scratchpad r129/base at
  1fcdc1c6) the 12 regression tests all fail (e.g. "seed 1, discarded as
  1,2,3,5,4: expected [3,1,5,4,2] to deeply equal [3,1,4,5,2]"; "seed 1: ru1
  out of the pool, not drawn: expected [rf1,rc1,rr1] to deeply equal
  [rf1,rc2,rc1]"); the 3 fairness/forced checks pass on both. Here: 15 of 15.

### 14:55 forecast readings and R10 (measured)
- Rule 47 / fleeing enemy: a player is misled (the intents promise 6, Incoming
  0, nothing lands), so the screen changes. forecast.ts: once the copy plays
  the enemy turn, an actor it never runs (flees or falls before acting, or
  the case closes first) does nothing, so `shown` is false; Hesitate still
  shows. The view then takes rule 155's existing path: intent null, `idle`
  names the action ("Bite 3"), the text screen says `no intent: “Bite 3” does
  nothing now (rule 155)`, the client draws its dashed idle bubble (already
  built). A random pick shows only "does nothing" and the public sample
  redraws it (rule 155's existing policy). Rule 155's sentence now says it:
  "an action that would do nothing if you end your turn now, which every
  action does whose enemy will not live to act or which would come after the
  case closes, shows no intent unless it is Hesitate".
  - Tests: protocol/test/truth/forecast-readings.test.ts (fleeing Biters: no
    intent, idle "Bite 3", shown hits = Incoming = 0, text screen line; the
    case closing at the end of the turn: no intents; control: without the
    Both card they show Bite 3 twice and 3+3 lands). On base: the first two
    fail ("expected 6 to be +0"; intents not null), the control and the
    Mouthguard check pass. Here: 4/4.
  - content-noir/test/forecast.test.ts "Incoming leaves out an enemy that
    Bleeding will kill" pinned intents ["Bite 3"] for an enemy that never
    acts, the old reading; now [undefined] with idle "Bite 3" (same class).
- Rule 154 "current Block": nobody is misled (the number is what lands), so
  the sentence is made exact: "after your Block, as it stands when each hit
  lands, absorbs what it can of them". observe.ts's doc likewise. Mouthguard
  test kept as the pin.
- R10: harness.ts counts a leadArrived only when not soured, and a leadGone as
  cold unless followed, closedRoute or "sour" (souring puts the same lead back).
  metrics.ts LeadStat says what each column counts. harness-books R10 test:
  offered <= 1 and followed + cold <= offered per lead; on base fails "seed
  1000003 a1_9_big_sal: expected 2 to be less than or equal to 1"; here passes.
  Note: harness.ts is in packages/sim, outside this task's listed paths; R10 is
  this task's item 3 and the triage put the defect there (the core event
  already says soured), so the fix goes there.

### 15:10 rules text, generated data, seed-pinned tests (measured)
- Bible: rule 129 adds "and a shuffle or a draw from a pool gives each card or
  candidate its own roll, ... nor does the order your cards reached a pile";
  rule 154 "after your Block, as it stands when each hit lands, absorbs what
  it can of them"; rule 155 "an action that would do nothing if you end your
  turn now, as one does whose enemy will not live to act, shows no intent".
  A first, longer wording took the manual to 12,014 words (cap 12,000); cut
  to 11,977. `pnpm --filter @yard/wiki rules` regenerated rules.json.
  DESIGN.md 2.7 says how draws and shuffles roll; P4's note no longer calls
  shuffles position-keyed Fisher-Yates.
- Full suite after the engine change: 10 failures, each a pinned deal, draw or
  the forecast reading. Repairs:
  - wiki example day-two (seed 2): the elite still arrives on day 2 (the elite
    days roll is unchanged); the two drawn leads are now The Cook Won't Go
    Down and Down in the Wine Cellar, so the check names them. This also
    fixed the client's notes and replay-screens tests (they load it).
  - client clip.test.ts: S1 (seed 1) opening hand's rest is Jab, Jab, Duck.
  - content-noir act1-leads A1-8 helper spent the hand's first two cards
    blindly; the new deal put the Junk card Sorkin's case adds among them
    (illegal spend). It now spends two book cards, as its doc says.
  - content-noir act1-enemies-spine Debtors' faces: caught my own bug: a
    case may give several names (Night Court: June Lacey, Leon Hatch), and
    keying the cast draw by case id gave both the same roll. Keyed by
    case/name now; 400-seed odds back within the test's 5 points.
  - sim stalemate.test.ts: 7_000_400 (two Night Shifts, wine cellar) is no
    longer a stalemate: the new deal lets greedy close it. Finder
    (review-4a/r129/stalemate-find.ts): census setup and greedy, capped at
    3000 actions with rule 159 out of reach. Census range 7_000_003..
    7_003_002 now holds 2 (7_000_651, 7_000_858, both still listed); the
    first two-Night-Shift one after it is 7_003_430 (coal cellar's rats,
    stepsFilled 0, 504 turns of rats). The test now also checks each seed is
    a stalemate without rule 159, so a moved seed fails by name.
  - content-noir forecast.test.ts Bleeding case: the old reading (see 14:55).
  - protocol hand-run.test.ts: the verifier's hand-played transcript on seed 3
    no longer replays (the cold open's hand differs at its first play). Being
    re-recorded with a steered T2 (review-4a/r129/record-hand-run.ts).
  - Re-recorded: packages/sim/bin/record-hand-run.ts (committed, so it can be
    rerun when rules move the deals) plays Regular runs with T2, steered to
    follow Sorkin's lead while A Wedding Band is open, the two elites, study
    once from day 5, play one Both card or Inside Job, take Inside Job or
    Smoking Gun from a reward and Late Hours from a boss relic choice; it
    writes the first seed whose run meets every situation the test reads.
    Seeds 1..45 tried (one at a time): seed 1 meets all (Index Box drawn at
    random again, Late Hours, Two Swings 7x2, A Wedding Band gone, study with
    Rough Up+ #5, a Both line via Index Box: Cross-Reference #17, 8
    encounters). hand-run-seed3.txt -> hand-run-seed1.txt (227 actions); the
    test reads seed 1 on its rolled cold open, 7 deck shuffles for 8
    encounters, and the Both line's new card; every other string unchanged.
    VERIFY-4a.md (a dated verification record, outside this task's paths)
    still names the seed 3 file.

### 15:40 gates (measured)
- Committed 792a5352. `pnpm typecheck` 0; `vitest run --maxWorkers 4` 140
  files, 2660 passed, 0 expected fail (R10's it.fails flipped); `pnpm lint`
  20 passed; `pnpm wiki:check` all ok (rules data matches, 55 of 55 examples,
  manual 11,977 words, coverage 160 of 174 = baseline, so nothing to raise).

### 15:45 T2 on 500 dev seeds, base 1fcdc1c6 vs 792a5352 (measured, 4 workers)
- Won 492 -> 493 of 500. Paired by seed: 8 lost->won, 7 won->lost, every
  loss a different seed (every seed's deals and leads changed, as expected);
  sign test nowhere near significance. HP as the boss starts, paired: +0.15
  (sd 4.27, n 499). Reached the boss 499 -> 500. Cost 1.35 -> 1.65 s per run
  (the machine was shared; not a measurement of the change).
- Lead table, same runs: Big Sal offered 523 (23 soured returns booked as
  offers) -> 500, followed 65% -> 69%, cold 35% -> 31%; Twelve Dollars 501
  -> 500. (Different runs too, so only the offered column is a pure booking
  comparison.)

### 15:50 sim 2000 200 and the census (measured)
- `pnpm sim 2000 200`: problems 0 both; encounters won 1315 -> 1308 of
  2000; random-policy runs 0/200 both. greedy-policy runs 13/200 -> 4/200
  looked large, so 8 more batches of 200 (bases 2..9, both trees): 73/1600
  (4.6%) -> 68/1600 (4.3%), batches 4..13 before and 4..12 after: noise.
- Fairness of the new draws over noir's own ids (review-4a/r129/fair.ts):
  street leads chi2 8.7 (df 7), pool leads 7.1 (df 9), 12-card shuffle
  positions 102 (df 121), 40,000 and 24,000 draws.
- `pnpm sim:coverage --workers 4` (3000/300/500): problems 0, stalemates 0
  both. T2 492 -> 493 won. Never-fired lists move with the draws: cards
  ahead_of_the_story, double_dealing, the_fix_is_in -> the_long_con,
  master_plan, leap_of_logic; relics 15 -> 17 (+hair_of_the_dog, ashtray);
  Habits double_dealing -> con_artist, master_plan; the_paddy_wagon_act1 not
  started (6 -> 0 starts; street cases 39 -> 29 in all) and its Scene action
  unshown. Lead offers per lead within noise (e.g. Big Sal 1075 -> 1070,
  A Wedding Band 638 -> 677). Inferred: rare-content flicker at this scale,
  not a bias (the fairness check above); a census of the rarest content needs
  more runs than the default.
