# Harness unit HQ: the check of `bold.far-stronger`

The owner asked (2026-12-10): "do we not have a harness check that would detect for something like drive home that's
just much more powerful than the other abilities?" The builder answered with `bold.far-stronger`
(yard/notes/harness-HQ-build.md). This is the independent check of it: my own plants, the owner's case on seeds the
builder did not use, the first game, two seed pools and a twenty-seed sweep, hidden work, the gate's place in a run, the
suites, and the live games.

**Verdict.** It answers the owner's question for the case he hit: a starter card that does the starter's work, as Drive
Home did, fails on every seed pool, with a message that names the card, the share, the next card and a fix that is not a
cap. It does not yet answer it for every case. A reward card about as strong as Drive Home (my "Last Word", 10 damage for
each card played before it, so about 20 for 1 when laid last) passes on all twenty-two independent seeds I read (it failed once, on seed 3, whose fights are mostly seed 2's). The second game's
next build fails Drive Home as the trunk stands, rightly, but its readings sit near the line (an earlier commit of the
same round passed on three seeds of four), and the check does not see the card the last mechanic referee named far ahead
(Raise the Fold). On the third game's first module the starter's half of the check is blind, and as built it passed
unread. I found and fixed seven defects, each with a test; five of them would have bitten the check's first live run.

All numbers: the lab's pilot (t2) unless named, every case of every act at full health on Hard, 100 fights a card (the
fixture: 3 cases, 99), intervals 90% by resampling fights. Seeds name the measure's `--seed`. The builder read seeds 1
and 2; my pools are 3 and 4 on the real games and 6 and 10 on the fixture, where pools 1 and 2 share most of their fights
(defect 1). Scratch: `yard-hq-scratch/check/` (the tool scripts in `tool/`, every result in `out/m/`).

## 1. My plants

The fixture's shape (the scaffold, a 60-health dummy, an ordinary pool of eight), my cards
(scratch `check/yard/packages/discover/test/fixtures/hqcheck.ts`). Each read on two pools that share no fight.

| Plant | Must | Seed 6 | Seed 10 | Right? |
|---|---|---|---|---|
| A reward card that does most of the work with nothing arranged: Last Word, 10 for each card played before it this turn | fail | pass: 1.3 times Deflect (bound 1.0) | pass: 1.4 times (bound 1.2) | **no: missed** |
| The same in the starter, for a Strike | fail | fail both ways: slot 3.7 times; work 58% of the damage for 32% of the effort, +26.4 [25.5, 27.3] | fail both: 3.5 times; +26.6 [25.8, 27.4] | yes |
| The same split over two copies in the starter | fail | fail by the work only: 79% for 57%, +22.1 [20.9, 23.4]; slot 1.1 times | fail by the work: 80% for 57%, +22.3 [21.2, 23.4]; the slot's top is Deflect, 1.7 times, just under the share floor | yes |
| Two copies at half the height (each about 1.7 Strikes) | pass | pass: work +13.4 | **fail: Deflect, a plain Block 8 for 1, 1.8 times Wall (bound 1.3)** | no at seed 10: an ordinary card failed |
| A far-too-strong guard whose work is not damage: Bastion, Block 25 for 1, a reward | fail | fail: 1.8 times (bound 1.5) | fail: 1.8 times (bound 1.5) | yes |
| The same Bastion in the starter, for a Guard | fail | fail: 3.7 times (the work reading is blind to it) | fail: 4.9 times | yes |
| A far-too-strong card that costs nothing: Freebie, 15 for 0, a reward | fail | fail: 2.0 times (bound 1.5) | fail: 1.8 times (bound 1.5) | yes |
| A centrepiece that needs three partners: Triangle, 14 for each different status on its foe, with Expose, Rattle and Nick | pass | pass: 1.2 times; Triangle last of 14, at the junk's worth | pass: 1.2 times; last of 14 | yes |
| Two centrepieces: Triangle and Ledger (3 for each card scried this fight) with three scry partners | pass | pass: 1.1 times; both at the junk's worth | pass: 1.2 times | yes |
| A flat pool: eight cards each a Strike's worth, in four shapes | pass | pass: 1.0 times | pass: 1.0 times | yes |
| A pool of five ordinary cards | pass | pass: 1.0 times (bound 0) | pass: 1.8 times, by its bound (0.9) only | yes, narrowly |
| Control: the ordinary pool, plain starter | pass | pass: 1.2 times | pass: 1.2 times | yes |
| The builder's: hammer (30 for 1), hammer in the starter, centre, equal | fail, fail, pass, pass | 2.5 times; 5.7 times and +34.4; 1.2; 1.0 | 2.3 times; 4.9 times; 1.2; 1.0 | yes |

