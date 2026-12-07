# Check of DESIGN.md: the build order and the run with no stops

2026-12-07. An independent check of `DESIGN.md`. The checker wrote none of it.

The lens: is each unit of section 11 small enough to verify, in an order that
works, against the code on the branches; what the first week looks like; which
tripwires a run with no stops still lacks; what to cut so a second game starts
sooner; and whether "run the harness over Four Dollars first" can pass or fail.

**Checked** means the code, the notes or git were opened today (section 8).
**Estimate** means arithmetic from measured figures, shown. Nothing heavy was
run: no sim, no loop, no browser.

## 1. The verdict

The assembly is right: the pipeline's runner, the evals' check layer, the
generic workspace. The order of the player units is right (the lab, then the
go or no-go, then the gates, then the refactors behind a behaviour digest).
Section 10 is the best risk table in the record.

The build order does not stand as written. Seven things stop it:

1. Almost every "Proved by" line says "on 17a6f39b". No tool can run there,
   and after unit 1 trunk no longer holds that content.
2. The proof on Four Dollars cannot fail. A check that misses is re-marked.
3. The benchmark that "outranks every bot" holds no runs. None is recorded.
4. Unit 6's go line and the 25% floor of 5.2 disagree, so "go" has no meaning
   between them.
5. Half of the stage graph runs for the first time inside the unattended
   second game. The failure paths of 2.5 to 2.8 are never exercised at all.
6. The trunk is the branch the public site is built from. Any deploy of the
   site publishes the game mid-run.
7. Unit 13 leaves out the story rewrite, so the first game's grade can only
   be "not done".

Each has a fix that costs hours, not days. With the fixes and the cuts of
section 6 the second game's theme phase can start at about day 7, not day 9
to 15 (estimate, section 4).

## 2. Findings, worst first

### 2.1 Table

