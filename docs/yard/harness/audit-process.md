# Audit of the process: how Four Dollars was built, and how it should have been

Written 2026-12-06 for the harness design. It covers the 39 workflow runs and
15 direct agents of the coordinating session, from 2026-12-02 22:48 UTC to
2026-12-06 20:40 UTC.

Sources: the run journals and agent transcripts (stages, results, first and
last timestamp of every agent), `process/workflow-scripts/` (the briefs),
`claudepad.md` (the session log), the owner's messages, `yard/notes/` on every
branch, and git history.

How the numbers were made:

- A journal row has no time. A stage's duration is its transcript's last
  timestamp minus its first. "Agent-hours" is the sum of those.
- All times are UTC, from transcripts. The session log mixes local time and UTC
  under the same "Z" label, so it was not used for times.
- "Measured" means read from a transcript, journal or git. "Estimate" means my
  judgement from those.

## 0. Summary

| | Measured |
|---|---|
| Elapsed | 94 hours, and the game is not finished |
| Workflow runs | 39 (3 still running when this was written) |
| Workflow agents | 303 started, 287 returned a result |
| Direct agents (outside workflows) | 15, about 12 agent-hours |
| Agent-hours in workflows | 215 |
| Output tokens in workflows | 37 million |
| Agents lost to an API outage | 0. No journal holds a `failed` row and no transcript holds an API error |
| Stages stopped by the coordinating session | 10, in 8 runs. Every one was stopped to fold in an owner note or a changed plan |
| Commits | 625 across main and four unmerged branches |
| Merges into main | 3 (yard-drunk on day 2, the two-loops trunk on day 4, the front door on day 5); 19 merge commits in all, most of them main into a branch |
| Heads holding unmerged work at the end | 5: main, yard-core2, yard-hub (holds yard-acts), yard-wiki, yard-screen |

Five findings carry most of the cost.

1. **About a quarter of the agent-hours were redone or withdrawn** (estimate:
   50 to 55 of 215). The causes were few: a reading of the owner that was built
   before the owner saw it, a target the maintainer invented, and art painted
   before the thing it pictures was settled.
2. **The owner corrected what they could see or play, never what they were
   asked.** Stop 1 asked five questions. Two were answered, ten hours later, and
   the art answer changed twice in the next three hours. Every later correction
   followed a screenshot or a played build, usually within 30 minutes.
3. **The owner first played a whole build at hour 81.** In the next 12 hours
   they gave six sections of corrections (BRIEF 5.7 to 5.12). The text game was
   playable at hour 6 and the browser client at hour 18.
4. **The build the owner played was not the build being tuned.** The owner's
   verdict "the overall difficulty is well-tuned for hard mode" was given on
   yard-hub, which lacks 23 commits of the Act 1 retune (elite and boss sizes,
   the healing and Study cuts, the arrivals rule).
5. **No model player played a whole run after day 1.** Pilot 1 (15 runs) ran at
   hour 11 on rules that were replaced on day 3. The card rework was scheduled
   in five scripts and has not run once. The owner then found in two runs what
   the harness had not: no way to scale damage, one over-strong card, growth
   caps kept only for safety (the harness enforced those caps with its own
   lint).

## 1. The timeline

Columns: start (UTC), run id, script in `process/workflow-scripts/`, stages
(`→` in order, `‖` in parallel), agents, wall-clock hours, agent-hours, what it
produced, what became of it. "Stopped" always means the coordinating session
stopped it.

### Day 1: theme, bible, core, first whole Act 1 (hours 0 to 10)

| # | Start | Run, script | Stages | Agents | Wall h | Agent-h | Produced | Fate |
|---|---|---|---|---|---|---|---|---|
| 1 | 12-02 22:48 | `wf_ea2d2c0a`, research (script not kept) | 11 briefs ‖ → a verifier per brief → critic → 5 gap briefs → verifiers | 33 | 2.1 | 8.2 | 16 research briefs, CONFLICTS.md | Survived. The decoded Spire fight table answered the owner's "are we way off" on day 3 |
| 2 | 12-03 00:59 | `wf_baa6504d`, drafts (not kept) | mechanics a ‖ b ‖ story a ‖ b (two more drafts by Codex outside the run) | 4 | 0.5 | 1.6 | Six drafts | Survived as inputs |
| 3 | 01:00 | `wf_3c7c2c40`, `yard-style-sheets` | probe the image route → style A ‖ B ‖ C ‖ D | 5 | 0.8 | 2.1 | `codex_image.py`, four style sheets | Wrapper survived. No style was used as painted: C picked then dropped, B recoloured twice |
| 4 | 01:32 | `wf_2bf83098`, `yard-bible-judges` | 3 mechanics judges ‖ 3 story judges | 6 | 0.2 | 0.6 | Unanimous picks | Survived |
| 5 | 01:42 | `wf_41445758`, `yard-bible-synthesis` | synth mechanics → synth story → referee | 3 | 1.2 | 1.2 | Bible parts 1 to 3 (150 rules) | Story survived. The encounter model (Heat, Stalling, Survive), drinking and capped growth were all replaced |
| 6 | 03:02 | `wf_82ef9a67`, `yard-core-build` | architect → 7 units ‖ → integrate → verify → fix | 11 | 1.9 | 3.4 | The `yard/` workspace, 778 tests, a text game | Survived |
| 7 | 05:00 | `wf_1b367f62`, `yard-content-and-tools` | rules patch ‖ set design → 3 critics → revise → vocabulary → (8 authors ‖ sim ‖ wiki) → integrate → verify → fix | 20 | 4.2 | 6.4 | 100 cards, 56 relics, all of Act 1, bots, wiki generator | Cards and relics stand, rework still owed. All 27 cases restaged by hand (runs 21, 23). Bots refit six times. Wiki overhauled (run 33) |

Stop 1 was shown at 02:58 (a page: bible summary, four style sheets, five
questions). Runs 6 and 7 did not wait for the answer.

### Day 2: four runs on one tree, the art reversals, the first diagnosis (hours 10 to 35)

