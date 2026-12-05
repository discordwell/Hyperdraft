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
