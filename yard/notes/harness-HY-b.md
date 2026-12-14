# Harness unit HY, builder B: what the measures read, and the asks to rules, content and measures (2026-12-14)

You want to one-shot these games (BRIEF 5.27). This builder made the measures read what a player meets: a card meant
for a route is read in that route's deck, a player that never drafts or takes every offer is named, a module's own
damage is credited to the cards that made it, and a check makes no measure inside `advance`. It answers 17 asks for
every game; 22 of the 39 rows the plan gave it wait.

Branch `yard-hy-b`, cut from the trunk at `ab4cdf0ea`; builder A's `54154e8c1` is cherry-picked as `b1babd5bf` (the
no-inline flag B's readers read). The log, each theory before its run: `harness-HY-b.notes.md`. The asks it closes:
`harness-HY-b.commands.sh` (run twice on scratch copies of the four games' run folders: every line closed its ask, and
the second run changed no file).

## Built, item by item

| Item | Built | Commit | Test (red before, green after where it was a defect) |
|---|---|---|---|
| Gap 4, the census's reading | The census reads every card a route holds in the route's deck: routes the game states (`censusRoutes` in `games/<id>/players/census.ts`) and those the routes measure found; one arm a route's deck, one a card against a dead card there. A card is a dud only where it fails in the bare starter and in its route's deck. A module-stated scaler that no route deck holds reads `unread`: the fault `content.census-route-unread` asks the game to state its routes. `lift.json` gains a context a route, and the selective drafter reads a route once its run holds one of its cards. | `05cc719fc` | `packages/discover/test/census-routes.test.ts`: a pair of cards that pay only together; red 3 of 3 on the old reader. The tool itself on the fixture: its page names the route, its `lift.json` holds the route's context. `packages/sim/test/drafter.test.ts`. |
| Gap 4, the weigher | Not the harness's: `games/only-skating/mechanics/debt/weigh.ts` steps `p` at five half turns, and its fixer has already moved `p` to a chance a fight on its lane. Nothing the harness's players run reads half turns. | | |
| Gap 1b, a tool's timing | `<base>.timing.json` beside a lab result when the tool ends done having played a chunk whole: its chunks, the thread-seconds and quartiles of those played whole, its wall time, its workers and the machine (`YARD_MACHINE`). Discover's `lastTiming(lab, base)` reads it back without playing anything, or a done progress file's quartiles, said as such. The players' hash no longer reads `sim/src/progress.ts`. | `6f6b82ad8`, `05cc719fc` | `packages/discover/test/timing.test.ts` (4) |
| Gap 1a, B's readers | Inside `advance` (A's `YARD_NO_INLINE_MEASURE`), `readOrMake`, `readOrMakeTrust`, the strength and tier makers and the fight-ends maker make nothing and read `verdict.harness-unread`, which holds the stage with no round. | `ce1ea69d6` | `harness/test/hyb-no-inline.test.ts` (9 checks) |
| Gap 2, B's readers | A job's result and the routes measure are named in a verdict from the yard folder (`runs/<game>/...`, `recordShown`), never the machine's folder. | `e45e2d3cd` | `harness/test/hyb-record-paths.test.ts` |
| T5-cause-run-policy | Where the measuring player wins fewer than 5 runs, the same player taking the first card of every reward plays the same seeds: winning more beyond the noise names the run policy the cause; no arm winning reads `blind`, never `trusted`. | `e9af7d973` | `packages/sim/test/player-cause.test.ts` (13) |
| T5-strength-credit, HV-NH4 | Core `MechAbout.shares`: a module's event names the cards behind what it lands by share, and the strength measure credits the damage after it to them. | `c3e84fcf9` | `packages/discover/test/strength-shares.test.ts`, red 2 of 3 on the old crediting |
| LN323, LN324 | Sim `BotSpec.offers` (take every leavable offer, or leave every one); the census reads both arms where a module offers what may be left. `content.players-weigh-an-offer-census` (advisory) lists a judging player that plays as one of them as untrusted; `balance.taking-everything-loses` (band, target `offers.judged`) fails taking everything that beats judging. Plants and rows bound. | `f07517732` | `harness/test/hyb-offers.test.ts`, `packages/sim/test/offers.test.ts`, `packages/discover/test/census-offers.test.ts` |
| T5-fix-back | Core `StudyScreen.back`: at a stop of one thing or another, finishing the fix list before a card is fixed goes back to the stop's choices; `StudyView.back` tells the screen. | `c931be909` | `packages/core/test/run/study-back.test.ts`, red on the old core |
| A1-route-carry | Core `Mechanic.carry`: what a fight of a tier carries into the run, as health the act's last fight costs less; the route planner prices it as it prices walking past a stop, the other way. | `828a24299` | `packages/sim/test/route-carry.test.ts` |
| A3-relic-words | Core `RelicDef.mech`, `Mechanic.relicText`, `moduleRelicText`; `engine.text-from-data` fails written words that differ from the module's (`engine.relic-words-stale`) and lists words no module renders. | `78568091a` | `harness/test/hyb-relic-words.test.ts` |
| LN214, LN215, LN218, LN262, LN263 | `engine.promise-examples` reads the game's rows bound to it and fails a row no promise of the plan names (`engine.rule-unpromised`); the five rows bound. | `7d2c397fe` | `harness/test/hyb-rule-promised.test.ts` |
| T5-typed-whistle-name | The session logs and prints a typed payload that is none of the listed actions by the module's name for it. | `fdda9c0a7` | `packages/players/test/typed-payload-name.test.ts`, red on the old session |
| LN240 | Bound to `balance.pool-seen`. | `ad699789a` | the ledger check |
| Stage texts | T5: route decks, shares, the run policy as a cause, leavable offers; T4: an owner's rule kept by a promise naming its row; A3: a module's relic words from its data. Each under the page's 500 words. | `6899eed01` | `harness/brief/test/stage-texts.test.ts` |


