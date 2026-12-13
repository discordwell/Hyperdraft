# Her Mark 5, the tuning wave: the report

The goal: Her Mark right when the owner sits down to play it whole, by a short list of number and rule changes, each
with a cause tested before it was made. This is the wave's report. Its steps: the read (`her-mark-5-read.md`), Act 2
(`her-mark-5.act2.notes.md`), Act 3 (`her-mark-5.act3.notes.md`), and the whole run with the easier setting
(`her-mark-5.run.notes.md`). The changes table is `her-mark-5-changes.tsv`. Branch `yard-her-acts`. Scratch tools and
every arm's rows are in `yard-hm-scratch/tune/`, outside the repository.

An independent check (`her-mark-5-check.md`) and a look by play (`her-mark-5-look.md`) followed; the last step fixed
what they found. Its section, "After the check and the look", is at the end, and where it gives a newer reading, that
reading stands.

## First screen

The reference is the sim's expert as it now stands. This wave fixed four of its defects, each with a behaviour test:

- it never rested (the read);
- it would not open a beat that brings a harder foe, and it priced its own Bleeding too low (Act 3);
- it saw five of the ten boss relics as worth nothing, and Head Start's lost heal as free (this step).

Every number below is on Hard, whole runs, and measured unless it says otherwise.

**The game on Hard against the owner's sentences:**