| # | Finding | Place | Fix |
|---|---|---|---|
| 1 | **The anchor build cannot be run.** 17a6f39b is on `yard-hub` only. The tools that must run on it are on other branches or not built. After unit 1, trunk's content is not that build. | Units 3, 6, 7, 8, 10, 12; 5.2; 4.4 (C0, C2); 3.8; 8.1 (`fixtures/`) | Unit 1a: the anchor as a game on trunk (2.2). |
| 2 | **The proof cannot fail.** Unit 10: "A row that passes on its fixture is rewritten or re-marked here." The proof: "What the proof does not find is written into section 9 as not caught." Every outcome is a pass. | 11, "The proof"; unit 10; 9 | A floor written before unit 10 runs (section 7). |
| 3 | **No human run is recorded.** The owner's Hard runs were played before the recorder existed. The folder for them is empty. C0, unit 7 and "near the owner" rest on them. | 4.4 (C0); 4.6; unit 7; 5.2; 10 row 1 | 2.3. |
| 4 | **"Go" is not defined.** Unit 6 passes at 15 points more runs reaching the final boss. The shipped expert reaches Act 3 in 16 of 120 and wins 2 of 220. A player that passes unit 6 can still win under 25%, where 5.2 says "the players block". | Unit 6; 5.2 row 1; 4.4 (C3); 2.7 | Three outcomes with numbers (2.4). |
| 5 | **Half the graph first runs in the unattended game.** Unit 11 dry-runs with stub agents. Unit 13 runs F2 to F8. Unit 20 runs the theme phase. Nothing runs A1 to A4, G1 to G5, W1, J1 or F1 before the second game starts with no stops. The stage texts are in no unit. | 11 (units 11, 13, 20; "Before the second game starts"); 8.2 | 2.5. |
| 6 | **The failure paths have no proof.** 0.1 says a run with no stops "is those answers": every ceiling, failed gate and halt. Unit 11's proof kills a session and an agent. It never fails a gate three times, steps back, enters the degraded mode, reaches a bound, or halts. | Unit 11; 2.5 to 2.8 | A scripted registry in the dry run (2.5). |
| 7 | **An unfinished build goes public through someone else's deploy.** "The trunk is `main`", pushed after every stage. `deploy.sh` builds the shelf's games from `origin/main` by default (checked). Four Dollars is on the shelf. | 2.3; F7; 1.1 | A release pin (5, row 1). |
| 8 | **Unit 13 leaves out the story rewrite.** `story-v2/BUILD.md` is 37 units and unbuilt. Story checks 1, 2, 4, 6, 8, 9 and 10 are gates. Unit 13 starts at F2. With those gates red the grade is "not done" by 2.8. | Unit 13; 6.2; 2.8 | The rewrite is stage F1 of unit 13 (section 7). |
| 9 | **Nothing restarts the session.** "A scheduled wake-up runs `advance`", and "only a session can launch a workflow". The design does not say what the wake-up is or who starts a session when one has ended. Unit 11's test restarts it by hand. | 2.8; 10 row 14; unit 11 | 5, row 2. |
| 10 | **Unit 1 is larger than 4 to 8 hours and misses two branches.** 28 files conflict between `yard-core2` and `yard-hub`, 17 between `yard-hub` and `yard-meta`. `yard-screen` and `yard-wiki` each hold 9 commits that are in none of the four named branches. `yard-core2`'s content has no Act 2 folder; `yard-hub`'s has three acts, built on cards `yard-core2` then reworked. | Unit 1 | Name six branches. Budget 8 to 14 hours. Tag the anchor first. The proof adds: no commit of any `yard-*` branch is unreachable from trunk. |
| 11 | **Parts of the design are in no unit.** The certificate's runner, C1's new plants, the flat-game check, the mechanic ablation, the stage texts, the stop page's proof, the bands of 5.2. | 11 against 2.7, 4.4, 5.2, 6.4, 8.2 | 3.2. |
| 12 | **`ledger check` is red from the day it lands.** It is in `pnpm game` and fails when "a bound check does not exist". Unit 2 binds more than 160 rows. Most of their checks arrive in units 3, 9, 10, 12, 18 and 19. Every gameplay stage's loop fails for a week. | 3.8; unit 2; 7.4 | A binding may be `pending: unit N`. The count is printed and must be zero before unit 13. |
| 13 | **The lab's budget is the shell-only figure.** 2.5 gives "about 2 hours on 4 free workers" for a pass at 48 fights and two seeds. That matches the checker's shell-level stages only. The builder's whole pass was 12 thread-hours at 16 fights and one seed. At 48 fights and two seeds it is about 72 thread-hours, before the copies read and the second pilot: 9 hours on 8 workers (estimate). Unit 4's proof needs two such passes. | 2.5; unit 4; A5, F2 | Print the bill for a whole pass in unit 4 and set 2.5 from it. Search stages run on the top claims only. |
| 14 | **A play-level check cannot be direction-tested on `content-probe`.** It has one act, four fights and 14 cards, and plays noir's mechanics (checked). Never-built-loses-by-Act-2, elites by choice, the luck quartiles, growth by act and Regular from Hard have nothing to move there. | 3.3; unit 10 | Direction tests run on Four Dollars at trunk as overrides (enemy health halved must move pace). The probe keeps the lab's tests. |
| 15 | **The lanes of the build share files.** Units 2, 7, 9, 10, 11, 12, 19 and 20 all write `harness/bin/yard.ts`. Unit 11 writes the worker lock inside `packages/sim` while units 4 to 6 work there. 2.3's own rule puts every check file in the harness lane, so units 2, 3, 10 and 12 cannot run "beside" unit 11. | 11, lane paragraph; 2.3 | One file a subcommand under `harness/cmd/`, declared in unit 2. The worker lock is its own first unit in the gameplay lane. |
| 16 | **The second lane stands idle.** After unit 11 the harness lane has nothing until unit 14, which waits for unit 13. Units 12, 14, 16 and 19 need no player and no proof. | 11 | Run them beside units 6 to 10 (section 6). |
| 17 | **Unit 12's fixtures cannot be drawn.** A frame is a save with a schema and a content hash. Trunk refuses saves from before the scry rework (checked, `runlog.notes.md`). The tray frame shows a screen trunk's client no longer has. The save converter is unit 16, after unit 12. | Unit 12; 3.8; unit 16 | Screen checks read frame facts (2.2). |
| 18 | **The grade has no rule for `undecided`.** The anchor's band is read once at 1,000 frozen seeds, about ±3 points (estimate). A reading within 3 points of an edge is undecided. 2.8 says a band "holds" or is "open". | 2.8; 3.6; 2.6 | On the frozen read a core band holds when its value is inside the band. Say so in 2.8. |
| 19 | **The cost tripwire has no number.** "Twice the game's plan" halts a run. No section gives the plan or where a stage's planned hours come from. Half the stages have never run. | 2.5; 2.8; 10 row 13 | The plan is measured: unit 13 and the rehearsal of 2.5 write it. Until then 250† agent-hours a game. |
| 20 | **The held-out players are used twice.** 4.5: they read "the last scorecard, once" and "feed no change". 5.6: they play before and after "once a phase", and the result sets the grade. | 4.5; 5.6 | Breakers play the before-and-after test. Held-out players stay held out. |
| 21 | **A question the owner has answered.** Stop 1 asks "whether hosted CI may run". L94: "We're not going to use those." A workflow still runs on every push that touches `yard/` (checked). | 1.3; 2.3 step 3 | Drop the question. Unit 1 sets that workflow to manual start. |

