# T5 r8 p1: triage

Stage T5 (probes) of `delve`, round 8, after the owner's send-back (LN44, LN70). I read the job's 146 chunks
(`run/jobs/T5/r8/p0`), the six players' reports, round 6's result (the base this round replaces), `bible/forks.json`,
`bible/plan.ts` and the course and noise modules. I ran the gate in the lane and read the first minute on confirm
seeds. I checked each defect a player named in this lane's code and wrote one failing test for each real one.

What I wrote in the gameplay lane (`yard-trunk-lanes/gameplay`, on `6b5a9ac8d`, uncommitted):

- `yard/games/delve/test/probes-r8.test.ts` (new): 7 tests that fail now, one each for findings F3 to F9, and 7
  guards that pass now and must still pass after the fix. `tsc -p games/delve` is clean.

My paths are tests, notes and this report, so the forks' settled text is not in `forks.json`. It is ready for the
fixer in my scratch folder (`yard-trunk-lanes/delve/scratch/T5/r8/p1/triage/`): `forks.r8-settled.json` and
`forks.r8-settled.patch` give a round-8 reading for nine forks and the three new forks settled. Other files there:
- `agg.py` and `agg2.py`: the job's sums.
- `gate-check.txt`: the gate's output.
- `gate-lab/`: the strength measure the gate wrote.
- `confirm-fell-turn-hard.json`: the first minute on confirm seeds.

## The gate

`pnpm yard check --stage T5 --game delve`, in the lane at `6b5a9ac8d`:

> fail band bold.far-stronger: Drive Home takes 55% of the health the starter takes off foes for 30% of the effort of
> its cards that take any (+25.7 points, at least +24.0 beyond the noise; the next of its cards that take any, Pick,
> 10% for 16%): the starter carries it into every deck; the line is 18 points.

No card carries a deck with nothing arranged (the slot reading's strongest card is 1.0 times the next). This is
finding F1.

## Each fork against its measure

The job ran on lane `db7939643`. Since then the engine changed in one place: core's clone of a turn's state. The
per-fight forks use 20 dev seeds an arm (40 for fell-light). The three whole-run forks use 200 dev seeds an arm,
played by the strong player: beam 60, ore at 3, and the insertion search in the course's search (LN105).

| Fork | As decided | Other arms | Direction | Players | Reading |
|---|---|---|---|---|---|
| fell-turn | (a) 51.3%, (b) 1.8%, free 2.97 | five blocks 67.6 / 1.6; first hand one 53.1 / 2.8; none 53.2 / 2.9; flat wall keeps 40.6 / 1.6; open 50.4 / 2.0 | both lines; then highest (a) | 6 favour four blocks | **Closed, kept at four.** Five blocks is 16.3 points over (see below). |
| fell-light | light 5.69, never laid 5.60, Brace 1.41 | lamp keeps its block 5.97; lit takes a tier 2.10 / 2.53 / 0.40 | less lost than both controls | 4 lamp-free, 2 lit-takes-a-tier | **Closed, kept.** No arm meets it (broken promise 1). |
| spike-bill | Temper -0.25, Fold +15.15, Light the Room -2.65, Lode -1.65; the Pick clears 0.85 | ring-and-a-half: Fold +41.0 at 0.10 acts, Lode +2.9; two blocks: Fold +27.0 at 0.10 | every bill above zero, acts not below the Pick's | 3 as decided, 2 keep open, 1 no reading | **Open: ring-and-a-half**, for A2's run in order (LN29 (3)). |
| walls | a wall stands 43.2%, mason 3.78 turns | walls first 37.6%, 3.70 | walls in more decks, mason no longer | 2 as decided, 4 no reading (no Guard card held) | **Closed, kept.** Inside the interval. |
| won-fight | 11.4% of 519 dig turns; 0.046 health an ore | one arm | fewer free digs | 5 as decided, 1 the waiting arm | **Closed, kept.** The waiting arm is A1's and A2's (LN36). |
| seam-pay | part 11.1, whole 17.6, none 71.3 | pays whole 7.6 / 18.2 / 74.2 | a middle share of each | 6 as decided | **Closed, kept.** |
| course-length | caves: budget 3.74, order 44.4, beam 93.5; Old Country: 2.17, 66.3, 88.7 | 4-4-5: 4.75, 29.2, 96.5; 2.97, 51.8, 92.2 | budget lower, order higher | 6 as decided | **Closed, kept.** |
| draw | blocks bind 76.2 / 71.1 / 74.8% | fixed five 68.7 / 45.9 / 35.1, short 4.9% at six | bind in most turns | 6 as decided | **Closed, kept.** |
| dig-price | best share: meadow 78.1, caves 12.5, Old Country 46.9 | dearer 33.0 / 12.1 / 3.1; at a seam 14.6 / 12.2 / 21.1; step 8 69.2 / 13.0 / 14.0; step 16 80.7 / 25.2 / 50.6 | strictly between none and all | 5 as decided, 1 dearer | **Closed, kept.** Every arm holds the direction. |
| mason-blow | mason 97.0%, (b) 49.24%, lead +16.0 | strike-base 89.0, 48.42, +8.0; strike-none 74.5 (under 81.0); fold-squares 97.0, 51.08; topple-fold 98.5, 50.38 | lowest (c) with (a) at least 81.0 and (b) not above 49.24 | b by measure; c, d defer; a as decided; 2 none | **Pick: strike-base.** |
| temper-step | smith 93.0%; first-Work fells 4.5 / 10.5 / 7.5% | two-a-step 82.0, 4.5 / 0 / 0; whole 98.5, 44 / 33 / 33; waits 55.5; quiet 93.0, (b) as decided, less noise; bar-by-place 52.0 | lowest (b) above none, (a) in the band 81.0 to 98.0 | a, d two-a-step; b, c by measure; both first-timers as decided | **Pick: two-a-step.** |
| light-room | cairn -13.0, mason -6.5, smith -21.5 points | one arm | (a) at or above none for a road | 6: a dud | **Closed on its one arm, direction unmet**: finding F2. |

**fell-turn.** By its written direction five blocks wins, now by 16.3 points. It stays at four for round 6's
reasons:
- LN43: the owner approved Act 1's curve on Hard as it stands.
- LN20 (2): growth the player feels between acts.
- At four blocks the starter's Cairn and Drive Home already fell meadow fights on turn 1 (player-model-b A L13,
  player-model-d line 28).

