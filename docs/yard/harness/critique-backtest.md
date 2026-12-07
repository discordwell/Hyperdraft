# Critique by backtest: would each design have got it right before the owner spoke?

2026-12-06. An independent critique of `design-pipeline.md` (P),
`design-evals.md` (E) and `design-generic.md` (G), through one lens: take the
ledger's 59 corrections, and for each design decide whether its checks, as
written, are real. Then the reverse: the corrections the owner is likely to
make next that each design cannot see.

Read for this: `owner-ledger.md`, the three audits, the three designs,
BRIEF 5.1 and 5.10 to 5.12. Where a design says a tool exists or a check
works, the code or the notes were opened. Section 1 lists what was found.

## 0. The verdict in one page

| | |
|---|---|
| **Best base** | **E, the design from the self-evals**, for its check layer, players and tuning loop (its sections 1, 4 and 5). It is the only design in which a check cannot exist without a case it fails on, and the only one whose backtest is a command. On the 59 corrections it holds 28 with a measurable check, against 23 for P and 23 for G (section 2). |
| **What E lacks** | A runner and a clock. As written a run can end at stage A4 with no game, a stop has no wall-clock budget, and an owner note never stops a running stage. Take all of that from P. |
| **From P** | The `advance` loop and state on disk, measurement as jobs, wall-clock phase budgets and loop ceilings, the table for folding in a note, "an invented target or rule cannot gate", `owner-run`, the flat-game check, the reference screen inventory, spoilers folded shut. |
| **From G** | The mechanic contract with `progress` and roles, rule entries beside the code, the toy game that lives in the workspace, the fallback when the players do not pass, `yard status` with results stale by commit, the first game left where it is, the `secrets` lint. |
| **Wrong in all three** | A spike lint that passes the build the owner called conservative. Three more checks in P and G that are named and would not have fired (section 1, facts 1 to 4). A blind test that can be passed without the first ingredient of the owner's deck. A proposal gate that reads a purpose the proposer writes. Reference data two designs cite and nobody has collected. |
| **Missing in all three** | A check for a rule that works as written and is the wrong rule (L142 and L144 are both this). A parity table against the reference game's screens and affordances. Anything on motion. Window sizes. A play copy that does not change under a run in progress. The cost of certifying a variant. |

## 1. What was opened, and what it showed

Every row here was checked in the tree. Paths are from the repository root, on
`main` unless a branch is named.

| # | Fact | Where | What it does to the designs |
|---|---|---|---|
| 1 | **A twice-played scry example already existed and passed.** `scry-stacks` plays two Peepholes and a third scry, and teaches rules 87 and 89. | `yard/packages/wiki/src/examples/turn.ts:189` | "A stacking mechanic is played twice and the second use adds to the first" (P 2.4 A1, G A.3) was true on the day the owner said scry was "anti-synergistic". Only E's wording ("the second use reaching what the first arranged", with the plant "a second scry unable to move the cards the first placed") fails the old engine. |
| 2 | **Rule 90 named its behaviour and had a passing example.** "the scry reveals what is there and does not shuffle". `empty-piles` teaches rule 90. | `docs/yard/noir/bible/01-mechanics.md:166`; `turn.ts:88` | A lint that asks each effect to *name* what it does at the end of the pile (P 2.4 A1, G `pile.end`) passes rule 90. Only E's plant makes a named "does not shuffle" fail. |
| 3 | **The first drinking penalty did not remove progress.** It was "a lower spend limit the moment Drunk passes 2". | BRIEF 5.1 | P's and G's backtests both say the penalty lint "fails the first design". It does not. A lower limit this turn takes nothing already made, and G's `progress never falls` would pass it. |
| 4 | **The bruiser archetype already has a Habit with `when: null`.** Back Alley Rules: `on: "enemyDefeated", when: null`. Mean Drunk's cap is `when: { cond: "compare", of: grit, atMost: 3 }`. | `yard/packages/content-noir/src/cards/bruiser.ts:22-24` | As worded, the spike lint in all three ("a card whose effect changes every later turn and whose data has no `when`") counts this card as bruiser's spike, on the build the owner called conservative. The condition sits in the trigger's event, not in `when`. G's unit U3 predicts the lint will fault noir. Nobody ran it. |
| 5 | **A clipping check already existed when the owner found a clipped button.** `offScreen()`: "Every control on the screen stands inside the window". The frames pass draws every frame at 1440 by 900 and only a sample at 1280 by 720 and 1024 by 768. | `yard-hub`: `yard/packages/client/src/shared/hooks/checks.ts:96`; `client/gfx/run.ts:29-32` | "Every control inside the window at every supported size" (all three) restates a check that was running. None says which sizes, or that every frame is drawn at each. |
| 6 | **The word counter exists, and its run-screen budgets are not 30.** `MAX_AT_REST = 30`; the board 90, the end screen 60, the Fence 40. | `yard-hub`: `client/src/shared/hooks/words.ts:33`, `:51` | E's "any screen of any kind over 30 words" fails the run screens as they stand. G's 30 and 60 is nearer. P's "at most 30" on "every recorded frame" has the same fault as E's. |
| 7 | **The hue and edge measures exist, in the art run folder, and their limits came from an owner verdict.** `gates.py` holds a chroma band of 28 to 42, a floor on strong colour (over 40%), "the largest hue band is not orange", and an edge share of at most 12.3%. Its header: "set by the coordinator after the owner's 'I love the vibrancy of B'". | `art-runs/yard-noir/style/B3/scripts/hue.py`, `gates.py`; `B3/mock/gates.json` | Two things. The busyness limit was fitted to what the owner accepted, not to the references, and pulp covers are not game screens. And the record holds a *floor* on colour. All three designs keep only ceilings. |
| 8 | **Reference data: growth by act is there. Three other things are not.** Enemy health and damage by act, at Ascension 0. No figures for the top difficulty against the base game, no screen inventory, no count of words on a reference screen. | `docs/yard/research/spire-economy.md` section 4; a search of `docs/yard/research` | P 7.1 says of `yard/harness/reference/` "The data is in `docs/yard/research`". Three of its five items are not. E's `art.busyness` reads "the reference game's screens", which nobody measured. "Regular within 15% of Hard" (all three, L132) rests on a sentence the owner asked to be looked up, and it has not been. |
| 9 | Three seed pools exist. Rolls can be forced by key. | `yard/packages/sim/src/seeds.ts`; `yard/packages/core/src/run/new-run.ts:43` | The confirm and frozen pools, and the poor-start and rich-start measures, stand on real code. |
| 10 | The browser client keeps a journal and a save. Nothing exports or uploads either. | `yard-hub`: `client/src/shared/session/` | P's `owner-run` and E's "what the owner saw, taken from the play build's recorded session" both need a path that is not built or listed in a build unit. |
| 11 | Lint 22 still stands on the tuning branch. No deck lab exists in `packages/sim/src`. | `yard-core2`: `content-noir/test/lints.test.ts:383` | As the designs say. |
| 12 | In the audit's own lab the draw package read as a loss (-11.9 ± 2.9 wins of 100), no deck beat the final boss (0 of 96), and the checking agents won 0 of 2 three-act runs. | `audit-players.md` 2.2, 1.3 | The players all three designs depend on are unproven where it matters most. See 5.3. |

