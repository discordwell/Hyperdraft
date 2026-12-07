# Critique: the run with no stops

2026-12-06. An independent critique of `design-pipeline.md`, `design-evals.md`
and `design-generic.md`, read through one lens: a run started with
`--stops none`. For each design, how it fails without anyone noticing, what
tripwire each failure needs, and whether the design has it.

Read for this: `owner-ledger.md`, `audit-tools.md`, `audit-process.md`,
`audit-players.md`, BRIEF 5.10 to 5.12, the three designs in full, and the
code and notes named in section 1. Nothing was run beyond reading and
searching. "The reference player" is each design's strongest player. P, E and
G numbers are this document's findings.

## 0. The answer in one page

1. **All three share one certificate for "the harness plays well", and it can
   pass a weak player.** The seven tests come from `audit-players.md`. Three of
   them test the player against itself (section 6.3, items 1 to 3). A weak
   reference player plus a Hard band of 25 to 50% makes the tuner ease the game
   until the weak player wins a quarter. Every band is then green. This is the
   first game's failure with a certificate on it.
2. **No design has a reading of player strength from outside its own pilot.**
   The one human datum on record is the owner's second Hard run on build
   17a6f39b. No design uses it as an outcome test of the player that tuning
   reads. Test 2 checks what the lab reports, not how the reference player
   plays.
3. **Every escape hatch is opened by "a reason".** A moved band, a cap's `job`,
   a gate override, a shrunk file, an image cap, an exempt word. In a run with
   no stops the reason is written by the agent that wants through.
4. **A run with no stops always ends in "finished".** Band failures stop
   nothing in any design, and no design has a final grade below "done". The
   evals design has the opposite fault as well: a blocking failure ends the run
   with no game.
5. **Taste is judged by numbers that reward loudness and by model judges that
   nobody calibrates.** The bold evals read lab maxima. The breakers answer a
   leading question. The art measures are ceilings only.
6. **Best base: `design-pipeline.md`.** It is the only one that says what
   happens at every ceiling, bounds every way back, and names what halts a run.
   What it lacks is additive: the evals design's check record, trust levels,
   plants and reader calibration, and the generic design's workspace section.
   Section 6.2 lists the grafts piece by piece.
7. **Five tripwires to build before the second game**, none in any design:
   an outcome calibration of each player kind on Four Dollars; a challenger
   that plays its own lines; a final grade with an easing ledger; escapes
   counted and judged by an agent that did not build; a blind paired play test
   for "does anything go off". Section 6.3 has all fourteen gaps.

## 1. What was opened and checked

Where a design says a tool exists or a check works, this is what the code or
the notes show.

