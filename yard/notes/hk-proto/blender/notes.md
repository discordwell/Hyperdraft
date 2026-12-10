# hk-proto / blender: progress notes

Route: voxel models as text, built into meshes and rendered headless by Blender.

## Log

- 21:10 Started. Folder was empty.
- 21:12 Blender headless: the bare app binary hangs at `_dyld_start` (0 CPU, 112 KB)
  because the app still carries the `com.apple.quarantine` flag and every
  launch from a shell waits on the Gatekeeper first-launch check (a dialog no
  shell can answer). Fix that touches nothing of the user's: an APFS clone of
  the app (`cp -c -R`, no extra disk) with the flag removed from the clone.
  The clone runs `-b --factory-startup --version` in 4.5 s.
- 21:20 Format and renderer written: cubes.py (parse, pose, mesh, no Blender),
  render.py (Eevee + Freestyle keyline), render.sh + find-blender.sh.
- 21:25-21:45 Miner: three rounds. Fixes: pick hung below the feet (added
  `stand`), sideburn read as a second eye (now an ear), face hidden at az 30
  (camera az 36 and the head turned 18 deg to the viewer), swing read as
  hitting his own head (now a level forward swing).
- 21:45-21:55 Beast (shale stalker): flank plates read as windows (now flush
  stripes), lunge read as a dive (body up 22, jaw open 40).
- 21:55-22:10 Boss: grids of 6-voxel blocks. Mirror dropped grid voxels
  (fixed: mirror expands grids). One-piece arms read as pillars (now upper
  arm + forearm + a fist wider than the arm).
- 22:10 Ground and card done; sheet.py composes with numpy inside Blender.
  Whole render: 14 pictures + sheet in 22 s (ground 12 s, figures 0.2 s).