## 2. The backtest, row by row

### 2.1 How a row is marked

| Mark | Meaning |
|---|---|
| **M** | A measurable check, and it fails on the first game's faulty state. |
| **m** | Measurable, but weak or unproven: it may pass on the faulty state, or its threshold rests on data nobody has, or part of it is only named. |
| **W** | Named only. Nothing measurable behind it as written. |
| **R** | A model reader's judgment. **R+** when the reader is calibrated on planted cases. |
| **D** | A default or the way the harness is built. There is nothing to check. |

A check that exists only because the owner's sentence is now a rule is still
marked by what is behind it. Section 4 asks the harder question: what happens
when the same kind of fault comes in a new form.

### 2.2 The 59 corrections

| Row | What had to be right | P | E | G | Why |
|---|---|---|---|---|---|
| L42 | Death restarts the run | D | D | D | The core has no checkpoints. |
| L43 | A first-timer wins about one in four | m | m | m | The newcomer player is uncalibrated. All three say so and report it only. |
| L54 | Wiki odds rounded, order exact | M | M | M | A text pattern plus a required example. |
| L57 | A style is judged on a composed screen; less busy | m | m | m | The edge measure exists (fact 7). Its limit came from the owner, not the references. E cites screen data that does not exist. |
| L58 | Not orange and black | m | M | m | P and G test "red plus orange" only. E tests every hue band, so it also catches the next palette habit. |
| L62 | A drawback is paid later and never costs progress | W | W | m | Fact 3. P gates on bible prose. E's lint is at data level with no definition of "penalty" or "progress". G has `progress()` and would still pass the first design. |
| L64 | The expert is the baseline | D | D | D | Every target names the reference player. |
| L65 | Ordinary fights judged by their spread | M | M | M | Clean share and P90, no band on a median. |
| L66 | An easy result is a finding | M | M | M | The 95% ceiling rule in all three. E makes it a verdict state (`blind`). Whether the cause is true is weaker: see 5.3. |
| L67 | An act is judged by the build that leaves it | m | m | m | Scored on the next act, with no pass line in any design. E's "may not lower it" fights its own enemy growth (3.2). |
| L68 | Pace against the reference | M | M | M | Median turns and one-turn closes. |
| L69 | The risky route leaves a better build | M | M | M | Elites by choice; forced risky against forced safe. |
| L72 | Owner numbers are built and pinned | D | D | D | A pin test and a dated comment. |
| L74 | Combat read by eye | M | M | M | The counter exists (fact 6). |
| L75 | No clock | m | m | m | The rule half is a data lint. "No element counts down" has no method in any design. E files it at data level, where no interface can be seen. |
| L78 | The scene makes sense | R | R+ | R | A looker. |
| L83, L91 | A stage closes what it started | M | M | M | Processes listed at stage end. |
| L85 | A playable build and a status, unasked | D | D | D | Rebuilt on every merge. But see 5.9. |
| L86, L87 | Two loops; the whole game once | M, D | M, D | M, D | Loop budgets that fail. |
| L89 | An eval's cost and noise measured first | M | M | M | Split-half at 60%, a fit round in 35 minutes. |
| L90 | Browser hygiene | D | D | D | Reap, lock, finally, guard. |
| L92 | All acts rough before one is fine | D | D | D | Stage order. |
| L93, L94 | Pushed; no hosted CI | D | D | D | None says what becomes of the two workflow files the ledger lists as open. |
| L100 | A pending choice never looks like the end of a turn | R | R+ | R | A first-look reader at 100%. Only E tests the reader on the tray frame first. |
| L101 to L104 | The wiki is visual, linked, result-only, with a gallery | M | M | M | Site-wide checks. |
| L105 | A front page that teaches the difference | R | R+ | R | A model player's surprise count. |
| L109 | An intro | R | R+ | R | That it exists is M in all three. That it works is a reader. |
| L110 | The run layer is a place | m | m | m | The manifest must hold the keys. "The town should have some character" is a brief line. |
| L111 | Every encounter has a way in and out | M | M | M | Joins exist and render. Sense is not measured. |
| L114 | Damage that grows; one big turn | m | m | m | Measurable. Never run on the build the owner complained about, so nobody knows it fails there. |
| L116 | A status worth building around | m | M | m | "A gain whose interval excludes zero" passes a weak status. E's plant (a status that ends with its turn must fail) forces a stronger measure or a red selftest. |
| L117 | Arrivals wait a turn | M | M | M | Fuzzed. |
| L118, L119, L143 | Peek; back out; staging kept | M | M | M | Input tests. |
| L120 | The card spent for Grit | M | M | M | The mode table. The audit measured it: +19 ± 6. |
| L122 | Scaling from several systems that multiply | m | m | m | "Each system over 30% of the damage" is not defined when two systems multiply (5.3, item 9). |
| L123 | Enemies grow by act | M | M | M | The reference ratios exist (fact 8). |
| L124 | A spike per deck | W | W | W | Fact 4. The eval of L114 is the real check. |
| L125 | No cap for safety | m | m | m | `job` is free text with one banned word. See 5.3. P alone removes the root cause: a rule that restricts the player needs a ledger row or cannot gate. |
| L126 | A summon is lesser | M | M | M | Health times damage. |
| L127 | Cuts are shown | D | D | D | The change list opens the page. |
| L128 | No cut to even pick rates | D | D | D | No pick-rate target exists among options. The refused-purpose rule on top of that is W (5.3). |
| L129 | Get good first | m | m | m | See 5.3. E adds the challenger and a certificate keyed to the mechanics. G adds a fallback. P adds `owner-run` and the flat-game check. |
| L130 | The harness finds the owner's deck | m | m | m | "Three of draw, Grit, multi-hit and Block" can be met without draw (fact 12). |
| L131 | Tune on Hard | D | D | D | The band is †. P joins the band and the anchor with "and" (3.1). |
| L132 | Regular derived from Hard | m | m | m | Generated, so D. The 15% has no datum behind it (fact 8). |
| L135 | Buff before you cut | m | m | m | A field the proposer fills in. E also asks for the growth probe first. |
| L138 | The asked step and one beyond | m | M | m | Only E says how big a step is. |
| L140 | No control clipped | m | m | m | Fact 5. |
| L141 | A choice shows its cards together | M | M | M | The core has no one-at-a-time choice. |
| L142 | The second use opens what the first arranged | m | M | m | Fact 1. |
| L144 | A short draw pile shuffles | m | M | m | Fact 2. |

