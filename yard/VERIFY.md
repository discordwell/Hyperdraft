# YARD core: independent verification

Verifier's report on commit 72b48096 (the integrated core). I did not write the
core. The rules are `docs/yard/noir/bible/01-mechanics.md` (cited as "rule N",
"section N") and `docs/yard/noir/bible/03-build-and-evals.md`. Nothing in the
core was changed. The new tests are in `packages/content-noir/test/verify/`.

## Verdict

**The wine cellar matches the bible on every number.** The numbered rules I was
asked to check (26-29, 33-45, 60-62, 80-94 and every rule marked (order)) do what
they say under the smallest states I could build. I found **one defect**: the
Goon's encoded odds do not match section 6.4's "about half the time", so the
verdict is NOT VERIFIED. Every other finding is a text mismatch or a reading
the bible leaves open, listed below.

| | Count |
|---|---|
| New tests (all pass against 72b48096) | 194 in 6 test files plus 2 helpers |
| Existing tests (all pass) | 567 |
| Mutants run against both suites | 132 (section 6) |
| Defects | 1 (section 4) |
| Text mismatches | 5 (section 3) |

## 1. What I checked and how

- **The cellar by hand** (section 2): derived each turn from the numbered rules
  alone, then played it twice: in the text game (`pnpm play --example
  wine-cellar`, typing each action by name) and through `step` directly in
  `verify/cellar.test.ts`, which does not use the example runner. The test also
  plays lines A, A2 and B of the section 7.2 table and checks each row.
- **Section 6 samples** (`verify/samples.test.ts`): every starter and reward
  card, base and upgraded, played through `step` with its amount, target, cost,
  keyword and destination pile checked; every relic; every enemy pattern played
  over 3 to 6 turns with its HP, intents and damage checked. Rendered text was
  dumped for all 33 cards, 10 relics and 7 enemies and compared by hand with
  section 6, together with symbols, costs, types and rarities.
- **Ordering rules and rules 26-29, 33-45, 60-62, 80-94**
  (`verify/order.test.ts`, `verify/case.test.ts`, `verify/drink-scry-pairs.test.ts`):
  one small inline case per rule, built so the stated order and a plausible
  wrong order give different numbers. Rule 27 is also checked against an
  independent brute-force oracle (`verify/oracle.ts`, written from rules 26-29
  only) on 400 random spends in the suite; a scratch run of 3,000 more found no
  mismatch.
- **Trying to break it** (`verify/break.test.ts`): actions at the wrong time,
  empty piles, a full hand, a kill mid multi-hit, the last step filling mid
  effect, Drunk at the cap, a Rewrite on a filled step, a save and load in the
  middle of a scry.
- **Mutation testing** (section 6): 132 one-place breaks of specific rules,
  each run against the existing suite and against the new tests, to find the
  rules no existing test protects. The engine files were restored after each
  run; `git status` shows only the new files.
- `pnpm sim 2000 200 3`: 0 problems over 2,000 random encounters and 400 runs.

## 2. The wine cellar, by hand

Stated rolls: shuffle 1 is JabA, DuckA, RoughUp, Snoop, Shot, DuckB, CaseFile,
JabB, Gumshoe, SweetTalk; arrivals 1, 2, 1 are the Scene's picks for turns 1-3.
Rats have 5 HP and Bite 2.

**Start (95).** Rats R1-R3 show Bite 2, the Scene "1 Sewer Rat arrives".
Incoming 6.

**Turn 1 (13).** Energy 3, Drunk 0. Hand JabA [boot], DuckA [key], RoughUp
[boot], Snoop [lens], Shot [lips]; no card shares a symbol with its left
neighbour, so no pairs (91). Line C: JabA on R1, 6 damage, R1 dead (58),
energy 2. RoughUp on R2, 9 damage, R2 dead, so its Exposed lands on nothing
(70), energy 0. End of turn (21): spend Shot and Snoop, 2 kinds, no Hunch (26).
Lips fills step 1, the lens moves on to step 2, 1 of 2 (27, 33); something was
placed, so no Floor (29). DuckA is discarded. Enemy turn 1 (51): turn 1 is
before Heat 5; R3 bites 2, HP 68 (65). The Scene brings R4 to the right end
(54). After it (53), R3 and R4 show Bite 2 and the Scene "2 Sewer Rats arrive".
State: case [done, 1/2, 0/2, 0/1], HP 68, rats [R3, R4].