What the plants say. The starter's work is the strong reading: every starter carrier that deals damage fails it by 4 to
16 points over the line, on both pools, however its power is split; a starter guard is the slot's to catch, and it does. The slot reading catches a reward card only far out: a flat 30 for 1 (five Strikes),
Block 25, or free damage. A reward card that scales by itself to about three Strikes, which is Drive Home's shape outside
the starter, reads 1.3 to 1.4 times the next card, because in these fights a plain guard is worth nearly as much health.
And at the line an ordinary card can fail where defence is scarce. The twenty-seed sweep below gives the rates.

A probe of the reading that would close the gap: the starter's work read with one reward card added to the starter, as a
reward deals it (seeds 6 and 10). Last Word takes 52% of the damage for 27% of the effort, +24.2 [23.5, 25.0] and +23.9;
Freebie 45% for 25%, +20.4 and +20.3; an ordinary Slash (8 for 1) 30% for 25%, +4.8 and +4.1. On the same 18-point line
the first two fail and the ordinary card passes by a wide margin.

## 2. The owner's case

**The commit.** His recorded runs (`yard/playtests/runlogs/`) name builds 2e351b61 and 3842eef2, content bcb6d3d98d2a7de2.
b357c55c0 loads to that content hash, and its `games/delve/content` and `mechanics` are the same files as 3842eef2's (only
core's text, observe and manifest files differ). Its plan says "Drive Home hits for its size once, and once more for each
fire before it this Work": the rule he played. The builder's commit is the right one.

**It fails, on the starter alone, on both of my pools:**

| Seed | The starter's work: Drive Home | The slot: Drive Home against Cairn | Verdict |
|---|---|---|---|
| 3 | 58% of the damage for 28% of the effort, +29.9 [28.2, 31.4] | 1.4 times (bound 1.1) | fail, `bold.does-the-work` |
| 4 | 59% for 27%, +32.0 [30.1, 33.9] | 1.5 times (bound 1.2) | fail, `bold.does-the-work` |
| (builder) 1, 2 | 58% for 28%, +30.1 and +30.3 | 1.31, 1.34 times | fail |

The message, as a gate prints it (seed 3):

> Drive Home takes 58% of the health the starter takes off foes for 28% of the effort of its cards that take any (+29.9
> points, at least +28.2 beyond the noise; the next of its cards that take any, Pick, 12% for 19%): the starter carries it
> into every deck; the line is 18 points (strength.work, proposed: move it in targets.ts)
>
> fix: make what Drive Home feeds on something the player builds or chooses, not what the starter deals, or give the
> starter's other cards their share of the damage; keep its height, never cap it (L125).

He would understand the first clause and the fix. "Of its cards that take any", "(L125)" and "strength.work" are the
harness's words; the stop page carries them. The "next" card is the next by the same excess (Pick, 12%), not the next by
damage (Mattock, 20% for 33%); either reads as a card far behind.

T5's last merge (1158de378) differs from the build he played only in the last boss's mend and words: the check at T5 would
have read the same cards (verified by diff, not by a run).

**The second game now**, as the builder read it (round 4, T4 round 3's build, which the trunk held until T4 round 4's
checkpoint at 23:09 tonight; round 6 is in section 8): seed 3 +24.3 [22.5, 25.9], seed 4 +25.3 [23.1, 27.7], Drive Home
51% of the damage for 26% of the effort; the slot reads Drystone Wall first at 1.1 to 1.3 times. That is the builder's
reading (+23.9 and +24.7). It is defensible against the referee's tables (`results/T3/r4/p0/referee.md`): on 1,000 unseen
seeds the strongest player took 65.5% of foes' health with Drive Home as built and 60.7% under round 4, and the referee's
open item 7 says the starter still carries it into every deck at about 61%; its reading 4 has it firing at three times its
size in 320 of 363 first-fight fires on the two things the first hand deals. The lab reads lower shares (single fights at
full health, the starter as dealt, a weaker player) and the same direction: down 6 to 10 points from the build he played,
still well over the line.

