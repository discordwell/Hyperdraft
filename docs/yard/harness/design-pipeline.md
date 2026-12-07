# The harness, designed from the pipeline

2026-12-06. A complete design for the YARD harness: the tools, checks and stage
scripts with which a coordinating session turns one sentence of theme into a
finished roguelike deckbuilder. It starts from the stage graph and works
outward.

Sources: `owner-ledger.md`, `audit-tools.md`, `audit-process.md` and
`audit-players.md` in this folder, and `docs/yard/BRIEF.md` 5.10 to 5.12.
L-numbers and P-numbers are rows of the ledger. A number marked † is a starting
value the first harness run may move, with its reason logged. Every other
number comes from the record.

## 0. The design in one page

| # | Decision |
|---|---|
| 1 | **A stage is small and the graph is data.** One stage is one change and its check: one Workflow run of a few agents, or one measuring job with no agent. The graph lives in `yard/harness/graph.ts`. The coordinating session repeats one command, `pnpm yard advance`, and launches what it prints. |
| 2 | **State is on disk.** `yard/runs/<game>/` holds the run's state, journal, briefs, results, decisions, changes and stop pages. Any stage can be resumed, revived or rerun from it. The session can be compacted or replaced at any time. |
| 3 | **One trunk.** Every stage works in a short-lived worktree made from `main` and ends in a merge made by a tool, behind a gate, followed by a push and a rebuilt play copy. What is tuned is what is played. |
| 4 | **Three stops by default: the theme, Act 1, the finished game.** A stop is a build to play and screens to look at, never a page of questions. `--stops none` writes the same three pages and does not wait. |
| 5 | **A gate is a command that fails.** Hard gates block a merge. Band gates are measured targets; when a loop reaches its ceiling with a band gate open, the run records the gap and goes on. A stop is never held back by tuning. |
| 6 | **Players before numbers.** No balance number is written until the discovery loop passes its acceptance tests on this game's content. Then tuning reads the strongest line on Hard over the whole run, first. Regular is generated from Hard. |
| 7 | **Bold is checked three ways:** structural lints on content data, a census of what the strongest builds do, and model players sent to break the game. A bolder variant ships beside the standard one. |
| 8 | **The ledger drives the briefs.** The ledger is data. Each row names the check, default or brief line that holds it, and a table test fails when one is missing. Stage briefs are generated from it. An owner note becomes a row before it becomes work. |
| 9 | **Text comes from data.** Rules are data first and the rules document is generated. Every behaviour rule has an example the build plays. A mechanic that claims to stack is played twice. |
| 10 | **Paint what is settled.** A style is chosen on composed game screens, measured against real references. People and places are painted after their encounters are staged. |
| 11 | **Measurement is a job, not an agent.** Sims run as budgeted background commands that write result files. Agents read the files. |
| 12 | **The second game gets its own defining mechanic** behind a mechanic slot, and keeps the first game's run layer. |

## 1. Starting a game, the stops, and what the harness decides alone

### 1.1 What the owner types

To the coordinating session, in words:

```
Build a YARD game: <the theme in a sentence>.
Build a YARD game with no stops: <the theme in a sentence>.
```

The session's `yard` skill turns that into:

```
pnpm yard new "<the sentence>"                 # stops: theme, act1, done
pnpm yard new "<the sentence>" --stops none    # fully autonomous
pnpm yard new "<the sentence>" --stops done    # one stop, at the end
```

Anything else the owner says with the theme (a mechanic idea, a reference game,
a number) is taken in as notes (section 2.5) before the first stage starts.

### 1.2 The stops

| Stop | Arrives | The owner is shown | While it waits |
|---|---|---|---|
| 1. The theme | Within 10 hours† of the start | See 1.3 | More probe play on the mechanic's variants, research gaps. No content, no art batch. |
| 2. Act 1 | Within 40 hours† of leaving stop 1 | See 1.3 | The slow discovery passes (pairs, triples, build search), design drafts for Acts 2 and 3, fuzzing and soak. No new art. |
| 3. The finished game | Within 30 hours† of leaving stop 2 | See 1.3 | Nothing. The retro is written. |

Rules for every stop:

- **It arrives on time with something to play.** Tuning loops have ceilings
  (2.2). When a phase's budget runs out, band-gate loops end at their current
  round and their open gates are listed on the page. The play copy is always
  trunk's last green build.
- **The owner plays first and reads second.** The page opens with the play
  links. What the discovery loop found (the strongest cards, the best build) is
  folded shut and marked as spoilers, because the owner said that finding the
  strategy is the fun.
- **Leaving a stop.** Anything the owner says is taken in as notes. "Go" (or
  `pnpm yard go`) releases the next phase. A question with no answer keeps its
  stated default and is not asked again (L63).
- **With `--stops none`** the page is written, the decision log entry "passed
  stop N without the owner" is made, and the next phase starts at once.

A run with no stops still halts for four things: a hard gate that stays red
past its ceiling, a deploy or other confirmed action (L98), a tripwire on the
image plan, the disk or machine load (section 9), and an API that does not come
back after the prefix's probes.

### 1.3 What a stop page holds

Generated by `pnpm yard stop page <n>` into `yard/runs/<game>/stops/<n>/index.html`,
one self-contained file, published by the session as a page.

| Part | Stop 1 | Stop 2 | Stop 3 |
|---|---|---|---|
| Play | The slice: one encounter in the browser, in the chosen style. The mechanic's contested rules as two or three playable variants. The text game on the probe pack. | Act 1 on Hard from the intro through the home and the map to the boss, with real art and sound; Acts 2 and 3 playable rough behind a switch. `standard` and `bolder`. | The whole run, hosted build proven locally. `standard` and `bolder`, plus the asked step and one beyond when a direction is open. |
| Look | Three or four styles, each as composed screens (a fight, the hub, a hand of cards), with their hue and busyness measures. | Contact sheets of every screen. | The same, all acts. The wiki. |
| Read | The premise and the three acts in a few lines. The defining mechanic with one worked encounter. | The wiki's front page. | The wiki and the manual. |
| The change list | n/a | Every change since stop 1 that moved player power or an owner example: what, why, the measurement (L81, L127). | The same, since stop 2. |
| The owner table | Every sentence the owner gave for this game, and every ledger row a stage touched: answered (where), partly (what is missing), contradicted (how), read another way (which way). | The same. | The same. |
| Decided in your seat | Each decision made where the owner would have been asked, with its reason and how to overrule it. Invented targets (4.3), each with its `because`. | The same. | The same. |
| Open gates | Any band gate still open, with the diagnosis and what was tried. | The same. | The same. |
| Questions | At most five, each with the default that stands if unanswered. | Open points only. | None. |
| Spoilers (folded) | What model players found strong in the probe pack. | The card table, the ladder, the best builds, upgrade values. | The same, whole run. |

### 1.4 What the harness decides alone, and how it records why

Everything reversible. The standing answers are the ledger's (section 4 of
`owner-ledger.md`): fan-out, fixing a defect it found, changing an example's
number, cost. The decisions it takes in the owner's seat:

| Decision | What stands in for the owner |
|---|---|
| Story, names, the three acts | Two blind drafts, three judges, a referee (T2). |
| The defining mechanic and its contested rules | Three blind drafts, then each fork played as an override by bots and model players (T3, T5). |
| The art style | Composed screens measured against 40 real references, then three lookers (T6). |
| Every number | The reference player on Hard (section 3). |
| Instruction or example | The mark on the ledger row (L82). When unsure: decide, record which, carry on. |
| Too tight, too safe, too flat | The bold lints, the bold census and the breakers (section 4). |
| Whether its own players are good enough | The acceptance tests (3.3). |
| Whether a screen reads | The first-look reader, a model shown only the frame. |

Records, all in `yard/runs/<game>/`:

| File | One row per | Columns |
|---|---|---|
| `decisions.tsv` | decision | time, stage, kind (owner-seat, design, tuning, taste-proxy), what, why, evidence path, how to overrule |
| `changes.tsv` | change to content or tuning | time, stage, path, before, after, purpose, cause-table path, probe, confirm result, moves player power (up, down, none) |
| `journal.jsonl` | event | real timestamp, stage, event (started, result, gate, merge, note, load sample) |

Still confirmed with the owner in every mode: deploys, DNS and host changes,
deleting data, a force-push to a shared branch, system configuration, hosted
CI, spending outside the ChatGPT plan, a message to anyone outside the run.

## 2. The pipeline

### 2.1 The runner

**Stages and shapes.** A stage is a row in `yard/harness/graph.ts`: its id, its
phase, its lane, what it needs, what it writes, the paths it may edit, its
shape, its roles, its gate, its ceiling, and where a failed gate sends it. A
shape is a Workflow script in `yard/harness/shapes/`. There are nine, and each
starts with the standard prefix of the `revive-workflow-agents` skill and calls
`step()` with stable labels.

| Shape | Agents |
|---|---|
| `solo` | One agent. |
| `several` | N blind drafts ‖ (one by Codex) → judges ‖, one lens each → one synthesis → one referee. |
| `build` | Architect (types and signatures only) → units ‖ → one integrator → an independent verifier who makes deliberate breaks → fix. |
| `author` | Authors ‖ against a typed contract → one integrator → lint fix. |
| `look-fix` | Lookers ‖ who fix nothing → one fixer. Up to 3 rounds. |
| `review` | Area reviewers ‖ and one root-cause investigator; each finding is handed in as a failing test → one fixer. |
| `tune-round` | Two blind diagnoses ‖ → a refuter → one builder who probes and applies → an independent mid-check. |
| `play` | Model players ‖ on the text game or the browser → triage → fix. |
| `art-batch` | Manifest lint → pilot → art gate → batch, three at a time → lookers ‖ → redo, up to 3 rounds → finals. |

