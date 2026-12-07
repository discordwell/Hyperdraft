# Critique of the three harness designs: feasibility and cost

2026-12-06. An independent reading of `design-pipeline.md`, `design-evals.md`
and `design-generic.md` against the four audits, the code and the notes.

The lens: what does not exist yet and how large it is, which stages rest on
tools that were unreliable in the first game, what one game costs, what the
coordinating session still does by hand, and what to cut.

Two labels are used. **Checked** means I opened the code or the notes, or ran a
command today (section 9 lists each). **Estimate** means my arithmetic from
measured figures, with the arithmetic shown.

## 1. The verdict

1. **Best base: the pipeline design.** It is the only one with a budget and a
   ceiling on every loop, measurement as jobs, one idempotent command for the
   session, nine game-free scripts, and a build order that kills a session and
   an agent on purpose before a game depends on the runner.
2. **All three rest on one unproven thing.** No automated player has come near
   Hard. The shipped expert wins 2 of 120 runs. No deck the audit's lab tried
   beat the final boss (0 of 96). No model has finished a three-act run alone
   or played Hard at all. Every design gates all tuning on a player that passes
   tests no player has yet passed, and two of the three stop the game when it
   does not.
3. **None of the three adds up its own measuring bill.** One full reading of
   the Hard scorecard is about 8,000 whole runs (estimate, section 2.2). Several
   thresholds are finer than 300 seeds can resolve.
4. **One game costs about 100 to 150 hours and 300 to 450 agents** in any of
   the three, if every loop runs to its ceiling (estimate). The audit's 62
   hours and 200 agents did not include the discovery loop, the readers, the
   breakers or the browser pilots that all three add.
5. **Building the harness is about 5 to 8 days before a second game can
   start** (estimate, section 3). No design gives this figure.
6. **Three facts about this machine break the designs as written** (checked):
   the load is 37 to 54 on 16 cores, much of it from work the harness does not
   control, 9.3 GiB
   of disk is free, and a hosted workflow runs on every push that touches
   `yard/`.

The correction that triggered this run (L144: a scry with too small a draw pile
forces a shuffle) is held by all three in the cheap, right way: a core default
plus a played example. One case is missed by all three (section 7.3, row 12).

## 2. What one game costs

### 2.1 Each design's own figure, and what it leaves out

| | Pipeline | Evals | Generic |
|---|---|---|---|
| Its figure | 10 + 40 + 30 = 80 hours of phase budget (1.2, 2.2) | 62 hours "and the certificate adds about 10" (11) | Stops at about 6, 39 and 62 hours (1.2) |
| Where the figure comes from | Its own budgets | The process audit's table plus one line | The process audit's table, unchanged |
| What it leaves out | Act 1's gameplay lane sums to 43 to 60 hours against 40. Finish sums to 45 to 65 against 30. | Twelve tuning passes that each read the scorecard. The certificate's renewal for the whole run. Twelve challenger runs at each renewal. | Everything the design adds to the audit's graph: three player rounds, a shape stage of four rounds, two skins in the slice, ten whole-run rounds. |
| Stops arrive on a clock | Yes. Band loops end when the phase budget is spent. | By a count of passes. No phase budget in hours. | By a count of rounds. No phase budget in hours. |
| My range to the finished game, loops run to their ceilings (estimate) | 105 to 140 hours | 100 to 150 hours | 110 to 150 hours |
| Agents (estimate, each loop at half its ceiling) | 300 to 380 | 350 to 450 (A3 gives each finding its own fix agent; the first game's review had 44 findings) | 300 to 380 |
| Whole runs by model players, one round of each stage (estimate) | about 25 | 30 to 45 (C8 is 12 runs at each renewal) | about 22 |
| Whole runs clicked through a browser by a model | 4 | 5 or more | 4 |
| Images | cap 800 | about 650, stop at 800 | about 650, cap 900 |

The first game took 94 hours and 303 workflow agents and is not finished. So
none of the three is cheaper in agents. The saving, if it comes, is the quarter
of the first game that was redone.

Pipeline's Act 1 arithmetic, as the worked case (estimate, hours at 8 quiet
workers): rules 3, pool and rough acts 6, review 2, one discovery round 10 to 19
(baseline 0.4, values and modes 1, pairs and search 4, tag arms 4, model experts
2 to 3, leaf and drafter 4 to 6, tests 2), tuning 15 at its cap, pilots 3, join
3. That is 43 to 60. The design half-knows this: 1.2 lists pairs, triples and
the build search under "while stop 2 waits", and 3.2 lists them as steps of A5.

### 2.2 The measuring bill nobody summed

A whole Hard run by today's expert costs 4.6 thread-seconds at load 30 to 60
(audit-players A5), and most of those runs die in Act 2. A run that goes three
acts costs about 10 (estimate). All three designs add rollouts at elites and
bosses, which cost 5 times the search's steps in the audit's table. That makes
a reference-player run about 50 thread-seconds (estimate).

One full reading of the evals design's `G.hard` group at 300 seeds an arm:

| Check | Arms | Runs |
|---|---|---|
| Win rate, spread, pace, face-tank, elites by choice, always-picks | 1 | 300 |
| Elites forced risky against forced safe | 2 | 600 |
| Never built | 1 | 300 |
| Each archetype forced, and each on its own route | 5 + 5 | 3,000 |
| Greed: take every pay-later card, take none | 2 | 600 |
| Poor start, rich start, greed on a rich start | 3 | 900 |
| Luck's share: 100 seeds replayed 16 times | | 1,600 |
| Skill pays: the newcomer, and two more search budgets | 3 | 900 |
| **Total** | | **about 8,200** |
| `hard.card-table`, if "forced in and out with intervals" means whole runs: 100 cards, two arms, 120 runs | 200 | 24,000 more |

