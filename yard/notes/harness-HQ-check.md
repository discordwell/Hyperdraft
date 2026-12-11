# Harness unit HQ: the check of `bold.far-stronger`

The owner asked (2026-12-10): "do we not have a harness check that would detect for something like drive home that's
just much more powerful than the other abilities?" The builder answered with `bold.far-stronger`
(yard/notes/harness-HQ-build.md). This is the independent check of it: my own plants, the owner's case on seeds the
builder did not use, the first game, two seed pools and a twenty-seed sweep, hidden work, the gate's place in a run, the
suites, and the live games.

**Verdict.** It answers the owner's question for the case he hit: a starter card that does the starter's work, as Drive
Home did, fails on every seed pool, with a message that names the card, the share, the next card and a fix that is not a
cap. It does not yet answer it for every case. A reward card about as strong as Drive Home (my "Last Word", 10 damage for
each card played before it, so about 20 for 1 when laid last) passes on both independent pools. On the second game's next
build the verdict turns with the seed and the pilot's width, and it does not see the card the last mechanic referee named
far ahead (Raise the Fold). I found and fixed seven defects, each with a test; four of them would have bitten the first
live run of the check.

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

**The second game now** (the trunk's build, round 4): seed 3 +24.3 [22.5, 25.9], seed 4 +25.3 [23.1, 27.7], Drive Home
51% of the damage for 26% of the effort; the slot reads Drystone Wall first at 1.1 to 1.3 times. That is the builder's
reading (+23.9 and +24.7). It is defensible against the referee's tables (`results/T3/r4/p0/referee.md`): on 1,000 unseen
seeds the strongest player took 65.5% of foes' health with Drive Home as built and 60.7% under round 4, and the referee's
open item 7 says the starter still carries it into every deck at about 61%; its reading 4 has it firing at three times its
size in 320 of 363 first-fight fires on the two things the first hand deals. The lab reads lower shares (single fights at
full health, the starter as dealt, a weaker player) and the same direction: down 6 to 10 points from the build he played,
still well over the line.

## 3. The first game

FIRST-GAME

## 4. Seed pools

POOLS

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
in two of four ways with no fault, and one of them is live: the third game's module, as its T4 builds it now in the
harness lane, takes Fright with core `loseHp` (`games/beast/mechanics/pen/port.ts`), which the log names Bleeding whatever
card its event names. A Drive Home there would pass the work reading unread. Fixed (defect 7): every share of the
starter's damage put on no starter card now counts toward `strength.unnamed`, so the lost-health case is seen (it
reads 61%). Events that name no card still fail (the module can name the card); health taken as lost health, which no
stage can credit to a card, leaves the verdict `untrusted` when nothing else fails: for a band, shown as untrusted and
no change made from it, never a pass and never a wasted round. Real games do not move: their uncredited share is their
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
its T5 forks job measured 0.13 and 0.28 thread-hours (rounds 1 and 6): under a tenth. On the first game it is COST-FIRST.
The bill prints the strength chunk at the forks' own chunk estimate (the second game's 15 to 30 s), not its cost.

## 7. The suites

SUITES

## 8. The live games

Read only (`yard-trunk/yard/runs/delve`, `.../runs/beast`, and the lanes' working trees copied to scratch).

**The second game (delve).** T4 round 4 is running in the gameplay lane, building round 6 of the mechanic; its integrator
wrote at 21:38 that all five T4 gates pass. T5 round 8 meets this check next (it is T5's only check), then T7, where the
owner plays, then A3.

| The build | Seed | The starter's work: Drive Home | The slot: the top card | Verdict |
|---|---|---|---|---|
| The trunk (round 4) | 3, 4 | 51% for 26%, +24.3 and +25.3 | Drystone Wall, 1.1 to 1.3 times | fail, Drive Home |
| The lane (round 6), as T5 r8 will see it | LANE-ROWS |
| The lane, a search six times as wide | 3 | 48% for 27%, +20.6 [18.8, 22.3] | Cairn, 1.4 times | fail, Drive Home |

Today, on the trunk's build, it fails Drive Home, and rightly: the referee's tables put Drive Home at about 61% of the
strongest player's damage on that build. On the build T5 round 8 will gate, LANE-VERDICT Round 6 makes Drive Home count
Cairns standing and lets the Cairn lift every card to its right; the work reading puts Drive Home just under the line
with the lab's player (+15 to +16) and over it with a wider search (+20.6), and the slot puts the Cairn 1.5 to 1.7 times
the next card, either side of the line by the seed. A Cairn that lifts any row with nothing arranged but its place is the
owner's own "it just kind of happens" fault, so failing it is defensible; a verdict that turns on the seed is not a
verdict. And the card the T3 round 6 referee named far ahead of every other ability (finding 3, `worst` 7: the Fold taken
alone wins 72.2% of whole runs against 13.5% for the bare starter, by the strong player) reads at or under the median
here: -0.4 [-3.3, +2.4] with the lab's player and -3.1 with the wide search, winning 3 to 13 points fewer single fights
than the junk card. The lab's player does not build round it (LN90: a measure by a player who misses the play is not
trusted), and a single fight entered at full health does not see what it saves over a run. So at T5 round 8 the check
will not catch the Fold, and whether it fails the Cairn depends on the seed.

**The third game (beast).** T4 round 1 is ready; its module is being written in the harness lane, uncommitted, and the
game's content is still the template's. T5 round 1 meets this check next. Today it passes, with nothing to read (the
scaffold's Strike does all the damage; every card within a point of the median, seeds 3 and 4), which is right. When T4
lands, its pen takes Fright with core `loseHp`: with defect 7 fixed the verdict will be `untrusted` unless the slot fails
a card, until the harness credits lost health to the card a module's event names (not held, 3). As built, it would have
passed with the starter's work unread.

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
   next (plant 1; the twenty-seed rate above). The starter's work catches the same card in the starter at 58% for 32%.
   The next reading to build is that one for every reward card: the starter with the card added, its share of the damage
   against its share of the effort (probe above). It needs its own line, set on controls.
2. **The second game's next gate is a coin flip, and the card the referee named is not seen.** See section 8. The lab's
   pilot (`t2` at its default width) is the weak part: a six-times-wider search moves Drive Home's work from +16 to +21 on
   the same seed, and neither width plays Raise the Fold to anything (LN90: a measure taken by a player who misses the play
   is not trusted). The lines were set on the default pilot.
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

The first game's measure takes about 20 minutes on 2 slots; the second's and the third's about a minute.