| | M | D | m | R or R+ | W |
|---|---|---|---|---|---|
| P | 23 | 12 | 18 | 4 (R) | 2 |
| E | 28 | 12 | 13 | 4 (R+) | 2 |
| G | 23 | 12 | 19 | 4 (R) | 1 |

### 2.3 The newest correction as the test case

L144 is the last thing the owner said: "when my draw pile is too small,
scrying should force a shuffle." It shows the whole problem in one row.

- The mechanic worked as written. Rule 90 said no shuffle, the engine did not
  shuffle, and an example proved it. Principle 10's gates all passed.
- The reference game does not help. From memory, its scry also reveals fewer
  cards and does not shuffle. That is not in the research briefs and is
  unverified. If it is so, "measure against the reference" gives the wrong
  answer here.
- So the fault is a rule that is correct and unwanted. The owner found it by
  playing a scry card into a thin draw pile and seeing nothing happen.

| Design | Holds it by | Would a new game's equivalent be caught? |
|---|---|---|
| P | A chassis default, and a lint that each effect "names what it does at the end of the pile" | No. A designer who names another behaviour passes. |
| E | The same default, a lint, and a plant that makes a named "does not shuffle" fail | The same rule, yes. Another edge of another effect, no. |
| G | The same default and `pile.end` | As P. |

