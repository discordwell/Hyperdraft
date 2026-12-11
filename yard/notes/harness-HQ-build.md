# Harness unit HQ: a check for one card far stronger than the rest

You asked (2026-12-10): "do we not have a harness check that would detect for something like drive home that's just
much more powerful than the other abilities?" We had none that would have caught it. There is one now,
`bold.far-stronger`, for every game, at T5 (before you first play), A3, A6 and F3. On the second game as you played it,
it fails Drive Home. On the first game, whose pool you accepted, it passes.

## What it does

`pnpm discover:strength --game <id>` reads every card a player can hold, the starter's included, with nothing
arranged: the starter as dealt, on every fight of every act entered at full health on Hard, by the lab's player. The
check fails the build on either of two readings. Each catches a case the other misses.

- **The starter's work.** Each hit on a foe is credited to the card that dealt it, the way the balance read credits
  your own runs. A starter card fails when its share of the starter's damage is more than 18 points over its share of
  the effort (the steps it acts in, weighted by its cost). This catches your Drive Home: 58% of the damage for 28% of
  the effort.
- **The slot.** Each card is played in the starter against the same deck with the game's dead card in that slot. A card
  fails when what it adds over the median card is at least 1.6 times what the next strongest card adds, beyond the
  noise, and at least 5% of the starting health a fight. This catches a reward card far stronger than the rest, and a
  card whose strength is what it blocks or draws rather than damage. It does not catch your Drive Home: the starter's
  Cairn and Drystone Wall keep you alive, so in health each is worth almost as much (Drive Home is 1.3 times Cairn).

At T5 it reads the starter and the draft pack, on the fights the slice has; the measure runs in T5's own job, so the
stage sees a fault before its gate. Your build's cards at T5's last round are those of the build you played (only the
last boss's self-mend differs), so it would have failed Drive Home there, two stages before you first played. At A3, A6 and F3 it reads the whole pool; a
gate whose result is missing, or was read on other content or another engine, makes it again first.

A fault names the card, its number, the next strongest card and the fix in your terms: make the card need arranging,
or raise two rivals to its height; never a cap. A card that is the height of a deck built round it reads near the
median here, however strong it is with its partners, and passes. Every number of the line is proposed (you gave
none), and every stop page lists them so you can move them.

## What it reads today

Read on scratch copies, at the lab's player, every fight at full health on Hard. Two pools of seeds: dev (seed 1),
where the lines were set, and confirm (seed 2). Intervals are 90%, by resampling fights.

| Game | The starter's work: the top card | The slot: the top card against the next | Verdict |
|---|---|---|---|
| The second game as you played it (b357c55c0) | Drive Home, 58% of the damage for 28% of the effort: +30.1 [28.2, 31.8]; confirm +30.3 [28.7, 31.9] | Drive Home +19.9 [16.1, 23.6], 1.31 times Cairn (+15.1); confirm 1.34 times | **Fails: Drive Home** |
| The second game now (T4 r3, round 4 built) | Drive Home, 48% of the damage for 25% of the effort: +23.9 [22.0, 25.8]; confirm 52% for 28%, +24.7 [22.6, 26.8] | Drystone Wall +14.8 [11.5, 18.2], 1.11 times Raise the Fold; confirm 1.03 | **Fails: Drive Home** |
| The first game | Jab, 50% of the damage for 40% of the effort: +10.3 [9.2, 11.4]; confirm +9.8 [8.9, 10.6] | The Long Con +14.8 [10.3, 19.1], 1.15 times Loose Thread (+12.9); confirm +15.4 [10.6, 20.0], 1.14 times | Passes |
| The third game | No cards of its own yet: the scaffold's Strike does all of its damage for all of the effort, +0.0 | Every card within a health point of the median: the scaffold's dummy falls to anything | Passes; nothing to read until A3 writes its pool |

The planted cards, by play (`packages/discover/test/strength.soak.test.ts`: the scaffold's ordinary pool, its dummy at
60 health, 48 fights a card; dev / confirm):

| Plant | The slot | The starter's work | Must | Verdict |
|---|---|---|---|---|
| A reward card dealing 30 for 1 | Hammer 1.94 / 2.04 times Parry (bound 1.6 / 1.7) | not in the starter | fail | fails |
| The same card in the starter | Hammer 6.63 / 6.72 times Parry (bound 4.9 / 5.1) | Hammer +36.4 / +35.5 points | fail | fails both ways |
| A centrepiece with its three partners in the pool | Parry 1.38 / 1.27 times Bulwark; Crescendo near the median | nothing over the line | pass | passes |
| A pool of equal cards | 1.00 / 1.00 times | nothing over the line | pass | passes |

Cost: the second game's whole measure, 4,800 lab fights and the starter's 100, is 0.014 thread-hours a seed pool
(about a minute when the machine has slots). The first game's 108 cards over 66 fights each took about 20 minutes on
one or two slots, at load 15 to 65.

## The second game now: does Drive Home still fail?

Yes. Round 4 made its count things standing, and the starter deals two of them, Cairn and Drystone Wall. It still
takes about half of the starter's damage for a quarter of the effort, 6 to 7 points past the line on both pools. In
the slot it no longer stands out: Drystone Wall, Raise the Fold, Cairn and Drive Home read within 1.1 times of each
other, a package the starter carries rather than one card.

What would make it pass, measured on a scratch copy (seed 1, 100 fights): the same starter with its Cairn dealt as a
Brace wins 50 fights of 100 where it won 63, and Drive Home takes 21% of the damage for 17% of the effort (+3.5
[2.3, 4.8]): it passes, and its height comes from Cairns the player chooses to take. That is one way, by making it
need arranging. The other is to raise the starter's other attacks to their share of the damage. Which one is the
pool stage's call (A3), with this check reading the result.

## How the readings were chosen

Three probes each built one measure and read it on the same four cases: the second game as you played it, the
second game now, the first game, and planted cards. Judged on those cases, not by taste:

| Measure | Your Drive Home | A centrepiece | The first game | Two seed pools | Before your first play | Kept? |
|---|---|---|---|---|---|---|
| Share of all the work over whole runs (probe "share") | fails, 42 points | passes | passes | holds | no: needs a recorder in the engine's core and a player that wins whole runs, which no game has at T5 (the second game's search player lost 20 runs of 20) | its idea, read on the starter alone and from the engine's own log: the starter's work |
| Worth against a plain card built from the pool (probe "lift") | fails, 2.5 times the next | passes | passes | holds in the starter | yes | its idea, with the game's own dead card for the plain card: the slot |
| What the card asks of the player (probe "choice") | fails | passes | fails three accepted cards (The Long Con, Bad Temper, Airtight Case) | no: Drive Home moved from 8.8 to 3.1 | yes | no |