| # | Start | Run, script | Stages | Agents | Wall h | Agent-h | Produced | Fate |
|---|---|---|---|---|---|---|---|---|
| 8 | 12-03 09:23 | `wf_134cb614`, `yard-4b-review` | 5 area reviewers ‖ 1 root-cause probe → one refuter per finding | 50 | 0.5 | 3.5 | 44 findings, 44 confirmed, 0 refuted | Survived. Fixed by 3 direct agents and run 18 |
| 9 | 09:23 | `wf_d8c3ac93`, `yard-4b-balance` | rulings → bots → forks → diagnosis (stopped at start) | 4 | 7.7 | 7.7 | Stalling ruling, calibrated bots, the fork matrix | Mostly lost. Stalling deleted on day 3. Fork 3 superseded mid-run. Calibration stale after run 18. Forks measured on a sim with known measurement bugs |
| 10 | 09:23 | `wf_f3c83bdb`, `yard-4b-players` | driver ‖ wiki-2 → freeze → 15 model plays ‖ → triage → fix | 20 | 2.1 | 5.5 | Text session tool, manual, pilot 1 (13 of 15 won Act 1) | Tools survived. The game the pilot played was replaced. No second pilot ran |
| 11 | 09:23 | `wf_c5fe42c5`, `yard-4b-client` | 2 UI specs ‖ → synth → scaffold → 5 builders ‖ → integrate → verify → fix | 12 | 7.1 | 10.7 | Browser client, 57 e2e tests | Scaffold, audio and art catalog survived. Encounter screen, run screens and skin were all redrawn |
| 12 | 12:50 | `wf_2b614fe7`, `yard-5-drunk` | design → 3 critics → revise → build → verify → fix | 8 | 4.1 | 4.6 | Drinking's second design (the bill: Blurred, Reeling) | Replaced 24 hours later by the owner's third design |
| 13 | 12:52 | `wf_5864e5c4`, `yard-5-art` (style C) | subjects ‖ sheets → pilot → generate (stopped) | 4 | 0.8 | 1.1 | Picture briefs, 36 images | Stopped 58 minutes after the owner took C back. Briefs kept, images unused |
| 14 | 14:21 | `wf_71553f99`, `yard-5-art-b` (B, cleared) | subjects ‖ sheets → pilot → generate (stopped) | 4 | 1.4 | 1.6 | 126 images | Stopped at "a bit less orange". All 126 unused |
| 15 | 16:29 | `wf_7cf6ef42`, `yard-6-stage` | finals → stage → skin → verify → fix | 5 | 6.5 | 6.5 | Whole-picture stage, skin B, rain | Stage and skin survived. Chips and hand were redrawn |
| 16 | 16:56 | `wf_c5eab68a`, `yard-6-art-pulp` | subjects ‖ sheets → pilot → generate → 8 lookers ‖ → redo → finish | 14 | 3.4 | 4.8 | 268 finals, 35 of them redone | Survived. Six top-ups followed |
| 17 | 18:33 | `wf_bf3124ab`, `yard-6-diagnosis` | diagnose by sim ‖ by content → refute | 3 | 5.1 | 5.8 | `act1-diagnosis.md`, then the maintainer's rulings | Content findings survived. The targets (newcomer wins 80%, a fixed HP cost per case) were overruled by the owner within hours |
| 18 | 18:36 | `wf_562c9898`, `yard-6-fixes` | triage → measurement → bots → rule 129 → check | 5 | 4.0 | 4.0 | Review findings fixed with tests | Survived |
| 19 | 22:40 | `wf_973ef769`, `yard-7-bots` | tools → leaf → scorer → calibrate → check | 5 | 11.5 | 11.5 | `sim:fights`, skill presets, `sim:fit` | Tools survived. Teaching the bots Stalling was moot. The newcomer calibration became a side check |
| – | 12-04 01:40 | `yard-8-tune` | written, rewritten twice by `retarget.py` and `retarget2.py` | 0 | – | – | Nothing | Never launched. The owner's notes outran it three times in four hours |

### Day 3: the encounter model rebuilt, the screen redrawn (hours 28 to 54)

| # | Start | Run, script | Stages | Agents | Wall h | Agent-h | Produced | Fate |
|---|---|---|---|---|---|---|---|---|
| 20 | 12-04 03:22 | `wf_99822eae`, `yard-8-design` | 3 model designs ‖ 3 screen designs → model synth → screen synth → audit | 9 | 2.1 | 5.0 | `encounter-v2.md`, `ui-v2.md`, mocks, the audit with the owner table | Survived whole |
| 21 | 05:34 | `wf_a80fcb21`, `yard-9-core` | subtract → waves → beats → staging → 5 proof cases → text → check | 7 | 6.4 | 6.4 | Rules 175 to 184, Heat and Stalling deleted | Survived |
| 22 | 10:13 | `wf_6e5eb4c8`, `yard-9-screen1` | foundation → plates → band → stage → look | 5 | 5.8 | 5.8 | The redrawn encounter screen, 13 defects listed | Survived |
| 23 | 12:04 | `wf_15e5889e`, `yard-10-game` | rules → drink → 10 cases → 12 cases → players → check | 6 | 14.4 | 14.4 | Drinking's third design, 27 staged cases, refit players | Survived. Result: easier than ever (expert 500 of 500, 15 HP lost in the act) |
| 24 | 16:15 | `wf_446478aa`, `yard-10-screen2` | truth → table → stage → e2e → look → fix | 6 | 11.8 | 11.8 | One engine call feeds every forecast; 30 words at rest | Survived. The e2e stage alone took 164 minutes under load |

### Day 4: retune, run screens, the two loops (hours 52 to 74)

| # | Start | Run, script | Stages | Agents | Wall h | Agent-h | Produced | Fate |
|---|---|---|---|---|---|---|---|---|
| 25 | 12-05 02:33 | `wf_993e0948`, `yard-11-tune` | rules (602 min) → attrition (stopped at 319 min) | 2 | 15.3 | 15.3 | Rulings 16 to 27 built, ordinary cases sized by day | Partly survived. The refit in flight was lost. Six stages never ran |
| 26 | 04:06 | `wf_eb8234b9`, `yard-12-screen3` | merge → look → fix | 3 | 5.6 | 5.6 | All 27 cases on the new screen | Survived |
| 27 | 09:46 | `wf_300b3d7d`, `yard-13-screen4` | art → art in → run screens → look (stopped) | 4 | 8.1 | 8.1 | Board of leads cut from 253–376 words to 49–89 | Board, Study and Fence screens replaced by the hub a day later. The look was lost |
| 28 | 17:59 | `wf_b7611ae1`, `yard-14-loops` | trunk → gameplay loop ‖ graphics loop → verify | 4 | 6.4 | 7.8 | `pnpm game` 18 s, `pnpm gfx` 101 s, idle page 8.4 → 0.06 cores | Survived. Merged to main |