### 2.2 Finding 1: the anchor

What the design asks to run on 17a6f39b:

| Unit | Runs there | Needs |
|---|---|---|
| 3 | The spike lint and the cap list ("lists the Mean Drunk cap") | The lint library. New. |
| 6 | The drafter, the new leaf, the ladder ("two days, on 17a6f39b") | New, and the lab, which is on `yard-meta`. |
| 7 | Each player kind beside the owner's runs | The run log, which came 12 commits later. |
| 8 | Breakers on that build and two altered copies | The model runner. New. |
| 10 | C2, blind; every fixture | The lab, items 1 to 7. |
| 5.2 | The reference's Hard win rate, the centre of the band | The reference. New. |

What is there (checked):

- 17a6f39b is an ancestor of `yard-hub` and of nothing else. `yard-core2`
  and `yard-meta` left that line about 3,600 lines of content earlier: they
  have no Act 2.
- `yard-core2` reworked the Act 1 cards after it. Mean Drunk's cap is in
  `yard-hub`'s `bruiser.ts` and gone from `yard-core2`'s. So trunk after unit
  1 will not list that cap.
- `yard-hub` changed the engine after it (the scry rework, save schema 10).
  The run log's notes say the owner's saves from that build "need that
  scratch checkout", with the reader's files copied in by hand.
- The discovery tool's check read content 2562539f on `yard-meta`, Act 1
  only. It has never run on the build the owner played.
- 8.1 says fixtures are "commits and stored frames, not copies of the tree".
  A commit is not something a trunk tool can import.

**Fix: unit 1a, 4 to 6 hours, straight after unit 1.**