| The designs say | What is there | So |
|---|---|---|
| The frozen seed pool is read once a stop. | `sim/src/seeds.ts` on `yard-core2` holds dev, confirm and frozen pools of 10,000 seeds each. Every sim command takes `--seeds frozen` (`sim/src/cli.ts:158`). Nothing counts reads. | Read-once is a habit today. Only the pipeline design makes a second read fail. |
| The fight pilot's regret is tested against a search with 16 times its budget. | `audit-players.md` 2.2: the same deck won 24 of 28 fights at the shipped budget, 24 at about twice, and 23 with rollouts at five times the engine steps. | The judge is the pilot with more time. Its regret against itself is near zero by construction. |
| Three independent methods must agree on the top cards. | The owner's eight cards forced into 120 Hard runs moved nothing (reach Act 2: -3.3 ± 5.1 points). Kept model claims are the ones the lab confirmed. The whole-run drafter is built from lab values. | The three methods are the lab, claims filtered by the lab, and runs played by a player made from the lab. |
| Pairs and triples in the lab find synergy. | `audit-players.md` 2.2: every package pair "beyond their sum" sat within 2 standard errors of zero. Grit with multi-hit read as a sum. That is the one pair the owner named as multiplying. | The instrument missed the known true pair. Over 4,950 pairs, a 2-standard-error rule passes about 110 by chance. |
| Model experts are a second kind of player, or a challenger. | `research/llm-players.md`: on a game largely outside training, two strong models won 7% and 35% at mid difficulty; on a game they knew, one won 93% at base difficulty. `audit-players.md` 1.3: the first game's checking agents, 0 of 2 three-act runs on Regular. `gap-strategy-notes-lift.md`: notes lift 0 to 10 points, none significant. | On a new game on Hard the challenger is likely weaker than the search bot. A tripwire that fires only when the challenger wins will rarely fire. |
| A cap states its job. | Mean Drunk's cap is `when: { cond: "compare", of: grit, atMost: 3 }` (`content-noir/src/cards/bruiser.ts:22`). Lint 22 (`content-noir/test/encounter-lints.ts:331`) demanded that exact form. Limits also live in `energyCarry.cap`, once-an-encounter modifiers such as `firstDrinkFree`, the exhaust keyword, lint 22's list of bounded hooks, and plain small numbers. | A lint on `when` sees one spelling of caution. An author told to drop the condition can write "exhaust" or "gain 1". |
| At most 30 words at rest on every screen. | `client/src/shared/hooks/words.ts` on `yard-hub` counts screen words and card names. Rules text, lines, tooltips and prompts are exempt by a `data-words` attribute the builder sets. The hub's own targets are 45 to 115 words (office 115, case file 90, close 85, district 80). The file is in the client package. | The threshold and its exemptions sit in the graphics lane's own paths. The first game's builders raised them there. |
| Hue and busyness are measured against 40 real references. | The scripts are in `art-runs/yard-noir/style/B3/scripts` (`hue.py`, `gates.py`), not in `yard/tools`. The edge limits in `gates.py` (12.3% a screen, 10.5% the figure band) are "cleared's highest": the game's own accepted screens. The references are book covers. | Hue against references exists. Busyness against references does not. The three designs name three different yardsticks for it. |
| The engine keys every roll and can force one. | `core/src/rng.ts` honours `run.forced` for an index, an order and a pick. Keys exist for card offers and relics (`rng-keys.ts:46`, `:52`). | Holds. The luck measures can be built as interventions. |
| A lab fight can start from a setup. | `encounterState` at `sim/src/bot.ts:416`. | Holds. |
| A first-look reader, reader calibration, a recorded play copy, `owner-run`. | None exists. The client keeps a journal of committed actions (`client/src/shared/session/journal.ts`). | New work, unproven. Fine, but the designs lean on them as if measured. |
| A scry short of cards shuffles (L144). | `yard-hub` 3169ccba: the engine shuffles the discard in, once, and the scry's own discards stay out. `yard-core2`: `engine/scry.ts:17` still reads "never shuffles (rule 90)". | The trunk merge has two answers. All three designs hold the rule with a lint on a field, not a test of the behaviour (6.3, item 14). |

## 2. Six silent failures and who has the tripwire

"Has" means the design names a mechanism that would fire with no owner
present. "Part" means it names one with a hole. The holes are in sections 3
to 6.

| Failure | The tripwire it needs | Pipeline | Evals | Generic |
|---|---|---|---|---|
| **Self-evals satisfied, game no better** | Checks no game stage can edit, wherever they live. Escapes counted and judged by an agent that did not build. One blind before-and-after play comparison a phase. | Part. Game stages cannot write `yard/harness/`; `advance` reruns gates itself. A game may move its own targets "with a reason". No before-and-after. | Part. A plant for every check, `clean.checks-untouched`, the selftest, the fullest proposal gate. A band override needs only a log row. No before-and-after. | No. `gate overridden` is a kind of log row. |
| **Players play badly and approve a bad balance** | A strength reading not made by the same pilot. A challenger that plays its own lines. A rule that a low win rate is a player finding first. | Part. Tests 1 to 7. `owner-run` needs an owner. No rule for a model expert that out-plays the reference. | Part. C1 to C8, the `blind` and `untrusted` states. The challenger holds the strategy file and is scored in the lab. | Part. Tests 1 to 7; a model deck that beats the reference in the lab reopens them. The fallback tunes to weak players. |
| **Taste checks reward loud numbers** | Judges calibrated blind on a flattened and an inflated variant. Measures with floors as well as ceilings. The spike measured on decks that runs reach. | Part. Reports the share of reference wins that went off. Breakers are self-report. | No. Reader calibration covers frames and pages, not breakers. The ratchet locks lab maxima. The art pick is "best measures". | Part. Art is picked by a blind panel. `bolder` is the default. Breakers are self-report. |
| **Drift across stages** | Every derived file bound to the hash of what it came from. Design promises held as data and checked against the built rules. One reader over the whole game at the end. | Part. Strategy file bound to the content hash, art by version, stale marking, rules data written before the engine. No end reader. | Part. The certificate's hash leaves enemy sizes out, so the reference goes stale under enemy growth. | Part. Results stale by commit. Rules generated from code lose the promise they were meant to keep. |
| **Cost with no ceiling** | A ceiling on every loop and every way back. Agent-hours and model runs counted against a plan. A wake-up when the session stops. A message on a halt. | Part, and the best. Ceilings with an "at the ceiling" column, bounded step-backs, slots, image, disk and load tripwires. No agent-hour count, no wake-up, and the phase clock cuts tuning first. | No. Pass budgets and an image counter. Ways back are uncounted, the certificate has no round limit, the challenger costs 12 runs a renewal. | Part. Round caps. The image cap opens with a log row. |
| **A wrong early choice built on** | Forks kept as variants until a certified player can read them. An ablation of the defining mechanic on the full pool. One bounded way back. | Part. Forks may stay as variants; a step back to the mechanic is budgeted. Nothing after A1 triggers it. | Part. The premise stage can return to the bible; the mechanic's choice check is read again in tuning. Forks are settled by uncertified bots. | No. A mechanic that fails its probe twice "ships to the stop, flagged". No way back after. |