- The plain card the lift probe built for a module's card (the second game's course) is that module's own code, so it
  could not read any game with no code of its own. The game's own junk card in the slot is every game's.
- A thinner deck as the stand-in, which I tried first, draws the strongest card more often whenever another card is
  out, so every card's reading carries part of the strongest card's (the median card read -2.4 health a fight on your
  build). It is not used.
- Random drafts are read and printed beside the verdict and decide nothing: which drafts are drawn moves them, and a
  fight entered at full health does not see what a card costs a run. Both delve builds read Raise the Fold 2.6 times
  the next there, where whole runs that took it won less (the lift probe: 47% against 64.5%).
- With the search six times as wide, your Drive Home fails the slot too (1.92 times Drystone Wall) and its work reads
  70% of the damage for 30% of the effort. The check uses the lab's own player, which is the cheaper and the one the
  lines were set on.

## `bold.one-route`, beside it

It reads which route the strongest player's winning decks ride, and says "undecided" when that player took no card:
every deck it read is the starter. That is exactly a starter that carries the game, as yours did (the strongest
player won none of 200 runs and took no card). The rule is right for its own question, which needs decks that differ, so it stays;
the starter is now read directly by this check, which fails Drive Home whether or not a card is ever taken.

## Not built, and open

- Relics are not read (the first game has 56). A relic has no slot to compare in; it needs its own comparison.
- Two equally broken reward cards hide each other in the slot (it compares the strongest with the next). The starter's
  work still finds either one the starter deals.
- The starter's work credits damage only. A starter card that carries the starter by what it blocks or draws is the
  slot's to find, and a case won by placing symbols credits no card.
- A fight is entered at full health and read alone: what a card costs over a run (health carried, ore) is not seen.

