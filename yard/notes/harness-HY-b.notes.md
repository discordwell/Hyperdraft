# Harness HY-b notes

Builder B of unit HY. Owns packages/core (not core/src/text), sim, players, mechanics, discover;
checks content, balance, bold, fights, players, mechanic, engine, jobs; harness/targets.ts;
notes/pool-seen; stage texts T3.*, T4, T5, A1, A2, A3.*, A4, A6.

## Progress

- 2026-12-14 start. Branch yard-hy-b at ab4cdf0ea. Notes file made.

## For builder A: a tool's timing (HY-1b), the shape B builds (agreed through these notes, 2026-12-14)

A reads this; B builds it first. Say in harness-HY-a.notes.md if a field is wanted otherwise.

- **Where**: `<runs>/<game>/lab/<base>.timing.json`, beside the tool's result (`census.json` -> `census.timing.json`,
  the same base as its `.progress.json`). Not git-ignored: it is committed with the lab's results, so a new lane and
  the trunk read it. Written by sim's `ProgressFile.close()` (one place for every tool that keeps a progress file:
  census, pool-seen, growth, boss, strength, strength-tiers, `sim:cause`) only when the run ends `done` and played at
  least one chunk whole; a run answered wholly from its cache, a failed or stopped run leaves the last one in place.
  It comes back from the second machine with the result (away.ts copies every file the run wrote at the tool's exit).
- **Shape** (version 1):
  `{ version: 1, tool: "discover:census", game, at: <ISO of the end>, machine: "here" | <machines-file name>,
     workers: <the pool's worker count>, wallSeconds, chunks: { total, played, partial, cached },
     threadSeconds: <sum of the seconds of chunks played whole>, perChunk: { mean, q1, median, q3, max } }`
  `machine` is the tool's env `YARD_MACHINE` (absent or empty: "here"). **A's part**: away.ts passes
  `YARD_MACHINE: m.name` in the env it starts the tool with (beside YARD_JOB_CHUNK), so a timing made there says so.
- **Reader** (`@yard/discover`, `packages/discover/src/timing.ts`): `lastTiming(runs, game, measure)` with `measure`
  the gate's MeasureId (`census`, `pool-seen`, `growth`, `boss`, `strength`, `strength-tiers`, `player-cause`) ->
  `{ timing, source } | null`. Reads the timing file; with none, a progress file whose state is `done` (local, as the
  live games' lanes have today), its per-chunk time the midhinge (q1+q3)/2 of its fence, said `approx`. `source` is one
  line: "the census of 2026-12-14 here, 3 workers: 2,040 chunks, 300 played, 7.1 s a chunk (mean)". Plays nothing.
  Also `timingLine(t)`. The estimate, the wall budget and the machine's speed are A's (`estimateOf` in harness/jobs).
- fight-ends (`harness/jobs/ends-chunk.ts`) keeps no progress file today, so it has no timing (HX-NH3, B's row, later).
- Timing built (commit after the notes' shape): `ProgressFile.close()` writes `<base>.timing.json`; discover's
  `lastTiming(lab, base)`, `timingLine`, `parseTiming`, `timingFromProgress`; `timing.test.ts` 3 of 3 on the Mac.
- 05cc719fc HY-4 (gap 4): theory before reading: the census reads a route card in the bare starter only, because
  the route arms exist only when a routes measure of this content stands beside it, and no T5 makes one; so a pair
  card reads as nothing. Read: right (census-read.ts `meant` only from routes.json, which only-skating and last-train
  lack). Built: route decks from the game's `censusRoutes` (players/census.ts) and the routes measure; every route card
  read in its route's deck (one `with` arm a route); a module-stated scaler no route deck holds reads `unread` (fault
  `content.census-route-unread`, "state the route decks"), not dud; lift.json gains a context a route; the selective
  drafter reads a route it has started. Fixture pair (Tinder, Pyre): red 3 of 3 on the old reader, green after.
  The tool on the fixture with its stated route: the page names the route, lift.json has the `fire` context.
  playerHash leaves out sim/src/progress.ts (no play reads it).
- Weigher (gap 4 b): the game's own module (games/only-skating/mechanics/debt/weigh.ts `p`, `pBlind`); its fixer
  already moved `p` to `perFight` 0.14 on its lane. Nothing of the harness's reads half turns.
- ce1ea69d6 HY-1a B part: notMadeInLine in readOrMake, readOrMakeTrust (Trust.notMade, trustFaults), far-stronger,
  every-fight-ends; hyb-no-inline.test.ts 9 of 9 (Mac, one worker). A's 54154e8c1 cherry-picked (b1babd5bf) for
  inlineMeasureBarred.
- e9af7d973 T5-cause-run-policy: where the player wins < 5 runs, a drafting arm (draft first) on the same seeds; it
  winning beyond noise names the run policy the cause; no arm winning reads blind. player-cause.test.ts 13 of 13.
- c3e84fcf9 T5-strength-credit: core MechAbout.shares; strength.ts creditNamedLoss credits by share.
  strength-shares.test.ts red 2 of 3 on the old crediting, green after. HV-NH4: far-stronger already faults
  bold.strength-hidden (since HQ); the shares make it mendable for a landing.
- LN323/LN324: sim BotSpec.offers (OfferRuleBot), census offers:take/offers:leave arms where a module has hub.leave,
  checks content.players-weigh-an-offer-census, balance.taking-everything-loses, target offers.judged, plants, rows bound.

## For builder A (or the checker): lines B needs in A's files

- harness/jobs/gate.ts GATE_MEASURES: `"content.players-weigh-an-offer-census": ["census"]` and
  `"balance.taking-everything-loses": ["census"]` (gate-measures-cover.test.ts is red on yard-hy-b without them).
- harness/stop/balance.ts walkStep: a `mech` event with `about.shares` (core MechAbout.shares) credits the damage
  after it in its step to those cards by share, as discover strength.ts creditNamedLoss now does.
- c931be909 T5-fix-back (core StudyScreen.back), 828a24299 A1-route-carry (Mechanic.carry, route planner),
  78568091a A3-relic-words (RelicDef.mech, Mechanic.relicText, moduleRelicText, engine.relic-words-stale),
  7d2c397fe owner rules bound to engine.promise-examples (LN214/215/218/262/263, engine.rule-unpromised),
  fdda9c0a7 T5-typed-whistle-name, 6899eed01 stage texts T5/T4/A3, e45e2d3cd HY-2 B part (recordShown).
- For builder C: core/src/text/render.ts words a relic by `moduleRelicText(game, relic)` where it is not null (before
  `says` and the passives); the shell's study page draws `StudyView.back` (finishing goes back to the stop's choices);
  protocol narrate.ts lossLine names a `by: { src: "module" }` loss by the module's `Mechanic.cause` (T7-pen-source).
- Census verdicts on the trunk's own results, judged read only with the scaler reading (theory: 4 of last-train's move,
  none elsewhere): last-train 14 duds to 9 (Runaway Boiler, Firebox Blast, Ash Hopper, Steer Into It, Spark Shower to
  unread; I missed Steer Into It, the scaler `ram`); only-skating 3 and beast 1 unchanged. Delve has no census result.
- Box at 9d431363f: typecheck 45 clean; fast tests of my packages 1449 of 1451 (no-ids: "runner" in timing.ts, mended;
  runlog-read: a 60 s timeout under load, run alone in the final run).
- Final, on the box: typecheck clean; four loops (four-dollars 34/38, stub 32/37, stub-map 34/38, stub-frame 31/35),
  every red step the box's (pictures, numpy, root, load timeouts) or A's lines (GATE_MEASURES, away-runs); dryrun 43/43;
  trace gate by its tool at the merged head a5d55559f: 101 items, 0 differ. Trunk merged (8 commits, no conflict).