What catches the class, and is in none of the three:

1. **A fizzle census.** For every operation, the share of its resolutions that
   did nothing (a scry that revealed no card, a draw into a full hand, a status
   applied to a dead enemy). Measured in the reference player's runs. An
   operation over a set share is listed with the states it fizzled in.
2. **Sibling edges agree.** Two operations that read the same zone (draw and
   scry) behave the same at its edge, or the one that differs states why.
3. **The value of the second use.** For a mechanic the bible says stacks: its
   value in the lab used twice, less used once, is at least its value used
   once. The owner's word was "anti-synergistic", and that is a number.

## 3. Each design, worst finding first

### 3.1 P: the design from the pipeline

| # | Finding | Where in P | What would fix it |
|---|---|---|---|
| P1 | **Two "Caught" verdicts are wrong.** "The penalty lint (L62) fails the first design" (fact 3). "Scry that does not stack ... Caught" by an example that already existed and passed (fact 1). The end-of-pile lint passes rule 90 (fact 2). | 8, rank 9 and the play table; 2.4 A1; 5.2 | E's wording and plants for the last two. For L62, structure instead of a lint: G's `risk` role, with the rule that a risk module writes none of the defining module's state or limits and bills only at a later turn's start. |
| P2 | **Reader gates are hard gates with no test of the reader.** The first-look reader must be right "every time" at T7, G2, G4 and J1. A hard gate past its ceiling halts the lane. An uncalibrated model at 100% either halts runs or waves frames through. | 2.2; 2.4 T7, G2, J1; 6.3 | E 1.6 part 4: planted frames each run, one seat of another model family. Before any reader, a deterministic check: no overlay covers the hand, and no control is disabled while a choice is pending. |
| P3 | **The Hard band and the anchor are joined by "and".** "25 to 50%, and within 10 points of any anchored verdict". If the reference player wins 8% or 70% on the build the owner called well-tuned, no table satisfies both, and nothing says which wins. | 3.4, F3's targets | E 1.5: the anchor is the centre of the band. And say what happens when the anchor sits under 25%: that is a player defect (L131: "Even an AI player should be able to beat hard"), not a band to move. |
| P4 | **"One step beyond" has no size.** `bolder` is "one step up on the three swing numbers". | 4.2; 2.5 step 6 | E 5.3's table: the unit and the step for each axis. |
| P5 | **Reference data that is not there.** `yard/harness/reference/` is to hold difficulty deltas, a screen inventory and words on a screen, "in `docs/yard/research`". None of the three is (fact 8). T2's gate "the screen list covers the reference game's screen inventory" has nothing to read. | 7.1; 2.4 T2 | A research unit in the build order, before game 2: the reference game's screens, the affordances on each, the words at rest on each, and its numbers at its top difficulty against its base. |
| P6 | **The spike and cap lints are as weak as everyone's** (fact 4; 5.3). The backtest marks rank 3 "Caught" on their strength. Build unit 3 claims the lints report the Mean Drunk cap, the equal summons and flat growth. It does not claim the spike, which is the owner's headline. | 4.2; 8; 10 unit 3 | 5.3, items 1 and 2. |
| P7 | **The hue rule names two hues.** Red plus orange. The next game's habit may be teal. "No one hue carries both the light and the clothes" is beside it with no measure. | 2.4 T6; 6.3 | E's `art.hue-spread`: any band over the references' share plus 5 points. |
| P8 | **`owner-run` has no source.** The play copy "records each session" and "a report key attaches the replay". The client exports nothing (fact 10), and no build unit adds it. | 2.1 "The play copy"; 3.3; 10 unit 12 | Name it in unit 12: the local play server takes the journal on every step. |
| P9 | **Test 6 is not in A5's gate.** A5 passes on tests 3, 4, 5 and 7. The ladder is only gated in F2. | 2.4 A5 | Add it. |
| P10 | **The first game is moved.** `content-noir`, `docs/yard/noir` and parts of four packages go to `yard/games/four-dollars`. | 7.1; 10 unit 10 | G A.4: a manifest points at where it is. |

What P gets right that the others do not: every backtest verdict it could not
defend, it marked. It alone says the clock was "not by a check", that the
owner's table "cannot be" caught, and that the probes "can pick wrong".

### 3.2 E: the design from the self-evals

