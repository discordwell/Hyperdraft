# Loops: the graphics loop (notes)

Task: `pnpm gfx` and `pnpm gfx:input` (BRIEF 5.6); the idle page's cost first; every browser spec sorted into gfx,
gfx:input or full; loops/README.md on how a builder looks at a change. Worktree yard-screen, port 4831, at most 4
browser workers (yard-core2 is profiling beside this).

## Log
- 12:40 start at 64b1f219 (load 129 then 25; other projects' work, not this one). dist/ was current (12:35 build).
- 12:42 the idle page reproduced with a new tool, packages/client/gfx/idle.ts (serves dist on 4831, opens a state by
  the hooks, waits 3 s, reads every browser process's CPU time over N s with ps, prints cores by process kind):
  v2-first-turn at 1440x900 in Playwright's default headless shell = 9.8-10.2 cores, all in the GPU process
  (SwiftShader, software Vulkan); the renderer 0.04. The stage delivered only 34 fps (SwiftShader saturated: about
  300 ms of CPU per frame). Raining plate (v2-roofs): 8.4 cores at 32 fps.
- 12:43 profile by elimination (temporary URL switches in app.ts, reverted): antialias off 10.75 (MSAA is not it);
  maxFPS 30 8.2 (it was not reaching 60 anyway); render removed from the ticker 0.02 (all the cost is the render);
  every layer hidden but still rendering at 60 fps 2.3 (the page's compositing of a transparent full-screen canvas
  over the DOM); figures hidden 7.3 at 59 fps (plate + shade + composite ~120 ms CPU a frame; figures, their masks
  and the occluder another ~180 ms). Cause: Pixi's ticker renders every animation frame whether or not anything
  changed, and the test browser renders in software.
- 12:45 the same page in Playwright's Chromium in new headless mode (channel "chromium"): the GPU is used (ANGLE
  Metal, Apple M4 Max), 0.10 cores at 60 fps; with the GPU flags forced: same. Headed Google Chrome at DPR 2 (a
  player): 0.20 cores at 119 fps (the 120 Hz screen); raining 0.36 cores (renderer 0.18: the rain's splashes and
  the layout every frame).
- 12:46 build is 2.7 s (vite 8), so gfx can build every time.
- 12:50 the fix, at the cause (stage/app.ts): no ticker (autoStart false). The client's clock runs the stage's ticks
  (clock.loop): a tick lays the frame out and renders only when something shown changed: the director moves
  something (Director.moving: any channel not still, a cut, a flash, shake, walk, exit, mark), the rain falls, or an
  idle (breath, sway, drunk sway) moved a quarter pixel since the last render (the samples, quantized); frames only
  idles or rain move come at most 60 a second (a 120 Hz screen drew 120). A scene, cue, size or image landing marks it
  dirty and renders once, by its own animation frame while the clock is held. BrowserClock asks for no animation
  frames while frozen (its loops ran only on advance anyway). A frozen page (?hooks=1&frozen=1, main.tsx): the clock
  frozen from the start, html[data-frozen] zeroes every CSS transition and animation (end state), the stage samples
  every idle at rest (rig.ts `idles: false`: breath 1, no sway) and the rain still, and every placement is snapped
  (director.snap() after place: a walk to a new spot or a figure coming in lands at once). `__yardStage.ready()`
  draws, waits for the images that frame asked for, until none; `draw()` renders one frame; the hook carries its
  session so `__yard.settled()` waits for the stage of the session just loaded (it photographed the previous
  session's canvas at the old size once: the 1024 picture drawn 0.71 too small).
- 12:56 the client's own frames (gfx/fixture-frames.ts, until game:frames lands): 17 reference states, 27 Act 1 first
  turns, 3 encounters played to their end (every state), a won and a lost run (every screen between fights and every
  turn start), recorded headless in Node with the e2e player (e2e/policy.ts): 196 frames in 1.0 s.
- 13:03 the frames pass (gfx/run.ts): one browser (Playwright's Chromium, new headless = GPU), 4 contexts, a job queue
  of (frame, size); each job: setViewport if needed, __yard.loadSave(save) (fixtures.ts saveSession: the game found by
  content hash among the page's and the reference states' staged games), __yard.settled(), __yard.check(opts)
  (src/shared/hooks/checks.ts, loaded on demand), page errors from Playwright, screenshot, __yard.contrast(png).
  Node computes per frame from the save: the heart tag's loss (an empty end of turn's hits), where the largest
  spend's symbols land; staged checks (every legal spend) run on turn-start frames.
- 13:05-13:12 triage of the first run's 77 failing pictures: check imprecision fixed (faces and Augie's reach read
  against paint: ActorView keeps a 256 px alpha mask, __yardStage.covers(points); a rat knee-high only with Augie on
  the fight line; a big enemy looms only in an unshrunk row (probe.rowK); the band's lit tiles exclude a filled step;
  a line's tail may end on the hat's crown; the heart tag held to hits, not Bleeding; a plan with unknowns skipped).
  The rest are findings on states no played spec looked at, listed in gfx/known.ts with reasons (see "What the frames
  found").
- 13:14 pnpm gfx's pass green twice: 196 frames, 298 pictures, 55-56 s (load 8-12).
- 13:16 client unit tests: 55 files, 283 tests, 21 s wall; file-seconds 38.9, controls.test 19.0 s of it.
  theme.test caught a colour literal in checks.ts (fixed).
- 13:18 controls.test, why 56 s: 41 seeded random walks, every third encounter step and every other screen (395
  states), and for every legal key a whole-screen renderToStaticMarkup: 8,221 renders of 1.6 ms = 13.2 of its 15.6 s
  alone (56 s under the full suite's 193 files sharing the cores). Fixed at the cause: each UI state rendered once (a
  card's select and aim shared by its targets, the rest state by every key it carries): 11.4 s alone, same checks.
  It is the client suite's critical path (client suite 21 s wall before, 13.6-14.6 s after).
- 13:21 loops/gfx.ts: client typecheck, unit tests (quiet unless they fail), build (2.2 s), frames pass, then the
  drawn suite. With --tag/--id: build and frames only (`pnpm gfx --tag case:wine_cellar`: 10 s).
- 13:24-13:35 every browser spec sorted (scratchpad sort.py over a bracket-matching splitter, then hand fixes); the
  table is below. gfx:input (gfx/input/, gfx/playwright.config.ts project `input`, 4 workers, port 4831, GPU
  Chromium): driveTo replaced by loading a frame (gfx/input/frames.ts: frame by tags, frameWhere by a legal action,
  frameObs by the observation); `loadSave(save, { save: true })` writes the slot and resumes, for the reload tests.
  The drawn suite (project `drawn`): faces (galleries), symbols, and a new screens.spec (title, NEW RUN, settings,
  credits, both skins, two sizes, the page's checks).
- 13:29 first gfx:input run: 60 of 68 failed on 3 404s each: Chromium's new headless mode asks /favicon.ico (the
  headless shell never did); gfx/serve.ts answers it 204. Then 8 failures, each explained:
  - stale since the retuning's merge (the browser suite was never run after it, notes/loops-trunk): Duck's key on
    v2-first-turn is now lost, not held (core endTurnPlan says so; the test reads the plan now); the look's key lists
    no longer replay (the held/lost 16 px test finds its states in the frames by the plan now).
  - the loaded frame is not the played state: the board's Rest checked day 2 (the frame's own day now); Study's stamp
    reads this visit's journal (the test presses STUDY on a board frame first); two tests read a lost run's account
    and the profile count, which only a run played to its loss writes: back to full.
  - a race the old browser won: a press not awaited then the observation read at once (now polled).
- 13:38 motion stepped, not waited: Augie's walk (start on his spot, frames between, end on the new spot in lens) on a
  held clock 16 ms a step; the rain stepped 300 ms; the cut's end by settling (a held clock never lets the store's
  300 ms press hold pass: advance first, or release for an end state). The cut test was 25 s of a 20 s idle wait.
- 13:40 frames pass: skin A and the palette on the sample (ref/, first/, ex/, the first of each screen); Playwright's
  "Failed to load resource" counted; gfx/specific.ts (the rival's meter, Pier Nine's coin and water); a card's name
  cut on its face joins the cut check (seams' Fence names); occluded text skipped by the contrast read (the hand
  under the scry tray read 1.00 to 1).

## Idle cost, before and after (gfx/idle.ts, v2-first-turn and the raining v2-roofs at 1440x900, 3 s settle, 8 s read,
three runs each, median; cores = CPU seconds of every process of that browser over wall seconds)