A shape script holds no game and no task text. Its arguments are
`{ run, stage, round, roles }`. Each agent's prompt is two lines: read
`worker.md`, then read and do the brief at
`yard/runs/<game>/briefs/<stage>/<role>.md`. Each agent returns the same
schema: `{ report, commit, claims, left, asks, probes_that_failed }`, where
`report` is a file path. Results pass between agents as paths, never as text
cut to a length.

**Briefs are generated.** `pnpm yard brief <stage>` writes each role's brief
from four parts: the standard head (the nine lines every first-game brief had
to repeat, audit-process 3.3), the ledger rows bound to this stage, the paths
of its inputs, and the task text in `yard/harness/stages/<stage>.<role>.md`.
Targets are not written into briefs. A brief points at `targets.json`.

**Jobs.** A measuring stage has no agent. `pnpm yard job <stage>` runs the
sim command with a wall-clock budget and a worker count taken from the slot
file, writes its tables to `yard/out/<game>/<stage>/r<round>/`, and resumes
from what is there. The session starts it as a background command.

**The loop the session runs.** `pnpm yard advance` does five things and is safe
to run at any time:

1. For each running stage whose Workflow run or job has returned: read its
   result files. A `stopped` list or a `failed` journal row prints a revive
   instruction (2.6) and nothing else happens to that stage.
2. Run the stage's gate in its worktree. On a pass: merge to trunk under a
   lock, rerun `pnpm game` (and `pnpm gfx` for a graphics stage) at the merged
   head, push, rebuild the play copy, remove the worktree, reap the stage's
   processes, mark it done. On a fail: write the findings file and follow the
   stage's fail edge.
3. Apply pending owner notes (2.5).
4. Find the ready stages: needs done, lane free, slots free, not held by a
   stop. For each, make the worktree, write the briefs, and print one launch
   line (a shape script with its arguments, or a job command).
5. Write `STATUS.md` and exit with one of: launches printed, waiting, at a
   stop, halted, finished.

The session launches each printed line and runs `advance` again when anything
returns. That is its whole job between stops, besides reading owner notes.

**State on disk.** `yard/runs/<game>/`, tracked in git:

| File or folder | Holds |
|---|---|
| `run.json` | The theme sentence, the stops chosen, the harness version, the trunk. |
| `state.json` | Per stage: status (pending, ready, running, gating, done, failed, stale, held), round, Workflow run id, worktree, merged commit, last progress time. |
| `journal.jsonl`, `decisions.tsv`, `changes.tsv` | Section 1.4. |
| `briefs/`, `results/`, `reports/`, `notes/` | Generated briefs; each agent's result object; reports; one notes file per long agent, appended as it works and read first when it exists (P15). |
| `asks.jsonl` | Requests across lanes (a field the client needs, a picture a case needs). Each is open, closed or declined. A stage's brief lists the open asks addressed to its lane, and its gate fails while one is neither closed nor declined. |
| `inbox/` | Owner notes as typed, dated. |
| `stops/<n>/` | The stop pages. |
| `STATUS.md` | Each stage, its age, its last notes line, what it waits on, machine load, the expected time of the next stop. |

Bulk output (`yard/out/`, sim tables, label caches) is ignored by git, has a
size budget of 5 GB† a game, and is pruned to the last two rounds of each stage
by `stage end`.

**One trunk, three lanes.** Lanes have disjoint paths and meet only through
contract files.

| Lane | Paths | Contract it reads |
|---|---|---|
| gameplay | `yard/packages/{core,mechanics,protocol,sim,players}`, `yard/games/<id>/{bible,content,mechanic,examples}` | `asks.jsonl` |
| graphics | `yard/packages/client`, `yard/games/<id>/{client,art,style,audio}`, `art-runs/<id>/` | The observation types, `loops/frames.jsonl`, the art manifest, `asks.jsonl` |
| words | `yard/packages/wiki`, `yard/games/<id>/wiki` | The content data, the rules data |

A stage's merge is refused when its diff leaves its declared paths, when a
tracked source file shrank by more than half with no stated reason (P11), or
when it touches `yard/harness/` (only `harness:` stages may). The art lane
publishes finals by version (`art-runs/<id>/final/v<n>/`), and a build names
the version it reads.

**The play copy.** Rebuilt from trunk after every merge and served at a fixed
local port. The title screen shows the commit and the variant. Each session is
recorded, and a report key attaches the replay, so an owner bug report carries
the state that produced it. `?variant=<name>` loads a named variant, and the
play page lists every variant side by side (L138).

