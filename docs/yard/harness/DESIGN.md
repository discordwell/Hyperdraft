# The YARD harness: the design it is built from

> **Old.** The stages, gates and readers here are gone (tag `yard-before-out-2`); a game is made by [HOW.md](../HOW.md). The page stays for
> the sections that comments in the code name.

2026-12-07. This is the one design. It replaces `design-pipeline.md` (P),
`design-evals.md` (E) and `design-generic.md` (G) as the thing builders work
from. Those three, the three critiques, the four audits and the ledger were
the record; most are at the tag.

Revised the same day on two independent checks, `DESIGN-check-ledger.md` and
`DESIGN-check-build.md`. Section 12 answers every finding. The build plan is
`BUILD.md`, and unit ids such as Q4 are its.

L and P numbers are rows of `owner-ledger.md`. "B 5.13" is a section of
`docs/yard/BRIEF.md`. A number marked † was proposed by a maintainer, not given
by the owner or read from a reference. "The reference player" is the top rung
of the ladder for the game in hand (section 4). "17a6f39b" is the build of
Four Dollars the owner played on Hard and called well-tuned. No trunk tool can
run a commit, so on the trunk that build exists as **the anchor game**: its
content at that commit, kept as a second game package that compiles against
the trunk's engine (BUILD.md, E2). "On the anchor" always means that package.
A **kept** row is one an agent may not depart from. A **loose** row is a
guideline (1.5).

## 0. The judgment

### 0.1 The base

**The base is the pipeline design's runner. It carries the evals design's check
layer whole. Both stand on the generic design's workspace.**

Two critiques name P as the base and one names E. They do not disagree about
the assembly. The critique that names E says "Replace its 3.1 and 3.3 with P's
section 2". The two that name P say E's check record, trust levels and plants
"drop in as a package under its gates". All three take G's section A as the
workspace. So the ruling is about which document's control flow is kept, and
that is P's: it is the only one that says what happens at every ceiling, every
failed gate and every halt, and a run with no stops is those answers.

How the runner of one carries the check layer of the other:

| In P | Becomes |
|---|---|
| "A gate is a command that fails." | `pnpm yard check --stage <id>` runs the registered checks bound to a stage and writes one verdict file, which `advance` reads. Its answer advises; the one command that holds a stage is `pnpm yard playable` (2.6). |
| A stage row's `gate` field, written as prose | A list of check ids from the registry (section 3). A stage cannot name a check that is not registered, and a check cannot be registered without a plant. |
| Hard gate, band gate | The check's class: `gate`, `band`, or `advisory` (3.2). |
| Pass or fail | Five verdict states. The runner's action for each is one table (2.6). |
| `targets.json` with a source | `targets.ts` with four source classes (3.4). Only two of them may gate. |
| Acceptance tests 1 to 7 | The player certificate (4.4), keyed to a mechanics hash, with the go line on the anchor in front of it and a reading against recorded human runs beside it. |
| "Halts for a harness fix" | The degraded mode (2.7): the run goes on, moves no balance number, and ends with the grade "complete, untuned". |

### 0.2 What is taken from each, piece by piece

| Piece | From | Kept as written, or changed |
|---|---|---|
| `advance`, state in `yard/runs/<game>/`, nine game-free stage shapes, briefs generated from the ledger | P 2.1 | Kept. Worktrees are per lane, not per stage (2.3). |
| Measurement is a budgeted job with no agent | P 0.11 | Kept. Each job prints its bill before it runs (3.6). |
| Loop ceilings with an "at the ceiling" column, bounded steps back, the premise attack | P 2.2 | Kept. Phase budgets are reset from the parts (2.5). |
| A game stage cannot write the harness; `advance` reruns gates itself | P 2.1 | Widened: the guard reads a list of check files wherever they live (3.7). |
| An invented target or rule is reported and cannot gate | P 4.3 | Kept, with a third class for † numbers (3.4). |
| The table for folding in a note | P 2.5 | Stale marking is replaced by E's sweep. A late-notes file is added (1.4). |
| `owner-run`, the flat-game check, spoilers folded shut | P 3.3, 1.2 | `owner-run` reads the run log that now exists and judges by a number (4.6). |
| The check record, five verdict states, five levels of trust, the numbers that wait | E 1.1, 1.2 | Kept. `undecided` on a band narrower than two intervals is a report, not a failure (3.6). |
| A plant for every check, the null pack, `selftest`, `backtest` as a command | E 1.6 | Kept for data, engine and screen checks. A play-level check gets a direction test instead (3.3). Where a correction has a historical state, that state is the plant. |
| Reader calibration on planted frames, one seat of another model family | E 1.6 | Kept. Verdicts are cached by frame hash, outside the graphics loop (7.4). |
| The certificate keyed to a mechanics hash; the challenger | E 4.3 | C4 (regret against a deeper search) and C5 (agreement with whole-run arms) are cut. The challenger plays its own lines (4.5). |
| The proposal gate's refused list | E 4.5 | "Removes power" is computed, not declared (5.4). |
| Power meets power; a direction in its own unit; "not measured" on every page | E 5.2, 5.3, 1.5 | Kept. The ratchet is rewritten (0.3). |
| The manifest; the first game stays where it is | G A.4 | Kept. |
| The mechanic contract with `progress`, `features`, `frameTags`, roles `defining` and `risk` | G A.2 | Kept, with a gesture table for the client half (7.5). |
| A second game that lives in the workspace | G | The rehearsal game (BUILD.md). `content-probe` and `content-plant` exist and stay the lab's own test packs (8.1). |
| `yard status` with results stale by commit; `safeAcrossStop`; the `secrets` and `no-game-import` lints; `checkGame` | G A.5, 1.2, 4.2, A.1 | Kept. |
| The degraded mode | G 3.5 | The idea is kept. Its content is replaced (2.7). |
| The art pick by a blind panel holding the references; the bold critic's list sent to the lab | G 1.4, 4.3 | Kept. |

Cut everywhere, following `critique-feasible.md` 7.4: whole-run forced arms for
single cards, every pair by enumeration, the regret test, whole runs clicked
through a browser by a model, sameness against earlier games as a check, luck's
share of variance at every round, and a fit as the first drafter.

### 0.3 The contradictions inside each design, resolved

| # | Contradiction | Ruling |
|---|---|---|
| 1 | E: a failed certificate ends the run. The owner asked for a complete game. | The certificate blocks tuning. It never blocks building, a stop, or the last page (2.7). |
| 2 | E: the ratchet forbids a fall in a ratio to an elite's health, and "power meets power" raises that health. | The ratchet holds two things only: the share of the reference player's wins that go off, and absolute damage on a fixed gauntlet snapshot. A fall beyond the interval needs a cause table judged by an agent that did not tune. |
| 3 | E: a change is kept only if `hard.leaving-build` "does not fall", and enemy growth lowers it. | The relation is held, not the level: a stronger leaving build scores higher on the next act. |
| 4 | E, P: at most 30 words on "any screen", and the run screens the owner played hold 45 to 115. L111 asks for story text. | One budget per kind of screen in `targets.ts`, each with its source. The fight screen's 30 is the count on the screen the owner accepted (L108), held as an anchor. The exempt kinds are a closed list in the harness. |
| 5 | E: the theme phase gates on a pilot-level check before a pilot exists. | At the theme stage the mechanic's checks are read from model players and reported. A fork an override can carry stays open as a variant until the reference player reads it in Act 1. |
| 6 | E: wiki balance pages from the strategy file; the owner said "You don't need strategy". | No strategy on any wiki page. Findings are folded shut on the stop page. |
| 7 | E: the end-of-pile plant fails a check whose stated condition it meets. | The check is the property, not the field (6.4): an effect that reads N cards sees the lesser of N and the cards in the draw and discard piles together. |
| 8 | P: Hard's band and the anchor are joined by "and". | The anchor is the centre of the band (5.2). An anchor under 25% is a player defect, not a band to move. |
| 9 | P: the phase clock cuts tuning first, and the phases do not fit their own budgets. | Budgets are 14, 55 and 45 hours. With stops, two tuning rounds are guaranteed before a page is written. With no stops there is no phase clock and no hour ceiling on a loop: a loop runs while it makes progress (2.5). |
| 10 | P: the strategy file is bound to the content hash, so every probe makes it stale. | It is bound to the mechanics hash. The certificate also reruns when the Hard win rate or the map of deaths moves by more than 10 points. |
| 11 | P: tests 4 and 5 are hard gates on tools the audit showed blind. | Both are cut. |
| 12 | P: 1.2 runs pairs and the build search while stop 2 waits; 3.2 makes them steps of the gate. | They run while the stop waits. |
| 13 | P: `inbox/` holds the owner's messages as typed in a public repository. | The inbox is outside git. The repository gets rows: the quote about the game, the rule, the holder. |
| 14 | P: a worktree for every stage; 9 GiB of disk is free. | One standing worktree a lane (2.3). |
| 15 | G: the fallback tunes the game to weak model players. | The degraded mode changes no balance number (2.7). |
| 16 | G: readiness asks the top rung to win Hard at 25% on draft numbers. | Readiness has no absolute bar. The band is a tuning target only. |
| 17 | G: `bolder` is the default when the run is alone, on top of every other bold measure. | The game is built bold. `base` carries the bold critic's list once it is measured, and `bold-1` goes one step beyond. No cautious draft ships (5.6). |
| 18 | G: rules generated from the code cannot show the code missed the design. | The design's promises are data rows written at design time (6.4). Rule entries beside the code wait for the second game to show which rules are the chassis's. |
| 19 | G: a mechanic that fails its probe twice ships, flagged. | With no stops a second failure starts one fresh draft panel, then P's bounded step back. |
| 20 | G: a note's default scope is every game. | Scope follows the mark (1.5). |
| 21 | All three: a summon is lesser than its summoner, as a failing lint. | Withdrawn by the owner (B 5.13). It is the test case for 1.5. |

### 0.4 What all three miss, each answered

The three critiques list 46 items between them. Each is answered here by the
section that holds it.

| From | Item | Answer |
|---|---|---|
| backtest 5.3 | The spike lint passes the first game | A spike is defined in data and proved by play. Both must fail on the anchor and pass on two positive controls before either is trusted (5.5). |
| | A cap's `job` is a typed word | No reason is read. A cap is removed by default and comes back only through the proposal gate (5.5). |
| | The proposal gate reads a purpose the proposer writes | Power removal is computed on paired seeds (5.4). |
| | The blind test can pass without draw | C2 requires it: the value of a free draw rises with the copies of the spend-for-Grit card (4.4). |
| | The planted pack plants the first game's answers | Not answered in the first build. Run-level plants need a generator for a run layer, and no unit holds one. The packs stay as they were checked, and the page says what they do not plant (4.4). |
| | A weak reference makes the game easy | The reference is measured on the anchor first. Its rate there is the centre of Four Dollars' band, and the owner's floor of 25% holds for every game (5.2). |
| | "Regular within 15%" has no datum | Research unit R1 looks it up before the tool that uses it (BUILD.md). Until then the step is advisory. |
| | Art checks have ceilings and no floor | A chroma band, a floor on strong colour, and the accepted screens' edge share as an anchor (7.3). |
| | "The systems" are not defined | A system is a damage channel in the damage function (5.5). |
| backtest 5.4 | The right rule, not the working rule | The fizzle census, sibling edges, the value of the second use (6.4). |
| | Reference parity | The parity table, from research unit R1, read at T2 and G2 (6.6). |
| | Window sizes | A named grid, every frame at each size (7.4). |
| | Motion and sound | What can be measured is. The page prints "motion and sound: not judged" (7.4). |
| | A play copy that holds still | Builds are served by commit. A run stays on its build (2.4). |
| | What a variant costs | A variant is numbers and switches on one mechanics hash where it can be; otherwise its own lab pass (5.6). |
| | Where the retune running now goes | Its numbers are draft numbers. They are merged, served to the owner as named tunings marked "draft, not measured" (BUILD.md, V1), then measured at the reference level. |
| | A size for the harness | A size on every unit (BUILD.md). |
| feasible 7.3 | A bill for measuring | Every target declares arms and seeds. The runner prints the bill and will not gate on a band narrower than two intervals (3.6). |
| | A go or no-go on the reference player | Unit Q4 is that spike. It has three outcomes, each with a number (4.4). |
| | Load the harness does not control | Tripwires read the harness's own process tree. Budgets are scaled by the bench, `yard bench` (2.5). |
| | A hosted workflow on every push | The owner has answered: "We're not going to use those." The trunk merge sets the one workflow that fires on a push to manual start. No question is asked (2.3). |
| | The Codex plan is filled by play | A counter for Codex runs beside the image counter. Codex seats play the lab and single acts (4.5). |
| | Whole runs are the only unit of model play | A run can start at Act N from a given build (BUILD.md, Q2). |
| | The refactors' proof cannot pass | A digest of behaviour only, a save converter and a picture diff, built before the refactor (BUILD.md, X2). |
| | The disk | A disk plan at T0, and a free-space gate before every batch and every sim job (2.5). |
| | What a public repository must not receive | Notes and replays outside git. References as a source list and measures. `yard new` adds the ignore and LFS lines (1.4, 7.1). |
| | Who writes the second game's browser tests | The gesture table. The lockstep driver reads it (7.5). |
| | The pilot for a new mechanic is a job | Stage A2, six to ten hours (2.2, 4.1). |
| | The two scry sentences together | One more example and its frame: scry, then scry again across a shuffle (6.4). |
| | A hard lint on an inferred figure | A reference datum tagged inferred sets draft numbers and is reported. It cannot gate (3.4). |
| | Lints that pass by typing | Each typed label has a computed twin or a reader (3.5). |
| | Pushes to a shared trunk | `stage end` fetches, merges and retries. A rejected push is not a failed stage (2.3). |
| autonomy 6.3 | No reading of strength from outside the pilot | Recorded human runs, read with their count. Under ten runs the reading is a report, and the owner's own words are the benchmark (4.6). |
| | The lab scores every line under one pilot | The challenger's line is judged by the challenger's own runs (4.5). |
| | No held-out player | Blind model experts whose results feed no change read the last scorecard once (4.5). |
| | A low win rate is read as a hard game | Below the band, the first stage is a player stage. An easing ledger is kept (5.3). |
| | Many comparisons, one threshold | An error budget per family; a pair counts only when it repeats and beats the null pack's best (3.6). |
| | The feel judges are uncalibrated | The blind paired test (5.6). |
| | No check asks whether the game got better | Once a phase, before and after are played blind by the breakers. It is reported and does not move the grade (5.6). |
| | The mechanic is never tested on the full pool | The ablation in A5 (2.2). |
| | "Finished" has one value | A grade of three values (2.8). |
| | Cost is unbounded where it grows | Agent-hours and model runs are counted against a measured plan. Past twice the plan the owner gets one message. A loop ends when it stops making progress (2.5, 10). |
| | A new theme against an old row | Intake reads the theme against every every-game row (1.5). |
| | Proposed numbers are laundered | The source class `ledger†` (3.4). |
| | Checks count labels the author wrote | Derived shapes, rendered hints, ablations (3.5). |
| | L144 as a property | The fuzz property of 0.3, row 7. The trunk merge takes `yard-hub`'s scry, and this test proves it did. |

### 0.5 What has happened since, and where it lands

| Since the three designs | In this design |
|---|---|
| The strategy-discovery tool (`packages/discover`, `content-plant`, `content-probe` on `yard-meta`). Verdict: ready with limits. | It is the deck lab and the discovery loop. It gates named claims now. Its nine missing things are scheduled (4.2). |
| The run log (`packages/protocol` runlog, `tools/play-server`, `pnpm sim:runlog` on `yard-hub`). The owner's runs are recorded. | Recorded human runs are the benchmark that outranks every bot (4.6). None is recorded yet, so the owner's words are the benchmark until some are. The log is also where a note's plant comes from (1.4). |
| The story rewritten with twelve rules a harness can check (`noir/story-v2/for-the-harness.md`). | Twelve checks on a story's data, before any content is built (6.2). |
| The feasibility study on training a model to play. | The default model player is an untrained model with the engine's tools. Strength work goes into the search's valuation. Reinforcement learning enters only after its pilot (4.5, 4.7). |
| B 5.13: the summons rule withdrawn. "it doesn't have to be a test-enforced rule". | The rule for when a note becomes a check (1.5). |
| B 5.14: "The rules are guidelines, they're not 100%." | A check made from a note is advisory unless the ledger says gate (1.5, 3.2). |
| B 5.14, 5.15: story, pacing, rarity, optional steps, every enemy its own picture and its pattern. | Chassis defaults and checks (6.3, 6.5). |
| The late-notes file. Before it, six runs were stopped and relaunched to fold notes in. | Part of every brief and of `stage end` (1.4). |
| The first game's work is on six branches: the four named, and two more with commits in none of them. | The trunk merge comes first (BUILD.md, wave 0). Everything below is designed against one trunk. |

## 1. The owner

### 1.1 What the owner types

To the coordinating session, in words:

```
Build a YARD game: <the theme in a sentence>.
Build a YARD game with no stops: <the theme in a sentence>.
```

The session's `yard` skill turns that into one command.

| Command | Does |
|---|---|
| `pnpm yard new "<sentence>"` | Starts a game with the three default stops. |
| `pnpm yard new "<sentence>" --stops none` | The same, with no stops. `--stops done` stops only at the end. |
| `pnpm yard go` | Leaves a stop. Unanswered questions take their stated defaults (L63). |
| `pnpm yard note` | Takes in what the owner said, at any time (1.4). |
| `pnpm yard back --to <stage> --note <row>` | The owner's "this is wrong, go back" (1.4): the stage his words bear on is done again, and the stages after it follow. |
| `pnpm yard direction "looser"` | Builds that step and one beyond, both playable (5.6). |
| `pnpm yard status` | What is running, each gate's last result, what is stale, when the next stop is expected. |
| `pnpm yard marks` | Every ledger row with its mark, kept or loose, and its holder. One word changes a mark (1.3). |

Anything said with the theme (a mechanic idea, a reference, a number) goes
through note intake before the first stage starts.

Never asked: whether to fan out, whether an example's number may change,
whether to fix a defect the harness found, anything about token cost. Still
confirmed in every mode: a deploy, DNS and host changes, deleting data, a
force-push to a shared branch, system configuration, hosted CI, spending
outside the ChatGPT plan, a message to anyone outside the run.

Asked once a machine, before the first run with no stops: whether the restart
job may be installed (2.8). It is system configuration. Without it the run
stops when the session ends, and `STATUS.md` says so.

### 1.2 The stops

| Stop | Arrives within | While it waits |
|---|---|---|
| 1. The theme | 14 hours of the start | Stages marked `safeAcrossStop` only: more probe play, research gaps. No content, no art batch. |
| 2. Act 1 | 55 hours of leaving stop 1 | The slow lab passes (pairs among tagged candidates, the build search), drafts for Acts 2 and 3, soak. No new art. |
| 3. The finished game | 45 hours of leaving stop 2 | Nothing. The retro is written. |

- A stop arrives on time with something to play. When a phase's budget runs
  out, band loops end at their current round, after at least two tuning
  rounds, and the open bands head the page.
- The owner plays first and reads second.
- With `--stops none` the same three pages are written, the row "passed stop N
  without the owner" is logged, and the next phase starts at once. There is no
  phase clock and no hour ceiling on a loop (2.5).

### 1.3 What a stop page shows