**Turn 2.** Block 0; Drunk stays 0 because Shot was spent (10); energy 3. The
last five cards are drawn: DuckB, CaseFile, JabB, Gumshoe, SweetTalk; no pairs.
Incoming 4. CaseFile (energy 2) is resolving (16), so the empty draw pile
reshuffles the other five discards (19) in the stated order Shot, DuckA, Snoop,
JabA, RoughUp. Shot lands right of SweetTalk, both lips, both Paired (91);
DuckA does not pair with Shot. Shot: energy 3, Drunk 1, free (84). JabB kills
R3 (energy 2). DuckA: Block 5 (energy 1). SweetTalk on R4: 2 Shaken (energy 0);
R4 now shows Bite 1, since 2 x 0.75 = 1.5 rounds to 1 (47, 65). End: spend
Gumshoe and DuckB (limit 2 at Drunk 1): lens fills step 2, both keys fill step
3. Enemy turn 2: R4 bites 1 into Block, 5 to 4; HP 68. R5 and R6 arrive (3 rats
on the board, under 6). After the Scene, R4's Shaken drops to 1. At that
moment: Drunk 1, Block 4, case [done, done, done, 0/1], rats [R4, R5, R6].

**Turn 3.** Block 4 removed, Drunk 1 to 0. Snoop, JabA, RoughUp are drawn,
then the stated shuffle of seven, then SweetTalk and DuckB. RoughUp shares boot
with JabA: both Paired. R4 shows Bite 1 (Shaken 1). Spend SweetTalk: lips fills
step 4, the last step, and the encounter ends at once, before the rats act (39,
40).

**Result (96).** Turn 3, victory. Heal 5 from 68, capped at 70 (98). 15 gold,
114 in all. Three cards offered; the follow-up A1-2 joins only after the choice.

**Lines A, A2, B** (the table in 7.2), each checked in `verify/cellar.test.ts`:
A leaves the case empty, 0 damage, 2 rats; A2's Floor wild fills step 1, 2
damage, 2 rats; B's scry shows DuckB, CaseFile, JabB, draws CaseFile from the
window, CaseFile draws Gumshoe and SweetTalk, then step 1 done and step 2 at
1/2, 0 damage, 3 rats, the draw pile empty.

**The text game agrees on every number** above (HP 70, 68, 68, 70; gold 114;
energy 3, 2, 0 / 3, 2, 3, 2, 1, 0; Drunk 0, 1, 0; Block 5 then "you take 1 (all
into Block)"; pairs; intents Bite 2 / Bite 1; arrivals R4, R5, R6).

One prose slip in the bible, not in the engine: turn 3's paragraph lists the
reshuffled pile as "(Case File, Jab B, Duck A, Sweet Talk, Shot, Gumshoe, Duck
B)", but Shot was played second, so the discard order is Case File, Shot, Jab B,
Duck A, Sweet Talk, Gumshoe, Duck B. The shuffle's result is stated, so no
number depends on it.

## 3. Section 6 samples

**Cards (33) and relics (10).** Rendered text matches section 6 exactly, base
and upgraded, and so do symbols, costs, types, rarities and keywords. Every
effect does what its text says, with the amounts and targets checked in play
(`verify/samples.test.ts`).

**Enemies (7).** HP and patterns match. Generated intent text, and the
differences from section 6.4 and 6.5:

| Where | Bible | Engine |
|---|---|---|
| Big Sal, Call the Boys | "Call the Boys (a Goon arrives, up to 2 Goons)" | "1 Goon arrives" in a fight, "1 Goon arrives, up to 2 Goons" out of one; the action name is dropped |
| Ashworth Study rival result | "Rewrite step 3 to 3 of book, and set *letter_burned*" | "Rewrite step 3 to 3 of book and set letter_burned" (flag id printed raw) |
| Ashworth Study optional reward | "sets *cufflink*" | "set cufflink" |
| Ashworth Study Scene | "otherwise nothing" | shows an intent named "Quiet" |
| Smoke Over Tar Street, out of a fight | "2 damage to you on turn 1, and 2 more each turn after" | "Fire: 2 damage to you for each turn so far" (same meaning; in a fight it shows 2, 4, 6 as the bible does) |

The others match: "Bite 2", "Size Up: gains 1 Grit", "Swing 4" (3 plus its Grit),
"Jostle 4", "Duck Away: gains 6 Block", "Punch 5", "Grab: 2 damage and 2 Exposed
on you", "Shakedown 8", "Count the Money: gains 10 Block and 1 Grit", "Feeds the
Fire: Advance 1", "Hold the Note: every enemy gains 1 Grit", "Hymnal 6".

## 4. Defects

### D1. The Goon punches about two turns in three, not "about half the time"

