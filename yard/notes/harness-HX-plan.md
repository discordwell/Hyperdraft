# Harness unit HX: the plan (2026-12-14)

The owner wants to one-shot these games (BRIEF 5.27) and does not playtest for defects (5.9), so what a check passes
must be right, and a stage stopped by the harness is unblocked in the harness, never by doing the stage by hand (5.18,
5.20). Since HW merged, the session did eight things by hand that the harness should have done; they are the gaps HX-1
to HX-8 below. This plan sorts those gaps, every open ask to the harness of the four live games and every ledger row
pending on the harness into the three builders' files. It builds nothing.

## What was read

- Every open ask to the harness, listed with `pnpm yard ask --game <g> --list --runs <the trunk's yard/runs>` and read
  whole from `runs/<g>/asks.jsonl` at the trunk's `74f00932b`: **110** (delve 38, beast 28, last-train 20, only-skating
  24). They are HW's 81 not answered, the 9 HW set aside that stay open, and 20 filed since: delve's LN332 to LN335,
  LN340, A3-pool-seen-census and HX-registry-afterall-hides-timeout; beast's T5-fence-from-cache, T5-run-blind,
  T5-boss-map-pay, T5-used-up-pile, T5-shop-remove-ends and T5-wait-boss-tier; only-skating's T3-cans,
  T3-worker-crash-is-machine, T3-jobs-starve-a-stage-end, T4-pick-shown, T4-counts-payers, T4-follow-marks and
  T4-forks-lift. Four asks go to a game's words lane: one of them, T4-wiki-rules-at, changes a file this unit holds
  (`packages/wiki`), so it has a row; the other three are the games' own (below).
- The 47 ledger rows pending on the harness (`pnpm yard ledger check`: "pending: 109 (harness 47, ...)"). 44 are the
  same fault as an ask `LN<n>-holder` and share its row; L26, B5.14-office and B5.17-hook-swept have no ask.
- The four games' `STATUS.md`; only-skating's journal from 2026-12-13T22:00 to 2026-12-14T03:15; HW's plan, report and
  check ("Not held"), and what HW-a, HW-b and HW-c did not build; BRIEF 5.40, 5.42 and 5.43 and rows LN332 to LN335 and
  LN340; `notes/pool-seen/` (status.md, ours.md, sts.md, seen.ts.txt); the stage contract the session sent the other
  model (its sections 1 and 2 and "Asks from Codex"); `notes/combo.md` ("Open").
- Checked at this head, by reading the code: core has `Mechanic.fellToWin` and `hooks.afterDraw` (last-train's T4) and
  no `cardDrawn`; the sim's run policy still takes the first offer between fights (`HUB_FIRST`); core has no `rulesOf`
  (only-skating's T4 lane has it, not merged) and no `FenceView.kept` (beast's T5 lane has it); `Content.intro` exists
  and neither text game prints it; the pile line says a fixed "Exhausted"; the new-run page takes no seed;
  `registry.test.ts` ends with `afterAll(() => t.remove())`; `progress.ts fromCache` feeds the fence the time a cache
  recorded; the gameplay lane declares `packages/discover/**` (`run/lanes.ts`). No open ask is already mended on the
  trunk.

## Where the live games stand

- **delve** runs A3 (round 1, 11 hours, its gate measuring). The owner's Temper (LN295 to LN298) and pool (LN332 to
  LN335) rows bear on this stage.
- **beast** is gating T5 round 7; its gate's measures run as a job, and the session waits on that job by hand (HX-3).
- **last-train** runs T5 (round 1, its job). Its slice, T7, comes next, then stop 1.
- **only-skating** is offered T4 round 2, a fix round opened when every check passed and `run.stage-end` ran past its
  budget (HX-1). T5, then its slice, T7.
- The first game's trace (101 items, 0 differ) and text digest must not move; mothlight is outside the stages.

## How a row is read

- **Bad**: 4 stops a stage or blanks a page; 3 a player is misled; 2 a defect a player meets; 1 polish. As in HV and
  HW, a check that passes what is wrong or fails what is right is 3, and a check not yet written is scored by the worst
  fault it lets through. The session's gaps are 4. A band that fails a true claim is 4: since HW-1 the stage holds on
  the ask until the harness mends it.