At 10 thread-seconds that is 23 thread-hours, about 3 hours at 8 quiet workers.
At 50 it is about 14 hours. The card table multiplies it by four. Pipeline's F3
table and generic's 3.6 rows need the same arms.

The evals design reads the scorecard at the start of every pass and has 12
passes. Pipeline has 14 rounds, generic 20. Read in full each time, tuning
alone is 35 to 170 hours of one 8-worker slot.

### 2.3 Thresholds finer than the instrument

At 300 paired seeds a win rate near 35% has a 95% interval of about ±5.5
points, and a paired difference about ±6 (estimate from the binomial).

| Threshold | In | What 300 seeds can say |
|---|---|---|
| Greed "at least 5 points below" | all three | A true 8-point gap reads 2 to 14. Undecided. |
| Poor start "at least half the as-rolled rate" | all three | A ratio of 0.57 reads 0.41 to 0.73. Undecided. |
| "Within 10 points of the anchor" | all three | A gap of 4 to 16 points is undecided. |
| Rich-start greed "at most 10 points better" | all three | Measured on a third of the seeds: ±10 on its own. |
| Regular "within 15% of Hard", growth "within 20% of the reference ratio" | all three | Data lints. No noise. Fine. |

In the evals design `undecided` counts as a failed gate (1.1), and the proposal
gate refuses any change read on an undecided check (4.5). So such a check can
only sit on the open list. That is the honest outcome, and it should be the
stated one: a band narrower than two intervals at its seed count is a report,
not a gate.

### 2.4 Which stages rest on tools that were unreliable

| Tool | The record | Stages that rest on it | What the designs do | The gap |
|---|---|---|---|---|
| The fitted drafter | Six refits, about 27 agent-hours. The last three tuning steps each refit it and shipped none. After a step spent on label noise alone, label halves agree 48% over all decisions and 73% on the quarter that matter; 85% of decisions cannot be separated at any count a round can afford (`tune-fit.notes.md`, checked). All of that is Act 1 on Regular. A round is 44.5 minutes on 8 workers. | Pipeline A5 step 8, F2. Evals A4, F2, C3. Generic A4, F2. | A 60% agreement floor, a 35-minute round. | It is on the critical path to the reference player in all three. Pipeline makes the 60% a hard gate. The floor was met once, on the easy case. The 35-minute budget is already missed, and labels made on Hard that end in the next act's gauntlet cost more than Act 1 labels did. |
| Whole-run forced arms | The owner's eight cards forced into 120 Hard runs moved nothing. The same cards in the lab moved wins by 15 points. | Test 5 in pipeline and generic, C5 and `hard.card-table` in evals. | "A second opinion." | Test 5 makes agreement with the blind instrument a gate. |
| Pair values | Every pair term in the audit's lab sat inside two standard errors on 42 fights. | Pipeline 3.2 step 4. Evals pairs, `bold.pairs-compound`, C1. Generic `lab pairs`, test 1. | Successive halving from 12 fights a pair. | At 12 fights a pair must add roughly 10 HP a fight beyond its singles to pass the screen (estimate: one paired arm had ±2.2 to ±3.9 on 42 fights). The largest interaction measured on the real game was 1.8. |
| Model players | 15 runs, Act 1, Regular, as newcomers, once. Two three-act runs by a checking agent, both lost, one with the bot playing Act 1 (`acts-check.notes.md`, checked). None on Hard. | Experts, breakers, the challenger, first-timers, browser pilots: 22 to 45 whole runs a game. | Claims count only when the lab confirms them. | A three-act run is about 800 actions. Opus took 17 to 25 minutes for Act 1's 96 to 120 calls (`tier2-pilot-1.md`, checked), so a run is 1.5 to 3 agent-hours and outlives one context (estimate). |
| Agents dying in outages | None in the first game. The prefix was in every script and never exercised there. The skill's own notes record revivals that worked. | Every stage. | The prefix and `step()`. | Only pipeline tests a kill and a revive before a game depends on them (unit 11). |
| Image generation | 699 images. No usage limit met. 7 of 235 calls refused, all by moderation. 18 to 20 seconds an image at three at a time (`art-pulp-generate.notes.md`, checked). | Style, cast, two batches, top-ups. | Caps of 800 to 900. A key with no picture is drawn in code. | None found. The plan's limit is reached by Codex play, not by pictures (section 7.3, row 5). |
| The machine under load | 67 to 107 for two days. About 240 during the tools audit. 54, then 37, while this was written (checked). | Every loop, job and budget. | Load sampled. A tripwire above the core count. | The tripwire counts load the harness does not control (7.3, row 3). |
| Headless browsers | Orphans. A 24-minute suite that took 164 under load. | `gfx`, `gfx:input`, `full`, lookers, browser pilots. | One lock, a reap, the hourly guard. | A model clicking a whole run holds the one browser for hours (4, row 9). |

## 3. What does not exist yet

About four fifths of the build is the same in all three. Sizes are the tools
audit's where it gives one. Hours are estimates from the first game's runs of
the same kind (the loops run: 6.4 hours; the core rebuild: 6.4; a screen pass:
6 to 12; one bots pass: 4 to 11).