## 3. `design-pipeline.md`

Findings, worst first.

| # | Finding | Place | What would fix it |
|---|---|---|---|
| P1 | **The certificate can pass a weak player and nothing outside it looks.** Tests 3 to 7 are the hard gate of A5, with the shared holes of 6.3. Tests 1 and 2 run "once a harness version", so on a new game the planted test never touches the new mechanic or the leaf terms written for it. The only reading from outside the loop is `owner-run`, which needs the owner. Section 9's first row lists "model experts as a second kind of player" and no rule says what happens when one out-plays the reference. | 3.3; 9, row 1 | The evals design's C8 as test 8, amended so the challenger plays its own line (6.3, item 2). Test 1 once a game, with plants that use the game's own mechanic module. The outcome calibration of 6.3, item 1. |
| P2 | **With no stops, a band gate stops nothing and `yard done` passes with every band open.** "A stop is never held back by tuning" is right when an owner is waiting. With none, "listed on the page" is read by nobody until the end. The worst case is a game with Hard out of band, nothing going off and luck gating wins, and exit 0. | 1.2; 2.2; 7.3 | A final grade with three values (6.3, item 9). A short core list of bands that must hold for the grade "tuned". The shelf entry of F7 waits on the grade. |
| P3 | **The phase clock cuts tuning first.** A5 is a hard gate with three rounds. One full discovery pass is about 10 hours by the step costs of 3.2 (the evals design totals the same loop at 10 to 12), and a new mechanic or new cards rerun all nine steps. Act 1's 40 hours also hold A1 to A4. When the clock runs out, "band-gate loops end at their current round" while hard gates carry on. So A6 is what gets cut, and the stop is "on time". With no stops nobody is waiting for the clock. | 2.2, budgets | Under `--stops none`, no phase clock: round ceilings and the cost tripwire of 6.3, item 10. With stops, keep the clock and guarantee two tuning rounds before a stop page is written. |
| P4 | **The defining mechanic's rules are fixed on the weakest instrument of the run.** T5 passes when "every fork has a paired interval that excludes zero". The measure is not named and the players are bots with a generic leaf on 25 cards, before any acceptance test. A higher win rate is not a better rule. | 2.4, T5 | Name each fork's measure and its better direction before measuring (more real choices, fewer surprises; never win rate). A fork an override can carry stays open and is read again by the reference player in A5. Only a fork that changes the module's state is closed at T5. |
| P5 | **Bold is passed by self-report and made by a number step.** A7's band is "at least 2 of 3 breakers report breaking the game a little". The breaker is a model answering a leading question. F4's `bolder` is "one step up on the three swing numbers", which a multiplier satisfies. The owner's complaint was design: conditions, caps, one scaling system. | 2.4, A7, F4; 4.2 | The blind paired test of 6.3, item 6. `bolder` is built from the bold critic's list (a condition removed, a multiplier added) and then measured, not scaled. |
| P6 | **A game may move its own targets, and proposed numbers pass as owner numbers.** 4.3 is the best rule in the three designs: an invented target cannot be a gate. But 19 ledger rows carry a † number the ledger's author proposed, and those enter `targets.json` with the source "ledger row". A game's override needs only "a reason". | 2.2; 4.3 | A third source class, `ledger†`. An override that moves a band toward the measured value needs a second agent that did not tune. The count of moved bands heads the final page. |
| P7 | **The write guard covers `yard/harness/` and the checks do not all live there.** Word targets, in-page checks and the known-findings list are in the client package (section 1). A graphics stage may edit them inside its own paths. | 2.1, merge rules; 9, row 3 | Thresholds move to the harness. The guard reads a list of check files, wherever they are. |
| P8 | **The step back to the mechanic has a budget and no trigger.** "The pool → the mechanic: 1." After A1 no fail edge points at T3: A2 goes to its critics, A5 to A2 or a harness fix. | 2.2, loops; 2.4 | The mechanic's checks (use share, surprises, the ablation of 6.3, item 8) are read again in A5 and A7 with a fail edge to T3. |