| Kind of fixture | Form | Proved by |
|---|---|---|
| The anchor game | `yard-hub`'s content at 17a6f39b, kept on trunk as a second game package that compiles against trunk's engine. Tag the commit before unit 1 merges. | The shipped expert, old weights, Hard, three acts, on the anchor: wins and reach inside the interval of the measured 2 of 220 and 71% through Act 1. The engine differences (one-panel scry, the short-pile shuffle) are listed with what each moved. |
| Content states for data lints (lint 22's content, the economy step, rules 86 to 90) | The game exported as JSON at the commit. Lints read a `Game` value, so they read the export. | The export of trunk equals trunk's live `Game`. |
| Screens (the tray, the clipped button, the 87 words) | Frame facts: every control's box, the words, what covers what, what is disabled. The frames runner writes them. Screen checks read them and never a live page. Old screens are stored as facts taken at their commit. | A fact file from trunk gives the same verdicts as the live page. |

"On 17a6f39b" then means "on the anchor game" everywhere in the design.

### 2.3 Finding 3: no human runs

Checked: `playtests/owner-runs` is empty. The run log's notes: "the folder
was empty at 17:07, 19:20 and 19:40". The feasibility study: "your runs were
not found, because none are recorded yet". What is known of the owner on Hard
is two sentences: the second run "died on the final boss ... and it was
close", and later "I finally beat a run".

So today:

- C0 has nothing to set a player beside.
- Unit 7's proof ("each player kind has a recorded rate of reaching each boss
  beside the owner's") waits for the owner to play, in a build order that has
  no place for that.
- "Near the owner" has no number, and with two or three runs it has no
  interval.

Fix:

1. Give the owner something to play at day 2: the play copy with `base`,
   `loose` and `extra loose` from the retune that is running now, marked
   "draft, not measured". This is the first half of unit 9, moved up (section
   6). Every run is recorded. It is also what the owner asked for.
2. Unit 7 is proved on run logs made by a scripted player with a known deck
   and a known result. It does not wait for a person.
3. C0 prints its count. Under five human runs it reports and gates nothing.
4. Until then the owner's words are the datum, as a † line: a reference
   reaches the final boss on Hard on the anchor in at least one run in three.

### 2.4 Finding 4: what "go" means

| Outcome on the anchor | Means | Then |
|---|---|---|
| Under 15 points more reach | No-go | Degraded mode for tuning. The player lane gets one more spike of the same size on a different premise: the untrained model with tools makes the choices between fights, and the search plays the fights. The feasibility study names that model as the default model player, and says the expert's deficit is "mostly in building the deck". The second game's theme phase still starts. Its Act 1 does not start until the second spike reports. |
| C3 passes, Hard wins under 25% | Weak go | The lab and the structure checks gate. No balance number moves. The page says the reference is below the floor. |
| Hard wins 25% or more | Go | Tuning opens. The rate is the band's centre. |

The owner's sentence is the reason for the middle row: "You have to get good
at playing the game." A no-go is the one result the design answers by going
on as if it were planned. It needs a second attempt with a different premise
before a whole game is built untuned.

### 2.5 Findings 5 and 6: the first run of half the graph

What has run under the harness when the second game starts, as written:

| Stages | Run before? |
|---|---|
| T0 to T8 | Once, on a throwaway theme (unit 20). |
| A1 to A4, G1 to G5, W1, J1, F1 | Never. |
| A5, A6, A7 | Only as F2, F3 and F6 on a game that already exists. |
| F2 to F8 | Once (unit 13). |
| A gate red three rounds; a premise attack; a step back; a bound reached; the degraded mode; a halt and its message; the wake-up | Never. |

Fix, in three parts:

1. **The dry run uses a scripted registry.** Stub checks return a planned
   list of verdicts, so the run walks every cell of 2.6, every row of the
   ceilings table, the degraded mode through to a page with the grade
   "complete, untuned", and one halt with its message. Unit 11 passes when
   `journal.jsonl` holds each of those events in order. About 3 hours more.
2. **The story rewrite is F1 of unit 13** (finding 8). That runs `author`,
   `art-batch` and `look-fix` for real, on the first game, with the session
   watching.
3. **A short game through stop 2 replaces the throwaway theme.** One act, 30
   cards, 8 encounters, 40 pictures, drawn stand-ins allowed, default stops
   passed without the owner. It runs A1 to J1 once. Estimate 15 to 25 hours,
   beside unit 13. It also writes the first measured plan in agent-hours
   (finding 19). The stage texts (`stages/*.md`, `head.md`) are a named
   deliverable of this unit and of unit 13.

A stage whose shape and text have never completed under the harness is
marked `first run` in `state.json`. The last page prints the count.

## 3. Unit by unit

### 3.1 Small enough to verify, and in order

| Unit | As written | Verdict |
|---|---|---|
| R1 | 4 to 6 h | Fine. |
| 1 | 4 to 8 h | Too small; two branches missing (finding 10). Waits for the live retune: `yard-core2` holds uncommitted work and 86 commits not yet pushed (checked). |
| 2 | 5 to 8 h | Fine once bindings may be pending (finding 12). It should also declare the `harness/cmd/` layout (finding 15). |
| 3 | 5 to 8 h | Its proof needs the anchor (finding 1). `yard-core2` has already narrowed lint 22; "deleted" is a decision the merge must carry. |
| 4 | 6 to 10 h | Six changes, each with its own proof. Good. The machine time for "two noir seeds" is not in the hours (finding 13). |
| 5 | 3 to 5 h | The proof covers a state a run reached. It does not cover a searched deck entering Act 2: what health, gold, relics, flags and rarity counter it enters with. Add the rule: the reference's median state at that act's start, with the deck swapped. |
| 6 | 15 to 30 h | Right place, right size. Wrong pass line (finding 4). |
| 7 | 3 to 5 h | Cannot pass today (finding 3). |
| 8 | 5 to 8 h | Light. "Interval above zero" on a challenger's whole runs is a dozen paired three-act runs at 1.5 to 3 agent-hours each (`critique-feasible.md` 2.4). Prove it on one act from a given build (unit 5). |
| 9 | 6 to 10 h | Six deliverables, two proved. Split: 9a variants to the browser (day 2), 9b the gates. |
| 10 | 6 to 10 h | Too small. It holds a plant for every check so far (50 to 60, estimate), each "by an agent that did not write the check", the twelve story checks as code, and `story.ts` for Four Dollars written out from `STORY.md` (every case with its facts, people and pictures). 12 to 20 h (estimate). The story checks need no player and can move to the second lane. |
| 11 | 10 to 16 h | Thirteen deliverables and one proof. Split in five: (a) state, graph and `advance` on stubs; (b) lanes, `stage end`, the guard; (c) shapes, briefs, revive, late notes; (d) play copy, reaper, disk floor; (e) intake, the stop page, the wake-up. Each with its own line of proof. |
| 12 | 5 to 8 h | Needs frame facts (finding 17). Cut the motion measures and counted inputs (section 6). |
| 13 | 30 to 60 h | Not specified (section 7). |
| 14 | 2 to 4 h | Should come before unit 11, so the runner is not written against the noir-only seam and then touched again. |
| 15, 16 | 8 to 12, 3 to 5 h | Fine. 16 before 17 is right. |
| 17 | 12 to 20 h | The riskiest refactor, cut to a 14-card probe that plays noir's own mechanics. Cut it to the second game's real mechanic (section 6). |
| 18, 19 | 12 to 20, 6 to 10 h | Fine. 19 can run early. |
| 20 | 6 to 10 h | The throwaway theme covers a fifth of the graph (2.5). |

### 3.2 In the design, in no unit

| Thing | Where the design relies on it | Put it in |
|---|---|---|
| The certificate's runner and `cert.json` | F2's gate; every `untrusted` verdict | Unit 9b |
| C1's new plants: run-level plants, a thinning deck, a mechanic-only line, the sized pair, "the game's own mechanic module" | 4.4 | Cut for now (section 6) |
| The flat-game check | 2.7 step 1 decides the degraded mode | Unit 6. It is needed the day unit 6 says no-go. |
| The mechanic ablation | A5's gate; 10 row 5 | Unit 9b |
| The bands of 5.2 as checks (forced risky against safe, never built, luck by forced key, dead status) | A6, F3, the grade | Unit 9b, each with its bill |
| The fizzle census, the value of the second use | 6.4 | Unit 9b |
| The stage texts and `head.md` | Every stage | Unit 13 and the short game |
| The stop page's parts | "The only thing the owner must read" | Unit 11e, proved on unit 13's page |
| One worker lock for the sim pool, the lab's pool and the test runner | 2.5 | Its own unit, first (5, row 9) |

## 4. The first week

Two lanes at about 19 stage-hours a day, the first game's rate (94 hours in
five days). Estimates from the design's hours, with units 1 and 10 resized.