| Piece | Today | Size | Hours | Risk |
|---|---|---|---|---|
| One trunk | Four heads with unmerged work, three changed core, two runs live | M | 4 to 8 | Waits for the live runs. The game keeps changing by hand meanwhile. |
| A game argument on every command | The sim has the seam; `NOIR` on 42 lines | S to M | 2 to 4 | Low |
| Lints as a library, with the bold lints | Logic in test files, about 1,500 lines | M | 4 to 6 | Low |
| The ledger and the targets as data, the table test | Prose; 162 rows to bind by judgment | M | 3 to 5 | Low |
| The deck lab, values, modes, upgrades | A 90-line scratch script. The setup has no act number (`sim/src/bot.ts:377`, checked). | S to M | 3 to 4 | Low. This is the proven part. |
| Pairs, the build search, the planted-pack generator | Nothing | M to L | 6 to 10 | The screen is too blunt (2.4). A generator that draws balanced plants each time is a content generator. |
| A leaf with a horizon, a drafter, the ladder | A one-turn search and a linear table | L | 15 to 30 | **The research risk of the whole plan.** |
| The model-player runner, briefs, the claim form | A Codex newcomer runner and one brief | M | 3 to 5 | Low |
| Balance gates, the proposal gate, Regular derived from Hard | Printed lines | M | 4 to 6 | Low |
| Variants through to the browser and the shelf | The sim only | S to M | 3 to 4 | Low |
| The runner: graph, briefs, stage scripts, merge tool, play copy, slots, reaper, status, stop page, note intake | A record of scripts | L | 10 to 16 | Medium |
| Words as data | Literals in about 1,700 lines | M | 4 to 6 | Low |
| Content-defined statuses and small sets | Closed types in core | M | 4 to 6 | Low |
| The mechanic slot | Two named slots; state, action and observation in core | L | 12 to 20 | High. About 3,000 lines in core, 700 in the leaf, 400 in protocol, a 5,480-line fight screen. |
| The client shell split | One noir client; 105 of 184 files name a noir word | L | 12 to 20 | High |
| Graphics checks for any game | Input specs are noir's, 3,205 lines | M | 5 to 8 | Medium |
| Art from the game's own tables, an art gate | About 2,500 lines of noir data in the tool. The hue and busyness measures are one-off scripts in the first game's art run folder (checked). | M to L | 6 to 10 | Medium |
| Rules as data | A hand-written bible, cited 1,053 times | M as a file per game; L as entries beside the code | 4 to 12 | Medium |
| The scaffold and the skill | Nothing | S | 2 to 4 | Low |
| The first game retuned through it | | | 30 to 60 | The harness's own acceptance |

Sum: 135 to 240 hours of stage time. On two lanes that is 5 to 8 days before a
second game's first stage, the retune included.

What each design adds on top:

| Design | Extra | Hours (estimate) |
|---|---|---|
| Pipeline | Stale marking and `amend` stages for done stages. Moving the first game into `yard/games/four-dollars`. `owner-run`. | 8 to 14 |
| Evals | A registry of about 100 checks (91 catalog rows, some holding two or three), a plant for each where 22 are listed, `selftest`, `backtest` with historical fixtures, the certificate, anchors. | 15 to 25 |
| Generic | 185 rules rewritten as entries beside the code with aliases. A toy game with its own mechanic, five statuses and its own words through every loop, built twice (U5, then U9). | 12 to 20 |

## 4. The pipeline design

Findings, worst first.