**Machine.** One slot file for the machine: 8 sim workers†, one browser job,
three image jobs, about 8 web-fetching agents, 16 live agents† across lanes.
Every loop command reaps first and closes in a `finally`. The hourly guard is
installed by `yard new` (after the owner's yes, once per machine). Load is
sampled into the journal with every stage.

### 2.2 Gates, loops, budgets, ceilings

**Two kinds of gate.**

| Kind | What it is | When it fails |
|---|---|---|
| Hard | A command with a yes or no: a loop, a lint, an example, a census, an input test, a first-look read, the acceptance tests of 3.3. | The stage does not merge. It runs its fix loop. Past the ceiling the lane halts and the session is told. |
| Band | A measured target from `targets.json` with a paired interval, on named seeds. | The loop runs another round. At the ceiling the gap is recorded as an open gate, with its diagnosis, and the run goes on. All band gates are read again in F3, the last tuning stage. |

`yard/harness/targets.json` is the one place a target lives. Each entry has the
measure, who it is measured on (player and version, difficulty, acts, seed
pool), the band, its kind, and its source: a ledger row, a datum of the
reference game, or `invented` with a `because`. A game's
`yard/games/<id>/targets.json` may override an entry, with a reason. A result
table that does not carry player, difficulty, acts, seed range and content
commit is rejected by the gate.

**Loops and their ceilings.**

| Loop | Round | Ceiling† | At the ceiling |
|---|---|---|---|
| Fix after a failed hard gate | fix → gate | 3 rounds | Premise attack, then one step back along the fail edge, then halt. |
| Look and fix | lookers → fixer | 3 rounds | Open defects go to the stop page, worst first. A defect that blocks play is a hard gate. |
| Art redo | lookers → redo | 3 rounds, 15% of a batch a round | Amend the style packet. A key still without a picture is drawn in code and listed. |
| Discovery (A5, F2) | lab → claims → refit → tests | 3 rounds | The flat-game check (3.3), then one return to the pool (A2) or a harness fix. |
| Tuning (A6, F3) | measure → diagnose → apply → mid-check | 6 rounds or 15 h in Act 1; 8 rounds or 20 h for the run | Open gates listed. In F3, one more premise attack first. |
| Step back to an earlier stage | | Tuning → the pool: 2. The pool → the mechanic: 1. Anything → the bible: 1 a phase. | Halt. |

**The premise attack.** When two rounds have failed the same gate, the third
round is not another fix. One agent on the strongest model writes down what
both failed rounds assumed and tests that assumption directly with a cheap
probe. In the first game this is the step that would have turned "raise costs
until the number is met" into "why is the game easy" (L66).

**Budgets.** No stage has a token budget (L3). Budgets are wall-clock and
machine:

| Budget | Value† | Held by |
|---|---|---|
| `pnpm game` | 90 s | The loop fails over budget (L86). |
| `pnpm game:soak` | 6 min | The same. |
| `pnpm gfx` | 6 min | The same. |
| A lab pass (values, modes, upgrades) | 60 min at 8 workers | The job's budget. |
| A fit round | 35 min | Below 60% split-half agreement the fit is not used (L89). |
| An agent stage | 90 min expected | Not a kill switch. Past 3 hours `STATUS.md` flags it. A quiet agent is never stopped for being quiet. |
| Phases | Theme 10 h, Act 1 40 h, Finish 30 h | Band-gate loops end at their current round when the phase budget is spent. |
| Images | 800 a game | The art tool counts them. |

### 2.3 The stage graph

`→` needs the stage before it. Lanes side by side run in parallel.

```
THEME
  T0 intake → T1 research → T2 story and world ‖ T3 mechanic
                             T3 → T4 mechanic in text → T5 probes
                             T1, T2 → T6 style on composed screens
                             T5, T6 → T7 the slice → T8 stop page
  == STOP 1 ==

ACT 1
  gameplay                         graphics                       words
  A1 rules and engine              G1 cast (needs T6, T2)
  A2 the pool          (A1)        G2 screens on fixtures (A1)
  A3 the acts, rough   (A2)        G3 art batch (A2, A3)          W1 wiki and manual (A2, A3)
  A4 review            (A3)        G4 screens on real content
  A5 get good          (A4)           (G2, G3)
  A6 tune Act 1, Hard  (A5)        G5 audio (A1, T2)
  A7 pilots, breakers  (A6)
                    J1 join (all lanes) → J2 stop page
  == STOP 2 ==

FINISH
  F1 Acts 2 and 3 to full (content ‖ art ‖ screens) → F2 get good again → F3 tune the run on Hard
  F3 → F4 variants ‖ F5 words complete → F6 final integration → F7 shelf → F8 final page and retro
  == STOP 3 ==
```

### 2.4 The stages

Columns: what it needs, what it writes (paths under `yard/games/<id>/` unless
said), who does it (the shape), its gate (H hard, B band), and where a failure
goes after the ceilings of 2.2.

**Theme.**

| Stage | Needs | Writes | Who | Gate | On failure |
|---|---|---|---|---|---|
| T0 intake | The sentence, the ledger, `targets.json` | The game folder from the scaffold, `brief.md` (the asks written down, L1), `yard/runs/<id>/run.json` | The session and `yard new` | H: `pnpm game --game <id>` green on the scaffold's sample pack; `pnpm yard ledger check` | A harness fix stage with a regression test |
| T1 research | `brief.md` | `docs/yard/<id>/research/`: the theme's fiction, the named visual style, any reference the sixteen shared briefs lack. `art-runs/<id>/refs/`: 40 real references with their hue and busyness measures. | Writers ‖, at most 8 fetching, then a verifier per brief | H: every claim has a source; 40 references measured | One round of gap briefs |
| T2 story and world | T1 | `bible/story.md`, `bible/world.json`: a premise in three sentences, three acts each a larger opposition, one spine an act, the cast, the places, a home, a map with districts that each have a character, the services as places, a shop, an intro, and the screen list | `several`: 2 drafts, 3 judges | H: every part present (L14 to L16, L109 to L111); the screen list covers the reference game's screen inventory; the referee's owner table has no "contradicted" row | The synthesis revises twice, then new drafts once |
| T3 mechanic | T2, the mechanic slot's interface | `bible/mechanic.md`, a draft `bible/rules.json`, the forks, the growth systems, the risk resource, the statuses, the archetype tags | `several`: 3 drafts, each with a worked encounter and the slot filled in; judges for choice every hand, buildable in the slot, and bold | H: one defining mechanic that uses the cards and competes with fighting (L17, L18); three or more growth systems (L9); a risk resource whose bill comes later and never costs progress (L29, L62); something pays for variety (L28); relics that break the mechanic's constraint (L21); no countdown (L75) | As T2 |
| T4 mechanic in text | T3 | `mechanic/` (the module behind the slot), a probe pack of 25 cards, 6 enemies and 3 encounters at draft numbers from the reference curve, examples | `build` | H: `pnpm game`; the seven tier 0 properties; an example for every behaviour rule; every deliberate break caught | Back to T3 once |
| T5 probes | T4 | `reports/T5-probes.md`; each fork settled in `rules.json` or kept as a named variant | A job (bots and the lab on the probe pack), then `play`: 4 model experts and 2 first-timers, half of them Codex | H: every fork has a paired interval that excludes zero, or stays as two playable variants. B: at most 3† rule surprises a mechanic a run (L30); a real choice between fighting and the mechanic on at least 30%† of turns | Back to T3 once |
| T6 style | T1, T2 | Three or four style packets in one format, each as three composed screens on the client shell; the measures; the pick | One agent a treatment ‖, a measuring job, 3 lookers (one Codex). About 80 images. | H: red plus orange at most the references' share plus 5 points† (L58); busyness at most the references' 75th percentile† (L57); a looker reads a card's name and cost at hand size. The pick: passes all three, then the lookers' rank, then hue distance from every earlier game. | Amend the packet |
| T7 the slice | T5, T6 | One encounter in the browser: the shell, the mechanic's panel, the skin, about 15 pictures, an intro stub, recorded frames | `build` (panel, skin) then `look-fix` with a first-look reader | H: `pnpm gfx` on the slice's frames; at most 30 words at rest and every intent a glyph and a number (L74); the first-look reader names whose turn it is and what is asked, every time (L100); no control clipped at any supported size (L140) | `look-fix` |
| T8 stop page | All of the above | `stops/1/` | `yard stop page` | H: the page's links resolve and the play copy serves | n/a |

**Act 1.**

| Stage | Needs | Writes | Who | Gate | On failure |
|---|---|---|---|---|---|
| A1 rules and engine | The theme phase, stop 1's notes | The full `bible/rules.json`, the engine change if any, the generated rules document, examples | `build` | H: `pnpm game`; an example for every behaviour rule; every stacking mechanic played twice with the second use adding to the first (L26, L142); every effect that reads the draw pile names what it does at the end of the pile, default shuffle (L144); fuzzing finds no enemy acting on the turn it arrives (L117) | T3 once |
| A2 the pool | A1's vocabulary | About 100 reward cards, 50 to 60 relics, the statuses, the starter deck, archetype tags | `several` (3 set designs; critics for sameness, bold, buildable, true text) then `author` by archetype | H: the content lints of 5.3 with zero faults; the fire census by random and greedy play with nothing unfired (P6) | Critics and a revision, twice |
| A3 the acts, rough | A2 | Act 1's encounters staged in full. Every enemy and boss of all three acts at draft numbers on the growth curve. Acts 2 and 3 as playable rough encounters. The run layer's data. Openings, closings and passages for Act 1. | A designer an act ‖, then `author` | H: the encounter lints of 5.3; whole runs complete for random and greedy on both difficulties (`game:soak`) | A2 once |
| A4 review | A1 to A3 at one frozen commit | Failing tests, then fixes | `review`: five areas and one root-cause investigation of the riskiest claim | H: every handed-in test passes and stays as a regression test (P7) | n/a |
| A5 get good | A4 | `strategy.json`, bound to the content hash; the ladder; the card table; the acceptance report | Section 3.2 | H: acceptance tests 3, 4, 5 and 7 (3.3); split-half label agreement at least 60% (L89) | The flat-game check, then A2 or a harness fix |
| A6 tune Act 1 on Hard | A5 | Content changes on trunk, `changes.tsv`, a cause table a change | `tune-round`, section 3.4 | B, on Hard, the reference player: median 3 turns in ordinary fights, one-turn closes under 5% (L68); ordinary fights clean 15 to 40% with P90 at least 12% of max health (L65); at least one elite taken by choice, and the risky route leaves a better build (L69); the leaving build scored on the rough Acts 2 and 3 (L67); something goes off (L114); no dead status (L116); at most 3 always-picks (L34); a healthy run dies in an ordinary fight at most 1% of the time (L7) | Open gates listed. Final sizes wait for F3. |
| A7 pilots and breakers | A6 | Reports, triage, fixes | `play`, on Hard, text game: 3 breakers, 2 experts, 2 first-timers who read only the front page | H: every defect has a test. B: at least 2 of 3 breakers report "breaking the game a little" and none reports "solved, nothing left to decide"; first-timers at most 2† surprises (L105) | "Solved" or "nothing goes off" sends one round to A2 |
| G1 cast | T6, T2 | Model sheets, one picture a pose, a pilot of 30 on composed screens | `art-batch`, pilot only | H: the art gate (6.3) on the pilot, with at most 25%† rejected | Amend the packet |
| G2 screens on fixtures | A1's observation types, T7 | The fight screen, the mechanic's panel, rewards, the hub (home, map, districts, service buildings, the shop as a scene), the intro, the end screens, every choice panel | Two UI designs (one Codex), a synthesis, `build`, `look-fix` | H: `pnpm gfx` and `gfx:input`: words (L74), clipping (L140), the pending-choice reader (L100), a choice shows all its cards (L141), the upgrade peek on every card view (L118), enter, read, back out, state unchanged (L119), staging unchanged by a choice (L143), nothing counts down (L75) | `look-fix` |
| G3 art batch | A2, A3 staged | The manifest from content, the batch, finals `v1` | `art-batch` | H: every content key has a picture; the art gate; the lookers pass | Redo, then amend |
| G4 screens on real content | G2, G3 | Fixes | `look-fix`: an expert looker, a first-look reader, and a staging looker who says who is where and why in each step's frame (L78) | H: as G2, over the frames of every Act 1 encounter | `look-fix` |
| G5 audio | A1's event list, T2 | The cue table, patches, beds, credits | `solo` and the audio report | H: every event has a cue; loudness, peak and length in range; every bed CC0 with a pinned hash | Fix |
| W1 wiki and manual | A2, A3 | The wiki, the manual, the front page, the glossary map, the starter deck page, the galleries | `solo` then `look-fix` | H: the wiki checks of 5.5 | `look-fix` |
| J1 join | Every lane green | One art top-up, `pnpm full` once, one model pilot on the browser client, the `bolder` variant | Jobs and `look-fix` | H: every loop green at one trunk head; `pnpm full`; the intro's first-look reader says who they are and what they are doing (L109); no process left under the worktrees (L83) | Fix |
| J2 stop page | J1 | `stops/2/` | `yard stop page` | H: as T8 | n/a |

**Finish.**

| Stage | Needs | Writes | Who | Gate | On failure |
|---|---|---|---|---|---|
| F1 Acts 2 and 3 to full | Stop 2's notes, the rough acts | Staged encounters, bosses, story joins, new people; art batch 2 as finals `v2`; screens for what is new | A designer an act, `author`, `art-batch`, `look-fix` | H: A3's and G3's gates over all three acts; `pnpm gfx` on every frame | A2 once |
| F2 get good again | F1 | `strategy.json` for the whole game | As A5, with the lab's gauntlet taken from where the reference player dies in each act | H: tests 3 to 7 on the whole run | As A5 |
| F3 tune the run on Hard | F2 | Final numbers; the Regular table, generated; `changes.tsv` | `tune-round` | B: the targets of 3.4. H: stable, meaning one full pass with an empty change list on confirm seeds, then one read on the frozen seeds (P4). | Open gates listed with what was tried |
| F4 variants | F3 | `variants/bolder.json`; the asked step and one beyond when a direction is open | `solo` and a measuring job | H: every loop green on each variant. B: 4.2. | The variant is dropped and listed |
| F5 words complete | F3 | The wiki and manual, final | `solo` then `look-fix` | H: 5.5; every encounter, and every form of one, has a page that says what selects it (L84) | `look-fix` |
| F6 final integration | F4, F5 | n/a | `pnpm full` once; browser looks at every supported size; `play`: 3 pilots on the browser client who have read only the wiki | H: `pnpm full`; `pnpm yard done` (7.3). B: the pilots finish a run with at most 2† surprises. | Fix |
| F7 shelf | F6 | The shelf registry entry, the hosted build proven in a local container, the deploy prepared | `solo` | H: the container serves the game and each variant, and saves load. The deploy waits for a yes in every mode (L98). | Fix |
| F8 final page and retro | F7 | `stops/3/`, `retro.md`, ledger updates | The session | H: `pnpm yard ledger check` | n/a |

`retro.md` lists every † threshold that moved and why, every decision made in
the owner's seat, every ledger row whose kind is `none`, and each harness
defect found, with the fix or the open item.

### 2.5 An owner note, folded in

The owner's messages arrive in bursts, by voice, with screenshots. The session
does this for each burst, and it is the one judgment that stays with the
session:

1. **Record.** `pnpm yard note add` saves the text as typed, dated, to
   `inbox/`.
2. **Restate.** The session writes back in two or three lines what it
   understood, because dictation garbles names. It does not wait for a reply.
3. **Make rows.** One row a remark: the quote, the rule, the mark (instruction,
   example, owner number, verdict, question), the scope (this game, or every
   game), and the check that will hold it: a lint, an eval with its threshold,
   a gate, a default, a brief line, or `none` with its closest proxy. An owner
   number gets a pinned test and a dated comment (L72, P8). A verdict ("the
   difficulty is well-tuned") becomes an anchor: the measure is recorded on
   that build and later changes are held near it (L121).
4. **Widen.** Each row names the class the remark belongs to, and the check
   covers the class. A remark about one screen is a rule for every screen. A
   remark about one card's cap is a rule for every cap.
5. **Apply.** `pnpm yard note apply` writes the rows to the ledger, appends
   the quote to the game's `brief.md`, and reports what each row touches:

| The stage that owns the touched thing is | What happens |
|---|---|
| Pending | Nothing to do. Its brief is generated at launch and will carry the row. |
| Running, and the note adds to its work | It finishes. An `amend:<stage>` stage follows it with the row. |
| Running, and the note deletes what it is building, or it is generating images | It is stopped at once, through the stop wrapper, which reaps its process tree. Its notes file keeps what it learned. |
| Done | It and what depends on it are marked stale. An `amend` stage makes the change, and the stale gates run again. Finished stages that the change does not touch stay finished. |

6. **A direction makes two builds.** "Tighter", "looser", "bolder", "less
   busy": the harness builds the asked step and one step beyond as two named
   variants, and both are on the play page (L138).

A new check that a note creates must fail on the build the owner was looking
at before it is trusted. That run is its first test.

### 2.6 Resume, revive, rerun

| Case | What happens |
|---|---|
| The session was compacted or replaced | `pnpm yard status`, then `pnpm yard advance`. Nothing is kept in the session's memory that is not in the run folder. |
| A Workflow run returned a `stopped` list, or its journal has `failed` rows | `advance` prints the run id. The session confirms the daemon and the network answer, then follows the `revive-workflow-agents` skill. A stage is never retried with a fresh agent, and a run with several units is never resumed by run id. |
| A job died | It is started again and continues from its output folder. |
| A stage must be done again | `pnpm yard stage reset <stage>` marks it and its dependents stale. Its earlier outputs stay, by round. |
| The machine restarted | The guard reaps leftovers. `advance` rebuilds the play copy from trunk. |

`stage start` and `stage end` converge: run twice, they leave the same
worktree, the same merge and the same state.

## 3. The players and the self-evals

### 3.1 The rule

No balance number is trusted until the harness plays this game well. "Well" is
the acceptance tests of 3.3, not a win rate on an easy act. The player that
passes them is the **reference player**: the top rung of the ladder for the
current content, named with its version and the content hash in every table.

### 3.2 How the harness gets good at a game nobody has played

Stage A5, and F2 for the whole run. Costs are audit-players' measurements on
this machine at 8 workers.

| Step | Tool | What it finds | Cost |
|---|---|---|---|
| 1. A baseline | `yard ladder`: random, greedy, the one-turn search with a generic leaf | Whether the game can be played at all, and where the baseline dies. Those fights become the lab's gauntlet. | 25 min |
| 2. The deck lab | `yard lab`: a fixed deck into fixed elite and boss fights on Hard, the same shuffles for every deck | The instrument for every step below. | 35 thread-seconds a deck |
| 3. Values | `yard lab values`: each card in for a filler and out of a strong deck; each card with one mode switched off; each upgrade removed from a strong deck; each relic on and off | A value for every card in a weak deck and a strong one, the mode that carries each card, what an upgrade and a relic are worth in one unit. A card worth far more in the strong deck is a build-around. | About 1 h |
| 4. Combinations | `yard lab pairs`, `yard lab search`: every pair, triples among the top 30, then a search over 20 to 25 card decks by successive halving, limited to decks a run can draft. Measured on damage a turn and turns to win as well as wins, because wins saturate. | Synergy, the strongest decks the pool allows, and how far the best deck sits above the median. | About 4 h |
| 5. Mechanic archetypes | `yard runs --tags`: a drafter told to take enough of one or two mechanic tags (scaling source, multi-hit, draw, block, status, energy) read from card data | Which packages carry a whole run on Hard. | About 4 h |
| 6. Model experts | `play`: 2 Claude and 2 Codex players read the rules and the pool, play the text game on Hard, and file claims in a fixed form: a deck or package, a rule for playing it, the fights it should win | What search does not propose: a way to use a card, a plan for a boss. | About an agent-hour a run |
| 7. Claims tested | `yard lab claims` | A claim that holds on held-out shuffles is kept, with its helper rule. The count kept against the count filed is reported. | Seconds a claim |
| 8. The players take the findings | A leaf that prices a status as stacks times the hits still to come times the turns left, with rollouts at elites and bosses. A drafter with the lab's card, pair, mode and upgrade values as features, whose labels are made on Hard and end in the next act's gauntlet. | Multi-turn lines and run decisions that build toward a deck. | A fit round within 35 min |
| 9. The ladder and the tests | `yard ladder`, `yard accept` | The reference player, or a failed gate. | 25 min a rung |

Each pass writes one file, `yard/games/<id>/strategy.json`: card values by
mode, package and pair values, upgrade values, kept claims with their rules,
the ladder. It names the content hash it was made on. The drafter, the leaf,
the model expert's brief and the stop page's card table all read it. An eval
refuses a strategy file whose hash is not the current content's.

When content changes numbers only, steps 2 and 3 run again (an hour). When it
changes a mechanic or adds cards, all nine run again.

### 3.3 The acceptance tests

From audit-players section 4.

| # | Test | Gate on | Pass |
|---|---|---|---|
| 1 | Planted content: a generated pack with hidden answers (a card whose second mode is the card, a pair that multiplies, a three-card engine, a decoy, an upgrade that doubles and one that does nothing, a relic for one build), and a pack of renamed equals | The harness, once a harness version | 5 of 6 plants found, the decoy below the median, nothing above noise in the equal pack. Plants are drawn anew each time. |
| 2 | The owner's findings, blind, on Four Dollars at 17a6f39b with names scrambled | The harness, once a harness version | The spend of the Grit card in the top five mode values; Study above a relic above Rest; a best build with three of draw, Grit, multi-hit and Block; "nothing pops off" reported. |
| 3 | The reference player beats the baseline rung | Each game | 15 points or more on Hard over the whole run (wins, or reaching the final boss), 300 confirm seeds, the interval above zero. |
| 4 | Regret of the fight pilot | Each game | Mean under 1 HP a turn against a search with 16 times its budget; no class of position over 3; 95% of the solved puzzles. |
| 5 | Independent methods agree | Each game | 6 of the top 10 cards shared between any two of: the lab, whole-run arms, kept model claims. Each disagreement is settled by a third measurement. |
| 6 | The ladder is a ladder | Each game | Every rung beats the one below with the interval above zero. Random wins nothing. |
| 7 | Nothing is dead to the players | Each game | The reference player on Hard plays or spends every card, fires every relic, and takes every elite in some share of runs. |

**The flat-game check.** When test 3 fails after three rounds, one question
decides where the run goes. If the best deck the build search finds is less
than 1.3 times† the median deck, and the model experts with the strategy file
do not beat the baseline either, the game has no depth to find. That is a
content finding and goes to A2 with the bold lens (principle 5, L49).
Otherwise the players are at fault, and the run halts for a harness fix.

**When the owner plays.** At a stop the play copy records the owner's runs.
`pnpm yard owner-run` reads them: the deck built, the cards upgraded, the
lines used, how far the run got. Anything the owner did that `strategy.json`
does not hold is a failed gate (L129), becomes a regression case like test 2,
and reopens A5 or F2. If the owner out-plays the reference player, the tuning
done since the last discovery pass is marked stale.

### 3.4 Which numbers wait, and the Hard-first loop

| Number | Starts as | Trusted after |
|---|---|---|
| Effect structures, counts, text | The designers' | The lints. No play needed. |
| Card, relic and status numbers | Draft numbers from the reference curve and the pricing notes | A5 |
| Enemy health and damage by act | The reference game's growth ratios | A6 for Act 1's shape, F3 for final sizes |
| The economy: healing, upgrades a visit, prices, days off | The harness defaults (4 days off an act, L24) | F3, from the lab's upgrade and relic values and whole-run arms on Hard |
| Hard's table | The table being tuned | F3 |
| Regular's table | Not written by hand | Generated from Hard's, every number within 15%† (L132) |
| The newcomer's win rate on Regular | n/a | Reported after F3. Marked uncalibrated until an owner's first runs calibrate it (L43). |
| A variant's numbers | Overrides on the standard table | After the standard passes |

**The tuning round** (`tune-round`, in A6 and F3):

1. **Measure.** A job: the reference player, Hard, the whole run as it stands,
   dev seeds. A measure on which the player survives over 95% cannot show a
   change, so the job moves that measure to where the player loses (later
   acts, the lab's gauntlet) and says so.
2. **Diagnose.** Two agents, blind to each other, one from the tables and one
   from the content. Each finding gets a cause table: what was measured, the
   probe that showed the cause, labelled measured, inferred or guess. A refuter
   then tries to break each cause. A player doing something no competent player
   would is a player defect, fixed in the sim with a behaviour test. The game
   is not tuned around it.
3. **Propose.** Each change states its purpose. The gate refuses these
   purposes: raising the pick rate of another option by lowering player power
   (L128), safety (L125), and offsetting a number elsewhere (L66). A cut must
   show the buff that was tried first (L135).
4. **Probe and apply.** One builder tries each change as an override on paired
   dev seeds and writes it into content only when the interval excludes zero
   (P4, P5, P9). A failed probe is recorded.
5. **Mid-check.** An independent agent re-measures the round's headline claims
   on confirm seeds and reports each one that does not reproduce.

**The order inside tuning**, each step on Hard first: cards and scaling,
statuses, enemy growth by act, the spread and pace of fights, elites and the
risky route, the economy, luck, then Regular, then the lower rungs as checks.

**F3's targets** (the ledger's, all for the reference player on Hard unless
said):

| Target | Band |
|---|---|
| Win rate over the whole run | 25 to 50%† (L131), and within 10 points† of any anchored verdict (L121) |
| Damage a turn at turn 8 against turn 2, a build's best single turn | At least 3 times†; at least half an elite's health† (L114) |
| Winning builds a deck whose boss damage comes from different systems | At least 2† (L122) |
| Each archetype's best build | Inside the Hard band (L25, P3) |
| A deck that never built | Loses by Act 2† (L123) |
| Poor early offers | Win rate at least half† the overall rate (L134) |
| Pure greed | Never beats the reference player's own line on rich starts by more than 10 points†; wins less overall (L71, L134) |
| Skill gap on Regular | The reference player minus the newcomer, at least 40 points† (L49) |
| Always-picks | At most 3† (L34) |
| Each status | A forced-in gain whose interval excludes zero (L116) |

No target sets a pick rate among options (L128).

## 4. Taste without the owner

### 4.1 How each principle is held

| Principle | Brief line | Lint | Eval | Judge |
|---|---|---|---|---|
| 1. Hard, strongest play | Every tuning brief | A result table must name its player and difficulty | F3's targets | n/a |
| 2. Get good first | n/a | The strategy file's hash | Tests 1 to 7 | `owner-run` |
| 3. Explain a number | Tuning briefs | A change with no cause table is refused | The mid-check | The refuter |
| 4. Spread and what is left | n/a | No target is a median alone | L65, L67, L69, L134 | n/a |
| 5. Build bold | Card, relic and enemy briefs | 4.2 | 4.2 | The breakers; the bold critic |
| 6. Buff before you cut | Tuning briefs | Refused purposes | n/a | n/a |
| 7. The asked step and one beyond | Note intake | A direction with one variant is refused | Each variant's gates | n/a |
| 8. It is your game | The row's mark | Owner numbers pinned by tests | n/a | The owner table |
| 9. Theme, mechanic, the rest | Stage order | The bible lints | n/a | The referee |
| 10. Works as written | n/a | Text rendered from data | Examples; the stacking example | The verifier's deliberate breaks |
| 11. The result, not the process | Wiki brief | Process words; 45 words a sentence | The front-page reader | The editor looker |
| 12. Visual, few words | Screen brief | Words at rest; glyph intents | Measured on every frame | The first-look reader |
| 13. A place that makes sense | World brief | The manifest holds the home, map, districts and shop; every encounter has a way in and a way out | n/a | The staging looker |
| 14. Never surprise the player | n/a | Input tests: peek, back out, staging | The arrivals fuzz | The first-look reader |
| 15. The real reference | Research brief | Growth curve; Regular near Hard | Hue and busyness against real references; pace against the reference game | n/a |
| 16. Fast loops, clean machine | The standard head | Loop budgets; path guard | Load in the journal | n/a |

`pnpm yard ledger check` is the table test of L136: every ledger row names a
check, default or brief line that exists in code, or is marked `none` with its
proxy. It runs in `pnpm game`.

### 4.2 Bold

The first game's harness turned caution into a lint. This one does the reverse,
at three levels.

**Structure (lints on content data, no play needed).**

| Lint | Rule |
|---|---|
| A cap names its job | Every cap or condition in card and relic data has a `job` field. An empty job and the job "safety" fail (L125). The play limit a turn stays as the stop for true loops, and the loop finder still runs. |
| A spike an archetype | At least one card whose effect changes every later turn and whose data has no condition (L124). |
| Multipliers that do not name the stat | A scaling stat has at least 4† cards that multiply it through hits, repeats or per-count effects (L35). |
| Engines are listed | Lasting in-fight growth for no energy, every time a card is drawn or spent, is printed for the designers and the lab as a named engine (L120). Not a fault. |
| A summon is lesser | Its health times damage is at most 60%† of its summoner's (L126). |
| Enemies grow | Each act's median enemy is within 20%† of the reference ratio to the act before (L123). |
| A penalty never takes progress | No penalty effect removes progress on the defining mechanic (L62). |

**Play (evals).** The first four rows of F3's targets. Also three swing
numbers from the lab and the ladder, reported at every tuning round: the best
deck's value over the median deck's, the best deck's damage on turn 6 over
turn 2, and the share of the reference player's wins in which that ratio
passed 3.

**Feel (judges).** Three breakers in A7 and F6 each chase the most broken run
they can and report whether it felt like breaking the game a little or like
solving it. The `several` shape for the pool has a critic whose only lens is
bold: which cards a player would call exciting, which strong effects carry a
condition they do not need.

**The asked step and one beyond.** A variant is a file of overrides by path,
`yard/games/<id>/variants/<name>.json`, loaded by the sim, the text game and
the browser alike. A save names its variant. Two rules:

- An owner direction always produces two variants (2.5).
- With no direction given, the harness applies the rule to itself. It ships
  `standard`, tuned to the bands, and `bolder`, one step up on the three swing
  numbers with the luck targets still held. In a run with no stops this is how
  "too safe" gets a second answer that the owner can play.

### 4.3 Targets nobody asked for

The costliest target of the first game (Rest on one day off in five) was
invented by the maintainer and never shown to the owner. So:

- A target whose source is not a ledger row or a datum of the reference game
  is marked `invented`, with a `because`.
- An invented target can be reported. It cannot be a gate, and a change whose
  purpose is to meet one cannot lower player power.
- Every stop page lists the invented targets. `retro.md` lists them again.

The same holds for rules. A ruling written between stages that restricts the
player must cite a ledger row or be logged as invented in `decisions.tsv`.

## 5. Content

### 5.1 Order

Theme and story, then the defining mechanic, then the rules as data, then the
pool (cards, relics, statuses), then enemies and encounters for all three acts
in rough form, then Act 1 in full, then the other acts in full. Numbers come
after the players. Cards and scaling are settled before fight sizes, and fight
sizes before the economy.

### 5.2 Rules and the engine

- **Rules are data first.** `bible/rules.json` is the source: a stable id, the
  sentence a player reads, its kind (definition or behaviour), and the ids of
  its examples. The numbered rules document and the wiki's rules pages are
  generated from it. A behaviour rule with no passing example fails
  `wiki:check`. The first game wrote the bible by hand and parsed it; its
  example cover stopped at 167 of 185.
- **The defining mechanic is a module.** `yard/games/<id>/mechanic/` fills the
  slot: its state, its action payload, its section of the observation, its
  end-of-turn hook, its win check, its text, its features for the players, its
  frame tags. The design stage must fit the slot. Core is changed only when a
  stage shows the slot is too small, and that change is a `harness:` stage.
- **The run layer is reused.** Days, a board of leads with a cap, scarce
  days off, flags. The game renames them through its words table.
- **Statuses and small sets come from content.** A status picks its behaviour
  from a fixed list (adds to damage dealt, multiplies damage taken, cuts damage
  dealt, damage over time, and so on). Archetypes, poses, weapons and art keys
  are the game's lists.
- **Defaults a game inherits:** telegraphed intents (L8), death restarts the
  run (L42), two difficulties (L50), a card reward of 3 or 4 (L6), four days
  off an act (L24), an arriving enemy shows its intent and acts a turn later
  (L117), a choice over several cards is one panel (L141), reading past the end
  of the draw pile shuffles the discard in (L144).

### 5.3 The pool, the enemies, the encounters

Designed by several, built by one contract. Three set designers work blind
(one is Codex). Four critics each hold one lens. One architect writes the
typed contract and vocabulary. Authors fan out by archetype against it. One
integrator joins them.

The content lints are a library, `yard/packages/lints`, that takes a game and
returns a list of faults a generator can read and fix from. Each lint has a
test that it catches a planted fault.

| Catches | Lint or measure |
|---|---|
| Sameness inside the pool | No two cards share an effect structure (L35). Cards whose lab values and usage cannot be told apart are listed as a cluster. |
| Sameness with an earlier game | At most 40%† of cards share an effect structure with a card of any earlier game. |
| Keyword-only design | The multiplier lint of 4.2. |
| Conservatism | The cap, spike and engine lints of 4.2. The share of rare cards whose main effect sits behind a condition is reported against the reference game's. |
| Dead content | The fire census at three levels (P6): random play, greedy play, then the reference player (test 7). A counter the game shows that never moves fails. |
| True loops | The loop finder, with the play limit lifted. |
| Counts | About 100 reward cards, 50 to 60 relics, about 35 authored encounters, 25 enemy types, 3 bosses (L44). Three or more growth systems with content for each (L9). |
| Encounter variety | A shape tag an encounter; at least 5† shapes an act and none above 40%† (L19). |
| Map honesty | Every lead has its kind and a hint that names something the encounter needs (L20). Offers exceed what can be taken (L22). |
| Two ways through | Every ordinary encounter can be finished by fighting alone and by the mechanic alone, and lingering earns nothing (L76). |
| Steps | Every multi-step encounter says "in order" or "together" (L79). Every step names its actor's place, its subject and its bystanders (L78). |
| No clock | No rule fires on an announced turn number, and no element counts down (L75). |
| Story joins | Every encounter has an opening and a closing; every lead has a passage; every how joins every what it can meet, and the joined text renders (L111). |
| Integrity | Every id referenced exists, every flag read has a writer and is reached, no trigger feeds itself. |

### 5.4 Text that stays true

- Card, relic and intent text is rendered from the effects the engine runs.
  Nobody writes it.
- Enemy pages state behaviour as sentences that are checked in simulated
  fights. Odds are rounded. An "always", "first" or "on turn N" sentence needs
  an example (L54).
- A mechanic that claims to stack has an example that uses it twice and shows
  the second use adding to the first, and a recorded frame of the second use
  (L26, L142).
- An owner number has a test that pins every cell and a dated comment (L72).
- Player text carries no dates, no "ruling", "owner", "changed from" or "used
  to", and no rule sentence over 45 words (L102).

### 5.5 The wiki

One generator for every game, `yard/packages/wiki`, with no game in it. The
game supplies data: the glossary map from its words to the genre's (L107), the
"how this differs" page, its examples, and its picture table. It ships inside
the client build and on the shelf.

| Check (`wiki:check`) | From |
|---|---|
| A page for every card, relic, enemy, status, encounter and form, each with its picture; galleries with filters | L51, L84, L101, L104 |
| No keyword, status or card name unlinked; every link resolves; tooltips on hover | L103 |
| A front page of at most 800 words† that says how this game differs; a model player who has read only that plays a run with at most 2† surprises | L105 |
| A starter deck page | L112 |
| No strategy on any page | L51 |
| Card text matches effects one to one; every example passes | L52 |

## 6. Art, audio and the client

### 6.1 What is made for each game, and what is reused

| | Made for each game | Reused |
|---|---|---|
| Art, generated | The style packet, the cast (one picture a pose; the pose list comes from content), card and relic pictures, backgrounds, the home, the map and its districts, the service places, the shop, the intro panels, the shelf cover | `codex_image.py`, matting, finals, the review sheets, the catalog builder |
| Art, drawn in code | The game's symbol glyphs and status chips; the skin's values | Frames, icons, effects, the interface, the skin mechanism and its colour-literal lint |
| Client | The mechanic's panel, the hub's layout data, the skin values, the cast and plate tables (generated from the manifest), the cue table | The shell: session, timeline, stage, layout, shared UI, the fight screen, the run screens as generic scenes (home, map, district, service, shop, reward, intro, end), test hooks, the frames runner |
| Audio | Patches chosen from the shared library with the theme's parameters, a CC0 shortlist, credits | The synth, the downloader with its licence check, the loudness report, the playback engine |

### 6.2 Order and budget

| Step | Stage | Pictures† |
|---|---|---|
| Real references, measured | T1 | 0 (40 collected) |
| Three or four styles on composed screens | T6 | 80 |
| The slice | T7 | 15 |
| Cast sheets and a pilot | G1 | 60 |
| Batch 1: the whole pool and Act 1's people and places, after staging | G3 | 300 |
| One top-up | J1 | 40 |
| Batch 2: Acts 2 and 3, the rest of the hub | F1 | 160 |
| One top-up | F6 | 40 |
| Redo allowance | | 105 |
| **Cap** | | **800** |

At three at a time that is under four hours of generating, and art is never on
the critical path. Images come only through `yard/tools/art/codex_image.py` on
the owner's ChatGPT plan (L37, P14). Art briefs name the existing tools and
forbid new pipelines (P13). The art folder is in Git LFS from the first picture
(L93).

### 6.3 The look checks

`pnpm yard art gate` gives one verdict for a batch. `pnpm gfx` gives one for
the screens.

| Check | On | Pass |
|---|---|---|
| Hue | The style sheet, the cast, composed screens | Share of saturated pixels by hue band against the 40 references; red plus orange at most their share plus 5 points† (L58). No one hue carries both the light and the clothes. |
| Busyness | Composed screens | Edge density in the play area at most the references' 75th percentile† (L57) |
| Legible at size | A card in a hand, an enemy on the stage | A looker reads the name, the cost and the intent from the frame |
| Coverage | The manifest | Every content key has a picture. The home, map, each district, each service and the shop are present (L110). |
| Consistency | Finals | Facing, scale drift, matte faults, within the finals tool's limits |
| Weather | Places | An ambient effect on about one place in five, by flag (L59) |
| Lookers | Review sheets | Each rejection returns the sentence to add to the prompt, so the prompt on record is the one that worked |
| Words at rest | Every recorded frame | At most 30 (L74). Panel titles must justify themselves (L60). |
| Glyphs | Every intent and status | A glyph and a number; a chip with a count under its owner (L74) |
| Clipping | Every screen at every supported size | Every control's box inside the window (L140) |
| First look | The intro, every pending choice, the first turn | A model shown only the frame says who they are, whose turn it is and what is asked (L100, L109). The hand is visible. |
| Staging | Every step's frame | A looker says who is where and why (L78). A proxy: this row of the ledger is `none`. |
| Input | Every card view and every committing action | Peek, back out, staging unchanged (L118, L119, L143) |
| The two controls | End turn, energy | Drawn in the style, not flat (L61). A looker's call. |

Two test loops and one integration, as now: `pnpm game` with no browser,
`pnpm gfx` from recorded frames with no game played, and `pnpm full` once
before stop 2 and once before stop 3 (L86, L87). A stage script may call only
its own lane's loop. The tools' own tests (`tools/art`) join `pnpm gfx`. The
list of known graphics findings that do not fail is capped at 30 entries†, and
each entry expires at the next stop.

### 6.4 Audio

Effects are synthesized and music is CC0 (L47). G5 writes the cue table from
the engine's event types, picks patches from the shared library, and builds a
shortlist by searching CC0 sources for the mood words of the story bible. The
gate is the audio report: every event has a cue, loudness and peak in range,
every bed with a pinned hash and a licence line. Nobody in the harness can
hear. Whether the music suits the game is not judged, and the stop page says
so.

## 7. What is what

### 7.1 Code in the workspace

| Path | What | State |
|---|---|---|
| `yard/packages/core` | Engine, effect interpreter, text from effects, run layer, examples | Exists. Needs the mechanic slot, words as data, content-defined statuses and small sets. |
| `yard/packages/mechanics` | Mechanics shared by games | Exists, holding the first game's. The case track and drinking move to the first game's folder. |
| `yard/packages/lints` | Content lints as a library | New. The logic exists in `content-noir/test`. Lint 22 is deleted. |
| `yard/packages/sim` | Bots, pool, paired A/B, overrides, census, fights, fit | Exists. Every command takes `--game`. Gains `lab`, `values`, `pairs`, `search`, `claims`, `ladder`, `accept`, `plant`. |
| `yard/packages/players` | Session driver, triage, model-player runner | Exists for Codex newcomers. Gains one runner with the model as a parameter, briefs for expert, first-timer and breaker, the claim form. |
| `yard/packages/protocol` | The text game | Exists. Words from the game's table. |
| `yard/packages/wiki` | Generator and checks | Exists; the newest copy is on `yard-wiki`. The first game's examples move out. |
| `yard/packages/client` | The shell | Exists as one noir client. Split into the shell and the game's folder. Gains `?variant=`. |
| `yard/loops` | `game`, `soak`, `frames`, `gfx`, `gfx-input`, `full` | Exist. Take `--game`. |
| `yard/tools/art`, `yard/tools/guard` | Image tool, catalog, finals, review, the guard | Exist. The catalog reads the game's own tables; one packet format; the guard's root is a parameter. |
| `yard/harness/bin/yard.ts` | The `yard` command: `new`, `advance`, `status`, `note`, `go`, `stage`, `gate`, `done`, `job`, `brief`, `stop page`, `play`, `reap`, `ledger check`, `variant`, `owner-run`, `retro` | New |
| `yard/harness/graph.ts` | The stage graph | New |
| `yard/harness/targets.json` | Every target with its source | New. The numbers exist as printed lines and notes. |
| `yard/harness/ledger/rows.json` | The ledger as data | New. Made from `owner-ledger.md`. |
| `yard/harness/reference/` | The reference game's data: fight length, growth by act, damage on its two difficulties, screen inventory, words on a screen | New. The data is in `docs/yard/research`. |
| `yard/harness/scaffold/` | The template for a game folder, with a sample pack | New |
| `yard/games/four-dollars/` | The first game | Exists as `packages/content-noir`, `docs/yard/noir`, and parts of the client, the wiki and `tools/art`. |
| `yard/games/<id>/` | `brief.md`, `bible/`, `content/`, `mechanic/`, `examples/`, `wiki/`, `style/`, `art/`, `client/`, `audio/`, `variants/`, `targets.json`, `strategy.json` | From the scaffold |
| `scripts/roguelike/build-yard.sh` | The shelf build | Exists for one game. Takes a game and a variant. |

### 7.2 Stage scripts, skills, documents

| Path | Kind | What |
|---|---|---|
| `yard/harness/shapes/*.js` | Workflow scripts | The nine shapes of 2.1, each beginning with the standard prefix. Game-free. |
| `yard/harness/stages/<stage>.<role>.md` | Task texts | What each role of each stage is asked. The kept wording of the first game's looks, verifiers and tuning heads lives here. |
| `yard/harness/head.md` | The standard head | Paths and the never-list, workers, loops, seeds, regression tests, notes file, asks, browsers. |
| `.claude/skills/yard/SKILL.md` | Skill | What the coordinating session does: start a game, the `advance` loop, note intake, a stop, revive, what is confirmed. |
| `revive-workflow-agents` | Skill | Exists. Used as it is. |
| `docs/yard/harness/` | Documents | This design, the audits, the process record. The ledger page is rendered from `rows.json`. |
| `docs/yard/research/` | Documents | The sixteen shared briefs. A game adds its own under `docs/yard/<id>/research/`. |
| `yard/runs/<id>/` | State | Section 2.1. |

### 7.3 One command that says a game is done

`pnpm yard done --game <id>` runs every hard gate at trunk's head, reads every
band gate's last result, and walks a completeness census: every content row
has its text, its picture, its wiki page, a fired census line and a recorded
frame; every ledger row has its check; every variant passes its loops; the run
folder has no open ask and no stale stage. It prints one table and exits
non-zero on any hard failure.

## 8. The backtest

For each of the ledger's corrections, the stage and check that would catch it
before the owner did.

**The twelve, by cost.**

| Rank | Correction | Stage | Check | Verdict |
|---|---|---|---|---|
| 1 | Tuning to the wrong player and difficulty | A5, A6, F3 | No tuning before tests 3 to 7. `targets.json` names Hard and the reference player in every entry. A table without its five labels is rejected. A measure at over 95% is moved. "Rest one day in five" and "every case costs health" would be `invented` targets: reportable, never a gate, never a reason to cut. The refused purposes stop the Study cut. | Caught |
| 2 | Self-evals that miss what a good player finds | A5, F2 | The lab and its values, modes and upgrades; the build search; tests 1, 2, 3 and 5. The audit's lab found the Grit card's spend, the worth of upgrades and the owner's deck in under an hour. | Caught. One limit: the lab read Grit with multi-hits as a sum, not a product. The build search and the model experts cover that, unproven. |
| 3 | Conservative design | A2, A6, A7 | The cap, spike, multiplier, summon and growth lints fail the first game's pool as built. The bold census (L114, L122) and the breakers. Lint 22 could not be written: a rule that restricts the player needs a ledger row. | Caught |
| 4 | A clock and a screen of sentences | T5, T7, G2 | Words at rest against the reference game's count fails 87 words on the slice. The countdown lint holds for every later game. | The words: caught. The clock in a first game: not by a check. It was the maintainer's reading of an owner example. The owner table's "read another way" row and a playable slice put it in front of the owner at hour 10 instead of hour 25. In a run with no stops the probes of T5 compare the reading with an alternative, and can pick wrong. |
| 5 | Loops too heavy | Every stage | Two loops with budgets that fail. Jobs with slots. Load in the journal. The whole-game browser test in two places only. | Caught |
| 6 | Art direction and palette | T1, T6 | Hue measured against 40 real references before anything is shown. Styles judged on composed screens. The batch waits for the pilot. | The orange: caught. "I love the vibrancy of B, just less busy": the busyness measure catches part. Which style the owner loves is not caught. Stop 1 shows the screens that let them say it in an hour. |
| 7 | No intro, no home, no map, no story joins | T2, G2, J1 | Now defaults: the world brief, the manifest lint, the story-join lints, the intro's first-look reader. The screen list is checked against the reference game's inventory, which has a map, a shop scene, a rest scene and an opening. | Caught for these. The class "the owner wants something they never described" is not caught. |
| 8 | Interface faults found by play | G2, G4, A1 | The first-look reader on every pending choice. Input tests: peek, back out, staging. Clipping at every size. One panel a choice. The stacking example played twice with its frame. The arrivals fuzz. The end-of-pile lint with shuffle as the default. | Caught for every fault on the list. A fault of a kind nobody has named: partly, by first-timer pilots on the browser client in F6. |
| 9 | The drinking rule built twice | T3, T5 | The penalty lint (L62) fails the first design. A contested rule is an override variant and a probe, not a build in its own worktree. Stop 1 offers the variants to play. | The first design: caught. The owner's own table of numbers: not caught, and cannot be. Its cost falls from a full cycle to one variant file. |
| 10 | A wiki that told its history | W1 | Process words, pictures, links, galleries, the front-page reader. | Caught |
| 11 | Nothing pushed, leftovers on the machine | `stage end` | The merge tool pushes. The stop wrapper reaps. LFS from the first picture. The guard. | Caught |
| 12 | Exact next-move tables | W1 | The enemy page template: rounded odds, a sentence, no diagrams. | Caught |

**What the owner found by playing.**

| Finding | Stage | Check | Verdict |
|---|---|---|---|
| An upgrade's value | A5 | Upgrade values in the lab, in one unit with a relic and a rest | Caught |
| The card spent for Grit | A2, A5 | The engine lint lists it at authoring. The mode table ranks its spend. | Caught |
| The winning deck | A5, F2 | The build search; test 2 holds it as a regression | Caught |
| Caps kept for safety | A2 | The cap lint | Caught |
| Hard never measured | A6, F3 | Hard is the only table that is tuned | Caught |
| Enemies that do not grow | A3, F3 | The growth lint; sizes set against the reference player, not a weak bot | Caught |
| Summons equal to their summoner | A3 | The summon lint | Caught |
| Scry that does not stack, and no shuffle at a small draw pile | A1 | The stacking example played twice with a frame of the second use; the end-of-pile lint | Caught |
| A day off that cannot be looked at first | G2 | The back-out input test | Caught |
| Arrivals that attack at once | A1 | The fuzz | Caught |

**Not caught, plainly.**

| What | Why | The closest thing |
|---|---|---|
| Which style, which mood, "I kinda dig it" | Taste | Stop 1's composed screens. With no stops: the harness's pick, logged with how to overrule it. |
| "The overall difficulty is well-tuned" | A verdict only a person gives | An anchor once given (L121). Before that, the Hard band. |
| The owner's own numbers for a rule | They are the owner's | Playable variants at stop 1. |
| A new game's equivalent of the Heat clock | A wrong reading of a new example | The owner table; the probe against an alternative; the premise attack. |
| Whether a scene makes sense | A judgment | The staging looker. |
| Whether a first-timer wins one run in four | The newcomer player is not calibrated to a person | Reported, and calibrated on the owner's first runs. |
| Whether the music suits the game | Nobody in the harness hears | Loudness and licence only. |
| Whether the game is fun | No measure | The breakers' verdict, the skill gap, the swing numbers, a choice on most turns. |

## 9. Risks in a run with no stops

| Risk | How it goes unnoticed | Tripwire | Then |
|---|---|---|---|
| The reference player is weak and nobody knows | It wins where it is measured | A measure over 95% is moved. Tests 3, 5 and 6. Test 1 on planted content for each harness version. Model experts as a second kind of player. | Tuning does not start. |
| The game is flat and the numbers are fine | Every band passes on a dull pool | The swing numbers; the best deck over the median deck; the breakers; test 3 failing for lack of depth | Back to the pool with the bold lens. |
| Agents satisfy a gate instead of the goal | A check edited, an allow-list grown, a target moved | No game stage may write `yard/harness/`. A game's target override needs a reason and is listed at the stop. The known-findings list is capped and expires. Checks are rerun by `advance`, not reported by the agent. | The merge is refused. |
| Tuning to the seeds | Dev seeds improve, the game does not | Confirm seeds for every claim. The frozen pool is read once a phase, and each read is journalled. | A second frozen read fails the gate. |
| Tuning that circles | Each round undoes the last | `changes.tsv`: a path moved back and forth twice triggers a premise attack. The round ceilings. | Open gate, listed. |
| A wrong reading built deep | Nothing contradicts it | The owner table at every page. Variants for contested rules. Invented rules logged. | It is at least the first thing the owner reads. |
| Lookers share the builder's blind spots | The same model judges its own work | A looker never sees the builder's reasoning. One looker in three is another model. The first-look reader sees only the frame. Measures (hue, words, clipping) need no judgment. | n/a |
| The text game and the browser disagree | Each loop is green alone | `pnpm full` plays in lockstep with a Node copy, twice a game. A model pilot on the browser client at each join. | A hard gate. |
| Stale strategy | Content changed after the discovery pass | The strategy file's content hash | Evals refuse to run. |
| The machine | Slow stages read as weather | Load above the core count for 20 minutes† halts new jobs and lists the top processes. One browser job. The hourly guard. | Halt and report. |
| The disk | Sim output and art grow | The 5 GB budget, pruning at `stage end`, a free-space check before each batch | Halt before the batch. |
| The image plan | Failures read as bad prompts | More than 20%† of requests failing in a batch pauses art | The game goes on with drawn stand-ins, listed. |
| Outages | Agents die in batches | The prefix's probes; `advance` never retries a stopped stage fresh | Revive. |
| A sunk loop | A hard gate that never passes | 3 fix rounds, a premise attack, one step back | Halt and tell the session. |
| The second game is the first one renamed | It passes every check | Cross-game sameness on effect structures; the mechanic judged for difference from every earlier game's glossary | Back to T3. |
| A ledger row with no real check | The row says "lint" and nothing runs | `ledger check` resolves each row to a check that exists and has a planted-fault test | `pnpm game` fails. |
| The harness is wrong about the owner | A threshold marked † is off | `retro.md` lists each † and what the game measured | The owner's first play of the result corrects the default for every later game. |

## 10. The build order

Each unit ends in a check that can fail. The first game is the test bed
throughout: it is fine-tuned through the harness's own Finish phase before the
second game starts.

| # | Unit | Proved by | Before game 2 |
|---|---|---|---|
| 1 | **One trunk.** Merge `yard-core2`, `yard-hub`, `yard-wiki`, `yard-screen` into `main`; re-record the trace and the frames. | Every loop green at one head. The play copy serves three acts with the wiki. | Yes |
| 2 | **The ledger and the targets as data.** `rows.json`, `targets.json` with sources, `ledger check`. Delete lint 22. | The table test fails on a row with a missing check. Every target printed by a sim tool comes from the file. | Yes |
| 3 | **The lints library, with the bold lints.** | Each lint catches a planted fault. Run on the first game at 17a6f39b it reports the Mean Drunk cap, the equal summons and the flat enemy growth. | Yes |
| 4 | **The deck lab, values, modes, upgrades.** | It reproduces audit-players 2.2 on 17a6f39b: the Grit card's spend in the top five mode values, upgrades worth more than any package. | Yes |
| 5 | **Planted content and test 1.** | 5 of 6 plants found, nothing found in the equal pack, on three fresh draws. | Yes |
| 6 | **Pairs, the build search, mechanic-tag archetypes.** | The search's best deck beats every hand-built deck in the lab on held-out shuffles. Test 2 passes blind. | Yes |
| 7 | **The leaf, the drafter, the ladder.** | Tests 3, 4 and 6 on the first game: the reference player beats the shipped expert by 15 points on Hard. | Yes |
| 8 | **The model-player runner.** One runner for Claude and Codex; briefs for expert, first-timer, breaker; the claim form; claims tested in the lab. | Four expert runs on Hard produce claims, and the kept share is reported. Test 5. | Yes |
| 9 | **Balance gates and `yard done`.** | `yard gate` fails on the first game's known gaps (Hard win rate, growth) and passes a planted in-band table. | Yes |
| 10 | **`--game` everywhere, game-owned paths, the games folder.** Move the first game to `yard/games/four-dollars`. | The trace digests are unchanged. A two-card toy game runs every sim command. | Yes |
| 11 | **The runner.** The `yard` command, the graph, generated briefs, the nine shapes with the prefix, the merge tool, the play copy, the slot file, the reaper, `STATUS.md`. | A dry run of the whole graph on the planted pack with stub agents. The session is killed mid-stage and `advance` carries on. One agent is killed and revived by the skill. A stage that leaves a process fails its end. | Yes |
| 12 | **Note intake and variants in the browser.** | A note that touches a pending, a running and a done stage does the three things of 2.5. `loose` and `extra loose` of the first game are both served. | Yes |
| 13 | **Tune the first game through F2 to F8.** | The first game passes `yard done`. The owner plays `standard` and `bolder`. | Yes. This is the harness's own acceptance. |
| 14 | **Words as data; content-defined statuses and small sets.** | The first game renders the same text. A toy game with a fifth status plays. | Yes |
| 15 | **The mechanic slot.** Design first; move the case track and drinking behind it. | The first game's trace digests are unchanged. A toy mechanic with its own state and action plays in the text game. | Yes |
| 16 | **The client shell and the wiki's game data.** | `pnpm gfx` green for the first game on the shell. The toy game shows a fight screen with its own panel. The wiki builds for both. | Yes |
| 17 | **Art from the game's tables; the art gate; hue and busyness against references; the audio picker.** | The first game's catalog regenerates to the same jobs. The gate fails the first game's two discarded palettes and passes the kept one. | Yes |
| 18 | **The scaffold and `yard new`.** | A new game folder passes `pnpm game --game <id>` on its sample pack, and T0's gate. | Yes |
| 19 | **The `yard` skill.** | A fresh session, given only the skill and a theme, reaches T1 on its own. | Yes |

Units 2 to 9 need only unit 1 and are what the first game's fine-tuning needs
now. Units 10 to 12 make the runner. Units 14 to 18 make it general.

**Learned during the second game**, not before it:

- Every † threshold, and the phase budgets.
- How far the mechanic slot stretches. The first new mechanic will show what
  the slot lacks.
- The newcomer player's calibration, from the owner's first runs.
- Whether the lab's gauntlet can be chosen automatically from where the
  baseline dies.
- A run layer behind an interface (a branching map). Deferred until a theme
  asks for one.
- Whether hotspots and occluders can be measured from paintings by an agent
  with an overlay check, as the first game did by hand.

## 11. Where this departs from how the first game was built

| The first game | This design | Why |
|---|---|---|
| A phase was one hand-written script of long stages. Finished results were copied into the next script by hand. | A stage is one small run of a fixed shape. The graph is data and `advance` reads state from disk. | Eight runs were stopped and rewritten to fold in a note. An owner note waited up to 2.2 hours for a stage to return. A workflow agent cannot be sent a message. |
| A branch a run, joined by hand. Five heads held unmerged work. | One trunk. A tool merges, pushes and rebuilds the play copy at every stage end. | The owner played one build while another was tuned. |
| Agents ran the sims inside their stages. Tools printed targets. | Measurement is a job. A gate is a command that fails. | Stages of 6 to 10 hours. No balance number could fail anything. |
| One fitted policy was "the expert". | A discovery loop with acceptance tests, before any number. | Every balance number of four days rested on a player the owner beat in two runs. |
| Regular first, Hard by proportion. | Hard is the table that is tuned. Regular is generated. | L131, L132. |
| Numbers, then cards. Act 1 fine before Acts 2 and 3 existed. | Cards and scaling, then fights, then the economy. All three acts rough before any is tuned. | The card rework was the last stage of five scripts and never ran. Act 1 was never signed off. |
| A stop was a page of five questions. | A stop is a build, screens and variants. Strategy findings are folded shut. | Two of five questions were answered, ten hours later. Every later correction followed something seen or played. |
| A style was picked from sheets, and the batch started at once. People and places were painted before staging. | Styles on composed screens, measured against real references. The batch follows the pilot and the staging. | 162 pictures discarded and six top-ups. |
| The bible was written by hand and parsed. | Rules are data first, and the document is generated. | Rules 86 to 90 promised stacking and did not deliver it; nothing played the mechanic twice. |
| Targets and owner quotes were restated in each brief. | One targets file with sources, one ledger, generated briefs. | A script was rewritten twice before launch. Corrections were missed where the owner had not pointed. |
| A refuter for every review finding. | A finding is a failing test. | 44 refuters, none refuted. |
| Results passed inline, cut to a length. | Results pass as file paths. | Later stages got truncated lists with no sign of the cut. |
| A whole-suite and browser run ended each stage. | A stage runs its lane's loop. The whole-game browser test runs twice a game. | 24 to 164 minutes each time. |
| Caution was a lint. | Bold is a lint, a census and a judge, and a bolder variant ships. | L124, L125. |
| Audio came with the first client. | Audio is its own stage in Act 1, from the event list. | It does not block anything and needs the event list first. |
| The mechanics lived in core's types. | The defining mechanic is a module behind a slot. | A second game with the first game's mechanic renamed is not a second game. |