- **Order**: worst first. Within one score, what the two games about to reach their slice will meet (last-train and
  only-skating: the screen, the offer between fights, the train's figure and stage, the wiki) comes first, then the
  nearest live stage that needs a row (**needed by**).
- **Other part** names the second builder's piece, for the checker. Folders no builder holds are named where a row
  needs one (`docs/yard/harness`, `harness/checks/story`); the builder named takes it.
- **Switch**: a chassis word or rule a game needs different is a field of the game's data, absent meaning what the
  first game does today. Every row in core, sim, players or protocol runs the first game's trace and text digest
  before it is done.
- **Binding**: a new check is bound to the ledger row it holds as HV and HW bound theirs (`holder: { kind: "check", id
  }`, `gameRows: true` where a game's own row binds to it); no other row is touched.
- **The machine**: on the Mac, one test file at a time, one worker, under the worker lock. Every suite, measure and
  loop runs on the second machine through the helper in the scratch folder beside the checkouts; a test that reads a
  picture's pixels cannot run there, and its builder says so.
- **Ids that are not asks**: `HX-<n>` (the session's gap n), `HW-NH<n>` (the HW check's "Not held" item n), `HV-NH<n>`
  and `HU-NH<n>` (older units' items still not held), `combo-*` (combo.md "Open" items that are the harness's), and
  the three pending rows with no ask.

## Builder A: the runner and the machines

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| HX-1, T3-jobs-starve-a-stage-end, T3-worker-crash-is-machine | every game (only-skating) | A stage's end is never failed, and never opens a round, by the machine: its test run gets the worker slots it asks for ahead of measuring jobs (rule under "Shapes"), its budget counts other games' harness jobs as it counts outside load, a step past its budget, a step whose only error is a worker killed by a signal, or a failing test file the round did not change (only-skating's fourth reading: the stuck-chunk test, read as the game's because the gameplay lane declares `packages/discover`) runs once more alone, and what still fails by the machine holds the stage with its reason and is read again by itself at the next `advance`, spending no round, with tests that plant a busy job of another game and a worker killed by a signal. | B: discover's and sim's pools take no new chunk while the lock says a stage end waits, if the lock's grant alone does not stop them | 4 | only-skating T4 (its round 2 is owed to the machine), every stage end |
| HX-2 | every game | A job's measures (every tool that plays chunks through discover's pool) run on a second machine named in a file outside the repository (none: everything runs here as today) and come back the same as if run here: the lane's head goes to the box, the tool runs under the box's rules, its cache and result files come back where the gate's checks read them, its progress file is fed while it runs, a lost connection continues from the cache, and sameness is proved first on one census chunk of a fixture game, byte for byte. | B: a number that differs between the two machines is a bug in the measure, mended in B's files before anything goes on | 4 | every gate's measures (the Mac stood at a load of 20 to 150 for a day; one gate took 9 hours, one census 3.5) |
| HX-4, HX-registry-afterall-hides-timeout | every game (the join ran beast, last-train and only-skating red on it) | `harness/test/machine/job.test.ts` passes alone again (it finds the progress file HW-2b writes among a job's chunk files), and the loop reads a file whose hook timed out as a timeout even when a later hook throws on what the timed-out one never made, so it runs that file again alone instead of exiting 1. | C: `harness/checks/screen/test/registry.test.ts`'s `afterAll` does nothing when its `beforeAll` made nothing | 4 | every `pnpm game` under load |
| T4-forks-lift (last-train), T4-forks-lift (only-skating) | every game | T5's job runs the census chunk that writes `lab/lift.json` before the game's fork chunks that draft by it (or a chunk waits on it), so no fork arm drafts by the reference player's run policy on the job's first start. | | 3 | last-train T5 (running), only-skating T5 |
| HX-intake2: LN212, LN268, LN272, LN321, LN325 | last-train, only-skating, every game | Rows filed before HW's intake rule reached the trunk (merged 2026-12-13T22:10Z), each of a kind the rule now binds as it is made, are bound by it as HW bound its 26: LN212 (an instruction: extra care in tuning) and LN272 (an instruction: the 1980s style drawn from the wider kind) to the seats of the stages that decide them, LN268 and LN325 (guidelines) the same, LN321 (a verdict) to each stop's questions. | B holds LN323 and LN324 with its offer reading (T3-hub-refuse) | 2 | only-skating T5, last-train T5 |
| HW-NH7 | every game | A stage job's plan (`results/<stage>/r<n>/p<k>.job.json`) is tracked with no absolute path, so the public repository holds no account's folder; with HX-2, no host or address either. | | 2 | every run's record |
| HW-NH3 | every game | A band held on asks to the harness is held only when its fixer's items name every fault of the band (today the hold trusts them), so a band fault no item names opens the band round at once. | | 2 | any band hold |
| HV-NH5 (HU-NH9b) | every game | A recorded run of another build is replayed on its own build (`run/on-build.ts`, as `yard runs` does in a scratch copy). | C: the protocol's replay takes a client's header as sim's `shellLog` does | 2 | any reading of recorded runs |
| combo-gfx-skin | four-dollars | `pnpm gfx` for Her Mark no longer schedules a "skin A" sample that draws skin B. | | 1 | Her Mark's graphics loop |

## Builder B: content, rules and measures

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| T4-counts-reading, T4-counts-payers | every game (last-train, only-skating) | `content.counts-explained` reads a count again with the cards that make or pay it (share.ts roles) whenever the plain runs show no card raising it or nothing it does, whatever the turn raised, reads a boss's own count in that boss's fight (or lists it apart), and says how it reads a count whose move shows only past the next turn's start, so the T5 band fails no true claim (last-train's free flatcars, models built and the hardest car's damage; only-skating's Hold and Held). | | 4 | last-train T5 (running), only-skating T5 |
| HX-3, T5-fence-from-cache | every game (beast) | The stuck fence and the stop bound are drawn only over chunks played in this process, never over chunks answered from the cache (beast's: Q3 0 s over 1,652 chunks, a healthy 1 s chunk named STUCK, `yard wait` exiting on it each time), with none until enough played chunks exist, and a test where a cache-warm measure's one cold chunk, a hundred times longer, is neither named stuck nor stopped. | A: none, `yard wait` reads the file | 4 | beast T5 (its session waits on the job by hand) |
| HX-8, T5-end-turn-full-hand | every game (beast) | The turn search never drops every line that plays a card below ending the turn (the HW check's seed 1000115 fight 6 turn 1; the ask's five seeds), so the measuring player's beaten turns fall under the line at some beam and the census, growth and boss readings are read, by a switch in the game's search data whose absence is today's search (the first game's trace at 0 differ). | | 4 | beast T5, every measure |
| HX-6, A3-no-cruise, LN296, LN136, LN137, LN223, LN224 | every game (delve, last-train) | A band reads from played runs whether one early pick leaves the rest of the run without a choice that matters (for each first choice and arranged route of the measuring player on Hard: when it comes online, a fight's health cost after against before, the share of later turns whose best play beats ending the turn with nothing, its wins against the others' and the band), failing with the route named where later fights cost a small share of earlier ones and it wins far over the band, untrusted with its reason where the player cannot reach the route, and reading LN136 (delve's Cairns), LN223 (last-train's self-playing train: rare, late and earned) and LN224 (a running engine still leaves a decision) as game rows with LN280's four numbers. | A: the gate's job list makes the reading (`harness/jobs`) | 4 | delve A3 (running), last-train T5 and A2 |
| HX-5, A3-pool-seen-census, LN332, LN333, LN334, LN335, LN340, LN233, LN234, LN235 | every game (delve) | The one-off tool (`notes/pool-seen/seen.ts.txt`) becomes a census every pool stage and tuning reads from played whole runs of the game's own offers on Hard (never a closed form alone), giving for each rarity of card and each kind of relic the pool, the offers a run sees by source, the different ones a run shows, the chance a given one is offered in a run and by the end of Act 1, how often a run is offered the same one twice, how alike two runs are, the named slots apart and the smallest pool that reaches the reference chance, each beside the reference game's numbers held as data with their source, advisory at T5 and F3 and a band at A3 and A6 ("Shapes" says why). | A: the gate's and T5's job lists make it | 4 | delve A3 (running), every A3 and A6 |
| T3-hub-refuse, LN323, LN324 | every game (only-skating) | The run policy, the lookahead and `mechanic.contract`'s probe weigh each offer between fights against leaving it (by the module's value, or a rollout that includes taking none), with a plant whose every offer loses the run and is left, an advisory reading that names a player taking every offer untrusted (LN323), and a band that reads taking everything as no better than judging (LN324). | | 3 | only-skating T5 (every run measure from T4 on reads the take-all arm) |
| T4-l62-probe-heat | every game (last-train) | `mechanic.contract`'s L62 probe plays at least one state where the defining module's own counts are raised (the pack's pool cards in the deck, or each declared count set above its start), so a risk module that writes the defining module's state only above its start is caught by the check that names L62. | | 3 | only-skating T4 (round 2), every T4 |
| T1-train-growth-reading | every game (last-train) | The bold checks say how they read an installed card that fires every turn (whether installing is a route, what counts as arranged for a carriage), with a fixture that installs. | | 3 | last-train T5 (running: `bold.far-stronger` gates T5), A2, A3 |
| T5-run-blind | every game (beast) | The run policy values a card and a relic by what its module operations do (a member that prices a face, or the census's pay table read as its worth), so the measuring player's draft, shop, rest and trophy choices see them, and `players.growth-use` reads untrusted, not pass, when it has no reading (the game's `relicWorth` for its trophies is its gameplay lane's). | | 3 | beast T5 |
| T5-wait-boss-tier | every game (beast) | `fights.safe-wait` reads the boss tier with a player that reaches and wins boss fights (the measuring player, or the boss fights alone from the act's start, as the lab reads elites). | | 3 | beast T5 |
| A3-scaler-as-run-plays | every game (delve) | Every reading of a scaler (routes, strength, census, far-stronger) plays it in decks grown as the measuring player grows them by each act's boss, a module's acts between fights included, and says which act's deck it read, with a fixture scaler that counts raises and reads dead today (HW made the routes reading at the run's tier; the census and far-stronger still add it to the starter as dealt). | | 3 | delve A3 (running) |
| LN138, LN139, LN146, LN147, LN295, LN297 | every game (delve's rows) | An advisory census prices a power-up or scaler by what holding it costs and what it counts: a large lift on what the deck starts with or would take anyway, keeping no place, is listed (Temper, LN138 and LN295, as delve's rows; its idea kept, LN146; priced against a Cairn with the Cairn's place counted, LN147). | rests on A3-scaler-as-run-plays | 3 | delve A3, A6 |
| A1-route-carry | every game (delve) | The run policy's worth of a fight stop counts what the fight carries into the run (the defining module's value at `runWorth`, or its pays at a harder stop), so the measuring player weighs a fight's ore against a rest and does not skip fights. | | 3 | delve A3's bands |
| A3-fit-partner | every game (delve) | The run policy's take weight is conditioned on the partner held, so a card worth only beside its partner is taken and read in the decks it is for. | | 3 | delve A3 |
| T5-census-smith | every game (delve) | The dud census reads each road on a population inside its range (a cap or a harder setting) and says where a road has none. | | 3 | delve A3, A6 |
| A3-relic-words | every game (delve) | A relic's words come from typed data as a card's do (its module effect as data, its words written by the module), and `engine.text-from-data` reads them. | C: `core/src/text/render.ts` | 3 | delve A3 |
| HW-NH2 | every game | Every measure names a hang: `sim:ends`, `sim-runs`, the forks and the in-gate fight readings write a progress file, and a measure of fewer than ten chunks names a chunk far past its fellows. | A: a job draws a fence over its own chunks (`harness/jobs`) | 3 | every gate |
| T3-refill-line | every game (beast) | `routes.line` is read on controls in the refill shape a caging game is measured in, or a line is stated for that shape. | | 3 | beast A3 |
| T7-pen-source | every game (beast) | A module's own effect has a source of its own (core's `EffectSource` gains a module kind with its id and words), which the narration names ("loses 1 to the pen"). | C: the narration's line | 3 | beast T7, A1 |
| T3-hub-at-stop | every game (only-skating) | A module's offers between fights are listed on a map's stop screens (a Rest's choice, a prize stop), with the stop the run stands on readable by the menu, or the contract says how a map game makes them. | C: the stop page lists them | 2 | only-skating T7 |
| T2-trouble-mark, T2-party-mark, T4-follow-marks | every game (last-train, only-skating) | A fight stop on the map carries its case's own marks before it is chosen (`MapStopView.marks`, read from the case); a stop dealt as it is entered shows the marks every case it may deal shares, or a follow-up is dealt as the map is made on stops only roads through its first piece reach. | C: RunMap and the text game say the marks | 2 | last-train T7, only-skating T7 |
| T2-herd-count | every game (last-train) | A run count a stop can raise outside a fight, shown on the top bar. | C: the top bar | 2 | last-train T7 |
| T2-scene-stop, T2-tip | every game (last-train, only-skating) | A map stop can be a scene with one optional step that pays at once: money, a heal, a card, or a tip (a harder fight marked on the next row that pays more if taken next and is gone if not). | C: the shell and the text game draw it | 2 | last-train T7, only-skating T7 |
| T3-cans | every game (only-skating) | A carried one-use thing (the reference's potion): run state with a limit, an action on the player's turn whose effect is a card face's operations, its place in rewards and the shop, its count on the observation's top bar. | C: the shell's row for them in a fight, and the top bar | 2 | only-skating T7 |
| T4-pick-shown | every game (only-skating) | A pause a module's card operation can reach that shows n cards and takes k into the hand, listed as actions and read by the searching players. | C: the shell draws the pause | 2 | only-skating T7 |
| T3-line-goal | every game (only-skating) | An optional step whose goal the defining module states in words and marks met, so the step line shows it and its pay lands at once. | C: the step line | 2 | only-skating T7 |
| T4-fell-to-win | every game (last-train) | The contract page (`docs/yard/harness/X4-contract.md`) and `mechanic.contract` name `Mechanic.fellToWin` (in core since last-train's T4) and hold it to a function. | C: the stage marks the foes whose fall wins (the shell draws no goal line today) | 2 | last-train T7 |
| LN214, LN215, LN218, LN262, LN263 | last-train, only-skating (every engine game) | An owner's rule of a game's mechanic is held by a promise of the plan that names the row with an example the game's tests play, and a check at T4 lists an owner's rule no promise names. | | 2 | only-skating T4 (round 2) |
| T3-drawn-this-turn | every game (last-train) | A member called as each card is drawn, with the count drawn this turn after the opening draw (`hooks.afterDraw` runs once, after the turn's draw). | | 2 | last-train A2 |
| T3-fixture | every game (only-skating) | T3's draft text gives every seat the same fights (the story's cases), the same dev and confirm seed lists and the same run count a cell, and each reading says which it ran on. | | 2 | every T3 |
| T4-nan-order | every game (beast) | The run's first choice can be placed after the scene that follows the first fight. Switch. | | 2 | beast A1 |
| A3-run-keepsakes, A3-bench-keepsakes | every game (delve) | A relic can change more of the run than the five statics: a rare after a harder fight, a free removal an act, a rest that mends more, cheaper prices, more or better cards at a prize stop. | | 2 | delve A3 |
| LN140, LN141 | every game (delve's row) | A card that turns defence into offence while it still defends is measured as a scaler is, in the decks built for it, before its numbers move. | rests on A3-fit-partner | 2 | delve A3 |
| LN237, LN238 | every game | An advisory census reads whether a card added to a pool works with the cards there (its lift beside them over alone), and the share of measured synergies no keyword or card text names. | rests on A3-fit-partner | 2 | every A3 |
| LN298 | every game (delve's row) | An advisory census lists a card close to required to win (the measuring player's wins fall far in runs without it) with what its runs share. | | 2 | delve A3, A4 |
| HV-NH4 (HU-NH8) | every game | A check that meets a shape it cannot read returns `verdict.harness-unread` and examines nothing, so the gate holds rather than passing on nothing. | C: its own checks | 2 | any gate |
| HU-NH9c | delve | A run a session tool drives is written as a run log where the readings find it. | | 2 | delve A4 |
| T4-map-act-leads | every game (beast) | An act's midpoint, elite and street leads are optional on a game whose run is on a map. | | 1 | beast A1 |
| A3-offer-lean | every game (delve) | An economy field leans one card of each offer toward the run's first choice. Switch. | | 1 | delve A3 |
| L26 | every game | A band check reads that a second use of deck manipulation pays more than the first (`stack.second-use`). | | 1 | any A3 |
| B5.14-office | every game | `content.services-at-home` lists each act's services and where they are, so the row's brief has its observation. | | 1 | any T4 |

## Builder C: the shell, the words, the screen and the research tools

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| HX-7, T1-rendered-route | every game (last-train, only-skating) | The scaffold a new game's client starts from carries the renderer slot (the shell's `cinema/` route from the join, the 2D stage the fallback without WebGL2 or with `?nowebgl`) and the beats a stage built outside the round needs (a pose beat on the acting id, pose = the card's art slug, before each attack beat; `scene.figures` with one stable id per place; `player` for the hero; the stage moved by beats only; three motion levels; the page's hooks kept), a check holds that contract (a replay draws the same, no figure is moved from game state, the fallback draws), and the slice's report writes the real layout and one turn's beats as JSON for whoever builds the stage; this route is T1-rendered-route's second half (a train rendered from models), and its first half (does a painted finish meet LN221) stays the owner's question at stop 1. | A: the stage text `T7.md` says how a game takes a 3D stage built outside its round | 4 | last-train T7, only-skating T7 |
| T6-train-figure, T6-train-stage | every game (last-train) | The 2D stage, the fallback the screen checks read, stands a figure on another and moves it with it, sends a blow between the ground and a car, slides a beaten or uncoupled figure off one edge and couples one on, fits a row of cars to the width, and puts a plate, an order number and brackets under a car. | | 3 | last-train T7 |
| T4-wiki-rules-at (to only-skating's words lane) | every game | The wiki's rule book reads `rulesOf(game, m)`, a module's rules as the game's tuning plays them, so a wiki built on a tuned game says that game's rules (it waits on only-skating's T4 bringing `rulesOf` to the trunk). | | 3 | only-skating's wiki, any module with `rulesAt` |
| T7-rest-seen, T5-shop-remove-ends, combo-one-way-page | every game (beast, delve) | A stop the player chose is seen to happen before the run goes straight on: the page the run comes to after a rest, a buy or a removal that left one way on names what the step did (the heal, the card bought or taken out), the map's move into that way is drawn first, and the shop's removal says it ends the visit where it does. | B: the observation carries the last step's result where core's log does not reach the page | 3 | beast T7, delve G4, every map game's T7 |
| A1-text-intro, T5-text-intro | every game (delve, beast) | The text game prints the pack's intro (`Content.intro`, which HW added) picture by picture before the first screen, so a text-game seat never meets the story cold. | B: `players/bin/session.ts` prints the same | 3 | every text-game seat (beast T7, delve A4) |
| T4-incoming-hold | every game (beast) | While the end-turn control offers a second payload, Incoming and the intents' notes are said for each payload ("15 if the cage bursts, 0 if you hold the door"). | B: the observation's forecast for each named payload (core's `forecastTurn` takes a payload already) | 3 | beast A1 |
| T2-away-span | every game | A scene has a last row, or a person a span away; the sampler deals a row's stop after that row's scene; `story.pieces-read-as-intended` fails a piece where an away person speaks, with a plant of each. | (`harness/checks/story` is no builder's) | 3 | every T2 |
| T6-pose-lift | every game (only-skating) | A painted pose's own height off its figure's baseline, in the game's art tables and the finals' manifest, which `pnpm art:finals` keeps and the stage adds above the baseline, the shadow kept on the floor. | | 2 | only-skating T7 |
| T6-map-shut | every game (only-skating) | `MapFacts` holds a road a party has closed and a stop the lord has lifted, so the run page draws both. | B: the module's facts on the observation, if core has no field for them | 2 | only-skating T7 |
| T6-moving-ground | every game (last-train) | A backdrop can move in layers at two speeds behind a still rail, and a figure can idle in frames. | | 2 | last-train T7 |
| T2-ending-by-fact | every game (only-skating) | A cutscene step is chosen by a module's run fact, and the end screen has a place for a module's list. | B: the run fact on the observation | 2 | only-skating A4 |
| T5-boss-map-pay | every game (beast) | On the last act the map's line for the boss says what its stop gives: the run's end, not a card. | B: `MapStopView`'s pays, if core states a card there | 2 | beast A1, every map game |
| T5-used-up-pile | every game (beast) | The text game's pile line says the game's word for a used-up card. | | 2 | beast A1 |
| T5-card-now | every game (beast) | A card whose number reads a count shows its amount now, in the hand and the text game ("(15 now)"). | B: a module member that gives the amount | 2 | beast T7 |
| T5-offer-gloss | every game (beast) | A card offer glosses, once, a module term its cards name that no screen has shown yet. | | 2 | beast T7 |
| T5-target-slot | every game (beast) | A thing has one name on every line of a fight's text, the action list's included, or the bare name is taken when it names one thing on the board. | | 2 | beast A1 |
| T5-kept-page | every game (beast) | The shell's shop page draws `FenceView.kept` and `Words.keptWhy` beside the take-out price (it waits on beast's T5 lane bringing `kept` to the trunk). | | 2 | beast T7 |
| T7-step-clump | every game (beast) | Figures that strike in turn go back before the next steps out, or strike from their own lane. | | 2 | every T7 |
| G2-names-art | every game (delve) | With Names on, the card fit keeps the picture at a least height and drops or shrinks names first. | | 2 | delve G4 |
| T1-questions-answered | every game (beast) | A T3 check lists each question id in the research's questions section that the mechanic's synthesis neither answers nor declines (its T1 half is done). | | 2 | every T3 |
| HV-NH7c | every game | A fight page's count anchors a tooltip with its `CountDef.says`. | | 2 | every T7 |
| HV-NH7d | every game | A tool composes a style's screens on the shell's own page in the style's tokens, as T6's text asks. | | 2 | every T6 |
| B5.17-hook-swept | every game | `story.hook-swept` finds an old hook's or title's words left in the content, the client and the wiki after the story changes them. | (`harness/checks/story` is no builder's) | 2 | any T2 rerun |
| T4-cage-words | every game (beast) | The forecast's reason tells a cage from a fall in a game that does both. | | 1 | no game does both today |
| G2-seed | every game (delve) | The new-run page takes an optional seed carried to the engine, and a game's view reads the run's seed. | B: the seed on the run view | 1 | delve G4 |
| G2-run-history | every game (delve) | A page from the title lists the runs played on this device, each with its end, difficulty, reach and a replay. | | 1 | delve G4 |
| HV-NH3 | beast | The narrow face's centred title whose scroll width equals its width is read by the walker's both-sides rule. | | 1 | any graphics gate |
| HU-NH5 | every game | The client template scripts a frame on a step that ends an act. | | 1 | each new game's T7 |
| combo-boss-line | every game (delve) | A fight's opening line stands beside its speaker on the 3D stage too (the caption takes the widest stretch free of figures, which there is far from Wren). | | 1 | any 3D stage |

## Set aside

| Id | Game | Why | Where its general fault is |
|---|---|---|---|
| LN152-holder | beast | Names a mechanic the game no longer has: the pen burst every turn while the bars start from none (the cage replaced the pen, BRIEF 5.34, 5.35). | held since HV by `fights.every-fight-ends` (LN154) |
| LN153-holder | beast | Names a mechanic the game no longer has: a thing past its nerve in the pen. | LN154, held |
| LN170-holder | beast | A verdict on the old mechanic as a whole. | held since HV by LN172, LN174, LN177, LN180 |
| LN171-holder | beast | Names a mechanic the game no longer has: the tally of days on the door. | `content.counts-explained` (LN172) |
| LN173-holder | beast | Names a mechanic the game no longer has: the pot. | `content.count-twice` (LN174) |
| LN176-holder | beast | Names a mechanic the game no longer has: the pen, the bars, the pot and the tally. | `content.core-share` (LN177) |
| LN179-holder | beast | Names a mechanic the game no longer has: the bars and the held door. | `fights.safe-wait` (LN180) |
| LN240-holder | delve | A game's own content: improve the pools of block world, the Beast and the moth game (delve A3, running; beast A3; the moth game's pool program). | HX-5 reads every pool from now on |

The seven old-mechanic rows stay open for the session to retire with `pnpm yard note --bind`; none is a builder's row.
No ask is set aside as already mended: each was checked against the code at this head ("What was read").

Asks to a game's own lanes, not the harness's and not counted: beast's T2-credit-wiki (its words lane writes the
wiki's credits page), last-train's T3-act3-marks (its own story's Act 3 pool, A1) and only-skating's T6-belongs-giant
(a row of its research's belongs lists). The owner's: beast's T1-notice, only-skating's T1-session-clock and
T6-finish-pick (each on his next stop page).

## Shapes to name first (a start; each builder's to change, said in its report)

- **The stage end's claim (HX-1, A).** A lock claim carries `kind: "stage-end" | "measure" | "other"`; `shares()`
  grants a waiting stage end's slots first, and a measuring pool takes no new chunk while one waits (its running chunks
  finish; nothing is killed). The rule chosen over the others: the lock is already the one place every worker asks, and
  a chunk's end is where a measure can yield without losing work, so the stage end has its slots within one chunk's
  time and no measure restarts. Measuring jobs and their tools also start at the lowest CPU priority (the ask's first
  wish), so the cores go to the stage end between grants too. `nice` alone is set aside: the T3 and T4 readings ran on
  a quarter of the workers they asked for, which is the grant, not the CPU. A fixed reservation of slots is set aside:
  it leaves cores idle most of the day. A machine fault is `{ step, kind: "past-budget" | "worker-signal" |
  "loaded-test", first, again }`; still failing alone, the stage is `held-machine { stage, round, why, since }`, no round
  counted, read again at the next `advance`.
- **The second machine (HX-2, A).** A file outside the repository, in the git common directory beside the lanes'
  config (or named by an environment variable): `{ machines: [{ name, ssh, root, workers, priority }] }`, no file
  meaning here. A job's chunk carries `where: "here" | <name>`. The remote runner pushes the lane's head commit, runs
  the tool in its own checkout on the box with `--cache` and `--out` there, copies the cache and the result files back
  to `runs/<g>/lab/` on each beat and at the end, and copies `progress.json` on each beat so `yard status` and `yard
  wait` read it; a lost connection runs the tool again, which skips what its cache holds. Nothing committed names the
  machine (HW-NH7 too).
- **The fence (HX-3, B).** `ProgressFile.times` holds the times of chunks played in this process only; `fromCache`
  counts a chunk done and adds no time.
- **What a run shows of its pool (HX-5, B).** `runs/<g>/lab/pool-seen.json`: `{ method, player, difficulty, runs,
  cards: { <rarity>: { pool, offers, bySource, distinct, chance, chanceAct1, repeats, alike, perCard, poolForReference }
  }, relics: { <kind>: { ...the same } }, fixed: [{ source, ids, everyRun }] }`, beside `reference: { source, cards,
  relics }` held as data (`harness/targets.ts`, its source `notes/pool-seen/sts.md`). Advisory at T5 and F3, where a
  pool is still a probe's or is fixed; a band at A3 and A6, the stages that build and judge a pool: LN332 and LN340 are
  kept complaints whose words name a state that can fail ("does not show the same cards again and again"), and LN334
  sets the band's line ("cannot count on a given card"), so a pool stage the owner named one of the worst (delve, 5.43)
  cannot close on an advisory. The line falls on uncommons, rares and relics, never commons (the reference's commons are
  counted on too), and B draws it so the reference game and Her Mark pass and delve's trunk pool and mothlight as played
  fail. No live game is stranded: delve is in A3 now and its lane's 96-card pool reads 42% / 33% / 43%; beast,
  last-train and only-skating have not reached A3.
- **A cruise (HX-6, B).** `runs/<g>/lab/cruise.json`: `{ arms: [{ arm, runs, reached, onlineAt: { act, fight },
  costBefore, costAfter, choiceShare, wins, band }], untrusted: why | null }`; band `balance.no-cruise` at T5, A3 and
  A6, holding LN296 and LN137 (every game) and LN136, LN223 and LN224 as game rows.
- **The 3D stage's contract (HX-7, C).** A beat `{ t: "pose", id, pose: <art slug> }` before each attack beat;
  `scene.figures: [{ id, art, place }]` with one id per place (`player` for the hero); the scaffold's `client/art.tsx`
  keeps `renderer` (the shell's `StageTable.renderer`, absent meaning the 2D stage). The slice's sample:
  `results/T7/r<n>/p0/stage-sample.json`, `{ size, layout: { figures: [{ id, art, box }] }, beats: [...one turn] }`.
- **An offer the player may leave (T3-hub-refuse, B).** The run policy scores "leave" beside each listed act;
  `HubOffer.leavable?: true` where a module marks one; `players.weighs-offers` (advisory, LN323) and
  `balance.taking-everything-loses` (band, LN324).

## What each builder can finish in one sitting

- **A**: HX-1, HX-2 (with HW-NH7, which touches the same job files), HX-4 and T4-forks-lift, then HX-intake2. HX-2 is
  the largest; its sameness proof stops it if a number differs, and that mend is B's. **6 of 9.** Left: HW-NH3, HV-NH5,
  combo-gfx-skin.
- **B**: the five rows at 4 (the counts reading, the fence, the turn search with the first game's trace at 0 differ,
  the cruise band and the pool census), then three 3s: T4-l62-probe-heat (small), T3-hub-refuse with LN323 and LN324,
  and A3-scaler-as-run-plays, which shares the cruise band's grown decks. **8 of 41.** Left: 11 at 3 (T1-train-growth-
  reading, T5-run-blind and T5-wait-boss-tier first, since last-train's and beast's T5 read them now), 18 at 2, 4 at 1.
  B holds the most and the heaviest again; a second sitting on its 3s would serve beast's and delve's gates.
- **C**: HX-7, then T6-train-figure and T6-train-stage, T7-rest-seen, A1-text-intro and T2-away-span, and HX-4's part
  in the registry test. **5 of 29.** T4-wiki-rules-at waits on only-skating's T4 merge and T4-incoming-hold on B's
  forecast; both are left unless those land first. If the sitting allows, the slice's 2s next (T6-pose-lift,
  T6-map-shut, T6-moving-ground). Left: 2 at 3, 16 at 2, 6 at 1.

## Counts

110 open asks to the harness (delve 38, beast 28, last-train 20, only-skating 24), one ask to a words lane whose file is
this unit's, and 47 rows pending on the harness (44 the same fault as a holder ask) sorted into 79 rows: A 9 (10 asks;
3 at 4, 1 at 3, 4 at 2, 1 at 1), B 41 (67 asks; 5 at 4, 14 at 3, 18 at 2, 4 at 1), C 29 (26 asks; 1 at 4, 6 at 3, 16
at 2, 6 at 1). Ids in those rows that are no ask: the 8 gaps (HX-4 shares its row with an ask), 3 from the HW check, 7
from the HV and HU checks, 3 from combo.md's "Open", and the 3 pending rows with no ask. Set aside: 8 asks (7 that name
the third game's old mechanic, 1 a game's own content).