| # | Finding | Where | Fix |
|---|---|---|---|
| 1 | **A5's hard gates rest on the least reliable tools, and past them the game stops.** Tests 3, 4, 5 and 7 and the 60% agreement floor are all hard. After three rounds the run either goes back to the pool or "halts for a harness fix". With no stops that is a game that ends at Act 1 with nothing tuned. | 2.4 (A5), 2.2 (the discovery loop), 3.3 | Tests 3 and 7 stay hard, and test 6 at F2. Tests 4 and 5 report. The 60% floor decides whether the fit is used, not whether the stage passes. Add generic's degraded mode (repaired as in 6, row 4): finish the game, mark every number provisional. |
| 2 | **Act 1 and Finish do not fit their own budgets.** 43 to 60 hours against 40; 45 to 65 against 30 (section 2.1). The budget rule then ends band loops, so tuning is the stage that is cut. | 1.2, 2.2, 3.2 | Say that A5 before stop 2 is steps 1 to 3 and 6 to 9. Pairs, search and tag arms run while the stop waits, as 1.2 already says. Set the budgets from the parts: about 10, 55 and 45. |
| 3 | **Every probe invalidates the strategy file.** It is bound to the content hash and "an eval refuses a strategy file whose hash is not the current content's". A probe is an override, and an override is new content. As written, no probe can be read without a one-hour lab pass first. | 3.2 last paragraphs, 3.4 step 4 | Evals' mechanics hash. A probe runs on the last strategy file and says so. An accepted change reruns the lab for the cards it touched, in minutes. |
| 4 | **The load tripwire halts the run on this machine as it is.** Load was 54 on 16 cores when this was written, and the first game's notes put a load of 77 to 185 down to other work on the machine. The 90-second budget for `pnpm game` fails the same way: the fast tests alone took 82 seconds at the audit's load. | 2.1 (Machine), 2.2 (Budgets), 9 | Trip on the CPU of the harness's own process tree. Scale each wall budget by `pnpm bench` (3 seconds) taken at stage start. |
| 5 | **A worktree for every stage.** With small stages that is over 100 worktrees a game. The first game made 11 and needed a sparse checkout, an install, and two fixes by hand. Each is 281 MB of modules, plus art for a graphics stage. 9.3 GiB of disk is free. | 2.1 (`advance` step 4), 2.6 | One standing worktree a lane. A lane runs one stage at a time already. `stage end` merges; nothing is created or removed. |
| 6 | **The sim slot is a file the jobs read. Agents do not.** Two diagnosers, a refuter and a builder in one `tune-round` each run sims. Each process takes "fast cores less 4" by default (`sim/src/pool.ts:37`, checked). Briefs said "at most N workers" all through the first game and the load still passed 100. | 2.1 (Jobs, Machine), 3.4 | A machine-wide count of workers inside the sim's pool, held by a lock file. Every sim command waits for it, whoever started it. |
| 7 | **`inbox/` puts the owner's messages, as typed, in a tracked folder of a public repository.** Six of the owner's messages in the record were about hosts. | 2.1 (state table), 2.5 step 1 | Keep the inbox outside git. Commit the rows: the quote about the game, the rule, the holder. Add generic's `secrets` lint to the merge check. |
| 8 | **Stale marking needs dependencies the graph does not hold.** A note on one card after F3 touches discovery, tuning, art and the wiki, or none of them. `needs` and `writes` by stage cannot tell which. It will re-run 30 hours or nothing. | 2.5 (the table, row "Done") | Evals' sweep: bind the note to a check, run the check over the game, and each place it fails is a fix stage. The checks say what is stale. |
| 9 | **Three whole runs clicked through a browser by a model, one browser at a time.** About 800 actions each is 3 to 7 hours a run (estimate), in series, inside a 30-hour phase. | 2.4 (F6, J1) | A browser pilot plays the first 20 minutes: the intro, the hub, three fights, a shop. `pnpm full` already proves the whole run in step with the engine. Whole runs by models stay in the text game. |
| 10 | **"A job resumes from what is there."** Only `sim:fit` does that today. | 2.1 (Jobs), 2.6 | Seeds in chunks, one result file a chunk, in the shared runner. Size S to M. Put it in unit 9. |
| 11 | **T5 keeps every fork that does not separate as a pair of variants.** On a 25-card probe pack played by bots that have never seen the mechanic, most forks will not separate. Five such forks are 32 games. | 2.4 (T5) | At most two forks stay open. The rest take the referee's pick, logged with how to overrule it. |
| 12 | **`owner-run` is a judgment written as a gate.** "Anything the owner did that `strategy.json` does not hold" has no test. It also sees only the local play copy; the client keeps its save in the browser's own storage (`client/src/shared/session/save.ts`, checked). | 3.3 | Record every session. Put the owner's final deck in the lab. If it beats the search's best deck on held-out shuffles, discovery reopens. That is a number. |
| 13 | **Moving the first game's folders buys nothing.** The art tool pins cuts and hotspots to image hashes, six tool files hold its paths, and 1,053 comments cite its rule numbers. | 7.1, unit 10 | Generic's manifest: `game.json` points at where noir already is. |
| 14 | **The first game is tuned (unit 13) with a leaf that unit 15 then rewrites.** | 10 | Keep the order: the owner is waiting for loose and extra loose. Prove unit 15 by a digest of behaviour (7.3, row 7), so the player's certificate carries over. |

What the session still does by hand: launch every line `advance` prints, run
`advance` again on each return, take in owner notes, publish stop pages, revive,
and fix the harness when a lane halts. That is the smallest list of the three.

Cut: the per-stage worktree, the move of the first game, stale marking, tests 4
and 5 as gates, sameness across games while there is one earlier game, whole-run
browser pilots.

## 5. The evals design

