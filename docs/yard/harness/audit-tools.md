# Audit: the tools as they are (2026-12-06)

What exists in `yard/` today, what each part proves or produces, how long it
takes, and how tied it is to the noir game. Then what a second game would need.
Section 13 says how each claim was checked.

Three words are used for how tied a thing is:

- **generic**: works on any `Game` value handed to it.
- **rules-shaped**: names no noir content, but reads this game's rules through
  core's types (the case track, symbols, Drunk, the window, the lead board).
  It works for a second game only while that game keeps those rules.
- **noir**: names noir content ids, noir story text, or noir paths.

## 1. Findings

1. **No branch holds the newest copy of everything.** Four branches each hold
   work the others lack, and three of them changed `packages/core/src`
   (section 2). A merge to one trunk comes before any generalizing.
2. **The tools exist and pass.** On main, the fast gameplay tests are 140 files
   and 2,918 tests, all passing; the wiki's 8 checks pass; a small fire census
   finds 0 problems (section 13).
3. **Almost nothing names noir content by id.** Core, mechanics, protocol and
   players hold no noir id. The sim's source holds 11 (the stand-in bench's ten
   cases and one card in a fork), the loops 3 (section 10).
4. **Almost everything is rules-shaped.** Core's types are the noir game's
   types. 58 of core's 86 source files name a noir mechanic or story word
   (Drunk, Fence, Study, Paired, Grit, the case track, leads). The same is true
   of 25 of the sim's 34 files and 105 of the client's 184.
5. **Every command binds to the noir game by import.** No command takes a game.
   The sim has the seam (`GameRef`, `loadGame`) but every caller passes `NOIR`
   (named on 42 lines of its `bin/` and `src/`).
6. **The seam for a game's own mechanic is thin.** `packages/mechanics` holds
   the case track's and drinking's behaviour (1,321 lines), but their data
   shapes, state, actions and observation live in core. A second game with a
   different central mechanic needs a core change, not a new module.
7. **Balance has no gate.** The sim tools print targets and tables; none fails
   on a target. Only crashes, broken invariants and a changed trace fail.