## Each ask, in one sentence

- **T5-census-partners (last-train, only-skating), HY-4**: answered; the census reads a route card in the route's deck the game states, and the game's half is to state its routes in `players/census.ts`.
- **T5-cause-run-policy (last-train)**: answered; a drafting arm on the same seeds names the run policy, and no arm winning reads blind.
- **T5-strength-credit (only-skating)**: answered; `about.shares` credits a landing to its tricks, and the line module names them on its landed event (the game's half).
- **HV-NH4**: in part; the strength reading's hidden work was already a fault (`bold.strength-hidden`, HQ) and is now mendable for damage several cards made; no rule makes every check hold on a shape it cannot read.
- **LN323, LN324 (only-skating's holders)**: answered by the two new checks.
- **T5-fix-back (only-skating)**: answered in core; the shell's page draws the way back (builder C).
- **A1-route-carry (delve)**: answered; delve's course states `carry` from its `runWorth` (its next stage).
- **A3-relic-words (delve)**: answered; the screens word a relic by `moduleRelicText` (builder C's render.ts).
- **LN240 (delve)**: bound to `balance.pool-seen`; the pool's improvement is delve's A3 pool lane's.
- **LN214, LN215, LN218 (last-train), LN262, LN263 (only-skating)**: bound; each game's plan names the row in the promise that keeps it.
- **T5-typed-whistle-name (last-train)**: answered.
- **T7-pen-source (beast)**: core's half was already there (`EffectSource { src: "module" }`, `Mechanic.cause`, `e116d0262`); the narration's loss line is builder C's (protocol `narrate.ts` `lossLine`), so the ask stays open for C.

## For the checker: lines in other builders' files

- `harness/jobs/gate.ts` `GATE_MEASURES` (A's): `"content.players-weigh-an-offer-census": ["census"]` and
  `"balance.taking-everything-loses": ["census"]`. `harness/test/gate-measures-cover.test.ts` is red on this branch
  without them.
- `harness/jobs/away.ts` (A's): pass `YARD_MACHINE: m.name` in the env a tool starts with there, so its timing names it.
- `harness/stop/balance.ts` `walkStep` (A's): a `mech` event with `about.shares` credits the damage after it by share,
  as `packages/discover/src/strength.ts` `creditNamedLoss` now does.
- `packages/core/src/text/render.ts` (C's): word a relic by `moduleRelicText(game, relic)` where it is not null.
- The shell's study page (C's): draw `StudyView.back` (finishing goes back to the stop's choices).
- `packages/protocol/src/narrate.ts` `lossLine` (C's): name a `by: { src: "module", id }` loss by the module's `cause`.

## The first game

The first game is on no map, states no route, no offer it may leave and no module, so nothing it plays reaches the new
code: the study screen's `back` is set only at a stop of one thing or another, the drafter's route contexts only in a
table that has them, the offer rule only in a spec that names it, the drafting arm only in a cause reading. Its trace
and text digest: see "Suites" below.

## Census numbers of the live games

The bare starter's arms play as before, so no pay moves. What moves once each census is made again, measured by judging the trunk's own census results with the new
reading (read only; theory before: four of last-train's, none of the others'): last-train's Runaway Boiler, Spark
Shower, Firebox Blast, Ash Hopper and Steer Into It (module-stated scalers no route deck holds; I missed the fifth, whose
id is the scaler `ram`) read `unread` in place of `dud`, 14 duds to 9, until the game states its routes; only-skating's
3 duds and beast's 1 stay; delve's census reads every card of its routes measure's routes, not
only failing ones (7 arms on its trunk's routes against 48 for the bare starter's, about 15% more runs), with its verdicts the same; only-skating's census gains the two offer arms. Every game's
measures go stale once at the merge (the sim's and core's code changed) and its gate's job makes them again.

## Not built (the plan's rows that wait)

At 3: T1-train-growth-reading; LN136, LN137, LN223, LN224 and HX-NH4 (the cruise reading's later decisions);
A3-scaler-as-run-plays; LN138, LN139, LN146, LN147, LN295, LN297; A3-fit-partner; T5-census-smith; T3-refill-line;
T7-pen-source's narration (C). At 2: T2-trouble-mark, T2-party-mark, T4-follow-marks, T2-scene-stop, T2-tip,
T2-herd-count, T3-hub-at-stop, T4-pick-shown, T3-cans, T3-line-goal, LN140, LN141, LN237, LN238, LN298,
A3-run-keepsakes, A3-bench-keepsakes, T4-nan-order, HX-NH3 with HW-NH2, HV-NH5, HU-NH9c. At 1: A3-offer-lean,
T4-map-act-leads, HX-NH5, L26, B5.14-office.

## What each live game meets at its next stage

- **delve (A3)**: its gate holds instead of measuring in line, its keepsakes can be worded by its course from their data, and its course states `carry` so the measuring player stops skipping fights.
- **beast (T5 r7)**: its gate holds instead of measuring in line, and nothing it plays changes.
- **last-train (T5, then T7)**: its `players/census.ts` states its carriage decks, its player-cause reading names the run policy or reads blind, and its plan names LN214, LN215 and LN218 in the promises that keep them before A1's gate.
- **only-skating (T5, then T7)**: its `players/census.ts` states the seven-twenty and bargain decks, its line module names its tricks on its landed event (`about.shares`), its census reads the gods' offer taken and left whole, and its plan names LN262 and LN263.

## Suites

On the second machine at `9d431363f` (every code change of this builder; later commits are notes, one test and the
trunk's merge), two workers, the box shared with another program's suites (load 4 to 6 on its four cores):

- `pnpm typecheck`: 45 projects clean.
- `pnpm game --game four-dollars --workers 2`: 34 of 38 steps. Red: the art check and art tool tests and the stop
  page's composed screens (pictures as pointers there, no numpy or Python picture library), and three more:
  - fast tests, 6,425 of 6,427: `lock.test.ts` "a folder it cannot write" (the box's root writes any folder) and
    `runlog-read.test.ts`'s 60 s test, which took 103 s there and passes alone on the Mac in 35 s;
  - harness tests, 4 files: `gate-measures-cover.test.ts` (the two `GATE_MEASURES` lines above, A's file),
    `live-games.test.ts` (A's `away-runs.test.ts`, mended on `yard-hy-a` at `4b50999f3`, and my
    `hyb-rule-promised.test.ts`, which named two live games in code: mended at `3e2efec85`), `research.test.ts`
    (pictures and Python) and `runs.test.ts` (a hook timeout under load, as the HX check found);
  - intake: `bind.test.ts` (a hook timeout under load) and the stop page's `story.test.ts` (pictures).
- `pnpm game` for stub, stub-map and stub-frame: 32 of 37, 34 of 38 and 31 of 35 steps; every red step the same
  files as above, with more hook timeouts under load in stub's run (`briefs.test.ts`' hook, `owner-runs.test.ts`,
  `page-checks.test.ts`), each a timeout and none a failed assertion.
- `harness/test/dryrun`: 43 of 43.
- `pnpm yard ledger check`: ok, before and after the trunk's merge.
- The trace gate's test files timed out on the box (600 s and 2,400 s at two workers); the trace gate itself, run by its
  tool with no time limit at the merged head `a5d55559f`: 101 items, 0 differ, identical (3,315 s on two workers). The
  first game's trace did not move. Its text digest (`packages/sim/test/text-digest.test.ts`, a fast test) passed in
  every loop above. At `a5d55559f` again: the ledger check ok; `hyb-rule-promised.test.ts`, `hyb-census-route-unread.test.ts`
  and `runs.test.ts` green, and `live-games.test.ts` red for A's `away-runs.test.ts` alone.
- On the Mac, one file at a time with one worker: every test this builder added (listed in the table above).

Not run on the box: a test that reads a picture's pixels (the art checks, the art tool's finals, the stop page's
composed screens); this builder changed none of them.
