# Resizing (BRIEF 5.13, 2026-12-06)

The owner: "it'd be nice to handle resizing much more gracefully because right now it just kind of awkwardly pops in."

## Progress

- [x] frames recorded (`pnpm game:frames`, 17 min on the loaded machine), client built with the real art (dist kept
  as the before build in the scratchpad: dist-before)
- [x] recorder + capture tool: packages/client/gfx/resize.ts, gfx/resize-capture.ts (`--label before --dist DIR`)
- [x] reproduce: before capture over 14 screens x 5 motions (shots/resize/before/findings.txt)
- [x] fix at the cause (13147d78): viewport store, stage layout in the layout effect, director relayout, glide
- [x] gfx check: gfx/input/resize.spec.ts, 14 of 14 fail on the before build, 14 pass after
- [x] pnpm gfx green (373 frames, 721 pictures, 0 failing; unit tests and drawn suite), pnpm gfx:input green
  (130 passed; the first run's one failure was seams.spec's wiki link, a 404 because this fresh worktree had no
  `pnpm wiki:build`; built, rerun green); pushed (a196f82b)
- [x] captures (local, shots/ is ignored by git): shots/resize/before/ and after/ (per screen and motion an .mp4,
  a strip, the readings; findings.txt), compare/<screen>-<motion>.mp4 (before left, after right),
  compare/fight-drag-fast.still.jpg. Before: 70 of 70 motions with findings; after: 70 of 70 clean.
  before-run1/ is the first before run (the films of DOM-only screens sparse there).

## Reading of the code (before)

- App.tsx `useViewport`: `window.resize` -> `useState` setSize. A resize event is not a React event, so the update is
  default priority: React renders it in a later task, after the browser may have painted the frame at the new window
  size with the old layout (the box off centre, at the old scale).
- StageCanvas: the canvas's CSS size is set in the render; its drawing buffer is resized in a passive `useEffect`
  (after paint), `renderer.resize` clears the WebGL buffer, and the stage renders on the next animation frame
  (`invalidate`/the clock's loop): the old picture stretched to the new CSS box for a frame or more, then a cleared
  canvas until the stage draws.
- Director.place treats a new size as a restaging: Augie walks (200..900 ms, with the bob and the idle pose), enemies
  slide (beat.slide), bystanders and waiting figures walk; the background and every DOM plate are at the new place at
  once. So the figures arrive late and glide across the picture.
- `devicePixelRatio` is read only when App re-renders (no listener for a DPR change alone).

## The recorder

A ResizeObserver on a sentinel nudged every animation frame fires after layout and before paint: each frame's reading
is what that frame paints. The canvas's width/height setters mark it blank (setting them clears the buffer); a WebGL
draw call marks it drawn. The window moves through CDP Emulation.setDeviceMetricsOverride (size and pixel ratio, so
zoom too), a step a frame, the client's clock held and stepped 16 ms per frame.

## First readings (before, fight, snap 1440x900 -> 1100x700 @2)

- frame 1: the window is 1100x700, the app box still 1440x900 at 0,0: the old layout cut by the new window.
- frame 2: the box, the canvas's CSS box and its buffer all at the new size (the passive effect ran before the next
  frame here), then Augie and the enemies walk and slide for ~50 frames to their new places.
- the screencast skips frames where the compositor has nothing new; the DOM-only screens film sparsely, so the
  recorder's readings are the evidence and the films are illustration.

## What the owner saw (before build, recorder readings, every screen x drag-slow/drag-fast/snap/fullscreen/zoom)

- Every screen: the layout one frame behind the window, two at times on a slow drag (`box` findings, 3 to 53 per
  motion): the new window painted with the old layout, cut or off centre, then popping into place.
- Fight, scry, intro, case card, act card, rest (anything over the fight's stage): the figures walk/slide up to
  900 ms after the picture and the plates have moved (`jump` findings, 100 to 600 per motion), Augie with his walk
  bob. The stage's canvas and the DOM box resized in the same frame in these readings (no `stretch`), and no blank
  frame was caught: the canvas resize ran in the passive effect before the next frame here. Both could still show in
  a real window drag (a passive effect is not promised before paint), which the layout-effect draw now rules out.
- Card reward and Fence: at 1280 wide (run/style.ts's `max-width: 1279px` grid) the options moved 158 px and the
  Fence's shelves 124/69 px in one frame, both ways.
- Office: the passage box moved 10 px in a frame when its text re-wrapped (1212 -> 1208 wide).
- Art: no picture fetched again; the opening's and the ending's next pictures load as the clock moves them on (the
  check counts only re-fetches).

## Fixes

- shared/app/viewport.ts: window size + dpr as an external store, read once per animation frame (rAF scheduled from
  the resize event runs in the same frame's callbacks), React renders useSyncExternalStore changes synchronously.
- StageCanvas: one layout effect -> StageApp.layout(w, h, res, scene): resize + update + draw now when the size moved.
- Director.place: a new scene size runs `relayout` first: every rig's slot mapped about its end to the new target,
  lunge/knock by kx, dy/lift by ky, feetY/height set; leaving rigs and wave entries go with the picture.
- shared/ui/glide.ts: in App, after each commit (microtask, after the commit's measuring follow-ups) each region and
  the grids' cells are measured; on a viewport change, a piece whose centre moved more than 1 + 1.2 x (dw + dh) gets
  a 260 ms FLIP. Skipped: frozen page, reduced motion, Instant, a piece with its own transform or inside an animation.
- plate.ts shadeTexture: LRU of 6.

## The art check

The motions step the client's clock (about 5 s a motion), so a screen that moves on by itself does so mid-motion:
the opening's panels advance (useHold on the client's clock) and reach the case card, which shows the case's
picture as a page image after the stage loaded it with `new Image` (the memory cache had let it go): one fetch of
bg.case.night_court in intro/snap, before and after alike. Not the resize's: the check now counts only pictures the
page already had, and not within 1 s of the screen's view changing (the opening's beat, the case card, the act
card, the ending's picture). Pre-existing, one line: the case card's picture is fetched again as the card opens.

## Not done / open

- Real window drags on macOS can also show the window server's own stretch before the page draws a frame; outside
  the page's reach.
- A big snap across 1280 swaps the reward and Fence layouts in one frame (the glide only takes moves the size does
  not explain, and a 400 px snap explains them); a continuous drag glides.