**As written:**

| Day | Gameplay and checks lane | Harness lane | The owner has |
|---|---|---|---|
| 1 | Waits for the live retune. Unit 1. R1 beside it. | Idle | Nothing new |
| 2 | Units 2, 3 | Unit 11 starts when unit 2 lands | Nothing new. `pnpm game` is red (finding 12). |
| 3 | Units 4, 5 | Unit 11 | Nothing new |
| 4 to 5 | Unit 6 | Unit 11 ends. Idle. | Nothing new |
| 6 | Units 7, 8, 9. Unit 7 cannot pass. | Idle | Loose and extra loose, a week after asking |
| 7 | Units 10, 12 | Idle | |

The table uses the middle of each range. At the end of the week no stage of
any game has run under the harness, unit 13 has not started, and the go or
no-go landed on day 5.

By the design's own hours the path to the second game is the gameplay lane
(63 to 110 hours), then unit 13 (30 to 60), then units 14 to 20 on two lanes
(31 to 51): 6.5 to 12 days. "Six to nine days" needs the low half of every
range. With units 1 and 10 resized and the story rewrite counted in unit 13
it is 9 to 15 days.

**Corrected:**

| Day | Gameplay and checks lane | Second lane | The owner has |
|---|---|---|---|
| 1 | Tag the anchor. Unit 1 on six branches. R1. | The worker lock | |
| 2 | 9a: variants in the browser. 1a: the anchor game. Unit 2. | Unit 14, then 11a | `base`, `loose`, `extra loose` to play, recorded, marked draft |
| 3 | Units 3, 4 | 11b, 11c | |
| 4 to 5 | Units 5, 6 | 11d, 11e. Unit 12 on frame facts. Unit 16. | The go, weak go or no-go, with numbers |
| 6 | Units 7, 8, 9b | Unit 19. The scaffold. The story checks as code. | The first C0 reading, if they played |
| 7 | Unit 10. Unit 13 starts. | The second game's theme phase starts | Stop 1 of the second game at about day 8 |