**Tripwires to keep.** The ceilings table with its "at the ceiling" column. The
bound on each step back. A second frozen read fails the gate. A path moved
back and forth twice in `changes.tsv` triggers a premise attack: the only
tripwire for tuning that circles in any design. Invented targets cannot gate.
The flat-game check, which tells "no depth to find" from "weak player".
`advance` reruns gates rather than trusting an agent's report. A check made
from an owner note must fail on the build the owner saw. Strategy findings
folded shut on the stop page.

## 4. `design-evals.md`

Findings, worst first.

| # | Finding | Place | What would fix it |
|---|---|---|---|
| E1 | **A blocking failure ends the run, and the certificate is blocking with no round limit and no fallback.** "A run with no stops never ships past a failed blocking check. It ends at that stage." For the certificate: "No tuning. The work is on the players, never on the game." C5 as written is likely to fail on noise (section 1). So the likeliest result of a no-stops run is not a bad game. It is no game, stopped at A4 with nobody told. The owner asked for "a game that is complete while also being fully autonomous". | 2.3, last paragraph; 3.3 | A degraded mode. Close the level, freeze the numbers that wait on it at their draft values, go on building content, screens, art and the wiki, and end with the grade "untuned". The pipeline design's flat-game check decides between a content return and a player fix. Three rounds on the players, then degrade. |
| E2 | **The certificate goes stale exactly as the first game's expert did.** It is keyed to "effects, rules and statuses, not enemy sizes". Step 2 of tuning grows enemies by act. A drafter whose labels were made against draft enemies is then the wrong player, and C3, C5 and C8 do not rerun. The first game's expert was fitted on an easy Act 1 and turtled. Also: C8's challenger "has the strategy file", so it is anchored, and its lines are scored "in the lab", under the reference's own pilot. | 4.3 | Rerun C3 and C8 when the reference's Hard win rate or its map of deaths has moved by more than 10 points since the certificate. Half the challengers play blind. A challenger's line is judged by the challenger's own runs on paired seeds. |
| E3 | **The ratchet and the step sizes reward the loudest number.** Three lab maxima can never fall inside a tuning stage. `bold.ceiling` is the best legal deck over the median drafted deck, so it rises when the median deck gets worse. The best legal deck is a search result with every card upgraded, which a run may never draft. "Power meets power" then raises enemies to match, and one step beyond is "+30% on both". Each round can inflate both sides while no run plays any differently. A fix for `hard.always-picks` that needs a strong card brought down is refused by the ratchet. | 5.2; 5.3; 1.3 G.bold | Ratchet the share of reference runs that go off, and `hard.leaving-build`, not lab maxima. A fall is allowed with a cause table judged by an agent that did not tune. Report an inflation index each pass: player damage and enemy health against the reference game's scale. |
| E4 | **Twelve changes for a whole game, taken in strict order.** Four passes for A5 and eight for F3. A pass takes "the earliest failing check" and makes one proposal. There are about thirty measured bands. Luck and greed are fifth of seven in the order. In the first game the starved stage was cards. Here it is luck, which the owner named as the thing to avoid. | 4.5 | A pass budget per group with passes reserved for each. A pass may carry several independent proposals, as the pipeline design's tuning round does. |
| E5 | **The theme phase breaks the design's own trust rule.** `mech.choice-every-hand` needs the pilot level, which opens after C1 and C4. T3 gates on it, and settles the mechanic's forks "by bots at volume", before any certificate exists. The most expensive decision of the run is read at the lowest trust. | 1.2 against 3.2, T3 | As P4. A check read below its level returns `untrusted` and the fork stays a variant. |
| E6 | **With no stops the art pick is "the treatment with the best measures that the looker panel does not reject".** Both measures are ceilings: hue share and edge density. The best score is the least colour and the least detail. The owner picked the vivid one. | 7.3 | Measures pass or fail. Among those that pass, a blind panel holding the references ranks them (the generic design). Add floors for saturation and detail. |
| E7 | **"Every check has a plant" can be met with gross plants written by the check's author.** 87 words, a summon that is a copy, Act 3 flattened to Act 1. A check that catches those may miss a fault half the size, and the registry is tested against the last game's faults. | 1.6 | For measured checks, a dose series: the smallest dose caught is recorded as the check's resolution. A plant is written from the ledger row by an agent that did not write the check. |
| E8 | **`screen.words-at-rest` at 30 on "any screen of any kind" fails the hub the owner played**, by that hub's own targets (section 1), and collides with L111, which asks for story text between cases. `clean.checks-untouched` does not reach thresholds held in the client package. | 1.3 G.screen, G.clean | A target per screen kind, held in the harness, each with its source. The exempt kinds are a closed list in the harness, not an attribute a builder sets. |
| E9 | **Strategy is published.** F4 builds wiki "balance pages from the strategy file", against L51 ("You don't need strategy"). The stop page shows the best builds unfolded. The owner: "figuring out that level of optimal strategy is fun." | 3.2, F4; 4.1; 2.2 | No strategy in the wiki. Findings folded shut on the page (the pipeline design). |
| E10 | **Cost has no ceiling.** C8 is twelve model runs for each mechanics change, and the first group of tuning (cards, statuses and scaling) changes effects. The premise stage "may send the work back a stage" with no count. A reader that fails calibration "is replaced" with no limit. No phase has a wall budget. | 4.3; 3.3; 1.6 | The pipeline design's ceilings and step-back bounds. C8 at a set point in a phase, not on every hash change. |
| E11 | **A frozen-pool disagreement changes a line on a page.** The tuning is "marked overfit" and re-read on fresh confirm seeds. Nothing is rolled back and the run goes on. | 10.2 | The phase's grade falls to "untuned" and the changes of its last passes are re-probed one by one. |