### Day 5: five lines of work on five heads (hours 74 to 94)

| # | Start | Run, script | Stages | Agents | Wall h | Agent-h | Produced | Fate |
|---|---|---|---|---|---|---|---|---|
| 29 | 12-06 00:26 | `wf_e22c8f64`, `yard-15-act1-loops` | GAME: fit → fights → midcheck → economy → 3 card designs (stopped at start) ‖ GFX: look → fix | 9 | 19.4 | 20.5 | Trusted refit labels, elites and boss resized, healing and Study cut | Economy cuts withdrawn by the owner (5.11). Card stages never ran. Unmerged |
| 30 | 00:42 | `wf_0423ef23`, `yard-16-acts23` | design act 2 ‖ act 3 → whole run → build ‖ art → screen → check | 7 | 7.0 | 8.7 | Acts 2 and 3, 103 pictures | Survived, untuned (expert wins 6 to 11%) |
| 31 | 03:27 | `wf_e7194ba0`, `yard-17-front` | build → look → fix | 3 | 2.6 | 2.6 | Site front door and the roguelike shelf | Survived, merged, deployed |
| 32 | 08:33 | `wf_bfa3d955`, `yard-18-wiki` (first) | build (stopped at 6 min) | 1 | 0.1 | 0.1 | Nothing | Relaunched to add two owner asks |
| 33 | 08:39 | `wf_61dc4163`, `yard-18-wiki` | build → look → fix | 3 | 3.4 | 3.4 | Result-only rules text, glossary, galleries, 17 defects fixed | Survived, unmerged, not yet generic for a second game |
| 34 | 08:47 | `wf_c6d6a060`, `yard-19-hub` | design → art ‖ screens ‖ story → join → look → fix | 7 | 4.1 | 5.6 | Office, city map, shops, prologue, story between cases | Survived, unmerged. This is the build the owner played |
| 35 | 17:44 | `wf_8367e949`, `yard-21-peek` | build → look → fix | 3 | 2.0 | 2.0 | Upgrade preview, look before spending a day | Survived, on yard-hub |
| 36 | 19:50 | `wf_b2cdd27b`, `yard-20-damage` | arrivals → damage census (stopped at start) | 2 | 0.5 | 0.5 | The "just in" arrivals rule | The rest was superseded by BRIEF 5.10 after 31 minutes |
| 37 | 20:21 | `wf_0312db9f`, `yard-22` (build bold) | summons → … | 1+ | – | – | – | Running |
| 38 | 20:34 | `wf_fc90580f`, scry | scry rule → … | 1+ | – | – | – | Running |
| 39 | 20:37 | `wf_1b302091`, harness design | 4 readers ‖ → … | 4+ | – | – | This file | Running |

### Direct agents (outside any workflow)

| Start | Min | Task | Why it was not a workflow stage |
|---|---|---|---|
| 12-02 23:11 | 17 | Research on executable rules and a wiki | The owner added the ask while research ran |
| 12-03 09:57 | 60 | Fix screen-truth review findings | Review run had no fix stage |
| 09:58 | 49 | Fix content and run-layer findings | Same |
| 10:59 | 27 | Close three shown-against-happened gaps | Same |
| 12:53 | 23 | Fix three wiki findings | Same |
| 13:42 | 37 | Probe a calmer style B (2 rounds) | The owner's reversal; needed back-and-forth |
| 15:44 | 70 | Pulp palette probe (2 rounds) | Same |
| 17:08 | 84 | Merge main into yard-drunk | No merge tool |
| 20:26 | 19 | Art touch-ups | The maintainer's own look at the finals |
| 22:37 | 59 | Rule 129 leaks F1, F2 | Found by run 18's check after its fix stages |
| 23:08 | 86 | Client: 3/3, big enemies, the bill | Left over from run 15's verify. The bill display was drawn for a rule replaced that night |
| 12-04 05:35 | 54 | Art top-up 1: bystanders, 8 missing backgrounds | No lint tied content keys to pictures |
| 12-05 04:06 | 76 | Art top-up 2: left-facing poses, occluders, ways | Staging came after the art |
| 12-06 08:39 | 39 | Scry tray hid the hand | The owner's first bug report |
| 12:56 | 12 | END TURN at lethal would not end the turn | Found by the hub look |

### What failed, and what was revived

Nothing failed for an outage in these five days. The standard prefix
(`prefix.js`: `step()`, the probe gate, `finish()`) was in every script and was
never exercised. Keep it; this record cannot say whether it works.

All 10 stopped stages were stopped on purpose:

| Stopped stage | Run | Minutes of work lost | Why |
|---|---|---|---|
| diagnosis | 9 | 0 | To diagnose the merged game instead |
| generate | 13 | 8 (the 36 sheet and pilot images became unused) | The owner took style C back |
| generate | 14 | 22 (about 67 images of the batch) | "a bit less orange" |
| attrition | 25 | 319, of which the design was committed and a 2-hour refit was lost | The owner's two loops |
| look4 | 27 | 71 | The owner's two loops |
| wiki:build | 32 | 6 | Two more owner asks |
| cards:design × 3 | 29 | 0 | BRIEF 5.8: damage and scaling first |
| damage:census | 36 | 0 | BRIEF 5.10: build bold |

A workflow agent cannot be sent a message. So each owner note that touched a
running run cost a stop, a rewritten script and a relaunch. The coordinating
session did that eight times.

## 2. The rework map

Costs are agent-hours in workflows plus direct agents. Shares marked
"estimate" are my reading of how much of a run's output was replaced.

### 2.1 Act 1 tuning: five passes, 60 agent-hours, not signed off