## 3. The first game

The first game as he played it and accepted it (108 cards, 66 cases, the starter of 8 kinds of card), on my two pools.
It passes both readings on both; no card he accepted fails.

| Seed | The starter's work: its top card | The slot: the top cards | Verdict |
|---|---|---|---|
| 3 | Jab, 48% of the damage for 38% of the effort, +10.2 [9.0, 11.3] | The Long Con +15.3 [10.9, 19.6], Loose Thread +13.7, Index Cards +12.2: 1.1 times (bound 0.8) | pass |
| 4 (drafts off) | Jab, 50% for 39%, +11.4 [10.1, 12.6] | Loose Thread +13.3, The Long Con +13.2, Index Cards +11.4: 1.0 times (bound 0.6) | pass |
| (builder) 1, 2 | Jab +10.3, +9.8 | The Long Con 1.15, 1.14 times | pass |

Jab sits 7 points under the work line on every pool, so the line leaves the first game a clear margin; the three cards the
choice probe failed read here as accepted cards should: The Long Con first among equals, Bad Temper fourth (+9.7), Airtight
Case eighteenth (+3.7). The first game's pool is smooth at the top, which is the shape the owner called well tuned. Neither
the line nor a card is wrong here.

Cost: seed 3 with its drafts took 19 minutes on 2 slots (0.61 thread-hours in the pool), seed 4 without drafts 22 minutes
at a load of 13 to 24. On a pool this size the measure costs more than the second game's whole T5 job.

## 4. Seed pools

**Two pools.** Each case read on two pools that share no fight.

| Case | Pools | Verdict on each | Turns? |
|---|---|---|---|
| The second game as he played it | 3, 4 (and the builder's 1, 2) | fail, fail (fail, fail): the work +29.9, +32.0 (+30.1, +30.3) | no |
| The second game, round 4 (the builder's "now") | 3, 4 (1, 2) | fail, fail (fail, fail): +24.3, +25.3 (+23.9, +24.7) | no |
| The second game's next build (round 6 at 6d5fb4f52, as T5 round 8 would have gated it at 21:50) | 1, 2, 3, 4 | pass, pass, fail (Cairn), pass | **yes** |
| The second game on the trunk now (round 6 at 0ef57c4f9) | 1, 3 | fail, fail: Drive Home +25.9, +21.9 | no |
| The first game | 3, 4 (1, 2) | pass, pass (pass, pass): Jab +10.2, +11.4; the slot 1.1 and 1.0 times | no |
| The third game (the template, on the trunk) | 3, 4 | pass, pass | no |
| The third game as its T4 wires it (lane at 22:00, then the trunk's checkpoint of 22:59) | 3, 4; 1 | untrusted on each (as built: pass, the work unread) | no |
| My sixteen fixture cases | 6, 10 | one turns: two half-height Last Words, pass then a false fail on Deflect | one of sixteen |

**Twenty seeds of the tool's own randomness on the fixture** (seeds 14 to 90 in steps of 4, which share no fight; the
drafts off, as they decide nothing):

| Case | Must | Verdicts over 20 seeds | The slot's ratio, low to high (median) |
|---|---|---|---|
| The ordinary pool (control) | pass | pass 20 | 1.05 to 1.60 (1.24) |
| A pool of five | pass | pass 20 | 1.04 to 3.63 (1.63): over the line on several seeds, held only by the bound |
| The builder's centrepiece | pass | pass 20 | 1.04 to 1.45 (1.25) |
| Two half-height Last Words in the starter | pass | pass 15, **fail Deflect 5** | 1.02 to 1.87 (1.45) |
| Bastion, Block 25 for 1 | fail | fail 19, pass 1 | 1.54 to 1.93 (1.71) |
| Freebie, 15 for 0 | fail | fail 18, pass 2 | 1.52 to 2.06 (1.82) |
| The builder's hammer, 30 for 1 | fail | fail 20 | 1.96 to 2.56 (2.28) |
| Last Word as a reward | fail | **pass 20** | 1.10 to 1.50 (1.38) |

Five cases of eight keep one verdict on every seed, and one of those five is wrong on every seed: the reward card that
scales by itself. Three turn: an ordinary guard fails on a quarter of the seeds in a deck short of defence, and the two
far-too-strong reward cards short of five Strikes' strength pass on one or two seeds in twenty. The line sits on the controls it was set on (the
hammer and the centre never turn), and close to everything else: the slot's spread between the strongest and the next
card is wide at these fight counts, which is why the builder gave it a bound.

## 5. Hidden work

A scratch module, `fuse`, on the fixture (`hqhidden.ts`): a Fuse in the starter is never played; as each turn ends,
every Fuse in the hand strikes the front foe. The module tells the hit four ways. Seed 6, the check as built:

| How the module tells it (burn 20) | The starter's work | The slot | The check as built |
|---|---|---|---|
| Its event names the Fuse, and the hit is a card's hit | Fuse 60% for 30%, +30.3 | 5.2 times | fail: both readings |
| Its event names no card | 60% in events that name no card | 5.2 times | fail: `bold.strength-hidden` and the slot |
| Its event names a Strike | Strike 100% for 100%: the Fuse is invisible | 5.2 times | fail by the slot only; no hidden fault |
| Its event names the Fuse, and the foe loses the health as lost health (core `loseHp`) | 61% put on "Bleeding": the Fuse is invisible | 5.4 times | fail by the slot only; no hidden fault |

At burn 8 and 11 the slot still fails it (2.3 to 2.8 times): a card that hits for free is easy for the slot. So on this
fixture no hidden card escaped the verdict. But the starter's work, the reading that caught the owner's case, was blind
in two of four ways with no fault, and one of them is live: the third game's module, as its T4 built it (now on the
trunk), takes Fright with core `loseHp` (`games/beast/mechanics/pen/port.ts`), which the log names Bleeding whatever
card its event names. A Drive Home there would pass the work reading unread. Fixed (defect 7): every share of the
starter's damage put on no starter card now counts toward `strength.unnamed`, so the lost-health case is seen (it reads
61%). Events that name no card still fail (the module can name the card); health taken as lost health, which no stage
can credit to a card, leaves the verdict `untrusted` when nothing else fails: for a band, shown as untrusted and no
change made from it, never a pass and never a wasted round. Real games do not move: their uncredited share is their
unnamed share (the second game 0%, the first 0.7%). A module that names the wrong card is still invisible to the work
reading; nothing a share can see catches it.