The second lane's work in this table is 38 to 60 hours (estimate), so it is
the gameplay lane that sets day 7.

## 5. Tripwires a run with no stops still lacks

Section 10 has twenty. These are not among them.

| # | Silent failure | Why nobody notices | Tripwire | Checked |
|---|---|---|---|---|
| 1 | An unfinished build is published | Another session deploys the site for its own reasons. The deploy builds the shelf from `origin/main`. | Each game has a release pin: a commit in `games/<id>/release.json`. The shelf's build reads the pin. Only F7 moves it, after the yes. `stage end` fails if a stage moves it. | `deploy.sh` line 92, `scripts/roguelike/build-yard.sh` |
| 2 | The session ends and the run stops | A wake-up set inside a session ends with it. A cloud task cannot launch a local workflow. | A job on the machine that starts a headless session with one instruction: run `yard advance`. It is system configuration, so it is installed once after the owner's yes, like the hourly guard. Unit 11's test kills the session and touches nothing. | Design 2.1, 2.8 |
| 3 | A gate passes because it looked at nothing | A census over zero enemies, a story check over zero cases, a frame check over an empty frame list. Plants prove a check can fail, not that it saw this game. | Every verdict carries `examined: n`. A check declares its least count from `plan.ts`. Under it the verdict is `fail`. | Design 3.1: the record has no such field |
| 4 | A stage runs for the first time and nobody is there | 2.5 | The `first run` mark and its count on the last page | |
| 5 | `stage end` hangs on a push | The write token for the art store lasts two hours. An expired one loops and neither fails nor ends (the project's `CLAUDE.md`). A run is 100 hours. | `stage end` renews the token before any push that carries pictures, and gives the push a time limit with its own fault code. | `CLAUDE.md`, "Card art via Git LFS" |
| 6 | The disk floor halts every run with art | 14 GiB is free and the volume is 99% full. The first game's art run is 3.8 GB (`critique-feasible.md`), and a picture is held twice, in the tree and in the store. A client build is 45 to 91 MB and 2.4 builds one for every merge. Four worktrees hold 260 to 366 MB of modules each. | T0 computes a disk plan and refuses to start under plan plus floor. Builds are kept for the last stop, the latest, and any commit with a run in progress. | `df`; `du` on the worktrees |
| 7 | An advisory fault is never read | With no stops the three pages are read by nobody until the end. "Raised in Decided in your seat" raises it to an empty seat. | An advisory fault does not block. Leaving one unanswered does: `stage end` fails while a fault has neither a fix nor a `why` judged by an agent that did not build. The guideline stays a guideline. | Design 1.5, 3.2 |
| 8 | Agents fail each other's loops | 2.3 puts parallel units in one tree. An author's `checkGame` or typecheck reads a neighbour's half-written file. | A unit's checks take its declared paths. Only the integrator runs the whole-game check. | Design 2.3, 6.1 |
| 9 | The machine is over its slots with the lock held | The lock is "inside the sim's pool". The lab has its own pool with its own default of 4 workers. The test runner starts its own. | One lock module that both pools and the loops import. | `sim/src/pool.ts`, `discover/src/pool.ts` |
| 10 | A harness fix inside a game loosens a check | T0's failure goes to "a harness fix stage", the one stage that may write check files. | After any `harness:` stage in a game: `selftest` and `backtest` run, and every changed threshold is listed in "Decided in your seat". | Design 2.2 (T0), 3.7 |

## 6. What to cut, so a second game starts sooner

| Cut or move | Why | Saves (estimate) |
|---|---|---|
| **The throwaway theme of unit 20.** The second game's own theme phase is the test, started when units 2, 10, 11, 19 and the scaffold exist, beside unit 13. | The theme phase needs no player and no contract until T4. | 6 to 10 h, and four to six days of waiting |
| **The mechanic contract cut to the probe.** Unit 17 runs after the second game's T3, against its real mechanic and the first game's. | A contract fitted to a 14-card toy is refitted at T4 anyway. The design already lists "how far the mechanic contract stretches" as learned in the second game. | No hours. It removes the rework. |
| **Units 12, 14, 16 and 19 moved beside units 6 to 10.** | The second lane is idle (finding 16). | About two days of calendar |
| **Unit 9 split.** Variants in the browser at day 2. | The owner has waited since 12-06. Their runs are the benchmark the design is missing. | Four days for the owner |
| **C1's new plants** (run-level plants, two new shapes, the sized pair, redrawn for each game). Keep `content-plant` and `content-probe` as they are. | They need a generator for a run layer, which is in no unit. The existing packs passed their check. | 6 to 10 h never budgeted |
| **The dose series**, except on the four core bands of the grade. | Several planted games a check, each a sim job. | 4 to 8 h, and hours of machine time a harness version |
| **Motion measures and counted inputs** in unit 12. | Advisory, and the page already prints "not judged". | 2 to 3 h |
| **C0 as a gate.** It prints its count and reports. | No runs to read (finding 3). | Nothing blocks on the owner |
| **The before-and-after test's effect on the grade.** Breakers play it and it is reported. | "Prefer the earlier one" is taste from readers calibrated only to tell flat from inflated. | Model runs each phase |
| **A build served for every commit.** | Section 5, row 6. | Disk |
| **The question about hosted CI.** | Finding 21. | One of five questions |

Not to cut: unit 6, the anchor, the scripted dry run, units 15 and 18. A
second theme cannot be written without the last two.

## 7. "Run the harness over Four Dollars first": can it pass or fail

No, as written. Five things are missing.

| Missing | Now | Needed |
|---|---|---|
| **A failing outcome** | A miss is re-marked "not caught" (finding 2). | A floor fixed before unit 10 runs. The second game does not start while any of these is uncaught: the Grit card's spend in the top five uses and the worth of an upgrade (C2); both spike checks failing on the anchor; the Mean Drunk cap listed by the ablation; the economy step refused; the scry property failing on the engine before the fix; the tray and the clipped button failing as frame facts; the intake sentence returning a census and no gate. And at least 24† of the 27 "Caught" rows still caught († is the checker's number). |
| **A fixture for every "Caught" row** | 3.8 names ten fixtures. Section 9 has 27 "Caught" rows. | A fixture column in section 9: a commit and a path, or a fact file. A row with none is re-marked before the run, not after. |
| **An answer key for reading 3** | "Every fault of B 5.13 to 5.15 that trunk still has", with five examples. Two of the five are already fixed on `yard-hub`: every card face shows its rarity (4ad9244d) and every enemy shows its pattern (0e571a36). So is resizing (13147d78). | An agent that writes no check lists the faults trunk holds, from the code, after unit 1 and before `yard check` first runs. Reading 3 passes when the punch list holds every line of that key. Faults already fixed are proved on their old commit, under reading 1. |
| **A starting state** | "From trunk as it stands ... then stages F2 to F8." | `state.json` is seeded by running each earlier stage's gate. A red gate is a fix stage, not a stage marked done. The story rewrite is F1 (finding 8); `BUILD.md` is re-pathed from two branches to trunk. Unit 13 is then 60 to 110 hours, not 30 to 60 (estimate: the rewrite is 37 units, 7 of them art batches). |
| **A measure of "with no help"** | None. | Every act of the session outside launch, `advance`, revive and intake is a journal row of kind `by hand`. The proof prints the count. The second game starts with no stops only when the last two phases of unit 13 show none. |