| # | Finding | Where | Fix |
|---|---|---|---|
| 1 | **The scorecard's bill is never summed, and it is read every pass.** About 8,200 whole runs a reading, 3 to 14 hours, before the card table (section 2.2). | 1.3 (`G.hard`), 4.5 step 2 | Each target declares its arms and seeds, and the runner prints the bill before it runs. A pass reads the win rate and the checks its change can move. The full card is read at the end of a phase. The card table's forced arms are lab arms. |
| 2 | **The certificate blocks, and four of its eight tests cannot do their job.** C4's judge is a search with 16 times the budget; the audit ran 2 and 5 times the budget and won no more fights (24, 24 and 23 of 28), so today's pilot, the one that plays the Grit card when it should not, would pass. C5 asks for agreement with whole-run arms the audit showed blind; a per-card list from them is about 60,000 runs. C8 is 12 runs by players who have never won one, 18 to 36 agent-hours each renewal. C1's plants can be made as loud as the generator likes. With no stops a failed certificate "ends at that stage". | 4.3, 2.3 | C1, C3, C6 and C7 certify. C4 becomes the mode table's "used the wrong way" list, at zero. C5 compares the lab with kept claims and with tag arms by package. C8 is four runs whose decks go to the lab. C1's plants are sized from the real game: one at the Grit card's size, one at a third of it. A failed certificate marks numbers provisional and the game goes on. |
| 3 | **Every check needs a plant, and play-level plants need a game that passes.** A plant is "a function from a known-good game to a broken one". No game is in band on 28 checks, and a 20-card toy cannot hold three acts, archetypes and elites. The selftest also asserts that unrelated checks still pass, and runs at the start of every game. For the 30 or so play-level checks that is hours of sims. | 0 (item 1), 1.4, 1.6 | Plants are required for data, engine and screen checks, where they cost seconds. A play-level check gets a direction test: the planted game moves the measure beyond its interval, on the toy, at small samples, once a harness version. |
| 4 | **A pass is one change, and there are 12.** Four for Act 1 and eight for the run, against about 28 bands on a first-draft pool. The first game made 29 design rulings. | 4.5 | Budget hours, not passes. One pass may carry every change that shares one cause table. |
| 5 | **The trust levels close the design's own T3 gate.** `mech.choice-every-hand` is pilot level. The pilot level opens on C4, which needs Hard elites and bosses. At T3 there are three probe encounters. By 1.1 the check is `untrusted`, which counts as a fail. | 1.2, 3.2 (T3) | At T3 the check is read from model players and reported. Forks are settled there by the players, not by a pilot nobody has fitted. |
| 6 | **Model readers inside `pnpm gfx`.** `G.screen` is "run in the graphics loop" and holds three reader checks at 100%. That puts a model call, an API outage and a model's variance inside a local loop with a 6-minute budget. | 1.3 (`G.screen`), 7.4 | A reader stage writes verdicts keyed by the frame's hash. The loop reads the cache and fails only on a frame with no verdict. Two of three readers, not 100% of one. |
| 7 | **`clean.load` is a blocking check on every stage.** No stage could have passed today. | 1.3 (`G.clean`) | As 4, row 4. |
| 8 | **B12 cannot run beside B5 to B8.** The text puts B10 to B13 "in the graphics lane", but B12 is the chassis. It moves state out of core and rewrites the leaf's inputs while B7 rewrites the leaf. | 11 | Generic's order: the slot after the leaf. |
| 9 | **A note never stops a running stage.** That includes a batch painting 300 pictures in a style the owner has just dropped. The first game threw away 162 that way. | 0 (item 9), 2.4 step 6 | Pipeline's table: a stage is stopped at once when the note deletes what it builds or it is generating images. |
| 10 | **The ratchet reads noisy numbers as exact.** A tuning stage "cannot end with any of them lower". The best of 1,280 searched decks at ±2.8 a deck is overstated by several points, so `bold.ceiling` falls on the next honest reading. | 5.2 | Lower by more than the interval, on held-out shuffles. |
| 11 | **`bold.pairs-compound` fails on the deck the owner won with.** The audit measured Grit with multi-hits as a sum, in wins, in health and in turns. | 1.3 (`G.bold`) | Measure damage dealt a turn, where the product shows. Take candidate pairs from effect tags, a few hundred, at 100 fights or more each. |
| 12 | **The session's loop is four commands a stage.** `next`, launch, `gate`, `stage end`, and a script emitted for each stage. | 8.3, 8.4 | Pipeline's `advance` and its nine fixed shapes. |

What the session still does by hand: the four-command loop for every stage, the
choice of what to do when a blocking check ends a run, and everything in the
pipeline list.

Cut: C4's judge and puzzle set, C5's whole-run card list, `luck.share` except
at the last reading, whole-run arms in the card table, the "unrelated checks"
half of the selftest, `same.cross-game`, the selftest at T0 beyond data level,
one fix agent a finding.

Keep, and graft into the base: the five verdict states, the mechanics hash, the
proposal gate's refused list, variants with a unit and a step, the frozen-pool
tripwire, and B14's proof (phase 1 run end to end on a throwaway theme).

## 6. The generic design

| # | Finding | Where | Fix |
|---|---|---|---|
| 1 | **The retune the owner is waiting for comes last.** U14 needs every unit before it. That puts loose and extra loose behind the mechanic contract, the shell split and the rule entries: 5 to 8 days (section 3). The game is being changed by hand in two live runs meanwhile, so U1's merge target keeps moving. | 10.1 | Split U14. The players' lane (U4 to U7) is enough to run A4 to A8 and F2 to F3 on noir. Do that first. The contract and the shell follow, proved by a digest of behaviour. |
| 2 | **The schedule is the audit's, and the design is not the audit's graph.** 6, 39 and 62 hours are copied. The design adds a second skin to the slice, three player rounds, a shape stage of four rounds with a card panel each, ten whole-run rounds, and a confirm under two players for every change. Rounds have caps; hours do not. | 1.2, 2, 3.6 | Pipeline's phase budgets and loop ceilings, set from the parts. |
| 3 | **`players:ready` asks the top rung to win Hard at 25% before any tuning may start.** The game is not tuned yet. On draft numbers the rate can be 2% or 90%. Today it is 2 of 120. Tuning is gated on its own result. | 3.4 (test 6) | Pipeline's test 6: each rung beats the one below, and random wins nothing. Read the ladder on acts reached while wins are at the floor. |
| 4 | **The fallback cannot see.** Thirty Hard runs by model experts give ±17 points on a rate and worse on a difference (estimate), so "changes they can see (15 points or more)" is nothing. Each reading is 45 to 90 agent-hours, by players who have not finished a run. | 3.5 | Keep the fallback; it is the only one of the three that finishes a game. Change its instrument: model experts propose decks and lines, the lab scores them, and whole runs come from the search with a drafter that drafts toward the lab's best legal decks. No fit is needed for that drafter. |
| 5 | **`toy` has two jobs that cannot share a game.** It is a fixture that lives in the workspace for good, with recorded digests and frames, its own mechanic and five statuses. It is also a pack "drawn anew each run" with hidden answers. A fixture that is redrawn has no digest. It is also built twice. | One page (item 6), 3.4 (test 1), U5, U9 | Two things. `toy`: small, fixed, checked in, for "every tool runs on a second game". `plant`: packs drawn from the engine's operations, for test 1 only. |
| 6 | **Rule entries beside the code are sized M and are L.** 185 rules become functions of the words and the tuning. 1,053 citations get aliases. "The entries its content can reach" needs a walk from content to operations to entries that does not exist. A second game does not need it to start. | A.1 (A7), A.3 | Pipeline's `rules.json` per game first, with the example rule. Entries beside the code when a second game shows which rules are the chassis's. |
| 7 | **T4's gate reads "the reference pilot" a phase before one exists.** The 20 to 80% use share will measure an unfitted bot. In the first game the search played none of ten Habits it drew, and that was the bot, not the cards. | 2.1 (T4) | The share comes from the four model players. The bots' share is printed beside it. |
| 8 | **The client half of the mechanic contract is one sentence.** "One component per module, with its own staging gestures" stands for the largest rules-shaped part of the client. Nothing says how the input tests or the lockstep browser test drive a gesture they have never seen. | A.2 | Add to the contract: a table from each mechanic action to the gesture that makes it. The input tests and `pnpm full` read the table. |
| 9 | **Every change is confirmed under two players.** That doubles the confirm bill of section 2.2. | 3.6 step 5 | The rung below confirms once, at the end of a stage. |

