# T4 r4 p0 unit-13-forks: T5's measuring job

The lane is `yard-trunk-lanes/only-skating/gameplay` at `16dda6b27` plus the round's uncommitted work. Paths below are
from `yard/games/only-skating/`. Nothing is committed.

## What I built

| Path | What it is |
|---|---|
| `players/forks.ts` | The chunk command `bible/forks.json` names: `--fork --arm --pool --from --to --workers --out [--lift]`. It applies the arm's `sets`, builds the fork's population, plays it under the worker lock on `--workers` threads, and writes `{ fork, arm, seeds, n, population, players, drafter, measures, seconds }`. The players are the ladder's: the reference (its search rung, `rungsOf`) and the lookahead (its measuring player, `measuringRung`), both drafting by the census's lift table where one is found. Three wrappers: `PlanBot` (a deck plan picks which offered card is taken), `NoCardBot` (the census takes no card, at a reward or the shop), `StallBot` (rides while a Bailiff stands and no landing lets a debt go). A thread's work is `forkThread` (LN557). |
| `players/record.ts` | Records on the new rules. A turn: its end (land, ride, stay, skate), the bar, what the Land button said it deals, its 720 and signature, Ultimates, debts let go, the god trick the Ride on button named, the closing-in hit, Dead Hang's held hit, Grip, wipe-outs, decay, health lost, and the neutral read (LN352). A fight: blessings held and working, 720s, Ultimates by kind, debts let go and seen, most health cut, Bailiffs and their hits, Velvet, the Receiver, the skate. A run: offers as the screen listed them, each debt with how it ended, blessings, the deck's symbols and lead kind, parts, most health, free and clear. A wait (LN644): health lost, the hit held and whether a landing would end the fight, turn by turn. |
| `players/measures.ts` | Pure. LN315's five readings and T5's rows on every arm: wins by lead kind and without a 720 (LN641), refusals and blessings by act (LN642), each blessing (LN573), each god's debts (Q2), a feat's landing against the strongest other (LN647), turn ends and god-trick covers (LN350, LN655), fights by length (LN655), the secret ending (LN643), the starter-alone level (LN640). Each fork's measure: `bargain` (the six questions), `god-tricks` (plans, waiters, lengths), `signature` (splash less strict and less mix, paired by seed), `spin-on` (the 540 census). |
| `players/decks.ts` | The nine deck plans (strict and splash of each kind, the mix), kits at each act's size with parts and blessings, the two waiters, the 540 census decks. Cards are read from the game played (`cardLineOf`), so an arm that sets a card by path is read as it plays. |
| `players/census.ts` | The dud census's routes on the new pool: one a kind, the long ride, Block, the gods, the joins. Every reader is in a route that feeds its count. |
| `bible/forks.json` (`job` only) | `chunkThreadSeconds` 960 (measured), the interval by part, `timed`, and three `lacks` the job refuses by name. |
| `test/forks.test.ts` | 31 tests: the file as T5 reads it, the job's parse, the arms' sets, each population, the plans on made-up cards, threads, the lift table, a step's log, the neutral foe, and seven on the pack (kits, a placed fight, a wait, a census run, a forced blessing, the two-spin 540, a strict plan's run, offers read from the listing). |
| `test/measures.test.ts` | 19 tests: every reading, row and measure on made-up records. |
| `test/probes-t5*.test.ts` | Carried and dropped by class (below). 25 tests. |

## The populations (200 dev seeds a chunk)

Every arm: the arm's whole runs on every seed (the neutral read on the first 16), and the starter-alone level on the
first 100 (LN640).

- **bargain**: the offer `always` and `never` on every seed; the power with no debt (each blessing woken and its debt
  dropped as taken) on every seed; the staller on 200; the lookahead on 100; each of the arm's 12 blessings forced from
  the start, offers refused after, on 40; each plan's kit free and clear at each act's boss and the Last Park on 10.
- **god-tricks**: each plan's runs on 100; the grind and Hands waiters in each act's plain fights on 100, riding eight
  turns.
- **signature**: each plan's runs on 100.
- **spin-on**: the starter, one 540, the 540 at two spins, a dead card, two 540s, and in the codex arm Long Rail, each
  taking no card, on 200.

## Timing, and the job

Every chunk on dev 0 to 200 at 4 workers, bench 1.16 times slow: bargain session 613 s wall, codex 409 s, god-tricks
lead 174 s, spin-on tricks 171 s. A run costs about 1 s, a placed fight at the Last Park about 9 s (up to 30). The job is
about 9,600 thread-seconds, some 40 minutes on 4 workers. `chunkThreadSeconds` is the mean, 960.

What the first full chunks read, for T5 (not mine to act on): the session arm's level is too soft to tell arms apart.
The arm's runs win 199 of 200, the lone 540 197 of 200, the starter alone 3 of 100 dying early in 25 (LN640, LN646).
Taking every blessing wins none; the weighing refuses 98% of Act 1's offers and the lookahead 93%. No placed kit skates.
In the codex arm every offer arm wins all 200, since its Bailiff line and toll are not built. The waiters pay: the
middle fight loses 12 (grind) and 14.5 (Hands) health a waited turn at `wait.turns` (LN644).