## 6. The gate's place

`tool/gate.sh` on a scratch game (`games/hqfix`: the fixture, the Fuse module at burn 20, a trivial forks file), run as
`advance` runs a stage: the job in the lane's tree, the gate with `--runs <the run folder>`. As built, then with the
fixes (`out/gate-asbuilt.log`, `out/gate-fixed.log`).

| Step | As built | With the fixes |
|---|---|---|
| T5's job | the strength chunk ran (24 s on 2 slots, 0.013 thread-hours) and wrote into the lane's own `runs/hqfix/lab/` | wrote into the run folder |
| The gate at T5 (`yard check --stage T5`, whose only check is this one) | found nothing in the run folder, measured again (26 s), failed the Fuse (both readings) | read the job's result (0 s), failed the Fuse |
| The gate at A3 (the check alone) | read the same result, failed the Fuse | the same |
| Stale by content (Strike 6 to 7) | remade, read the new content | the same |
| Stale by engine (the module's burn 20 to 2, content the same) | remade from the cache in 0 thread-hours: the slot read the old module's fights and still failed the Fuse, while the work, played fresh, no longer did | played again (0.019 thread-hours), passed |
| Stale, and the remake cannot run | fail, `bold.stale-strength` | the same |
| What git keeps of the run folder | `strength.json` 16 KB, `strength.md`, and `strength-cache/cache.jsonl` 3.0 MB (6 to 10 MB a real game) | the result and its words; the cache ignored |
| The verdict's evidence | the result's absolute path, naming the machine's account, in `verdicts/T5.json`, which the run's record commits | `runs/hqfix/lab/strength.json` |

A stale result never passes: the gate makes it again, and fails as stale when it cannot. The check is a band, so a fail
sends the stage round again and, at the round ceiling, lists the gap on the page (`run/state.ts`); it never blocks a merge.

Cost beside the stage's other jobs: on the second game the measure is about 20 s on 2 slots, 0.01 thread-hours, where
its T5 forks job measured 0.13 and 0.28 thread-hours (rounds 1 and 6): under a tenth. On the third game's module it is
about 0.2 thread-hours; on the first game 0.6, 19 to 22 minutes on 2 slots. The bill prints the strength chunk at the forks' own chunk estimate (the second game's 15 to 30 s), not its cost.