| Pass | Run | Agent-h | What it tuned to | Why it did not hold |
|---|---|---|---|---|
| 1 | 9 (balance, forks) | 7.7 | The bible's forks; a Stalling clock | Every default kept. The clock was deleted on day 3. Measured before the sim's measurement bugs were fixed |
| 2 | 17 (diagnosis) + rulings | 5.8 | A newcomer winning 80%; each ordinary case costing 2 to 5.6 HP | Owner, 12-04 00:11: "Ordinary cases do not need to cost health. They should always have the potential." Then: "you should always be playing as the expert" |
| 3 | 19 (bots) | 11.5 | A newcomer preset calibrated to pilot 1's logs | The expert became the baseline; the encounter model changed under the bots |
| – | `yard-8-tune` | 0 | The rulings | Rewritten twice, never run |
| 4 | 25 (retune) | 15.3 | The expert, a spread per ordinary case, Spire's fight length | Stopped for the two loops. Its first stage took 10 hours on a loaded machine |
| 5 | 29 (fit, fights, midcheck, economy) | 19.4 | The same, in the gameplay loop | Economy cut healing and Study to make Rest used "on about one free day in five". Owner: "Rest is something that you do when you have to." Cuts withdrawn |
| 6 | 36, 37 | 0.5+ | Damage that scales, bold cards, Hard as the owner played it | Running |

Earliest point each cause could have been known:

- **Expert first.** Day 1, 23:10 and 23:14. The owner wrote that a strong model
  player "should include a model with all the strategy built in" and that Hard
  is tuned for "Optimize strategy with full notes". The brief recorded "one win
  in four for a competent first-timer" and the diagnosis tuned to a newcomer.
  The sentence was on file 19 hours before pass 2 started.
- **No fixed tax, no timer.** The owner's first message says enemies "will keep
  coming until you've resolved the mystery". The bible turned that into a Heat
  clock. The owner met the clock at about hour 25 (real screens and the Act 1
  rulings) and cut it at hour 28. A playable case at stop 1 would have shown
  it at hour 6.
- **Tune on Hard.** Said 12-06 20:28, after five passes on Regular. It follows
  from the day 1 sentence above. No pass asked which difficulty was the
  primary target.