| # | Finding | Where in E | What would fix it |
|---|---|---|---|
| E1 | **A run can end with no game, and a stop has no clock.** The certificate is blocking: "No tuning. The work is on the players, never on the game." A no-stops run "ends at that stage". Budgets are counted in passes, and a pass that touches an effect reruns the lab. The first players pass is "about 10 to 12 wall-clock hours". The players it waits on are unbuilt, and the audit's best deck beat the final boss 0 times in 96. This is the first game's failure again: stop 2 never reached. | 2.2; 2.3; 3.3; 4.2; 4.5 | P 2.2's wall-clock phase budgets and loop ceilings. G 3.5's fallback, weakened (3.3 G1). The certificate blocks tuning. It does not block a stop or the finished page. |
| E2 | **Three rules that fight each other.** (a) The ratchet forbids a fall in `bold.big-turn`, which is a ratio to an elite's health. "Power meets power" raises the elite's health. (b) A change is kept only when `hard.leaving-build` "does not fall". That score is taken on the next act's elites, which enemy growth makes harder. (c) "Any screen of any kind" at 30 words fails the board, the Fence and the end screen as they stand (fact 6). | 5.2; 4.5 step 7; 1.3 G.screen | (a) Ratchet the damage numbers on a fixed gauntlet snapshot, not ratios. (b) Hold the relation, not the level: a stronger leaving build scores higher on the next act. (c) A budget for each kind of screen, in `targets.ts`. |
| E3 | **An owner note never stops a running stage.** The best-justified stops of the first game were image batches in a style the owner had just taken back (36 and 126 pictures). | 0 item 9; 2.4 step 6 | P 2.5's table: a stage is stopped when the note deletes what it is building, or it is generating images. |
| E4 | **The backtest claims more than P's does.** Rank 4 is "Caught." with no limit. The clock came from an owner example read as an instruction, and a new game's misreading will not be a clock. Rank 8 says "all nine have a check", and one of the nine had a check and failed anyway (fact 5). | 9.1 | Mark each verdict "carried" or "would have fired on day 1", as section 4 here does. |
| E5 | **Checks filed at data level that data cannot answer.** `enc.hint` ("names nothing the encounter needs"), `mech.variety-pays`, `mech.relic-breaks-constraint`, `mech.risk-resource`, `enc.penalty-never-undoes`, the interface half of `enc.no-clock`, `bold.spike-per-archetype`. Each needs a declared structure or a reader. | 1.3 G.struct | Render hints from the encounter's data, as card text is. Take G's contract: the module declares `progress` and its constraints, and a relic names the constraint it lifts. Move the rest to reader level and say so. |
| E6 | **A plant proves a check can fail, not that it fails on the real fault.** The spike plant ("put a `when` on every spike card") fails the lint. The lint still passes the first game (fact 4). `yard backtest`'s fixture list holds lint 22, the 87-word screen, the tray, the orange cast, the economy proposal, the Act 1 tables and rule 90. It holds nothing for L114, L116, L122 or L124. | 1.6; 9 | For every correction with a historical state, that state is the plant. Run `bold.damage-grows`, `bold.systems-multiply`, `bold.status-worth` and the spike lint on 17a6f39b. Each must fail there or be rewritten. |
| E7 | **`bold.pairs-compound` passes on noise.** 4,950 pairs at two standard errors gives over a hundred false pairs. The band asks for 5. The audit: "on 42 fights the pair terms sat inside the noise". | 1.3 G.bold | Count only pairs that hold on held-out shuffles. The null pack must report under 5 by the same rule. |
| E8 | **The cost of the registry is not sized.** About 100 checks, each with a plant, plus reader sets and old builds rebuilt for fixtures. | 1.6; 11 B4, B10 | Build the plants for the 58 corrections first. A check with only a synthetic plant is marked so on the scorecard. |

### 3.3 G: the design from the code outward

| # | Finding | Where in G | What would fix it |
|---|---|---|---|
| G1 | **The fallback reference has no evidence behind it.** After three failed rounds "the model experts become the reference" on 30 Hard runs. The first game's model agents won 0 of 2 three-act runs (fact 12). Alone, and with `bolder` as the default build, this ships numbers of unknown trust. | 3.5; 4.4 | Keep the fallback and narrow it: structure and lab-level buffs only, no cut, no economy, every number stamped untrusted (E's verdict state) at the top of the page. |
| G2 | **Three backtest claims fail when checked.** `penalty.progress` "fails the first design" (fact 3). `stacks.twice` and `pile.end` (facts 1 and 2). And U3 predicts `spike.per-archetype` will fault noir (fact 4). | 8; 10.1 U3 | As P1 and P6. |
| G3 | **Nothing stops an agent weakening a check.** P refuses a merge that touches the harness. E has `clean.checks-untouched`. G lets a game override a target "only with a row in `decisions.tsv`", written by the agent that wants the override. An invented lint "still runs", so the next lint 22 still gates. | 3.6; 4.1; 9 | P 2.1's path guard and P 4.3: an invented target or rule is reported and cannot gate. |
| G4 | **Soft exits at the gates that set direction.** T1: "Go on with fewer references; logged". T4: "the nearest variant ships to the stop, flagged". A5 to A7: "then on, with the open rows". Right with stops on. With none, the hue check runs on a handful of covers and a mechanic that failed its probe is built on. | 2.1; 2.2 | P's two kinds of gate: these three are hard for a no-stops run. |
| G5 | **Readers are not tested** and first look is "100%". | 6.4 | As P2. |
| G6 | **Stops arrive "after about" 6, 39 and 62 hours.** Those are the process audit's estimates for a quiet machine with nothing redone. Only rounds are capped: 4 for shape and 6 for numbers, each a diagnosis, a card panel, a build and a re-measure. | 1.2; 3.6 | P's phase budgets in hours. |
| G7 | **The default scope of a note is "every screen, every card, every game".** Right for "too many words". Wrong for rain in one scene in five, the stylised End Turn banner, and the drinking table, which are about one theme. | 1.3 step 3 | Scope by mark: an owner number or a remark about the theme is this game's; a principle is every game's. |
| G8 | **The anchor is re-measured "on the merged build".** The owner's verdict was on 17a6f39b. The merge adds 23 commits of retune the owner never played. | 10.1 U1 | Measure the anchor at 17a6f39b with the new reference player. |
| G9 | **"One step" has no size, and the hue rule names two hues.** | 4.4; 6.4 | E 5.3; E's `art.hue-spread`. |