The C2 line "a best three-act build with draw, Grit, multi-hit and Block
together" is in the proof's second reading and marked "not caught today" in
section 9. Keep it out of the floor and print it. It is the owner's hardest
ask, and the page should say each time whether it was met.

The grade is not the proof. If unit 6 ends in a weak go or a no-go, unit 13
ships "complete, untuned" by rule, and the harness is still proved or not by
the five lines above.

## 8. What was opened

| Claim | Where | Result |
|---|---|---|
| Where 17a6f39b sits | `git merge-base --is-ancestor` against each branch | In `yard-hub` only, 47 commits back |
| Content since that commit | `git diff --shortstat` on `content-noir/src` | `yard-hub`: 1 file. `yard-core2`: 52 files, 3,728 lines fewer (no Act 2). `yard-meta`: 40 files, 3,628 fewer. |
| Engine since that commit | The same on `core/src` | `yard-hub`: 14 files, +256 −106 (the scry rework) |
| The Mean Drunk cap | `content-noir/src/cards/bruiser.ts` | Present on `yard-hub`, gone on `yard-core2` |
| Merge conflicts | `git merge-tree`, in pairs | `yard-core2` with `yard-hub`: 28 files, among them `core/src/engine/scry.ts`, `state.ts`, `observe.ts`, `sim/src/turn-search.ts`. `yard-hub` with `yard-meta`: 17. `yard-core2` with `yard-meta`: 1. |
| Branches unit 1 does not name | `git rev-list` | `yard-screen`: 9 commits in none of the four. `yard-wiki`: 9. `yard-acts` and `yard-ux` are inside `yard-hub`. |
| The live retune | `git status` on `yard-core2` | Uncommitted notes for extra loose; 86 commits ahead of its remote |
| Recorded human runs | `yard/playtests/owner-runs`; `runlog.notes.md`; the feasibility study | None |
| Old saves on a new build | `runlog.notes.md`, "Reading the owner's runs" | Refused by content hash; read from a scratch checkout |
| The shipped expert on Hard | `audit-players.md`; the feasibility study | 2 wins in 120, 16 reach Act 3; 2 in 220 |
| The discovery tool's check | `yard-meta`, `notes/discover-verify.md` | Act 1, content 2562539f. Shell-level stages at 16 fights: 80 thread-minutes. The builder's whole pass: 12 thread-hours. |
| `content-probe` | `packages/content-probe/src/index.ts` | 251 lines, enemies of Act 1 only, imports `rules` from `@yard/mechanics` |
| The mechanic contract's file | `packages/core/src/mechanic.ts` on three branches | Does not exist. 6.1 cites the path as if it did. |
| A run's setup | `core/src/run/new-run.ts` | Deck, health, gold, relics, flags, forced rolls. No act. |
| Worker pools | `sim/src/pool.ts`, `discover/src/pool.ts` | Two pools. Defaults: fast cores less 4, and 4. |
| The play server | `tools/play-server/serve.ts` | Serves one folder. By-commit serving is new. |
| What the site's deploy builds | `deploy.sh`, `scripts/roguelike/build-yard.sh` | The roguelikes, from the deploy ref, `origin/main` by default |
| Faults of B 5.13 to 5.15 fixed on `yard-hub` | `git log 17a6f39b..yard-hub` | Rarity on every face, every enemy's pattern, resizing, the clipped control, the one-panel scry |
| The story rewrite | `noir/story-v2/BUILD.md`; a search of `yard-hub`'s content | 37 units, written against two branches. Not built. |
| The hosted workflow | `.github/workflows/yard.yml` | Runs on a push that touches `yard/**` or `docs/yard/**` |
| Disk | `df`, `du` | 14 GiB free, 99% full. Modules 260 to 366 MB a worktree. A client build 45 to 91 MB. |
| The run log's place after 17a6f39b | `git rev-list --count` | 12 commits later (1099c555) |

Not checked: whether the four branches build green once merged; any hour in
sections 3, 4 and 6, which are estimates from the design's own figures and
the notes named above.