All six players favour four blocks; first-timer-b flags five blocks on the order measure alone. Overrule: set `tuning.mech.course.lengths` to [5, 5, 6].

**LN65, read again on the new leaf.** The leaf now has the insertion search. I ran the fork's runner, as decided, on
confirm seeds 100 to 299 at Hard (7,000 fights): (a) 48.16%, (b) 2.19%. That is 3.4 points over LN30's 44.8% (round 6
read 45.92%), so the first foes stay as they are.

**spike-bill.** Ring-and-a-half now fails the direction's second clause on the Fold: the Fold's deck clears 0.10 of
meadow acts against the Pick's 0.85. That arm takes away the mason's road, which LN73 accepts. Players paid the Fold's
bill in Works and arrivals, not in health:
- player-model-a run 2: 37 arrivals woken in 104 Works, against 11 in 49.
- player-model-b run B: 31 arrivals, against 10.

The meadow now reads for as decided. LN29 gives the settling to A2's run in order, so the fork stays open, the only
open fork.

## The three new forks: my picks

I read the three new forks on the starter as it is built, before LN109's starter. The fixer changes the starter (F1),
so the fixer re-reads all three with `players/forks.ts` afterwards. A pick moves only if the re-read moves it past the
interval. Each pick is in `decisions`.

- **mason-blow: strike-base.** It is the one arm that holds both clauses with a lower (c): the mason's lead over the
  cairn road falls from +16.0 to +8.0 points.
  - The mason's own cards still take 92.0% of its damage, against 92.5%, and the walls take 58.6%, against 62.9%. Only
    a wall's first strike under the Fold is lost.
  - The Fold keeps its own cost: its ring is the only spike bill above zero (+15.15).
  - player-model-a argues for as decided. In play the two walls the job grants are rare among rewards (no Drystone Wall
    in 18 reward screens of run 2). That is the pool's offer rate, which is A3's, and not this fork's measure.
- **temper-step: two-a-step.** It is the lowest (b) above none whose (a) holds: 82.0% against a band from 81.0% to
  98.0%, one point over the floor and inside the cairn road's interval. A first-Work kill stays possible and rare: the
  Tor falls on its first Work in 4.5% of runs. LN74 allows it, and no rule forbids it.
  - As decided felled the Act 2 elite and whole rooms on turn 1 in play (player-model-a run 1 [47], [71], [81]) and hit
    390 in one blow (player-model-d run 2 line 48).
  - The first hand deals Temper first in every fight (promise 20: a spike first), so Temper's first Work never waits on
    a draw. This is why as decided's (b) is not rare.
  - The arm "quiet" wins as many runs (93.0%) at 3 to 5 less noise an act, so the ring costs no runs. Quiet does not
    lower (b), so the direction does not take it.
  - Overrule: set `tuning.mech.course.temperPer` to 3.