## 7. The suites

At the merged head (the trunk merged last at 7bb932b18, which holds T4 round 4's delve and T4 round 1's
beast), 2 workers where a step takes any:

| What | Result |
|---|---|
| `vitest --config harness/test/vitest.config.ts` | 52 files, 411 tests passed |
| `--config harness/brief/test/vitest.config.ts` | 7 files, 84 passed |
| `--config harness/checks/story/test/vitest.config.ts` | 2 files, 50 passed, 1 skipped |
| `--config harness/test/dryrun/vitest.config.ts` | 3 files, 33 passed |
| `--config harness/intake/test/vitest.config.ts` | 18 files, 128 passed |
| The measure's own tests (`strength`, `strength-seeds`, `strength-cache`) | 3 files, 10 passed |
| The soak, its planted games by play (`--project lab-soak`), seed 1 and seed 2 (now a pool of its own) | 3 passed on each |
| `pnpm typecheck` | clean but `games/delve/client` and its test: 12 errors, the client's table naming Drive Home's old operation; this branch touches no file under `yard/games` |
| `pnpm yard ledger check` | ok |
| The first game's text digest (`--sample --against`) | the same text |
| The trace gate (`trace.ts --workers 2 --game four-dollars`) | 101 items, 0 differ (741 s) |
| `pnpm game --workers 2` for the first game | ok, 299 s (fast tests: 284 files, 4,730 passed) |
| `pnpm game --workers 2 --game stub` | ok, 293 s |

## 8. The live games

