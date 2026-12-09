# T7 r3 p0 looker-screen: notes

- Started 2026-12-09 (round 3, look-fix). Late notes read: LN1..LN36 (300 lines). No notes file before this one.
- Lane: graphics (yard-trunk-lanes/graphics) at bee566043 (T7 r2 checkpoint), clean tree.
- Scratch folder: ls3/ in the session scratchpad. Round 2's tools are in ls2/tools.
- Plan: build or copy the lane's build, photograph every frame at the five grid sizes, run the gate, play by mouse at
  1440x900 and 1024x768, recheck round 2's findings 1-11 against round 2's fixes, then look for new faults.
- Copied the lane (yard/, docs/, art-runs/yard-delve/) to ls3/lane, node_modules linked to the lane's. Builds and caches
  are written only there, so no other looker's build moves under them.
- `pnpm gfx --game delve` on the copy: 49 frames, 0 failing, facts 245 pages; red only on 10 plants "no frame of the
  kind it needs" (T7-plants-no-choice), as in round 2. Log ls3/gfx.log.
- gfx:input: 4981 was taken by another agent; rerun on YARD_GFX_PORT=5131. Late notes re-read: LN1..LN36, unchanged.
- gfx:input (port 5131): resize sweep passes, 10 of 11 specs; play.spec fails at OFF (T7-play-off-still), as round 2.
- Gate on this build (ls3/gate.log): every gate passes; art.screens band out (14.3% at 1024 and 10 more), as round 2.
- 245 photographs, 0 page errors (ls3/shots). Round 2 findings 2, 4, 5, 6, 8, 9, 10 fixed on screen; 3 (tip lost
  after rarity corner), 7 (OFF 5.1 s), 11 (Hall lantern behind first intent) and the shell asks still show.
- Played by mouse: 1440 Regular lost fight 1 (dumb policy), 1024 Hard won 3 fights, 3 rewards, 3 run pages. All
  tooltips inside the window at both sizes. Idle breath: 0 at OFF, about 4 px LIGHT, 5 px LIVELY.
- Live resize: drag ghost keeps old size (T7-drag-resize, open). Sweeping 11 more frames in background.
- New so far: on the reward page a two-line title centres (inherits the page's centring), one-line titles sit left.
- Late notes re-read: LN1..LN36, unchanged.
- Resize sweep (sweep + grid walk) clean on 11 more frames: fight-aim fell-row fell-broken reward-raised example-2
  hall-row enc 10 and 18 intro title-settings fight-deck (ls3/sweep.log).
- NEW (worst 3): a told arrival never walks in. At the end of the Work it comes in (fell-told, Work 2), the page goes
  to rest, then the arrival pops in at full alpha at its place, the standing foes' plates and intents jump to new
  places at once, their figures slide after them for about 0.4 s (1440: 815->696 and 1055->935; 1024: 570->490), and
  the told figure fades out for 0.6 s drifting past the window's right edge (1424->1453 at 1440). ls3/tools/arrival.ts,
  ls3/arrival/*.json, ls3/crop-arrival-1440.png. Seen in play too (ls3/play/1440-regular/046).
- NEW (worst 2): Names on (settings drawer) spills foes' marks below their plates at every size, in plate ink on the
  dark band (unreadable); at 1024 on the Salt they run onto the course's seam chip and the after tags float under the
  plate. lineScale counts no label width. ls3/tools/names.ts, ls3/names/names.json, ls3/crop-names.png.
- All 49 frames resize-swept clean. Deck drawer scrolls to its last card at 5 sizes. Tooltips scale (13-22 px).
- NEW (worst 1): a forge raise on the run page moves the dig grid 97 px at 1024 (cols = min(tiles, 2)).
- NEW (worst 1): two-line titles centre inside ActionButton cards (reward, course).
- Second 1440 Regular run won 3 fights. 3 runs replay, 114 decisions, 0 refused. Play server stopped; lane clean.
- Done: report at results/T7/r3/p0/looker-screen.md. Late notes at last read: LN1..LN36, unchanged.