- **light-room: its one arm, direction unmet.** Light the Room lowers every road, so it is a dud by LN79's rule. Its
  retune is finding F2.

**The routes each arm leaves.** Every arm of every fork leaves all three roads:
- the cairn road: Drive Home with Cairns standing, and the forge;
- the mason: Raise the Fold with drystone walls, and Topple to their right;
- the smith: Temper with worked edges laid in one Work.

What each arm changes:
- **strike-base** asks the mason to stand its walls before they hit.
- **two-a-step** keeps the smith's arrangement (three worked edges in one Work) and gives a boss a turn.
- **ring-and-a-half** removes the mason.
- **five blocks** feeds the cairn road a fourth thing standing in Act 1.
- **lit-takes-a-tier** lifts every hit after the light, Drive Home's most.

No arm leaves one road winning every run. On the job's numbers, the cairn road wins 81.0%, the mason 97.0% and the
smith 93.0% (with every edge worked).

## Promises the plan made that play broke

1. **fell-light's direction** (LN20 (5), LN23 (2)). No arm's light beats a Brace in its slot.
2. **spike-bill's direction** (LN23 (3)). No arm holds for all four spikes on the meadow.
3. **Promise 34: a road is built during the run.** The bare starter wins Hard with no reward taken:
   - player-model-d skipped all 17 reward screens, raised cards 13 times at the forge, and won.
   - LN95 and LN104 measured it: taking every first offer drops the strong player from 88.5% to 9.0% of Hard runs won.

   This is F1's cause (LN109).
4. **Promise 33 and LN78: Light the Room is offered as a card a deck wants.** Every road wins less with it (F2).
5. **LN44 and LN70: the build fails `bold.far-stronger`** on Drive Home (F1).

Two promises hold only to the letter:
- **Promise 17.** With the whole kit, the King does nothing on his first two moves and dealt 0 in four won runs (LN54,
  LN74; A4).
- **Promise 9.** It holds, but no line says that one Work wakes one arrival however many marks it passed (F8).

## Findings for the fixer, worst first

Each failing test is in `yard/games/delve/test/probes-r8.test.ts`. A title starting "F<n>:" fails now. A title
starting "F<n>'s guard" passes now and must still pass after the fix.

- **F1 (4): `bold.far-stronger` fails because the starter holds Drive Home and the Cairn it counts.**
  - **Seen by:** the gate; all six players.
  - **In play:** Drive Home took 74% of the damage (player-model-c), 91% (first-timer-a), 90% (model-b A), 65% (model-d,
    no rewards taken) and 47% (first-timer-b, beside Temper).
  - **The same cause breaks promise 34:** no reward is worth taking (model-d; LN93, LN95, LN96, LN104).
  - **The first hand also deals the partner.** The rule deals two of the starter's three built things first, so the
    Cairn was in 17 of 18 first hands (model-c), and the first Work was the same in both of first-timer-a's runs.
  - **Theory, tested by player-model-b** (`pnpm discover:strength` on changed starters in a scratch module):
    - About 18 of the 26 points come from the starter's own Cairn. With a Brace in its place, Drive Home reads -0.5.
    - About 8 points come from Swing Through and Read the Grain stacking on Drive Home. With those two swapped out,
      Drive Home reads +17.9, just under the line.
    - Taking out Drive Home alone moves the flag to the Drystone Wall: 2.2 times Set a Prop, bound 1.5, which fails the
      slot reading.
    - LN109's starter (Pick x3, Mattock, Chisel, Brace x3, Drystone Wall, Lampstone) passes both readings on seeds 1
      and 2: the starter's top card is the Pick, at +4.3 and +5.3.
  - **The fix:** build LN109's first arm in the draft pack. Move Drive Home, the Cairn, Read the Grain and Swing Through
    out of `STARTER` (`mechanics/course/kinds.ts`) to the rewards and the first morning's seeds (`content/seeds.ts`).
    Keep Drive Home's height (LN44, LN70, LN77). Then:
    1. Read the gate.
    2. Read promise 34 in whole runs with the strong player (`players/runs.ts`): for each road, a deck that takes
       rewards other than copies beats its first-morning card alone.
    3. Read the three whole-run forks again (F9), and Hard again (LN52, LN66).
  - **The failing test** is the gate's band check, `bold.far-stronger`. It fails at `6b5a9ac8d`. There is no unit test:
    this is a measure.