What the session still does by hand: `next`, emit, launch and `stage end` for
each stage, "judges a picture when a looker is split" (1.5), and everything in
the pipeline list.

Cut: rule entries before the second game, the second skin in the slice, the
redrawn toy, test 6's win rate, audio tools moved out of the client.

Keep, and graft into the base: the manifest that leaves noir where it is,
content as TypeScript with `checkGame` returning faults, `yard status --for`
with results stale by commit, the degraded mode, the `no-game-import` and
`secrets` lints, the leaf rewritten once (U9 after U6), `safeAcrossStop`, the
architect who turns a set design into typed stubs, and the bold critic's list
going to the lab as "remove this cap and see what breaks".

## 7. Across the three

### 7.1 The base, and why

Pipeline. By this lens it wins on six counts:

| Count | Pipeline | Evals | Generic |
|---|---|---|---|
| A phase budget in hours and a ceiling on every loop | Yes | A count of passes | A count of rounds |
| Measuring as a budgeted job with no agent | Yes, as a rule (decision 11) | A budget in seconds on each check; who runs it is not said | `yard status --run`, one heavy job at a time; no budget |
| What the session runs per stage | One command | Four | Four |
| Stage scripts to keep revivable | Nine fixed shapes, no game in them | One emitted per stage | One emitted per stage |
| The runner tested under failure before a game | A killed session, a killed agent, a leftover process (unit 11) | No | No |
| A schedule made from its own parts | Yes, and it is short | No | No |

Its weak side is the players: it has the hardest gates on the weakest tools.
The grafts below are mostly about that.

### 7.2 What to graft, piece by piece

| Piece | From | Replaces in the base | Why |
|---|---|---|---|
| Verdict states `blind`, `undecided`, `untrusted` | Evals 1.1 | A plain pass or fail | A measure at the ceiling and a measure inside its noise stop being read as results. |
| The certificate keyed to a mechanics hash | Evals 4.3 | The content hash on `strategy.json` | Probes and enemy sizes no longer invalidate the players (4, row 3). |
| Plants, for data, engine and screen checks | Evals 1.6 | "Each lint has a planted-fault test" | The same idea, enforced by the registry. Not for play-level checks (5, row 3). |
| The note sweep | Evals 2.4 | Stale marking and `amend` | The checks say what a note touches. |
| Variants with a unit and a step | Evals 5.3 | "One step up on the swing numbers" | "One beyond" becomes a number. |
| The frozen-pool tripwire | Evals 10.2 | "A second frozen read fails the gate" | It says what happens next. |
| Phase 1 on a throwaway theme | Evals B14 | The dry run on stub agents | The theme phase has never run. Stubs do not paint 80 pictures. |
| The act number in the lab's setup | Evals B5 | Not in unit 4 | Hard's act rules are not applied without it (checked). |
| The manifest; noir stays put | Generic A.4 | Unit 10's move | 4, row 13. |
| `checkGame` and content as TypeScript | Generic A.1 (A3) | The same, said more exactly | `tsc` is the authors' best error list. |
| `yard status --for <stop>` | Generic A.5 | `yard done` | One command for every stop, with results stale by commit. |
| The degraded mode | Generic 3.5, repaired | "Halts for a harness fix" | A run with no stops must end with a game. |
| A fixed toy in the workspace | Generic, split as in 6 row 5 | Toys named in units 10 and 14 to 16 and never said to be kept | Keeps the shared packages from growing back into noir. |
| The slot after the leaf, as a stated rule | Generic U9 | Nothing: units 7 and 15 are already in that order | So the order survives when the units are put on lanes. |
| `secrets`, `no-game-import` | Generic 4.2 | Not in the merge check | The repository is public. |
| Remove-the-cap probes | Generic 4.3 | The `job` field alone | A `job` field passes by being typed. A lab arm with the cap removed is evidence. |

### 7.3 What all three miss