## What was built, where

| Part | Files |
|---|---|
| The measure and its pure judgement | `yard/packages/discover/src/strength.ts`, `strength-report.ts`, `bin/strength.ts` (`pnpm discover:strength`, in `yard/package.json`) |
| The check, its result reader, the gate's maker | `yard/harness/checks/bold/far-stronger.check.ts`, `strength-result.ts`, `strength-make.ts` |
| Its plants | `yard/harness/plants/bold/far-stronger-card.plant.ts`, `far-stronger-starter.plant.ts`, `strength-base.ts` |
| The lines | `yard/harness/targets.ts`: target `strength.far-stronger` (band, controls); LIMITS `strength.times` 1.6, `strength.bound` 1.2, `strength.share` 5%, `strength.group` 1, `strength.work` 18 points (proposed), `strength.unnamed` 10%, `strength.shape` |
| The ledger | `yard/harness/ledger/rows.json`: LN70 bound to `bold.far-stronger` (it waited on `content.one-ability-far-stronger-census`) |
| The stages | `yard/harness/jobs/T5.job.ts` (the measure beside the forks); `stages/T5.md`, `stages/A3.revise.md` (one line each where a seat acts on a fault); the brief prints the check's `needs` |
| Every stop page | `yard/harness/stop/read.ts`: proposed limits a registered check decides by are listed among the proposed numbers |
| The design | `docs/yard/harness/DESIGN.md` 5.5, "One card far stronger", and a row in the bold table |
| Tests | `yard/packages/discover/test/strength.test.ts` (the judgement), `strength.soak.test.ts` (the plants by play, `pnpm game:soak --lab`), `fixtures/strength.ts`; `yard/harness/test/bold-far-stronger.test.ts`; `yard/harness/stop/test/strength-numbers.test.ts` |

## Verification

At the merged head (the trunk merged in last at 28e5cf211):

| What | Result |
|---|---|
| `pnpm typecheck` | clean but `games/delve/client` and its test: 8 errors, its T7 table naming Drive Home's old operation `follow`; the same errors stand in a copy of the trunk taken before this unit (delve's own lane) |
| `vitest --config harness/test/vitest.config.ts` | 49 files, 387 tests passed |
| `--config harness/brief/test/vitest.config.ts` | 7 files, 84 passed |
| `--config harness/checks/story/test/vitest.config.ts` | 2 files, 50 passed, 1 skipped |
| `--config harness/test/dryrun/vitest.config.ts` | 3 files, 33 passed |
| `--config harness/intake/test/vitest.config.ts` (the stop page's tests) | 17 files, 119 passed |
| The measure's own tests | `strength.test.ts` 7 passed; the soak 3 passed on each seed pool |
| `pnpm yard ledger check` | ok |
| The first game's text digest (`--sample --against`) | the same text |
| The trace gate (`trace.ts --workers 2 --game four-dollars`) | 101 items, 0 differ, identical (662 s on 2 workers) |
| `pnpm game` for the first game and the stub, 2 workers | ok, 325 s and 276 s at load 40 to 150 |
| The check end to end on scratch copies | the second game as played and now: fail, `bold.does-the-work` on Drive Home; the first game: pass, 108 cards examined |

## Decided in my seat

| Choice | The other way | Why | To overrule |
|---|---|---|---|
| Two readings, either fails | One reading | Each catches a case the other misses (above) | Drop one from `far-stronger.check.ts` |
| The lab's own player (the search at its default width) | A search six times as wide | The lines were set on it; it costs about a third as much; the wider search fails Drive Home on both readings | `--beam 60` on the measure, and set the lines again |
| The verdict reads the starter as dealt; drafts are printed | Judge the drafts too | They move with the draw and flag Raise the Fold, which loses runs | Judge `drafts` in `judgeStrength` |
| One card at a time | Two together | At two, a plain pool failed its two guards | `strength.group` 2 |
| Relics left out | Judge them among relics | A relic has no slot; its comparison is another measure | |

## Commands

| What | Command |
|---|---|
| The measure | `pnpm discover:strength --game <id>` (`--seed 2` for the confirm pool; `--drafts 0` skips the printed drafts) |
| The check | `pnpm yard check --check bold.far-stronger --game <id>` |