## 4. What the owner will say next, and who is blind to it

The owner's corrections fall into kinds. For each kind: its past examples, and
whether each design would catch the next one of that kind in a new game.

| Kind of correction | Past examples | P | E | G | What would catch it |
|---|---|---|---|---|---|
| **The reference game has it and this game does not.** | Peek at the upgrade, back out of a shop, every scry card at once, an intro, a map, a shop scene, glyph intents, 30 words | Partly: T2's screen inventory gate, with no data (P5) | No | No | A parity table. One research brief lists the reference game's screens and the affordances on each. At T2 and G2 every line is marked present, or absent with its reason. This one table covers most of ranks 4, 7 and 8, about four days of the first game. |
| **The rule works as written and plays badly.** | Scry that reorders its own order, scry into a thin pile, arrivals that attack at once, a penalty on the same turn | No | No | No | Section 2.3: the fizzle census, sibling edges, the value of the second use. |
| **It moves wrong, or sounds wrong.** | "slight animation", "fully illustrated and animated games". Nothing yet on speed, impact or sound, because the owner has had other things to say. | No. Says audio is not judged. | No | No | The graphics loop freezes motion, so nothing looks at it. Measure what can be: every event has a motion as well as a cue, the length of a recorded turn at default speed against the reference game, the time from input to first response. Print "motion and sound: not judged" on every stop page. |
| **Too many inputs.** | "I don't have to click through them one by one" | The named case | The named case | The named case | The input tests count inputs for each pending choice and each common task, against a stated least. |
| **I overshot, or you did.** | Loose and extra loose are being built now. The next message is about one of them. | No unit | Yes, 5.3 | No unit | E 5.3. |
| **My run changed under me.** | Not yet said. The play copy is rebuilt on every merge in all three, and a save is tied to its content hash. | No | No | No | 5.9. |
| **You invented a rule and enforced it.** | Lint 22, the Rest quota, the Heat clock, the fixed tax | Yes: an invented target or rule cannot gate, and is listed | Partly: listed, and the ratchet stops the drift to safe | No: listed, still runs | P 4.3. |
| **I beat your expert.** | The owner's two runs | Yes, with a stop: `owner-run` (needs P8) | Model challengers only | Model challengers only | P's `owner-run` in all three. With no stops nothing replaces it. The model players were weak (fact 12). |
| **It is clipped, or tiny, on my window.** | The side button | Sizes not named | Sizes not named | Sizes not named | 5.7. |
| **Every run feels the same.** | L42's "repeat runs differ" has no measure anywhere. | The breakers' "solved" | Autopilot share, discovery count | "Alike in play" | Across seeds: the share of the reference player's wins that use its one best build, and how much two runs' encounters overlap. |
| **These fights are the same fight.** | "three identical enemies", "explain the ragman's rooftop fight" | A shape tag | A shape tag | A shape tag, and signatures on enemy patterns | The shape tag is written by the author, so five names on one fight pass. Derive the shape from data: how it is won, what presses, waves, summons, how steps relate. |
| **A part of the game I pictured and never described.** | The office and the city | No, and says so | No, and says so | No, and says so | The parity table and first-timer reports shrink it. Nothing closes it. |

## 5. Across the three

### 5.1 The base

**E.** Three reasons, all from the backtest.

1. **A check must have a case it fails on.** Section 1 found four checks that
   pass on the first game's faulty state. E's wording was right on two of them
   (stacking, the end of the pile), each time because a plant forced the
   question "what exactly must fail". It alone did not claim the third (the
   penalty). The same method gives L116 a real measure. E was wrong on the
   fourth (the spike) for the reason in E6, and the fix is more of its own
   method.
2. **Its verdict states are the first game's three measurement failures.**
   `blind` is the 96% Act 1. `untrusted` is the fitted expert. `undecided` is
   the 27% labels. P and G have the same rules as prose in a tuning round.