## Defects found and mended in my paths

- `DraftSpec none` stopped only reward picks, so the census bought cards at the shop. `NoCardBot` mends it. The census
  test fails without it.
- The run's own offer record (`DebtRun.offers`) stays empty for an offer left by moving on, so refusals by act read as
  no offers. The recorder now reads the screen's listing. Test: "records each offer the run met as the screen listed it".
- The Last Park's case is act 3 (core has no fourth act), so placed kits at the park and at Act 3's boss shared a key.
  They are keyed by case now.

## Contract and sibling changes needed (the integrator's)

1. `mechanics/debt/hub.ts` writes `DebtRun.offers` only through Walk on. An offer left by moving on, or taken in full,
   never reaches it, so LN322's refusals are not in the run's state. The forks read the listing instead.

## The T5 probe tests

| File | Carried (class still holds) | Dropped (rule gone) |
|---|---|---|
| `probes-t5.test.ts` | 2 seams between acts; 7 the carry goes right (promise 5, on the pack's cold open); 9 no boss or elite idles | 5 fork letoff-when; 6 a gift's Hold; 8 Hook Bearings; 10 a gift's Bailiff and Winded; 11 held-through; 12 Hold against the bail; 15 the stash's gift screen (promise 33 now); 17 half turns |
| `probes-t5-r2.test.ts` | S3 Walk on's words once one is taken; S6 a carried landing told foe by foe; S8, S9 the seams' words; S11 a stop dealt on entry; rules 4, 9, 10; first-timer 3 | rules 2 Wind Ups; S4 the gift's Bailiff in its price; first-timer 4 a gift's let-off; S2, S1 the bail and Hold; S12, first-timer 6, 8 Ridden, Hold, Rattled; rules 5 each hard foe's growing hit (the closing-in hit grows every fight, promise 7) |
| `probes-t5-r3.test.ts` | rules 4 the strength credit; rules 2 a symbol fix beats Brace's; the 540 beats the starter; rules 6 a Bailiff's hits read as his; S2, rules 9 no idle move; first-timer 4 intents not read over an unchosen landing | S1, rules 5, first-timer 1 (promise 42 now); S4, first-timer 3 the bail's price; rules 2's third, rules 3, S3 Ask Them and Borrowed Air; first-timer 5, 2, S7 half turns and Wind Up |
| `probes-t5-r4.test.ts` | the wagon's call never adds health; every reader in a route that feeds it; the line's wages check; the soft-lock reading on three seeds | that two of those seeds are won from their second turn (that build's foes) |

Kickflip's fix is now a draw, worth what Brace's is, so rules 2 reads fixes that add a symbol. Fifty-Fifty's fix (a
second grind) scores below Brace's draw in the run policy: data for A3.

## Checks run

- `npx tsc -p games/only-skating`: my files clean.
- My six test files: 75 pass in 3.5 s.
- `pnpm yard check --stage T4 --game only-skating` in the lane: all ten pass (verdicts written outside the lane, in the
  game's scratch).
- The chunk command end to end on four arms at 200 seeds and on all five shapes at 3 seeds.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| No plan drafts a plain card; splash takes its kind and up to three tricks of others; the mix takes a kind it holds least of | plans with plain cards, or a splash by share | the plans then differ only in kind; LN510 "splash a bit" | `planTakes`, `SPLASH` in `players/decks.ts` |
| A plan drafter takes a card where its player would, the plan picking which | take a plan card at every reward | the forks' players draft selectively; bloat would read as the plan's fault | `PlanBot` in `players/forks.ts` |
| The power with no debt is played by dropping each debt as it is taken | a tuning switch in the debt | no switch exists; a measure-side change touches no rule | `RunPlan.unbound` in `players/record.ts` |
| A blessing forced alone is planted at the run's start, offers refused after, against `never` | take it at its first offer | it is not always shown | `forcedStart`, bargain's population |
| Placed kits are free and clear, two blessings an act, own god's first | kits that owe | LN626: "as though it played greedily and successfully" | `kitBlessings`, `freeAndClear` |
| The players are the ladder's search rung and measuring player | plain `t2` and `p4` as round 1 had | the gate's measures play the ladder's players | `playerFlags` |
| Waiters ride eight turns, judged at `wait.turns` | judge at turn eight | LN644's table read eight; `fights.safe-wait` reads `wait.turns` | `WAIT_TURNS`, `MeasureCtx.waitAt` |
| Seeds per part (`SEEDS_OF`) | every part on every seed | a run costs 1 s, a park fight 9 s | `SEEDS_OF` in `players/forks.ts` |

## Done

- Rebuilt `players/{forks,record,measures,decks,census}.ts` on the new rules, the job's timing and lacks, and the tests.
- Timed four arms at 200 seeds and ran every fork's chunk end to end.
- Carried each T5 probe class that still holds; dropped and listed the rest.

## Open, worst first

1. `DebtRun.offers` is not written for an offer left by moving on (debt-hub's path; the integrator's). The forks work
   around it.
2. The codex arm reads without its Bailiff line, toll and Rest service (asks `T3-judge-line`, `T3-rest-service`,
   `T3-reward-first`; listed in the job's `lacks`).
3. No player plans the 8x4 over turns, so the secret ending is unread (LN643; a lack).
4. Act 4 is not dealt by the map (ask `T2-fourth-act`); the kits are placed at the Last Park instead.

## Not done

- `god-tricks` oneshot and off, the three `signature` arms and `spin-on` all were not run at 200 seeds; their cost is
  read from their siblings'.
- `pnpm game --game only-skating` was not run; it is the integrator's.

## Late notes

`run/late-notes.md` held 230 rows at my last read, LN257 to LN658. 51 are taken here; the result lists every row.

| Row | How |
|---|---|
| LN262 | readings.power and bargain's q3 and q4: runs that take a blessing, what they win, and the power with and without its debt |
| LN263 | readings.letGo and bargain's q2: debts let go by a feat, by act and by god |
| LN266 | my files carry no name, figure or text of the setting; keys and plans only |
| LN268 | nothing I wrote carries a copyright notice |
| LN270 | nothing I wrote names the setting's collector |
| LN274 | no name of the setting in my files; parties are read by the content's keys |
| LN315 | players/measures.ts readings: the five readings on every arm's runs, the same seeds |
| LN317 | each offer records how many were taken (OfferRecord.taken), and bargain plays the offer `always` |
| LN319 | the forks report, for the weighing and the lookahead, the share of offers refused by act, which a judge reads against this row |
| LN320 | bargain's offer arms (weighed, always, never, lookahead) are played on the same seeds |
| LN321 | refusals by act for both players show whether a strong player sometimes refuses |
| LN322 | rows.offers.refusedByAct, read from the screen's listing (the run's own record stays empty for an offer left by moving on) |
| LN323 | both players' refusals by act and the `always` arm are reported, so a player that takes everything shows |
| LN326 | the measure shows the weighing refuses 98% of Act 1's offers and the lookahead 93% |
| LN324 | bargain q4: weighed, always and never paired by seed (always loses all 200 in the session arm) |
| LN345 | bargain plays the lookahead's rollouts beside the weighing and reports both players' refusals by act |
| LN347 | rows.byLead and rows.no720: wins by the deck's lead kind and of runs that land no 720 |
| LN348 | bargain q4: wins under taking everything against refusing everything, paired by seed |
| LN350 | rows.turns.ends: the share of turn ends that ride (the bail is gone) |
| LN351 | rows.byBlessing: each blessing taken |
| LN352 | readings.parties: each party's turns read against the matched neutral foe on the first 16 seeds |
| LN510 | signature's measure: one kind and a splash less a strict deck and less an even mix, paired by seed |
| LN511 | the same: the deck plans are measured in whole runs |
| LN512 | spin-on's census: the starter and one 540 taking no card, how far it gets |
| LN557 | players/forks.ts names a thread's work `forkThread`; a test holds the file free of the title |
| LN559 | bargain measures both attempts side by side on the same seeds, one arm each |
| LN560 | bargain q3: the power with no debt against with it, each against never |
| LN561 | bargain q1: Bailiffs and their hits outside a boss, a run |
| LN562 | bargain q1: the staller's runs against the reference's, paired by seed |
| LN563 | the same staller reading |
| LN565 | each blessing forced alone against never (bargain q4) |
| LN567 | bargain q4: the offer's arms and the eight-blessing road |
| LN568 | rows.byLead and the deck plans by kind |
| LN571 | the forks play the ladder's careful players, never a greedy one |
| LN572 | rows.no720 and byLead: runs without a 720 and by lead kind |
| LN573 | each blessing forced alone and each blessing taken |
| LN575 | deck plans and placed kits read the decks a person builds beside the drafter's runs |
| LN576 | the deck plans of every kind in whole runs |
| LN625 | bargain q4: the eight-blessing road and free and clear |
| LN626 | the placed player: each plan's kit free and clear at each act's boss and the Last Park |
| LN635 | every arm plays whole runs on the current maps, Acts 2 and 3 included |
| LN636 | bargain's two arms on the same seeds, measured before any blend |
| LN640 | the starter-alone level on every arm (measures.level: acts ended in, died early) |
| LN641 | rows.byLead, no720 and no720ByLead on every arm |
| LN642 | the lookahead in the weighing's place, refusals by act, each blessing forced alone, kits placed at each act's boss |
| LN643 | kits placed at the Last Park, skates counted; the planner is named in the job's lacks |
| LN644 | god-tricks's grind and Hands waiters: health lost, held hit and fights a landing would end, by waited turn |
| LN645 | fork signature's plans and paired differences |
| LN646 | the census with the 540 at two spins, two 540s, a dead card, and Long Rail in the codex arm |
| LN647 | rows.featDamage: by act, feat landings against the strongest landing that is no feat |
| LN648 | in part: the parties on the decided rules (neutral read), the seen rule's count (FightRecord.seen), Lean On It in a census route; a fix against a new card and the Lantern Men are not measured |