- **The Rest target.** Invented by the maintainer on day 2 ("Study is the
  act's one decision") and carried in every tuning brief. It was never put to
  the owner as a decision. A list of "targets I invented" beside each stop
  would have exposed it before 6.2 agent-hours were spent on it.
- **Cards before numbers.** The owner's day 1 complaint was that cards were
  "too samey and not game-changing enough". The card rework stage was the last
  stage of five scripts in a row (`yard-8-tune`, `yard-11`, `yard-15`,
  `yard-20`, `yard-22`), behind hours of numeric tuning, and was stopped or
  never reached each time. The owner's 5.8 and 5.10 are that missing stage.
- **Caps.** `game2-check.md` (day 3) reports with approval that "every relic
  and Habit that grows you is capped (lint 22)". The harness had turned
  caution into a lint. Owner, day 5: "Why not just let Mean Drunk scale
  indefinitely?"

### 2.2 Drinking: three designs, 9 agent-hours

| Design | Built by | Lived |
|---|---|---|
| 1. Drunk lowers the spend limit | Bible (run 5), core (run 6) | 14 hours |
| 2. The bill: Blurred cards, Reeling attacks | Run 12, a merge agent, a client display | 24 hours |
| 3. The owner's table (miss chance and dead symbols by drinks) | Run 23, drink stage (124 min) | Stands |

Design 2 was the maintainer's reading of a two-sentence answer at stop 1. The
reading was built and merged before the owner saw it. The owner's table arrived
12 hours after the answer. Earliest point: stop 1, if the stop had offered two
or three playable variants of the penalty instead of a question.

### 2.3 Art: three palettes, six top-ups, about 17 agent-hours

| Pass | Run | Images | Fate |
|---|---|---|---|
| Four style sheets | 3 | about 60 | Reference only |
| Style C batch | 13 | 36 | Unused |
| B "less busy" probe, 2 rounds | direct | 25 | Reference only |
| B cleared batch | 14 | 126 | Unused (orange) |
| Pulp palette probe, 2 rounds | direct | 43 | Reference only |
| Pulp batch | 16 | 268 kept, 35 redone | Stands |
| Touch-up, top-up 1, top-up 2, art3 | direct ×3, run 27 | 8 + 15 + 18 + about 10 | Stand |
| Acts 2 and 3; hub | 30, 34 | 103 + about 30 | Stand |

162 batch images were thrown away, on the owner's own image plan.

Earliest points:

- **"I love the vibrancy of B I just wish it weren't so busy."** The owner
  chose from style sheets, then changed the choice an hour later on seeing a
  composed screen. Busyness is a property of a screen, not a sheet. Show each
  candidate style as composed game screens at stop 1.
- **"all of your designs are primarily orange/black."** Knowable before stop 1
  by measuring hue spread against real references of the named style. The
  probe that did this (40 real covers, measured) ran only after the second
  rejection.
- **Top-ups.** Eight backgrounds had no picture because nothing checked content
  keys against the art catalog. Left-facing poses, bystanders, occluders and
  doorways were needed because staging was designed a day after the batch was
  painted. Art for people and places should follow the staged content, and a
  lint should fail when a content key has no picture.

### 2.4 Client screens: about 62 agent-hours over 12 passes

| Pass | Run | Agent-h | Replaced by |
|---|---|---|---|
| Client v1 (spec by two designers, 5 builders) | 11 | 10.7 | Redraw (encounter), hub (run screens) |
| Stage and skin B | 15 | 6.5 | Kept, chips redrawn |
| Bill display, big enemies | direct | 1.4 | Bill display dead on arrival |
| Screen design v2 | 20 (half) | 2.5 | Kept |
| Screen parts 1, 2, 3 | 22, 24, 26 | 23.2 | Kept |
| Screen part 4 (run screens) | 27 | 8.1 | Board, Study, Fence replaced by the hub in 24 hours |
| Graphics loop, look 5 | 28, 29 | 2.6 | Kept; fix 5 is still unmerged |
| Acts screens, choice trays, hub, peek, scry | 30, direct, 34, 35, 38 | about 7.5 | Kept |

Earliest points:

- **"way too many words … I want the combat to be visual."** Client v1 was
  built from a written spec nobody had looked at as a picture. Its settled
  screens carried 87 words. The owner said this at hour 28, three hours after
  first seeing real screens. A mock screen at stop 1, with a word count, would
  have moved this to hour 4.
- **The correction was applied only where the owner pointed.** After 5.4 the
  encounter screen got a 30-word limit and an e2e word counter. The board of
  leads kept 253 to 376 words for another 30 hours, until the coordinating
  session looked at it. An owner correction about one screen is a rule for
  every screen.
- **The office and the city map.** Not knowable before the owner played. But
  the owner asked for it within an hour of first playing a whole build. The
  run screens were built twice before that build existed.
- **Scry that stacks.** In the owner's first message ("promoting stacking of
  deck manipulation"). Built as plain reordering. Said again on day 5.
- **The scry tray that looked like the turn ending.** No independent look
  caught it. Every look played as an expert who knew the rules. No look
  played as someone seeing the game for the first time.

### 2.5 Simulated players: about 27 agent-hours, refit six times

| Pass | Run | Agent-h | Outcome |
|---|---|---|---|
| T2 and C3 bots | 7 | 0.5 | T2 wins Act 1 86%, untuned |
| Calibration, skill dial | 9 | 2.9 | Showed Act 1 at 96%. Stale after run 18 |
| Plan cache fix | 18 | 0.8 | Kept |
| Leaf, scorer, newcomer calibration | 19 | 11.5 | Tools kept; calibration demoted |
| Learn waves and beats, refit | 23 | 5.3 | Expert wins 500 of 500 |
| Refit inside the retune | 25 | (in 15.3) | One refit took 2.5 hours and another was killed |
| Label noise, refit | 29 | 5.8 | Split-half agreement 27% → 73% |

The standing gap after all of it, in the owner's words: "The deck that I did
well with was draw-heavy, plus strength gain, plus multi-hit, and then plus big
blocks." No bot built it. The diagnosis on day 2 had measured the key card as
"rarely taken but good" and went no further. On the three-act first pass the
expert bot won 6 to 11% of runs. The owner, on Hard, lost close at the final
boss on a second run. The owner predicted the gap on day 1 ("my expert beats
the model's expert significantly").

Earliest point: day 1. The fix is not another refit. It is model players that
play whole runs as experts on every tuned build, whose best lines the bots
must then reproduce.

### 2.6 Smaller redos

| What | Times | Cause | Earliest point |
|---|---|---|---|
| Act 1 cases authored | 2 (run 7; then 27 by hand in runs 21 and 23) | Waves, beats and staging replaced the first model | Stop 1, with a playable case |
| Wiki | 4 (generator, wiki-2, fixes, overhaul) | "state only the end result"; visual; glossary | The day 1 ask already said "precise in the cases where precision matters". The rest came on seeing it |
| Newcomer-facing pilot | 1, on rules since replaced | No pilot stage in any later script | – |
| Review fixes | 5 separate agents and runs | The review run had no fix stage | Design of run 8 |
| Board of leads | 3 (v1, word cut, hub) | See 2.4 | – |

### 2.7 Load: the hidden multiplier

From hour 18 the machine ran at a load average of 67 to 107 on 16 cores. The
cause, found at hour 67: an idle headless game page redrew at 60 frames a
second in software and used 6 to 10 cores. Each test browser left open added
one more.

| Symptom | Normal | Under load |
|---|---|---|
| Full e2e | 24 min | 164 min |
| First e2e test | seconds | 10.1 min |
| One refit round | 39 min (after the loops work, which also made it cheaper) | about 2 h |

The first sign was at hour 18: two test failures "at load average 67-86",
read as flakes. Estimate: load added 10 to 25 wall-clock hours across days 3
and 4. A harness should record machine load with every stage and treat a
sustained load above the core count as a defect to find, not weather.

### 2.8 The total

| Kind | Agent-h (estimate) |
|---|---|
| Built on a reading the owner then replaced (drinking 2, Stalling, newcomer targets, economy cuts, client v1 screens, run screens) | 30 to 33 |
| Art stopped or repainted | 4 to 5 |
| Work lost when a run was stopped mid-stage | 4 |
| Bot work made moot by a rule change | 6 to 8 |
| Stages that reran because a neighbour changed underneath (forks, calibration, bill display) | 6 |
| **Redone or withdrawn** | **50 to 55 of 215** |

## 3. Stage templates

### 3.1 Worth keeping

**Independent look, then fix.** Used in 13 runs (verify → fix in runs 6, 7,
11, 12, 15; look → fix in 22, 24, 26, 29, 31, 33, 34, 35). Every look found real
defects: 14, 14, 13, 11, 10, 17. Wording that mattered:

> Your job is to find where it does not do what the rules say. You did not
> write it. Do not trust its tests: a test can be wrong or can pass without
> exercising the behaviour.

> an independent look at the screen so far, without trusting its builders. You
> fix nothing.

- The looker fixes nothing. A separate fix stage gets the findings.
- The looker works from the rule text or the owner's words, not from the
  builder's summary. The builder's summary is passed only as "what they say
  they built".
- A screen look drives a real browser and compares every settled screen with
  the engine's own observation at the same point.
- Missing from every look: a first-time player. Add one who has read nothing.

**The owner table.** First used in run 20's audit, then in every look.

> Every sentence of the owner's … in a table: answered (where), partly (what
> is missing), contradicted (how), or deliberately read another way (which
> way, and is that reading defensible).

> The owner's sentences in BRIEF 5.4 about the screen, one by one, each
> answered with a screenshot: yes, partly (what is missing), or no.

Run 20 was the one design run whose output survived whole. The fourth verdict,
"deliberately read another way", is the valuable one: it lists the
maintainer's own readings where the owner can overrule them before they are
built. It should be at every stop.

**Design by several, build by one.** Runs 2 to 5 (drafts → judges → synthesis
→ referee), 11 (two UI specs → synthesis), 12 (design → 3 critics → revise →
build), 20 (3 + 3 designs → 2 syntheses → audit), and the card stages (3 to 5
designs → one builder).

- Designers do not see each other's work. One designer can be another model.
- Critics get one lens each (sameness, balance, buildable; balance, clarity,
  intent).
- One agent builds, so one agent holds the whole change.
- The synthesis says what it took from each draft and what it dropped.

**Architect, then parallel units, then one integrator.** Run 6. Seven units
in parallel integrated in 21 minutes.

> Your job is the shape, not the logic. … the types and function signatures
> you write are the contract between them. Get the data shapes right first.

Run 7 fanned out eight content authors after a vocabulary stage instead of a
typed contract. Its integration took 61 minutes, the longest stage of the run.
The architect step is what makes fan-out cheap.

**Measure before and after on paired seeds.** The tuning head, from run 25 on:

> Try a change as an override first … on paired dev seeds, and write it into
> the content only when the probe supports it. A cheap probe that disproves an
> idea is a result: record it.

> Every comparison pairs runs by seed, gives a 95% interval, names the preset
> (the expert first, always), and is labelled measured, inferred or guess.

> If a simulated player does something no competent player would … that is a
> bot defect: fix it in the sim with a behaviour test, do not tune the game
> around it.

> A new or changed card is done only when the simulated players take it and
> play it in whole runs, not when its effect is correct.

Three seed pools (dev, confirm, frozen) and "labelled measured, inferred or
guess" both held up. The result schema's `probes_that_failed` field made
agents report dead ends.

**The mid-run check.** Run 29's `midcheck`:

> Re-measure the headline claims yourself on confirm seeds they did not use …
> Report every claim that does not reproduce.

> An earlier diagnosis's worst error was a bot's stall read as an enemy's
> damage.

**Two diagnoses and a refuter.** Run 17. The refuter caught the worst error
(on-fill waves looked deadly because a bot stalled). Both halves and the
refuter agreed on "fix the bot blind spots before tuning", which was right.

**Deliberate breaks.** Checks in runs 18, 21, 28:

> a deliberate break of the code that the rule's test must catch. Report any
> test that still passes.

Run 21's check made 40 breaks; 3 passed every test and got tests.

**Notes files.**

> Keep progress in the notes file your task names (append as you go; if it
> exists, continue from it).

Every stage has one in `yard/notes/`. They made stopped runs cheap to resume
(the attrition design survived its stop) and are the only durable record of
why a number is what it is.

**Asks files across the loop boundary.** `core2-client-asks.md`,
`screen-core-asks.md`, `screen-art-asks.md`, `gameplay-client-asks.md`.

> write the client's ask into … (the field, what it means, which screen needs
> it) and leave the client alone.