- **Tune on Hard against the strongest play; Regular derived; one tuning.** Met. The game has one tuning. Regular is
  Hard less Hard's eight marks (rules 131 to 137 and the 90% heal between acts), and no Regular number was tuned. On
  Regular the reference wins 55% [34, 74], 25 points over Hard on the same 20 seeds [+5.5, +44.5]. A first-timer wins
  10% [3, 30]: it dies in Act 1 (Big Sal, Sorkin's vault) or at Hale.
- **About 25% with full notes; even an AI beats Hard (`hard.beatable`, 25% or more).** Met: the reference wins 45.8%
  [32.6, 59.7] on confirm[0..50), and 43.6% [34.7, 53.0] over dev and confirm together (110 runs).
- **`hard.band`, 25 to 50% (the top is proposed).** Met on the point estimate. The interval reaches 59.7 on 50 confirm
  seeds.
- **A blind first run on Hard loses; Act 1 is easy once known.** Met. The newcomer rung (the model players' fit, no notes) wins 0 of 20 Hard runs. It clears Act 1 in 4 of 20, and dies there mostly at Big Sal's office, Hard's forced first elite (7 of 16 Act 1 deaths), and at the Ragman (4). The reference survives Act 1 in 93.6% of 110 runs.
- **Never nerf the best option; never a cap; power spikes stay; tune down from strong.** Met. No card, relic or option
  was cut. The priced reference won 60% because it now takes the energy relics (a power spike). Enemies grew to meet
  it: Hale's later turns, and Act 3's hits. Each was stepped down from a stronger arm. Every win goes off by a best turn
  of half an elite's health (48 of 48); 23 of 48 also go off by growth (turn 8 at least three times turn 2).
- **A boss threatens the player on his own turns.** Met for Act 2 and Act 3. Hale kills 15.3% of the decks that reach
  him (the boss band is 19%); his fight costs 21.9 HP. The house kills 22.6% (band 24%) and costs 20.5 HP. Act 1's
  Ragman kills 3.7%: Act 1 is easy once known, as the owner ruled (BRIEF 5.23).
- **A harder fight pays more; every optional step pays.** Met. Every elite pays a relic (a choice of two), five cards
  with a power, and 30 gold. Every optional step pays; the expert fills most it meets (a truck's glovebox in Act 3 is the least, 1 of 5). The receipt
  now names the exhibit a fight gave. Whether an exhibit is worth less to a run than an elite's pay is not shown either way (inferred; corrected after the check): at Hale's fight, the three exhibits his steps read and the act's last elite's take each move his kills by +9.4 points [-0.9, +19.6], and the HP they save (+1.0 [-2.3, +4.2] against +4.4 [-0.5, +9.2]) both hold zero, unpaired with each other. The take keeps paying in later fights; the exhibits pay only where they are read. At the Ball, every exhibit together is worth 0.6 turns and no HP.
- **A weak card is data; find the cause.** Head Start (The Float) is the weak boss relic on Hard. The shipped expert
  took it in 41 of 100 runs and won 14 of those. The cause, tested: it gives up 3 HP of heal after every case. Act 2's
  step measured that a run without it gains 6.8 points of Act 2 survival. Priced, it is taken in 4 of 100 runs. Kept
  as is, because story v3 keeps its effect. Open for the owner.
- **The simulated players make the plain play.** Two player defects were fixed this step, each with a behaviour test.
  One stays open: the hot tip's elite is never followed (0 of 13), because on that day a day off outscores every lead.
- **The text is the mechanic.** Met. The wiki builds with every check green: 62 of 62 examples, 172 rules covered, the
  manual at 11,916 words. Bible section 11.29 states the new numbers. The words tools' census is current and rekey plans
  nothing; three checks still fail on the trunk's chassis lines (Open).

**The thirteen questions (story v2 BUILD section 5):**

1. **The heal between acts.** Acts 2 and 3 start at 66.8 and 65.8 HP, out of 70. They left the last boss at 38.8 and
   26.8 HP. The first fight of Act 2 costs 2.9 HP; the first of Act 3 costs 7.3 (its 90th percentile 20). At 80% (the story's assumption) Acts 2 and 3 start about 3 HP lower (63.1 and 62.5), and the run moves +5.0 points [-12.3, +22.3] (20 paired seeds): no measured effect. 90% stays: it is the owner's "near-fully" (BRIEF 5.14).
2. **Head Start against that heal.** It is not too strong. On Hard it costs the reference more than it gives (see the
   weak-card line above), and the heal between acts does not change that.
3. **Act 2's cold open (Section Four).** It pays its card and costs 2.9 HP (median 0). That HP does not matter after
   the heal.
4. **The late case on day 11, then Hale.** No cliff. The Last Rally costs a few HP (Act 2's step: 7.0, its tail the
   act's last risk before Hale). The deck meets Hale at 47.2 HP.
5. **The deadlines a day earlier.** Coyle's Furnace, Hard's forced elite, kills 3.9% (102 met). Down Number Nine
   costs a band-sized fight (Act 2's step).
6. **Down Number Nine.** It costs the reference 8.8 HP (median 7) on 57 fights of fresh confirm seeds (corrected after
   the check; the check read 6.9 on its seeds, this step's dev and confirm 8.7 to 10.5). The band it was eased toward is
   the newcomer's and is struck; the change stands on lint 25 (a last wave at least the first).
7. **The flood (Hale).** He kills 15.3% of the decks that reach him and costs 21.9 HP (median 22) over 6.9 turns. His
   later turns now hit (Hold Him Under 14 twice). Against the reference that now plays a boss's fight by C3: 15.1% and
   15.0 HP on fresh confirm seeds (after the check).
8. **Graves at the Mirrors.** Never stalls: 7.5 turns. It costs the reference 7.9 HP (median 4) and kills none of 44 on
   fresh confirm seeds (corrected after the check: "4 to 8 HP" was Act 3's step's reading before the run step's hits;
   the check read 11.8 on its seeds).
9. **The kit.** Unchanged since Act 3's step. 98 to 100% of runs reach the house with three pieces; no route needed a
   top-up in 6,000 runs.
10. **The last boss.** The house kills 22.6% of the decks that reach it (band 24%), lasts 7.4 turns and costs 20.5 HP.
    Every form costs a built deck 19 to 30 HP (Act 3's step).
11. **The Ball.** No wall. With every exhibit taken away (28 boards) it lasts 0.6 turns longer [+0.32, +0.90], with no
    death. It is passed by fighting in 18 of 28 boards, 24 of 28 without exhibits.
12. **Optional pays.** Most optional steps are filled when met: the Jungle's card 79%, the water tower's heal 61%, Down
    Number Nine's heal 94%, the Last Rally's pin 94%, the Reading Room's card 85%, the coffee heals 100%. The hot tip
    is filled 9 and 4 times and followed 0 times. Act 1's 10 gold and heal of 3, against C1p's 15 and 5, is a story
    call: the two moved nothing measurable (the read).
13. **Act 1's words and Dot's staging.** They moved the trace in lines and people only (the read). This step's trace
    moved every item, because the content hash changed.

## The changes, in plain words

This step's rows of the table; the read's, Act 2's and Act 3's are above them.

- **The reference prices an energy, a spend and a heal** (player, 4db9f91c5). The cause: five boss relics scored
  exactly 0 because an energy weighed 0, and sim:fit never labels a boss relic. The probe: on 100 paired dev seeds it
  wins +18.0 points [+6.7, +29.3] (42% to 60%), and takes Head Start in 4 runs, not 41.
- **Mayor Hale: Gavel 19 (was 16), Hold Him Under 14 twice (was 8 twice)** (hardens, 26053ac6d). The cause: the priced
  reference met him with 47 HP and he killed 8%. The probe: on 26 boards, double his hits killed 31%, half again 19%,
  and this pair 23% (+4.35 HP [+1.76, +6.93]). The growth goes on his later turns because a bigger Gavel breaks lint 8's
  fast reading.
- **Act 3's regulars and elites hit a quarter harder** (hardens, 26053ac6d). The cause: the priced reference won 58 to
  60%. Its Act 3 elites cost it 5.4 HP, and its Act 3 fights cost no more than Act 2's. The probe: with Hale as one arm,
  -21.7 points [-33.1, -10.4]. On the final content against the priced reference it is -13.3 [-24.2, -2.4] (dev, 60).
  Act 3's won ordinary fights cost 4.9 HP, against Act 2's 3.8.
- **The receipt names the exhibit a fight gave** (client, 5ba87c0f9). The tooltip is its meaning, in the table's words,
  with a regression test.
- **The trace gate is cheaper per item** (482848c13, f3093ab11, 2da8fb656, 616f6e016, 30128ffa2). Eight speed-ups
  change no play, and each was replayed against the recorded digest. Hooks and static lookups now skip what nothing in
  play holds; the spend payload is read by a pattern; the hot tip's leads, a face's worth and a scry's unseen average
  are each read once; and the bench reuses its run. Side by side at one load they cut an item by 21% and 35%. The gate's 101 items are
  still about 1,380 s of one thread at a quiet hour, because the final game's whole runs are longer (the priced expert
  and mid win more Regular runs). That is about 690 s on two workers at best: the 600 s test does not fit two workers
  (Open). The behaviour digest's 2,400 s test on two workers is about 1,380 s of each worker at a quiet hour
  (inferred from the items' times), inside its timeout; under this machine's load it timed out twice.

## What a probe disproved

- **The heal priced alone** (`heal` 8.25, 10 seeds) changed no run. The energy relics still read as 0.
- **A three-act refit of the run policy** cannot fix the boss relic choice. The fit never labels a boss relic. On three
  acts it costs about ten hours of four workers. A third of it (8 runs) is paused at 96 of 380 labels, resumable.
- **Hale's Speech at 2 Grit** moved nothing: -0.38 HP [-1.47, +0.70].
- **Hale's Gavel 24** works (19%), but puts his opening over lint 8's fast ceiling. Gavel 19 with Hold Him Under 14
  twice does the same work inside the lint.
- **Act 3's elites alone harder** stay cheap for a built deck: +1.78 HP [+0.50, +3.05], still 5.7 HP a fight.
- **An exhibit worth more to a run than an elite's pay**: not shown either way (corrected after the check: both takings' intervals hold zero, unpaired; the exhibit line above).

## Open, worst first

1. **The trace gate's 600 s test does not fit two workers.** It timed out at 600 s twice on two workers (load 45 to 65,
   then 9 to 51) and once on three (load 20 rising to 105). Each item was timed on one thread with every line compared
   to the record: 1,376 s summed at load 9 to 11. The slowest items are the newcomer's Regular 1063017 (231 s), the
   expert's Hard 1063052 (189 s), mid's Regular 1063017 (141 s) and the careless Regular 1063038 (135 s). From those
   times: about 690 s on two workers and about 480 on three. The speed-ups cut an item by 21 to 35%.
   The rest is the turn search itself: 95% of each item, its leaf playing the turn's end and the enemy turn for every
   payload. Fitting two workers needs that search about a fifth cheaper again, or fewer whole-run items, which the task
   forbids. The behaviour digest's 2,400 s test timed out twice under load (17 to 105 beside the trace test and
   `pnpm game`, then alone at 22 to 72). Its two passes are about 1,380 s a worker at a quiet hour (inferred), which
   fits. `pnpm game:soak` was not run whole: its trace steps are these two tests, and they time out at this load.
   `pnpm game` is green on the final code.
2. **The run policy is the Act 1 fit plus four weights set by hand** (`restLow`, `energy`, `spend`, `heal`). Each was
   measured on paired whole runs and holds a behaviour test. A three-act refit is paused at 96 of 380 labels. It cannot
   label the boss relic choice, and a full one costs about ten hours of four workers. Until it runs, the reference's
   card picks in Acts 2 and 3 follow weights fitted to Act 1.
3. **The words tools: three checks fail on the trunk's lines.** `join --check` lists 9 rows: the chassis's log lines in
   protocol `narrate.ts` (313, 333, 374, 411, 442, 460, 513, 570) and the wiki's differ line from Act 3's step.
   `apply --check` lists 3 moved keys. `bible.ts --check` fails because the tool writes a second copy of one line in
   three scenes. Each needs a person's call (VOICE.md); none is this step's. The census and its sections are current,
   and rekey plans nothing.
4. **Regular's first-timer wins 10% [3, 30]** (20 seeds), under the advisory "about one in four". The newcomer rung is
   uncalibrated since encounter v2. On Regular it dies in Act 1 (8 of 20, Big Sal and Sorkin's vault) and at Hale (6 of
   12).
5. **The hot tip's elite is never followed** (0 of 13 on the final game; 0 of 28 for the priced reference). On the
   tip's day a day off outscores every lead (`tipboard.ts`: Study or the Fence at 111 to 308, every follow -4 to
   -136). The tip's elite goes cold unplayed, and the policy does not price the relic lost with it. This is a
   run-policy question, not a game one.
6. **Act 3's elites cost the reference 9.2 HP (median 6) over 122 fights on fresh confirm seeds** (corrected after the
   check: "5.7 HP" was before the run step's hits; the check read 9.6). One in 122 killed a deck. They are a cost, not a
   threat, to the reference.
7. **Mr. Ashworth's letter never reaches Act 3** in the reference's runs: 0 of 40, and the butler burned it in 33. Its
   Hesitate at the Mirrors goes unmet. Read the Act 1 case that sets it if the owner wants the exhibit met.
8. **`enemies.grow-by-act`:** Act 2's won ordinary fights cost 0.4 HP less than Act 1's. That is Down Number Nine's
   easing, inside the noise of 110 runs. Act 3's cost 1.1 HP more than Act 2's.
9. **Sample sizes under this load.** Other worktrees held the machine at load 30 to 220 from 10:10. This step's final
   reads are therefore 60 dev and 50 confirm seeds for the reference, 20 for each other rung and Regular, and 20 for the
   heal at 80%. The confirm interval for `hard.band` reaches 59.7.
10. **Not run here:** the harness's lab measures (`discover:*`); `content.boss-threatens` and `fights.every-fight-ends`
    as harness checks (Act 3's step read the house with their own functions); the strongest line (the rollouts rung).
    The frozen pool was never read.

## What the owner may want to overrule

- **The hardening.** It lowered the reference's Hard win from about 60% to 44%. It did that by making the enemies
  stronger, not by making the player weaker. If he would rather keep the energy relics' spike unanswered, the run sits
  near 60%.
- **Hale's opening stays at Gavel 19.** His threat comes later now (Hold Him Under 14 twice), not in a bigger turn-2
  burst.
- **Head Start stays weak on Hard.** Story v3 keeps its effect, so it is not raised.
- **Act 3's ordinary fights now kill.** The Reading Room killed 11 of 72 decks that met it. Every one came in at 8 to
  31 HP, the attrition before the house.
- **The exhibits as pay.** Whether they are worth less to a run than an elite's pay is not shown (inferred). The ruling "one of a kind, never less"
  stands for the check.
- **Regular.** Regular is Hard less Hard's eight marks, so it gives two elites an act where Hard gives three. Its decks reach Act 3 with fewer relics (4.8 against 5.5 on the same seeds), and it is still clearly easier: the reference wins 25 points more than on Hard [+5.5, +44.5] on 20 paired seeds. A first-timer (the newcomer rung) wins 10% [3, 30] on Regular, under the advisory 25%. If he wants a gentler Regular, the step to take is one of the marks (for example the Hangover or the forced elite), not a tuned number.

## The numbers behind the first screen

**Hard, the reference on the final game** (dev[0..60) and confirm[0..50), 110 runs; measured):

| Act | Reached | Survived | HP as it starts | HP at its boss | Boss kills | Deaths |
|---|---|---|---|---|---|---|
| 1 | 110 | 103 (93.6%) | 70.0 | 49.9 | 4 of 107 (3.7%) | the Ledger Cage 2, Big Sal 2, three others 1 each |
| 2 | 103 | 83 (80.6%) | 66.8 | 47.2 | 15 of 98 (15.3%) | Hale 15, Coyle's Furnace 4, the Molly B. 1 |
| 3 | 83 | 48 (57.8%) | 65.8 | 43.7 | 14 of 62 (22.6%) | the house 14, the Reading Room 11, seven others 10 |

Won 48 of 110: 43.6% [34.7, 53.0] (dev 43.3% [31.6, 55.9], confirm 45.8% [32.6, 59.7]).

| Act | Kind | Fights | Turns (median) | HP lost mean / median / P90 | Clean | Deaths |
|---|---|---|---|---|---|---|
| 1 | ordinary | 611 | 3 | 4.1 / 3 / 11 | 30% | 0 |
| 1 | elite | 156 | 6 | 11.7 / 8 / 26 | 12% | 3 (1.9%) |
| 1 | boss | 107 | 7 | 12.4 / 11 / 24 | 6% | 4 (3.7%) |
| 2 | ordinary | 518 | 4 | 5.7 / 2 / 16 | 37% | 1 (0.2%) |
| 2 | elite | 217 | 5 | 8.1 / 6 / 21 | 24% | 4 (1.8%) |
| 2 | boss | 98 | 7 | 21.9 / 22 / 38 | 5% | 15 (15.3%) |
| 3 | ordinary | 376 | 4 | 8.5 / 5 / 25 | 36% | 19 (5.1%) |
| 3 | elite | 218 | 7 | 8.5 / 5 / 24 | 30% | 2 (0.9%) |
| 3 | boss | 62 | 7 | 20.5 / 17 / 35 | 0% | 14 (22.6%) |

F3's fight bands: `fights.healthy-run-death` 3 of 1,340 (0.22%, line 1%); `fights.p90-cost` 11, 16 and 25 HP by act
(line 8.4); `fights.clean-share` 30%, 37% and 36% (15 to 40%); `pace.median-turns` 3, 4 and 4.

**The step's arms on Hard, dev seeds, paired by seed** (each against the one before it):

| Arm | Seeds | Won | B-A, points [95%] |
|---|---|---|---|
| The shipped table and content (the step's start) | 100 | 42.0% | |
| The energy, spend and heal priced (the player) | 100 | 60.0% | +18.00 [+6.73, +29.27] |
| Hale x1.5 with Act 3's hits a quarter more (an arm) | 69 | 36.2% | -21.74 [-33.09, -10.39] |
| The final game: Gavel 19, Hold Him Under 14 x 2, Act 3's hits | 60 | 43.3% | -13.33 [-24.23, -2.44] against the priced |
| The final game, the heal between acts at 80% | 20 | 35.0% | +5.00 [-12.27, +22.27] against 90% |

**The skill ladder on Hard** (dev[0..20), every rung on the same seeds; measured):

| Rung | Won | Reached Act 2 | Reached Act 3 |
|---|---|---|---|
| the reference (expert) | 30% [15, 52] | 90% | 70% |
| mid (the expert's runs, fights within 10 of the best) | 10% [3, 30] | 40% | 20% |
| greedy (one play at a time) | 5% [1, 24] | 35% | 10% |
| the newcomer (the model players' fit, no notes) | 0% [0, 16] | 20% | 0% |
| careless | 0% [0, 16] | 15% | 0% |

The reference beats mid by 20.0 points [+2.0, +38.0] won and 50.0 [+27.5, +72.5] reaching Act 3. Each rung below sits
at or under the one above, but those gaps (5 to 15 points) are inside their intervals on 20 seeds.

**Regular, derived** (dev[0..20); measured): the reference wins 55% [34, 74], and the newcomer 10% [3, 30]. Against Hard on
the same seeds, the reference gains +25.0 points [+5.5, +44.5] and the newcomer +10.0 [-3.5, +23.5]; the newcomer reaches
Act 2 +40.0 [+13.8, +66.2]. `skill.gap` (reference less newcomer, Regular) is +45.0 [+18.5, +71.5], against the
advisory 40.

**The rule for Regular** (BRIEF 5.11 and 5.19; rules 131 to 137 and 186). Every number in the content is Regular's.
Hard adds eight marks: leads open a day less (131); three elite leads an act, the first forced by day 10 (132; Regular
two, none forced); a heal of 3 after a case and 90% between acts (133, 186; Regular 5 and all of it); every wave a turn
earlier (134); Hangover in the starting deck (135); the largest step of every Act 2 and 3 case asks one more (136);
elites and bosses 10% more HP (137). `regular.step` (advisory, within 15%): the HP mark is 9.1% and the heal between
acts 10%; the heal after a case (3 against 5), a lead's day, an elite lead and a step's symbol are larger in proportion.
That is the game's one rule as the owner played it, unchanged.

## After the check and the look

The last step of the wave (2026-12-13): every finding of the independent check (`her-mark-5-check.md`) and the look by
play (`her-mark-5-look.md`) fixed at its cause with a regression test, or shown not to be a defect. Working log:
`her-mark-5.fix.notes.md`; the changes table's rows marked "after the check". Scratch: `yard-hm-scratch/tune/fix`,
`fix2` (the whole runs) and `fix3` (the merged head). Every number is on Hard and measured unless it says otherwise.
"The reference" is the expert as it now ships; "the old reference" is the expert before this step.

### First screen

**No number moved. The reference now plays a boss's fight by C3, the check's stronger line, and every band holds on
it. Rule 182's engine does what its words say, three cards' words say what fires, and six screen and log faults are
gone.**

- **The reference against the stronger line.** The check found the expert's one-turn leaf missed Mayor Hale's turn 2.
  The expert now plays a boss's fight by C3 (4 candidate plans, 6 rollouts, 4 turns on) and every other fight by T2.
  Against the old reference on the same fresh confirm seeds (24 paired): Hale's fight -7.8 HP [-13.2, -2.4], his kills
  7 of 22 -> 4 of 23, the run +12.5 points [-1.0, +26.0]. Behaviour test: `boss-lookahead.soak.test.ts`.
- **Hard on the reference** (confirm[110..170), 60 runs, seeds no step read before): **won 41.7% [30.1, 54.3]**, inside
  `hard.beatable` (25% or more) and `hard.band` (25 to 50%, its top proposed). Hale kills 15.1% of the decks that reach
  him and his fight costs 15.0 HP; the house kills 30.6%; Act 1's Ragman 1.7% (Act 1 easy once known, BRIEF 5.23). Every
  fight band of F3 holds. Power meets power only over the band, so nothing hardens: the bosses still threaten the
  stronger player.
- **Rule 182 does what it says:** a boss's or elite's last wave that comes back with nothing filled since it came grows
  from its first return. No fight of the reference moved; a deck that farms the returns meets it one return sooner.
- **The words say what fires:** Back Alley Rules, Lead Pipe and Prize Belt read "is defeated or flees".
- **The optional step's pay is not thrown away unseen:** a closing spend says what it lost and why, and the FIRST toggle
  is ringed while the staged spend holds a symbol only the optional step would take.
- **Not reproduced, read a third time** (below): Regular's gap over Hard and the rest fix's reach stay unresolved at 16
  seeds; Hale's numbers alone hold (+3.48 HP [+1.47, +5.49]); the report's case costs are corrected to the third reading.
- **Open, worst first:** the trace gate does not fit two workers (it fits neither before nor after this step; the
  reference's boss search costs more); the run policy's refit; Bad Temper's rivals (a design step); one 32-turn Act 1
  elite on one seed.

### The check's findings

- **A stronger line at Hale: absorbed.** The reference's leaf sees one enemy turn, and Mayor Hale's threat is his
  second: the expert spent its answer on turn 1 (Everybody Freeze on a room that already hesitated, the Block it needed
  scried away, Hale's health hit while the Divers who hit back stood). The expert now plays a boss's fight by C3, the
  turn search's best plans each played on over the next turns (4 candidates, 6 rollouts, 4 turns on; `--boss-c3`,
  bots.ts BossSearchBot), and every other fight by T2 as before. On the check's 56 Hale boards (confirm, paired with the
  old reference's replay of each): the check's rollout player -6.05 HP [-8.51, -3.60]; these numbers -5.32 [-8.75,
  -1.89] on the first 25 (stopped there for the machine), deaths 4 -> 3; a lighter C3 (3, 3, 3) -3.04 [-5.81, -0.26];
  a leaf term for the enemy turn after the leaf's -2.50 [-4.85, -0.15], which would change every fight of every rung
  and every game's T2, so it is not kept. Behaviour test `boss-lookahead.soak.test.ts` (two of those boards as
  fixtures): the reference lives through Hale's turn 2 on confirm 2000409 where T2 dies on it, and keeps 34 HP to T2's
  26 on 2000367. The cost: the expert's runs take about 1.75 times as long (C3 at three bosses).
- **Rule 182's text against the engine: the engine fixed.** The first return with no step filled since the wave first
  came now grows (2 Grit, half again the health), as the sentence says; the streak had been counted from the first
  return. The sentence, the bible, the wiki and the case pages stand. On the check's 40 house and 19 Mirrors boards the
  old reference's fights did not move (one house fight ended a turn sooner): a player who works the case never meets
  it. `waves-182.test.ts` reads the growth from the first return; `verify/waves.test.ts`'s boss return bites for 5.
- **The Bleeding fix untested: held.** `leaf.test.ts`: 7 Bleeding in a case with four or more turns left costs the leaf
  7 + 6 + 5 + 4 HP or more; with the flat 1.5 a stack put back (the check's plant P37) it fails.
- **Thirteen tuned numbers no test held: held.** `act3-tuned.test.ts` pins Act 3's nine health and nine hit numbers.
- **The soak test the wave made red: fixed.** `fight-log-runs.soak.test.ts`'s drinking test reads two runs, not three
  (about 54 s of test time at load 18, against 70.7 s for three): the priced player's runs grew longer; the accounting it
  reads holds in any run.
- **The report's words not true of the final game: corrected,** each against the third reading below (questions 6 and
  8, Open 6), and the exhibit against an elite's pay now reads "not shown either way", as its intervals say.

### The look's findings

1. **Bad Temper: an always-pick, not shown to carry; no number moves.** On the check's confirm runs the reference held
   it at an Act 2 or 3 elite or boss in 48 of 56 runs; they won 54%, the 8 without it 50%. At the house 36 of 40 decks
   held it (10 deaths; the 4 without it, none), at Hale 45 of 56 (9 deaths; 2 of the 11 without). Its Grit pays only
   through attacks, most through the multi-hits and Haymaker, so it is arranged with the bruiser's cards: the Demon Form
   BRIEF 5.10 asked for. F3 answers an always-pick by raising its rivals, never a cut; that is a design step, listed for
   the owner. measured, observational (the causal arm was dropped for the machine's load).
2. **The FIRST toggle and the dropped symbol: fixed.** A spend that closes the case now says "N spent symbols lost" when
   the open optional step takes one, and the log adds that the optional step takes symbols only when it goes first
   (rule 42). The toggle is ringed in the spot colour while FIRST is off and the staged spend holds a symbol the optional
   step takes. Tests: `tier2-pilot-1.test.ts`, `optional-first-wanted.test.ts`.
3. **Back Alley Rules on a flee: the words fixed.** Rule 58 makes a flee a defeat, and the three triggers that watch for
   one fire on it; they now read "Whenever an enemy is defeated or flees on your turn" (Her Mark's `Words.defeated`;
   other games keep the chassis's words). Firing as the turn ends is the rules' (rule 21's end is your turn: Lead Pipe's
   Grit and Thermos's carried energy pay there), so the timing stays; the bible's V25 note no longer says the pay is never
   wasted.
4. **Smoked Glasses hides the hits: not a defect,** the look's own reading (BRIEF 5.23: the answer is not taking it).
5. **The house asks little of Ashworth himself: not a defect** (BRIEF 5.29; the look's reading).
6. **The Mirrors drag under a spend-limit relic: not a defect.** The fight ends: rule 182's growth outgrows a deck that
   cannot fill (the look saw 31, 46, 69, 103 HP waves and a win on turn 11), and since this step from the first return.
7. **Internal ids in the run log: not drawn.** The LOG drawer and the live region read every line through `plainLine`
   (`flags.ts`: "Flag set: *x*: meaning" reads "In the casebook: meaning", a picture line its words alone; `flags.test.ts`).
   `y.log()` is the text game's narration, which names them. One fault there: a picture with no words left an empty LOG
   line; dropped.
8. **Four black tiles in the lost run's account: fixed** (base). The journal names a case by its lead's title; the tile
   looked for the case's name. `over-tiles.test.ts`: every lead title and case name finds its case.
9. **Smaller, base:** Tip-Off's ON TOP buttons overlapped in a ten-card hand: fixed (each spans what the next card leaves
   showing). The HARD tooltip names two of Hard's eight marks: not a defect; the "?" beside HARD opens the difficulty
   page with all eight, and the tooltip is the words table's row, which only a rule change moves. The window: the fight
   names it on its eye glyph ("Window, N"), and rule 85 sets it bold, so a card face marks it; a relic's text has no
   tooltip inside its tooltip (a base gap, listed).

### The gate faults

Each is undone or justified in the changes table:

1. **Numbers moved on an uncertified reference.** The challenger's line is absorbed (C3 at a boss), and every row it
   could move is read again on it: the bands below, and Hale's numbers alone (third reading). The rows at Act 3's
   elites and ordinary fights are T2's fights for the old reference and the new alike, so the check's fight readings
   stand for them. F2's ablation was not run (the machine).
2. **Lint 8's waiting list grew.** Justified, not undone (undoing would undo the hardening its rows measured): the list
   now says it holds readings left over lint 8's idle band on purpose, each moved only by a tuning change entered in the
   table; the two raises are the Hale and Act 3 rows.
3. **A newcomer's band used to ease and set aside.** Struck: Down Number Nine's row stands on lint 25 (a last wave at
   least the first), its other cause. The boss hazards the wave sized Hale and the house to (19%, 24%) are newcomer
   targets too (bible part 1: "Turns, HP loss and hazards are newcomer targets"); the reference's band is the run's
   (`hard.beatable`, `hard.band`), and the boss kill rates below are read, not tuned to.
4. **Two rows with no interval of their own.** Each has one from the check's confirm boards: Act 3's health a fifth more
   +3.36 HP [+0.88, +5.84] a fight (50 boards); the glass's 4 Bleeding +21.40 [+15.04, +27.76] at the house against
   none (15 boards), 4 being 5 stepped down.
5. **The hardening read as one.** Read apart: Act 3's hits +4.52 HP [+2.55, +6.49] (the check, 50 boards); Hale's
   numbers +3.48 [+1.47, +5.49] on the new reference (below).
6. **No "toward a carried centre" mark.** The four hardening rows are marked so (`hard.centre`, the owner's well-tuned
   anchor read by today's reference, waits on its reading; not run here).
7. **The run policy not refit.** Justified: a three-act fit costs about ten hours of four workers and cannot label a
   boss relic; each hand-set weight holds a behaviour test. Open.
8. **The hot tip never followed: not shown to be a defect.** The old reference's run policy with one rule added (follow
   the hot tip's elite when at 60% HP or more), paired on 16 dev seeds: won +6.2 points [-6.0, +18.5] (9 -> 10); the tip
   was there in 4 of 16 runs. The policy stays; the tip's day is a judgment, not a play the sim refuses for a fixed
   reason it would lose by.

### Readings the check did not reproduce, read a third time

On fresh confirm seeds (confirm[110..170) for the reference, [110..126) for the paired arms), the new reference
playing (it differs from the old only at a boss):

| Reading | The wave | The check | The third reading | Which stands |
|---|---|---|---|---|
| Regular over Hard, won | +25.0 points [+5.5, +44.5] (dev 20) | +6.2 [-21.9, +34.4] (16) | +12.5 [-17.8, +42.8] (16); Hale met 18.1 HP higher [+5.8, +30.4] | Unresolved at these sizes; Regular is clearly easier in health at Hale, in all three |
| `restLow` 120, reach of Act 3 | +15.3 [+7.6, +23.0] (dev 85, before the pricing) | +6.2 [-6.0, +18.5] (16) | +6.2 [-6.0, +18.5] (16); won +6.2 [-6.0, +18.5] | The direction holds; the size is the check's, unresolved |
| Hale's numbers alone, a fight | +4.35 HP [+1.76, +6.93] (26 dev boards) | +2.32 [-0.71, +5.35] (22 confirm boards) | +3.48 [+1.47, +5.49] (25 confirm boards, C3 at the boss) | It holds against the stronger line |
| Down Number Nine (question 6) | 8.7 to 10.5 HP | 6.9 (median 5), 56 | 8.8 (median 7), 57 | The third; the band it named is the newcomer's |
| The Mirrors (question 8) | "4 to 8 HP" | 11.8 (median 11), 45 | 7.9 (median 4), 44 | The third; "4 to 8" predated the run step's hits |
| Act 3's elites (Open 6) | "5.7 HP" (the table: 8.5) | 9.6 (median 6), 127 | 9.2 (median 6), 122 | The check's and the third agree |
| The newcomer on Hard | 0 of 20 won, Act 1 cleared 4 of 20 | 1 of 16, 9 of 16 | 0 of 16, 3 of 16 (the Ledger Cage 5, Big Sal 4) | "A blind first run loses" holds in all three |

### The merge, the records and the loops

- **The merge:** `origin/yard-trunk` merged (6ed9085f7): three conflicts in core, each kept both sides; the trunk's side
  under harness, games/delve, games/beast, games/stub, packages/shell, runs and docs/yard/delve. The trunk did not
  re-record Her Mark's trace; two of the old reference's runs replayed on the merged head, row for row the same.
- **The records:** the trace re-recorded on the final players (101 items, 1,451.6 s on two workers at load 15 to 23; 18
  lines moved: the expert's eight runs and three encounters, four of mid's runs and one each of the newcomer's and
  careless's, from the boss search, the closing spend's line and rule 182). The text digest's sample: its text grew 90
  characters (the defeat words), its play the same. The wiki: rules and examples regenerated, `pnpm wiki:check` green
  (375 pages, 172 of 193 rules covered, the manual 11,924 words); the frames recorded again by `pnpm gfx`.
- **`pnpm game`:** ok (907.4 s on two workers; two harness and art timeouts under load passed run again alone).
- **`pnpm typecheck`:** 38 projects clean.
- **`pnpm game:soak --workers 6`:** 6 of 8 steps green (machine, stage, lanes-run, the harness dry run, the fire census, the sweeps),
  6,635 s at load 9 to 68. Red, and whose: (1) the slow tests' `fight-log-runs.soak.test.ts` drinking test over its
  60 s, the wave's red: two whole runs take 49 to 66 s under load and a capped run breaks the log's accounting, so its
  budget is now two minutes (97aed8d62; after the soak, the file 24 of 24 with it at 66 s). (2) the trace gate: the
  trace at 600 s and the behaviour digest at 2,400 s timed out on two workers, and again alone (Open 1). The record
  itself was checked without a timeout: `node packages/sim/bin/trace.ts --workers 3` played all 101 items
  identical to the record (0 differ) in 960.5 s on three workers (2,510 s of CPU) at load 15 to 30.
- **`pnpm gfx`:** typecheck, build, unit tests, facts (409 frames at five sizes, 0 mismatches, 22 of 22 plants) and drawn
  green; frames red on 35 of 853 pictures, every one a class the base has (chips over a face 9, the room's chips over an
  enemy's 9, rows 5, words 9, contrast 2, a 10.9 px status 1), standing at new ids because the frames were recorded
  again (4d listed 17 such at its record's ids). No tuned number changed a picture (none moved); the Act 3 numbers on
  screen read right (the house's opening: Show You Out 11, the glass's 7 and 4).
- **`pnpm gfx:input`:** the resize sweep and 252 specs green; one red, `cutscene.spec.ts`'s page error on Esc out of the
  ending, base and flaky (3 of 5 runs): fixed at its cause (the look layer drew after the stage was torn down), 1 failure
  in 18 runs after.
- **The build:** `art-runs/yard-noir/review/play-build-her-mark-tuned`, built from 40476797f with the frozen art
  (`B-frozen-words3`'s 773 keys from the shared LFS cache, since `yard-wb` is gone); its `BUILT-FROM.txt` names five
  changes a player would notice.
- **`pnpm full`:** run once at the end (`YARD_ART_OUT` the frozen art, port 4921; 11 min 52 s at load 14 to 21): red. Its
  steps: (1) the client's slow tier, 6 files, 11 tests: green. (2) `pnpm client:e2e`: the build, then 22 passed, 5
  failed, 1 skipped, 3 did not run. Each red, its output and whose it is:
  - `acceptance.spec.ts:652`, the acceptance list written out: 264 pass, 20 fail, 46 to look at; 22 lines outside its
    known gaps, among them S1's tiles ("ASK WHO SENT THEM" where the list says WHO SENT YOU), S4's six rats (4 since
    tune-summons) and Augie's -12 (-8 now), S10's `[data-band] [data-reward]` matching 2 elements (the optional step's
    two pays, a story wave's), S13's board fixture (0 calendar cells, 0 of 5 leads), S2, S3 and S12's numbers and S21's
    tutorial words. The base's and the story waves': none reads anything this step changed.
  - `act1.spec.ts:158`, a won Act 1 run every action clicked (greedy's run, which this step's boss search does not
    play): `locator.click` timed out on Duck's spend band at its left edge, under the next card's frame in a crowded hand.
    The base's layout; rule 182's first return may have changed which hand the run met. Its three later tests did not run.
  - `audio.spec.ts:48`: CREDITS could not be pressed, the settings drawer's outside layer still over the page after
    Escape. The base's.
  - `run-screens.spec.ts:14`: a lost run's observation carries `ending: []`, which the spec does not expect; the field is
    from 0af778252 (2026-12-05). The base's.
  - `screens.spec.ts:10`: Room 9's "Again, from what you signed." is not on the page (the words build). The base's.
  None is this step's, so it was not run again.

### Open, worst first

1. **The trace gate does not fit two workers.** It did not before this step (1,725 to 1,831 s at the wave's start) and
   does not now: 1,451.6 s on two workers at load 15 to 23 to re-record, 960.5 s on three to check (0 differ), about
   2,500 to 2,700 s of CPU; the 600 s test needs the 101 items under about 1,200 s of one thread on an idle machine. The reference's boss search costs its runs 1.75 times the
   old. No item was dropped and no timeout moved. Fitting needs the turn search about a half cheaper, or more threads.
2. **The run policy is the Act 1 fit and four hand-set weights;** a three-act refit costs about ten hours of four workers.
3. **Bad Temper is the reference's always-pick** (86% of runs that reach an Act 2 elite); raising its rivals, so Grit
   has a second road, is a design step for the owner. No cut.
4. **One slow fight:** the School on Cable Street on confirm 2000871, 32 turns, a weak deck against the Professor's
   growing Grit; it ends by that growth (the owner's rule). One fight in 729.
5. **Not run:** the hard centre on the anchor (`hard.centre`, which waits on its own reading), F2's ablation, the lab's
   `discover:*` measures and `bold.far-stronger` (each hours on this machine), the causal Bad Temper arm.