- **Rule:** section 6.4, Goon: "Each turn it punches for 5 about half the time,
  and otherwise grabs ... It never grabs twice in a row." Part 3 section 3 makes
  "stated odds are within a tolerance of simulated frequencies" a wiki check.
- **Expected:** punches on about 50% of turns.
- **Actual:** `content-noir/src/enemies.ts` gives Punch and Grab equal weights
  with Grab not twice. After a Grab the Goon must punch, after a Punch it is a
  coin flip, so the long-run share is 2/3 Punch, 1/3 Grab. Measured over 400
  seeds x 9 turns: 1,227 grabs in 3,600 intents, 34.1% Grab, 65.9% Punch.
  `verify/samples.test.ts` ("Goon") pins the grab rate inside (0.30, 0.50) and
  checks that no Grab follows a Grab.
- **Repro:** run the Goon alone for many seeded turns and count intents (the
  test above), or compute the chain: P(punch) = 1 / (1 + q), with q = P(grab
  after a punch) = 1/2.
- **Note:** the two halves of the sentence pull against each other. "About
  half" is reachable with weights near 1:4 (Punch:Grab), which gives about 55%
  punches; otherwise the bible's wording should change. Big Sal's Back Office's
  stated incoming of 13, 5, 10 assumes the Goon punches every turn, so it is not
  affected either way.

No other defect: every numbered rule I tested holds.

## 5. Readings the bible leaves open

These are not defects: the engine takes a defensible reading, and DESIGN.md
section 5.1 lists most of them. Two are new.

- **Rules 116 and 118 against the cap of 4 (new).** When a new lead arrives with
  4 open and the evicted lead sours, the soured version joins the board again,
  so 5 non-follow-up leads are open (seed 7, day 5 to 6: Big Sal's lead with the
  earliest last day sours and the street lead arrives). Rule 116 says only that
  the earliest "goes cold first", and rule 118 says going cold can sour, so this
  is literal; section 3.2's "cap 4, follow-ups exempt" suggests the designer
  expected at most 4. Needs an owner ruling.
- **Matchbook (new).** "Whenever a card you draw becomes Paired" fires only for
  the drawn card, not for the left neighbour that becomes Paired with it. The
  change log's "Master Plan against Matchbook (both per drawn card)" supports
  this.
- Rule 81 with Hip Flask (a free first Drink is playable at Drunk 4), rule 39
  with rule 138 (the last step's own on-fill still runs), rule 47 (a shown
  number uses a Shaken that expires before the enemy acts), rule 54 (an arrival
  during your turn acts on that enemy turn), rule 18 with rule 19 (a full hand
  never reshuffles): each checked, each as DESIGN.md 5.1 states.

## 6. Mutation testing: which rules a test protects