**Tripwires to keep.** The verdict record with five states: `blind` and
`untrusted` are failures, not notes. The five levels of trust and the table of
numbers that wait. A plant for every check, the null pack, the selftest, and
the backtest as a command. Reader calibration on planted frames with one seat
of another model family. The challenger as an idea. The proposal gate, which
is the fullest of the three. "Not measured" printed on every page. The
intended-against-found table. A direction measured in its own unit.

## 5. `design-generic.md`

Findings, worst first.

| # | Finding | Place | What would fix it |
|---|---|---|---|
| G1 | **Nothing protects the checks.** `decisions.tsv` has a kind `gate overridden`. A game overrides a target "only with a row". The image cap refuses to pass "without a row". No rule stops a game stage editing a lint, a target, `toy` or a planted fault. In a run with no stops the row is written by the agent that wants through. | 1.4; 3.6; 6.3 | The pipeline design's merge guard and the evals design's `clean.checks-untouched`, extended to checks in any package. No log kind overrides a gate. |
| G2 | **The fallback tunes the game to weak players.** After three failed rounds "the model experts become the reference at a small sample (30 Hard runs). Only changes they can see are made (15 points or more)." A player that wins a few runs in a hundred can see a 15-point change only when the game gets much easier. That is the first game's newcomer tuning by another road. At the audit's agent-hour a run, one paired change is about 60 agent-hours (estimate). | 3.5 | Keep going, change no balance number. Ship draft numbers from the reference curve, the structure lints and buffs backed by the lab, with the grade "untuned". |
| G3 | **Readiness is confused with difficulty.** Test 6 asks that "the top rung wins Hard at 25% or more" before any tuning. On draft numbers that tests the draft, not the player. The gate can fail a good player on a hard draft, and it invites easing the draft to get the players "ready". | 3.4, test 6 | No absolute bar in readiness (the pipeline design's test 6). The Hard band is a tuning target only. |
| G4 | **A mechanic that fails its probe twice is built on.** "If none again: the nearest variant ships to the stop, flagged." With no stops, sixty hours of content, art and screens follow a flagged mechanic. No later stage can return to it. | 2.1, T4 | With no stops, a second failure starts one fresh draft panel from another model seat with the findings. Then the pipeline design's bounded way back. |
| G5 | **Rules generated from the code cannot show that the code missed the design.** "The bible stops being a source of rules." The `stacks` flag that calls for a twice-played example is set by the builder who wrote the rule. Rule 87's fault was a promise the engine did not keep. Here the promise lives only in prose that "lints never read". | A.3; A.1, A7 | Promises as rows in `plan.ts`, written at design time: "X stacks", "Y is a second way through", "Z shuffles when short". The rule entries must cover every promise, with its flag. |
| G6 | **`bolder` is the default when the run is alone.** The reason given is that the harness "sits one step timid". But this harness already adds the bold lints, the bold critic, the spike rows and the breakers. A standing extra step corrects twice, and the default build becomes the least measured one. | 4.4; 1.4 | Ship both. The default is whichever wins the blind paired test of 6.3, item 6. |
| G7 | **One row a round, ten rounds, luck last.** As E4. | 3.6 | As E4. |
| G8 | **A correction's default scope is "every screen, every card, every game".** One game's taste becomes law for the next theme. Nothing checks a new theme sentence against the old rows. | 1.3 | 6.3, item 11. |
| G9 | **Players are re-tested when "more than a tenth of the pool changes".** Nine changes of nine percent never re-test. | 3.4 | Count changes since the last pass of the tests, not per stage. |
| G10 | **First look must be 100%, with uncalibrated readers.** One misread by a model blocks a stage. The cheapest fix is more words on the screen. | 6.4 | The evals design's reader calibration. A failed read is repeated by a second reader before it counts. |

**Tripwires to keep.** A degraded mode that keeps building (the idea, not its
content). `toy` living in the workspace, with every tool run on it in
`pnpm game`: the only standing proof that a tool is not noir-shaped. `yard
status` with results stale by commit. A change kept only if it holds "under the
reference player and the rung below". The `alike in play` row. The `secrets`
lint, which no other design has and a public repository needs. Invented lints
and targets listed first on every page. The typed mechanic contract, whose
`progress` a lint can read. Two skins carried to the slice. A backtest that
says "earlier with stops; with none: not caught" where that is the truth.

## 6. Across the three

### 6.1 The best base

**`design-pipeline.md`.**

- A run with no stops is a property of the runner: what happens at a ceiling,
  at a failed gate, at a halt, and on the way back to an earlier stage. Only
  this design answers each of those in a table. Its section 9 is the only risk
  table with a "Then" column.
- It bounds cost on more axes than the others: rounds, step-backs, slots,
  images, disk, load, and wall time for a job.
- It has the three structural rules that matter most against a harness that
  games itself: a game stage cannot write the harness, `advance` reruns every
  gate, and an invented target cannot gate.
- What it lacks is additive. The evals design's check record, trust levels,
  plants and calibration drop in as a package under its gates. The generic
  design's section A drops in as the workspace under its stages.
- What must come out is small: the phase clock under `--stops none` (P3) and
  "done" with every band open (P2).

Why not the others as the base:

- **Evals.** Its checks are the strongest, and they are a graft that keeps its
  whole value. Its control flow is the weakest for this lens: a blocking
  failure ends the run (E1), ways back are unbounded (E10), tuning has twelve
  changes (E4), and three of its own mechanisms push numbers up rather than
  the game forward (E3, E6).
- **Generic.** Its strength is the workspace, which both others assume and
  describe less well. Its run-alone behaviour is the least guarded: no
  protection of checks (G1), a fallback that tunes to weak players (G2), a
  failed mechanic that ships (G4).

### 6.2 What to graft, piece by piece

| Piece | From | Joins or replaces in the base | Why a run with no stops needs it |
|---|---|---|---|
| The check record: level, class, stamps, and the five verdict states | Evals 1.1 | Sits under "a gate is a command that fails" (2.2). `targets.json` stays. | `blind`, `undecided` and `untrusted` become failures instead of notes nobody reads. |
| Five levels of trust, and the table of numbers that wait | Evals 1.2 | Replaces the shorter table in 3.4. | A check read below its level cannot settle anything, the theme phase's forks included (P4). |
| A plant for every check, the null pack, `selftest`, `backtest` | Evals 1.6 | Joins `ledger check`. Add the dose series of E7. | A check proves it can fail before a run rests on it. |
| Reader calibration on planted frames and pages | Evals 1.6, item 4 | Joins every `look-fix` and `play` shape. Extend to breakers (6.3, item 6). | A lenient reader is replaced before its verdict counts. |
| The challenger, C8 | Evals 4.3 | Test 8 in 3.3, amended as in E2. | The only test that asks whether anything beats the reference. |
| The full proposal gate | Evals 4.5 | Replaces the three refused purposes of 3.4. It adds: a change read on a blind, undecided or untrusted check; a pinned path; making the two ways through equal; removing rest-on-demand. | Each refusal is an owner correction that would otherwise wait for an owner. |
| "Power meets power", and a direction in its own unit | Evals 5.2, 5.3 | Joins 4.2. The ratchet comes only as amended in E3. | A too-strong build is first met with enemy growth, not a cut. |
| "Not measured", printed on every page; the intended-against-found table | Evals 1.5; 4.2, step 6 | Joins the stop page (1.3) and A5's report. | A proxy is never read as a pass. A dead archetype is told from a weak player. |
| The `clean.*` gate group | Evals 1.3, G.clean | Joins `stage end`. | One list of what a stage must leave behind. |
| The workspace section whole: manifest and resolver, the typed mechanic contract, words as data, `no-game-import`, `toy` for good | Generic A.1 to A.4 | Replaces 5.2 and the "state" column of 7.1. | "Generic" stays true by a test that runs every merge. |
| `yard status` with results stale by commit | Generic A.5 | Joins `STATUS.md` and `yard done`. | A result from another commit cannot stand in for this one. |
| A degraded mode | Generic 3.5, as amended in G2 | Replaces "halts for a harness fix" in 3.3 for a no-stops run. | The run ends with a game and an honest grade, not at A5. |
| Confirm under the reference player and the rung below | Generic 3.6, step 5 | Joins step 4 of the tuning round. | A cheap first guard against tuning to one player's habits. |
| `alike in play`; the `secrets` lint | Generic 3.6, 4.2 | Join 5.3. | Sameness that a structure hash misses. A public repository. |
| Stated criteria for the mechanic probe: use share, surprises, `progress` | Generic 2.1, T4 | Replaces T5's unnamed interval (P4). | The fork is judged on what was asked of it. |
| Two skins to the slice; the art pick by a blind panel holding the references | Generic 2.1, T6; 1.4 | Joins T6 and T7. | The cheapest hedge on a taste nobody can measure. |
| Rules data written at design time, before the engine | Already in the base (5.2) | Keep it over the generic design's rules-from-code. Add the promise rows of G5. | The design's promise stays separate from the code that must keep it. |

### 6.3 What all three miss

Each item names the tripwire. None exists in any design.

1. **No reading of player strength from outside the pilot.** Test 2 checks
   that the loop *reports* the owner's findings on Four Dollars. The reference
   player can report all four and still play at 2 wins in 120. Test 3 asks for
   15 points over a baseline known to be bad: a player that reaches the final
   boss one run in six passes it, and the owner reached it on a second run.
   *Tripwire:* an outcome test on build 17a6f39b. Each player kind (the
   reference, a blind model expert, a model expert with the strategy file)
   plays Hard there, and its rate of reaching the final boss is recorded
   beside the owner's result. No kind is trusted as a reference on a new game
   until it is near the owner there. The gap measured for each kind travels
   with it to the next game.
2. **The lab scores every line under one pilot.** A model's claim, a breaker's
   deck and the challenger's line are all replayed by the search bot. A line
   that needs a way of playing the bot lacks scores low and is dropped. The
   evals design says so in its own limits. *Tripwire:* a challenger's line is
   judged by the challenger's own whole runs against the reference on the same
   seeds, on depth reached and health at each boss, since wins are too rare to
   read at twelve runs.
3. **No held-out player.** Three seed pools guard against fitting to the
   shuffles. Nothing guards against fitting enemy sizes to one player's blind
   spots. *Tripwire:* a set of blind model experts that never see the strategy
   file and whose results never feed a change. The final scorecard is read on
   them once. It can only fire one way (they beat the reference), and the page
   says so.
4. **A low win rate is treated as a hard game.** Below the band, every design
   moves numbers. In the first game a bot that won 6 to 11% read Acts 2 and 3
   as too hard, and the owner then nearly beat Hard. *Tripwire:* when the Hard
   win rate is under its band, the first stage is a player stage. Easing is
   allowed only after it finds no stronger line. An easing ledger counts, for
   the whole run, the changes that made the game easier against those that made
   it harder. "The band was reached by easing in N of M changes" is on the
   final page.
5. **Many comparisons, one threshold.** 4,950 pairs at two standard errors
   pass about 110 by chance, so "at least 5 compounding pairs" is met by noise
   while the one true pair on record was not seen. The null pack would fail the
   same rule. About thirty bands that must all pass will rarely all pass, so
   every run spends its whole budget and the open list becomes wallpaper.
   *Tripwire:* a stated error budget for each family of tests. A pair counts
   only when it repeats on fresh shuffles and beats the null pack's best pair.
   A band's "open" is ranked by how far out it is, not listed flat.
6. **The feel judges are uncalibrated and the question leads.** "Did it feel
   like breaking the game a little, or like solving it?" has an agreeable
   answer. *Tripwire:* a blind paired test. Each breaker plays two builds
   without labels: the base, and one planted variant (flattened, with scaling
   removed; or inflated, with one card that wins alone). It must say which went
   off and where. A breaker that cannot tell is replaced. The same test picks
   between `base` and `bolder`.
7. **No check asks whether the game got better.** Every check compares a
   number with a band. *Tripwire:* once a phase, the build before tuning and
   the build after are played blind by the held-out players and the breakers.
   If they cannot tell them apart, or prefer the earlier one, the phase's
   tuning is a finding and its grade is "untuned".
8. **The defining mechanic is never tested on the full pool.** It is chosen on
   12 to 25 probe cards by bots that do not understand it yet. *Tripwire:* an
   ablation in A5. The reference plays the gauntlet with the mechanic's way
   through switched off, and again with fighting unable to finish an encounter.
   If neither changes its results or its drafts, the mechanic is decoration. If
   one ends every run, half the pool is dead. Either sends one step back to the
   mechanic.
9. **"Finished" has one value.** *Tripwire:* a final grade of three values.
   **Tuned**: the core bands hold on frozen seeds (the Hard win rate or its
   anchor, something goes off in runs the reference plays, a poor start still
   wins, no dead status). **Complete, untuned**: every hard gate passes and a
   core band is open or a trust level is closed. **Not done.** The grade is the
   first line of the last page and decides whether the shelf entry is prepared.
10. **Cost is unbounded in the units that grow.** No design counts agent-hours
    or model-player runs. The first game spent 215 agent-hours and 37 million
    output tokens with nothing lost to an outage. L3 says cost is no reason to
    skip a stage; a tripwire skips nothing. *Tripwire:* agent-hours and model
    runs in the journal for each stage. At twice a stage's plan, a premise
    attack. At twice the game's plan, a halt with a report. Also: nothing
    restarts the loop when the coordinating session ends, and a halt tells
    nobody. A scheduled wake-up that runs the advance command, and one message
    to the owner on a halt and at the end.
11. **The ledger has no rule for a new theme that contradicts an old row.** A
    theme about a countdown meets the no-clock lint, and the lint wins without
    a word. The owner's sentence on the clock ended "necessarily". *Tripwire:*
    at intake the theme sentence and the owner's notes are read against every
    row of every-game scope. Each conflict is a logged reading with both
    variants kept where a variant can carry it. A row gets every-game scope
    only when it is marked an instruction.
12. **Proposed numbers are laundered.** 19 ledger rows carry a † number, and
    the designs carry 31 to 51 † marks each. In `targets` they read as ledger
    rows. *Tripwire:* the source class of P6, and a final page that lists every
    † band beside the value the game measured.
13. **Checks count labels the author wrote.** An encounter's shape tag, a
    lead's hint, a cap's `job`, a rule's `stacks` flag, an archetype tag. Each
    is met by typing a word. *Tripwire:* derive what can be derived (shape from
    how the reference wins the encounter and what pressed it; archetype from
    effect data). For `job`, an ablation: the lab and the loop finder run the
    card with the cap removed, and a cap that stops no loop and moves no band
    fails. A cap is also looked for in every spelling section 1 lists.
14. **L144, as a worked case.** The owner: "when my draw pile is too small,
    scrying should force a shuffle." All three hold it with a lint that fails
    when an effect "does not name" what it does at the end of the pile. An
    author who names "does not shuffle" passes the lint as worded. The evals
    design's own plant (a scry that "does not shuffle" must fail) contradicts
    its check's stated condition. The engine on `yard-hub` now shuffles, and
    `yard-core2` still carries the old rule (section 1). *Tripwire:* a property
    under fuzzing: any effect that reads N cards from the draw pile sees the
    lesser of N and the cards in the draw and discard piles together. An
    exception needs an owner row. The trunk merge takes `yard-hub`'s scry, and
    this test is what proves it did.

### 6.4 The order to build the tripwires

All five can be built and proved on Four Dollars before the second game.

| # | Tripwire | Proved by |
|---|---|---|
| 1 | The outcome calibration (item 1) | Each player kind has a recorded rate of reaching the final boss on Hard at 17a6f39b, beside the owner's run. |
| 2 | The challenger that plays its own lines (item 2) | A hand-written line the bot cannot pilot (never play the Grit card, only spend it) is found to beat the reference's line in whole runs. |
| 3 | The final grade and the easing ledger (items 4 and 9) | The first game's economy step, replayed, lowers the grade and shows in the ledger. |
| 4 | Escapes counted and judged by another agent (items 12 and 13; P6, P7, G1) | A planted stage that raises a word target, adds a `job: "pacing"` and moves a band is refused on all three. |
| 5 | The blind paired play test (items 6 and 7) | Breakers tell build 17a6f39b from a copy with every multi-hit removed, and from a copy with one card that wins alone. |
