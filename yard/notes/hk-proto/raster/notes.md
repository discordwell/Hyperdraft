# hk-proto raster: progress notes

Route: a cube-face renderer of our own in Node (no dependency beyond the
workspace), written straight to PNG. Folder: yard/notes/hk-proto/raster/.

## Plan

1. Model format (text, hand-written): palette, parts with pivots, boxes and
   balls of voxels, poses as rotations per part.
2. Renderer: orthographic three-quarter camera, z-buffered cube faces, flat
   shading by face, vertex AO between touching cubes, keyline from the
   silhouette and depth creases, supersampled, PNG out (zlib from Node).
3. Five subjects: miner (idle, swing, hit, walk x4), beast (idle, lunge),
   boss (idle, slam), ground (side-on night hillside, six card blocks),
   card picture (pick biting ore, 3:1).
4. Look at each at full size and at 96 px, fix, record times.
5. sheet.png, report.md, commit, push, merge origin/yard-trunk.

## Log

- 2026-12-09 21:11 local: started. Machine load 18 on 16 cores. Folder was
  empty. Blender not used by this route (left free for the other two).
- by 21:31 (clock checked; earlier guesses at the time were wrong): format + renderer + PNG writer working (src/model.ts, src/render.ts,
  src/png.ts). Fixes found by looking: coplanar faces of overlapping parts
  z-fought (eyes on a head, scarf on a neck): a per-part depth bias, later
  part wins. Tools and tails must not set the baseline: part option `loose`.
  Leaning shards need a rest rotation: part options rx/ry/rz.
- miner (idle, swing, hit, walk x4), beast (idle, lunge), boss (idle,
  slam) modelled and looked at, full size and 96 px. Beast: ellipsoid body
  read as a noisy pile; flat boxes with a tucked waist read as a beast. Boss:
  arms as one pillar read as a pillar; boulder shoulder + gapped blocks +
  big fist read as arms; the impact slam read as toppling, fists overhead
  read as a slam.
- ground: 64 px blocks with full-width steps read as stripes; 32 px
  blocks with a `hill` heightmap directive (a column per character) read as
  a hillside. Card: a pick biting a wall face-on hid the head end-on; a
  pick biting a floor seam in profile reads.
- 21:32-21:36: polish (scarf hangs and is flatter than an arm, mittens
  darker), direct-at-96 renders in the review (the boss's keyline survives
  only when drawn at 96, not shrunk), tests (7, node:test), each regression
  test checked by planting its bug back. Full build from nothing 4.9 s,
  byte-identical twice. Walk: 4 poses x 5 lines + an APNG writer.
- report.md could not be written: the harness refuses report files from a
  subagent. Its text went to the parent in the final answer instead.