Each mutant is a one-place change in `core/` or `mechanics/` that breaks one
rule (for example "Heat a turn late", "Floor ignores Both", "Bluff skips the
pattern on", "victory checked before your 0 HP"). 125 mutants ran in one pass and 7 more
followed up (rules 17, 34, 49, 50, 59 and two rule 54 variants), each run
against the existing 567 tests and against the new tests; the engine file was
restored after each. The list and runner were scratch files, not committed.

| Result | Mutants |
|---|---|
| Caught by the existing suite | 120 of the 125, and 5 of the 7 follow-ups |
| Survived the existing suite, caught by the new tests | rule 27 "no progress tie-break"; rule 50 "Heat turn not shown"; rule 90 "a scry on an empty pile counts a shuffle" (weak: it changes only the shuffle counter) |
| Survived both, but equivalent or guarded twice | rule 54 "arrivals act at once": an enemy arriving in the enemy turn has no intent until rule 53, so it cannot act either way; breaking both guards together is caught by both suites. Rule 95 "show intents before the start-of-encounter settle": no reachable state differs. Rule 70 "emit a status event on a dead target": changes no state |
| Survived both: rule 1 | swapping only lens and lips in the symbol order; reversing the whole order is caught |

Mutants of rules outside my list (11, 96-148) were all caught by the existing
suite; the new tests do not aim at the run layer, apart from 96 and 115.

## 7. Rules with no test that fails when the rule is broken

"No test fails" means: I broke the rule in the engine and the existing suite
still passed, or no runtime test can see the rule.

| Rule | Status |
|---|---|
| 27, second clause ("then the most progress on the step left current") | No existing test fails without the tie-break. Now covered: `verify/case.test.ts` "on a tie in steps" and the 400-spend oracle |
| 50 (every encounter shows its Heat turn) | No existing test reads the shown Heat turn. Now covered: `verify/order.test.ts` "rule 50" |
| 1 (the symbol order) | Partly: swapping lens and lips passes every test, old and new, because no sample case's hint or text tells them apart. Not covered |
| 3, 4 (0 to 3 symbols; four card types) | Enforced by the types only (`Symbols`, `CardDef`): `pnpm typecheck` fails, no runtime test does |
| 95, clause "intents after start-of-encounter effects" | No test distinguishes the order; my mutant may be equivalent, so this may be untestable today |

Rules 54, 62 and 71 survive any single break I could make because two
mechanisms each enforce them; they are protected structurally.

For rules I did not mutate (10, 20, 22, 28, 30-32, 41, 46, 48, 85, 99, 102-108,
111, 112, 114, 117, 119, 121, 123, 126, 128-130, 133, 147, 149, 150) an
existing test names the rule and checks it; I read the titles but did not prove
each one fails when its rule breaks.

## 8. The new test files

| File | What it covers |
|---|---|
| `verify/helpers.ts` | Inline cases, enemies and cards on top of the real noir rules; `start` builds a case with the deck drawn in the listed order |
| `verify/oracle.ts` | Brute-force placement, Hunch and Floor written from rules 26-29 |
| `verify/cellar.test.ts` | Section 7 by hand: lines C, A, A2, B |
| `verify/samples.test.ts` | Section 6: 33 cards, 10 relics, 7 enemies; rule 79 with Con Artist |
| `verify/order.test.ts` | Rules 13, 21, 50-54, 65, 68, 69, 95, 96, 115, 138, 140 |
| `verify/case.test.ts` | Rules 26-29, 33-45, 56, 60-62, with a 400-spend oracle check |
| `verify/drink-scry-pairs.test.ts` | Rules 80-94, 10, 143 |
| `verify/break.test.ts` | The adversarial cases of step 4 |

Run them with `npx vitest run packages/content-noir/test/verify/` from `yard/`.

## 9. Resolution (maintainer)

Each finding was reproduced by a test that failed first, then fixed where the
engine first went wrong. Every fix below has a mutant that breaks it and a test
that catches the mutant.

| Finding | Fix | Regression test |
|---|---|---|
| D1, the Goon | `content-noir/src/enemies.ts`: Punch 1 to Grab 4, so 5/9 punches. The first bounds here, a grab share in (0.30, 0.50), passed the defect (34% grabs); the test now asks for 45% to 60% punches over 400 seeds | `verify/samples.test.ts` "Goon" |
| Call the Boys | `core/src/text/render.ts`: only a Scene's arrival drops the action name. "1", not "a": section 7.2 prints a shown arrival as "1 Sewer Rat arrives" | `verify/samples.test.ts`, `core/test/text/render.test.ts` |
| Rival result, optional reward | They were printed nowhere. `observe` now carries both and the text game prints them; `setFlag` reads "set" as an order and "sets" about a step, the flag in italics; orders join with ", and" | `verify/samples.test.ts`, `protocol/test/protocol.test.ts` |
| "Quiet" | An action that does nothing shows no intent ("does nothing"), except Hesitate | same |
| Tar Street out of a fight | `core/src/text/grammar.ts`: a turn-scaled amount reads "2 damage to you on turn 1, and 2 more each turn after" | `verify/samples.test.ts` |

Rules section 7 found unprotected:

- **27, 50:** the mutants are caught by `verify/case.test.ts` and
  `verify/order.test.ts`; rule 50's test now covers every case on two turns.
- **1:** new `verify/symbols.test.ts` reads step text, card symbols, the deck
  list and rule 113's last tie-break. Card symbols and spent symbols were
  listed in the data's order (Case File [book, lens]); they now follow rule 1.
- **3, 4:** the same file checks every card at runtime, and every card shown.
- **95:** showing intents before the case settles is observable after all: a
  step that starts full from a flag (rule 141) and brings an enemy as it
  fills. `verify/order.test.ts` "intents are shown after the case settles".

## 10. Owner rulings (2026-12-02)

The bible now states each reading of section 5 as a numbered rule. Two
findings were ruled differently from the engine's reading, and the engine
changed:

- **Rules 116 and 118 against the cap of 4.** The board never holds more than
  4 leads that are not follow-ups; a lead pushed out at the cap vanishes, so a
  souring lead can no longer come back as a fifth. `core/test/run/calendar.test.ts`
  checks it, and `pnpm sim` checks the cap on every step.
- **D1, the Goon.** Stated odds must match within 5 points over 400 seeds, and
  the 1:4 weights punched 5/9, 5.6 points off "about half". Section 6.4 now
  says what equal weights do (even odds, never two grabs, so about 2 punches
  in 3), and `content-noir/test/odds.test.ts` holds every stated odds to it.