This let the gameplay and graphics lanes run without editing each other's
code. The asks were then carried by hand into the next script. A harness
should carry them.

**The art gate and the lookers.** Run 16: a pilot of about 30 images "of every
kind before the whole catalog is generated", which stops the run if not ready;
then eight lookers, each returning for a rejected image "the sentence to add
to or change in that image's prompt or brief so the next attempt comes out
right", so that "the prompt of record is the one that worked". 35 of 268 were
redone and all passed.

**The breaker.** Run 37 (written, not yet returned): three players each chase
the most broken run and report "whether it felt like breaking the game a
little (the owner's aim) or like solving it (nothing left to decide)". It is
the first stage that asks how the game feels. It should have existed on day 2.

**The check merges main into the branch.** Runs 18, 19, 25. It kept each
branch mergeable. It is half of a trunk policy; see 3.2.

**A design-only run before a rebuild.** Run 20 changed no code, ended in an
audit and a build plan, and took 2.1 hours. The three runs built from it (21,
22, 23) were not redone.

### 3.2 Did not work

| Shape | Where | What went wrong | Instead |
|---|---|---|---|
| A stop that is a page of questions | Stop 1 | 2 of 5 answered after 10 hours; the art answer reversed twice | A stop hands over something to play and screens to look at, with the maintainer's readings listed beside the alternative |
| Building a reading of the owner before showing it | Runs 12, 17, 29 (economy) | 16 agent-hours replaced | The reading goes in the owner table. In autonomous mode, build the reading and one alternative as overrides and let players choose |
| Targets written into the brief text | Every tuning script | `yard-8-tune` was rewritten twice before launch; the 1,500-word head of `yard-15` restates five BRIEF sections | Targets live in one data file with the owner sentence each comes from. Briefs point to it |
| The owner's corrections restated by hand in each head | All scripts from run 20 on | Each new script re-derived which sentences applied. Some were missed (words on run screens, scry stacking, Hard) | A ledger of owner sentences, each bound to a check or a default, read by every stage |
| Four runs on one tree, "edit only your paths" | Runs 8 to 11 | Tests failed from neighbours' half-done changes; forks were measured while the rule under them was being replaced | One lane per package group, each in its own worktree, joined at a gate |
| A branch per run with no merge-back stage | Runs 18 onward | Five heads with unmerged work; the owner played one build while another was tuned | The last stage of every run merges to trunk, by a tool |
| An agent that works in the main checkout while others branch | Art stages of runs 27, 30, 34 | "Do not merge into main while the art stage runs" | Art has its own worktree; finals are published by version |
| One stage holding many rulings and a refit | Run 25 `rules` (602 min), run 29 `fights` (401), `economy` (369) | Thirteen stages ran over 3 hours. An owner note waited up to 2.2 hours for a stage to return | A stage is one change and its measurement. A refit is its own stage |
| Passing results inline, cut to length | `cut(x, 1800)`, `.slice(0, 16000)` in every script | Later stages got truncated lists with no sign of the cut | Pass the path of the notes or report file |
| A refuter for every review finding | Run 8 | 44 agents, 0 refuted | The reviewer hands in a failing test. Run 18's triage wrote those tests anyway |
| A full browser e2e as a mid-run stage | Runs 11, 24 | 24 to 164 minutes each time | Frames and the two loops; the whole-game browser test once |
| Calibrating a bot to weak players | Runs 9, 19 | Stale three times, then demoted | The expert is the dial. Weaker presets only check that skill pays |
| Tuning numbers before cards | Runs 25, 29 | Numeric work on a card set the owner then found too tame | Cards, statuses and scaling first, then fights, then economy |
| Tuning one act with a stand-in for the rest | Runs 23 to 29 ("the bench") | Final sizes "wait for Acts 2 and 3"; Act 1 was never signed off | Rough all three acts early, tune the whole run |
| Scripts that take the past by hand | `yard-20-run`, `yard-22-run` | Finished stages' results copied from one journal into the next script's `DONE` line | A stage graph that can be edited while it runs |

### 3.3 What every brief had to say, and a default should say for it

Each line below was typed into at least five heads.

- Where the worktree is, which paths are yours, never stash, reset, clean,
  rebase or push.
- Simulations take at most N workers; a timeout under load is rerun alone.
- Every real bug gets a regression test; an owner detail keeps its dated
  comment.
- The text is the mechanic: regenerate the wiki rules and examples, keep the
  lints green and the manual under 12,000 words.
- Dev seeds for work, confirm seeds to confirm, never the frozen pool.
- Anything that needs a picture gets a line in the art asks file. Do not
  generate images.
- Which loop you are in, and that you do not start a browser (or do not run a
  simulation).
- Close every browser you open.
- Keep a notes file; do not write `claudepad.md`.

## 4. The pipeline that should have been

### 4.1 Principles, each from a finding above

1. **A stop is a build to play.** A playable build exists from the first
   stage that can make one and is rebuilt on every merge to trunk.
2. **One trunk, two lanes.** Gameplay (core, mechanics, content, sim) and
   graphics (client, art, wiki) have disjoint paths and meet through contract
   files: observation types, recorded frames, the art manifest, asks files.
   Each stage works in a short-lived worktree and ends by merging to trunk
   through a gate (`pnpm game`, `pnpm gfx`). A tool merges; no agent and no
   coordinator does it by hand.
3. **The ledger drives the briefs.** Every owner sentence is a row with the
   check, default or gate that holds it. Stage heads are generated from it.
4. **Play like the owner before the owner plays.** Model players play whole
   runs on Hard on the current build at every stop: experts, a first-timer, and
   breakers. Bots must reproduce the best lines they find.
5. **Cards and the screen grammar first, numbers second, sizes last.**
6. **All three acts rough before any act is fine.**
7. **Paint what is settled.** Style and the cast early; places and people
   after their cases are staged; one top-up per stop.
8. **One heavy job per lane.** Load is recorded per stage.

### 4.2 The stage graph

`→` needs the stage before it. Lanes in one block run in parallel.

```
THEME
  T0  intake: the theme sentence -> ledger with game 1's defaults
  T1  theme research ‖ T2 mechanic drafts x3 ‖ T3 story drafts x2 ‖ T4 real style references, measured
  T5  judges -> synthesis (rules, story, budget for three acts, hub, screen list) -> referee     needs T1-T3
  T6  mechanic probes: each contested rule as an override, played by bots and 4 expert model players in text    needs T5
  T7  style: 3-4 treatments as composed screens (fight, hub, card), measured against T4 -> lookers   needs T4, T5
  T8  the slice: one case, playable in the browser, in the chosen style, on the screen grammar      needs T6, T7
  T9  the stop page: the slice, the owner table, the maintainer's readings and invented targets
  == STOP 1: the theme ==

ACT 1
  gameplay lane                                   graphics lane                      words lane
  A1  rules delta: architect -> units ->          G1  cast sheets -> pilot           W1  wiki and manual
      integrate -> verify -> fix                      (needs T7)                         generated from content
  A2  whole card and relic set + Act 1 content:   G2  encounter, hub, shop and           (needs A2)
      design -> critics (sameness, bold,              reward screens on fixtures
      buildable) -> authors -> integrate ->           -> look -> fix   (needs A1 types)
      verify -> fix           (needs A1)          G3  art manifest from content
  A2b Acts 2 and 3 roughed in: enemies and            (lint: every key has a picture)
      cases at draft numbers   (needs A2)             -> batch -> lookers -> redo
  A3  review with failing tests -> fix                (needs A2 staged cases)
  A4  players: bots learn the rules; model        G4  screens on real content
      experts, a first-timer and breakers play        -> look (expert and first-timer)
      whole runs on Hard; bots reproduce              -> fix
      their lines              (needs A3)
  A5  tune on Hard, expert first:
      cards and scaling -> fights -> midcheck
      -> economy -> breakers -> check  (needs A4)
  A6  join: trunk gate, one art top-up, the whole-game browser test, a model pilot on the real client
  == STOP 2: Act 1 == (the direction asked for, and one step beyond it, both playable)

FINISH
  F1  Acts 2 and 3 to full: design ‖ -> build ‖ art ‖ story between cases ‖ screens for new people
  F2  whole-run tuning on Hard: enemy growth by act, Regular derived, discovery players again     needs F1
  F3  audio ‖ F4 wiki complete, with the "how this differs" page
  F5  final integration, once: full e2e, browser looks, model pilots that have read only the wiki
  F6  register on the shelf, deploy
  == STOP 3: the finished game ==
```

With stops off, T9, A6's page and F6's page are still written, and the run
goes on. The model players' verdicts stand in for the owner's.

### 4.3 What each stage needs from earlier ones

| Stage | Needs | Does not need |
|---|---|---|
| T6 probes | The synthesis; the shared core | Art, client |
| T7 style | References, the cast list, one staged case | Final content |
| T8 slice | One staged case, the style, the client shell | The card set |
| A1 rules | The synthesis; T6's verdicts | Art |
| A2 content | A1's vocabulary and types | Final numbers |
| G2 screens | A1's observation types, fixtures | Real content, real art (stand-ins) |
| G3 art | A2's staged cases (who stands where, who faces which way) | Tuned numbers |
| A4 players | A3's fixed measurement | The client |
| A5 tuning | A4; A2b's rough later acts as the real bench | The client, art |
| A6 join | Both lanes green at one trunk head | – |
| F2 tuning | F1 built and checked | Final art |

### 4.4 Where branches should have been one trunk

| When | What happened | With a trunk |
|---|---|---|
| Hour 10 | Four runs edited one checkout | Two lanes from the start; the review reads a frozen commit |
| Hour 14 | yard-drunk branched; merged by a direct agent and by hand 5 hours later | A rule change is a gameplay-lane stage that ends in a gate merge |
| Hours 20 to 31 | yard-fixes → yard-bots → yard-core2, each started from the one before; main was not the game for 43 hours | Each is a short stage on trunk |
| Hours 35 to 68 | yard-screen merged yard-core2 four times and main four times | The client compiles against trunk's contract on every gameplay merge (`pnpm game` already does this) |
| Hour 74 | yard-acts branched from main while the retune went on in yard-core2 | Acts 2 and 3 are content files the retune does not touch; both merge to trunk daily |
| Hour 82 | yard-wiki and yard-hub branched from yard-acts | Same lane, same trunk |
| Hour 81 on | The owner played yard-hub; yard-core2 kept the tuning | The play copy is trunk. What is tuned is what is played |

The two loops made this possible from hour 74: the lanes' paths no longer
overlapped. The branch habit stayed anyway. Merging what exists now is its
own job: yard-hub lacks 23 commits of yard-core2 and 9 each of yard-wiki and
yard-screen, and the tuning in yard-core2 has never been played by anyone.

### 4.5 Estimate for a second game, nothing redone

Assumptions: the core, sim tools, client shell, wiki generator, art tools and
the two loops carry over. The machine is quiet (one heavy job per lane).
Images generate three at a time (measured: about 3.6 a minute). Durations are
game 1's surviving pass of each stage. F2 has not been done for game 1, so its
line is a guess.

| Stage | Wall h | Agents | Basis |
|---|---|---|---|
| T1–T5 research, drafts, judges, synthesis | 2.5 | 20 | Runs 1 (theme part), 2, 4, 5 |
| T6 mechanic probes | 1.5 | 6 | Run 12's design half; pilot 1 |
| T7 style as screens (parallel with T5–T6) | 1.5 | 8 | Run 3 and the two probes; about 80 images |
| T8 slice | 2.0 | 5 | Run 22's first stages |
| **Stop 1** | **at 6** | **39** | |
| A1 rules delta | 3 | 9 | Runs 6, 12 |
| A2, A2b content | 5 | 22 | Run 7; run 30's design |
| A3 review and fix | 2 | 12 | Runs 8, 18, without the refuters |
| A4 players and discovery | 5 | 20 | Runs 10, 19 on a quiet machine |
| A5 tuning on Hard | 15 | 15 | Run 29, plus the card stage (estimate) |
| G lane (parallel): sheets, screens, art, top-up | (12) | 26 | Runs 15, 16, 22–26 once |
| W lane (parallel) | (2) | 3 | Run 33 |
| A6 join and integration | 3 | 8 | Run 28's verify; pilot 1 |
| **Stop 2** | **at 39** | **154** | |
| F1 Acts 2 and 3 to full | 4 | 14 | Runs 30, 34 |
| F2 whole-run tuning | 14 | 16 | Guess |
| F3 audio, F4 wiki (parallel) | (2) | 4 | Run 11's audio stage; run 33 |
| F5 final integration | 3 | 8 | – |
| F6 shelf and deploy | 1.5 | 3 | Run 31 |
| **Stop 3** | **at 62** | **about 200** | |

About 62 wall-clock hours (2.6 days) and 200 agents, at 115 to 135
agent-hours. Game 1 took 94 hours, 318 agents and about 227 agent-hours, and
still owes A5's card stage, F2 and F5.

What moves the estimate:

- Tuning (A5 and F2) is 29 of the 62 hours and is all on the critical path.
  One refit round is about 40 minutes. Each extra tuning pass costs 6 to 15
  hours.
- On a machine loaded as game 1's was, tuning stages ran 2 to 3 times slower.
- Art is not on the critical path: about 460 images is about 2.1 hours of
  generating.
- Owner response time at a stop is outside the estimate. At stop 1 it was 10
  hours.

## 5. What the coordinating session did by hand

| By hand | How often | What the harness should do |
|---|---|---|
| Created and removed worktrees (sparse checkout, install, a `reapply` fix, an exclude-file fix) | 11 worktrees | A `stage start` tool makes the worktree from trunk; `stage end` merges and removes it |
| Merged branches, resolved conflicts, launched merge agents | 19 merge commits on record; the session made the joins into main and yard-core2 itself and sent one to a direct agent | The gate merge, under a lock. A conflict becomes a stage for an agent |
| Reran typecheck, tests and build after each run to believe its report | About 8 times | The gate reruns them at the merged head and records the result |
| Told a load flake from a real failure | 3 times | Rerun alone on failure; record load with the result |
| Stopped a run to add an owner note, rewrote the script, copied finished results into `DONE`, relaunched | 8 runs | An owner note is added to the ledger; the scheduler marks which pending stages it touches and regenerates their heads. Finished stages stay finished |
| Set a watcher to stop a run when a long stage returned | 3 times | Stages short enough that the next boundary is near; stop-at-next-boundary as a command |
| Wrote rulings between runs (29 design rulings, the Act 1 rulings, twice revised) | After nearly every report | A `rule` stage: reads the report and the ledger, writes rulings with the owner sentence each rests on, flags invented targets |
| Carried asks files from one lane's notes into the next script | Every screen and art run | Asks are queue items the other lane's next stage must close or decline |
| Looked at contact sheets and screens and judged them | Every art and screen run | Kept, as a looker stage with the hue, busyness and word-count measures the session built along the way |
| Ran four rounds of style probing with one agent by message | 4 rounds, 68 images | The style stage, with measured references, before the first batch |
| Built, copied and served the play copy; rebuilt it after each fix | At least 8 times | The play copy is built from trunk on every gate merge, at a fixed local address, with the commit shown on the title screen |
| Published and republished owner pages | About 15 versions of 5 pages | The stop page is generated: the build, the owner table, screens, open readings |
| Recorded the owner's words in BRIEF 5.1 to 5.12 and in memory files | 12 sections | `ledger add`: the quote, the reading, the check that will hold it |
| Reproduced the owner's bug report from one sentence | 1 (two repro scripts; the first attempt did not reproduce it) | The play copy records the session; a report carries its replay |
| Answered "is that agent stuck?" | 3 times | A status board: each stage, its age, its last notes line, what it is waiting on |
| Found and killed orphans (a `tail -f`, browser drivers, a 7.5-hour helper), wrote the browser guard, installed an hourly job | 3 hunts | Every stage registers what it starts; `stage end` reaps it; the guard is part of the harness |
| Cleared scratch space and build images when the disk filled | 3 times | Stage scratch has a size budget and is cleared at `stage end` |
| Froze art copies so a screen build would not shift under the painter | 4 frozen copies | Art finals are published by version; a build names the version it reads |
| Fixed small defects with direct agents because no run was shaped for them | 15 agents | A standing `fix` stage on trunk that takes a defect and returns a test and a commit |
| Pushed to the remote, moved art into LFS, deployed, checked the live site | Day 5 | A `ship` stage, with deploy as an owner-gated step |
| Kept the session log, by hand, with unreliable clock labels | Throughout | The scheduler's journal carries real timestamps, stage results and merges; the log is generated |

Two things the session did that should stay with a coordinating session, not a
tool: deciding what an owner sentence means, and judging whether a picture is
good. The harness should make both cheap to do and cheap to overrule.