3. **It gives sizes where the others give words.** The step of a direction,
   the ratchet, a certificate keyed to the mechanics with a challenger test.

E is not a whole harness. Its runner is one page, its stops have no clock, and
it contradicts itself in three places (E2). Take its sections 1, 4 and 5 as
the base. Replace its 3.1 and 3.3 with P's section 2. Replace the chassis
lines of its 8.1 with G's section A.

### 5.2 What to graft, piece by piece

| # | Take | From | Into | Why |
|---|---|---|---|---|
| 1 | The `advance` loop, state in `yard/runs/<game>/`, shape scripts that hold no game and no task text | P 2.1 | E 3.1 | E's session loop is four commands and a sentence. |
| 2 | Wall-clock phase budgets (10, 40 and 30 hours), loop ceilings, hard and band gates, "a stop is never held back by tuning" | P 1.2, 2.2 | E 2.2, 3.3, 4.5 | E1. |
| 3 | The fallback when the players do not pass, narrowed as in G1 | G 3.5 | E 4.3 | E1. |
| 4 | The table for folding in a note, with the two cases that stop a running stage | P 2.5 | E 2.4 | E3. |
| 5 | "A new check must fail on the build the owner was looking at" | P 2.5, E 2.4 | every design, and every first-game row | E6. |
| 6 | An invented target or rule is reported, cannot gate, and cannot justify a cut. A ruling that restricts the player cites a ledger row. | P 4.3 | E 1.3, G 4.1 | It is the root cause of lint 22, and G still lets an invented lint run. |
| 7 | The merge is refused when a game stage touches the harness | P 2.1 | G | G3. E has it. |
| 8 | Measurement is a job with a budget, not an agent | P 0 item 11, 2.1 | E, G | Tuning stages of 6 to 10 hours in the first game. |
| 9 | `owner-run`: the owner's recorded runs become failed gates and regression cases | P 3.3 | E 4.3 beside C8 | The only path by which the strongest player the harness will ever meet improves it. Needs P8. |
| 10 | The flat-game check | P 3.3 | E 3.3 | It tells "the players are weak" from "the game has no depth" with a number. |
| 11 | The screen inventory against the reference game, widened to affordances | P 2.4 T2 | all | Section 4, first row. |
| 12 | Spoilers folded shut on the stop page | P 1.2 | E 2.2, G 1.2 | "The problem is figuring out that level of optimal strategy is fun." E's page shows the best builds open. |
| 13 | The mechanic contract: `progress`, `features`, `frameTags`, roles `defining` and `risk` | G A.2 | E 6.1, 8.1 | It turns E5's unanswerable data checks into typed ones, and L62 into structure. |
| 14 | Rule entries beside the code, with `exact` and `stacks` flags | G A.3 | E 6.1 | Rules that cannot drift from the engine. It does not catch a wrong rule (2.3). |
| 15 | The toy game that lives in the workspace, generated with planted answers, on which every tool must run | G item 6, A.1 | E 8.1 (`content-toy`) | One artefact does two jobs: it keeps "generic" true and it is test C1. |
| 16 | `yard status`: one table, each gate's last result, stale when the commit differs | G A.5 | E 8.3 | E's `yard done` gives a verdict and no view of what is stale. |
| 17 | The first game stays where it is, behind a manifest | G A.4 | P | P10. |
| 18 | `safeAcrossStop`: only marked stages run while a stop waits | G 1.2 | E | Runs 6 and 7 did not wait at stop 1 and three designs were replaced. |
| 19 | The `secrets` lint on every diff | G 4.2 | all | The repository is public. |
| 20 | Trust levels, verdict states, plants, the null pack, reader calibration, the certificate keyed to the mechanics hash, C8 | E 1.1, 1.2, 1.6, 4.3 | the base | 5.1. |
| 21 | Direction units and the ratchet (once fixed as in E2) | E 5.2, 5.3 | the base | P4, G9. |
| 22 | The proposal gate's full list, with "a change read on a blind, undecided or untrusted check" | E 4.5 | the base | The longest list of the three. See 5.3 item 3 for its weak point. |
| 23 | The "not measured" list printed on every page | E 1.5 | the base | So no proxy is read as a pass. |
| 24 | Every hue band, not red plus orange | E 7.3 | P, G | P7, G9. |

### 5.3 Wrong in all three

1. **The spike lint passes the first game** (fact 4). Define a spike in data:
   a lasting effect that fires every turn with no further act by the player (a
   trigger at the turn's start or end, or on any card played) and adds to a
   scaling stat or a per-turn resource. Then prove it by play: the starter deck
   plus that one card must show the growth of L114. And run both on 17a6f39b
   before trusting either.
2. **A cap's `job` is a free-text field with one banned word.** An agent that
   wants the cap writes "pacing". Make the job a test: remove the cap as an
   override, run the loop finder and the lab. The cap stays only if the loop
   finder returns a true infinite. Anything short of that is answered with
   enemy growth. G's bold critic ("what breaks if this is removed?", list to
   the lab) is nearest. Make it a gate.
