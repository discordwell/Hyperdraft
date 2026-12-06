# Resizing (BRIEF 5.13, 2026-12-06)

The owner: "it'd be nice to handle resizing much more gracefully because right now it just kind of awkwardly pops in."

## Progress

- [x] frames recorded (`pnpm game:frames`, 17 min on the loaded machine), client built with the real art (dist kept
  as the before build in the scratchpad: dist-before)
- [x] recorder + capture tool: packages/client/gfx/resize.ts, gfx/resize-capture.ts (`--label before --dist DIR`)
- [ ] reproduce: before capture running over every screen and motion (shots/resize/before/)
- [ ] fix at the cause
- [ ] gfx check: resize sweep (blank frame, stage vs DOM size, figure jump)
- [ ] pnpm gfx, pnpm gfx:input green; after captures; commit; push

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
