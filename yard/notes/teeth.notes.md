# teeth: build of teeth-design.md, and its measure

Notes as I go (append; continue from here if it exists). Branch `yard-core2`, from 61e0b2e4 (teeth-design on d4c8900f).

## Progress

- 2026-12-07: read the design, the late notes, BRIEF 5.8-5.15, act1-tuned. Designer's probe tooling is in
  `packages/sim/out/td/` (gitignored): `arms.ts` (the `--content` overrides), `run.zsh`, `b1..b8.zsh`, `combine.mjs`,
  `an.mjs`, `ar.py`.
- Baseline: a clone of the tree at 61e0b2e4 (APFS `cp -c`) in the session scratchpad `teeth-base/`, with only the sim's
  damage census instrumented as in the worktree (`acts`, `mainGrit`: what the boss and the Scene did). Battery:
  `packages/sim/out/teeth/battery.zsh ROOT TAG STAGES` (F fights, L/X whole runs loose/extra loose confirm[0..300), R
  Regular). Base started 13:26.
- Built: Ragman opener + fighting cycle; loft Scene countdown 5 then interest 1 (xl 2); elite take; forecast shows a
  Scene's empty action by name; named one-of-a-kind reads by name; scry line + rule 90 sentence.
- Kept the two stepFilled swaps (the design's text says removed; its `phase` arm kept them, so every whole-run number was
  measured with them; without them Call in a Debt brings a Debtor back after the read and "he calls no more" lies).
- Lint 1 (a deck of one symbol closes every case) fails Sorkin's Vault after the change (mono decks 1-4 of 20, need 10).
  Probe (20 seeds, upgraded mono decks, Regular): built 2/4/2/4/1; interest off 19/16/19/16/11; old pattern with interest
  2/1/2/1/1; neither 17/14/19/14/11; a countdown of 8 in the Vault 10/10/10/10/8. The interest is the cause, and book was
  already at the edge (11). The lint's own comment says its boss runs are about symbols, not HP (it upgraded the deck
  because "a one-symbol deck loses the Ledger Cage on every seed, by HP, not by its symbols"); under BRIEF 5.10 a deck
  that never built falls behind at the boss. Decision: lint 1 plays the boss cases from 999 HP so it checks the symbols.
- 4c built as a bend, not design B's +100,000: T2 averages chance nodes and subtracts standard errors (turn-search.ts
  chanceValue), and takes differences of evaluations (line 400), so a win 100,000 above everything would swamp those
  means. `underTheWin` keeps an open state's value as it is up to 50 under a win with its HP, then bends it toward
  win - 1: open states keep their order and never pass the win. The repro (run D build, extra loose, the Cage, sample 3)
  closes on turn 7 (still open on turn 32 with the shipped evaluation, Grit 244); `sim/test/won-outranks-open.test.ts`
  fails on the shipped evaluation and passes with the bend.