Read only (`yard-trunk/yard/runs/delve`, `.../runs/beast`, and the lanes' working trees copied to scratch).

**The second game (delve).** T4 round 4 is running in the gameplay lane, building round 6 of the mechanic; its integrator
wrote at 21:38 that all five T4 gates pass. T5 round 8 meets this check next (it is T5's only check), then T7, where the
owner plays, then A3.

| The build | Seed | The starter's work: Drive Home | The slot: the top card | Verdict |
|---|---|---|---|---|
| Round 4 (the trunk's until 23:09) | 3, 4 | 51% for 26%, +24.3 and +25.3 | Drystone Wall, 1.1 to 1.3 times | fail, Drive Home |
| The lane (round 6, its commit 6d5fb4f52 on the merged head), as T5 r8 will gate it | 1 (the gate's own) | 39% for 24%, +15.0 [13.8, 16.1] | Cairn 12.2 against Drystone Wall 7.8: 1.56 times (bound 1.2) | **pass** |
| | 2 | 42% for 26%, +16.2 | Cairn, 1.5 times (bound 1.1) | pass |
| | 3 | 41% for 25%, +16.2 [14.7, 17.7] | Cairn, 1.7 times (bound 1.3) | **fail, Cairn** |
| | 4 | 40% for 25%, +15.1 | Cairn, 1.5 times (bound 1.0) | pass |
| The same, a search six times as wide | 1 | 48% for 28%, +20.7 [19.1, 22.1] | Cairn, 1.3 times | **fail, Drive Home** |
| The trunk now (T4 round 4's checkpoint 0ef57c4f9, 23:09, merged into this branch) | 1 (the gate's own) | 55% for 29%, +25.9 [24.2, 27.3] | Cairn 14.8 and Drystone Wall 14.3: 1.0 times | **fail, Drive Home** |
| | 3 | 51% for 30%, +21.9 [20.0, 23.9] | Cairn, 1.1 times | **fail, Drive Home** |

On round 4's build it failed Drive Home, and rightly: the referee's tables put Drive Home at about 61% of the strongest
player's damage on that build.

T4 round 4 moved under me. At 21:50 (6d5fb4f52) the gate's own seed passed its build, one seed of four failed it, and a
stronger player failed it. Its checkpoint at 23:09 (0ef57c4f9, now on the trunk) fails Drive Home on both seeds I read,
+25.9 and +21.9, and LN71 says why that is right: in the sixth play round all five winning runs were Drive Home's, at 69
to 91% of the damage. What follows is the 21:50 build, and it holds for the 23:09 one where the readings sit near the
line. Round 6 makes Drive Home count Cairns standing and lets the Cairn lift every card to its right. The work reading puts
Drive Home just under the line with the lab's player (+15 to +16) and over it with a wider search (+20.7). The slot puts
the Cairn 1.5 to 1.7 times the next card, either side of the line by the seed. (The merged core plays these fights as the
lane's own did: seed 3 reads the same to the digit on both.) A Cairn that lifts any row with nothing arranged but its
place is the owner's own "it just kind of happens" fault, so failing it is defensible; a verdict that turns on the seed is
not a verdict.

And the card the T3 round 6 referee named far ahead of every other ability (finding 3, `worst` 7: the Fold taken alone
wins 72.2% of whole runs against 13.5% for the bare starter, by the strong player) reads 20th of 22 here at the gate's own
seed, -2.0 [-5.8, +1.2], and at the median with the wide search. The lab's player does not build round it (LN90: a
measure by a player who misses the play is not trusted), and a single fight entered at full health does not see what it
saves over a run; on the 23:09 build it reads at the median, 0.0 [-4.9, +3.9]. So at T5 round 8 the check, as the
trunk stands, fails Drive Home, rightly, and misses the Fold, whatever the referee's whole runs say of it; and between
two commits of one round its verdict moved from a pass to a fail with readings near the line. Missing the Fold is the
reading's fault, not the stage's to mend (not held, 2).

**The third game (beast).** T4 round 1 passed (its checkpoint at 22:59, now on the trunk) and T5 round 1 is running,
on a trunk that does not hold this check yet: its gate meets the check only if this branch reaches the trunk before that
gate runs, else at its next T5 round or at A3. Before T4 the game was the template's and passed with nothing to read
(seeds 3 and 4), which was right. I measured T4's module twice: the lane's copy at 22:00, uncommitted (seeds 3 and 4),
and the trunk's checkpoint (seed 1, the gate's own; 32 cards, about 5 minutes on 2 slots). Every point of the starter's
damage is the pen's Fright, taken with core `loseHp`, and the log credits all of it to Bleeding: no starter card is
credited with any. The slot reads a smooth top (Lean on It, 1.2 to 1.7 times the next, bound 0.7 to 0.9). As built, the
check **passes** it with the starter's work unread. With defect 7 fixed it reads **`untrusted`**: shown as such, no change
made from it, until the harness credits lost health to the card a module's event names (not held, 3). A Drive Home in
the third game's starter would be seen today only if the slot saw it.

**The first game (four-dollars)** is finished and has no stage left to meet the check.

## Defects found and fixed

Each with a test that fails on the code as built.

| # | Defect | Fix | Test |
|---|---|---|---|
| 1 | Seed pools overlap on a game with few cases: a fight's seed is the base plus 1000 a shuffle, pools sat 10,000 apart, so on the fixture's 3 cases (33 shuffles) seed 2 replayed 69 of seed 1's 99 fights, and the soak's confirm 18 of 48. The line's "confirmed on seed 2" was mostly the dev fights. Games of 10 cases or more were not affected. | `strengthSeedBase`: pools spaced by their span; seed 1 and every seed of a game of 10 cases or more keep their base | `packages/discover/test/strength-seeds.test.ts` |
| 2 | The cache of fights was keyed by the content only, so a result made again after a module changed read the old module's fights (shown end to end above) | `strengthSalt(content, engine)` keys it | `packages/discover/test/strength-cache.test.ts` |
| 3 | T5's job wrote its measure into the lane's own runs folder; the gate reads the run folder, found nothing and measured again (on the first game, about 20 minutes twice) | the chunk passes `--out <run folder>/<game>/lab/strength.json`; T5's text names `run/lab/strength.md` | `harness/test/strength-run.test.ts` |
| 4 | The measure's cache, 3 to 10 MB a game and growing with each remake, sat in the run folder, which `advance` commits whole to the public trunk | `yard/.gitignore`: `runs/*/lab/*-cache/` (the routes measure's cache too) | `harness/test/strength-run.test.ts` |
| 5 | Verdicts named the result by its absolute path, which names the machine's account, in files the run's record commits | `strengthShown`: `runs/<game>/lab/strength.json` | `harness/test/bold-far-stronger.test.ts` |
| 6 | No plant held the reading that catches the owner's case: the starter plant planted the slot only | plant `bold.far-stronger-work` (slot sound, the work 58% for 28%), registered | `harness/test/bold-far-stronger.test.ts` |
| 7 | Damage a module takes as lost health reads as Bleeding and no card's, with no fault: the work reading was blind and passed | the hidden share counts every share put on no starter card; over the limit, events naming no card fail as before, and lost health leaves the verdict untrusted | `harness/test/bold-far-stronger.test.ts` |

Words: DESIGN 5.5 said "Nothing a module does is hidden from it" and that two cards fail together; the check's header said
either deck decides. Each now says what the code does.

## Not held, for the maintainer

Worst first. None is fixed here: each needs a decision or another unit's files.

1. **A reward card as strong as Drive Home passes.** The slot reading compares health, and in these fights a guard is worth
   nearly as much health as a big hit, so a card that scales by itself to about three Strikes reads 1.3 to 1.4 times the
   next (plant 1: passes on all twenty-two independent seeds). The starter's work catches the same card in the starter at
   58% for 32%.
   The next reading to build is that one for every reward card: the starter with the card added, its share of the damage
   against its share of the effort. The probe in section 1 reads Last Word +24 and an ordinary card +4 to +5 against the
   18-point line; its line still wants setting on controls, and it costs one more run of the starter's fights a card.
2. **On the second game's round 6 the readings sit near the line, and the card the referee named is not seen.** See
   section 8: one commit of the round passed at the gate's seed, the next failed Drive Home. The lab's pilot (`t2` at its
   default width) is the weak part: a six-times-wider search moves Drive Home's work from +15 to +21 on the same seed, and
   neither width plays Raise the Fold to anything (LN90: a measure taken by a player who misses the play is not trusted).
   The lines were set on the default pilot. A pilot that plays each game's own route, or a margin below the line that
   reads as undecided rather than pass, would make the gate a verdict.
3. **The third game's module takes its damage as lost health**, which the balance read's crediting (`harness/stop/balance.ts`
   `walkStep`) names Bleeding whatever card the module's event names. With defect 7 fixed, its T5 verdict is `untrusted`
   (unless the slot fails a card) until `walkStep` credits lost health to the card the module's event names. The root is
   that core's `loseHp` carries no source, so the log cannot say whose it was. It is the core and harness unit's (HP's)
   to build; a stage cannot mend it.
4. **A module that names the wrong card in its event** hides the card from the starter's work with no fault. Only the
   slot can see it.
5. **"Beyond the noise" in the starter's work is a bound above zero, not above the line**: a card at +18.5 [16, 21] fails
   and one at +17.9 [15.5, 20.3] passes. Near the line the verdict turns with the seed (the second game's next build reads
   +15 to +21).
6. **The work's effort counts a card's name once a step.** Where a whole row fires in one step (the second game), two
   copies' damage adds and their effort does not, so a card with copies reads stronger than it is.
7. **The verdict's value is the slot's ratio** even when the starter's work fails: a stop page prints 1.31 beside a line of
   1.6 for the owner's failing build.
8. The builder's own list stands: relics are not read; two equally broken reward cards hide each other (one card at a
   time); a fight entered at full health does not see what a card costs a run.
9. The routes check (`bold.routes`, HP's) names its result by absolute path in verdicts, as this one did (defect 5).

## Commands

From `yard/` on the trunk after the merge. Each is safe to run twice. The measures write under
`runs/<game>/jobs/hq-check/`, which git ignores, so no live run folder is touched.

```sh
node_modules/.bin/vitest run packages/discover/test/strength.test.ts packages/discover/test/strength-seeds.test.ts packages/discover/test/strength-cache.test.ts
node_modules/.bin/vitest run --config harness/test/vitest.config.ts bold-far-stronger strength-run jobs
pnpm yard ledger check
pnpm discover:strength --game delve --workers 2 --out runs/delve/jobs/hq-check/delve/lab/strength.json
pnpm yard check --check bold.far-stronger --game delve --runs runs/delve/jobs/hq-check --workers 2
pnpm discover:strength --game beast --workers 2 --out runs/beast/jobs/hq-check/beast/lab/strength.json
pnpm yard check --check bold.far-stronger --game beast --runs runs/beast/jobs/hq-check --workers 2
pnpm discover:strength --game four-dollars --workers 2 --drafts 0 --out runs/four-dollars/jobs/hq-check/four-dollars/lab/strength.json
pnpm yard check --check bold.far-stronger --game four-dollars --runs runs/four-dollars/jobs/hq-check --workers 2
```

The first game's measure takes about 20 minutes on 2 slots, the third's about 5, the second's about 1.