| # | Missed | Evidence | What to add |
|---|---|---|---|
| 1 | **A bill for measuring.** No design sums the runs its targets need or checks a threshold against the seeds it has. | Sections 2.2 and 2.3. | Each target carries its arms, seeds and expected interval. The runner prints the bill and refuses a gate narrower than two intervals. Results are reused across passes when the paths they depend on did not change. |
| 2 | **A go or no-go on the reference player before the build order commits to it.** The crude attempt failed (`--prefer` moved nothing). The lab found the decks; nothing yet drafts them in a run. No design says what the harness does if a week of work does not produce the 15 points. | Audit-players 2.2. | A spike of two days, first, on the build the owner played: the lab, a drafter that drafts toward the lab's best legal decks (no fit), a leaf with turns left. If Hard's reach-the-final-boss rate does not rise by 15 points, the degraded mode is the plan, not the fallback. |
| 3 | **Load the harness does not control.** | 54, then 37, on 16 cores today (checked). About 240 during the tools audit. The mid-check's notes: "Load 77-185 on 16 cores (other projects)". | Budgets in CPU seconds or scaled by `pnpm bench`. Tripwires on the harness's own process tree. One machine-wide worker count inside the sim pool. |
| 4 | **A hosted workflow runs on every push.** `.github/workflows/yard.yml` triggers on any push that touches `yard/**` or `docs/yard/**` (checked). All three push after every stage: over 100 hosted runs a game. The owner: "We're not going to use those." | L94 and its open point. | Ask once, at the first stop. Until answered, the merge tool's pushes skip hosted CI. |
| 5 | **The Codex plan is filled by play, not pictures.** The research brief put 1,000 images at 14 to 20% of a week, and one Act 1 playtest run at 0.5 to 1.2% on the cheaper model and 2 to 5% on the stronger. A three-act run is about five times an Act 1 run. A dozen Codex whole runs are then 30 to 70% of a week on the cheaper model. | `research/gap-chatgpt-quota-budget.md` (checked). | A counter for Codex runs beside the image counter. Codex seats play the lab and single acts. |
| 6 | **Whole runs are the only unit of model play.** A run started at Act N from a given build does not exist: the run setup takes a deck, health, relics and flags, not an act or a day (`core/src/run/new-run.ts:36`, checked). The players audit lists it as missing. No build order has it. | Audit-players 3, row J. | Add it. Then a model expert plays one act or one boss with a searched deck: 30 to 150 actions, not 800. Later acts are tuned without replaying Act 1. |
| 7 | **The proof for the big refactors cannot pass as built.** The trace digest hashes every decision key, the search's values, every event and the whole final state (`sim/src/trace.ts:80-87`, checked). Drunk and the case track are fields of that state. Moving them behind a slot changes the digest by definition. "The frames draw the same" has no instrument either: frames are saves with a schema and a content hash, and nothing in the client compares pictures (checked). | Pipeline unit 15, evals B12, generic A6 and U9. | A second digest of behaviour only: the legal actions offered, the action taken, health, the result. A save converter for the 348 recorded frames, and a picture diff, before the refactor starts. |
| 8 | **The disk.** 9.3 GiB free of 926 (checked). The first game's art run is 3.8 GB, one sim output folder 350 MB, a worktree's modules 281 MB. Pipeline budgets 5 GB a game for sim output alone. | | A free-space gate at T0, before every batch and before every sim job. Per-lane worktrees. A budget set from the space that is there. |
| 9 | **What a public repository must not receive.** The owner's messages as typed (pipeline's `inbox/`). Reference images: the first game tracks 50 real cover scans (checked), and a new theme's named style may be a living artist's or another game's. Session replays, if they are kept in the run folder. Also the ignore and LFS rules name `art-runs/yard-noir` only (checked), so a new game's art is ignored by git until `yard new` edits both files. | `.gitignore:123-125`, `.gitattributes:3-7`. | Notes and replays outside git. References kept as a source list and their measures. `yard new` adds the two lines, and its gate checks that a test picture is an LFS pointer. |
| 10 | **Who writes the second game's browser tests.** `pnpm full` clicks noir's acceptance list. `gfx:input` names noir's screens and cards. Generic covers `gfx:input` for the toy. Nobody covers `full`. | Audit-tools section 4. | The gesture table of 6, row 8. The lockstep driver reads it. |
| 11 | **The pilot for a new mechanic is a job, not a line.** The first game's leaf took three passes to learn waves, Habits and drinking, each after a trace showed the gap. The designs give this one sentence: the module "adds its terms through `features`". Nothing sets the weights. | Audit-process 2.5. | A stage in A1: for each mechanic action, a behaviour test that the pilot uses it when it is plainly right, and a weight search on harvested fights (`tune-eval` exists). Budget 6 to 10 hours a game. |
| 12 | **The two scry sentences together.** Each design has an end-of-pile rule (L144) and a twice-played example (L142). The case where they meet is not played: a second scry when the pile is short. The brief's reading is that the discard is shuffled in beneath what is there, so the cards the first scry placed stay on top and the panel shows them with the new ones. A scry that shuffles is also a new way to cycle a small deck. | BRIEF 5.12. | One more example and its frame: scry, then scry again across a shuffle. The loop finder run with it. The bots' model of hidden cards told that a scry can shuffle. |
| 13 | **A hard lint on a figure the research marks as inferred.** The reference growth ratios are tagged inferred, from sample monsters (`research/spire-economy.md:49`, checked). Evals and generic make "within 20%" a failing lint, and all three then ask tuning to size enemies against the reference player. The owner: a reference is read for its reasons (L80). | Evals 1.3, generic 4.2, pipeline 4.2. | The ratio sets the draft numbers and is reported. `never built` is the gate. |
| 14 | **Lints that pass by typing.** `job` on a cap, a "breaks the constraint" tag on a relic, a hint that "names something the encounter needs". The agent that is checked writes the field that is read. | All three, the bold and mechanic lints. | Each gets a computed twin or a reader: the lab arm with the cap removed, a relic's effect paths against the mechanic's tuning paths, a reader on the hint. |
| 15 | **Pushes to a trunk other work also pushes to.** The merge lock is local. | The repository has other sessions. | `stage end` fetches, merges and retries. A rejected push is not a failed stage. |