| Browser | State | Before (64b1f219) | After | Load (1 min) |
|---|---|---|---|---|
| Headless shell (the specs' old browser, SwiftShader) | fight, live | 5.8 (5.6-7.0; 9.8-10.2 at 12:42 with more cores free: it takes what it can get, saturated at 32-38 fps) | 6.3 (4.7-6.4: the idles render 15-20 times a second, each ~300 ms of software GL) | 13-19 |
| Headless shell | raining, live | 8.3 (7.9-9.0) | 6.5 (6.1-6.7, 23 fps) | 15-22 |
| Headless shell | fight or rain, frozen (?frozen=1) | (no frozen mode) | 0.01-0.02, 0 renders | 9-13 |
| New headless, GPU (every loop's browser now) | fight, live | 0.09 (0.09-0.10, 60 fps) | 0.05 (30 fps) | 12-20 |
| New headless, GPU | raining, live | 0.08 | 0.09 (51-60 fps) | 10-14 |
| New headless, GPU | frozen | (none) | 0.01-0.02 | 11-18 |
| Chrome, headed, DPR 2, 120 Hz screen (a player) | fight | 0.19 (0.19-0.20, 119 fps) | 0.08 (0.08-0.10, 32 fps) | 9-14 |
| Chrome, headed, DPR 2 | raining | 0.12 (0.12-0.14; 0.36 once at 12:45) | 0.09 (0.09-0.10, 55 fps) | 9-11 |

What limited it: Pixi's ticker rendered every animation frame whether or not anything changed; in software GL that
render is ~300 ms of CPU a frame (figures with their masks and the occluder ~180, plate, shade and the page's
composite ~120). What limits it now: a frozen or reduced-motion page renders nothing; a live one renders as often as
an idle moves a quarter pixel (breathing: ~20-30 a second) or the rain falls (60), each frame ~0.3 ms on the GPU.

## Timings (three runs, median, load beside)

- `pnpm gfx`: 99.7 s (99.3, 99.7, 100.8; load 9-16): typecheck 0.8, unit tests 13.8 (55 files, 283 tests), build 2.2,
  frames 77.1 (213 frames, 411 pictures: every frame at 1440x900, 66 sampled at 1280x720 and 1024x768 and in skin A),
  drawn 5.5 (12 tests). 300 frames would take about 110 s of frames pass: well under the 6 minutes. What limits the
  frames pass (worker-seconds over 411 pictures, 4 workers): the checks 33% (the staged spends on turn-start frames),
  the photographs 32% (Chromium's PNG encode of 1440x900, ~200 ms), load 8, settle 9, contrast 9, palette 8.
  `pnpm gfx --tag case:wine_cellar`: 10 s.
- `pnpm gfx:input`: 52.9 s (52.5, 52.9, 54.1; load 13-20): build 2.4, frames 1.0, 69 tests in 49 s on 4 workers.
- `pnpm full`: not timed: the machine was not quiet (load 13-20 from other projects and the gameplay builder).

## What the frames found (gfx/known.ts; findings on states no played spec looked at, reported, not failing)

- The Fence's unpayable prices in red on slate, 2.65 to 1; an unpayable card's cost disc 2.8-2.9; Study's struck old
  cost in red on slate, 1.6.
- At 1024x768: a rider's Exposed and the tell's hat 10.4 px (table.spec's floor is 12; v2-tell-after, v2-crowd5); the
  by-then mark on the five-enemy row 15.6 px (stage-v2's floor 18; the trunk never ran the suite after the merge).
- A Goon that falls before he acts draws a 0x0 hit chip (Big Sal's office, played).
- The wine cellar's drain chip stands over the rat waiting in the drain (played turns); a Goon behind five has a fifth
  of his face under a rat's plate (a lost run's wine cellar).
- Skin A: the scry tray's "2 more to reveal" in ink on ink (1.00); an arrival chip's 0 in paper on its pale chip.
- Not a drawing fault, a rules question: the heart tag counts hits (rule 154); an end of turn with Bleeding takes more
  (run frames lost 2 more than the tag). The check holds the tag to the hits.

## What the frames pass misses that the played specs caught

- States only play reaches, which the client's own frames do not hold yet (game:frames should): later turns of Ninth
  Street and Twelve Dollars with four or five in the row (Augie apart from the row); the cellars' and the Jungle's
  turns 2-6 with every spend staged (what stands off the fight line); the School after its cut back to the plain
  plate; hands of six; pending choices (topdeck, exhaust from hand); rows of 8 and 9.
- Questions about a whole run: the page's observation equal to a Node copy after every action (stage-play's and the
  played words' lockstep; act1 keeps it in full), the page's own end of turn taking the heart tag's HP (gfx holds the
  tag to the engine's step in Node), the words with every spend staged on a new player's first case (gfx stages every
  spend but counts words at rest only), the title after a finished run (the profile counted).
- Client history a save does not carry: the run's journal (Study's stamp: now pressed in gfx:input; the summary's
  account: full).

## Asks of the gameplay side (pnpm game:frames)

1. Write the frame file to `yard/loops/frames.jsonl` (gfx/frames.ts reads it there; `YARD_FRAMES` names another).
2. Record, beyond turn starts of whole runs: every state between actions of a few encounters (the first case, the wine
   cellar, Big Sal's office), the examples the specs loaded (gfx/fixture-frames.ts EXAMPLES), hands of 6, every pending
   choice kind, the elite's and the boss's relic choices, rows of 8 and 9, Drunk 3 and over, dying states, the School
   after its cut, later turns of Ninth Street and Twelve Dollars.
3. The client's reference states played on staged games (v2-crowd, v2-crowd5, v2-pick-arrival: geometry tests, not
   moments of play) are the client's own; when the real file lands, gfx should read both files (the checker after this
   step joins them).
4. Rule 154's heart tag and Bleeding (above): the owner's or the gameplay side's call.

## Left

- The headless shell still spends ~6 cores on a live page with idles (software GL renders each breath); no loop uses
  it now. A quarter-pixel step for the idles was kept (half a device pixel at DPR 2).
- `pnpm full` not run or timed; its config now uses the GPU browser too (untested there).
- gfx:input's long-press and hover waits stay real-time (they are the input's own timing, not animation).
- The skin A pass covers the sample only, at 1440.

## Every browser test and where it went

| Spec | Test | Went to | Why |
|---|---|---|---|
| acceptance | S1 encounter-first at ${size.width} | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S2 encounter-staged | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S3 encounter-aim | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S4 encounter-crowded at ${size.width} | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S6 encounter-full-hand at ${size.width} | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S9 encounter-plays, S11 encounter-drunk | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S10 encounter-side at ${size.width} | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S12 encounter-hit | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S13 board, S16 fence at ${size.width} | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S14 reward at ${size.width} | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S15 boss-relic, S17 study, S18 room9, S19 over-lost | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S20 title at ${size.width} | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S21 guided-4, S22 inspect-enemy | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | S23 no-webgl | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| acceptance | the acceptance list, written out | full | SPEC §15's acceptance list: one serial document (shots/acceptance.json) whose lines are reached by playing a seeded run through the page (act, driveTo); kept whole for the review stop |
| act1 | a won Act 1 run, every action clicked | full | whole Act 1 runs and every example clicked through the page in lockstep with a Node copy; the cue census over them |
| act1 | an Act 1 run that ends in a death, every action clicked | full | whole Act 1 runs and every example clicked through the page in lockstep with a Node copy; the cue census over them |
| act1 | every executable example, its script clicked | full | whole Act 1 runs and every example clicked through the page in lockstep with a Node copy; the cue census over them |
| act1 | every cue in the spec's tables played | full | whole Act 1 runs and every example clicked through the page in lockstep with a Node copy; the cue census over them |
| audio | sound starts on the first press, follows the screen, obeys the settings, and every cue's file plays | full | plays a run through the page (driveTo board, reward, fence) to hear the beds follow the screens |
| audio | a skip silences the replay's sounds | gfx:input | one action on a loaded first turn and a click that skips its replay |
| audio | a loss cuts to Room 9's room tone alone | full | the loss's cut is heard on the transition, reached by playing a Hard run to its end (driveTo over) |
| audio | the settings and credits drawers at ${size.width} by ${size.height} | gfx:input | opens the drawers by their controls |
| band | ${ref.id}: the band at three sizes (${ref.title}) | gfx (frames) | drawn on frames: photographed at three sizes; the lit tiles, the ghost pips (Node steps the largest spend) and the palette checked on every frame |
| band | ${x.name}: the band at three sizes | gfx (frames) | drawn on frames: photographed at three sizes; the lit tiles, the ghost pips (Node steps the largest spend) and the palette checked on every frame |
| band | steps open together are lit together, in one tray, and the beat after them waits | gfx (frames) | drawn on frames: photographed at three sizes; the lit tiles, the ghost pips (Node steps the largest spend) and the palette checked on every frame |
| band | a staged spend's ghost pips are where its symbols land when the turn ends, on every reference state | gfx (frames) | drawn on frames: photographed at three sizes; the lit tiles, the ghost pips (Node steps the largest spend) and the palette checked on every frame |
| band | a tile's words open on hover, on keyboard focus and on a long-press; the band's own on its edge | gfx:input | hover, focus and long-press |
| band | photographs the tooltips of a step with an on-fill, the two-way step and the rival's meter | gfx:input | tooltips opened by focus |
| band | the band stays in the skin's palette, not orange and black | gfx (frames) | drawn on frames: photographed at three sizes; the lit tiles, the ghost pips (Node steps the largest spend) and the palette checked on every frame |
| band | a case passed by fighting: the fist lit before the last blow, PASSED stamped over the band | gfx:input | the last blow played on a loaded state, the stamp watched |
| cases | every Act 1 case's first turn, photographed and read back | gfx (frames) | drawn on frames: every Act 1 case's first turn (first/*), Augie's pose, spot and the reverse shot, the words, at three sizes |
| cases | the restaged cases' first turns at ${width} by ${height} | gfx (frames) | drawn on frames: every Act 1 case's first turn (first/*), Augie's pose, spot and the reverse shot, the words, at three sizes |
| chips | ${ref.id}: ending the turn takes the heart tag's HP from Augie, read off the page | gfx (frames) | drawn on frames: the heart tag held to the hits an empty end of turn takes (Node steps it), every hit drawn, skin A, the palette |
| chips | a chip's words open on hover, on keyboard focus and on a long-press, and a tap closes a pinned one | gfx:input | hover, focus, long-press and a tap |
| chips | photographs the tooltips on the elite: the two swings, a status, the heart tag | gfx:input | tooltips opened by focus |
| chips | photographs Big Sal's office with the marked Goon | gfx (frames) | drawn on frames: the heart tag held to the hits an empty end of turn takes (Node steps it), every hit drawn, skin A, the palette |
| chips | skin A draws every chip row, the plates and the heart tag | gfx (frames) | drawn on frames: the heart tag held to the hits an empty end of turn takes (Node steps it), every hit drawn, skin A, the palette |
| chips | the chips and plates stay in the skin's palette, not orange and black | gfx (frames) | drawn on frames: the heart tag held to the hits an empty end of turn takes (Node steps it), every hit drawn, skin A, the palette |
| faces | every card's name, text and + fit its face at every size the game draws it, skin ${look} | gfx (drawn) | drawn on frames at 1280: Augie's plate's rows fit, every control inside the window |
| faces | at 1280 by 720 the player plate's rows and the Fence's six cards fit | gfx (frames) | drawn on frames at 1280: Augie's plate's rows fit, every control inside the window |
| faces | every lead's text fits a ${size.lead.w} px card at ${size.width} | gfx (drawn) | drawn on frames at 1280: Augie's plate's rows fit, every control inside the window |
| plan | Talk terms staged: Big Sal's chip over his waiting figure, the tag counts him, and the end of turn takes the tag | gfx:input | spends staged by the hooks on a loaded state and the end of turn pressed, the chips and the tag read before and after |
| plan | a closing spend staged clears every chip, the tag, the hatch and the tell | gfx:input | spends staged by the hooks on a loaded state and the end of turn pressed, the chips and the tag read before and after |
| plan | Read the debts staged: the Debtor's chip goes and the Ragman's swapped move shows | gfx:input | spends staged by the hooks on a loaded state and the end of turn pressed, the chips and the tag read before and after |
| plan | a Goon the staged spend brings in picks his move as he comes: the tag is the known part, his face beside it | gfx:input | spends staged by the hooks on a loaded state and the end of turn pressed, the chips and the tag read before and after |
| room | the rival's meter: the runner's face, its boxes and the clue at its end | gfx (frames) | drawn on frames: the room's chips on their hazard and out of the enemies' columns; the meter and the coin by gfx/specific.ts |
| room | Pier Nine: the glovebox's coin and +10, and the cold water's chip on the water | gfx (frames) | drawn on frames: the room's chips on their hazard and out of the enemies' columns; the meter and the coin by gfx/specific.ts |
| room | ${name}: the room's chips stand on its hazard | gfx (frames) | drawn on frames: the room's chips on their hazard and out of the enemies' columns; the meter and the coin by gfx/specific.ts |
| room | the reward's receipt and the LOG drawer name no turn | gfx:input | opens the LOG drawer by its key |
| run-screens | the title keeps a save and the profile; NEW RUN says what it replaces | gfx:input | interactions on loaded run screens (reload, NEW RUN, a lead turned over, Rest, Study); driveTo replaced by loading a frame |
| run-screens | the board shows every lead read by eye and its whole text a click away, and Rest heals, at ${size.width} | gfx:input | interactions on loaded run screens (reload, NEW RUN, a lead turned over, Rest, Study); driveTo replaced by loading a frame |
| run-screens | at 1024 a board of five leads scrolls to the leads past its edge | gfx:input | interactions on loaded run screens (reload, NEW RUN, a lead turned over, Rest, Study); driveTo replaced by loading a frame |
| run-screens | Study marks what an upgrade changes on the card, upgrades the card pressed, and stamps it | gfx:input | interactions on loaded run screens (reload, NEW RUN, a lead turned over, Rest, Study); driveTo replaced by loading a frame |
| run-screens | a lost Hard run: Room 9, its days, and AGAIN on Hard | full | the summary's account and the profile's count are the run's own history, written as it is played to its loss through the page; a save of the lost state has neither |
| run-words | a won run at 1440 by 900: every screen between fights within its words | gfx (frames) | drawn on frames: every screen between fights of a won and a lost run held to its words |
| run-words | a lost run at 1024 by 768: every screen between fights within its words | gfx (frames) | drawn on frames: every screen between fights of a won and a lost run held to its words |
| screens | the Fence and Study, reached by driveTo | gfx:input | the Fence's removal dialog opened and closed; driveTo replaced by loading a frame |
| screens | the crowded cellar and a scry, at both sizes | gfx (frames) | drawn on frames (ref/v2-cellar, ex/scry-and-the-window) at three sizes |
| screens | the board at 1024 by 768, and a reload mid-run | gfx:input | a reload mid-run and CONTINUE; driveTo replaced by loading a frame |
| screens | a lost run shows Room 9, then the summary | full | the summary after Room 9 reads the run's account, which only a run played to its loss through the page writes |
| screens | the stage without WebGL still draws | gfx:input | a page opened without WebGL |
| seams | every wiki link opens a page of the wiki beside the site | gfx:input | clicks the wiki links |
| seams | a new session starts the stage afresh | gfx:input | two sessions loaded one after the other |
| seams | the END TURN forecast closes when the turn ends | gfx:input | END TURN pressed |
| seams | every card name on the Fence fits its card at ${size.width} | gfx (frames) | drawn on frames: every card name fits (the cut check) |
| skins | every screen in skin ${look} at ${size.width} by ${size.height} | gfx (frames) | drawn on frames: the sample in skin A and B |
| skins | the bill and the big enemies in skin B at 1280 by 720 | gfx (frames) | drawn on frames: the sample in skin A and B |
| skins | the LOOK setting switches the skin and keeps it across a reload | gfx:input | the LOOK setting pressed and the page reloaded |
| stage | the picture stands behind the whole screen, figures on its 82% line, at ${size.width} by ${size.height} | gfx (frames) | drawn on frames: the picture the box wide with its feet on the 82% line, rain where the manifest says |
| stage | it rains where the manifest says it rains, and only there | gfx (frames) | drawn on frames: the picture the box wide with its feet on the 82% line, rain where the manifest says |
| stage | without WebGL the stage still rains where the manifest says, and draws the picture behind the screen | gfx:input | a page opened without WebGL |
| stage | the rain falls, and stands still under reduced motion | gfx:input | the rain stepped on the clock, then reduced motion |
| stage-play | ${c.name}: played from the first turn to the last, every turn photographed | gfx (frames) | drawn on frames: three encounters played headless to their end, every state photographed (play/*) |
| stage-v2 | ${ref.id}: the stage at three sizes (${ref.title}) | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | ${id}: every figure's feet on its spot, Augie at his step's, and no face covered, at three sizes | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | a crowded row: every chip row over its own enemy's head, the line's tail at its speaker's face, and no face covered and nothing touching, with five enemies, a big one, a bystander and a line | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | the opening line crosses no chip row with any legal spend staged before the first action: an arrival's, the tell's and the room's included | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | a line's tail crosses no chip row on any Act 1 case's first turn, every legal spend staged, at ${size.width} by ${size.height} | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | a by-then mark crosses neither its number nor a rider, and is not drawn as a rider, at three sizes | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | the room's chips stand in no enemy's chip column, their tail running down to the hazard, at three sizes | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | what is off the fight line stands in no fighter's chip column and on no other such row, every legal spend staged (the cellars, the Jungle) at ${size.width} by ${size.height} | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | Augie and the enemies' row stand apart as drawn, in every pose he works, with four or five in the row (Ninth Street, Twelve Dollars) | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | a sewer rat stands knee-high to the detective, at three sizes | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | a bystander and a waiting figure cannot be targeted: a card dropped on one springs back, and pointing says who and that they are not in the fight (audit 5.6 item 3) | gfx:input | drags and hovers |
| stage-v2 | Augie's spot follows the observation: he walks to the step he works and takes its pose | gfx:input | one end of turn on a loaded first turn, his walk read frame by frame |
| stage-v2 | the picture cuts to the reverse shot on the beat that moves it, through a dip, and not before | gfx:input | one end of turn, the cut stepped on a held clock |
| stage-v2 | a cut from a mirrored plate to an unmirrored one draws the new plate over the picture (the School on Cable Street) | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | a killing blow on the last one standing shows what it brings at the end of his bar, and a blow that leaves him up shows nothing (ui-v2 D13) | gfx:input | cards selected |
| stage-v2 | a card dragged at a target stands lifted in its place, the line runs to the target and the ring is under it, and nothing covers the target's plate, bar, chips or tag (mock a1) | gfx:input | a drag |
| stage-v2 | while an aimed card is dragged, no drop zone's frame or label crosses a chip row, at three sizes | gfx:input | a drag |
| stage-v2 | the stage's interface stays in the skin's palette, not orange and black | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| stage-v2 | without WebGL the stage still stands everyone where the staging says, and draws the line and the tell | gfx:input | a page opened without WebGL |
| stage-v2 | skin A draws the same staging with its own tokens | gfx (frames) | drawn on frames: the figures on their spots, faces, chip rows, the line and its tail with every legal spend staged, by-then marks, the room's chips, what stands off the fight line, Augie apart from the row, a rat knee-high, the palette |
| symbols | the symbol sheet at ${size.width} by ${size.height} | gfx (drawn) |  |
| symbols | no two symbols look alike at ${PX} px | gfx (drawn) |  |
| table | at ${size.width} by ${size.height}: slots, the staged cards, held and lost symbols, nothing under END TURN | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | at ${size.width} by ${size.height}: the Drunk chip, the miss stamp, the struck symbols, the refused glass | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | a click that selects a card leaves no play control under the pointer, wherever on the card it lands | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | keycaps show only once a key has been used, a letter's only on the focused control | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | Tab reaches the relics before END TURN, and the spend slots and undo | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | label mode prints each part's tooltip title under it, and goes again | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | every symbol and number on the combat screen is 12 pixels or more at 1024 by 768 | gfx (frames) | drawn on frames at 1024: every symbol and number 12 px or more, held and lost at 16; the palette |
| table | the inspect panel: count first, the pattern, clear of Augie's plate and the hand, as the plate's tooltip says | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | the table stays in the skin's palette, not orange and black | gfx (frames) | drawn on frames at 1024: every symbol and number 12 px or more, held and lost at 16; the palette |
| table | a long-press on END TURN opens its forecast and does not end the turn; the next tap closes it | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| table | what a spend holds or loses stands on chips at 16 px or more at 1024 | gfx:input | spends staged and cards selected on loaded states, keys, clicks and touches |
| verify-b | every plate holds its chips and every enemy's intent chips stand over its head, at ${at} | gfx:input | a step tile hovered for its tooltip (the loop holds the plates and the runner, checked again by the frames pass) |
| verify-b | ${fight.name}: the big enemy looms and no intent chip covers a face or another enemy's chips, at ${size.width} by ${size.height} | gfx (frames) | drawn on frames: plates hold their chips, chip rows over heads, no chip on a face, the big enemies loom (unshrunk rows), Room 9 |
| verify-b | the inspect panel stands clear of Augie and the enemy it reads, at ${size.width} by ${size.height} | gfx:input | a plate right-clicked |
| verify-b | END ANYWAY's label stands in the middle of its pennant, at ${size.width} by ${size.height} | gfx:input | E pressed |
| verify-b | Room 9 seats Strand's cut on the painted table's back edge | gfx:input | Room 9 is the transition a killing end of turn plays (a loaded lost save opens the summary): one end turn on the run-lost example, then the panel measured |
| verify-fixes | E asks before an empty end in the first encounter, and arms then ends a turn that kills | gfx:input | keys, clicks and drags on loaded states |
| verify-fixes | aiming moves with Left and Right, plays with Enter, and plays on a sprite that is clicked | gfx:input | keys, clicks and drags on loaded states |
| verify-fixes | a scried card dragged into a gap goes into the window there | gfx:input | keys, clicks and drags on loaded states |
| verify-fixes | Enter walks the beat when that is the only thing to do | gfx:input | keys, clicks and drags on loaded states |
| verify-fixes | the guided cellar points at its next move | gfx:input | keys, clicks and drags on loaded states |
| verify-fixes | staging a card clips it in with a sound, and returning it taps | gfx:input | keys, clicks and drags on loaded states |
| words | ${ref.id}: at most ${MAX_AT_REST} words at rest, and no long block of words (${ref.title}) | gfx (frames) | drawn on frames: every frame at most 30 words at rest, no long block, no turn number or Heat (played encounters and runs included) |
| words | ${c.name}, played: at most ${MAX_AT_REST} words at rest on every settled screen | gfx (frames) | drawn on frames: every frame at most 30 words at rest, no long block, no turn number or Heat (played encounters and runs included) |
| words | a new player's first run: at most ${MAX_AT_REST} words at rest on every settled screen of its first case, every legal spend staged | gfx (frames) | drawn on frames: every frame at most 30 words at rest, no long block, no turn number or Heat (played encounters and runs included) |
| words | the cases that pour a sixth card: at most ${MAX_AT_REST} words at rest on every turn's start, at three sizes | gfx (frames) | drawn on frames: every frame at most 30 words at rest, no long block, no turn number or Heat (played encounters and runs included) |
| words | with the keyboard last used: at most ${MAX_AT_REST} words at rest on every reference state and every screen of a played cellar | gfx:input | keys pressed, then words counted |
| words | a pending choice, ${c.name}: at most ${MAX_AT_REST} words at rest, its prompt the one sentence | gfx (frames) | drawn on frames: every frame at most 30 words at rest, no long block, no turn number or Heat (played encounters and runs included) |
| words | no turn number, no Heat and no data-turn on any turn of a whole scripted encounter | gfx (frames) | drawn on frames: every frame at most 30 words at rest, no long block, no turn number or Heat (played encounters and runs included) |
| (new) drawn/screens | the title, NEW RUN and the drawers in skin B and A at 1440 and 1024 | gfx (drawn) | the client screens no save holds: run-words' title and new-run counts, skins' title, settings and credits |