3. **The proposal gate reads a purpose the proposer writes.** The economy step
   stated its purpose because nothing forbade it. Once forbidden the words
   change and the cut stays. Compute it: a change "removes power" when the
   reference player's Hard win rate or leaving build falls on paired seeds. A
   change that removes power is accepted for a short list of target checks
   only (the win rate above its band, an always-pick, a true infinite), and
   only with the recorded numbers of the buff and the growth probe that failed
   first.
4. **The blind test can be passed without draw.** Test 2 (C2) asks for a best
   build with "at least three of draw, Grit, multi-hit and big Block". The
   audit's lab found Grit, multi-hit and Block in an hour and read the draw
   package as a loss (fact 12). The owner named draw first, and gave the
   reason: you "simply have to draw". Require it: the value of a free draw
   rises with the copies of the spend-for-Grit card in the deck, and the
   pilot's mark-down of draws is reported as a pilot defect.
5. **The planted pack plants the first game's answers.** Its six plants are
   the six shapes of what the owner found: a second mode, a pair that
   multiplies, a draw engine, a decoy, two upgrades, a build-bound relic.
   Drawing them anew changes numbers, not shapes. And every plant is a fact
   about a fight. Nothing tests that the harness finds a fact about a run: an
   upgrade worth more than a relic, an elite that pays, when the shop beats
   the upgrade. Add run-level plants, and at least two shapes the first game
   did not have (a deck that wins by thinning; a line that wins through the
   defining mechanic alone).
6. **A weak reference player makes the game easy, as before.** The band says
   the reference wins 25 to 50% on Hard. If the reference is weaker than the
   owner, a game tuned to that band is easier than the build the owner called
   well-tuned. The guard is the anchor, and nobody has measured it. Before any
   band is trusted, run the new reference player on 17a6f39b. Its rate there
   is the centre of the band. If it is under 25%, the players block.
7. **"Regular within 15% of Hard" has no datum** (fact 8). The owner said to
   look. Do the looking before the tool that enforces the figure.
8. **Art checks have ceilings and no floor.** The owner's verdict was "I love
   the vibrancy". The record's own gate holds a chroma band and a floor on
   strong colour (fact 7). Hue and busyness ceilings alone push toward a grey,
   calm, safe screen: lint 22 for pictures. Carry the floor, and carry the
   edge-share value of the screens the owner accepted as an anchor, as L121
   does for difficulty.
9. **"The systems" of L122 are not defined.** "Each system over 30% of the
   damage in its build" cannot be computed when two systems multiply. The
   owner counts multi-hit with Grit as one way and wanted Bleeding as another.
   Define a system as a damage channel in the damage function (hits scaled by
   a stat, damage over time, retaliation, the mechanic's own payoff) and ask
   for two winning builds whose largest channel differs.

### 5.4 Missing in all three

| # | Missing | Why it matters | The piece to add |
|---|---|---|---|
| 5.5 | **A check for the right rule, not the working rule.** | L142 and L144, the two newest corrections, passed every "works as written" gate (facts 1 and 2). | Section 2.3's three measures. |
| 5.6 | **Reference parity.** | Ranks 4, 7 and 8 were mostly things the reference game does. The owner pointed at it each time. | Section 4, first row. Needs the research of P5. |
| 5.7 | **Window sizes.** | The check existed and the button was clipped (fact 5). | Name the sizes: a grid from the smallest supported window to the largest, wide and tall. Draw every frame at each, not a sample. Below the smallest the client scales or says so. |
| 5.8 | **Motion and sound.** | "Fully illustrated and animated" is in the owner's first message. The graphics loop freezes motion. | Section 4, third row. |
| 5.9 | **A play copy that holds still.** | All three rebuild the play copy on every merge, and a save is tied to its content hash. The owner plays long runs while stages merge. | Serve each build at its own address by commit. "Latest" is a link. A run in progress stays on its build, and the title screen offers the newer one. |
| 5.10 | **What a variant costs.** | Every design ships two to four variants. A bolder variant changes effects or lifts caps, so its mechanics hash differs, and the strategy file and the certificate are stale for it. None says which variant the wiki describes. | A variant is numbers and switches on one mechanics hash where it can be. Where it cannot, it gets its own lab pass (an hour) and its own wiki build, and the page says which numbers are certified. |
| 5.11 | **Where the retune running now goes.** | A build-bold run and a scry run are changing cards and rules today, measured by the old expert. Each design makes the first game's retune the harness's first job and none says what happens to these results. | They are draft numbers under the designs' own rule. Merge them, then measure them at the reference level before anything is built on them. |
| 5.12 | **A size for the harness itself.** | P has 19 build units, E 14, G 14, all before game 2. None has hours. The tools audit sizes the mechanic slot and the client split as large. | Hours for each unit, and the smallest set that lets the first game's retune start: one trunk, the lab, the lints, the targets file, the proposal gate. |