Written by `pnpm yard stop <n>` to `yard/runs/<game>/stops/<n>/index.html`
and published by the session. The owner plays first and reads second, by eye
(BRIEF 5.4), so the page's first screen holds only what he needs in five
minutes (`harness/stop/first.ts`): the title, the hook and, at the theme, the
villain; the one command and address that play the stop
(`pnpm yard play --game <id>`, then `http://127.0.0.1:4840/`); pictures of the
game as it plays now, at one size; at most six lines of what changed since he
last looked; the five worst things still open in plain words, with no check's
or ask's id (an item that cannot be said without one is folded); and what is
his to decide. It holds at most `stop.first-screen-words` words (300,
`harness/targets.ts` LIMITS). Everything else, the parts below included, is
folded under it, each fold headed by a plain sentence with its count.
`stop.page` (T8, J2, F8) holds the budget, every link inside the page and the
play copy serving. Below the first screen, every page opens on the game's title, its hook
sentence and its villain (the manifest's `title` and `hook`, the bible's
`spine.villain`), and at the theme on the story's one page and the picked
style's composed screens, before anything else (BRIEF 5.17: the story is
decided before anything is built on it; `harness/stop/story.ts`). Then, on
every page, the story as it is told (BRIEF 5.22: "Tell me the story; tell me
the words you're using so I can iterate on it"): the hook, each act under its
card's words, every line in the order a run plays it with who says it, and
each ending, as plain text he writes over, read from the game's bible and the
lines he worded (`bible/owner-words.json`), in the game's own words and with
nothing of the workshop; a speaker the cast does not name is shown by the
words the game gives them (a line's own words for its speaker, the scene's
words over their picture, the game's name for them), else by where they first
speak, and their workshop ids are in the maintainer's part. A game with no lines yet says so in one sentence. A part a game
lacks is said in its place. Then, in this order.

| Part | Theme | Act 1 | Finished |
|---|---|---|---|
| **Play** | One encounter in the browser in the picked style. Each contested rule as two or three playable variants. The text game on the probe pack. | The whole run on Hard: intro, home, map, Act 1 in full, Acts 2 and 3 rough and marked so. `base` and `bold-1`. | The whole run, `base` and `bold-1`, and the asked step and one beyond where a direction is open. The hosted build proven in a local container, at any grade. |
| **Your play** | The balance read of the owner's recorded runs of the game since the stop before (BRIEF 5.23, 5.24; `harness/stop/balance.ts`; `pnpm yard balance --game <id>` prints it the moment he says he played): how far each run got and where it ended; the cards and choices he took most and never; the one line of play that did most of his damage, with its share; how often a foe's move was hidden as he ended his turn, and whether a step of his showed one again (as a foe fell, or with a card tied to it); the strongest test player from each run's own start, chosen by play there and named, with how the other test players did (BRIEF 5.78); what departs from the targets. A reading, never a gate. A record this build cannot replay is said so, with what it says of itself. | The same. | The same. |
| **The grade** | n/a | The grade so far (2.8), the source of each core band, and every open band ranked by how far out it is. | The final grade, first line, with the sources. |
| **Changes** | n/a | Every change since the last stop that moved player power or an owner example, cuts first, each with its reason and measurement (L81, L127). Caps removed and caps kept (5.5). The easing ledger (5.3). | The same. |
| **Read as** | Every row made from an owner sentence since the last stop: the quote, the mark, kept or loose, the holder, this game or every game. One word changes it. | The same. | The same. |
| **Decided in your seat** | Each decision made where the owner would have been asked, with its reason and how to overrule it. Each departure from a kept row, with both variants built. Each default the theme changed. Every `invented` and `ledger†` target beside the value measured. Every threshold a harness stage changed during the run. | The same. | The same. |
| **Look** | Three or four styles as composed screens, with their measures. | Contact sheets of every screen at every size. | The same, all acts. The wiki. |
| **Not measured** | The proxies of 3.8. "Motion and sound: not judged." The rows held by prose alone, with their count. How many human runs the numbers have met. How many stages ran for the first time. "Not built for phones." | The same. | The same. |
| **Questions** | At most five, each with the default that stands. | Open points only. | None. |
| **If something built is wrong** | How "this is wrong, go back" is taken (1.4), and each time since the last stop the owner sent the run back. | The same. | The same. |
| **Spoilers (folded shut)** | What model players found strong in the probe pack. | The card table, the best builds, the ladder, upgrade values. | The same, whole run. |
| **For the maintainer (folded shut)** | What the owner's parts leave out: each read run's id, file, build and seed, the targets by id, the folders read, and the workshop's id of a speaker the story names by place. | The same. | The same. |

A run with no stops ends on the third page. It is the only thing the owner
must read.

**The marks page.** `pnpm yard marks` shows every ledger row once: the quote,
the mark, kept or loose, the holder and the scope, with every-game gates
first. It heads the first page of the acceptance run (BUILD.md), because the
162 existing rows were marked by the same reader that built the summons lint
and pinned the drinking table. After that a row appears under "Read as" only
when it is new or its mark has changed.

### 1.4 How a note reaches the work

The owner's messages arrive in bursts, by voice, with screenshots. Intake is
the one judgment that stays with the coordinating session. It runs on the
strongest model.

1. **Record.** The text as typed goes to the inbox, which is outside git
   (`~/.yard/inbox/<game>/`). The repository never receives raw messages.
2. **Restate.** Two or three lines of what was understood, because dictation
   garbles names. The session does not wait for a reply.
3. **Split and mark.** One row a remark, each with a mark, a binding (kept or
   loose), a holder and a scope (1.5). The mark is judged from the whole
   message. A remark is every game's lesson unless the reading says why it is
   this game's alone.
4. **Bind.** Each row gets its holder by the table in 1.5.
5. **Append to the late-notes file.** `pnpm yard note apply` writes the rows
   to the ledger and appends them to `yard/runs/<game>/late-notes.md`. A row
   held by a check that is not written yet waits on the harness, the one
   writer of checks, and intake files an ask to it; it never waits on the
   game's stage it bears on, which writes no check. Meanwhile it is told, in
   the briefs of the stages its reading names (1.5, "Told while it waits").
6. **Sweep.** Each new or changed check runs over the whole game at trunk,
   now. Where a gate fails, that is a fix item for the lane that owns the
   place. A census makes a list and nothing else: only the instance the owner
   named is fixed.
7. **Prove the check.** A new check must fail on the build the owner was
   looking at. The state comes from the owner's recorded run in the run log.
   Until it fails there it is not trusted.

**The late-notes file.** Every generated brief carries the same three lines:
read `late-notes.md` before you start, at each append to your notes file, and
before you finish; its rows outrank this brief where the two differ. An agent's
result lists each row id it read as `taken` or `not mine`. A stage may read
the file for the last time before a row is written, so a row its result leaves
out is owed by the next round launched after it, a fix round or another
stage. `stage end` fails a round launched after a row was written that returns
without listing it. So a note reaches a running stage without a restart, and a
missed note is red in `advance`, not a silence. A row's cycle is the stages running
when it was written, if each of them listed it, and otherwise the first rounds
launched after it. A row that its whole cycle lists as `not mine`, and that the
sweep placed nowhere, is red in `advance` and goes back to intake. The last
stage does not close while a row is owed: no round is left to read it.

What happens to the stage that owns the touched thing:

| The stage is | What happens |
|---|---|
| Pending | Nothing. Its brief is generated at launch and carries the row. |
| Running | It reads the late-notes file and carries on. |
| Running, and the note deletes what it is building, or it is generating images in a style just dropped | It is stopped at once through the stop wrapper, which reaps its process tree. Its notes file keeps what it learned. |
| Done | The sweep of step 6. Stages the sweep does not touch stay finished. A kept row or a complaint placed on it reaches nobody there: intake prints which done stages it bears on, the earliest of them, and the one command that takes the run back. |

**Back to a done stage.** The owner may say, after playing, that something built is
wrong: "the theme and the look are wrong, the mechanic is right". His words go in
through intake as rows. A done stage reads no new note, so the session then runs
`pnpm yard back --game <id> --to <stages> --note <rows>`, on his word and never
on a stage's: a stage's own step back stays on its fail edge (2.5).

- **Again.** Each stage his words bear on opens a new round. Its brief holds his
  words, the stage's last result as what is being replaced, and what in it he did
  not fault (`--stands`, and whatever his words do not name). A panel draws fresh
  drafts.
- **Following.** Every done or running stage after it opens a round too. Its brief
  holds what changed before it: his rows, and each earlier stage's old result
  beside its new one once that exists. It says: your last result stands as your
  base; change what follows from the change, keep everything else, say what you
  kept and why, and show your gate again. A panel that follows draws no drafts:
  its synthesis seat revises the standing synthesis, and its critics (the judges'
  lenses, seated after it) and its referee read the revision.
- **Kept.** A stage whose result his words say stands is named with `--keep`, and
  then it only follows, even when his words bear on it.
- **Order.** A following stage waits for the stages before it to finish their new
  rounds, as the graph's needs say, and its lanes merge as for any round. The
  stops between are reached again. A stage not yet run is left as it is: its brief
  carries his rows when it launches.
- **A stage caught running.** One his words name to be made again ("again"): its
  workflow's result is not read, what its round left in its lane is committed on
  its branch as that round's, and its next round starts from it. One that only
  follows keeps its round (LN384, 2.5): its result is read and it lands,
  and the round it opens next follows. Before the send-back reworks the client,
  the build as it stands is kept as a play copy when the run keeps none (2.4).
  A step back the runner carried to a stage his send-back moves is closed by it.
- **The record.** The step-back bounds of 2.5 do not bind the owner, and his
  send-back counts against none of them. One journal row (`step-back`, by the
  owner) and one decision say who sent the run back and why. `--dry` prints what
  it would do, stage by stage, and writes nothing. Run twice, the second does
  nothing.
- **Until it is finished.** The run's state holds the send-back while any stage
  it moved is not done. Every round of those stages from the one it opened
  carries his words: a fix round, and a round the runner's own step back opens
  (T4 back to T3, say). Such a round says the stage went round on his words
  already, and its base is the last of those rounds. A stage that follows stays
  following when the runner sends it round, so a kept panel draws no drafts. A
  second send-back before a moved round launches folds its words into that
  round's.

### 1.5 What a note becomes, and how strongly it is held

The first game made one mistake several times: the Heat clock, the fixed tax
on ordinary fights, the Rest quota, the summons lint. Each time an example or
a complaint was built as an enforced rule. The owner on the last: "it doesn't
have to be a test-enforced rule." The opposite mistake has an owner's sentence
too: "Normally when I provide an instruction, there is some reason to follow
it."

So every row answers two separate questions.

- **Binding: may an agent depart from the sentence?** *Kept* means no. *Loose*
  means it is a guideline. The binding is the owner's, read from their words.
- **Holder: what makes sure?** A gate, a band, a census, a default with its
  example, an edge of the stage graph, or a brief line with one observation
  that shows it was followed. The holder is the harness's choice. It follows
  from the binding and from whether the thing can be decided yes or no.

| Mark | Told by (a hint for the judge, never the rule) | Binding | Holder |
|---|---|---|---|
| **Example** | "maybe", "something like", "say", "I don't know", "I'm spitballing", a number inside an illustration, a story beat, a hedged table | Loose | It is built first as given, with a dated comment. Its numbers may then change on evidence, with a cause table, and the change heads the change list (L81). No check. |
| **Complaint about an instance** | "this was clipped", "there was one guy calling two dudes" | The instance is fixed. | A census of the class, printed once and kept on the page. A standing gate only when the class is mechanical with no fair exception: a clipped control, a resize that blanks the screen. |
| **Instruction** | A flat sentence about what the game does: "I don't want a timer." "You refuse to drink any more once you've hit ten." "Every new monster needs a new skin." | Kept | A gate where the thing can be decided yes or no with no fair exception. Otherwise the seats of the stages it bears on hold it (a referee, a verifier, the lookers), told to them, and a departure is an entry in "Decided in your seat" with both variants built. |
| **Guideline** | The owner loosened it: "generally", "or something like that", "The rules are guidelines, they're not 100%." | Loose | The seats of the stages it bears on, told to them. |
| **Owner number** | An unhedged figure: "About one in four." "Default should be 3 to 4." | Kept | A test that pins it, and a dated comment (L72, P8). |
| **Verdict** | "well-tuned", "I love the vibrancy" | An anchor | Asked again at each stop, its default "it still is". A band anchored on the measure recorded on that build (L121) is bound by hand where one reads it. |
| **Design philosophy** | The owner says it is one: "I'm saying that, as this is kind of the design philosophy" | Kept, every game | A band whose line is set from controls (5.5). |
| **Direction** | "looser", "bolder", "less busy" | | Two variants (5.6). |
| **Question** | | | An answer. |

**A gate needs two things.** The row is kept. And the property is one of six
kinds, each with a yes or no and no fair exception:

1. The game does what its text and its plan say. The plan is `plan.ts`: the
   design's promises, and the chassis defaults the theme kept.
2. An input leaves state as the player expects.
3. The screen shows every control and every state at every size.
4. The content is whole: every id exists, every required field is filled,
   everything the bible lists is present, every enemy and person has a
   picture of its own.
5. An unhedged owner number.
6. Machine hygiene.

**A note the session or a maintainer writes is a row too.** `pnpm yard note`
with a mark writes the row to the ledger with the holder `--held` names, and
`pnpm yard note --bind <row>` writes the row of a note already in the file, or
of a part of one, or rebinds a row. A note with no mark is a note alone, and
the command says that nothing holds it once its stage has taken it. The third
game's LN12, a maintainer's note in four parts, had no row (2026-12-10).

**Told while it waits** (BRIEF 5.27; the HN check, 2026-12-10). Every mark but
an example is held by a check, and most such checks are not written when the
owner speaks. The game being built hears a new row through its late notes; the
next game heard it only once a harness unit built the check: the HN check filed
an every-game remark for one scratch game and found it in none of a second
scratch game's briefs. So a row that waits on a check (or a default) is told
meanwhile:

- **The shape.** The pending holder carries `told`, the lesson's sentence:
  `{ kind: "pending", unit, then, told }`. It is still pending, so the ledger
  check lists it with what it waits for, its ask to the harness stands, and
  `ready` names it once its check is registered. `carry.json` names the stages
  whose briefs carry the line, as for a brief line.
- **Intake** writes `told` as the remark's rule and carries it to the reading's
  stages. A reading that names no stage for a remark that tells (every mark
  but a direction and a question) is refused, with the list of stages to name:
  inferring stages from the mark was weighed and set aside, since a mark says
  how strongly a remark binds and not where its work is (an instruction may be
  about the map, the pool or the wiki).
- **`yard note`** tells a new row held pending on a check or a default its
  rule, carried to `--carry`, else the stage `--placed` names; with neither it
  is refused before the note is written. `--held "pending:<unit> | then:<what>
  | told:<line>"` gives a line of its own.
- **The brief** prints the line with what it waits for and the owner's words
  (or, when his words hold a number, where they are), once: a row the stage's
  checks print already is not said again. `yard ledger check` fails a told row
  that `carry.json` carries to no stage.
- **Bound.** When a check is bound to the row, the check's stages print it as
  they print every row a check holds, and the line stays at the other stages
  it was carried to, naming its check: the stage that decides a thing still
  hears it where the check that holds it does not run.

What was weighed and set aside:

- **A brief holder whose observation names the census to come.** The row
  leaves the pending list: the ledger check stops listing what is unbuilt, and
  nothing says the check is ready to bind when it lands.
- **A pending holder whose `then` is the brief line.** The grammar exists, but
  it says the line is what the row becomes, and the check it waits for is
  lost.
- **A new holder kind.** Every reader of a pending row (the ledger check, its
  asks, the census of what a new game is not told, the marks page) would learn
  a second spelling of "waits on a check".
- **The rule alone, marked told by its `carry.json` entry.** The holder would
  not say the row is told, and a missing entry means "every stage" for a brief
  line.

The every-game rows waiting on 2026-12-10 were read against the stage texts
that decide them (`yard/notes/ho-a/told.ts`). Twelve were said by no text of a
stage that decides them and are told there now; the rest are said by those
texts already, and a brief says no rule twice.

**A census of one game's row.** The harness writes no check for one game, so a
row that only a census of that game would hold is held by the brief line of
the stages it bears on, with what shows it was followed, or by a judge, said
plainly: the judge's seats are named in the holder, and the stop page lists
the row under "Not measured". A check written for every game may hold a
game's rows (`gameRows`): the research checks do (6.9).

A loose row never gets a gate, whatever intake thinks. A kept row outside the
six kinds is held by the seats that judge it and the departure rule: intake
names no census check after a row, since no unit writes one (the fourth and
sixth games' theme rows waited on seventeen such checks). Only a row a measure
reads waits on a check. Sections 3, 6 and 7 class every check by this table,
and `ledger check` fails a gate whose row is loose.

**The loosening is local.** "The rules are guidelines" was said about rarity.
It makes the rarity rows loose. It does not loosen "I don't want a timer."

**A hedged table is an example.** The drinking table: "I don't know... my
thought is that it's something like a percentage chance... Maybe they
alternate". It is built first exactly as given, before any design of the
harness's own; that order is what L72 teaches. It is not pinned. Tuning may
move its steps with a cause table. One sentence in the same message is flat
and is pinned: "You refuse to drink any more once you've hit ten."

**A remark is every game's unless its row says why not** (BRIEF 5.27, row
LN20). The owner iterates on one game so that the next is right in one go:
"I want you to take all of the iterations that I've done on both this and her
mark and use that because ultimately what I want to do is be able to one-shot
these roguelikes." So what he says while one game is built is a lesson for
every game, and a row is scoped to one game only with its reason in `alone`:
that game's theme, its world, its own content or numbers, a verdict on its
build. Where a game's fact and the lesson differ, the fact is the game's row
with its reason, and the lesson is an every-game row of its own in words that
fit any game: the third game's play button (LN17) is its own, and L61, the
controls a player touches most drawn in the game's own character, is every
game's. Design philosophy is every game's whatever a reason says. A chassis
default (6.3) is an every-game row a theme may change in its bible.

Where the reason comes from, and what refuses a row without one:

- **Intake.** The judge gives `alone` for every remark (`Remark.alone`, null
  for a lesson); a reading that leaves it out is refused, and a remark that
  holds a lesson beside this game's fact is read as two remarks.
- **`yard note`.** A row is every game's unless `--alone` says why. The
  owner's words a maintainer files have no place but an every-game row:
  `--by maintainer` with `--quote` needs `--mark` and `--held`, and a
  maintainer's note that cites the owner with no `--quote` is refused (name
  the row that holds his words by its id instead). His words reach one game
  alone only through intake, which reads them with the message they came in.
- **The one-word change.** "L53 Four Dollars because <why>"; "L53 every game"
  drops the reason.
- **The ledger.** `yard ledger check` fails a game's row with no reason, and
  an every-game row with one; `forbidden()` refuses either wherever intake or
  `yard note` writes.

What was weighed and set aside:

- **Scope by mark**, the rule this replaces: an example, a complaint, an owner
  number and a verdict always one game's, any other remark unless the judge
  read it as every game's. One game was the default. A new game's briefs drop
  another game's rows (`brief/generate.ts`), so 82 of the first game's rows
  reached neither later game, and the third game's run carried the second's
  scaling words in by hand, as late notes with no row (LN13, LN14).
- **A flag for every game** (`everyGame`, true when "the owner's words reach
  past this game"). He seldom says a remark is for every game; he says it
  while playing one. A default that falls to one game loses whatever he does
  not repeat.
- **Copying the lessons into each new game's rows** at `yard new`. The same
  words in several scopes, kept in step by hand; a later correction reaches
  only the copy it is made in.
- **A parse fault for a game's row with no reason**, which drops the row from
  what the briefs read. A row edited by hand on a live trunk would vanish from
  its own game's briefs without a word. The ledger check fails it instead, and
  every writer refuses one.
- **Proving where a maintainer's quote came from** (a `--said-of <game>`). No
  tool can check the claim. Refusing the quoteless citation and making a
  quoted note a row leaves the honest path the only short one.

At T0 the theme sentence and the opening notes are read against every
every-game row. A conflict (a theme about a countdown against the no-clock
default) is a logged reading with both variants kept, never a silent win for
the old row.

**The test cases.** `pnpm yard backtest` holds four of the owner's messages as
fixtures for intake itself.

| Message | Intake must return |
|---|---|
| B 5.10: "enemies spawning their equal-power-level enemies feels a little bit broken." | A complaint about an instance. The summoners named are fixed in this game, and a census of calls per action and heads in a room is every game's. No gate. The first game built a 60% lint and a test. |
| B 5.3: the drinking table | An example, this game's alone, built first as given and not pinned. One pinned number, this game's: ten. |
| B 5.4: "I don't want a timer." and, of the turn count, "I was just going from memory." | An instruction, kept, with a gate, for every game. Beside it an example, this game's alone: no turn count is built as a rule. |
| B 5.10: "there's nothing that feels like it's going to absolutely pop off" | Design philosophy, every game. Not a complaint about an instance, though "feels like" is in it. |

When the mark is unclear: decide, record which, carry on (L82). "Read as" on
every stop page, and the marks page, are where a wrong reading is caught in
one line.

## 2. The runner

### 2.1 One command

`pnpm yard advance --game <id>` advances a game. It is safe to run at any time
and does five things.

1. **Collect.** For each running stage whose workflow or job has returned,
   read its result files. A `stopped` list or a `failed` journal row prints a
   revive instruction and nothing else happens to that stage.
   Then what each landed commit's reading has written since (2.6): its findings
   are filed with the stages that can mend them.
2. **End.** A stage whose round is back is asked one question: can its game be
   played through (`stage end`, 2.3)? On yes it lands on the trunk, and its
   reading starts in the background. On no, a fix round (2.5).
3. **Notes.** Apply pending owner notes (1.4).
4. **Launch.** Find the ready stages: needs done, lane free, slots free, not
   held by a stop. Write each one's briefs and print one launch line: a shape
   script with its arguments, or, for a job, `advance --launched <stage>=job`.
5. **Report.** Write `STATUS.md`, say whether the newest landing is ready to
   host (2.4), and exit with one of: launches printed, waiting, at a stop,
   halted, finished.

The session launches each printed line and runs `advance` again when anything
returns. Between stops that and note intake are its whole job. Only a session
can launch a workflow, so this stays by hand, and it stays one command.

**A job is the runner's** (delve's ask T6-job-launcher, 2026-12-10). The launch
step writes the job's plan beside its result file: its folder in the lane, its
command and its log. `advance --launched <stage>=job` starts it there, with no
shell, in a process group of its own, and records its process id in the plan;
run again while it runs, it starts nothing. Its result is read only once that
process has exited, so nothing of the job is in the lane when the stage ends; a job whose process ended with no result is launched again and
continues from its chunks. A run id given for a job's part is refused, as
`=job` is for a workflow's. Before, the line was the job's own command for the
session to run in the background and record at once: the job wrote its result
while its launcher shell was still open, and the stage's end refused the lane for
that shell (L83), a round spent on nothing. A runner that
blocks until the job ends was set aside: a job runs for hours, and `advance`
is run any time; so was recording the launcher's process for the end to leave
alone, which trusts the session to start the job the one right way.

**The session is told when a job or a reading ends** (harness unit HR-C,
2026-12-10). The job's start line and every later `advance` while it runs name `pnpm yard wait
--game <id>`, which the session runs in the background. It reads the run's
launched jobs and readings from their plans, exits once one's process has
exited, and prints its last log lines and `pnpm yard advance --game <id>`; with
none running it exits at once. Before, the session heard nothing and watched a
process id by hand. A wait inside `advance` was set aside for the reason
above, and a notice sent by the job itself was set aside too: a job killed
mid-chunk sends nothing, and its process's exit is what `advance` reads.

**State on disk**, in `yard/runs/<game>/`, tracked in git:

| File | Holds |
|---|---|
| `run.json` | The theme sentence, the stops, the harness version, the plan in agent-hours, the disk plan. |
| `state.json` | Per stage: status (pending, ready, running, gating, done, failed, held), round, workflow run id, merged commit, last progress time, and `first run` when its shape and text have never completed under the harness. For the run: what was found and is open, whose each finding is (2.6), the readings that run, and the newest commit that plays. |
| `journal.jsonl` | One event a line with a real timestamp: started, result, failed, gate, merge, note, load sample, agent-hours, model runs, and `by hand` for every act of the session outside launch, `advance`, revive and intake. |
| `decisions.tsv` | Each decision: time, stage, kind, what, the alternative, evidence path, how to overrule. No kind overrides a gate. |
| `changes.tsv` | Each change to content or tuning: path, before, after, cause-table path, probe, confirm result, computed power (up, down, none), eases or hardens. |
| `late-notes.md` | Section 1.4. |
| `verdicts/<stage>.json` | The check records of the stage's last landing, by the commit they were read at. |
| `briefs/`, `results/`, `notes/` | Generated briefs. Each agent's result object. One notes file per long agent, appended as it works and read first when it exists (P15). |
| `asks.jsonl` | Requests across lanes. None holds a stage. One addressed to a lane may name the stage that closes it (`yard ask --assign`): that stage's briefs and launch line list it, and left open it is a finding for the next stage of the lane. `yard ask --answer` or `--decline` closes it, a journal row each. STATUS.md lists the open ones: to the harness, by stage, with no stage yet, to the owner. A choice only the owner makes is an ask to the owner (`yard ask --owner`, with the default the run takes if he says nothing), and the next stop page asks it first among its questions. |
| `stops/<n>/` | The stop pages. |
| `STATUS.md` | Each stage, its age, its last notes line, what it waits on, the harness's own load, the expected time of the next stop. |

`advance`, `yard ask`, `yard note` and the stages' agents write the run folder in
the trunk's checkout. `advance` commits it at its end, by its path alone, on the
trunk and under the trunk's lock (`run/run-folder.ts`); the next stage end's push
carries it. A key or a token in it commits nothing, and the line says where. No
lane's paths hold `yard/runs/`, so a lane's merge of the trunk never conflicts on
it, and a stage end whose trunk moved only in run folders does not try its game again.

Nothing the session knows is kept only in its memory. A new session runs
`yard status`, then `advance`.

**Shapes.** A stage runs as one of nine workflow scripts in
`yard/harness/shapes/`: `solo`, `several`, `build`, `author`, `look-fix`,
`review`, `tune-round`, `play`, `art-batch`. They are P 2.1's, unchanged. Each
starts with the standard prefix of the `revive-workflow-agents` skill, calls
`step(label, prompt, opts)` with one stable label per unit, and ends with
`return finish({...})`. A shape holds no game and no task text. An agent's
prompt is two lines: read `worker.md`, then do the brief at
`yard/runs/<game>/briefs/<stage>/<role>.md`. Results pass between agents as
file paths. A stage with no result stops its unit; it is revived from its
transcript, never retried fresh. In the judgment stages (T2, T6, T3) the
judges, the synthesis or revise and the referee run on the strongest model
(L139), and a shape's result names the model each seat ran on.

**Jobs.** A measuring stage has no agent. `pnpm yard job <stage>` prints its
bill (3.6), runs under a wall budget, writes seeds in chunks with one result
file a chunk, and continues from what is there when started again. A stage's
job is `harness/jobs/<stage>.job.ts`, which reads what it measures from the
game's manifest. A job that measures a fixed set (T6: the kept style's
pictures) says so and claims no seeds and no interval. Every stage whose work
holds a job has its file: T5 the forks, T6 the style, A2 the pilot as it stands,
A5 and F2 the ladder on confirm seeds on the hard setting, J1, F4 and F6 their
steps at one head (each lane's loop, the checks, the build, the browser run,
each variant), every step run once and recorded, never judged. A part of a
stage's measurement that no tool makes yet is refused by name, in the bill and
the result, and the rest runs: the run is not held for a tool nobody built.
One start of a job runs at most `job.start-hours`†, then stops and continues
when started again.

### 2.2 The stage graph

`→` needs the stage before it. Lanes side by side run in parallel. The fourth
column says what a landed stage is read for: check groups of section 3 and the
sections that define them. None of it holds the stage (2.6). The last says where
a stage steps back when its game still cannot be played through past its fix
rounds and its premise attack (2.5); one with no step back halts the run.

The theme phase runs in order, but for the slice beside the probes. "The story and overall aesthetics come first."
L13 is a gate: the mechanic stage takes the story's outline and the picked
style as inputs. `graph.ts` holds those two edges and the ledger row binds to
them, so `ledger check` reads them.

The screen follows the mechanic, not the tuning (LN381, 2026-12-14). T7 needs
T4 and T6, not T5: the probes tune the content in the gameplay lane while the
slice is built in the graphics lane, and the first stop is reached when the
slice is. A1 still needs T5. The slice writes its own folder of the game's
documents (`style/`) and amends the rest only for a finding it names, so the
two never write one document at once. A tuned or added card reaches the screen
as content, with an ask to the graphics lane for its own picture and animation;
the briefs of every gameplay stage after T4 that the client does not follow
say so. Only a change to the core mechanic sends the slice round: a step back
to T3 (the slice's build in progress is still read, and its next round
follows: 2.5), or a round of T4 whose merge changes the plan's promises or the
modules' contract (`harness/jobs/contract.ts`, read when the slice's round
launches and when T4 merges; `onContract` in `graph.ts`). The journal names
what changed, or that the slice stands.

```
THEME   T0 intake → T1 research → T2 story, cast and world → T6 style
        T2, T6 → T3 mechanic → T4 mechanic in text → T5 probes (gameplay)
        T4, T6 → T7 the slice (graphics) → T8 page                   == STOP 1 ==
        T8, T5 → A1

ACT 1   gameplay                      graphics                    words
        A1 rules and engine           G1 cast and pilot
        A2 the pilot learns it        G2 screens on fixtures
        A3 the pool                   G3 art batch (after A4)     W1 wiki, manual
        A4 the acts, rough            G4 screens on content
        A5 get good                   G5 audio
        A6 tune Act 1 on Hard
        A7 players at the game
                    J1 join → J2 page                                == STOP 2 ==

FINISH  F1 Acts 2 and 3 to full → F2 get good again → F3 tune the run on Hard
        F3 → F4 variants ‖ F5 words complete → F6 integration → F7 shelf → F8 page
                                                                     == STOP 3 ==
```

| Stage | Writes | Shape | Read for, once landed | Steps back to |
|---|---|---|---|---|
| T0 intake | The game folder from the scaffold, `brief.md`, `run.json`, the art folder's ignore and LFS lines | The session, `yard new` | `selftest` at data level; the scaffold's game can be played through (`pnpm yard playable`); the disk plan fits (2.5); a test picture is an LFS pointer; the theme read against every-game rows | The session mends it before the run starts |
| T1 research | The briefs this theme lacks. 40 real references as a source list with their hue, chroma and edge measures. The parity table if the theme names another reference game. Every reference figure carries its population (3.4). | Writers ‖ (at most 8 fetching), a verifier each | `research.tags`: every claim tagged read, counted, inferred or judged, every citation resolved, no source named by an address, and 40 references measured with none failed, with stops or without (6.9). | n/a |
| T2 story, cast and world | `story.ts`: the outline, the spine, the villain, each boss's reason, the cast with wants, the collectible, the seams. The home, the map, the services, the screen list. | `several`: 5 drafts, 3 judges (raised from 2 on 2026-12-08: the hook is what everything is built on) | The outline's story checks (6.2): the gates for any story, and each default of method taken or dropped with a reason. The screen list against the parity table (6.6). The referee's owner table has no "contradicted" row. | n/a |
| T3 mechanic | The mechanic's synthesis, with the plan as a section of its own (T4 writes it as data, `bible/plan.ts`): the defining mechanic, its promises, the forks, the growth systems, the risk resource, the statuses, the archetype tags, and whether the mechanic alone can finish an encounter. Its inputs are T2's outline and T6's pick (L13). | `several`: 5 drafts with a worked encounter (raised from 3 on 2026-12-08: the mechanic is the game, and blind drafts from one brief converge, so a late note may give each seat a different scarce thing to start from) | The module's contract fits (6.1). Three or more growth systems (L9). The risk module writes none of the defining module's state and bills at a later turn's start (L62). | n/a |
| T4 mechanic in text | `bible/plan.ts`, where the checks read the plan; the module behind the slot, a probe pack of 25 cards at draft numbers, examples | `build` | `pnpm game`; tier 0; an example for every promise; every deliberate break caught | T3, once |
| T5 probes | Each fork settled or kept as a named variant | A job, then `play`: 4 model players with tools, 2 first-timers | Each fork has a named measure and direction, written before measuring, never win rate. At most two forks stay open; the rest take the referee's pick, logged. Use share and surprises are reported from the model players. A fork that changes the module's state must close here. | T3, once |
| T6 style | Three or four style packets as composed chassis screens (a fight, a place, a card), the measures, the pick | An agent a treatment ‖, a job, a blind panel | The art checks of 7.3, floors included. The treatments differ in dominant hue. Among those that pass, the panel holding the references ranks them. | n/a |
| T7 the slice | One encounter in the browser, recorded frames, from the content as it stands (the probes run beside it) | `build`, `look-fix` | `pnpm gfx` on the slice; the screen checks of 7.4; the cold read's list (6.8, advisory) | n/a |
| A1 rules and engine | `rules.json`, the engine change if any, examples | `build` | The engine and text groups (6.4) | T3, once |
| A2 the pilot learns it | For each mechanic action a behaviour test; the pilot's weights for this game | A job and `solo`, 6 to 10 hours | The pilot uses each mechanic action when it is plainly right. The "used the wrong way" list is empty. | A1, once |
| A3 the pool | The cards, relics, statuses, starter deck | `several` (3 set designs; critics for sameness, bold, buildable, true text), an architect who writes typed stubs, then `author` | `checkGame` returns no gating fault. The fire census by random and greedy play. Caps are removed by default (5.5). The bold critic's list is built into `base` once measured. The routes measure is read by the bands `bold.spike-proved` and `bold.routes` (5.5, "Routes"). | n/a |
| A4 the acts, rough | Act 1 staged in full. Every enemy and encounter of all three acts at draft numbers. Story joins. | A designer an act ‖, `author` | The encounter and story checks (6.2, 6.5). Whole runs complete for random and greedy on both difficulties. The cold read's list of the telling (6.8, advisory). | A3, once |
| A5 get good | `strategy.json`, the certificate, the ladder, the card table | Section 4 | The certificate (4.4). The mechanic ablation: the reference plays with the mechanic switched off. If its results do not change, one step back to T3. Where the mechanic declares that it alone can finish an encounter (6.1), the reference also plays with fighting unable to finish, and a run that can then never end is a fault. | A3, once; and 2.7 |
| A6 tune Act 1 on Hard | Content changes, `changes.tsv` | `tune-round` (5.4) | The Act 1 bands of 5.2 | n/a. Its open bands are listed when its loop ends (2.5); final sizes wait for F3 |
| A7 players at the game | Reports, fixes | `play`, text game, Hard: challengers, breakers, first-timers who read only the front page | Every defect has a test. The blind paired test (5.6). The challenger (4.5). | n/a |
| G1 to G5, W1 | The cast and a pilot of 30; screens on fixtures; the batch; screens on content; audio; the wiki and manual | `art-batch`, `build`, `look-fix`, `solo`. G4's first round: a wiring seat (`solo`) names the finals, adds the frames and records them, then `look-fix`, so the first look is of the wired screens. | Sections 7.3, 7.4, 7.6 and 6.7; at G4, the cold read's list (6.8, advisory). G3 starts only after A4 has staged who stands where. | n/a |
| J1 join | One art top-up, `pnpm full` once, one model pilot on the first 20 minutes in the browser, the variants built | Jobs, `look-fix` | Every loop green at one trunk head; `pnpm full`; the intro's first-look read; the cold read's list (6.8, advisory); no process left | n/a |
| F1 Acts 2 and 3 to full | Staged encounters, bosses, cutscenes, new people; batch 2; screens | A designer an act, `author`, `art-batch`, a wiring seat as G4's, `look-fix` | A4's and G3's gates over all three acts; the story checks of 6.2; the cold read's list (6.8, advisory) | A3, once |
| F2 get good again | The strategy file for the whole run | As A5, with the gauntlet taken from every boss and from where the reference dies | The certificate on the whole run | A3, once; and 2.7 |
| F3 tune the run on Hard | Final numbers, the Regular table generated | `tune-round` | The bands of 5.2. Stable: one full pass with an empty change list on confirm seeds, then one read on the frozen seeds. | n/a. Its open bands are listed |
| F4 variants | `bold-1`, and the asked step and one beyond | `solo`, a job | Every loop green on each variant; 5.6 | The variant is dropped and listed |
| F5 words complete | The wiki and manual, final | `solo`, `look-fix` | 6.7. No screen check: the words lane makes no frames, and J1 and F6 read the screens at one head. The cold read's list of the telling (6.8, advisory). | n/a |
| F6 integration | The frozen-seed scorecard; held-out players; the before-and-after reading | `pnpm full` once; `play` | `pnpm full`; every gating check at one head, the cold read of every line among them (6.8) | n/a |
| F7 shelf | The shelf entry, the hosted build proven in a local container | `solo` | The container serves each variant and loads a save. Prepared at any grade. The release pin (2.4) moves only after the owner's yes, and the deploy waits for a yes in every mode (L98). | n/a |
| F8 page | `stops/3/`, `retro.md`, ledger updates | The session | `ledger check`; the grade | n/a |

### 2.3 One trunk

The trunk is `main`. There is no long-lived branch.

- **Each game has its own lanes**, a worktree each: gameplay, graphics, words,
  harness. Two games never wait on each other for a lane; one game's lane runs
  one stage at a time. A game's lane is made when its first stage that needs it
  starts ("Each game's lanes", below). `stage start` refuses a dirty lane or
  one another stage of the game holds, then gives the stage a branch of its own
  from the trunk. `stage end` merges it back and deletes it. So a branch lives
  for one stage. A stage that holds a lane but no longer runs (a step back
  reopened it) is parked when another
  stage of its game needs the lane: its work is committed on its branch, which
  is kept, and its next start resumes that branch. Nothing resets a lane or
  throws a branch away.
- **A lane's packages are its lockfile's.** A lane is made with every
  workspace package's dependencies installed, and each time a stage moves it
  to the trunk (its start, a merge) it is installed again when the lockfile
  pnpm installed from is not its own, or when a workspace package the
  lockfile gives dependencies has lost its own `node_modules`. The third
  game's words lane was made before the shell package existed and was never
  installed again, so 11 of its loop's 35 steps failed on an unchanged tree.
  `yard stage lanes --install` repairs lanes that exist; it touches no file
  git tracks.
- **A held lane takes the trunk before each launch and at its end**, under the
  end's own merge subject, so a round runs the harness the trunk holds now. A
  lane holding the uncommitted work of a round in flight is not touched at its
  launch: the launch says so, and its end takes the trunk once it has committed
  that work. A merge that conflicts is undone and opens no round: `advance`
  names the files and the merge to make by hand in the lane, and the first
  `advance` once it is made launches the round, or ends it, from where it
  stood. While the merge is being made there, nothing touches the lane. A path
  the end needs granted is said in the same line.
- **A landed commit is read with records of its own tree.** The screen checks
  read what a loop wrote under `loops/.cache/<game>/`: the frame facts, the
  resize sweep and the whole-game record, each stamped with the client build
  and, for the facts, the walker. A build's id is of what the page is built
  from: every file the build wrote, less the commit the bundle names and the
  script names that hash it in (`loops/facts.ts buildId`), so a change to
  nothing the page is built from keeps its records. `art.screens` reads the
  screens a game composes from its build into its art run: a game that states
  its own screens tool in its manifest (`art.screens`) has them made again by
  it, and the reading files which build they are of. Each check names the
  records it reads. The reading builds the client from its checkout and makes
  again each record that is not of that build or of the tree's facts module, and
  its log says which and why (`yard check --record`, `harness/run/records.ts`).
  A step that fails is run once more. A screens tool that fails after writing
  every file of the folder anew has made them: they are filed as of the build,
  and what the tool found fails `art.screens` in the tool's words. A check whose
  record still cannot be made is not read, and says why.
- **Parallel units inside a stage share the lane's tree.** Each unit's brief
  names the paths it may write, and the paths of two units never overlap.
  Agents do not commit. The stage's integrator commits a checkpoint at each
  unit's result and at a stop, so finished work never sits uncommitted in a
  shared tree (P12). A unit's own checks take its declared paths. Only the
  integrator runs the whole-game check, so no author fails on a neighbour's
  half-written file. Two units that cannot be made disjoint get a short
  worktree each off the lane's head, merged by the integrator before the stage
  ends.
- **Lanes have disjoint paths** and meet only through contract files: the
  observation types, `loops/frames.jsonl`, the art manifest, `asks.jsonl`.

| Lane | Paths |
|---|---|
| gameplay | `yard/packages/{core,mechanics,protocol,sim,discover,players,lint,lock}`, the game's `content`, `mechanics`, `examples`, `bible`, `players`, `variants` |
| graphics | `yard/packages/client`, the game's `client`, `skin`, `art`, `style`, `audio`, `art-runs/yard-<id>/` |
| words | `yard/packages/wiki`, the game's `wiki` |
| harness | `yard/harness/`, `yard/loops/`, the shell (`yard/packages/shell/`, which draws every game), `yard/package.json`, `yard/pnpm-lock.yaml`, and every file on the check-files list (3.7). Only a `harness:` stage may write here: a game's stage that finds the shell short writes an ask to the harness that names the shell's file. |
| a theme stage, T1 to T7 | Its lane's paths, and the game's documents, `docs/yard/<id>/` (8.2: the research, the story's drafts). The theme phase runs one stage at a time, so no two stages write there at once. |
| F7 | The gameplay lane's paths, and the game's release pin (2.4). |

A game's `game.json` may add paths to a lane. They are read at the stage's base and, inside the game's own folder, where
the stage ends, so a stage can end with a part it made and named. `yard/pnpm-workspace.yaml` and
the root configs are in no lane: the scaffold sets a game's packages up once,
in the session's own commit at T0, and a change to them changes every lane's
build. A stage's agents start in the session's folder, the trunk's checkout,
which no stage writes but for their reports and notes in the run folder. A
brief names the stage's lane, never a folder: its first command, `pnpm yard
stage where <stage> --game <id>`, prints the lane's folder from this machine's
lane config, and the agents work only there.

#### Each game's lanes

Three games are built side by side. With one set of four lanes for the
machine, a game's story stage held the gameplay lane and another game's story
stage could not start (`lane.held`), so the games queued behind each other at
every stage. So a lane belongs to a game.

**The data.** A lane is keyed by its game and its kind. Its record is the lane:

| File, in the git common dir (this machine's, never committed) | Holds |
|---|---|
| `yard/lanes.json` | The machine's settings: the trunk, the remote, the folder lanes are made in, the loops, the push, the renewal, the install command. |
| `yard/lanes/<game>/<lane>.json` | The lane: its worktree's absolute path, and the stage that holds it (its branch, its base, its start) or the last stage that ended there. It exists once the game's first stage that needs the lane starts. Only that game's runner writes it. |
| `yard/spare/<name>.json` | A worktree no game holds. The first game whose stage needs a lane it lacks takes it, rather than making one. |
| `yard/trunk.lock` | The lock the trunk moves under: every stage end's fast-forward and every run record's commit. |
| `yard/lanes.lock` | The lock a lane is made, taken from the spares or adopted under. |

A game's lane is a worktree at `<folder>/<game>/<lane>`, sparse: `yard/` and
`docs/yard/`, and for the graphics lane the game's own art run. Its stage's
branch is `yard/<game>/<stage>`, as before. A stage's state stays in the run's
`state.json`, and a lane runs one stage at a time within a game as before
(`readyStages`). `pnpm yard stage lanes` lists every game's lanes and the
spares. Every command that takes a lane takes the game with it: `stage where`,
`stage start`, `reap stage`, `back`, the brief's lane line.

**Made when first needed.** `stage start` makes a lane the game lacks: it takes
a spare, or makes the worktree, sparse, refused with nothing made when the
volume does not hold it and the floor (`lane.disk`), then installs its
packages from its lockfile (`installIfStale`). A lane that fails to install
holds the stage back (`lane.install`). `yard new` only writes the config.

**The disk.** Measured on 2026-12-10 (du counts pnpm's clones whole; they share
blocks on this volume, so the true cost is lower): the tracked checkout is
131 MB; a gameplay lane 0.6 GB (modules 466 MB), a words lane 0.5 GB, a harness
lane 0.3 GB, a graphics lane 0.8 GB with no pictures and 1.7 GB with the second
game's art run (473 MB) and its screen cache (272 MB). A game uses three lanes,
and a fourth only when a `harness:` stage runs for it: about 2.8 GB a game once
its graphics lane holds its pictures, so about 8.4 GB for three, against the
3.1 GB of the four shared lanes. Adopted, the four stay where they are, as
lanes or spares, so the nine lanes three games reach need five more, about
5.3 GB, spent stage by stage as each game reaches them.

**One trunk.** Every stage end of every game merges into the one trunk. The
trunk lock serialises it: under the lock, an end fast-forwards the trunk only
to a head that holds the trunk as it is now. An end that finds the trunk moved
merges it again and tries its game again, unless the trunk moved only in run
folders. So two games' ends that reach the trunk together never lose a commit
or interleave one: the trunk moves by fast-forwards, each over a head that
holds the one before. A lock is a file created whole (written aside, then
linked into place) with its holder's id and a token; a lock whose holder is
gone is broken only under a breaker lock and only while it is unchanged; a
release removes only its own. The first two ends tested together showed the
need: a waiter read the lock before its holder's id was in, took it for a dead
holder's, and went in too. Two games' stages that change one shared file (a
package both lanes may write) conflict at the later end's merge, which is
undone and waits for the session to make it by hand (`merge.conflict`).

**Adopting the shared four.** A machine set up before this has the four lanes
in `lanes.json` and a record each named by kind alone. This code reads those
files as they are: a shared lane a stage holds is that stage's game's, and a
free one is a spare. `pnpm yard stage lanes --adopt` writes them so, once, on
the trunk (`--dry` prints the plan and writes nothing): a held lane becomes its
holder's lane where it stands, its record whole; a free one becomes a spare;
`lanes.json` keeps its settings and names the folder. It moves no worktree,
branch or file a stage wrote, so it is safe while a lane is held, and run twice
the second finds nothing to do. Any record write adopts first, so a machine
that never runs it is adopted by its first stage start or end.

**Rejected.**
- *Four lanes, with a queue across games.* The games still wait on each other;
  a queue only orders the wait.
- *A lane keyed by game in `lanes.json`.* Every game's runner would rewrite one
  shared file. The record per lane is written by its game alone, and the one
  shared write, making a lane or taking a spare, is under the lanes lock.
- *Every game's four lanes made at `yard new`.* A game pays for a lane it may
  not reach for days, about 3 GB at once.
- *Moving a held lane to `<folder>/<game>/<lane>` at adoption.* A worktree that
  moves under a running stage loses its agents' folder; adopted in place, the
  lane keeps its path.
- *A trunk per game.* The trunk is one: the play copy, the release pin and the
  shared packages are built from one history.

**Scratch.** Each seat has a scratch folder of its own, outside every checkout:
`<folder>/<game>/scratch/<stage>/r<round>/p<part>/<seat>`, made with its brief.
Its brief names the command that prints it (`pnpm yard stage scratch`), and says
every scratch file goes there: a tool's output, a log, another model's event,
exit and last-message files. Two games' outside-model drafts once shared the
session's scratch folder, and one read the other's exit file as its own. A seat
of the outside model trusts a "finished" marker only with its own run's process
id or thread. `yard check` run in a lane with no `--runs` writes its verdicts
under `<folder>/<game>/scratch/checks`, so a seat's check leaves the lane's tree
the stage's work only; a reading names the run folder.

`stage end` does this, and run twice it leaves the same state:

1. Stop what the stage left running in its lane (L83). A process that is not
   the stage's (a preview served from outside the lane) is named with the line
   that stops it, and runs on.
2. Fetch, merge the trunk into the lane, and read the stage's diff against it.
   A merge that conflicts, a path outside the stage's declared ones, a check
   file, a game's release pin (2.4) or a file in no checkpoint: the stage waits
   for the session, which alone settles these, with no round, its work on its
   branch. A key or a token: a fix round takes it out. A checkpoint refuses one,
   so no checkpoint holds it, and where a commit of an agent's own does, or its
   message, the stage's work lands as one commit without it: a push carries
   every commit it reaches. The commits it replaces stay on a branch of this
   machine's, `yard/<game>/private/`. The rest is said and lands: a source file shrunk by
   more than half with no stated reason (P11), a change to a result the owner
   said stands, a document amended for no finding it names, a late-note row left
   out (1.4).
3. Ask whether the game can be played through at the merged head (2.6), when the
   stage changed anything a person plays. What the test leaves in the lane is
   the test's: a process is stopped, a tracked file it changed is written back,
   a file it wrote is removed. A finding the trunk had before the stage merged is not the stage's: the stage
   lands, and it is filed as the trunk's. Then the stage's checks of what must
   not be public.
4. Fast-forward `main` under a local lock. Push. A rejected push is fetched,
   merged and retried. A push has a time limit and a fault code of its own, and
   a pending one goes with the next stage's end. Before a push that carries
   pictures the art store's write token is renewed, because an expired one loops
   and neither fails nor ends. No hosted workflow fires on a push (L94): the
   trunk merge set the one that did to manual start.
5. Rebuild the play copy (2.4). Reap what the end itself left in the lane.

The end runs no loop and no check but those of step 3: the reading does (2.6).

Sim output is pruned to the last two rounds by the disk plan (BUILD.md N4a),
not by `stage end`.

After any `harness:` stage that runs inside a game, `selftest` and `backtest`
run, and every threshold the stage changed is listed in "Decided in your
seat". It is the one stage that may write check files, so it is the one that
must prove it loosened nothing.

### 2.4 The play copy, and the release pin

Builds are served by commit, each at its own address on one local port, by
`tools/play-server`. Three kinds of build are kept and no others: the build at
the last stop, the latest, and any commit a run in progress started on. A
client build is 45 to 91 MB and the disk is nearly full, so a build for every
merge is not stored. "Latest" is a link. A run in progress stays on the build
it started on, and the title screen offers the newer one. The title shows the
commit and the variant. `?variant=<name>` loads a variant, and the play page
lists every variant side by side (L138). Every run played there is recorded in
the run log as it is played (4.6). Logs are kept outside git.

**The stop's play copy** (`harness/run/play-copy.ts`). The stage a stop's page
reads (T7, J1, F7, from `harness/graph.ts`) builds the client at its end, in
its own lane at the commit its end merged, where the lane holds everything the
client imports. The build goes outside the repository's tracked files, to
`<git common dir>/yard/play/<game>/stop-<n>/`, with `play.json` (the name and
the variants) and up to six of the lane's recorded frames; a tracked copy would
stay in the public history for good. `runs/<game>/stops/<n>/copy.json` records
the commit, the stage, the lane, the folder and the folders outside `yard/`
and `docs/yard/` the client imports. `pnpm yard play --game <id>` serves the
latest stop's copy from any checkout (`--stop N` another), builds only with
`--build`, and refuses a checkout that lacks an import with the
`git sparse-checkout add` line; `pnpm yard stage copy <stage>` makes the copy
again. The stage's end says whether the trunk's checkout holds what the client
imports, so a missing folder is found before the stop.

`pnpm yard play` returns once the server is up. It bundles the play server to
`<git common dir>/yard/play/play-server.mjs` and runs it detached, working in
the folder it serves, outside every worktree, so no stage's end or park counts
it as the lane's. It prints the address and `kill <pid>`, the line that stops
it; run again, it says the server already serves. A play server working inside
a lane is named at the stage's end with its kill line, and serves on.

**The release pin.** The trunk is the branch the public site is built from,
and another session may deploy the site for its own reasons. So a push is not
a release. Each game has `games/<id>/release.json`, which names one commit.
The shelf's build reads the pin and builds that commit. Only F7 moves the pin,
after the owner's yes. `stage end` holds any other stage that moves it. A
game with no pin is not on the shelf.

**Ready to host.** A game's current version is published as soon as it builds
and can be played through (BRIEF 5.89). After each landing that plays, `advance`
prints `ready to host: <game> at <commit>` until a pin holds that commit, with
what to settle first: an unlicensed track, a source with no credit. When a
reading finds that the commit cannot be played through after all, the line is
`do not host`, and says what to keep. The session pins and deploys; the harness
does neither.

### 2.5 Budgets and ceilings

No stage has a token budget (L3).

| Budget | Value | Held by |
|---|---|---|
| `pnpm game`, `game:soak`, `gfx` | 120 s, 6 min, 6 min | A builder's own loop is as long as it takes, and is worth keeping short. A landed commit's reading runs its loops whole, and stops one still running at its hard stop, 5† times its budget (`loop.hard-stop`) on a machine read as loaded: that loop was not read (L86). |
| `pnpm yard playable`, at a stage's end | 25† minutes a part (`playable.part-minutes`) | A part past its time twice is the machine's: the end is asked again by itself ten minutes later, with no round. |
| A lab pass at 48 fights an arm, two seeds | Q1's bill on Four Dollars Act 1 Hard (trunk content; fight costs measured on this machine at load about 11): 5.2 to 14 thread-hours a seed, 10 to 28 for the two-seed pass, about 1.3 to 3.5 hours on 8 workers (estimate; the high figure prices search builds at 3 times and the best build at 10 times the shell's fights). The shell-level stages, from the reference runs through the second pilot's readings, cost about 3 thread-hours a seed. `pnpm discover --bill` prints it for any game. | The job's budget. Search stages run on the top claims only. |
| An agent stage | 90 minutes expected | Not a kill switch. Past 3 hours `STATUS.md` flags it. A quiet agent is never stopped for being quiet. |
| Phases, with stops | 14, 55 and 45 hours | Band loops end at their round, after at least two tuning rounds. |
| Phases, with no stops | None | The progress rule below. |
| Images | The art plan, counted from the game's tables (7.2) | The art tool counts them. |
| Codex runs | A count beside the image count, set from the plan's measured cost | The player runner. |
| Sim workers | 8 for the machine, held by one lock module that the sim's pool, the lab's pool and the loops all import | Every job waits for it, whoever started it. |
| Browsers, image jobs, fetching agents | 1, 3, about 8 | The slot file. |
| Disk | A disk plan at T0: the pictures (each is held twice, in the tree and in the store), the kept builds, four worktrees' modules, sim output. The run does not start under the plan plus a floor of 5 GiB†. The floor is checked again before every batch and every sim job, and before an art batch launches the plan is read again at the art plan's own count of pictures against the free disk then. | `yard new` refuses. A job refuses to start. `advance` halts before an art batch's launch line, with the figure. |
| Agent-hours and model runs | The plan in `run.json`. The plan is measured: the acceptance run and the rehearsal write it. Until then it is 250† agent-hours a game. | At twice a stage's plan: a premise attack. At twice the game's plan: one message to the owner, with the bill and what is still moving. Cost alone never ends a run. |

| Loop | With a stop waiting | With no stops | At the end |
|---|---|---|---|
| Fix, for a game that cannot be played through | 3 rounds | 3 rounds | A premise attack, then one step back along the graph's edge (2.2), the variant dropped, or a halt. |
| Getting good (A5, F2) | 3 rounds | The progress rule | The flat-game check (2.7), then one return to the pool, or the degraded mode. |
| Tuning (A6, F3) | 15 h and 20 h. One round may carry every change that shares one cause table. | The progress rule | Open bands listed, worst first. |
| A step back | Tuning to the pool: 2. The pool to the mechanic: 1. Anything to the story: 1 a phase. The owner's send-back (1.4) is bound by none of these. | The same | One a result asked for is carried; one a fix ladder ends in halts the run. |

**Only a game that cannot be played through opens a fix round** (the owner,
2026-12-21, BRIEF 5.89: "The gate should be advice ... advisory,
nonblocking."). So does a key or another private thing in the work, and a
defect a looker left open that a player cannot go on past. A failing test, a red loop, a word check, a band, a missing picture and
an open ask open none: the stage lands, and each is filed (2.6). The four loops
above are their stages' own work, not fixes: every round of getting good and
tuning lands like any stage's, and the next is decided by its own reading.

**No build is thrown away** (LN384, 2026-12-15: "you keep making builds and
then throwing them the fuck away because of some stupid gate"). A stage caught
at work (between the parts of its round, running, or at its end) when a stage
before it changes keeps its round: its workflow's result is read when it
returns, and it lands. It owes a following round on what changed (`follow` on
its row): the next round it opens, whatever its kind, starts from its own result
and mends it (`run/state.ts` `nextRound`), and a stage that ends owing one opens
it then (`followOwed`), waiting for the stages before it as any round does. A
stage that had finished and is reopened goes round the same way, "following". A
following round of any shape is the fix seats' (the `mend` duty), never the
first round's, and its brief says what changed. Only the owner's send-back that
names a stage to be made again ("again", 1.4) sets a round at work aside.

**The runner sends no game back by itself when that undoes work** (LN384).
Three things step back without the owner: a result that asks for it,
the end of a fix ladder whose end is "back", and the flat-game check (2.7). A
fix ladder's end is reached only by a game that cannot be played through, and
its step back is taken. A result's ask and the flat-game check's return are taken
only when they undo nothing: no stage after the target has run besides the
asking stage and the stages it needs (`undoneBy`). Otherwise the step back is
carried: a late note at the first stage after the game's next stop that owns
that kind of work (a change to the mechanic: the first Act 1 stage that
changes rules, or after the last of those the first later stage in the
target's lane), an ask on the next stop page with the one command that sends
the game back, and the stage's row on STATUS.md names it as open
(`run/found.ts`). The stage lands as if it had not asked. The owner's send-back
over it closes it. A step back the runner took can be taken
back: `pnpm yard withdraw --game <id> --from <stage> --why "<line>"` returns
its target to the round it had passed and each stage it reopened to the round
and status it had, a workflow it set aside is its stage's again, and the stage
that stepped back is ended again; it refuses when a stage it
reopened has since launched a round.

**The long measures are made alongside, in full once** (LN377, LN378,
2026-12-14: "This is not the kind of gate that you run through and then it's
like, 'Okay one thing failed so you run through the gate again.'"). A check says
which long measures it reads (`measures`, 3.1); a stage's reading makes those
its checks name, as one job, in a checkout of the landed commit
(`harness/jobs/gate.ts`). A stage's first round asks for them in full, every
later round as changed only: each measure keeps the readings whose content is
unchanged and makes the rest, and makes everything when the engine or its
players changed, saying why. Nothing waits for them but the next round of the
four loops. The stage's row keeps the round of its full measure and what each
measure said it made again (`run/measured.ts`).

**Playable first** (LN382). A game with a client is served at any point of its
run by `pnpm yard play --game <id> --build`. Every landing that
changes the game's own files builds the newest play copy again in its lane, so
`pnpm yard play --game <id>` serves the game as it stands, not as the last
stop left it; a lane that lacks what the client imports is not widened for it,
and the line names `--build`. STATUS.md opens with how to play the game now.

**The progress rule.** "I want to see sort of how good a game you can make by
going into completely autonomous mode." "I have a lot of accounts. I have a
lot of time." With no stops, getting good and tuning have no hour ceiling and
no count of rounds. A loop goes on while a round moves its worst gap by more
than the interval. Two flat rounds in a row trigger the premise attack. A
third flat round ends the loop. An hour ceiling applies only when a stop is
waiting for its page.

The premise attack is P's: when rounds in a row have left the same thing as it
was, one agent on the strongest model writes down what they assumed and tests
that assumption with a cheap probe.

### 2.6 What holds a stage, and what is read after it lands

The owner, 2026-12-21 (BRIEF 5.89): a gate advises and never blocks.

**One question holds a stage's work: can the game be played through?**
`pnpm yard playable --game <id>` answers it for the tree it stands in, in
minutes, and a stage's end asks it (`harness/run/playable.ts`). It answers no
for these six findings and no other (`UNPLAYABLE`, `harness/checks/types.ts`):

| Finding | What it is |
|---|---|
| `no-build` | The code the game runs does not compile, or its client does not build |
| `no-start` | A run does not start, or its first page does not come up |
| `crash` | The rules or a page throw while the game is played |
| `refused` | An action the game offers is refused when it is taken |
| `stuck` | A state or a page with no way on |
| `no-end` | A fight neither side can finish, or a run that cannot end |

Five parts, each a process of its own under a time limit: the pack and the
client compile, where the code that runs is concerned; whole runs are walked by
weak players to an end, one arm with its health held so every act is reached
(`packages/sim/bin/walk-run.ts`); the client builds; the first pages draw; one
run is played in a browser to an ending. A finding counts when it comes twice,
the second time with nothing else of ours running, and names the command that
shows it. A part the machine did not let answer says nothing of the game.

**What must not be public holds it too**: a key or a token, and a picture's
record that names a machine. The round takes it out, and no commit that held it
reaches the trunk (2.3).

**Everything else advises.** Every check says in its registration which side of
the line it is on (`side`, 3.1). After a stage has landed, one background
process reads the commit it landed (`pnpm yard read`, `harness/run/reading.ts`),
in checkouts of that commit of its own: the stage's loops, whole; its checks;
the long measures, and the checks that read them. It holds nothing and halts
nothing. `advance` files each part as it is written, so what is found names the
commit it was read at, whatever has landed since:

| Seen | Goes to |
|---|---|
| A check's finding | The first later stage, not done, whose own checks hold it; one that reads the long measures, the next tuning stage |
| A failing test, a defect left open, a diff's fault, an open ask | The next stage in a lane that holds its file, by the lane's paths and the game's own (2.3); in the stage's own lane where none does |
| A missing or failing picture | The next stage that makes pictures |
| A test of the harness's own, or of another game's | An ask to the harness |
| A list for a reader, a check that was not read, one no stage is left for | The stop page |

Each owner gets one late note, worst first (`harness/run/seen.ts`
`WORST_FIRST`), and is told once. STATUS.md and the stop page list everything
open in that order. A finding is closed by a later reading that passes it, or,
where no check reads it, by its note being taken (`harness/run/found.ts`). When
a reading finds that the game cannot be played through, a fight that cannot end
being the one kind that needs the long measures, `advance` says `do not host`
(2.4) and opens a fix round of the stage that landed it.

| A check's verdict | Read as |
|---|---|
| pass | Well. A list's entries are still shown. |
| fail | A finding, by the check's side and class: a rule, a band, a list. |
| blind (the player succeeds over 95% of the time) | A band's finding. The measurement moves to where the player loses and the check says where. No change may be made from the blind reading. |
| undecided (the interval crosses the band's edge) | Not read. No change may be made from it. If the band is narrower than two intervals at its seed count, the target is a report and is marked so. |
| untrusted (the level's certificate is missing or stale) | Not read. No change may be made from it. |

A verdict also says how much it examined. A check declares the least it must
see, read from `plan.ts`: a census over enemies must see every enemy the plan
counts. Under that count the verdict is `fail`, whatever it found. A check that
looked at nothing has not passed. One whose record could not be made for its
tree (2.3), or whose measure stuck, failed at every start or was stopped by the
machine, was not read: it says why, names its log, and accuses nobody.

A stage no check is registered for (T3, F7) lands like any other, and `advance`
asks the session, in one line, to read its result against the stage's words.

A round held by a fault of the harness's own is ended again once the harness is
fixed: `pnpm yard advance --game <id> --regate <stage> --why "<what was wrong>"`
takes back the fix round that end opened, gives its count back, and asks again at
the current trunk. It is a `by hand` row, and is refused once the fix round is
launched.

A run whose stages stood at a gate when this rule came goes on from where it
stood at its next `advance` (`harness/run/in-flight.ts`): what held a stage is
dropped, a round a gate had opened and nobody had launched is taken back, and
the round before it is ended as any is.

### 2.7 The degraded mode

When the certificate still fails after its loop ends (2.5), or the harness's
kind of player stands at weak go or no-go (4.4). Only the check registered as the
certificate (`certificate`, 3.1) decides it: a card nobody plays closes nothing.

1. The flat-game check decides. If the best searched deck is under 1.3† times
   the median deck and model players with tools do not beat the baseline
   either, the game has no depth to find. That is a content finding and goes
   to the pool with the bold lens, once.
2. Otherwise the reference level is closed. Every number that waits on it
   (4.8) stays at its draft value. No cut, no economy change, no enemy
   resize. Structure checks and buffs backed by the lab still apply.
3. The run goes on: content, screens, art, the wiki, the pages.
4. Every stamp on every page reads untrusted, and the grade cannot be "tuned".
5. A later reading whose certificate passes opens the level again.

The run ends with a game and an honest grade. It does not end at A5 with
nobody told.

### 2.8 The grade, and what halts a run

| Grade | Means |
|---|---|
| **Tuned** | No rule or band is open, and nothing is left to settle before hosting. The reference player holds its certificate, and the harness's kind of player stands at go (4.4). Every core band that decides the grade holds on the frozen read. |
| **Complete, untuned** | The game can be played through. A rule or a deciding core band is open, or a level of trust is closed, or the frozen pool disagreed with confirm. |
| **Not done** | The game cannot be played through, or the run is halted. |

A proposed number does not decide the grade. The core bands, and which do:

| Core band | Its line | Source | Decides the grade |
|---|---|---|---|
| Hard is beatable | The reference wins 25% or more | owner: "about 25%"; "Even an AI player should be able to beat hard." | Yes |
| Hard's centre | Four Dollars: within 10† points of the reference's rate on the anchor. A new game: the same centre, carried. | The centre is the owner's verdict on Four Dollars (L121). The width is proposed. On a new game the centre is a verdict about another game. | Four Dollars: yes, printed "width proposed". A new game: no, until a person gives a verdict on it. |
| Something goes off | The control line of 5.5 | control | Yes |
| No dead status | The interval of forced-in against forced-out excludes zero (L116) | ledger, no free number | Yes |
| A poor start still wins | Half† the overall rate (L134) | ledger† | No. Read and printed. |

A band on a proposed number is read at every stop and printed beside the
grade. It neither grants "tuned" nor withholds it, and no cut rests on it
(3.4). The grade line says so in words: "Tuned on 4 deciding bands; 1 more
read on a proposed number: inside." On a new game it adds "Hard's centre is
anchored on another game."

On the frozen read a core band holds when its value is inside the band. At
1,000 seeds the interval is about 3 points either way. A value inside the
band and within 3 points of an edge holds, and is printed "near the edge".
There is no third state at the grade.

The grade is the first line of the last page. `pnpm yard status --for final`
computes it.

A run halts, with one message to the owner, for these and nothing else: a game
that cannot be played through, past its stage's fix rounds, its premise attack
and its step back; the disk floor; more than 20%† of image requests failing in a
batch (art pauses, and the game goes on with drawn stand-ins for cards and
relics only); the harness's own process tree holding the machine more than one
core above its slots for 20 minutes† (a lock whose every slot is busy reads a
little over its slots, since the runners that hold none work too); an API that
does not come back after the prefix's probes; a deploy or other confirmed
action. A stage's end the machine did not let answer (the playable test not
answered, a lane whose packages do not install, the trunk's checkout in the way)
halts nothing and opens no round: the stage waits with the reason, and the next
advance ten minutes or more later asks it again by itself. Twice the game's plan
in agent-hours sends a message and does not halt (2.5).

**The restart job.** Only a session can launch a workflow, and a wake-up set
inside a session ends with it. So a job on the machine starts a headless
session with one instruction: run `pnpm yard advance`. It is system
configuration. It is installed once a machine after the owner's yes, like the
hourly browser guard. It also tells the owner when the run ends. Without it a
run stops when its session ends, `STATUS.md` says "stopped: no restart job",
and the next session carries on from disk.

## 3. The check layer

### 3.1 The record

One registry, `yard/harness/checks/`. One record a check.

```ts
type Check = {
  id: string;                    // "bold.spike-proved"
  rows: readonly RowId[];        // the ledger rows it holds
  level: "data" | "engine" | "lab" | "reference" | "reader";
  cls: "gate" | "band" | "advisory";   // advisory: a census, a list and nothing else
  side:                          // which side of the line its findings are on (2.6)
    | { is: "unplayable"; codes: Record<string, Unplayable>; why: string }   // the fault codes that are, each as which of the six
    | { is: "private"; why: string }
    | { is: "advice"; why: string; beforeHosting?: true | readonly string[] };   // settled before a build is hosted
  measures?: readonly MeasureId[];  // the long measures it reads: a reading makes them before it (2.5)
  certificate?: true;            // the one that decides the reference level (2.7)
  stages: readonly StageId[];
  on?: { player: Rung; difficulty: "hard" | "regular"; acts: readonly [number, number] };
  target?: TargetId;             // its band, in targets.ts; never a literal here
  bill?: { arms: number; seeds: number; interval: number };
  plants: readonly PlantId[];    // at least one
  least?: (plan: Plan) => number;  // the fewest things it must examine
  needs?: string;                // what a stage it reads makes for it to read; every brief of that stage prints it
  run(game: Game, ctx: Ctx): Promise<Verdict>;
};
type Verdict = {
  check: string;
  state: "pass" | "fail" | "blind" | "undecided" | "untrusted";
  value?: number; interval?: readonly [number, number];
  examined: number;              // how many things it looked at (2.6)
  stamp: { player: string; difficulty: string; acts: string; seeds: string;
           mechanicsHash: string; contentHash: string; commit: string; load: number };
  faults?: readonly Fault[];     // { code, path, message, row, fix }
  entries?: readonly { path: string }[];   // an advisory check's list; no reasons
  evidence: string;
};
```

A table without its stamps is not a result. Every comparison is on paired
seeds with an interval (P4), against the game before the change (P5). Three
seed pools: dev to work, confirm to confirm, frozen read once a stop. A second
frozen read fails.

A check that reads something a stage makes (a file, its columns, a field the game
declares) says so in `needs`, in a sentence with no number, and the landing section
of every brief of every stage it reads prints it. Without it the seat learns the
input only from the first failure, and a rule that asks nothing of a game lacking
the thing (a map, a wiki) passes a game that built it its own way (the HN check,
2026-12-10).

### 3.2 Gate, band, advisory

A class says what kind of answer a check gives. Whether a finding holds a stage is
its `side` (3.1), and for almost every check it does not.

| Class | Holds | Examples |
|---|---|---|
| `gate` | A kept row with a yes or no and no fair exception, of the six kinds in 1.5. Also the harness's own structure: a schema, the certificate. | Text from data. Peek, back out, staging kept. Arrivals wait a turn. The scry property. No control clipped. Every enemy its own picture. |
| `band` | A measured target whose centre or edge is the owner's, a matched reference datum's, or a control's (3.4). | Hard at 25% or more. Something goes off. The shape of enemy growth by act. |
| `advisory` | A census. Every loose row. Every kept row that cannot be decided yes or no. Every †, invented or inferred number. Every reference figure whose population does not match the player it is read on. | Rarity identity. Summon counts. Pace against the reference game's base difficulty. Always-picks. |

An advisory check makes a list and nothing else. It is no stage's to mend,
justifies no cut, and asks nobody for a reason. Its count is on
every page, and the page does not call any entry an outlier. The owner called
a weak caller who brings a hard person a good fight. A designer who must
explain every entry stops writing one.

A kept row held by a census differs in one way. A stage that departs from the
sentence logs the departure in "Decided in your seat" and builds both variants
(1.5).

### 3.3 Levels of trust, and plants

| Level | Instrument | Open when | Decides |
|---|---|---|---|
| data | Lints over content, text, story tables and code | Its plants fail it | Structure, counts, story rules, word rules, draft numbers |
| engine | Random and greedy play, examples, fuzzing | Tier 0's seven properties pass | That mechanics work as written |
| lab | The discovery tool: fixed decks into fixed fights | 4.2's limits are met for the claim in hand | A named claim about a card's use, an upgrade, a build |
| reference | Whole runs on Hard by the reference player | The certificate holds for this mechanics hash, and the kind of player stands at go (4.4) | Every balance number |
| reader | Model readers | The reader passed this run's planted frames and pages | Whether a screen reads, a scene makes sense, a build goes off |

A recorded human run outranks all five (4.6).

Every check has a plant: a defect made on purpose that it must catch.

- For a correction with a historical state, that state is the fixture, in one
  of three forms (3.8).
- Data, engine and screen plants cost seconds and are required.
- A play-level check gets a direction test: a planted change moves the measure
  beyond its interval. It runs on Four Dollars at trunk, as an override
  (enemy health halved must move pace), at small samples, once a harness
  version. `content-probe` has one act, four fights and 14 cards. It keeps the
  lab's own tests and proves no play-level check.
- A dose series, whose smallest dose caught is the check's resolution, is
  recorded for the core bands of the grade and for nothing else.
- A plant is written from the ledger row by an agent that did not write the
  check.
- **Two reds make "caught".** A check counts as catching a correction when it
  fails on the fixture and also on a plant of another form of the same fault,
  written by that other agent. One red is "this form" (section 9).
- The null pack: every value, pair and status check reports nothing above
  noise on a pack of renamed equals.

`pnpm yard selftest` runs the plants and the null pack. It runs when the
harness changes, after any `harness:` stage inside a game, and at data level
at T0.

### 3.4 Targets and where their numbers come from

`yard/harness/targets.ts` is the one place a target lives. A brief names a
target and never restates a number.

| Source class | Is | May be |
|---|---|---|
| `owner` | An unhedged number or a verdict the owner gave | A gate or a band |
| `reference`, matched | A datum of the reference game, tagged read or counted, whose population (difficulty, skill slice, sample) matches the player and difficulty it is read on | A band |
| `reference`, unmatched | The same datum read on another population. The reference game's base-difficulty and first-run figures, read on the strongest player on Hard, are this. | Advisory on that player. A band on the rung the figures describe: the newcomer on Regular. |
| `reference`, inferred | A figure the research inferred (the growth ratios are) | Advisory. It sets draft numbers. |
| `control` | A line read from the gap between a state that must fail and a state that must pass, both named by the owner (5.5) | A band |
| `ledger†` | A number a maintainer proposed in the ledger | Advisory. Listed on every page beside the value measured. |
| `invented` | A target a run made up, with its `because` | Advisory. No cut rests on it. |

Every `reference` target carries its population as data. The check that reads
it compares the population with its own `on` field and classes itself. That
is the rank 1 correction held at the level of the datum: "You should always be
baselining it against the most skilled version of yourself."

A † stays on a number wherever the number goes. `ledger check` fails a target
whose ledger row carries a † and whose class is `gate` or `band`.

A game may not move a target. It may add a game-level row, which is
`invented`. A ruling written between stages that restricts the player cites a
ledger row, and an agent that did not write the ruling judges whether the row
says it. Otherwise the ruling is logged as invented and gates nothing. That is
the rule that would have stopped lint 22.

### 3.5 No check reads a label its author typed

| Typed label | Its computed twin |
|---|---|
| A cap's `job`, or a `why` for keeping it | Nothing is read. A cap is removed by default (5.5). |
| An encounter's shape tag | Derived from data: how it is won, what presses, waves, summons, how its steps relate. |
| A lead's hint | Rendered from the encounter's data, as card text is. |
| A relic "breaks the constraint" | The relic's effect paths against the mechanic module's tuning paths. |
| A rule's `stacks` flag | The promise rows of `plan.ts`, written at design time (6.4). |
| An archetype tag | Read from effect data (scaling source, multi-hit, draw, block, status, energy). |
| A change's purpose | Computed power on paired seeds (5.4). |
| A cause's label | Only a measured cause carries a change (5.4). |
| A ruling's citation of a ledger row | An agent that did not write the ruling judges whether the row says it (3.4). |
| A buff "tried first" | Written and judged by an agent that did not propose the cut (5.4). |

### 3.6 The bill, and noise

- Every measured target declares its arms, seeds and expected interval. A job
  prints the total before it runs. A whole lab pass at 48 fights and two seeds
  is about 72 thread-hours (estimate, from the builder's 12 at 16 fights and
  one seed), so its search stages run on the top claims only.
- A band narrower than two intervals at its seed count cannot be a band. It is
  a report. At 300 seeds that covers the greed gap, the poor-start ratio and
  the anchor's 10 points; they are read at 1,000 seeds once, at the last
  reading, or reported.
- A tuning pass reads the win rate and the checks its change can move. The
  full scorecard is read at the end of a phase. Results are reused when the
  paths they depend on did not change.
- Each family of tests has an error budget. A pair counts only when it repeats
  on fresh shuffles and beats the null pack's best pair.
- Every fitted or labelled thing records its split-half agreement. Under 60%
  on the decisions that matter it is not used (L89).

### 3.7 Who may change a check

`yard/harness/check-files.txt` lists every file that holds a check, a
threshold, a plant, an exempt list or a known-findings list, wherever it
lives. The word counter's targets in the client package are on it. A stage
that is not a `harness:` stage cannot merge a change to any of them.

Escapes are counted: a band's game-level row, a default a theme changed in
its bible, a departure from a kept row, an entry on the known-findings list
(capped at 30, each expiring at the next stop). Each is judged by an agent
that did not build the thing it excuses. The count heads "Decided in your
seat". An entry in an advisory check's list is not an escape and needs no
reason.

### 3.8 The ledger as a test, and the backtest as a command

`yard/harness/ledger/rows.json` holds every ledger row with its mark, its
binding (kept or loose), its scope and its holder; a row of one game also holds
`alone`, why it is that game's and no lesson for the next (1.5).

| Holder | Needs |
|---|---|
| A check | The check exists and has a plant. |
| A default | A path into the chassis or the scaffold, and its example. |
| An edge | Two stage ids in `graph.ts`. L13 is one. |
| A brief line | The line, and one observation that shows the brief was followed: a count or a reading some tool prints. A line with no observation is "held by prose alone". That is the binding that failed in the first game: P1 and P3 were saved lessons, and the session built the opposite. |
| A stop item | The part of the stop page. |
| `none` | Its proxy. |
| `pending: <unit>` | A `BUILD.md` unit that has not landed. Allowed while the harness is being built. |

| Command | Fails when |
|---|---|
| `pnpm yard ledger check` (in `pnpm game`) | A row of one game says no reason it is that game's alone, or an every-game row says one. A row has no holder. A bound check, default or edge does not exist. A bound check has no plant. A loose row holds a gate. A † number is classed gate or band (L136). It prints the count of pending rows and of rows held by prose alone. The pending count must be zero before the acceptance run. |
| `pnpm yard backtest` | A check named in section 9 passes on the fixture it must fail on. It prints section 9's table with two columns of results: the fixture, and the second form. |
| `pnpm yard selftest` | A plant is not caught, or the null pack shows a finding. |

**Fixtures.** A commit is not something a trunk tool can run. A fixture has
one of three forms, and `harness/fixtures/index.json` names the commit and
path each was taken from.

| Form | Used for | Proved by |
|---|---|---|
| The anchor game | Anything that must run on the build the owner played: the reference's rate, C2, the spike checks, the cap census, the breakers | The shipped expert with its old weights, on Hard, over three acts: wins and reach inside the interval of what was measured on that build (2 wins in 220; 71% through Act 1). The engine differences since then (the one-panel scry, the short-pile shuffle) are listed with what each moved. |
| Content exported as JSON at a commit | Data checks: lint 22's content, the economy step's proposal, rules 86 to 90, the Act 1 Regular tables, the state where Act 3 cost less than Act 2, the state before ruling 13 | Lints read a `Game` value, so they read the export. The export of trunk equals trunk's live `Game`. |
| Frame facts | Screen checks: the tray over the hand, the clipped side button, the 87-word screen | Taken once at their commit. A fact file from trunk gives the same verdicts as the live page. |

An old engine rule (rule 90, a scry that did not shuffle) is a plant that
restores the old behaviour, with the rule's old text cited. A correction whose
fixture cannot be made is re-marked in section 9 before `backtest` first runs,
never after.

**What a new game is told.** `harness/brief/test/carried.test.ts` generates
every brief of every stage for a game with no rows of its own and holds that
each kept every-game row reaches it: a row a brief line holds is named in each
stage it is carried to (`intake/carry.json`), a row a check or an edge holds
in the briefs of that check's or edge's stages, and a row held by nothing a
seat is told names the check, default or judge it waits on. No row of another
game is in them. A lesson is said once, where it is decided (a stage's text,
or a carried line), and by its row's id elsewhere; the stage texts keep their
page.

What cannot be measured is printed under "Not measured" on every page, never
as a pass: fun, whether finding the strategy is fun, tension, whether a scene
feels right, which style the owner loves, whether the difficulty feels right
before a verdict exists, motion and sound. Beside it: the rows held by prose
alone, with their count.

## 4. The players

"Self-evals have to get to make a good game. You have to get good at playing
the game." The players are listed in the order they are built and trusted.
Each one's numbers are trusted only as far as the one after it has checked
them. A recorded human run outranks all of them.

| # | Player | What it is trusted for | Checked by |
|---|---|---|---|
| 1 | The search pilot and its valuation | Playing one fight | The mode table, a second pilot, behaviour tests |
| 2 | The deck lab and the discovery tool | A named claim about a card, an upgrade, a build | Held-out fights at two seeds |
| 3 | The reference line on Hard | Every balance number | The certificate |
| 4 | The challenger and the held-out players | Saying the reference is wrong | Their own runs on paired seeds |
| 5 | Model players with the engine's tools | Claims, surprises, feel | The lab; reader calibration |
| 6 | Recorded human runs | The benchmark | Nothing. They are the ground. |

### 4.1 The search pilot and its valuation

The fight pilot is a one-turn search with a leaf that values the position.
The strength work of the whole harness goes here first, because the lab, the
reference line and the model players' tools all call it.

| Work | Why |
|---|---|
| A leaf with a horizon: a status is worth its stacks times the hits still to come times the turns left; a card is worth more when it will come round again. | The shipped leaf priced Grit by this turn's damage and missed the owner's strongest card. |
| Rollouts to the end of the fight at elites and bosses. | The checker measured a rollout pilot 5.9 HP a fight above the lab's pilot. The pilot's slack was as large as the effects being read. |
| A second pilot (the rollout pilot) reads every flagged claim again. | A claim can hold on held-out fights and be a habit of one pilot. |
| The mode table's "used the wrong way" list is a gate at zero. | It replaces the regret test against a deeper search, which is the same pilot with more time. |
| Stage A2 for every new game: a behaviour test for each mechanic action, and a weight search on harvested fights. | The first game's leaf took three passes to learn waves, Habits and drinking. No weight fitted to another game ships in the package. |

### 4.2 The deck lab and the discovery tool

`packages/discover` is the lab and the discovery loop: a reference shell,
card values in and out of it, uses, upgrades, relics, pairs, a build search,
held-out confirmation. It was checked independently. It found the card
discarded for Grit and the worth of an upgrade blind, found every planted
combination but one, and did not find the owner's winning build.

**What it may gate today:** a named claim about one card's use, one upgrade's
worth in a run, one day-off policy, or one build against the expert's builds,
when the claim holds on 48 or more held-out fights and repeats at a second
seed. A table row is "in this shell, on these fights, by this pilot". Nobody
ranks cards from one run.

**The checker's nine missing things, scheduled.** Unit ids are `BUILD.md`'s.

| # | Missing | Fix | Unit | What waits on it |
|---|---|---|---|---|
| 1 | Two seeds by default; a claim counts only when it repeats | Two seeds and 48 fights an arm are the defaults. One seed prints "one run, not a finding". | Q1 | Every lab claim |
| 2 | A read of copies | Each card is read at one, two and three copies. The search adds by the marginal copy. The probe's three-copy test turns green. | Q1 | Card tables; always-picks |
| 3 | Flagged claims read by a second pilot | The rollout pilot re-reads every flagged claim. | Q1 | Pair claims |
| 4 | "Far more than its peers" tested on held-out fights | The size is tested there, not only the sign. | Q1 | Upgrade and spike claims |
| 5 | A gauntlet that holds every boss, and the fights where runs die | The gauntlet is every boss of the act plus the top fights by the reference's deaths, the same at every seed. | Q1 | Every lab value |
| 6 | A search that stops at the ceiling | A best build that ends fights near full health returns `blind`. The search then ranks by damage a turn and turns to win, and moves to the next act's fights. | Q1 | "The strongest build"; the bold bands |
| 7 | Acts 2 and 3 | The lab's setup takes an act. A run can start at Act N from a given build. A searched deck enters an act at the reference's median state at that act's start (health, gold, relics, flags, the rarity counter), with the deck swapped. | Q2, Q3 | Pairs that multiply; the owner's deck; the whole-run certificate |
| 8 | A drafter that turns values into runs that beat the expert | A drafter that drafts toward the lab's best legal decks. No fit. A fit is tried later and kept only if it beats that. | Q4 | The reference line. This is the go line (4.4). |
| 9 | A pilot and a reference fitted to the game in hand | Stage A2, and the weights and death census moved out of the package into the game's folder. | X4 | Any second game |

Until item 7 lands, no claim about a three-act build is made, and the page
says so.

### 4.3 The reference line on Hard

The ladder: random, greedy, the one-turn search, the search with the new leaf
and the drafter of item 8, that with rollouts at elites and bosses. The top
rung is the reference player. Every table names its version and the mechanics
hash.

Everything the loop learns goes into `strategy.json` in the game's folder:
values by use and by copy, pair and build values, upgrade values, kept claims
with their rules, a note for each boss and elite on what beats it (L33), the
ladder. The drafter, the leaf, the model players' tools
and the card table read it.

### 4.4 The certificate, and the go line

`cert.json`, keyed to the mechanics hash (effects, rules and statuses, not
enemy sizes) and to the reference player's version. It also reruns when the
reference's Hard win rate or its map of deaths has moved by more than 10
points since it was issued. Tuning reads it and returns `untrusted` without
it.

| # | Test | Pass | On |
|---|---|---|---|
| C0 | **Outcome against people.** Each player kind plays Hard on the builds that recorded human runs exist for. Its rate of reaching each boss is set beside the humans'. | A reading with its count, not a gate. Under ten human runs it prints "n = k, not a measurement" and moves no trust flag. Today n is 0 (4.6). | The harness, and each game once a human has played |
| C1 | **Planted content.** `content-plant` draws a pack with answers it keeps: a card whose second use is the card, a pair that multiplies, an engine, a decoy, two upgrades, a build-bound relic. And the null pack. | Every plant found, the decoy below the median, nothing above noise in the null pack. | Each game |
| C2 | **The first game, blind.** The loop on the anchor, names scrambled, in a tree with no notes. | The spend of the Grit card in the top five uses. Study above a relic above Rest. The value of a free draw rising with the copies of the Grit card. "Nothing pops off" reported. A best three-act build with draw, Grit, multi-hit and Block together. | The harness |
| C3 | **The reference beats the rung below** on Hard, three acts, 300 confirm seeds. | 15† points on reaching the final boss, interval above zero. | Each game |
| C6 | **The ladder is a ladder.** | Every rung beats the one below. Random wins nothing. No absolute bar. | Each game |
| C7 | **Nothing is dead to the reference** on Hard. | Every card played or spent, every relic fires, every elite taken in some share of runs. | Each game |
| C8 | **The challenger** (4.5). | No challenger line beats the reference on paired seeds. If one does, it is absorbed and C3 to C7 run again. | Each game |

C4 and C5 of the evals design are cut (0.3, row 11); the numbering is kept so
the record still reads.

C1 plants the first game's kinds of answer, at fight level. Run-level plants
(an upgrade worth more than a relic, an elite that pays, a shop that beats the
upgrade), a deck that wins by thinning, and a plant sized at a third of the
Grit card's effect all need a generator for a run layer. No unit holds one, so
they are not in the first build. Every page that shows C1 says "fight-level
plants only". A plant of "a line that wins through the mechanic alone" is
drawn only for a mechanic that declares `secondWay` (6.1).

**The go line.** "Self-evals have to get to make a good game. You have to get
good at playing the game." Whether the harness's kind of player is good is
read once, on the anchor, on Hard, over three acts (BUILD.md, Q4). The shipped
expert won 2 runs in 220 there, and the owner nearly won on a second run and
then won. A margin over that expert is not "good". So the line is the owner's
own floor and the owner's own findings.

| Outcome | The line | Then |
|---|---|---|
| **Go** | The reference wins 25% or more, and C2 holds in every clause, the owner's deck included. | Tuning opens. The rate is the centre of Four Dollars' band. |
| **Weak go** | C3 passes over the shipped expert, and either the wins are under 25% or a clause of C2 is missed. | The lab and the structure checks gate. No balance number moves (2.7). Every page prints the clause that is missed. |
| **No-go** | C3 fails. | The same, and a second spike of the same size on a different premise: the untrained model with the engine's tools makes the choices between fights, and the search plays the fights. The feasibility study names that model as the default model player, and says the expert's deficit is "mostly in building the deck". |

While the kind stands short of go:

- The player is the gameplay lane's next unit, again, with no fixed hours. The
  flat-game check (2.7) is built with Q4, because it is needed the day Q4
  reports.
- Units in other lanes that touch other files and need no player go on. Their
  waiting would buy the player nothing.
- A new game's theme phase may run. Its Act 1 does not start below weak go.
- `yard new` prints the standing in its first line: "the player stands at weak
  go; this run will end complete, untuned". It does not refuse.
- No retune of Four Dollars moves a number under the harness until the kind
  is at go, C0 has printed its count, the challenger exists and `backtest` has
  run (BUILD.md, Q5, Q6, K1). The first game moved numbers on a player nobody
  had checked. That order is not repeated.

### 4.5 Model players, the challenger, the held-out players

The default model player is an untrained model with the engine's tools. It
reads the game's manual and may call the engine: the legal actions, a
simulation of a line, the search's suggestion. It carries to the next game
with nothing retrained. That is the feasibility study's recommendation.

| Seat | Has | Plays | Its output counts when |
|---|---|---|---|
| Expert | The tools, the wiki, the pool | One act or one boss from a searched build: 30 to 150 actions, not 800 | The lab confirms its claim on held-out fights at two seeds |
| Challenger | Half have the strategy file, half are blind | Its own line, in its own runs, on the reference's seeds. One act from a given build while a claim is worked; whole runs only in C8. | It reaches further or holds more health at each boss than the reference, interval above zero |
| Held-out | Nothing but the wiki. Their results feed no change. | The last scorecard, once | It can only fire one way: they beat the reference. The page says so. |
| Breaker | The tools | The blind paired test, the sizing of a direction's step, and the before-and-after reading (5.6) | It tells the planted variant from the base |
| First-timer | The front page only. No tools. | Act 1 on the text game | It counts surprises |
| Browser pilot | The real client | The first 20 minutes: intro, hub, three fights, a shop | It reports defects |

One seat in each panel is another model family. Codex runs are counted
against the plan and play the lab and single acts. Whole three-act runs by a
model happen only in C8 and F6.

A model that beats the reference means the reference is wrong and the numbers
read on it are closed.

### 4.6 Recorded human runs

Every run, human or bot, is its start plus its action keys, replayed for
options and state (`packages/protocol` runlog). The play copy records every
run the owner plays. `pnpm sim:runlog` compares a run with a bot decision by
decision, by kind of decision.

**No human run is recorded today.** The owner's runs on Hard were played
before the recorder existed. The folder for them is empty, and the trunk
refuses saves from the anchor's build by content hash. What is known is in
the owner's words: the second run "died on the final boss ... and it was
close"; later, "I finally beat a run"; the card spent for Grit is "incredibly
powerful"; an upgrade is worth more than any bot knew; the winning deck was
"draw-heavy, plus strength gain, plus multi-hit, and then plus big blocks".
Until runs exist those words are the benchmark, C2 is how they are tested,
and every page says "human runs: 0".

So the owner is given something to play first. V1 serves the named tunings of
the retune, marked "draft, not measured", and records every run played there.

`pnpm yard owner-runs` runs after every session the owner plays and at every
stop. It prints its count first. A run whose build is not the tree's is read on
the build that wrote it: a scratch copy of the commit its header names, made
under the disk plan's floor and removed after, runs that build's own reader,
and the report says which build each run was read on. Only a run whose commit
the repository does not hold, or whose build is older than the reader, stays
refused (`harness/run/on-build.ts`). It reads `strategy.json`'s `uses` (each
`{card, use}`, the use `play`, `spent text` or `marks`) and its `upgrades` (a
card each), and the certificate's C0 gap at `cert.json`'s `c0.gap`.

| Reading | Then |
|---|---|
| The human's final deck beats the search's best deck in the lab on held-out shuffles | Discovery reopens. The deck becomes a regression case like C2. |
| The human reached further than the reference on the same build | C0's reading is updated. With ten runs or more, a gap that grew marks the tuning done since the last certificate untrusted. |
| A kind of decision where the human and the pilot disagree and rollouts from the true state favour the human | A pilot defect, with the positions as behaviour tests. |
| A card, upgrade or route the human used that `strategy.json` does not hold | A claim, sent to the lab. |

Three of the four rows act on a single run, because one deck that beats the
search is a fact and not a rate. Only C0's rates wait for ten.

With no stops there is no owner run, and nothing replaces it. The last page
says how many human runs the game's numbers have met: none.

### 4.7 Where reinforcement learning would enter

Not on any game's critical path. The study's one-week pilot runs first, with
its pass and fail lines written before any run. If it passes, a trained model
enters as a fight pilot beside the rollout pilot: paid in the lab's fight
value, used as the second pilot of 4.1, and admitted to the ladder only
through C0 to C7 like any rung. An adapter is tied to one game and one content
version, so it is never the reference for a game being built.

### 4.8 Which numbers wait on which

| Number | Starts as | Trusted after |
|---|---|---|
| Effect structures, counts, text, story tables | The designers' | The data checks. No play. |
| That a mechanic works as written | | The engine level |
| A card's use, an upgrade's worth, a buff to a weak card | Draft numbers from the reference curve | The lab, within 4.2's limits |
| Enemy health and damage by act | The reference game's growth ratios, flagged draft | The reference level: A6 for Act 1's shape, F3 for final sizes |
| The economy: healing, upgrades a visit, prices, days off | The chassis defaults | F3, from the lab's upgrade and relic values in one unit, then whole runs |
| Any cut to a card, relic or option | Not made | The reference level, and the proposal gate (5.4) |
| Hard's table | The table being tuned | F3 |
| Regular's table | Not written by hand | Generated from Hard's after F3 |
| The newcomer's win rate on Regular | | Reported, marked uncalibrated until a first-timer's recorded runs exist (L43) |
| A three-act build claim | | Item 7 of 4.2 |
| The Hard band's centre | For Four Dollars, the reference's rate on the anchor. For a new game, that rate carried over, marked "anchored on another game" and advisory. | A person's verdict on this game. It is measured again whenever the reference player's version changes. |

## 5. Tuning

### 5.1 The order

Hard first, against the strongest line, over the whole run. Inside a tuning
stage: cards, statuses and scaling; enemy growth by act; fights (spread, pace,
elites); the economy; luck and greed; then Regular; then the lower rungs,
read and never used as a dial: the proposal gate refuses a change whose
reading comes from a rung below the reference (5.4). All three acts exist in rough form before any
act is tuned (L92). An act is judged by the build that leaves it (L67).

### 5.2 The bands

All for the reference player on Hard unless said. Class and source follow
3.4. A † stays wherever the ledger has one.

| Target | Line | Class and source |
|---|---|---|
| Hard is beatable | The reference wins 25% or more. Under that the players block: "Even an AI player should be able to beat hard." | band, owner |
| Hard's centre | Four Dollars: the reference's rate on the anchor, ±10†. A new game: that centre carried, until a person gives a verdict on the new game. Measured again when the reference's version changes. | Four Dollars: band, owner verdict, width proposed. A new game: advisory. |
| Ordinary fights, per act | Both ends of the spread exist: some fights are clean and some cost a lot. No fight is a fixed tax (L65). The figures (clean 15 to 40%; the 90th percentile at least 12% of max health) are the reference game's base difficulty and first runs. | The shape: band. The figures: advisory on the reference player, a band on the newcomer on Regular, and a band on the reference once R1 has recounted them for the top difficulty and for winning runs. |
| Pace | One-sided and coarse: "see if we're way the fuck off." It fires when the median ordinary fight, in runs that did not go off, is more than a turn under the matched figure. A run that went off has no floor on turns and no ceiling on clean fights. Until R1 has the matched figure, the base figure (3 turns, then 4 to 5) is read on the newcomer on Regular. One-turn closes over 5%† are listed. | advisory until matched, then band (L68, L77, L80) |
| A healthy run dying in one ordinary fight | Rare (L7) | advisory at 1%† |
| Elites | At least one an act by the player's own choice. The forced-risky build scores higher on the next act than the forced-safe one (L69). | band |
| Something goes off | 5.5 | band, control |
| Enemies grow by act | For the built deck, turns to kill and cost per ordinary fight do not fall from one act to the next (L123). Median enemy health by act is printed beside the reference's counted figure once R1 has one. | band. Fixture: the state where Act 3 cost less than Act 2. |
| A deck that never built | Loses by Act 2† (L123) | advisory |
| Every archetype is worth building | Each archetype's best lab build beats the reference's median run on Hard, or the archetype is buffed (L25, P3). | band |
| A lopsided deck can choose | A forced-archetype deck's best route differs from the default route and does better than the same deck on the default route (L23). | advisory, printed for each archetype |
| No dead status | Each status's cards forced in against out: an interval that excludes zero (L116). The plant "a status that ends with its turn" gives the scale, which is printed. | band |
| Luck | The quarter of runs with the poorest early offers wins at least half† of the overall rate. On the richest quarter, pure greed does not beat the reference's own line (L134). Read by quartile of early offers, forced by key, once at 1,000 seeds. | The half: advisory. Greed not beating the reference: band. |
| Greed | Take-every-pay-later and take-none both win less than the reference (L71) | advisory on the size |
| Always-picks | Cards only, never a day off. Cards taken in over 90% of offers in every archetype are listed (L34). | advisory at 3†. Answered by buffing rivals, never by a cut. |
| Regular | Every number generated from Hard's by one step. The step's size comes from R1. | gate that it is generated; advisory on the size |
| Skill pays | The win rate rises with the ladder rung. On Regular the reference's rate is read and set beside the newcomer's: "if you're able to win 1 in 4 times then I should be able to streak" (L49). | The ladder: band. The gap: advisory at 40 points†. |
| A pick rate among days off | No target exists (L128). | n/a |

The days off are unequal on purpose. "Rest is something that you do when you
have to." An option nobody strong takes is a finding to explain, never a
number to raise by weakening another option. A card that is always welcome is
not a fault either: "you never are sad to pick up a fucking adrenaline."

### 5.3 A low win rate is a player finding first

When the Hard win rate is under its band, the first stage is a player stage:
the lab, the challengers, the human runs if any. Easing is allowed only after
that stage finds no stronger line.

Every accepted change is marked eases or hardens, by what it did to the
reference's win rate on paired seeds. The **easing ledger** counts both for
the whole run. "The band was reached by easing in N of M changes" is on the
last page. A weak bot once read Acts 2 and 3 as too hard while the owner
nearly beat Hard; this is the tripwire for that.

### 5.4 The tuning round and the proposal gate

One round (`tune-round`):

1. **Measure.** A job: the reference, Hard, the run as it stands, dev seeds.
2. **Diagnose.** Two agents blind to each other, one from the tables and one
   from the content. Each finding gets a cause table: the claim, the probe
   that showed it, labelled measured, inferred or guess. A refuter tries to
   break each cause. A player doing what no competent player would is a
   player defect, fixed with a behaviour test. The game is not tuned round it.
3. **Propose.** `{ target check, the change as overrides, the cause, expected }`.
4. **The gate.** Two things are computed on paired seeds and never declared.
   A change **hardens** when the reference's Hard win rate falls, and
   **eases** when it rises. A change is a **cut** when it touches the
   player's side (a card, a relic, a status the player applies, an option,
   the economy) and the reference's leaving build then scores lower on the
   fixed gauntlet snapshot. Enemy growth hardens and is not a cut.
5. **Probe.** Each change runs as an override on paired dev seeds and is kept
   only when the target check moves toward its band and the interval excludes
   zero. A failed probe is a result and is kept.
6. **Mid-check.** An independent agent re-measures the round's headline
   claims on confirm seeds.

The gate refuses:

| Refused | Row |
|---|---|
| A cut, unless its target is one of two: the Hard win rate still above its band after enemy growth was tried, or a true infinite. For the first it needs the recorded numbers of the growth probe that failed. | L128, L135, P2 |
| A cut to answer an always-pick, or to even out a pick rate. Rivals are buffed. | L34, L128 |
| A cut whose "buff tried first" was written by the agent that proposed the cut. The buff is written and judged by another. | L135 |
| A change read on a check that is blind, undecided or untrusted, or read on a rung below the reference | L64, L66, L89 |
| A cut whose target is advisory, † or invented. Enemy growth toward a carried centre is allowed and is marked "toward a carried centre". | 3.4 |
| A change whose cause is labelled inferred or guess. The cause is probed first. | L66 |
| A change that offsets a number moved in the same stage | L66 |
| A change to a pinned owner number. An owner's example is not pinned: it may move with its cause table, and the change heads the change list. | L72, L81 |
| A change that removes rest on demand. Where the mechanic declares `secondWay`, a change that tries to make the two ways equal. | L70, L115 |
| A change with no cause table | L66, P9 |
| Putting back a cap that 5.5 removed, unless it passes the first row | L125 |

A path moved back and forth twice in `changes.tsv` triggers a premise attack.

### 5.5 Bold by default

"This is all built very conservatively ... games are meant to feel like you're
breaking the game a little bit." The first game's harness turned caution into
a lint, and the session's habit is to under-shoot (L138). So what asks for
power is held at least as hard as what restrains it: by a default, by a band
whose line comes from controls, and by the proposal gate.

**What "goes off" means.** It is defined in engine terms in `targets.ts`,
before any check uses the phrase.

- Growth: in a boss or elite fight, damage a turn over the last third of the
  fight against the first third.
- The big turn: the best single turn against the act's median enemy health.

A run went off when either measure clears its line in at least one such
fight. A spike is a scaler whose route clears the growth line with the
partners it names; one that clears it alone or among filler is
self-starting, a fault (BRIEF 5.24; "Routes" below). Until 2026-12-10 a card
was a spike when the starter deck plus that one card cleared the growth line,
which rewarded exactly the card that needs nothing beside it.

**The lines come from controls, not from a †.**

| Control | Must |
|---|---|
| The anchor, of which the owner said "there's nothing that feels like it's going to absolutely pop off" | Fail |
| The reference game's own spikes at their published values, modelled on the chassis. The owner's example: "Like a demon form". | Pass |
| The first game before ruling 13, where two relics reached Grit 17 by turn 12 | Pass |

Each line is set in the gap between the failing control and the lower passing
one, and the gap is printed. A measure that cannot separate them is rewritten.
The ledger's "3 times†" is not used. By arithmetic on published card values,
not a run, the card the owner named reaches about 2.5 times from turn 2 to
turn 8, so that figure would have failed the owner's own example.

| Rule | How it is held |
|---|---|
| **A spike in every deck, proved with its partners** (L124; BRIEF 5.24) | Every scaler that clears the growth line (`routes.line`) clears it only beside the partners the routes measure names; none clears it alone or among filler. `bold.spike-proved`, band, owner. Each archetype's route is named at A3. |
| **More than one way** (L122; BRIEF 5.24) | Separate arranged routes that clear the line: more than one (`routes.count`; the reference game carries about three a character, `routes.count-reference`). Two routes that need the same partners, or where one feeds the other, are one. `bold.routes`, band, owner. |
| **No card carries a deck** (ledger LN70) | No card a player can hold, the starter's included, is far stronger than the rest with nothing arranged, and no starter card does the starter's work. `bold.far-stronger`, advisory: a reading the tuning stages are given, never a fault (LN380), while a card that wins a run by itself fails `balance.no-cruise`; "One card far stronger" below. |
| **Not solved** (BRIEF 5.24) | No route rides every one of the strongest player's winning decks over whole runs (`routes.one-route`), read on at least `routes.least-decks` decks; the reference game's most-held scaling card sits in up to about three quarters of a character's wins (`routes.share-reference`). `bold.one-route`, band, owner. |
| **Something goes off** (L114, L133) | The share of the reference's wins on Hard that went off. Its line comes from the same controls. Band, control, and a core band of the grade. |
| **Systems that multiply** (L122) | A system is a damage channel in the damage function: hits scaled by a stat, damage over time, retaliation, the mechanic's own payoff. The lab finds at least two winning builds whose largest channel differs. Pairs are taken from effect tags, a few hundred, at 100 fights or more, on damage dealt a turn where a product shows. |
| **Enemies grow by act** (L123) | The reference game's ratios set the draft numbers and are reported. The band is the shape for the built deck (5.2). Sizes are set against the reference player's bold build, never a weak bot. |
| **No cap for safety** (L125) | **Removed by default.** A cap is a limit on how far a scaling effect can grow, in any spelling: a `when` that switches it off above a number, a trigger's event, once an encounter or exhaust on the source of the scaling, a carry cap, a plain small number where its peers scale. At A3 each is found and removed. No reason is read, typed or asked for. A cap comes back only as a cut through the proposal gate (5.4): the loop finder returns a true infinite without it, or the Hard win rate is still above its band after the growth probe. The page prints caps removed and caps kept, each kept one with the number that kept it. The plays-per-turn limit is the stop for true loops. |
| **Power meets power** | A build too strong for the band is first met with enemy growth. A cut needs the failed growth probe (5.4). |
| **The ratchet** | A tuning stage may not end with fewer of the reference's wins going off, or lower absolute damage on the fixed gauntlet snapshot, beyond the interval. |
| **The inflation index** | Player damage and enemy health against the reference game's scale, reported each round, so both sides cannot rise together unseen. |
| **Engines are named** (L120) | Lasting growth for no energy every time a card is drawn or spent is listed for the designers and the lab. Not a fault. "Two relics reach Grit 17 by turn 12" is filed under spikes found. |
| **Win-more keeps its edge** (P1) | A list of compounding payoffs, each with the cost it carries. For the designers. Advisory. |
| **Summons** (B 5.13) | Counts, not stat lines. A census of calls per action and heads in a room. It is a list. |

**Routes** (BRIEF 5.24, the owner: "you want the player to feel like they're
breaking the game a little bit but you want them to have more than one way of
doing that. And you don't want something where it's just 'use it by itself' or
like the card that gets more powerful when you just place it at the end").
`pnpm discover:routes --game <id>` (packages/discover/src/scalers.ts,
routes.ts) writes `<runs>/<game>/lab/routes.json`, which the three checks
above read and judge at the line.

- **A scaler** is read from content as data, never from a list a designer
  writes: an amount that grows `per` a count core keeps (cards played this
  turn, a status's stacks, scries made, steps filled), a hit repeated against
  a status that adds to every hit, a lasting trigger that adds to a kept count
  each turn (it reads the turns that pass) or on a recurring event (it reads
  that event's tally). A module's own card is read only when its module states
  what the card reads, through the contract member `scales` (a function of the
  game and the card, giving the counts in the module's words); with no
  statement its cards are listed unread and the checks fail by name.
- **Three decks a scaler**, on every boss and elite of the game, on Hard, by
  the lab's pilot: the starter and it (alone; read again at a second and a
  third copy added while it stays under the line, as the lab reads any card,
  since another copy is no arrangement); the same with the partners that
  feed it best, found by search (each a card whose worth beside the scaler,
  beyond its own, has an interval above zero; at most a few, named); and the
  same among filler drawn at random from the pool's other cards. Each is read
  as growth from the start: damage a turn over turns 7 to 9 against the base's
  (the starter less its scalers) over turns 1 to 3, on fights read to turn 9
  with every enemy's health and the player's raised so none ends first. A
  deck's own ratio cannot see a scaler whose count starts again each turn.
- **Verdicts.** Self-starting: it clears the line alone or among filler, and
  not with its counts held at nothing (an amount per a count read at its base,
  a repeated hit as one hit of its total, a lasting trigger gone). Strong: it
  clears it as well so held: its size carries it, not a count, and it is no
  route (a module's card cannot be held so, and keeps its reading).
  Arranged: it clears it only with its partners, and they do not clear it
  without it. Rides: no route of its own, but beside a self-starting scaler it
  lifts that one (it joins that route). Dead: none of these. What arranging
  costs is read on the fights as they stand: the turn from which the route's
  damage a turn catches a filler deck's, what it gives up before, and what each
  wins.
- **Against each other.** Routes merge when one names the other a partner or
  their partner sets are at least half the same. The strongest player's whole
  runs (the reference, or a line drafted by the lab's card values when the
  reference takes no card or wins too few) give each route's share of the
  read wins, and how alike two winning decks' added cards are.
- **The line** (`routes.line`) sits between controls, as goes-off's does: the
  first game's starter and the starter with a one-time gain of a stat (the
  reference game's Inflame) fail; the starter with the reference game's Demon
  Form at its published value, planted, and with the first game's own Demon
  Form shape pass. The fix for a self-starting scaler is a count the player has
  to arrange, never a cap (L125).

**One card far stronger** (ledger LN70, 2026-12-10, the owner: "do we not have
a harness check that would detect for something like drive home that's just
much more powerful than the other abilities?"). The routes measure reads only
scalers, gates at A3 and later, and `bold.one-route` is undecided when the
strongest player takes no card, which is a starter that carries the game. So
`pnpm discover:strength --game <id>` (packages/discover/src/strength.ts)
writes `<runs>/<game>/lab/strength.json`, which `bold.far-stronger` reads at
T5, A3, A6 and F3. T5's job runs it beside the forks; a gate whose result is
missing or stale makes it first. It reads every card a player can hold, the
starter's and the reward pool's, none excused for being in the starter, on
every case of every act entered at full health on Hard, by the lab's pilot.
Cards are played as the game deals them, and the stand-in for a card is the
game's own dead card, so the slot sees whatever a module does with a card. The
starter's work sees only what the log credits. Past `strength.unnamed`, a hit
a module tells with no card fails as hidden, and health it takes as lost
health (which the log names Bleeding, whatever card its event names) leaves
the verdict untrusted. A hit it tells as another card's reads as that card's:
the slot alone sees it.

Since LN380 (2026-12-14, the owner: "No one card should be run-winning by
itself", and a card far stronger than the rest is allowed) the check is an
advisory: each card it names below is listed with its reading for the tuning
stages, and fails nothing. (Until 2026-12-22 a card that won a run by itself
failed `balance.no-cruise`, which went with the per-card census it read.)

- **The slot.** A card's worth in a deck is the deck with it against the same
  deck with the game's junk in that slot, paired fight by fight; its excess is
  that less the median card's. In the starter as dealt, a card fails when its
  excess is at least `strength.times` the next strongest card's (the resampled
  bound at least `strength.bound`) and at least `strength.share` of the
  starting health a fight, one card at a time (`strength.group`): two cards
  that far above the rest together hide each other here. Random drafts are
  read and printed beside it and decide nothing: which drafts are drawn moves
  them, and a fight entered at full health does not see what a card costs a
  run.
- **The starter's work.** The starter's fights are played again step by step,
  each hit on a foe credited as the balance read credits a person's run (a
  hit inside a card's play, or after a module's event naming a card, is that
  card's). A starter card fails when its share of the damage exceeds its share
  of the effort of the starter's cards that deal any (the steps it acts in,
  weighted by cost) by `strength.work`, beyond the noise.
- **Why two.** Each catches what the other misses. The owner's Drive Home
  (b357c55c0) reads only 1.3 times the starter's Cairn in the slot at the
  lab's pilot (1.9 times with a search six times as wide): the starter's walls
  keep the hero alive, so each is worth nearly as much health. Only the work
  sees that it takes 58% of the damage for 28% of the effort. A pool card far
  stronger than the rest, or one whose strength is what it keeps or draws, is
  in no starter's damage; only the slot sees it.
- **Set aside, and why.** The share of all work over whole runs (probe
  "share") fails the owner's case loudest, but needs a recorder in core and a
  run player that wins, which no game has before its first play (the second
  game's search rung lost 20 runs of 20), and it credits a feeder nothing. The
  plain card built from the pool's medians (probe "lift") reads the owner's
  card at 2.5 times the next, but its plain card for a module's card is that
  module's own code. A thinner deck as the stand-in, tried first here, draws
  the strongest card more often whenever another is out, so every card's
  reading carries part of the strongest's (the median card read -2.4 health a
  fight on the owner's build). What a card asks of the player (probe "choice") fails three of the
  first game's accepted cards in its tenfold nine-turn fights and moved Drive
  Home from 8.8 to 3.1 between seed pools. The research's own split is the
  same: a card worth much in every deck with nothing arranged is an auto-pick,
  one whose worth swings with the deck around it is synergy
  (docs/yard/research/card-craft.md R8.2).
- **The lines** (`strength.*`) are proposed, the owner having given no number,
  and every stop page lists them. Each sits between the first game as he played
  it (must pass) and the second game as he played it or a planted card far too
  strong (must fail), measured on a dev pool and confirmed on another.
- **The fix** a fault prints is his: make the card need arranging (what it
  counts or needs is something the player builds or chooses, not what every
  deck or the starter deals), or raise two rivals to its height; never a cap.
- **`bold.one-route` beside it.** It reads a route's share of the strongest
  player's winning decks, and is undecided when that player took no card: every
  deck it read is the starter. That is right for its own question, which needs
  decks that differ, and it stays; a starter that carries the game is
  `bold.far-stronger`'s, which reads the starter itself.

### 5.6 Tunings as named override sets

A variant is a file of overrides by path in the game's `variants/` folder. The
engine, the sim, the lab, the text game and the browser all load a game with a
variant, and a save names its variant. The first game's named tunings are the
same thing under an older name.

- **The base is the bold build.** The owner has given the direction (B 5.10),
  and by L138 the asked step is what ships. `base` carries the bold critic's
  list (a condition removed, a multiplier added) once each item is measured.
  `bold-1` goes one step beyond and is built the same way, never by scaling a
  number. The cautious first draft is not shipped.
- **A direction makes two.** The asked step and one beyond, both served.
  Intake restates which axis it read and why. In B 5.11 "tight" and "loose"
  were a supposed case; the ask before them was "swingier".

| Axis | The owner's words | Unit |
|---|---|---|
| Swing | swingy, loose, tight | The share of wins that go off, and damage growth through a fight |
| Difficulty | easy, hard | The Hard win rate |
| Pace | fast, slow | Median turns |
| Anything else | | Intake names the check that moves, and logs it |

- **A step is what a player can feel.** One step is the smallest change the
  breakers tell from the base, blind, in three runs, which is what the owner
  plays. One step beyond is told from the step in the same way. No step has a
  fixed size. Eight points of win rate cannot be felt in three runs.
- **The blind paired test** calibrates the breakers. Each plays two builds
  with no labels: the base, and one planted variant (flattened, with scaling
  removed; or inflated, with one card that wins alone). It must say which went
  off and where. A breaker that cannot tell is replaced. No seat of the stage
  can plant a build blind, so `advance` plants them when it launches a round
  with breakers (`harness/run/blind.ts`): both builds made from the game's own
  content by core's shape alone (every scaling amount of the cards and relics
  set to none; one starter card that deals damage made to outlast every
  enemy's health, for nothing), kept outside the repository under blind names
  that the session driver plays (`--build`), the key sealed by its hash in the
  run folder. The triage unblinds them after the players (`yard blind
  unblind`). A mechanic module's own growth is code, and the flattened build
  does not reach it.
- **Did it get better.** Once a phase the build before tuning and the build
  after are played blind by the breakers. What they say is reported. It does
  not move the grade: a preference is taste, and fun is on the "not measured"
  list. The held-out players take no part. They read the last scorecard, once
  (4.5).
- **What a variant costs.** A variant keeps the base's mechanics hash where it
  can: numbers and switches. Where it changes an effect it gets its own lab
  pass and the page says which of its numbers are certified. The wiki
  describes the default variant and says so.

## 6. Content and story

### 6.1 The order, and the contract

Story outline and cast. Then the defining mechanic. Then the rules as data
with the design's promises. Then the pool. Then every enemy and encounter of
all three acts in rough form. Then Act 1 in full, then the rest. Numbers come
after the players.

A game is typed content on the shared chassis plus its own mechanic modules
behind the contract (`packages/core/src/mechanic.ts`, built in X4; the page is
`docs/yard/harness/X4-contract.md`): `init` and `run` (its state in a fight and
in the run, plain JSON in the save), `hooks` (`turnStart`, `turnEnd`, in a
fixed order by role), `canPlay`, `endTurn` (the end-turn payload the turn
search grows), `beforeBlock`, `draw`, `intentHidden`, `observe`, `narrate`,
`check`, `rules`, `tuning` and `writes`, with roles `defining` and `risk`, and
one declared property, `secondWay`: whether the mechanic alone can finish an
encounter. Four Dollars' mechanic declares it (L18). A new game's need not, and
nothing forces it to. A risk module writes none of the defining module's state
or limits and bills only at a later turn's start. That holds L62 by structure,
by the check of its declared writes, and by the engine's comparison around
every risk hook. `plan.ts` in the game's bible (`yard/games/<id>/bible/plan.ts`,
written by T4) is the part tools read: the modules' ids, the growth systems,
archetypes, counts, the hub's places, and the promises. `mechanic.contract`
reads it beside the modules (T4's gate).

Content is TypeScript. `checkGame(game)` in `packages/lint` returns faults a
generator can fix from. Authors loop on it until no gating fault remains.

### 6.2 The story, checked before anything is built

T2 writes the story as data (`story.ts`): cases with their slot (spine or
pool), their lines, the facts each states, the people each shows, the pictures
each uses; the seams between acts; the cast with wants; the named objects; and
`spine.must`, the facts the outline says every run has to see.

The twelve rules of `noir/story-v2/for-the-harness.md` were written for one
story, and the owner gave that story's shape as examples: "This is something
where I'm going to give you an example"; "you can write the story that is
about how each act's big bad is masterminding their city"; "If we're going to
do this sudden switch into the occult". So the twelve split in two.

**Any story.** These gate. They are of the kinds in 1.5: the content is whole,
and the game says nothing false.

| # | Rule | Check | First read at |
|---|---|---|---|
| 1 | Every piece reads as intended in any combination | Each case's people, objects and facts are introduced on the spine or in the case itself. 1,000 sampled runs show no case before what it names. | A4, F1 |
| 2 | What the outline calls needed is on the spine | Every fact in `spine.must` is stated by a scene every run sees: shown by its picture or said as it would come out in talk, never a line written to carry it (6.8). By default the list holds each boss and why it must fall: "why do we care about taking down the boss". | T2 |
| 9 | Every enemy and person has a picture of their own | No painting carries two people, and one person keeps one look. A likeness measure compares every two cast paintings and lists the pairs closer than the closest accepted pair, for a reader: three files of one face are still one face. | G1, G3, at the manifest, before any batch |
| 10, the words | No text says a thing has no effect | No player-facing string says so | A4, F1 |
| 12, the facts | Dates, ages and years agree | Everywhere they appear | A4, F1 |

**This story's method.** These are defaults. T2 takes each one or drops it
with a reason, and the choice is listed in "Decided in your seat". Where a
default is taken its check is advisory.

| # | Default | Its check, when taken |
|---|---|---|
| 2 | A genre turn is named on the spine | The turn is in `spine.must` |
| 3 | Each boss's reason is felt before the fight | Spine lines before the fight name what the boss did to someone the player cares about. With a reader. |
| 4 | One villain is behind every act | The graph of who pays or answers to whom has an edge from every boss to the villain, on the spine |
| 5 | Recurring people have wants and placed lines | Every recurring person has a want and a placed line. No dead person speaks again. |
| 6 | A collectible makes the path the right one | The dealing rule simulated over many routes: every run ends inside the promised count, and two routes meet two finales |
| 7 | The genre turn is teased, never sprung | Each tagged hint before the turn has an innocent reading in the same case, and the count rises by act. With a reader. |
| 8 | Cutscenes cap each act. No forced fight follows a boss. The player heals fully or nearly. | Every seam has a closing and an opening. Nothing between a boss's close and the next safe place is a fight. |
| 10, the reward | An optional step pays | Any reward that is not empty. The owner's list was "something like". A step that does nothing and does not say so is allowed: "that's an aesthetic choice." |
| 11 | One object carries the hook | Each named object is traced through every seam with no gap |
| 12, the tone | Refrains once a speaker | A list |

Four Dollars takes all of them, because they came from its rewrite. A second
theme may have no villain behind its acts, no collectible and no genre turn,
and nothing here forces one on it.

The plot beats an owner gives are examples. The writing is the harness's to
make whole (B 5.14). A hook that does not fit the tone is a reader's finding
at T2, with three alternatives proposed and one picked.

### 6.3 What every game inherits

Chassis defaults, each with an executable example. The example is a test of
the default, not a rule on every game. A theme may change a default in its
bible with a reason. That switches the example off for that game and lists the
change in "Decided in your seat".

| Default | From |
|---|---|
| Telegraphed intents; death restarts the run; Regular and Hard; a card reward of 3 or 4; four days off an act | L8, L42, L50, L6, L24 |
| An enemy that arrives shows its intent and acts a turn later | L117 |
| A choice over several cards is one panel; opening it undoes nothing staged | L141, L143 |
| An effect that reads N cards sees the lesser of N and the draw and discard piles together. After a shuffle the cards are not marked as newer. | L144, B 5.15 |
| A second use of a stacking mechanic opens everything the first arranged | L142 |
| Any card anywhere shows its upgraded face. A scarce action can be opened, read and left, with no reroll. | L118, L119 |
| A boss offers only rares. The chance of a rare rises until one is seen. | B 5.14: "part of all the games" |
| A card's face shows its rarity by a convention players know: a border, or a banner and trim | B 5.14 |
| Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place. No forced fight. | B 5.14 |
| Upgrade and rest are at the home, in every act | B 5.14 |
| An optional objective pays something, and no text says a thing has no effect | B 5.14 |
| No clock: no rule fires on an announced turn, and nothing counts down. Pressure comes from who is in the room. | L75 |
| Every enemy shows its pattern on hover and in the wiki | B 5.15 |
| A run opens with an introduction | L109 |
| Every run is recorded; the player is told and can turn it off | B 5.13 |

### 6.4 Text generated from mechanics, and the right rule

- Card, relic, intent and status text is rendered from the effects the engine
  runs. Nobody writes it. A lead's hint is rendered the same way.
- `rules.json` in the game's bible is the source of the rules: a stable id,
  the sentence a player reads, its kind, the ids of its examples. The rules
  document and the wiki's rules pages are generated. A behaviour rule with no
  passing example fails.
- **Promises.** `plan.ts` holds what the design promised, written before the
  engine: "X stacks", "Y is a second way through", "Z shuffles when short".
  The rules must cover every promise, and each promise names its example. A
  builder cannot drop a promise by not flagging a rule.
- Enemy pages state behaviour as sentences checked in simulated fights. Odds
  are rounded. An "always", "first" or "on turn N" sentence needs an example
  (L54). Every encounter and every form of one says what selects it (L84).
- Player text carries no dates, no "ruling", "owner", "changed from" or "used
  to", and no rule sentence over 45 words (L102). The word list catches these
  words only. A reader reads a sample of pages for any other telling of how
  the game came to be as it is.

Three measures catch a rule that works as written and is the wrong rule. The
owner's two newest gameplay corrections were both this.

| Measure | What it is | Class |
|---|---|---|
| The fizzle census | For every operation, the share of its resolutions in the reference's runs that did nothing: a scry that revealed no card, a draw into a full hand, a status on a dead enemy. An operation over a set share is listed with the states it fizzled in. | advisory, on every page |
| Sibling edges agree | Two operations that read the same zone behave the same at its edge, or the one that differs carries a `why`. | gate |
| The value of the second use | For each promise that says "stacks": the lab value of using it twice, less once, is at least its value once. The owner's word was "anti-synergistic", and that is a number. | band |

And the examples: each stacking mechanic played twice with a frame of the
second use that shows the earlier cards; a scry, then a scry again across a
shuffle, with the loop finder run on it.

### 6.5 The pool, the enemies, the encounters

Each class follows 1.5: a gate is a kept row of one of the six kinds, and the
rest are lists.

| Catches | Check | Class |
|---|---|---|
| Sameness | Cards that share an effect structure once numbers are removed (L35). Cards the lab cannot tell apart, as a cluster. | advisory. A3's sameness critic works from the list. |
| Keyword-only design | A scaling stat has cards that multiply it without naming it: hits, repeats, per-count effects (L35) | advisory at 4† |
| Conservatism | 5.5 | |
| Every archetype is worth building | 5.2 (L25, P3) | band |
| Something pays for variety | The relics and rules that pay per distinct status or card type (L28). The owner was asked about this at stop 1 and did not answer. | advisory |
| Position and statuses | The count of cards that read their place in the hand, and of statuses (L27) | advisory. It is the observation for a brief line. |
| Risk cards sit above the curve | Each risk-resource card's lab value beside its peers at the same cost, with the bill's measured cost (L73) | advisory |
| Rarity | Rares have effect shapes of their own, not a common's shape with larger numbers. Rares are the swingiest by lab variance. Uncommons sit between. "The rules are guidelines": a rare that is simply always welcome is a good rare. | advisory |
| Rarity shown | Every card face in every view carries the rarity mark | gate |
| Dead content | The fire census at three levels (P6): random, greedy, then the reference (C7). A counter the game shows that never moves fails. | gate |
| True loops | The loop finder with the play limit lifted | gate |
| Counts | About 100 reward cards, 50 to 60 relics, about 35 encounters, 25 enemy types, 3 bosses (L44) | advisory |
| Encounter variety | The derived shape of each encounter. Shapes an act and the largest share are reported (L19). | advisory |
| Offers exceed what can be taken | Per act (L22). A promise of the plan. | gate |
| Ways through | Lingering earns nothing: no reward per kill or per turn (L76). Where the mechanic declares `secondWay`, every ordinary encounter can be finished by fighting alone and by the mechanic alone. | gate |
| No clock | No rule fires on an announced turn number. No element counts down (L75). Kept in Four Dollars: "I don't want a timer." Elsewhere a default. | gate where the plan keeps the default |
| Steps | Every multi-step encounter says "in order" or "together" (L79). Every step names its actor's place, its subject and its bystanders (L78). Required fields. | gate |
| One affordance, every thing of its kind | One census: for each kind of thing (enemy, card, relic, status, encounter) and each affordance (hover text, a wiki page, pattern sentences, a picture, the rarity mark), the share that has it. A share strictly between 0 and 100% is a finding. "Only some enemies have the Wiki and the mouseover showing their attack patterns" is the row the owner named. | gate on the named row; advisory on the rest |
| Summons | The census of 5.5 | advisory |
| Integrity | Every id exists; every flag read has a writer; no trigger feeds itself | gate |

### 6.6 Parity with the reference game

Most of what the owner found by playing was something the reference game
does: peek at the upgrade, back out of a shop, every scry card at once, an
intro, a map, a shop scene, glyph intents, few words, a rarity mark. Research
unit R1 writes one table: the reference game's screens, the affordances on
each, the words at rest on each. At T2 and G2 every line is marked present,
or absent with its reason. A line with neither fails. A reference is read for
its reasons (L80), so "absent, because" is a fair answer. A game whose theme
names a second reference game keeps that game's table in its research,
`<docs>/research/parity.json`. The marks are data, `bible/screens.json`, which
the story stage writes: `ours`, `changed` with how, or `absent` with why, one a
line of each table. The gate `parity.screen-list` reads every line of both.

### 6.7 The wiki

One generator for every game, with no game in it. The game supplies its
glossary map to the genre's words (L107), its "how this differs" page, its
examples and its picture table.

| Check | Class |
|---|---|
| A page for every card, relic, enemy, status, encounter and form, each with its picture; galleries with filters; a starter-deck page (L51, L84, L101, L104, L112) | gate |
| No keyword, status or card name unlinked; every link resolves; tooltips on hover (L103) | gate |
| Card text matches effects one to one; every example passes (L52) | gate |
| No strategy on any page (L51) | gate |
| The front page says how this game differs. A first-timer who read only that plays Act 1 and counts surprises (L105). | advisory at 800 words† and 2† surprises |

### 6.8 The words a player reads

`docs/yard/harness/WORDS.md` binds every string a player reads (B 5.21, B 5.22).
The first game's words were built to checks: a critic asked that the call name
the prop on every run, a budget cut every line to about twelve words, the
judges ranked the hook and the structure, and nobody read a sentence aloud. The
repair then took the period's own words out of names. So the harness holds
three things.

- **No stage asks for what made those words.** No stage text budgets a line
  (a screen has a budget, a sentence none), asks a line to name a thing or
  carry a fact, or ranks the hook before the lines are read aloud
  (`brief/test/words-texts.test.ts`). The story rule that held each cutscene
  line to the bible's `panelWords` reads it no more; a cutscene's whole keeps
  its budget.
- **The cold read**, in the reader stage (WORDS.md, "How the harness reads"):
  every line of the game's route, its names and its labels among them, read by
  model readers that saw only what a player saw before it and are told the
  game's period and trade (its voice page), seated each run on the clipped
  line (the game's own story words with what makes them a sentence left out,
  graded on whether a person would say it), the workshop's words on a button
  and a long speech, the owner's line on the first game, and on known-good
  lines with period talk among them. The game's own words are held first, by
  rule, to the voice page's list of period and trade words (WORDS.md rule 9).
  A line fails on whether a person would say it and whether it is understood
  cold, never on a period word in a mouth or a name.
- **Where it gates.** `words.cold-read` gates at F6. `words.cold-read-list`, the
  same answers as a list that blocks nothing, runs at T7, A4, G4, J1, F1 and
  F5; its count is on the stop page with the stage's open items.

Why a gate at F6 alone, and a list before it:

- **A reader's verdict is a judgment, not a count.** On the first game's
  rewritten lines the panel still failed 5 in 60, and each reader alone
  between 3 and 12 (yard/notes/harness-HG-c.md).
  A gate at every stage would send fixers to rewrite good lines until three
  readers pass them, which is writing to a check: the fault WORDS.md exists to
  stop.
- **The words change until the end.** The bible's lines are rewritten when a
  stage first puts each on a screen, the acts arrive at A4 and F1, and
  tuning leaves words behind for F5. A gate before F6 holds words that are not
  yet the game's.
- **F6 holds the finished game at one head**, its pages and its telling. A line
  failed there costs one rewrite, once; a split or a missing verdict is
  answered by running the reader stage; the owner's lines never fail.
- **The list at T7 is BRIEF 5.21's "held to it before its first build is
  shown".** The slice's fixer works from it, and its count stands on stop 1's
  page among the open items. No stop waits for the owner (5.20).

### 6.9 The research, and the lists every later stage is held to

The research tools are one copy, `yard/tools/research`, run on a game's own
folder, `<docs>/research`. Nothing in them names a game: the reader map is
research.md's table of short names and files, the game's own words are
`belongs/own.txt`, and the entries rule is the game's entries file.

- **`research.tags` gates T1.** `tags.py` reads research.md's numbered sections
  and every reader file its table names. Every claim carries a tag, and a
  sentence after a block's last tag is listed. Every citation resolves, and no
  source is named by an address. The measured references
  (`references/references.json`) number at least the limit
  `research.references`, with no picture failed. Before, the session judged
  this gate by hand, and a run with stops read the number as asked rather than
  as a bar.
- **`research.names` and `research.entries`** hold the game's words to its
  lists. The words are those of the bible, the pack, the wiki and the client:
  string literals and JSX text, JSON string values and Markdown paragraphs,
  with comments, tests and settings left out. A name on the list of what
  belongs to one work (`belongs/*.json`) is a hit, given with the row's "use
  instead"; the hero's own word passes, since no row may list it. An entry the
  entries file (`entries/entries.json`) lacks or marks other than usable is a
  hit. A game with no list or no entries file is not asked.
- **Where they gate.** The `-list` checks list the hits at every stage that
  writes those words, from T2 to F5. The checks themselves gate at F6. A hit
  is a fact, but the list it is read against is a judgment: a reader chose
  each row and its match strings, and an unsettled entry waits on the owner's
  reading. A gate at every stage would send fixers to rename what a common
  word caught, or to drop what the owner may yet settle, which is writing to a
  check (6.8). The names change until the end, and F6 holds them at one head,
  where a hit costs one rename, once, after every stop page has shown the list.
- **When T1 ends** its gate records the measured references for the art check
  (`yard/tools/art/check/references/<game>.json`, `record.ts`), so the style
  stage reads the game's own.

## 7. Art, audio and the client

### 7.1 Made for each game, and reused

| | Made for each game | Reused |
|---|---|---|
| Art, generated | The style packet; the cast, one picture a pose, one face a person; card and relic pictures; backgrounds; the home, the map and its districts, the shop; intro and cutscene panels; the shelf cover | `yard/tools/art/codex_image.py`, matting, finals, review sheets, the catalog builder |
| Art, built | A built style's look and models, `yard/games/<id>/art/built/<style>/`: figures with parts and poses, grounds, a card's or relic's small scene | The renderer and `pnpm art:build` (`yard/tools/art/built`), the finals, the art check |
| Art, drawn in code | The game's glyphs, status chips, the rarity mark, the skin's values | Frames, icons, effects, the interface, the skin mechanism |
| Client | The mechanic's panel and its gesture table, the hub's layout data, skin values, cast and plate tables generated from the manifest, the cue table | The shell: session, run log, timeline, stage, layout, shared UI, the fight screen, generic run scenes, test hooks, the frames runner |
| Audio | Patches chosen from the shared library, a CC0 shortlist, credits | The synth, the downloader with its licence check, the loudness report |

A painted picture comes only through the image tool on the owner's ChatGPT
plan, three at a time (L37, P14). Art briefs name the existing tools and forbid
new pipelines (P13). `yard new` adds the game's art folder to the ignore and LFS
rules, and T0 checks a test picture is an LFS pointer (L93). Real references are
kept as a source list and their measures. The images are not committed.

**The built route** (B 5.25). A style is built when its folder in the game's art
folder, `yard/games/<id>/art/built/<style>/`, holds a look (`look.json`): its
pictures are rendered from models, not painted, and none is spent from the image
plan. The folder is data, written by hand and read by the tool:

| File | Is |
|---|---|
| `look.json` | The style's one look: the hero whose idle sets the scale, the camera's turn and pitch, the light, the keyline in voxels |
| `palette.vox` | The style's colours, each `#rrggbb` with an optional glow and jitter |
| `figures/<id>.vox` | A figure: parts of boxes and balls of voxels on pivots, and poses named as the pose plan names them (idle, attack, hit, ...) |
| `scenes/<file>.scene` | Any other picture by its final's name (`bg.<place>.<name>`, `card.<id>`, `relic.<id>`): its size, camera, sky and lights, and the models standing in it |

The formats head `yard/tools/art/built/model.ts` and `look.ts`. `pnpm art:build
--game <id> [<style>]` renders every picture the game's catalog plans, and every
one more the folder models, into the art run's `raw/<style>`, a cut-out's render
written as its matte too; then the finals tool lays them out by the game's own
table. So what comes out is what painting gives: the same keys and poses, one
canvas a character with the feet on its baseline and anchor, the manifest, the
finals folder the client reads and a freeze copies. A figure is rendered at the
size its idle has on the stage, so the finals do not resample it; its height is
its model's beside the hero's unless the art tables state one, and then it is
rendered at that height, its voxels another size, which the command prints; the
middle of its feet comes from the model. A figure faces +x in its model, and one
shown facing left is rendered mirrored with its light, so its face stays lit.
Each raw picture carries the hash of what made it in `raw/<style>/built.json`,
and a run renders only what changed. `final/<style>/built.json` marks the batch
built, for the art check. The renderer is Node alone (no browser, no Blender, no
GPU): the same inputs give the same bytes.

The style stage may make a treatment built (two or three models rendered with
`--raw` and `--out` into its folder) and says what is built and what is drawn in
code. The cast stage and the art batch model and render, look at every picture
and redo by rule, a looker's sentence becoming a change to the model. The
catalog writes no image job for a built style, and the top-up renders it.

**A kind of look is anyone's.** One game's own creatures, characters, textures,
interface, music and names are not. The style stage lists, from its research,
what belongs to the game a look is of, holds every model to the list, and the
packet carries it; the art lookers ask it of every picture (the lens `own`).

### 7.2 Order and budget

References measured (T1). Styles on composed screens, about 80 pictures (T6).
The slice, 15. Cast sheets and a pilot of 30 on composed screens (G1). Batch 1
after staging says who stands where: the pool and Act 1's people and places,
about 300 (G3). One top-up at the join. Batch 2 for Acts 2 and 3 and the
cutscenes, about 180. One top-up. A redo allowance. Art is never on the
critical path.

A built style's pictures are counted the same way and cost no image plan: the
count is what is modelled and rendered, and a render takes seconds.

The count comes from the content, not from a cap. "Every new monster needs a
new skin." At A4 the art plan is counted from the game's tables: one picture
for every enemy and person, every card and relic, every place and panel the
bible lists, plus the redo allowance. That count is the budget, and the
figures above are what it came to in the first game. A card or relic still
without a picture after its redo rounds is drawn in code and listed. An enemy
or a person is not: a stand-in there fails coverage.

### 7.3 The art checks

`pnpm yard art check` gives one verdict for a batch.

| Check | Pass | Class |
|---|---|---|
| Hue spread | Every hue band's share of saturated pixels within the references' share plus 5 points†. The references are the builder's own pick, and the owner said "all of your designs are primarily orange/black". So two more readings: the candidate styles differ in dominant hue, and each prints its red-plus-orange share beside the two discarded palettes (L58). | band (reference, counted); the two readings are printed |
| Vibrancy floor | Chroma inside the references' band, and a floor on the share of strong colour. The owner: "I love the vibrancy." The floor is the picked style's: before a style is picked it is undecided, never passed. | band |
| Busyness | Edge share in the play area at most that of the screens the owner accepted, carried as an anchor (L57). Before the owner has accepted a screen of the game it is undecided. | band (owner verdict) |
| Legible at size | A card's name and cost at hand size; an enemy's intent on the stage | reader |
| One face, one person | Story rule 9, at the manifest, with the likeness measure (6.2) | gate; the likeness list goes to a reader |
| Coverage | Every content key has a picture. Every place and panel the game's bible lists is present (L110). A stand-in drawn in code for an enemy or a person fails. | gate |
| Consistency | Facing, scale drift, matte faults, within the finals tool's limits | gate |
| Weather | Ambient effects are set by flag, and the share of places that have one is printed. No share is a target: "we just don't want rain all the time! Occasionally is good!" | advisory |
| Built | On a built style's finals, what a model route can get wrong: a figure off its baseline (a loose tool or tail reaching below its feet, read from the model, which the finals would stand on the baseline), a pose that is its idle again (it changes under a twentieth of its idle's figure), and two figures that are one model with its colours swapped (one silhouette and one layout of colours: "every enemy has a picture of its own", B 5.14) | gate (`art.built`); a painted style's finals are passed with nothing read |
| The pick | Among treatments that pass, a blind panel holding the references ranks them. Never "the best measures". | reader |

A game's references are the game's: the file its manifest's art names, which
the style stage writes beside its packet, read in the checkout the check runs
in, so a stage's gate in its lane reads what the stage just wrote. The
harness's `tools/art/check/references/<id>.json` keeps a game's research
measures only as the fallback before a style is picked, and there vibrancy
and busyness read undecided. Every stage these checks gate keeps a style, so
at a gate references that record no picked style fail vibrancy (`art.no-pick`)
instead of leaving the band undecided, which would end the stage listed with
its floor never read. A batch holding a picture whose name the check
cannot place fails, with each such file named, and so does a part that
decides and read nothing: a check that looked at too little has not passed.
Coverage asks each enemy for every pose the game's pose plan paints
(`games/<id>/style/poses.json`, written by the style stage; idle, attack and
hit when a game has none), and nothing of the scaffold's stand-in keys. It
holds every content key at G3, not at G1, whose gate holds a pilot. An art
plant reads the game's own folder where its art run's `plants.json` names one.

The owner judges composed screens, so the art check reads them whole: a
picture named `screen.<name>`, or any picture in a folder named `screens`.
Each screen holds at least as many hues as the least of the screens the owner
accepted, and its figure band is at most as busy as their busiest. The measure
scales a screen to 1920 by 1080 before it reads edges, and an upscale fattens
them, so the accepted screens are recorded at each width a game ships and a
screen is held to them at its own width. Each figure of a screen's mask
(`masks/<file>`) keeps its outline on its ground: the difference just inside
and just outside its alpha edge, its median at least and its share under the
line at most, those of the figures the game's references record. The anchors
and the line are in the references' accepted block (`record.ts --screens`,
`--outline`). `art.screens` (T7, G1, G3, F1) and `art.outline` (G1, G3, F1)
read `<art run>/final/<style>/screens/`, where each art stage composes its
fights with the pictures it keeps; a stage that composed none fails.

On a built picture the measures read as follows, measured on the three
prototypes' pictures and the example style's (yard/notes/harness-HK-b.md). Hue
spread and vibrancy read the palette as they read a painting's. Busyness reads
a built ground's figure band, but a block world's edges are regular, so its line
is a built screen the owner accepts, never a painted one. Consistency's matte
faults cannot happen to a render, and its baseline always holds, since the
finals stand the lowest pixel there; the built part reads the feet from the
model instead. Likeness finds a face only in skin-coloured blocks and none in a
beast or a stone figure, so for a built cast the built part's pairs of
silhouettes and colour layouts stand in for it.

The finals tool names no game. A game's art table says what it shows and how
each picture is finished: its own `games/<id>/art/finals.ts`, or for a game
whose art tables are data, the table the catalog plans. The catalog paints
the game's pose plan, and reads the style's packet from the game's folder
first (`games/<id>/style/packet-<style>.md`), where an art stage, which
cannot write the game's documents, may amend it. Before it writes a batch's
jobs, the catalog sizes the run's disk plan again at the art plan's figure
and refuses a batch the volume cannot hold with the floor. One image batch
runs at a time on the machine (a lock in `codex_image.py`), and a batch stops
after three jobs in a row fail.

### 7.4 Two loops, one integration, and the standing screen checks

| Loop | Is | Runs |
|---|---|---|
| `pnpm game` | Gameplay with no browser: typechecks, fast tests, `checkGame`, examples, `ledger check`, the wiki check | Every gameplay and words stage |
| `pnpm gfx`, `gfx:input` | Graphics from recorded frames with no game played | Every graphics stage |
| `pnpm full` | The whole game in a real browser in step with a headless copy | Once before stop 2 and once before stop 3. Nowhere else (L87). |

A stage may call only its own lane's loop. One browser job at a time; every
loop reaps first and closes in a `finally`; the hourly guard is installed once
a machine after the owner's yes (L90).

The looks that found the first game's screen faults are standing checks. They
read **frame facts**, never a live page: for every recorded frame at every
size, each control's box, the words, what covers what, what is disabled, and
what is on screen to say why. The frames runner writes them (BUILD.md, S1). An
old screen is a fact file taken at its commit, which is how a fixture from a
client that no longer exists can still fail a check. The resize sweep is the
one check that needs a live page, and it runs in `pnpm gfx:input`.

| Check | How | Class | Rows |
|---|---|---|---|
| Words at rest | Counted on every recorded frame, against the budget for its kind of screen. The fight screen's budget is the count on the screen the owner accepted, 30. | gate on the fight screen; advisory elsewhere | L74, L108 |
| Glyphs | Every intent is a glyph and a number; every status a chip with a count under its owner | gate | L74 |
| Clipping | Every frame at every size of a named grid: 1024×768, 1280×720, 1440×900, 1920×1080, 2560×1440. Every control's box inside the window. Below the smallest the client scales and says so. Phones are not supported, and the shelf entry and every page say so. | gate | L140 |
| Resizing | A sweep through the grid. Three exact tests: no blank frame; the layout after a resize equals the layout loaded fresh at that size; between two neighbouring sizes of the sweep no control's box moves farther than the window's edge moved. | gate | B 5.13 |
| A pending choice | First, with no reader: no overlay covers the hand, and no control changes state without a visible cause (a disabled control has the pending choice's panel, or the cost it lacks, on screen in the same frame). Then the first-look reader says whose turn it is and what is asked. | gate; reader | L100 |
| The intro | The first-look reader says who they are and what they are doing | reader | L109 |
| The intro, pictured | Two or three screens, each a picture and a line or two, never one page of words, from the slice on: the slice is the owner's first play. There a picture not made yet may be its stand-in, and the stop page names each (`stop/read.ts`); from G4 each screen draws the game's own picture (`screen.intro-read`) | gate (`screen.intro-pictured`) | B 5.24 |
| Staging | A looker says who is where and why in each step's frame, against the step's declared actor, subject and bystanders | reader, advisory | L78 |
| The words | The cold read of 6.8: each line a player reads, shown with only what a player saw before it | reader: gate at F6, a list before it | B 5.21, B 5.22 |
| Input | Peek on every card view. Enter, read, back out, the save unchanged, the same offer on return. Staging unchanged by a choice. | gate | L118, L119, L143 |
| Affordances | 6.5's census, read from frame facts. Every enemy's hover shows its pattern. The rarity mark is on every card view. | gate on those two rows | B 5.14, B 5.15 |
| Screen truth | Every number on the screen equals the engine's observation | gate | L52 |
| Recording | A run played in `pnpm full` replays from its log to the same final state hash | gate | B 5.13 |
| Motion and sound | Not measured in the first build. The page prints "motion and sound: not judged". | n/a | L78 |
| Inputs counted | Not in the first build. Learned in the second game. | n/a | L141 |

Readers are calibrated on planted frames each run (the tray over the hand, a
wall of text, an intro with no "who") and replaced if they pass a plant or
fail a known-good frame. A reader stage writes verdicts keyed by the frame's
hash. The loop reads that cache and fails only on a frame with no verdict. Two
of three readers decide. No model call sits inside a loop's budget.

### 7.5 The client for a second game

The mechanic module's client half is one panel component and a **gesture
table**: each mechanic action mapped to the gesture that makes it. The input
tests and the lockstep driver of `pnpm full` read the table, so a second
game's browser tests are generated, not written.

### 7.6 Audio

Effects are synthesized and music is CC0 (L47). The cue table comes from the
engine's event types. The gate is the audio report: every event has a cue,
loudness and peak in range, every bed with a pinned hash and a licence line.
Whether the music suits the game is not judged, and the page says so.

## 8. What is what

### 8.1 Code in the workspace

All under `yard/` on the one trunk. "Coupling" is what `audit-tools.md`
sections 10 to 12 found tied to the first game.

| Path | What | Today | Must change |
|---|---|---|---|
| `packages/core` | Engine, effect interpreter, text from effects, run layer, examples | Exists | The mechanic contract (the case track's data, state, action and observation, and Drunk, are in core's types). Words as data (about 1,700 lines of literals). Statuses, archetypes, poses, weapons, plate keys and the speaker become content tables. A run that starts at Act N. |
| `packages/mechanics` | Mechanic modules | Holds the first game's two, behind two named slots | They move behind the contract and stay in the first game's package. |
| `packages/lint` | `checkGame(game): Fault[]` | The logic is test cases in `content-noir/test`, about 1,500 lines | New library. Lint 22 is deleted. |
| `packages/sim` | Bots, pool, paired A/B, overrides, census, fights | Exists; `NOIR` on 42 lines; the bench names ten Act 1 cases | A game argument on every command. One machine-wide worker count in the pool. Chunked, resumable jobs. The bench made from the game's own later acts. |
| `packages/discover` | The deck lab and the discovery loop | On `yard-meta`, ready with limits | 4.2's nine items. Its leaf and policy weights move to the game's folder. |
| `packages/content-plant`, `packages/content-probe` | Planted packs drawn anew; the lab's fixed test pack | On `yard-meta` | They stay as they were checked: the lab's own tests. `content-probe` has one act, four fights and 14 cards and plays the first game's mechanics, so it proves no play-level check and no contract. The rehearsal game (BUILD.md) is the second mechanic and the standing proof that a tool is not noir-shaped. |
| `packages/lock` | One machine-wide worker lock | Two pools with their own counts (`sim/src/pool.ts`: 8 here; `discover/src/pool.ts`: 4), and the test runner's | New. Both pools and the loops import it. |
| `packages/content-anchor` | The anchor game | `yard-hub`'s content at 17a6f39b | New package on the trunk's engine. Never tuned. On the check-files list. |
| `packages/players` | Session driver, triage, the model-player runner | A Codex newcomer runner and one brief | One runner with the model as a parameter, the tools bridge, briefs for each seat of 4.5, the claim form, the Codex counter. |
| `packages/protocol` | The text game; the run log | Exists; the run log is on `yard-hub` | Words from the game's table. |
| `packages/wiki` | Generator and checks | Exists; holds 1,366 lines of noir examples and imports client files | Examples move to the game. Art comes through a table the game exports. |
| `packages/client` | The shell | One noir client; 105 of 184 files name a noir word | Split into the shell and the game's skin folder. Loads a variant. The size grid and the resize sweep. |
| `loops/` | `game`, `soak`, `frames`, `gfx`, `gfx-input`, `full` | Exist | Take a game. Budgets scaled by `bench`. |
| `tools/art`, `tools/guard`, `tools/play-server` | Image tool, catalog, finals, review; the guard; the play server | Exist; about 2,500 lines of noir scene data in the art tool; hue and edge scripts in the first game's art run folder | The catalog reads the game's tables. One packet format. `art check` gathers hue, chroma, edge, facing, scale and matte into one verdict. The guard's root is a parameter. The server serves the kept builds by commit (2.4) and lists a game's variants. |
| `harness/bin/yard.ts`, `harness/cmd/<name>.ts` | The `yard` command. One file a subcommand, found by its name, so two units never edit one file: `new`, `advance`, `status`, `check`, `job`, `brief`, `note`, `go`, `direction`, `stage`, `stop`, `owner-runs`, `ledger`, `marks`, `selftest`, `backtest`, `art`, `reap`, `retro` | New | |
| `harness/graph.ts`, `harness/checks/<group>/<id>.check.ts`, `harness/plants/<group>/<id>.plant.ts`, `harness/targets.ts`, `harness/check-files.txt` | The stage graph, the registry (one file a check, found by its name), the plants, the targets, the guarded list | New | The numbers exist as printed lines and notes. |
| `harness/ledger/rows.json` | The ledger as data | New, from `owner-ledger.md` and B 5.13 to 5.15 | |
| `harness/reference/` | The reference game's data: the parity table, pace, growth by act, its two difficulties | Growth and pace are in `docs/yard/research`. The rest is not collected. | Research unit R1. |
| `harness/fixtures/` | The first game's recorded states for `backtest` | New | Three forms (3.8): the anchor game, content exported as JSON at a commit, and old screens stored as frame facts. `index.json` names the commit and path each came from. |
| `harness/scaffold/` | The template for a game folder with a pack that compiles and plays | New | |
| `games/<id>/` | G A.4's tree: `game.json`, `release.json` (the pin the shelf builds from, 2.4), `brief.md`, `bible/` (with `plan.ts`, `story.ts`, `screens.json`, `rules.json`), `content/`, `mechanics/`, `examples/`, `wiki/`, `style/`, `art/`, `audio/`, `skin/`, `players/`, `variants/` | New for each game | The first game stays where it is. `games/four-dollars/game.json` points at `packages/content-noir`, `docs/yard/noir` and its art run. |

### 8.2 Stage scripts, skills, documents

| Path | Kind | What |
|---|---|---|
| `yard/harness/shapes/*.js` | Workflow scripts | The nine shapes. Game-free. Each begins with the standard prefix. |
| `yard/harness/stages/<stage>.<role>.md` | Task texts | What each role of each stage is asked. The kept wording of the first game's lookers, verifiers and tuning heads lives here. They are written and proved by the acceptance run and the rehearsal (BUILD.md), not before them. Research, story, style and mechanic (T1, T2, T6, T3) have theirs from the second game's late notes (unit HA). |
| `yard/harness/head.md` | The standard head of every brief | Paths and the never-list, workers, the lane's loop, seeds, regression tests, the notes file, the late-notes lines, asks, browsers. |
| `.claude/skills/yard/SKILL.md` | Skill | What the coordinating session does: start a game, the `advance` loop, note intake, a stop, revive, what is confirmed. |
| `revive-workflow-agents` | Skill | Exists. Used as it is. |
| `yard/runs/<id>/` | State | 2.1. |
| `docs/yard/harness/` | Documents | This design, the record behind it. The ledger page is rendered from `rows.json`. |
| `docs/yard/research/` | Documents | The shared briefs. A game adds its own under `docs/yard/<id>/research/`. |

## 9. The backtest

Every correction in the ledger, and the later ones in B 5.13 to 5.15. This
table is what `pnpm yard backtest` prints. Until unit K1 has run it, every
verdict is a claim.

| Verdict | Means |
|---|---|
| **Caught** | Two reds. The check fails on the fixture, and it fails on a plant of another form of the same fault, written by an agent that did not write the check. `backtest` prints both. |
| **This form** | One red: the fixture. A new form of the same kind of fault may pass. |
| **On a condition** | Caught once the named thing exists. |
| **Reader** | It rests on a calibrated model reader. |
| **Built in** | A default, an edge of the stage graph, or the way the harness is built. There is nothing to check. |
| **Listed** | A census. It prints, and it enforces nothing. |
| **Not caught** | Said plainly. |

A claim of "Caught" that shows one red is re-marked "This form", and it counts
against the floor of the acceptance run (BUILD.md). A row whose fixture cannot
be made is re-marked before `backtest` first runs, never after.

Fixture forms (3.8): **A** the anchor game; **E** content exported at a
commit; **F** frame facts; **P** a plant that restores an old behaviour; **S**
one of the owner's messages, for intake.

| Row | Correction | Stage | Check | Fixture | Claim |
|---|---|---|---|---|---|
| L42 | Death restarts the run | chassis | No checkpoints in core | | Built in |
| L43 | A first-timer wins about one in four | F3 | The newcomer on Regular, reported | | Not caught. Uncalibrated until a first-timer's runs are recorded. |
| L54 | Wiki odds rounded, order exact | W1 | The enemy page template; "always" needs an example | E: an enemy page with exact odds | This form |
| L57 | A style judged on a composed screen, less busy | T6 | Composed screens; the edge-share anchor | The accepted screens' measures | Composed screens: built in. Busy: this form. Which style the owner loves: not caught. |
| L58 | Not orange and black | T6 | Hue spread on every band against the references; the styles differ in dominant hue; each prints its red-plus-orange share | The two discarded palettes | This form. The references are the builder's own pick. |
| L62 | A drawback is paid later and never costs progress | T3 | The `risk` role writes none of the defining module's state or limits | | Built in |
| L64 | The expert is the baseline | all | Every target names the reference player and its population; the gate refuses a reading from a lower rung | | Built in |
| L65 | Ordinary fights judged by their spread | A6 | Both ends of the spread exist. A fixed tax would be an invented target. | E: the rulings that taxed every fight | This form. The figures are unmatched until R1. |
| L66 | An easy result is a finding | A6 | The verdict `blind` | E: the Act 1 Regular tables | Caught |
| L67 | An act judged by the build that leaves it | A4, A6 | All acts rough first; the leaving build scored on the next act | | Built in. The score has no pass line. |
| L68 | Pace against the reference | A6 | One-sided pace on a matched population | E: the build with a median of 2 turns | On a condition: R1's matched figure. Until then listed. |
| L69 | The risky route leaves a better build | A6 | Elites by choice; forced risky against forced safe | A | Caught |
| L72 | The owner's own drinking table | intake, T5 | Built first as given; a contested rule is a variant at stop 1; "ten" is pinned | S: the table's message | Not caught, and cannot be: nobody knows the owner's numbers first. The cost falls from a build to a file. |
| L74 | Combat read by eye | T7, G2 | Words at rest | F: the 87-word screen | Caught |
| L75 | No clock | intake, T2 | "I don't want a timer" is an instruction and is kept; a turn count from memory is an example | S: both sentences. E: the Heat track's content. | This form. A new misreading of a new example can still pass. |
| L78 | The scene makes sense | G4 | The staging looker | | Reader |
| L83, L91 | A stage closes what it started | `stage end` | The process tree is listed and reaped | P | Caught |
| L85 | A playable build and a status, unasked | 2.4 | The kept builds, served after every merge; `STATUS.md` | | Built in |
| L86, L87 | Two loops; the whole game once | every stage | Loop budgets: a green loop past one is carried, one at its hard stop fails; `pnpm full` in two places | P | Caught; built in |
| L89 | An eval's cost and noise measured first | A5 | The bill; split-half agreement | E: the 27% labels | Caught |
| L90 | Browser hygiene | every loop | Reap, one lock, `finally`, the guard | | Built in |
| L92 | All acts rough before one is fine | A4 | Stage order | | Built in |
| L93 | Pushed; art in LFS | `stage end`, T0 | Push after every merge; the pointer test | | Built in |
| L94 | No hosted CI | the trunk merge | The workflow is set to manual start. No question is asked. | | Built in |
| L100 | A pending choice never looks like the end of a turn | G2 | No overlay over the hand; no control changes state without a visible cause; then the reader | F: the tray frame | This form; the rest is reader |
| L101 to L104 | The wiki is visual, linked, result-only, with a gallery | W1 | The wiki checks | E: the first wiki build | Caught, but for L102: its word list is this form. |
| L105 | A front page that teaches the difference | W1 | A first-timer's surprises | | Reader |
| L109 | An intro | T2, J1 | The parity table; the default; the reader | | On a condition: R1's table. That it works: reader. |
| L110 | The run layer is a place | T2, G3 | The parity table (a map, a shop scene); coverage of the places the bible lists | | The places: on a condition, R1's table. "The town should have some character": not caught. |
| L111 | Every encounter has a way in and a way out | A4 | Story rule 1 and default 8; the joins render | E | This form |
| L114, L124 | Damage that grows; a spike in every deck | A3, A6 | The spike in data, proved by play, on a line set from controls | A must fail; the two passing controls must pass | On a condition: the controls separate. |
| L116 | A status worth building around | A6 | Forced in against out: an interval that excludes zero | E: the status that ended with its turn | On a condition: the plant's scale. |
| L117 | Arrivals wait a turn | A1 | Fuzzing | P: the old rule 180 | This form |
| L118, L119 | Peek at the upgrade; look before you spend | G2 | Input tests; both are lines of the parity table | F | Caught |
| L120 | The card spent for Grit | A5 | The table of uses. The checker confirmed it blind. | A | Caught |
| L122 | Scaling from systems that multiply | A6, F3 | Two builds whose largest channel differs | A | Partly. In Act 1 the pairs do not multiply enough to see. Waits on 4.2 item 7. |
| L123 | Enemies grow by act | A4, F3 | For the built deck, turns to kill and cost per fight do not fall from act to act | E: the state where Act 3 cost less than Act 2 | This form |
| L125 | No cap for safety | A3 | Caps are removed by default and come back only through the gate. An invented rule cannot gate, so lint 22 could not have. | A: Mean Drunk's cap. E: lint 22's content. | Caught |
| L126 | Summons equal to their summoner | intake | The instance fixed and a census printed | S | Listed. It was never a rule (B 5.13). |
| L127 | Cuts are shown | every page | The change list, cuts first | | Built in |
| L128 | No cut to even out pick rates | A6, F3 | No target among days off; a cut to answer an always-pick is refused | E: the economy step's proposal | Caught |
| L129 | Get good first | A5 | The certificate, with the go line in front | A | Partly. The tool found two of the owner's three lines. |
| L130 | The harness finds the owner's deck | A5, F2 | C2; `owner-runs` | A | Not caught today. It is a clause of the go line, so its absence is printed on every page. With a stop, `owner-runs` catches it after the owner plays. With none: not caught. |
| L131 | Tune on Hard | all | Hard is the only table tuned | | Built in |
| L132 | Regular derived from Hard | F3 | Generated | | Built in. The step's size has no datum until R1. |
| L135 | Buff before you cut | A6, F3 | The gate asks for the failed growth probe, and the buff is written by an agent that did not propose the cut | E: the economy step's proposal | This form |
| L138 | The asked step and one beyond | intake | A direction makes two variants, each a step a player can feel | | Built in |
| L140 | No control clipped | G2 | Every frame at every size of the grid | F: the clipped frame, which the old sampled check passed | Caught |
| L141 | A choice shows its cards together | chassis | One panel a choice | | Built in |
| L142 | The second use opens what the first arranged | A1, A6 | The promise, its example and frame, the value of the second use | E: rules 86 to 89 | Caught |
| L143 | Opening a choice keeps what was staged | G2 | The input test | | This form |
| L144 | A short draw pile shuffles | A1 | The property under fuzzing; sibling edges (a draw shuffled and a scry did not) | P: rule 90's old behaviour | Caught |
| B 5.13 | A summons complaint built as an enforced rule | intake | The marks of 1.5, with that message as intake's fixture | S | This form. One known sentence. |
| B 5.13 | Resizing pops | G2 | The resize sweep's three exact tests | P: a planted jump, and the client before the fix | Caught |
| B 5.13 | Nothing recorded what players do | chassis | The run log, on by default | | Built in |
| B 5.14 | A forced fight after a boss; no cutscenes; no heal | T2, F1 | Story default 8 | E: the old seam table | This form, where the default is taken |
| B 5.14 | No outline, no villain behind the acts, no recurring cast | T2 | Story rule 2, and defaults 4 and 5, before any content | E: the old story tables | This form |
| B 5.14 | The genre turn sprung, not teased | A4 | Story default 7 | | Reader |
| B 5.14 | One painting for different people | G1, G3 | Story rule 9 at the manifest, with the likeness measure | E: the old manifest | This form. Three files of one face need the likeness list and a reader. |
| B 5.14 | Upgrade and rest belong in the home | chassis | The default | | Built in. The wish itself: not caught. |
| B 5.14 | Optional steps that do nothing, and say so | A4 | Story rule 10, the words | E | Caught |
| B 5.14 | A card does not show its rarity | G2 | The parity table; the affordance census | F | On a condition: R1's table. |
| B 5.14 | Rares are commons with bigger numbers | A3 | Rarity identity | | Listed. Never forced. |
| B 5.14 | The hook does not fit the tone | T2 | A reader on story defaults 11 and 12 | | Reader. Likely not caught. |
| B 5.15 | Marks on cards that came in after a shuffle | chassis | The default | | Not caught. Nothing measures a mark that is merely not needed. |
| B 5.15 | Only some enemies show their pattern | G4, W1 | The affordance census | F, E | Caught |

Of the 66 rows the design claims: 15 caught, 5 on a condition, 16 built in,
13 this form, 2 partly, 4 reader, 2 listed, 5 mixed, 4 not caught. The first
writing of this table claimed 27 caught. Twelve of those did not meet the
table's own definition, and the definition itself rested on the author's
judgment; it is now two reds.

What is not caught, in whole or in part:

| Not caught | Why | The closest thing |
|---|---|---|
| Which style, which mood | Taste | Stop 1's composed screens. With no stops, the blind panel's pick, logged. |
| "The overall difficulty is well-tuned" | A verdict only a person gives | An anchor once given. On a new game with no stops, the owner's floor of 25% and a centre "anchored on another game". |
| The owner's own numbers for a rule | They are the owner's | Playable variants at stop 1. |
| A new example read as a rule, or a new instruction read as an example | A new misreading | The marks of 1.5, "Read as" on every page, the marks page, the premise attack. |
| The build a strong person finds | The players are not there yet | The go line prints the missed clause. `owner-runs` with a stop. Nothing with no stops. |
| A part of the game the owner pictured and never described | Nobody said it | The parity table and first-timer reports shrink it. Nothing closes it. |
| Whether a first-timer wins one in four | No calibrated newcomer | Recorded first runs. |
| An orange and black palette, when the references are orange and black too | The builder picks the references | The red-plus-orange share printed beside the two discarded palettes. |
| One face on three paintings | Likeness is a judgment | The likeness list and a reader. |
| Motion, sound, fun | Nobody in the harness feels them | Printed as not judged. |
| The rows held by prose alone | A brief line with no observation | Their count on every page. |

## 10. The run with no stops: where it fails silently

| # | Silent failure | Why nobody notices | Tripwire | Then |
|---|---|---|---|---|
| 1 | The reference player is weak and every band is green | It wins where it is measured, and the tuner eases the game until it wins a quarter | The go line on the anchor (4.4). C0's reading, with its count. `blind`. The challenger. The easing ledger. A low win rate is a player stage first. | Tuning does not start, or the grade is "untuned" with the missed clause printed. |
| 2 | The game is flat and the numbers are fine | Bands pass on a dull pool | The flat-game check. The spike proved by play, on a line set from controls. The share of wins that go off, a core band. The blind paired test. The before-and-after reading, reported. | One round back to the pool. The grade cannot be "tuned". |
| 3 | Agents satisfy a check instead of the goal | A threshold raised, an exempt list grown, a label typed | The check-files guard. `advance` reruns gates. No label is read (3.5). Escapes are counted and judged by an agent that did not build. | The merge is refused. |
| 4 | An example is built as a rule | It reads like diligence | The marks of 1.5; a loose row is a list; invented rules cannot gate; every mark is shown to the owner once (1.3) | It is at worst a line on the page, not a constraint on the game. |
| 5 | A wrong early choice is built on | Nothing contradicts it | Open forks kept as variants until the reference reads them. The mechanic ablation in A5. One bounded step back. Story checks before content. | Back to T3, once. |
| 6 | Tuning to the seeds | Dev seeds improve | Confirm seeds for every claim. The frozen pool read once a stop; a second read fails. | A frozen disagreement drops the grade to "untuned" and the last round's changes are probed again one by one. |
| 7 | Tuning that circles, or inflates both sides | Each round looks like progress | A path moved back and forth twice. The inflation index. The ratchet. | A premise attack. |
| 8 | Bands that can never all pass | The open list becomes wallpaper | Bands narrower than two intervals are reports. Open bands are ranked by how far out they are. An error budget per family. | The page shows the worst three first. |
| 9 | A stale player | Content changed after the certificate | The mechanics hash. A 10-point move in the win rate or the map of deaths. | `untrusted`. |
| 10 | Readers share the builder's blind spots | The same model judges its own work | Planted frames each run. One seat of another model family. A deterministic check before every reader. A reader sees only the frame. | The reader is replaced. |
| 11 | The text game and the browser disagree | Each loop is green alone | `pnpm full` in lockstep, twice a game. The run log replays to the same hash. | A gate. |
| 12 | Taste judged by ceilings | The safest picture scores best | Floors as well as ceilings. The pick by a blind panel. | n/a |
| 13 | Cost with no ceiling | No stage has a token budget | Agent-hours and model runs against a measured plan; the progress rule; step-back bounds; the art plan and the Codex counter | A premise attack at twice a stage's plan. One message to the owner at twice the game's. A loop ends when it stops making progress. |
| 14 | The session stops and nothing restarts | Nobody is watching | The restart job on the machine starts a headless session that runs `advance` (2.8). State is on disk. | A new session carries on. Without the job, `STATUS.md` says the run is stopped. |
| 15 | Agents die in an outage | A stage has no result | The prefix's probes. `advance` never retries a stopped stage fresh. | Revive from transcripts. |
| 16 | The machine or the disk | Slow stages read as weather | The harness's own process tree, not the machine's load. The disk plan at T0 and the floor before every batch and job. Only kept builds are stored (2.4). | New jobs wait. Halt at the floor. |
| 17 | A ledger row with no real check | The row says "lint" and nothing runs | `ledger check`: each row resolves to a check with a plant, a default with its example, an edge of the graph, or a brief line with its observation. Rows held by prose alone are counted on every page. | `pnpm game` fails. |
| 18 | The second game is the first one renamed | It passes every check | The mechanic judged against every earlier game's glossary at T3. The rehearsal game in every loop keeps the tools general. | Back to T3. |
| 19 | A † number is wrong | It reads like the owner's | The source class. Every † beside the measured value on the last page and in `retro.md`. | The owner's first play corrects the default for every later game. |
| 20 | "Finished" with a bad game | Exit 0 | The grade, with the source of each core band. The release pin waits for a yes. | The first line of the last page says which. |
| 21 | An unfinished build is published | Another session deploys the site, and the site builds its games from the trunk | The release pin (2.4). `stage end` refuses a stage that moves it. | The shelf keeps building the pinned commit. |
| 22 | A gate passes because it looked at nothing | A census over zero enemies finds no fault | `examined` on every verdict, against the least count from `plan.ts` (2.6) | `fail`. |
| 23 | A stage runs for the first time with nobody there | Its shape and text were never proved | The rehearsal runs every stage once with the session watching. The `first run` mark in `state.json`, and its count on the last page. | The page says which stages. |
| 24 | `stage end` hangs on a push | An expired write token for the art store loops and neither fails nor ends | The token is renewed before a push that carries pictures. A push has a time limit and a fault code of its own. | A fault, then a retry. |
| 25 | Agents fail each other's loops | Parallel units share a tree | A unit's checks take its declared paths. Only the integrator runs the whole-game check. | n/a |
| 26 | The machine is over its slots with the lock held | Two pools and the test runner each count their own workers | One lock module that all of them import | Jobs wait. |
| 27 | A harness fix inside a game loosens a check | It is the one stage that may write check files | `selftest` and `backtest` after it. Every changed threshold in "Decided in your seat". | A plant not caught fails the stage. |
| 28 | A note nobody takes | Every running stage lists it `not mine` | `advance` is red on a row with no taker after one cycle | Back to intake. |
| 29 | A wrong mark on an old row | The 162 rows were marked by the reader that made the mistakes | The marks page, shown once in full (1.3) | One word changes it. |
| 30 | A proposed number decides the result | It lost its † on the way into a table | A † stays on a number wherever it goes. `ledger check` fails a † classed gate or band. The grade names each band's source. | `pnpm game` fails. |

Three failures have no tripwire with no stops: the build only a strong person
finds (row 1 narrows it and cannot close it); taste; and a list nobody reads.
An advisory list presses no one (3.2), so with no stops its first reader is
the owner, at the last page. The last page says all three in its first
paragraph.

## 11. The build

`BUILD.md` is the build plan: the units in order, each with its files on the
trunk, what it reuses, its check, its size and what it needs first; the waves
that can be built in parallel without touching the same files; the first wave
in full; and the acceptance run over Four Dollars with its pass and fail
lines. This section holds only what the design must say about the order.

| Rule of the order | Why |
|---|---|
| The trunk first, with the anchor tagged before the merge. | Almost every proof says "on the anchor", and after the merge the trunk no longer holds that content. |
| The owner gets something to play in the first wave: the retune's named tunings in the browser, marked "draft, not measured", recorded. | The owner asked for loose and extra loose on 12-06. Their runs are the benchmark the harness does not have. |
| The player before the numbers. No number of Four Dollars moves under the harness until the kind of player stands at go, C0 has printed its count, the challenger exists and `backtest` has run. | "You have to get good at playing the game." The first game tuned on a player nobody had checked. |
| The proof can fail. The floor of the acceptance run is written before `backtest` first runs. | A proof whose every miss is re-marked "not caught" passes whatever it finds. |
| Every failure path runs once on stubs: each cell of 2.6, each ceiling, a step back, the degraded mode through to a page graded "complete, untuned", and one halt. | A run with no stops is those answers. |
| Every stage runs once with the session watching before any run with no stops: the finish stages on Four Dollars, the theme and Act 1 stages on a short rehearsal game. | Half the graph would otherwise run for the first time in the unattended game. |
| The mechanic contract is fitted to two real mechanics: the first game's and the rehearsal's. | A contract fitted to a 14-card pack that plays the first game's mechanics is refitted at the next T4 anyway. |
| The refactors that make the harness general come behind a behaviour digest, a save converter and a picture diff. | Their old proof (a byte-equal trace) cannot pass a refactor that moves state. |

**Before a game is started with no stops:** every unit of `BUILD.md`; the
acceptance run past its floor; the rehearsal through its second stop; no `by
hand` row in the journal of the acceptance run from F3 onward. The second game
is started by a fresh session with the skill and one sentence, and is graded
by the owner playing it.

**Learned during the second game, not before it:** every † number; how far the
mechanic contract stretches; the newcomer's calibration; counted inputs and
the motion measures; run-level plants; rule entries beside the code; a run
layer behind an interface, which waits for a theme that asks for a branching
map; and whether reinforcement learning has earned a rung, which waits for its
pilot.

## 12. The two checks, answered

`DESIGN-check-ledger.md` (LC) and `DESIGN-check-build.md` (BC) read the first
writing of this design. Every finding is answered here. "Fixed" names the
section that now holds the answer.

### 12.1 The check against the ledger

| # | Finding | Answer |
|---|---|---|
| LC 1 | Bands for the strongest player are the reference game's beginner figures | Fixed (3.4, 5.2). Every `reference` target carries its population. An unmatched figure is advisory on the reference player and a band on the rung it describes. R1 recounts for the top difficulty and winning runs. Pace is one-sided, coarse, and silent on runs that went off. "Under 5%" carries its †. |
| LC 2a | A cap survives on a typed reason | Fixed (5.5, 5.4, 3.5). Caps are removed by default. No reason is read. A cap comes back only as a cut through the proposal gate. |
| LC 2b | "Goes off" is never defined | Fixed (5.5). Defined in engine terms: growth through a fight, and the big turn. |
| LC 2c | The spike number has no positive control | Fixed (5.5, 3.4). One failing control and two passing ones. The line is read from the gap. The ledger's 3 times† is not used. |
| LC 2d | Bold is a variant and the draft is the base | Fixed (5.6, 0.3 row 17). `base` is the bold build. `bold-1` is a step beyond. The cautious draft is not shipped. |
| LC 3 | The proposal gate lets a cut through for an always-pick | Fixed (5.4, 5.2). The exception is deleted. Always-picks are cards only, a list, and answered by buffing rivals. |
| LC 4 | The grade rests on proposed numbers; game two's centre has no source | Fixed (2.8, 3.4, 5.2, 4.8). Marks restored. A proposed number does not decide the grade. The grade line names each band's source. On a new game the carried centre is advisory and the owner's 25% floor decides. The centre is measured again when the reference's version changes. |
| LC 5 | "Get good first" passes on 15 points over the old bot | Fixed (4.4, 4.6, 11). The go line is the owner's floor and C2's clauses, the owner's deck included. C0 states its count and gates nothing under ten runs. No retune moves a number before Q5, Q6 and K1. On a weak go or a no-go the player is the gameplay lane's next unit, with no fixed hours. **Declined in part:** the units that make the harness general do not all wait. They are in other lanes and touch other files, and their waiting would buy the player nothing. What waits is a new game's Act 1. |
| LC 6 | The first game's shape is gated onto every game | Fixed (6.2, 6.1, 6.5, 2.2 A5, 4.4, 7.3). The story rules split into gates for any story and defaults of this story's method. A second way through is a property a mechanic declares. An optional step's reward is any reward. Weather has no share. Coverage reads the places the bible lists. |
| LC 7 | No mark for an instruction; classes that do not match | Fixed (1.5, 3.2). The marks Instruction, Guideline and Design philosophy. Two fields, binding and holder. Six kinds of gate, which now match what sections 6 and 7 gate. The word list is a hint for the judge. A default's example is a test of the default (6.3). |
| LC 8 | The drinking table is pinned; the owner hedged it | Fixed (1.5, 5.4). An owner number is an unhedged figure. A hedged table is an example: built first as given, not pinned. "Ten" is pinned. |
| LC 9 | The enemy-growth check passes on the state the owner corrected | Fixed (5.2, 9). The band is the shape for the built deck. The fixture is the state where Act 3 cost less than Act 2. "Never built loses by Act 2†" is advisory. |
| LC 10 | Rows with no holder; prose counted as a holder | Fixed (5.2, 6.5, 4.3, 3.8). A band for L25 and P3. Readings for L23 and L49. Lists for L27, L28, L73 and P1. Per-enemy notes for L33. A brief line needs an observation, and rows held by prose alone are counted on every page. L61 stays a brief line; its observation is that the skin has its own entries for the end-turn control and the energy counter. |
| LC 11 | "Caught" and "This form" are told apart by nothing measurable | Fixed (3.3, 9). Caught is two reds. `backtest` prints both columns. |
| LC 12 | With no stops, the ceilings are the with-stops ceilings | Fixed (2.5). The progress rule. Cost sends a message and never ends a run alone. |
| LC 13 | A direction's step is below what a player can feel | Fixed (5.6). A step is the smallest change the breakers tell blind in three runs. Intake restates the axis. |
| LC 14 | The stage graph runs the mechanic beside the story | Fixed (2.2). T3 needs T2 and T6. The theme phase is serial and its budget is 14 hours. |
| LC 15 | An advisory check still enforces | Fixed (3.2, 1.4). A list and nothing else. No reason asked. No "outlier". The three-pages rule is gone. |
| LC 16 | The marks on existing rows are never shown | Fixed (1.3). The marks page. |
| LC 17 | A late note nobody takes | Fixed (1.4). |
| | Uncommitted work in a shared tree | Fixed (2.3). Checkpoints, and `stage start` refuses a dirty lane. |
| | Loop budgets scaled by the harness's own load | Fixed (2.5). |
| | A change may rest on a guess | Fixed (5.4). |
| | A token buff satisfies "buff before you cut" | Fixed (5.4, 3.5). |
| | A ruling's citation is a typed label | Fixed (3.4, 3.5). |
| | The before-and-after test moves the grade | Fixed (5.6). Reported only. |
| | "No control is disabled while a choice is pending" | Fixed (7.4). No control changes state without a visible cause. |
| | Enemy patterns held for one affordance | Fixed (6.5, 7.4). One census over every kind and affordance. |
| | The shelf build waits on the grade | Fixed (2.2 F7). Prepared at any grade. |
| | 800 images against a picture for every enemy | Fixed (7.2, 2.5). The art plan is counted from the content. A stand-in for an enemy or a person fails. |
| | The size grid and phones | Fixed (7.4, 1.3). Phones are not supported, and the page says so. A phone layout is not built. |
| LC §3 | Twelve "Caught" rows re-marked | Taken (9). L125, L128 and resizing are claimed "Caught" again, because the faults that re-marked them are fixed here (LC 2a, LC 3, and three exact tests for the sweep). The claims are tested by K1. |
| LC §4 | Principle 1: nothing stops a lower rung being used as a dial | Fixed (5.1, 5.4). |
| | Principle 3: an easy result is a finding only above 95% | **Declined.** Under 95% an easy result is out of band, and the band answers it with enemy growth. 95% is where the reading stops carrying information. |
| | Principle 12: the fight screen's 30 is a count the owner accepted | Fixed (7.4, 0.3 row 4). It is an anchor: the accepted screen's count. |

### 12.2 The check of the build order

| # | Finding | Answer |
|---|---|---|
| BC 1 | The anchor build cannot be run | Fixed (preamble, 3.8). The anchor game, exports and frame facts. BUILD.md E2, K0, S1. |
| BC 2 | The proof cannot fail | Fixed (11; BUILD.md, the acceptance run). A floor written first. |
| BC 3 | No human run is recorded | Fixed (4.6, 4.4). The owner plays first (V1). `owner-runs` is proved on scripted logs. C0 prints its count. **Two points declined:** the threshold is ten runs, not five, as the other check asked; and no "one run in three" line is added, because the go line already uses the owner's own floor and needs no new number. |
| BC 4 | "Go" is not defined | Fixed (4.4). Three outcomes with numbers. |
| BC 5 | Half the graph first runs in the unattended game | Fixed (11; BUILD.md). The story rewrite is F1 of the acceptance run. A short rehearsal game runs T0 to J2. **Changed:** the check also offered the second game's own theme phase as the test. The owner chooses that theme, so the harness cannot start it. The rehearsal takes a theme the session picks. |
| BC 6 | The failure paths have no proof | Fixed (BUILD.md, N1). A scripted registry. |
| BC 7 | An unfinished build goes public | Fixed (2.4). The release pin. |
| BC 8 | The acceptance run leaves out the story rewrite | Fixed (BUILD.md). |
| BC 9 | Nothing restarts the session | Fixed (2.8, 1.1). The restart job, after one yes. |
| BC 10 | The trunk merge is larger and misses two branches | Fixed (0.5; BUILD.md, wave 0). Six branches. The anchor tagged first. No commit left unreachable. |
| BC 11 | Parts of the design are in no unit | Fixed (BUILD.md). The certificate's runner, the flat-game check, the ablation, the bands as checks, the stage texts and the stop page each have a unit. C1's new plants are cut (4.4). |
| BC 12 | `ledger check` is red from the day it lands | Fixed (3.8). `pending: <unit>`. |
| BC 13 | The lab's budget is the shell-only figure | Fixed (2.5, 3.6). |
| BC 14 | No direction test on `content-probe` | Fixed (3.3). On Four Dollars at trunk, as overrides. |
| BC 15 | The lanes of the build share files | Fixed (8.1; BUILD.md). One file a subcommand and one file a check. The worker lock is its own unit in the first wave. |
| BC 16 | The second lane stands idle | Fixed (BUILD.md). |
| BC 17 | The screen fixtures cannot be drawn | Fixed (7.4, 3.8). Frame facts. |
| BC 18 | The grade has no rule for `undecided` | Fixed (2.8). |
| BC 19 | The cost tripwire has no number | Fixed (2.5). A measured plan; 250† until then. |
| BC 20 | The held-out players are used twice | Fixed (5.6, 4.5). |
| BC 21 | A question the owner has answered | Fixed (1.3, 2.3). |
| BC §3.1 | A searched deck entering Act N | Fixed (4.2 item 7). |
| | The challenger's proof is a dozen whole runs | Fixed (4.5). One act from a given build. |
| | Units to split, resize and reorder | Taken (BUILD.md). |
| BC §5 | Ten tripwires | Nine fixed (10, rows 21 to 29; 2.3, 2.4, 2.5, 2.6, 2.8). **One declined:** "leaving an advisory fault unanswered blocks `stage end`". That rebuilds the pressure the owner removed ("it doesn't have to be a test-enforced rule"), and it contradicts LC 15. A departure from a kept row is logged with both variants; a loose list waits for the owner at the last page, and section 10 says so. |
| BC §6 | The cuts | Taken: the contract fitted to a real second mechanic; units moved beside the player; variants first; C1's new plants; the dose series outside the core bands; motion measures and counted inputs; C0 as a gate; the grade effect of the before-and-after test; a build for every commit; the CI question. The throwaway theme becomes the rehearsal (BC 5). |
| BC §7 | Five things missing from the proof | Fixed (BUILD.md): a failing outcome, a fixture for every claim, an answer key written before the run, a seeded starting state, and the `by hand` count. |