8. **One gate now contradicts the brief.** Lint 22 ("nothing grows you without
   limit inside an encounter") still stands on every branch. BRIEF 5.10
   withdrew that rule ("Why not just let Mean Drunk scale indefinitely?").
9. **Missing for an autonomous build:** a scaffold, a content check that is a
   function and not a test file, a rules-document generator, a variant switch
   that reaches the browser, a single "is it done" command, a player that
   finds strong lines, and stage scripts that are tools and not records
   (section 12).

## 2. Where the newest copy is

Heads as of this audit. "Ahead" and "behind" are commits against main.

| Branch | Head | Ahead / behind | What it alone holds |
|---|---|---|---|
| `hyperdraft-yard-design-64a80661` (main) | f06d5578 | | The brief through 5.12, the process record, the art tools with the hub pictures (`tools/art/hub.ts`, `hub.py`, `hubspots.ts`). Act 1 only. |
| `yard-core2` (`yard-meta` is the same commit) | 2562539f | 20 / 4 | Newest engine rulings and sim: the build model (`sim/src/build-value.ts`, 124 lines), the fit's races, Act 1 retuned, arrivals that do not attack at once. Act 1 only. A run is working here. |
| `yard-hub` | 17a6f39b | 47 / 7 | Acts 2 and 3 as content, the story between cases, the city, the office and map screens, the upgrade peek, 385 recorded frames. Contains `yard-acts`. A run is working here. |
| `yard-wiki` | fee5fb78 | 31 / 30 | Wiki v2: player text, a glossary with genre mapping, the game's pictures on wiki pages (`core/src/wiki.ts`, `content-noir/src/wiki/`, `wiki/src/site/faces.ts`). Contains `yard-acts`, not the hub. |
| `yard-screen` | a1f1edee | 9 / 41 | Screen look 5's fixes (one tooltip layer, the stage sized to the window, client unit tests reading recorded frames). One of the 9 commits was cherry-picked into `yard-hub`. |
| `yard-acts` | 3854f4b8 | 25 / 30 | Nothing alone: merged into `yard-hub` and `yard-wiki`. |
| `yard-bots`, `yard-fixes` | c4290f10, e3f2dfbd | 0 / many | Nothing alone: both are ancestors of main. |

Newest copy by part:

| Part | Newest on | Note |
|---|---|---|
| `packages/core` | split | `yard-core2` and `yard-hub` both changed `observe.ts`, `state.ts` and the engine; `yard-wiki` adds `wiki.ts`. |
| `packages/mechanics` | `yard-hub` | 8 lines beyond main. |
| `packages/content-noir` | `yard-hub` for Acts 2 and 3, story, city; `yard-core2` for Act 1's numbers; `yard-wiki` for wiki data | Three-way. |
| `packages/sim` | `yard-core2` | `yard-hub` has only frame tags beyond main. |
| `packages/players`, `packages/protocol` | `yard-hub` | Small changes (story lines in the text game). |
| `packages/wiki` | `yard-wiki` | 6,751 lines against 5,683 on `yard-hub`. |
| `packages/client`, `loops/` | `yard-hub` | Plus `yard-screen`'s 8 unmerged commits. |
| `tools/art` | `yard-hub` (11 lines beyond main, in `jobs.ts` and `people.ts`) | |
| Art finals | main's `art-runs/yard-noir/final/B-frozen-hub` | 459 files. The art run folder is tracked through Git LFS (6,257 files). |

## 3. Packages

Lines are TypeScript source lines (`src/` unless said), files in brackets,
taken from the newest branch named in section 2.

| Package | Owns | Size | Tie |
|---|---|---|---|
| `core` | State, actions, the engine (`engine/`, 3,248 lines), the effect interpreter and 34 operations (`ops.ts`, `ops/`), card and intent text rendered from effects (`text/`, 775), the run layer (`run/`, 1,528), the observation (`observe.ts`, 956), executable examples (`examples/`, 1,130), keyed randomness. No dependencies, no Node or DOM. | 12,189 (85) on main; tests 6,370 (32) | rules-shaped throughout; see section 10 |
| `mechanics` | The case track (`case/`: `place.ts` 468, `spend.ts` 302, `steps.ts` 114) and drinking (`drink/`, 143), plugged into core's two named slots, with their 9 operations. | 1,321 (21); tests 1,579 (3) | rules-shaped by design: it is the noir game's own mechanics |
| `content-noir` | The game as data: 112 cards, 56 relics, 40 enemies, 65 cases, 62 leads, 27 flags, 26 people, 3 acts (`yard-hub`). Also the authoring helpers (`dsl.ts`, 189), the story between cases (`story/`, 1,105), the city (`city/`, 345), and every content lint as tests. | 7,170 (61) on `yard-hub`; tests 15,448 (61) | noir |
| `protocol` | The observation as text, action names, command parsing, narration; `bin/play.ts` is the text game. `test/truth/` holds the screen's numbers to the engine. | 1,033 (4); tests 4,017 (30) | rules-shaped: prints "Drunk", "Case", "Window" |
| `sim` | The bots, the measured-run harness, the worker pool, every measuring tool (section 6). | 10,828 (35) and 21 bins (2,119) on `yard-core2`; tests 4,680 (43) | mostly rules-shaped; 3 files noir |
| `players` | The session driver a model plays through, the report schema, triage, the Codex runner. | 868 (8) + `bin/` 297 + `codex-player.sh` 137 + 2 briefs (170) | driver generic; briefs noir |
| `wiki` | The wiki generator, its checks, the manual, its own worked examples (`src/examples/`, 1,366). | 6,751 (25) on `yard-wiki` | generator rules-shaped; examples noir; reads the bible by path |
| `client` | The browser game: React screens, a Pixi stage, skins, audio, test hooks, the graphics loop's runner. | 30,128 (184) on `yard-hub`; tests 7,100 (64); `gfx/` 4,627 (33); `e2e/` 1,695 (13) | noir in assets and run screens; rules-shaped in the fight screen; generic in the runner |

Dependencies point one way: `core` <- `mechanics` <- `content-noir`. `protocol`,
`sim`, `players` and `wiki` depend on `core` and take the game in `bin/` and
tests. The client depends on all of them.

## 4. The two loops and their gates

Times are the medians recorded in `yard/notes/loops-game.notes.md` and
`loops-gfx.notes.md` on 8 workers at a load of 8 to 13, unless marked
"measured now". The machine was at a load of about 240 during this audit, so
times measured now are slow.

| Command | What it proves or produces | Time | Tie |
|---|---|---|---|
| `pnpm game` (`loops/game.ts`, 27 lines) | 12 steps side by side: `tsc` on 7 gameplay packages, the tests, the loops and the client (the contract: compiled, never tested); vitest's `game` project; `wiki:check`. | 18 s. Measured now: the fast tests alone 82 s on 3 workers (140 files, 2,918 tests, all pass). | rules-shaped; the package list names `content-noir` (`loops/game.ts:22`, `vitest.config.ts:10`) |
| `pnpm game:soak` (`loops/soak.ts`, 30) | Vitest's `soak` project (10 `*.soak.test.ts` files: whole runs, searches, hidden-information twins, the text game end to end, the trace gate) and a small fire census. | 69 s | rules-shaped |
| The trace gate (`sim/src/trace.ts` 143, `bin/trace.ts` 33, `test/trace/digest.txt` 102 lines) | That a speed-up changed neither the game nor how the bots play: every named skill plays 6 Regular and 2 Hard runs and 12 sampled encounters, plus one bench build; each item's digest must match the recorded one. | 14.5 s on 6 workers | rules-shaped; the bench item is noir |
| `pnpm game:frames` (`loops/frames.ts` 291, `sim/src/frames.ts` 194 on `yard-hub`) | `loops/frames.jsonl`: saves from real bot play, tagged, covering every tag value, every case's beats and three whole fights. Fails when a tag value or a beat has no frame. | 26.5 s; 0.2 s cached | recorder generic; tag vocabulary rules-shaped (`drunk:<n>`, `case:<id>`, `screen:office`); 3 case ids at `loops/frames.ts:202` (`:188` on main) |
| `pnpm sim:coverage` (`sim/bin/coverage.ts` 150, `src/coverage.ts` 130) | The fire census: every card never played, trigger never fired, intent never shown, lead never offered, case never started, flag never set. Exits 1 on a crash or broken invariant, not on a never-fired list. | 93 to 221 s at the default size on 4 workers. Measured now: 16 s at 100 encounters, 10 runs, 5 T2 runs; 0 problems. | generic over the content tables |
| `pnpm gfx` (`loops/gfx.ts` 63, `client/gfx/run.ts` 274) | Client typecheck, its unit tests, a build, then every recorded frame loaded with motion frozen, checked in the page (`src/shared/hooks/checks.ts`, 764 lines) and photographed into contact sheets; then the drawn suite (4 specs). Never plays the game. | 100 s at 196 frames. `yard-hub` now draws 385. One case alone: 10 s. | runner generic; checks rules-shaped and noir (the heart tag, the band, Augie's spots) |
| `pnpm gfx:input` (`loops/gfx-input.ts` 35, `client/gfx/input/`, 19 files, 3,205 lines) | Drag, aim, keys, touch, tooltips, drawers and motion on a held clock, on loaded frames. 80 tests on `yard-hub`. | 53 s at 69 tests | noir: specs name screens and cards |
| `pnpm full` (`loops/full.ts` 16; `client/e2e/`, 1,695 lines) | Whole runs clicked through the page in lockstep with a Node copy, every example clicked, the UI spec's acceptance list, sound over a played run, a lost run's account. | Tens of minutes (the loops' README; not measured here) | noir: the acceptance list is `docs/yard/noir/ui/SPEC.md` section 15 |
| `pnpm wiki:check` (`wiki/src/checks.ts`, 290) | 8 checks: the rules data matches the bible (185 rules), the example ratchet (167 of 185 rules covered), all 58 examples pass, 40 enemy sentences hold over 400 seeds, card text matches effects one to one, the manual holds every rule in force, on-fill effects are on their case pages, 15,887 links resolve. | 4.6 s. Measured now: 13.5 s; all pass. | checks generic in idea; the bible path is fixed (`wiki/src/rules.ts:32`) |

What the loops do not hold:

- `tools/art`'s own tests (`catalog.test.ts` 1,194 lines, `finals.test.ts` 547)
  run in no loop. `tools/art/vitest.config.ts` says to run them by hand.
- No loop reads a balance number.
- No command runs the loops together and reports one verdict.
- `known.ts` (254 lines, 28 entries on `yard-hub`) lists graphics findings that
  are reported and do not fail. Nothing bounds its size.

## 5. Content lints

All live in `packages/content-noir/test/`, so a second game does not get them.

| File | Lines | Holds | Tie |
|---|---|---|---|
| `encounter-lints.ts` | 346 | Lints 15 to 22 as functions of `Content` that list faults: step shape, harmless enemies, quiet first turns, elites that do not grow, meters only enemies fill, empty rooms that do not burn, people a step names being in the picture, facing, uncapped growth. | generic functions, wrong package |
| `lints.test.ts` | 603 | Holds noir to those, and to lint 8 (incoming damage in its band over turns 1 to 3), lint 14 (a last wave, not too early), lint 25 (the last wave is no smaller), lint 3 (Drink at most 2), lint 11 (only a card's own text scries), lint 12 (no loop of 3 cards or relics that pays for itself). Each lint also has a test that it catches a planted fault. | logic generic; fixtures noir |
| `content.test.ts` | 875 | Integrity (every id referenced exists, patterns name their own actions, step keys unique, every flag read has a writer and is reached in some run, operations allowed in their slot, no trigger feeds itself), then noir facts ("the Sewer Rat always bites for 2"). | first third generic; rest noir |
| `flag-runs.ts`, `incoming.ts` | 291, 275 | The run model lint 6 walks; stated incoming damage. | generic logic |
| `content-plan.test.ts` | 205 | Counts against the bible's plan: 100 reward cards (30/50/20), 56 relics, Act 1's enemy and case counts, every card's row in the bible's table. | noir |
| `story.test.ts`, `city.test.ts`, `board-data.test.ts`, `acts-2-3.test.ts` (`yard-hub`) | 387, 53, 92, 108 | Story coverage and word limits, no "you", no process words; every case in a district; a lead's pay says what its words say. | story rules generic in idea; data noir |
| `sim/test/tier0.test.ts` | | 7 properties on random play: replays match, saves round-trip, no card lost, a legal action always exists, events add up to the state, HP in range, the event log changes nothing. | generic |
| `sim/test/new-content.test.ts`, `probe-content.ts` | | That the bots price content they have never seen from what it does (a planted Habit, Attack, scry card, enemy, two relics). | method generic; probes noir |

Lint 22 (`lints.test.ts:378`) and the standing-constraint test beside it
(`:529`) encode a rule BRIEF 5.10 withdrew.

## 6. The sim's tools

Newest on `yard-core2`. All take `--skill`, `--runs`, `--seeds`, `--workers`,
`--tuning path=value`, `--content path=value`, `--hard` (`sim/src/cli.ts`, 333
lines). None takes a game.

| Kind | Command | Produces | Time | Tie |
|---|---|---|---|---|
| Runs | `sim:runs` | Win rate, HP per case, card, relic and lead tables, JSON. | seconds to minutes | rules-shaped |
| A/B | `sim:ab` (`src/ab.ts`, 130) | Two configurations on paired seeds, the difference with its interval, stopping early by SPRT. | minutes | generic |
| Fights | `sim:fights` (`fight-log.ts` 807, `fight-table.ts` 747) | Fight by fight: HP lost, turns, deaths, damage by source, drinking by Drunk, and ordinary fights against the rulings' lines and Slay the Spire's. | 85 to 157 s for 200 runs on 4 workers | rules-shaped; the lines printed are Act 1's |
| Fit | `sim:fit` (`fit.ts` 1,079, `policy.ts` 725) | The run policy table (`policy/run-policy.json`) fitted to lookahead labels: what to draft, buy, upgrade, which lead to follow. Card verdicts in `out/fit/cards.tsv`. Resumes from saved labels. | 44.5 minutes a round on 8 workers; 2 to 3 hours with its rounds | features read effects, so generic over cards; board features rules-shaped |
| Fit | `sim:calibrate` (`players.ts` 452) | A bot read against the model players' record; with `--fit`, a policy fitted to their picks. | minutes | method generic; the record is `players/pilot-1.json`, noir |
| Fit | `bin/tune-eval.ts`, `bin/build-value.ts` | The leaf's weights by coordinate search on harvested fights; a model of a build's bench value. | tens of minutes | rules-shaped |
| Bench | `sim:bench` (`bench.ts`, 228) | The STAND-IN bench: a build scored on ten harder fights made from Act 1's cases. Every line says it is a stand-in. | minutes | noir: 10 case ids at `bench.ts:46-57` |
| Bench | `sim:cases` (`case-bench.ts`, 161) | Ordinary cases replayed from the boards a preset met them on, paired. | minutes | generic |
| Bench | `sim:spread` | The cost of a shuffle: same deck, same case, other shuffles. | minutes | generic |
| Bench | `pnpm bench` | Microseconds per action on one thread. | 3 s. Measured now: 49 per step under load. | generic |
| Forced builds | `--archetype`, `--omit`, `--prefer`, `--card`, `--relic`; `bin/card-arms.ts` | Runs that always or never take a card, hold a relic from the start, or draft toward one symbol. A forced-in and a forced-out arm per card. | as runs | flags generic; an archetype is one of the five symbols (`task.ts:29`) |
| Forks | `sim:forks` (`fork-matrix.ts` 641, `fork-meter.ts` 406) | The bible's design forks, every arm on the same seeds, with thresholds. | tens of minutes | noir: the forks are this bible's |
| Census | `sim:coverage`; the fit's play-rate census | Section 4; and how often each kind of play happens, for the policy. | | generic |
| Probes | `sim:loops` (`loops.ts`, 249) | The loop finder: thin random decks with the play limit lifted, each loop shrunk to its smallest set. | minutes | generic |
| Probes | `bin/dial.ts` | The skill dial at several settings on the same seeds. | minutes | generic |
| Overrides | `src/overrides.ts` (88) | Any content or tuning path set from a flag; fails on a path that does not exist. | | generic |

What the sim cannot do today:

- Report pass or fail against a target. Only `coverage`, `random-runs` and
  `trace` fail on what they find.
- Play a second game: every bin passes `NOIR` (42 lines in `bin/` and `src/`).
- Find the owner's winning deck. BRIEF 5.11: "no bot found it, and none found
  what an upgrade is worth". The expert is a turn search (`turn-search.ts`,
  565) with a hand-shaped leaf (`eval.ts`, 743) and a fitted linear run policy.
- Score a build on the acts that follow it. The bench is a stand-in written
  before Acts 2 and 3 existed.

`packages/sim/out/` on `yard-core2` holds 350 MB of results and whole-workspace
snapshots (`out/te/snaps/`). It is ignored by git and nothing prunes it.

## 7. The players

| Player | Where | What it is | Tie |
|---|---|---|---|
| Presets | `sim/src/cli.ts:67` `SKILLS` | `expert` (T2 with the fitted policy), `mid` (its fight dial at 10), `newcomer` (fitted to 14 model-player runs; marked UNCALIBRATED since the encounter rules changed), `careless`, `greedy`. | table generic; fits noir |
| Run policy | `sim/src/policy.ts`, `run-policy.ts` (165), `policy/*.json` (5 tables) | A linear score over features read from a card's or relic's effects and the board. | card features generic; board features rules-shaped |
| Search bots | `turn-search.ts` (T2), `encounter-search.ts` (C3, 130), `lookahead.ts` (P4, 179), `bot.ts` (random, greedy) | They see only the observation and public samples (`model.ts` `determinize`); `hidden.soak.test.ts` proves it on twins. | rules-shaped: the leaf values steps, symbols, Drunk, the window |
| The text game | `protocol/bin/play.ts` (82); `players/bin/session.ts` (278) | A whole run as text, one command a line or one shell call a batch; a logged session that replays with every hash checked. | driver generic; printed words rules-shaped |
| Model players | `players/bin/codex-player.sh` (137), `briefs/newcomer.md` (102), `briefs/report.md` (68), `players/src/triage.ts` (250), `yard/playtests/` | A Codex model plays a whole run through the session driver, keeps notes, writes a report; triage replays every log and prints each observation beside the screen it cites. One batch of 15 runs is frozen in `playtests/pilot-1`. | runner generic; the brief opens "a film noir detective game set in Harrow, 1931" |

Missing: a runner script for Claude players (the pilot's 12 Claude runs have
none in the repository); a brief for a skilled player; any player that
searches over builds.

## 8. The wiki

Newest on `yard-wiki` (wiki v2), not merged into `yard-hub`.

| Part | File | Does | Tie |
|---|---|---|---|
| Rules as data | `wiki/src/rules.ts` (122), `bin/extract-rules.ts`, `data/rules.json` | Parses the bible's numbered rules into JSON; the check fails when they disagree. | generic parser; path fixed to `docs/yard/noir/bible/01-mechanics.md` |
| Model and pages | `model.ts` (311), `site/pages.ts` (768), `site/html.ts` (275), `site/assets.ts` (591), `site/faces.ts` (110) | A page per card, relic, enemy, status, keyword, rules section, case and example: 342 pages on main. | rules-shaped |
| Player text | `glossary.ts` (98), `player.ts` (119); data in `content-noir/src/wiki/` (437) and `core/src/wiki.ts` (120) | A glossary that maps each game word to the genre's word, player rules, a "how it differs" page. | generator generic; data noir, in the right package |
| Enemy claims | `behaviour.ts` (230), `simulate.ts` (298) | States each enemy's behaviour as a sentence and checks it in simulated fights. | generic |
| Examples | `examples.ts` (550), `examples/*.ts` (1,366) | Runs every executable example through the engine. | runner generic; the 1,366 lines of examples are noir and sit in the generator |
| Manual | `manual.ts` (345), `bin/manual.ts` | The manual model players read, built from the rules in force. | generic |
| Art on pages | `wiki/src/game.ts:12-16` | Imports the client's cast, catalog, symbols and shade tables by relative path. | noir, and a dependency from wiki to client |

The check builds the whole wiki in memory in the time section 4 gives. The
built wiki is copied into the client's `dist/wiki/`.

## 9. Art, audio and the client

### 9.1 The art pipeline

The tools are on main and `yard-hub`; the art itself is on main. Image
generation goes only through `tools/art/codex_image.py`, three jobs at a time.

| Step | Tool | Input | Output | Tie |
|---|---|---|---|---|
| Style | `docs/yard/noir/style/packet-A..D.md` (B is 400 lines), `PROBE.md` (167) | The theme | A style packet: the blocks every request carries, word for word. | noir; `tools/art/packets.ts` (235) has one reader per packet |
| Subjects | `tools/art/subjects/cards.json` (112), `relics.json` (56) | Content ids | One picture brief per card and relic. | noir data; the idea is generic |
| Catalog | `pnpm art:catalog B` (`catalog.ts` 146, `jobs.ts` 894, `rows.ts` 133) | The client's asset catalog, the packet, the story bible | `art-runs/yard-noir/catalog/B/{sheets,jobs}.json`: a prompt, file, size and transparency per image. Generates nothing. | noir: `scenes.ts` 916, `people.ts` 388, `acts.ts` 467, `hub.ts` 457, `debtors.ts` 126, `story.ts` 153 are noir data and readers |
| Generation | `codex_image.py batch JOBS.json -j 3` (361) | Jobs | `raw/B/*.png` with a provenance file each; skips what exists. | generic |
| Mattes | `codex_image.py matte`, `review.py` (295) | Raw images | `matte/B/`, never over the raw file; review sheets (plates with figures placed, model sheets side by side, cards at hand size). | matte generic; review's layouts follow this client's stage |
| Composites | `hub.py` (473), `hub.design.json` (1,025) | Painted parts | The 3200 by 2000 map and the office from tiles, light layers, glass. | method generic; data noir |
| QA looks | Agents reading the sheets; `amendments.json` (134) | Review sheets | Rejections become prompt amendments; rejected images move to `rejected/` (242 files). | a practice, not a tool: no command says a batch passed |
| Finals | `pnpm art:finals B` (`finals.ts` 701, `finals.py` 265, `cuts.ts` 167, `hubspots.ts` 241) | Raw and mattes | `final/B/*.webp` or `.png` and `manifest.json` (stage numbers, 47 characters, 24 people, 50 backgrounds with occluders and ways, 4 hub pictures). | measuring generic; cuts and hotspots are hand-measured noir data pinned to image hashes |
| Freeze and sync | Copies named `final/B-frozen-*`; `client/scripts/sync-art.ts` | `YARD_ART_OUT` | `public/art/B/` and `status.json`; a key with no file is drawn in code. | generic but for the default path |

The art run folder holds 699 raw images and is 3.8 GB. A full catalog is
hundreds of images at three at a time. Paths to `art-runs/yard-noir` and
`docs/yard/noir` are fixed in 6 of the art tool's files.

### 9.2 Audio

In `packages/client`.

| Part | File | Does | Tie |
|---|---|---|---|
| Effects | `tools/audio/synth.ts` (184), `patches.ts` (331), `render-sfx.ts` (66) | Renders every effect sound from synth patches. | engine generic; patches written for noir |
| Music | `tools/audio/music.ts` (474) | Downloads each bed from a checked shortlist, refuses anything but CC0, pins a hash, normalizes to -18 LUFS, encodes, writes credits. | tool generic; the shortlist is noir's |
| Report | `tools/audio/measure.ts` (121), `loudness.ts` (116) | Peak, loudness and length of every file; fails on a broken rule. | generic |
| Playback | `src/audio/engine.ts` (578), `mixer.ts`, `cues.ts` (182), `beds.ts` | Plays cues from the engine's events; beds by act and screen. | engine generic; the cue table is rules-shaped |

Nothing chooses music for a new theme. The shortlist was picked by hand.

### 9.3 The client

Newest on `yard-hub`. Lines in brackets.

| Part | Where | Tie |
|---|---|---|
| Session, save, journal | `src/shared/session/` (778) | generic but for the story import (`session.ts:27`) |
| Timeline: a step's events replayed as motion | `src/shared/timeline/` (815) | rules-shaped |
| Skins | `src/shared/theme/` (1,637): `skin.ts` (317) is the mechanism, `skin-a.ts` and `skin-b.ts` the values; a lint fails any colour literal outside this folder | mechanism generic; A (ink and paper) and B (painted) are noir's; `symbols.ts` (663) draws the five symbols |
| Layout, app shell, shared UI | `src/shared/layout/` (934), `app/` (1,322), `ui/` (1,370) | mostly generic |
| The fight screen | `src/encounter/` (5,480 + 578) | rules-shaped: the case track, the window, staging a spend, Drunk |
| The stage | `src/stage/` (3,657): Pixi figures standing in a painted plate | generic for any side-view fight; reads the manifest |
| Between fights | `src/run/` (2,796): Title, NewRun, CaseCard, LeadCard, Reward, Fence, Study, Rest, Room9, Over, ActCard, Credits | noir by name and words |
| The hub | `src/run/hub/` (2,077): Office, CityMap, District, Prologue, Close | noir |
| Asset tables | `src/assets/` (1,731): cast, figures, plates, settings, busts; `src/shared/assets/catalog.gen.ts` (563, generated from content) | noir; 685 content-id literals in 22 files, 462 of them in the generated catalog |
| Test hooks and checks | `src/shared/hooks/` (2,247): `__yard.loadSave`, `settled`, `check`, galleries, the held clock | hooks generic; `reference.ts` and `scenarios.ts` noir (126 id literals) |
| The frames runner | `gfx/run.ts` (274), `sheets.ts` (83), `browser.ts`, `serve.ts`, `known.ts` (254), `specific.ts` | runner generic; `known.ts` noir |

The client imports `noir` in `src/main.tsx:10` and 23 other source files. It has
no way to load a variant of the game: `main.tsx:34` passes `game: noir`.

## 10. Couplings, named

### 10.1 Content ids in tools

Counted on `yard-hub` by matching every string literal in a package against
every content id (section 13).

| Where | Literals | Files | What |
|---|---|---|---|
| `core/src`, `mechanics/src`, `protocol/src`, `players/src` | 1, 0, 0, 0 | | The one is an example in a comment (`ids.ts:18`). |
| `sim/src` | 15 | 3 | 11 real uses: `bench.ts:46-57` (10 cases) and `fork-matrix.ts:92` (the card Duck). The other 4 are bench keys that happen to equal an id and an example in a comment (`loops.ts:245`). |
| `sim/bin` | 6 | 1 | `record-hand-run.ts`. |
| `loops/` | 3 | 1 | `frames.ts:202`, the three whole fights. |
| `wiki/src` | 273 | 5 | Its own worked examples. |
| `client/src` | 685 | 22 | Section 9.3. |
| `client/gfx`, `client/e2e` | 25, 4 | 8, 3 | Specs that name a case or a card. |
| `tools/art` | 264 | 8 | `acts.ts` 109, `catalog.test.ts` 95, `people.ts` 26. |

### 10.2 The game bound by import

| Where | Files that name `content-noir` |
|---|---|
| `sim/bin` | 7 of 20; `sim/src/task.ts:51` defines `NOIR`, named on 42 lines |
| `players/bin`, `protocol/bin` | 2 of 2, 1 of 1 |
| `wiki/src` | 3 of 20 |
| `loops/` | `frames.ts:26`, `game.ts:22` |
| `tools/art` | `catalog.ts:27`, `finals.ts:49` |
| `client/src` | 24 of 184 |
| Tests | `sim` 36 of 41, `protocol` 6 of 31, `players` 5 of 7, `wiki` 5 of 6, `client` 40 of 64 |

### 10.3 Story and mechanic words in core's types

Line numbers are main's.

| Type | Where | What is fixed |
|---|---|---|
| `Sym` | `symbols.ts:4` | Five symbols: boot, lens, lips, key, book. |
| `StatusId` | `statuses.ts:6` | Four statuses: grit, exposed, shaken, bleeding. Its comment: "a new status is an engine change, not content". |
| `Archetype` | `content.ts:20` | bruiser, legwork, grifter, fixer, scholar, bridge, neutral, drink, starter. |
| `Keyword` | `content.ts:17` | exhaust, both, pocket. |
| `ActNo`, `Difficulty` | `content.ts:10-11` | 1, 2 or 3; regular or hard. |
| `HowDone` | `content.ts:93` | Nine weapons an intent is drawn with. |
| `PlateKey`, `AugiePose`, `Speaker` | `content.ts:198`, `:218`, `:239` | Art key shapes (`bg/case/…`, `bg/district/…`), the detective's ten poses, `by: "augie"`. |
| `CaseDef` and its parts | `content.ts:159-390` | Steps, beats, goals, rivals, waves, staging. |
| `LeadDef`, `ActDef` | `content.ts:402-445` | The lead board: lifespans, cold outcomes, cold opens, a midpoint, elites, a street pool, a calendar. |
| `Economy` | `content.ts:454-495` | `fence`, `studyUpgrades`, `offDutyPerAct`, `leadCap`, `daysPerAct`, Hard's six rules. |
| `Tuning` | `content.ts:502-541` | `spendLimit`, `hunch`, `floor`, `drunkCap`, `missByDrunk`, `deadByDrunk`. |
| `Content.hardJunk` | `content.ts:561` | The Hangover card Hard adds. |
| `Action` | `actions.ts:8-41` | `endTurn` carries a spend; `follow` a lead; `offDuty` is rest, study or fence; `walkBeat`. |
| `Screen` | `state.ts:453-470` | encounter, board, reward, fence, study, over. |
| `PlayerCombat` | `state.ts:162-170` | `drunk`, `firstDrinkUsed` (named for one relic). |
| `HandCard` | `state.ts:138` | `paired`, `miss`, `dead`. |
| `Rules` | `rules.ts:137-141` | Two slots, `caseTrack` and `drink`. DESIGN.md: "The slots are named for this game's mechanics, not a generic hook list; generalizing waits for the second game." |
| Drink operations | `ops.ts:135`, `:152`, `:183`, `:185` | `drink`, `setDrunk`, `addDrunk`, `restoreSymbols` in core's closed union. |
| Player-facing words | `text/grammar.ts` (312), `text/render.ts` (364), `protocol/src/text.ts` (381), `narrate.ts` (473), `names.ts` (173) | English phrases as literals. |
| Rule numbers | 1,053 citations in `core/src`; 166 different rules cited across `core/src` and `mechanics/src` | The code is indexed by the noir bible's numbering. |

### 10.4 Paths

- `wiki/src/rules.ts:32`: the bible.
- `tools/art`: `art-runs/yard-noir` and `docs/yard/noir/style` in 6 files.
- `client/scripts/sync-art.ts:49`: the default finals folder.
- `tools/guard/browser-guard.sh`: the worktrees' root as an absolute path.
- `docs/yard/harness/process/workflow-scripts/`: every script that built the
  first game, with absolute paths. Its README says: "They are a record, not
  tools."

## 11. Mechanics: vocabulary or hard-wired

**In `packages/mechanics`, behind a slot:**

| Mechanic | Files | The slot's surface |
|---|---|---|
| The case track's behaviour | `case/place.ts`, `spend.ts`, `steps.ts`, `progress.ts`, `rival.ts`, `text.ts` | `init`, `spendLimit`, `hasOpenOptional`, `endTurnSpend` (placement, Hunch, the Floor, lost symbols, Spent: text), `settle` (Defeat steps and victory), `describeStep`, `describeGoal`. Core calls it at 10 places in 6 files. |
| Case operations | `case/ops/` (125) | `fill`, `spendLimit`, `rewriteStep`, `advance`, `meter`. |
| Drinking's behaviour | `drink/drunk.ts` (52) | `canPlay` (refusing at the cap), `turnStart` (the drop). Core calls it at 4 places. |
| Drink operations | `drink/ops/` (79) | `drink`, `setDrunk`, `addDrunk`, `restoreSymbols`. |

**Hard-wired in core, though they are this game's design:**

| Mechanic | Where |
|---|---|
| The case's data, state, action and observation | `content.ts:159-390`, `state.ts:215-262`, `actions.ts:17`, `observe.ts`, `stage.ts` (81) |
| What Drunk costs: misses and dead symbols | `engine/drunk.ts` (106), `state.ts:138` and `:166`, three `Tuning` fields |
| Symbols on every card | `symbols.ts` (41), `CardFace` |
| Paired | `engine/pairs.ts` (46) |
| The window and scry | `engine/scry.ts` (86), `engine/zones.ts` (241), `ops/scry.ts` |
| Statuses and the one damage function | `statuses.ts` (14), `engine/damage.ts` (118) |
| Waves, tells, arrivals, summons | `engine/waves.ts` (179), `ops/summon.ts`, `ops/call.ts`, `ops/flee.ts` |
| Intents and patterns | `engine/intents.ts` (142), `content.ts:96-145` |
| The run: days, leads, flags, off-duty, the Fence, rewards, Hard | `run/` (10 files, 1,528) |
| The closed unions | `ops.ts` (380): 34 operations, 17 triggers, 17 static modifiers, 13 counts |
| The forecast of the enemy turn | `engine/forecast.ts` (308), `plan.ts` (330) |

So "a new mechanic costs one module and no engine change" (DESIGN.md) holds
for a new operation on state core already has. It does not hold for a mechanic
with its own state, its own action or its own part of the screen.

What the chassis already gives any deckbuilder, under noir names: energy, a
hand, draw, discard and exhaust piles, Block, a strength status (Grit), a
vulnerable status (Exposed), a weak status (Shaken), damage over time
(Bleeding), powers (Habits), curses (Junk), enemy intents shown before they
act, summons, relics with triggers and static modifiers, card upgrades with
both faces printed, rewards by rarity with pity, a shop with removal (the
Fence), an upgrade rest site (Study), a healing rest site (Rest), elites,
bosses chosen by flags, two difficulties.

## 12. A second game

Two cases are sized. **Retheme**: a new theme and new content on the same
rules (a case-track analogue, symbols, a Drunk analogue, the lead board).
**New mechanics**: a different central mechanic or a different run structure.

Sizes are estimates from the line counts above. S is under about 300 changed
lines, M 300 to 1,500, L more than that or a design decision first.

### 12.1 What a second game supplies

| Thing | Noir's size, as a guide |
|---|---|
| A rules document with numbered rules | `bible/01-mechanics.md`, 876 lines, 185 rules |
| A story bible and a build plan | 467 and 214 lines; acts staged in 1,889 more |
| A content package | 7,170 lines for three acts |
| Worked examples for the wiki | 1,366 lines, 58 examples |
| Wiki player text: glossary with genre mapping, player rules, how it differs | 437 lines |
| A style packet and picture briefs | 400 lines; 168 briefs |
| Art: every key the catalog lists | about 460 finals |
| Scene, people and hub descriptions for prompts | about 2,500 lines in `tools/art` |
| Occluders, ways and hotspots measured on the paintings | `cuts.ts`, `hubspots.ts`, 408 lines |
| A skin, symbol glyphs, cast and figure tables | about 3,500 lines |
| Screens between fights and a hub | about 4,900 lines |
| Sound patches, a music shortlist, a cue table | about 700 lines |
| A UI spec with an acceptance list | `noir/ui/SPEC.md`, 1,568 lines |
| Player briefs | 170 lines |
| Fitted tables: the run policy, the leaf's weights, the trace digest | produced by tools, hours of machine time |

### 12.2 What it reuses untouched

| Thing | Where |
|---|---|
| Keyed randomness, branded ids, the interpreter loop, the event log, saves as plain JSON, examples as data | `core` |
| The worker pool, jobs, seeds, paired A/B with SPRT, overrides, determinizing hidden state | `sim/src/pool.ts`, `jobs.ts`, `seeds.ts`, `ab.ts`, `overrides.ts`, `model.ts` |
| Tier 0's seven properties and the fire census | `sim/test/tier0.test.ts`, `sim/src/coverage.ts` |
| The session driver, its replay, the report schema, triage | `players/src` |
| The image tool, matting, the pixel half of finals | `codex_image.py`, `finals.py` |
| The audio synth, loudness and report | `client/tools/audio` |
| The loop runner | `loops/steps.ts` |
| The frames pass, the held clock, the contact sheets | `client/gfx/run.ts`, `sheets.ts`, `src/shared/hooks/test-hooks.ts` |
| The skin mechanism and its colour-literal lint | `client/src/shared/theme/skin.ts` |
| The browser guard | `tools/guard/browser-guard.sh`, once its root is a parameter |

Under a retheme, add everything marked rules-shaped: the engine, mechanics,
the bots, the fit, the fight tables, the text game, the wiki generator, the
fight screen and the stage.

### 12.3 What must be generalized first

| # | Change | Why | Size |
|---|---|---|---|
| 1 | One trunk: merge `yard-core2`, `yard-hub`, `yard-wiki` and `yard-screen`; re-record the trace and the frames. | Three branches changed core; the wiki and the client's newest copies sit on different branches. | M: conflicts in `core/src/observe.ts`, `state.ts`, `content.ts`, `content-noir/src/index.ts`, `client/src/shared` |
| 2 | A game argument on every command (`--game`, or one environment variable), resolved through the sim's `GameRef` in one place. | `NOIR` on 42 lines of the sim; the players', protocol's and wiki's bins; 2 loops; 2 art tools. | S to M: mechanical, about 30 files |
| 3 | Content lints as a library taking a `Game`: move `encounter-lints.ts`, `flag-runs.ts`, `incoming.ts`, the lint logic of `lints.test.ts` and the integrity third of `content.test.ts` out of `content-noir/test`. Retire lint 22. | A second game gets no lint today. | M: about 1,500 lines moved, tests split into "holds for any game" and "noir facts" |
| 4 | Game-owned paths: the bible, the art run folder, the style packets, the playtests folder. | Fixed in `wiki/src/rules.ts`, 6 art files, `sync-art.ts`. | S |
| 5 | Move the wiki's worked examples (1,366 lines) into the content package; give the wiki its art through a table the game exports, not by importing client files. | The generator holds noir content and depends on the client. | M |
| 6 | The game's words as data: status names, symbol names, screen and action names, the hero's name. | Literals in `core/src/text`, `protocol/src`, the client. Needed even for a retheme. | M: about 1,700 lines of text code read a table instead of literals |
| 7 | Content-defined small sets: archetypes, poses, weapons, plate keys, the speaker. | `content.ts:20`, `:93`, `:198`, `:218`, `:239` fix noir's lists in core. | S in core; M with the client and art tools |
| 8 | Content-defined statuses and symbols, each status choosing its behaviour from a fixed list. | `statuses.ts` and `symbols.ts` are closed. A retheme can rename (item 6) and skip this; a game wanting a fifth status cannot. | M: `damage.ts`, the leaf's weights, `client/theme/symbols.ts` |
| 9 | A mechanic slot that owns its state, action payload, observation section, end-of-turn hook, win check, text, bot features and frame tags; move the case track and drinking behind it. | Section 11. Needed only for new mechanics. | L: about 3,000 lines in core, 700 in the sim's leaf, 400 in protocol, the client's fight screen (5,480) |
| 10 | A run layer behind an interface (the lead board is one implementation). | `core/src/run/` fixes days, leads and off-duty. Needed only for a different run structure such as a branching map. | L: 1,528 lines in core, the policy's board features (about 300), the client's `run/` |
| 11 | The client split into a reusable shell (session, timeline, stage, layout, shared UI, audio engine, skin mechanism, hooks, gfx runner: about 11,000 lines) and a game's own screens, asset tables and skin values. | 24 files import `noir`; the screens between fights are noir by name. | L |
| 12 | The art catalog driven by the game's own tables: rows, scene descriptions, people and hub layout supplied by the game; one packet format with one reader. | `jobs.ts` and `packets.ts` read noir's four packets, each with its own reader; about 2,500 lines of noir data sit in the tool. | M to L |
| 13 | The bench made from the game's own later acts, not ten named Act 1 cases. | `sim/src/bench.ts:46`. | S to M |

Items 1 to 5 are needed by any second game. Items 6, 7, 11 and 12 are needed
for a retheme. Items 8, 9 and 10 are needed only for new mechanics; they are
the large ones and each wants a design before code.

### 12.4 Missing entirely for an autonomous build

| Missing | What exists nearest to it | Note |
|---|---|---|
| **A new-game scaffold**: one command that makes a content package, a bible skeleton, a style packet skeleton, an art run folder, a client game folder and the wiring. | Nothing. `content-noir` is the only example. | |
| **A content schema a generator can target.** | The `Content` type (`core/src/content.ts`, 572 lines) and `dsl.ts` (189). Content is plain JSON-able data: `contentHash` stringifies it and `--content path=value` edits it. | No runtime check exists as a function. The integrity checks are test cases in `content-noir/test`. No JSON Schema, no loader from data files, no error list a generator can read and fix from. |
| **A rules-text generator.** | Card, relic and intent text is rendered from effects (`core/src/text/render.ts`), and the wiki holds printed text to effects one to one. Enemy sentences are generated and checked in simulated fights. | The numbered rules are written by hand in the bible and the code cites them 1,053 times. Nothing writes a rules document from a design, and nothing checks that a rule the bible states is one the engine has, beyond the example ratchet (167 of 185). |
| **A variant or tuning switch.** | `withTuning` (`core/src/rules.ts:150`), `--tuning` and `--content` in every sim command, `applyOverrides`. | It stops at the sim. No named variant file ("loose", "extra loose"), and the client cannot load one: `main.tsx:34` passes `noir`. A save's content hash would also have to name its variant. BRIEF 5.11 asks for two playable variants per requested direction. |
| **A single command that says whether a game is done.** | `pnpm game`, `game:soak`, `gfx`, `gfx:input`, `full`, `wiki:check`, `sim:coverage`, each alone. | Nothing runs them together, nothing reads a balance target, nothing lists what a finished game must have (every content row has art, text, a wiki page, a fired census line, a frame). The census lists never-fired content and exits 0. |
| **Balance gates.** | Targets as printed lines in `fight-table.ts`, notes and the bible. | No tool fails when Hard's win rate for the strongest player leaves its band, or when the weakest build's rate does. BRIEF 5.11 sets Hard as the primary target. |
| **A strategy-discovery player.** | T2 with a fitted linear policy; forced-in and forced-out arms per card; the loop finder. | None searches over builds. None found the owner's deck or the worth of an upgrade (BRIEF 5.11). No gate asks "does the harness find the lines a strong human found". |
| **Stage scripts as tools.** | `docs/yard/harness/process/workflow-scripts/`: the scripts that ran, as a record, with absolute paths. | No stage script takes a game, no script knows the three default stops (theme, Act 1, finished), and none carries the revivable prefix as a shared file. |
| **An art QA gate.** | `review.py` sheets, looks by agents, `amendments.json`, the catalog test. | No command says a batch passed. Hue spread, facing, scale drift (`finals.py drawn`) and matte faults are measured in places but not gathered into one verdict. The art tests run in no loop. |
| **Audio for a new theme.** | The synth, the CC0 downloader with licence checks, the loudness report. | The patches and the shortlist were chosen by hand for noir. Nothing picks or checks them against a theme. |
| **A second runner for model players.** | `codex-player.sh`. | The pilot's Claude runs have no runner script. There is no brief for a skilled player and no runner that takes the model as a parameter across both. |
| **A deploy step for a second game or a variant.** | The site's shelf serves every folder under `roguelike/` as a game (`src/server/roguelike.py`, 100 lines). `scripts/roguelike/build-yard.sh` builds the one client into the fixed folder `four-dollars`. The client writes `dist/save-format.json`. | The serving side is ready for more games. The build script takes no game and no variant, so two variants cannot stand side by side. |
| **Housekeeping.** | `browser-guard.sh`. | Nothing prunes `sim/out` (350 MB on one branch) or old art runs (3.8 GB). |

## 13. How this was checked

Run on main from `yard/` on 2026-12-06, one at a time, at a machine load of
about 240:

| Command | Result |
|---|---|
| `vitest run --project game --maxWorkers=3` | 140 files, 2,918 tests passed; 82 s |
| `node packages/wiki/bin/check.ts` | 8 of 8 checks ok; 342 pages; 13.5 s |
| `node packages/sim/bin/bench.ts` | 49.4 microseconds a step, 59.8 with the choice; 3.4 s |
| `node packages/sim/bin/coverage.ts 100 10 5 --workers 1` | 0 problems; 16 s |
| `printf 'quit\n' \| node packages/protocol/bin/play.ts --seed 1` | Prints the first screen and its numbered actions |

Read, not run: `pnpm game:soak`, `game:frames`, `gfx`, `gfx:input`, `full`,
`sim:fit` and the other sims. Their times are the notes' own
(`yard/notes/loops-game.notes.md`, `loops-gfx.notes.md`, `tune-*.notes.md`,
`hub-join.notes.md`).

Counts:

- Lines and files: `wc -l` over `*.ts` and `*.tsx`, leaving out `node_modules`,
  `dist` and `out`, in each worktree.
- Content ids in tools: a script loaded `noir.content` on `yard-hub`, listed
  every card, relic, enemy, case, lead, flag and person id (388 ids), and
  counted the string literals in each package equal to one.
- Files naming a noir word: `grep -l` for Augie, Fence, Drunk, Hunch, Paired,
  Grit, Study, `CaseId`, `CaseDef`, `caseTrack`, `LeadId`, `LeadDef`,
  `spendLimit`, scry.
- Branches: `git rev-list --count`, `git merge-base --is-ancestor` and
  `git diff --stat` between each branch and main.
- The closed unions: counted in `core/src/ops.ts` on main.