### 7.4 What to cut everywhere

| Cut | Why |
|---|---|
| Whole-run forced arms for single cards | Blind in the audit; 24,000 to 60,000 runs. |
| Every pair by enumeration | Blunt at 12 fights. About 30 hours on 8 workers at a sample that can see (estimate: 4,950 pairs at 200 fights). Tags pick the candidates. |
| The regret test against a deeper search | The deeper search is not better. |
| Whole runs through a browser by a model | Hours each, in series. |
| Sameness against earlier games | There is one earlier game. A referee who has read it is enough for the second. |
| Luck's share of variance at every round | 1,600 runs a reading. Once, at the last. |
| A fit as the first drafter | Draft toward searched decks first. Fit later, if it beats that. |

## 8. What the coordinating session still does by hand, in any of the three

| By hand | How often | Could a tool take it |
|---|---|---|
| Launch each workflow and each job, and run the next command when one returns | 100 to 200 times a game | No. Only a session can launch a workflow. Keep it to one command (pipeline). |
| Revive agents after an outage | Per outage | The skill does the work. The session must be the one to run it. |
| Read an owner note, restate it, mark it, widen it, bind it | Per burst | No. This is the judgment that stays. |
| Publish a stop page | 3 | Yes, mostly. |
| Break a tie between lookers on a picture | A few times | No. |
| Fix the harness when a hard gate stays red | Unknown | No. This is why the degraded mode matters. |
| Mint and install the LFS write credential, add the art folder to the ignore and LFS rules | Once a game | Yes. Put both in `yard new`. |
| Confirm a deploy with the owner | Once | Stays confirmed. |
| Keep one session alive for 100 hours or more | Always | A run dies with its session. State on disk makes a new session cheap; the stage in flight is revived. |

## 9. How this was checked

| Claim | Where | Result |
|---|---|---|
| Load on this machine | `uptime`, 2026-12-06, twice | 53.8 and 37.4 (one minute), 16 cores |
| Free disk | `df -h` on the data volume | 9.3 GiB free of 926 |
| What the trace gate hashes | `yard-core2`, `packages/sim/src/trace.ts:69-88` | Decision keys, search values, events, the final state, the run's row |
| Mechanic state is in that state | `packages/core/src/state.ts:75`, `:166` | `case`, `drunk` |
| What a frame is | `yard/loops/frames.jsonl` (348 rows) | A save with `schema` and `contentHash` |
| A picture comparison in the client | A search of `client/gfx`, `client/e2e`, `client/src` on `yard-hub` | None |
| Workers a sim takes | `packages/sim/src/pool.ts:37` | Fast cores less 4, per process |
| The lab's setup | `packages/sim/src/bot.ts:377-385` | No act |
| A run started mid-game | `packages/core/src/run/new-run.ts:36-49` | Deck, health, gold, relics, flags, forced rolls. No act, no day. |
| Hue and busyness tools | `art-runs/yard-noir/style/B3/scripts/` | `hue.py`, `measure.py`, `fetch_refs.py`. None in `yard/tools/art`. |
| Reference images | `git ls-files` on that folder's `ref/` | 50 jpg files tracked |
| Ignore and LFS rules | `.gitignore:123-125`, `.gitattributes:3-7` | Name `art-runs/yard-noir` only |
| The hosted workflow | `.github/workflows/yard.yml:8-18` | Runs on push to `yard/**`, `docs/yard/**` |
| Image generation | `yard/notes/art-pulp-generate.notes.md` | 18 to 20 s an image at three at a time. 235 calls, 7 refused by moderation, no usage limit. |
| Model play | `yard-hub`, `yard/notes/tier2-pilot-1.md`, `acts-check.notes.md` | Act 1: Opus 17 to 25 minutes, 96 to 120 calls. Two three-act runs, both lost. |
| Label agreement | `yard-core2`, `yard/notes/tune-fit.notes.md`, sections 1, 2 and 4 | The kept label: 48% over all decisions, 73% where it matters. 15% of decisions separate at 16 shuffles. |
| The plan's cost | `docs/yard/research/gap-chatgpt-quota-budget.md` | Images small; playtest runs fill it |
| The revive skill | The skill's folder and `process/workflow-scripts/prefix.js` | Present, with tests. Not exercised in the first game. |
| The growth data | `docs/yard/research/spire-economy.md:49`, `:160` | Tagged inferred; one range drawn from a subset |
| Checks in the evals catalog | A count of rows in `design-evals.md` 1.3 and 7.3 | 91 rows, 28 of them in `G.bold` and `G.hard`; 22 plants listed |

Not run: any sim, any loop, any browser. Two other runs were measuring on the
machine. Every hour in sections 2 to 6 is an estimate from figures the audits
or the notes measured.