- **F2 (3): Light the Room lowers every road** (the light-room fork; LN78, LN79, LN83, LN102).
  - **The measure:** with Light the Room, runs won fall from 81.0% to 68.0% (cairn road), 98.0% to 91.5% (mason) and
    47.5% to 26.0% (smith).
  - After it is set, a card waits in hand with no block free in 58% to 78% of Works. It takes 3% to 4% of the damage.
  - **Causes measured in play:**
    - Its ramp (5, then 10, then 15) is back-loaded against fights of 2 to 3 Works. Under LN109's starter the lab reads
      it the strongest card to add (+13.4 and +13.8; model-b).
    - It cannot be forged, and the run grows at the forge (LN95).
    - Its first fire draws a snap from every snapping foe when no wall stands (model-a, the forecast before [12]: three
      snaps of 6).
    - It rings at every Work.
    - Its light repeats the Lampstone's, after Act 3's first hits (first-timer-b).
  - **Already measured, not its cost:** being dealt into the opening hand (fixed, LN98) and its block (LN99).
  - **The fix:** retune it on the starter F1 settles. LN102 asks for something that saves health in Act 3's regular
    fights.
  - **The failing test** is the fork's own runner: `node games/delve/players/forks.ts --fork light-room --arm
    as-decided` over dev seeds 0 to 199. Every road reads below none now; the fix needs at least one road at or above
    none. There is no unit test.
- **F9 (2): the three new forks are settled and the two picks are written back.**
  - **Settle:** copy `forks.r8-settled.json` from my scratch folder into `bible/forks.json`, after F1's re-read.
  - **Write back strike-base and two-a-step:**
    - `tuning.ts`: `foldFresh` "base", `temperPer` 2.
    - The picked arm becomes as-decided. The arm that sets the old value back takes its place (for example
      `strike-whole` and `three-a-step`), with the job's chunk ids and commands renamed.
    - Promises 28, 29 and 32, and the rules `course.fold-strike` and `course.temper-row` (`index.ts`), which hard-code 3,
      9, 18 and "for what it will gain".
    - `variants.test.ts`'s `OPENED_FOR_T5`.
  - **Pinned tests that move with it.** Setting the two values broke about 35 pinned examples when I tried, in
    `course.test.ts`, `course-check.test.ts` (the planted breaks), `work.test.ts`, `forks.test.ts` and the words tests.
    This is why I did not write the picks back before F1.
  - **Test:** "F9: the three forks T4 round 4 opened are settled ...". Its guard checks that the forks closed before
    round 8 are written back.
- **F3 (2): the seam line says no digging card is a high enough tier when the hand's own lift reaches the seam**
  (player-model-d run 1 lines 86 and 87).
  - "no digging card in your hand is a high enough tier for roots-metal". The next Work, a stone Pick laid right of a
    Cairn and a Read the Grain from the same hand dug 4.
  - `observe` (`index.ts`) reads only what stands, through `tierAt`. Round 6's F1 fixed only what stands.
  - Test: a wood Pick and a Cairn in hand on the meadow.
- **F4 (1): Struck Lode's ore is not said when its fall is heard** (player-model-a [72], [89]).
  - The heard case says "Struck Lode on block 1 rings: 1 noise."
  - The quiet case says "Struck Lode takes 1 ore quietly."
  - `work.ts` emits `rang` for the `loose` op, and `tellAbout` names no ore.
- **F5 (1): Raise the Fold's words never say that a flat Fold stands again only when it next fires** (player-model-d
  run 2 line 33). A wall laid left of a flat Fold gained nothing from it that Work. The rule `course.wall-flat` says it,
  and the card does not.
- **F6 (1): Temper's words do not say that an edge laid on the face to dig counts** (first-timer-b [86]: moving a
  digging Pick lost 120 damage; first-timer-a and model-d read the count twice).
  - The guard proves the rule: with Temper beside the course, a worked Pick that digs raises the Mattock from one step
    to two.
  - `plan.ts` `scalesSaid` reads Temper's count sentence by a regular expression. Keep it matching.
- **F7 (1): a row laid over a thing that stands while a block is free is refused with only "Cairn stands on block 2"**
  (player-model-a run 1 [49], first-timer-a before R2[23]).
  - The rule is promise 26 (on a full course only). The refusal should say so.
  - `probes-r4.test.ts` pins today's refusal words and moves with the fix.
- **F8 (1): a Work that passes two marks says only "The dark heard you."** (first-timer-b [37], [44]; model-c after
  [10]).
  - The count then reads "0 of 3" and one heavier thing comes (rule `noise.one-a-work`).
  - The `marked` tell in `noise/index.ts` ignores how far the Work went.

Duplicates merged:
- F1 is model-b's 1, model-c's 1, model-d's 1 and 3, and first-timer-a's F1.
- F2 is model-b's 2, model-c's 3, model-d's light-room reading, first-timer-a's F2 and first-timer-b's F2.
- F8 is first-timer-b's F3 and model-c's surprise 2.

## Read, and not defects

- **Temper first in every first hand** (model-a's finding 2). This is the rule (promise 20, synthesis 2.12: a spike
  first). Its effect on temper-step is in that fork's reading.
- **The Fold's count is drystone walls, from the second, not the Fold itself.** Its words say so ("with more drystone
  walls on the course").
- **Light the Room never offered at the forge.** Its numbers do not change with its tier, and the tiers line now says
  so (round 6's F5, fixed).
- **Light the Room keeps its block.** No player saw it fail to (LN87, LN99).
- **Light the Room's ring after its own kill on block 1** (model-c's probe a1). The next line says that what stirred
  never came, so no bill is paid.
- **Ore stranded at the place's metal.** The forge raises up to the place's metal (promise 23). The dig-price fork
  holds. The run layer is A1's.
- **Two Swing Throughs make three fires**, as written.

## Carried from round 6, and dropped

Carried:
- the fork table's form;
- fell-turn kept at four blocks by LN43;
- spike-bill open for A2;
- the list of broken promises 1 and 2;
- the "Left" routing.

Dropped:
- Round 6's F1 to F7, which its fixer fixed. Players met none of them again: model-c and first-timer-b say F1, F2, F3,
  F5 and F7 now read true, and F6 was not met. This round's F3 is a new case of the seam line (lifts from the hand),
  not a regression.
- Round 6's F8 (the Ice Cave's size), done by its fixer.
- "Drive Home as the one route". Three roads now win in the job and in play, and LN73 accepts rival roads. What remains
  is that the starter needs no road (F1).

## No step back

The players did not find the game solved, and they did find things that go off:
- Three roads win.
- Order beats a random order in half the meadow's turns.
- The smith's and the mason's turns went off in play.

The starter carrying the run is LN109's case, placed at this stage, and it is F1.

## Left

- **The King idles with the kit and dealt 0** (LN54, LN74). A4's.
- **Fights run on after the boss falls**, against told arrivals (LN30, LN55). A1's and A3's.
- **Act 3's first-turn hidden hits** (LN53). A1's and A3's. The first move now shows (LN94).
- **Elites pay commons, and gold has no use** (LN28, LN45 (3)). A1's and A4's.
- **The run layer.** "The last of them are in", "Exhausted: N" and one-choice days are the harness's and A1's (LN35,
  LN40).
- **The mason's kind is rare in rewards** (model-a). A3's pool.
- **The reference player leaves 71% of seams undug** (model-b's 6). A2's (LN105).
- **Asks to the harness, filed this round:**
  - `T5-strength-tier`: the check reads every card at the starter's tier (in open).
  - `T5-take-partial`: "you take 16" when 3 health was lost.
  - `T5-unless-held`: the King's bucket clause.
- **Open asks to gameplay**, placed at A1 by LN38 and LN40: `T7-variant-titles`, `T7-prop-on-fell`, `T7-lamp-words`
  (Light the Room's light named only on the meadow, first-timer-b's F7), `T7-dig-words`, `T7-lamp-place` and
  `T7-forge-one-piece`.
- **The wiki's empty front page and its two failing checks.** W1's.
- **LN95 and LN96, placed at T5.** Their sentences on the forge and on the starter as the row's engine are not yet in
  `docs/yard/delve/mechanic/synthesis.md`. The documents are in the fixer's paths, not mine, and LN96's sentence should
  be written for the starter F1 settles.
- **A side effect of running the gate.** Run in the lane, the gate's strength measure writes `yard/runs/delve/lab/`
  into the lane's tree, untracked. I moved it to my scratch folder.
- **Not run, not committed.** I did not run the whole-game loop, and nothing is committed.

## Done, and open

Done:
- Read the job and the six reports.
- Held every fork to its measure. Nine stay as they stood. I picked arms for the three new forks with their numbers.
- Read LN65's order line on confirm seeds with the new leaf: it holds.
- Ran the gate: `bold.far-stronger` fails on Drive Home.
- Listed the broken promises.
- Wrote seven failing tests (F3 to F9) and seven guards.

Open:
- `bold.far-stronger` cannot see the smith at worked tiers (ask `T5-strength-tier`; LN58's class).
- Everything else is the fixer's findings above, or another stage's (Left).