- Wiki: the manual went to 12,061 words (rule 90's sentence, the Loft's three rows, rule 100's take). Folded a Scene that
  does the same in several cases into one row, shortened rule 90's sentence, and lowered the glossary's quote threshold
  25 -> 20 words (the lever earlier steps used): 11,897.
- The hand run (seed 16) re-recorded: still meets every check.
- 4b (Regular keeps Hard's enemies) not built yet: it moves two knobs out of core's `economy.hard` (core type and three
  test fixtures), and lint 1 runs on Regular, where the Peacoat at 53 (48 x 1.1) breaks it ("fails his case from 50").
  Measure Regular against Hard first.
- Commits: f8dc0d88 (the build), cb672c66 (a lead says the take: `LeadPay.rares`, "30 gold, a relic, a card and a rare
  card"; the trace re-recorded on both tunings: every item moved, as the content hash, every Scene's shown intent, the
  boss, the take and the bots' evaluation all move it), the client's asks, 7c2bef51 (the wiki's worked example of the
  loft's interest, teaching rules 48 and 49; the fight table's growth thirds marked no longer a target).
- The new battery plays a snapshot of the tree at f8dc0d88 (`teeth-new/`); cb672c66 onward change text and views only,
  which no sim reads. `teeth-evalonly/` is the base content with the new evaluation, to split the bots' change from the
  game's (expert, both tunings).
- Soak: rule 129's probe (`rule129-probe.soak.test.ts`) flagged Ledger Cage shuffles "out of order": it named a reward
  screen's card by day and card alone, while the engine names it by its place among the screen's choices (lookup.ts
  gainPlace). With the take an elite's reward screen has two card choices, so the same card taken at either got one probe
  name and two origins. The probe now names it by its place too; the engine was right (the base tree passes the old
  probe, the worktree passes the new one).
- dcb2e6ea: Read the debts' on-fill text named the two swaps after his first round, when Call in a Debt and Foreclose
  can never come again (text said more than the mechanic). `stillToCome` (core intents.ts) keeps a swap in the text only
  while its action is shown now or still ahead in the pattern; a test walks turns 1, 4 and 5.
- Gates so far: `pnpm game` green; `pnpm game:soak` loose and extra loose ok (rule 129's probe fixed first); `pnpm
  sim:coverage` 0 problems, 0 stalemates, every Scene action shown; the trace re-recorded on both tunings and
  identical after dcb2e6ea.

## The measure (Hard, confirm[0..300) for whole runs; base 61e0b2e4, new f8dc0d88; paired by seed)

Scripts and outputs: `packages/sim/out/teeth/` (gitignored): `battery.zsh`, `runs.py`, `fights.py`, `bench.ts`, the
`base-*`, `new-*` and `evalonly-*` files.

**The bots' evaluation alone moves nothing in whole runs**: the base content with the new evaluation plays the expert's
300 loose runs result for result (89.3% both; act damage 52.0 both) and extra loose within 0.2 HP of act damage. Every
whole-run difference below is the game's.

### The boss, fight only (the boss a player meets who leaves the debts unread; from 70 HP on day 11; three forms x 2
shuffles; HP lost a fight, turns; deaths)

| builds | loose base | loose new | xl base | xl new |
|---|---|---|---|---|
| expert's leaving builds (180 / 180 fights) | 7.1, 12.2 | 15.1, 11.6 (8 deaths) | 6.4, 7.7 | 7.7, 7.5 |
| the turtle P1 (60) | 6.1, 13.0 | 13.4, 12.0 | | |
| owner + Bad Temper (90) | 7.9, 6.9 | 8.0, 6.8 | 10.3, 6.1 | 8.9, 6.0 |
| bruiser + BT + Dutch Courage (90) | 9.6, 5.9 | 8.8, 5.8 | 9.6, 4.8 | 8.2, 5.0 |
| grifter + Long Con + Rub Salt In (90) | 8.4, 7.8 | 8.4, 7.8 | 10.6, 6.6 | 9.7, 6.9 |
| fixer + On the Payroll (90) | 11.3, 8.0 | 12.6, 8.0 (1) | 9.2, 6.1 | 6.5, 6.3 |
| break-owner L1 / L2 (48 each) | 15.4 / 14.0 | 17.9 / 13.7 | X1 18.1 / X2 20.2 | 23.2 / 21.4 |
| break-unlucky A, C / B, D (48) | 12.2, 8.8 | 19.3, 8.6 | 8.1, 4.8 | 7.9, 5.1 |

- How often his worst acts (Count It Twice, fight only): the expert's builds 33% -> 81% of boss fights, the turtle 33%
  -> 98% (base: only the warned Roofs); the interest acted in 96% and 100% of them. The bold decks kill him before or
  just after his first round: the interest acts in 26% (bruiser) to 79% (grifter) of their fights.
- Turn 12 or later: expert 38% -> 38%, turtle 65% -> 63% (fight only cannot crack a step, so the kill sets the length);
  whole runs below.
- Best turn (median): unchanged within 3 for every group (expert 44 -> 43, bruiser 97 -> 96).
- By form, the expert's builds: Sorkin's Vault 5.0 -> 15.2, the Ledger Cage 4.4 -> 14.3, the Roofs 11.8 -> 15.6. The
  three forms now cost the same; before, only the warned Roofs (his hardened form from turn 1) charged.
- The elites, fight only: unchanged in content; 0.1 to 2.4 HP cheaper for most groups, from the evaluation (TBD:
  evalonly F).

### Whole runs, loose (won, paired; boss turns / HP; power = one of the five decks' powers played)

| line | won base -> new | paired | power before the boss | by the boss | boss turns / HP | boss's share of deaths |
|---|---|---|---|---|---|---|
| expert | 89.3 -> 86.3 | -3.0 [-6.4, +0.4] | 8% -> 27% | 12% -> 45% | 11.6 / 13.4 -> 10.4 / 16.2 | 13 of 32 -> 24 of 41 |
| owner's deck | 88.7 -> 86.0 | -2.7 [-6.4, +1.0] | 2% -> 19% | 5% -> 40% | 9.1 / 17.5 -> 8.4 / 18.7 | 23 of 34 -> 32 of 42 |
| fixer | 93.3 -> 92.0 | -1.3 [-4.1, +1.4] | 7% -> 21% | 12% -> 41% | 8.6 / 18.2 -> 7.9 / 18.0 | 15 of 20 -> 16 of 24 |
| bruiser | 83.3 -> 85.3 | +2.0 [-1.2, +5.2] | 5% -> 22% | 8% -> 38% | 8.1 / 20.3 -> 7.5 / 19.9 | 40 of 50 -> 33 of 44 |
| grifter | 92.7 -> 90.7 | -2.0 [-4.8, +0.8] | 7% -> 23% | 9% -> 41% | 9.0 / 19.2 -> 8.2 / 19.1 | 15 of 22 -> 23 of 28 |
| scholar | 87.0 -> 85.0 | -2.0 [-5.2, +1.2] | 11% -> 24% | 14% -> 40% | 9.6 / 19.9 -> 9.2 / 23.3 | 26 of 39 -> 29 of 45 |
| legwork | 69.7 -> 66.7 | -3.0 [-7.5, +1.5] | 8% -> 27% | 13% -> 46% | 9.0 / 23.3 -> 8.4 / 24.3 | 65 of 91 -> 74 of 100 |
| safe route | 89.7 -> 84.7 | -5.0 [-8.5, -1.5] | 8% -> 22% | 12% -> 40% | 11.9 / 14.2 -> 10.8 / 17.7 | 12 of 31 -> 29 of 46 |
| every elite | 21.3 -> 25.7 | +4.3 [-0.1, +8.8] | 3% -> 24% | 5% -> 26% | 9.7 / 9.4 -> 8.0 / 9.6 | elites 209 -> 192 |
| timed (elite=100) | 35.3 -> 40.7 | +5.3 [+0.6, +10.1] | 4% -> 32% | 7% -> 37% | 9.9 / 9.9 -> 8.1 / 11.1 | elites 170 -> 148 |
| ready (elite=-40) | 68.7 -> 70.7 | +2.0 [-2.8, +6.8] | 6% -> 41% | 10% -> 52% | 10.8 / 11.7 -> 8.9 / 11.9 | elites 60 -> 54 |
| bruiser, ready | 66.0 -> 76.0 | +10.0 [+4.9, +15.1] | 3% -> 46% | 6% -> 56% | 7.3 / 16.1 -> 6.8 / 14.8 | elites 29 -> 23 |
| owner's deck, ready | 67.0 -> 73.7 | +6.7 [+1.9, +11.4] | 2% -> 43% | 4% -> 53% | 8.4 / 13.3 -> 7.3 / 13.1 | elites 41 -> 34 |
| fixer, ready | 74.7 -> 73.0 | -1.7 [-6.4, +3.1] | 7% -> 43% | 13% -> 52% | 8.0 / 14.7 -> 7.0 / 13.6 | elites 24 -> 20 |

- Boss fights reaching turn 12, whole runs: expert 42% -> 27%, safe 46% -> 33%, owner 15% -> 9%; Count It Twice acts
  in 95% (99%) of the expert's boss fights, the interest in 93%.
- A rare played before the boss / rares in the leaving deck (won): expert 17% -> 55% / 0.92 -> 1.95; owner 7% -> 51% /
  0.83 -> 1.88; timed route 9% -> 59% / 1.02 -> 3.36; ready route 15% -> 80% / 1.01 -> 3.00.
- Elites met by day, loose (met, died, HP lost by survivors): every-elite route days 1-4 227, 47% -> 47%, 43 HP; days
  5-7 34% -> 27%; days 8-11 21% -> 18%. Timed: 36% -> 35%, 25% -> 19%, 18% -> 13%. Ready: none early; days 5-7 14% ->
  14%, days 8-11 6% -> 5%. The take does not change the first elite; it pays for the next.

### Whole runs, extra loose

| line | won base -> new | paired | power by the boss | a rare (not a power) played by the boss | boss turns / HP |
|---|---|---|---|---|---|
| expert | 96.0 -> 95.3 | -0.7 [-2.5, +1.2] | 53% -> 53% | 18% -> 73% | 7.9 / 12.5 -> 7.6 / 13.4 |
| owner's deck | 92.0 -> 89.3 | -2.7 [-5.9, +0.5] | 29% -> 29% | 10% -> 72% | 7.7 / 17.7 -> 7.5 / 18.0 |
| fixer | 95.7 -> 92.3 | -3.3 [-5.9, -0.7] | 50% -> 50% | | 7.4 / 17.4 -> 7.1 / 17.8 |
| bruiser | 89.7 -> 91.3 | +1.7 [-1.3, +4.7] | 38% -> 40% | | 7.0 / 20.3 -> 6.9 / 19.9 |
| grifter | 94.3 -> 92.7 | -1.7 [-4.7, +1.3] | 47% -> 48% | | 7.5 / 18.7 -> 7.3 / 19.4 |
| scholar | 92.0 -> 87.0 | -5.0 [-8.6, -1.4] | 45% -> 46% | | 7.9 / 19.7 -> 7.7 / 21.6 |
| legwork | 78.7 -> 78.0 | -0.7 [-4.8, +3.5] | 50% -> 49% | | 7.4 / 22.7 -> 7.2 / 23.2 |
| safe route | 97.3 -> 96.3 | -1.0 [-2.7, +0.7] | 52% -> 53% | 18% -> 66% | 8.2 / 13.3 -> 8.0 / 15.3 |
| every elite | 19.3 -> 18.7 | -0.7 [-4.0, +2.7] | 23% -> 23% | | 7.3 / 10.3 -> 6.7 / 9.9 |
| timed | 37.3 -> 38.7 | +1.3 [-2.6, +5.3] | 30% -> 31% | 10% -> 57% | 7.1 / 11.0 -> 6.7 / 10.5 |
| ready | 75.7 -> 80.0 | +4.3 [+0.2, +8.5] | 52% -> 51% | 17% -> 85% | 7.4 / 11.6 -> 7.0 / 12.3 |

### Regular against Hard (paired by seed; act damage Hard / Regular)

| line | base | new |
|---|---|---|
| expert, loose | +9.3 [+5.8, +12.9]; 52.0 / 33.7 | +11.3 [+7.4, +15.3]; 54.4 / 36.6 |
| owner's deck, loose | +10.7 [+7.0, +14.3]; 59.8 / 41.3 | +13.3 [+9.4, +17.3]; 61.2 / 42.0 |
| expert, extra loose | +4.0 [+1.8, +6.2]; 47.7 / 29.0 | +4.7 [+2.3, +7.1]; 47.9 / 29.4 |
| owner's deck, extra loose | +8.0 [+4.9, +11.1]; 57.0 / 39.0 | +10.7 [+7.2, +14.2]; 56.9 / 39.0 |

The teeth cost Hard about 3 points and Regular 0 to 1 (paired, Regular new against base: expert -1.0, owner +0.0 on
loose; +0.0 on extra loose), so the gap grows by 1 to 3 points. 4b (Regular keeps Hard's enemies) was not built: see Open.

### The build that leaves (STAND-IN bench, the new content's bench for every set, 40 won builds each, 2 samples a fight,
### the expert; mean over a build's fights of minus the HP lost, a death 100 more; higher is better)

| route | loose base | loose new | extra loose base | extra loose new |
|---|---|---|---|---|
| safe | -16.6 [-20.4, -12.8] | -12.2 [-14.3, -10.2] | -9.2 [-11.2, -7.2] | -7.9 [-9.7, -6.1] |
| every elite | -9.7 [-12.0, -7.5] | -7.0 [-8.0, -5.9] | -5.8 [-6.7, -4.9] | -4.6 [-5.3, -3.8] |
| timed | -9.8 [-12.4, -7.2] | -7.7 [-9.0, -6.3] | -6.6 [-7.9, -5.4] | -5.7 [-6.8, -4.5] |

The take lifts every route's leaving build (Hard's forced elite gives the safe route one take too), and a run that bets on
the elites leaves with a build about 5 better than the safe route's, as before; the survivors now carry 3.0 to 3.4
rares (1.0 before).

### The evaluation's share of the fight-only numbers (base content with the new evaluation, `evalonly-f-*`)

The bend binds where a deck holds a lot of Grit, so in fight only it plays the high-Grit builds a little better: the
elites' HP lost moves -0.5 (loose) and -0.9 (extra loose) on average over the build groups (-2.7 to +1.3 a group). The
game's own change to the decliner's boss (eval only -> new): loose, expert 7.1 -> 15.1, turtle 5.6 -> 13.4, bruiser
9.1 -> 8.8, owner 7.7 -> 8.0, grifter 7.4 -> 8.4, fixer 9.2 -> 12.6, L1 14.8 -> 17.9, L2 13.5 -> 13.7, unlucky A/C 12.1
-> 19.3; extra loose, expert 5.7 -> 7.7, X1 18.2 -> 23.2, X2 20.6 -> 21.4, the rest within 0.4. Whole runs: none (above).

- Gates at f45d26fa (the clone fix in): `pnpm game` ok (2,990 tests); `pnpm game:soak` ok on loose (442 s) and extra
  loose (453 s); the trace re-recorded on both tunings after the fix (encounter 7300001, each skill, moved);
  `pnpm sim:coverage` 0 problems, 0 stalemates (at dcb2e6ea; the fix moves no content).

## Against the owner's words

1. **The boss's danger can no longer be declined, and outlasting him costs.** The decliner's boss (fight only) costs the
   expert's builds 15.1 HP (7.1) and the turtle 13.4 (6.1), now more than every bold deck (8.0 to 8.8 for the owner's
   deck, the bruiser and the grifter; 12.6 the fixer), where before the turtle paid least. His hardened cycle acts in
   81% (expert) and 98% (turtle) of those fights, 33% before (the warned Roofs only); the three forms cost the same.
   Whole runs on loose: the expert's boss 13.4 -> 16.2 HP over 11.6 -> 10.4 turns, every line's boss 16 to 24 HP, the
   boss the act's main killer for every line, boss fights reaching turn 12 42% -> 27% (expert). The player sees it
   coming: the countdown and the interest on the Scene's chip, his Grit, every intent's number.
2. **Elites pay; the bet is still dear for the bots.** The take gives each elite route 2 to 3 more rares in the leaving
   deck and a power by the boss in 52 to 56% of the committed ready lines' runs, and lifts every route's survival on
   loose: every elite +4.3, timed +5.3, ready +2.0, the bruiser ready +10.0, the owner's deck ready +6.7. The builds
   that leave are about 5 bench points better than the safe route's. But the elite routes still lose 14 (ready) to 59
   (every elite) points against the safe route's 84.7%: the first elite on days 1 to 4 kills 35 to 47% of the decks
   that meet it, unchanged by design (the bet a deck that never built should not take), and the routes pay attrition
   no bot rests off. See Open.
3. **The spike arrives on loose**: a power played before the boss 8% -> 27% (expert), by the boss 12% -> 45%; every
   loose line 37 to 52% by the boss (5 to 14% before). Extra loose stays a step beyond: its powers by the boss 53% as
   before, and the take's rares (its multipliers) played by the boss 18% -> 73%.
4. **Smaller.** Growth (4a): no game change, the thirds line no longer a target. Regular (4b): not built, the gap is
   +11.3 (expert) and +13.3 (owner) on loose. The stall (4c): fixed, closes on turn 7, a behaviour test. Scry (4d):
   every scry of 1 or more counts, rule 90's sentence and one engine line.

## Changed from the design

- **The stepFilled swaps stay.** The design's text removes them; its measured `phase` arm kept them, and without them
  Call in a Debt brings a Debtor back after the read, so "he calls no more" would lie. Reading inside his first round
  ends his hiding at once; after it, the read only sends the Debtors out, and the step's text now says only that.
- **4c is a bend, not +100,000.** T2 averages chance nodes less a standard error and takes differences of evaluations;
  a win 100,000 above everything would swamp them. `underTheWin` keeps open states in order and under a win with their
  HP. Whole runs: identical for the expert on loose.
- **Lint 1 plays the boss cases from 999 HP.** The interest beats the one-symbol decks in Sorkin's Vault (1 to 4 wins
  of 20; 11 to 19 without it); the lint checks the symbols, and BRIEF 5.10 wants a deck that never built to fall
  behind.
- **The loft has no `scene.at`**: its three cases use three pictures, and the interest lands on the Ragman.
- **The lead says the take** through a new view field, `LeadPay.rares`, and `reward` reads "30 gold, a relic, a card and
  a rare card"; the design asked for the words, which need the number.
- **Rule 100** carries the take ("its take, a second card reward of 3 rares (soured or not)"), not rule 96. **Rule 90**
  gains "Any other scry still counts as a scry, even when it reveals no card." (shorter than the design's sentence, to
  sit after "a scry of 0 or less does nothing" and keep the manual under 12,000 words).
- **The manual**: the glossary quotes a rule of 20 words or fewer (25 before) and one Scene doing the same in several
  cases is one row: 11,897 words.
- **Every Scene's empty action shows by name** (core forecast.ts; design item: the countdown). It also shows the
  Crowd's "Bets" and the Coal Chute's "Scratching", which rule 49 already asked for.

## Open

- **The elite routes against the safe route.** With the take the bet pays (rares, power, the leaving build), but the
  sim's routes still lose 14 to 59 points: Big Sal on days 1 to 4 kills 35 to 47% of the decks that meet him, and no
  sim route rests. The expert's run policy, fitted on the old pay, takes the same 1.30 elites a run. Next: a pilot that
  Rests when it must and a refit that prices the take; if that still pays more than a few points, the HP economy around
  an elite (the design's lever), not the elites' fights.
- **4b, Regular keeps Hard's enemies, not built.** It moves two knobs out of core's `economy.hard` (the type, three test
  fixtures, difficulty.ts, the sim's fork matrix) and cascades into rules 134 and 137, the wiki's Hard HP column and
  every Regular example with a wave turn or the Ragman's 180, and lint 1 on Regular (the Peacoat 48 -> 53 fails it from
  50). That is a core change to make at the join, not beside a running merge. Measured gap on loose: +11.3 [+7.4,
  +15.3] (expert), +13.3 (owner); Regular's act damage 36.6 against Hard's 54.4.
- **Survival bands** (the maintainer's sketch): the loose expert 86.3% on confirm (89.3% before; the band 90-95), the
  strongest line found, the forced fixer, 92.0%; the owner's own build at the anchor had the expert at 68.7% in Act 1.
  The scholar's and legwork's bosses cost 23 to 24 HP (band 15-22); extra loose's expert pays its boss 13.4 HP.
- **The countdown's number** lives in the action's name (`interest_due_N`, "Interest due in N"); the client reads it
  there (client asks).

### After the trunk's clone fix (late note of 14:10; f45d26fa, measured on a snapshot of it)

`cloneState` now copies `turnState.bothDead` (the trunk's one line and class test). Measured again after it, nothing
moves outside its interval, nor at all in survival: the loose expert, owner's deck, safe and timed routes and the extra
loose expert and owner's deck win exactly as before (86.3, 86.0, 84.7, 40.7, 95.3, 89.3%), 299 or 300 of each line's
300 runs identical and act damage within 0.06 HP; fight only, 1,487 of 1,488 loose fights and 1,366 of 1,368 extra loose
fights identical. The trace moved encounter 7300001 for each skill on both tunings.

- Scratch: the measure trees are APFS clones in the session scratchpad (`teeth-base`, `teeth-new`, `teeth-evalonly`,
  `teeth-fix`). Early on, a copy into a pre-existing scratch folder named `base/` (dated 2026-12-06, not this run's)
  wrote this run's files over parts of it before I saw it was not mine; nothing of this run reads it.
