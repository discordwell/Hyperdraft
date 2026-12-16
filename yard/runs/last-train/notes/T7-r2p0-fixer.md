# T7 r2 p0 fixer: notes

## Start

- Lane: the graphics lane of last-train, at 0ffc3a445, clean.
- Late notes read: 59 rows, LN209 to LN405. LN405 (new since round 1) is mine: find the cause of
  stage-contract.spec's frame-8 difference first.
- No open ask to graphics.
- Findings to take in this lane: looker-screen 1 to 10; looker-rules 1 (act card), 2 (hook clause), 3 (card's tooltip),
  5 (chart words), 10 (title mark and CowTrain's mark in the art tables and handoff); first-timer 10, 13, 14.
  The rest wait on asks (gameplay, harness) or Codex.

## Work log
- 05:15Z probe for LN405 written (scratch probe/replay-probe.ts: two replays, every 8th frame's picture and markup
  saved); waiting on the browser slot (only-skating's fixer holds it). Reading: the stage region's screenshot is the
  whole app box, so DOM over the stage counts.
- Done: the act card (looker-rules 1). engine.tsx `actCard`/`seamOf` adds "Act Two: The Steerworks." and the heal to
  the seam at each actStarted; pages.tsx `panelKey` draws it over the act's place; facts.tsx uses the engine's seamOf.
  Test: pages-run.test "plays the act card as a run starts its next act" (pass); engine.test's seam check updated.
- Late notes re-read: 59 rows, unchanged.
- Done: the hook (looker-rules 2, first-timer 4, looker-screen 10): table.tsx `HOOK_LINE` on the intent, the
  Hangman's Strength tip says the hook's share, fight.tsx `HookLoad` shows the hooked cards over the Hook Car's plate,
  `lostLine(..., onHook)` says the card dropped once the hook fell. Tests: car-lost.test "the Hangman's hook" (4).
- Done: Open Her Up (looker-rules 3): handLine says the Cinder each car throws; words.tsx `highball` keyword says the
  whole train runs, the Cinder, and HIGHBALL's cost apart from a card's "Highball now". Cinder/Ear Tag (first-timer
  10): handLine `dead` says a dead car. Tests: lay-taught.test (2 new).
- Done: chart (looker-rules 5, first-timer 5): `shutsTomorrow`/`SHUTS_TOMORROW` on each stop's tip, "never two days
  running" on the days ahead. Test: chart.test "a stop today on the chart" (2).
- Late notes: 59 rows, unchanged. Probe still waiting on the browser slot (only-skating's fixer since 04:42).
- Done: foes alongside clear of the train (looker-screen 1, first-timer 2; looker-screen 7's heads over the wheels):
  layout.tsx `feetAlongside` lowers them (plate over the feet where needed), table.tsx `foeDrop` starts under the
  flatcars' drop. Test: layout.test "a foe alongside" (every point of a drawn flatcar lays). The round-1 head test is
  replaced by it.
- Done: crate under chip (looker-screen 2): layout `crateRect`, LayoutInput.laden; chip over the crate. Test:
  layout.test "a card's crate on a bare flatcar".
- Done: pile names "Draw"/"Discard" with Names on (looker-screen 4). Test: fight.test "the piles' names".
- Done: CantMark slash over an unplayable card's cost (looker-screen 5). Test: fight.test "neither played nor laid".
- Done: felled foes keep their places (looker-screen 8, first-timer 3): slice `fallenBy`, Local.fallen, layout `gone`.
  Tests: layout.test "a foe felled this fight" (2).
- Open by choice: looker-screen 6 (shop removal row at 120 px: the least face is the clipping floor); looker-screen 3
  at 1024x768 and 1280x720 (no room over the head; at 1440x900 and up the intent now stands over the head).
- Late notes: 59 rows, unchanged.
- Done: reward heading kept through a hard fight's pages (first-timer 13; slice onStep keeps `won`); flatcar number on
  a square plate (first-timer 14); "Last day:" on a fixed day's fight open today (looker-screen 9, first-timer 12);
  CowTrain's mark in the engine's words (looker-rules 10); the Cash Cow's key `char.trader.idle` and her picture in
  the shop (first-timer 17). Tests in car-lost, fight, chart.
- Asks filed: T7-seam-scenes, T7-highball-cinder, T7-closing-lines (gameplay); T7-handoff-stale-final (harness,
  widened to vehicle words: the handoff lists 0 reworded for the engine).
- art:handoff written to run/ since r1p1's (copy in the seat's scratch): 213 keys, 189 finals, added char.trader.idle.
- Whole client suite running (1 worker). Probe still waits on the slot.
- Late notes: 59 rows, unchanged.
- 06:05Z client suite (1 worker): 248 pass, 4 skip, 2 fail: frames.test's seam test (it held "no seam where the
  content declares none"; updated for the act card, passes 12/12) and sweep-sample.test (timed out at 300 s under
  load; rerunning alone with a longer timeout).
- Stage sample written: run/results/T7/r2/p0/stage-sample.json (7 figures at both sizes; multi-target and multi-hit
  still absent from the first fight, T7-sample-reach).
- The probe now runs inside a slot holder (scratch hold.sh: the probe, then queued jobs), waiting on only-skating's
  fixer since 04:42.
- Late notes: 59 rows, unchanged.
REVERTED for the reversion proof; restore from scratch bak/
- Reversion proof done: 19 new tests fail on HEAD's sources (most on assertions, five on a missing export); sources restored from bak/, the diff identical.
- Done: a foe alongside's intent stands over its plate's right end where the window leaves no room over its head
  (looker-screen 3); over the head at 1440x900 and up. Test: layout.test "a foe alongside's intent" (fails with the
  fallback off: 1024x768 Heeler's intent on its top half).
- Still waiting on the browser slot (only-skating's fixer, running its cold read under a 4-hour sleep hold).
- Late notes: 59 rows, unchanged.
- Done: a hit aimed at a car wears its own glyph `car-hit` (a blow on a flatcar) and says which car and the train's
  car-hit rule (first-timer 1, in part: which flatcar is named waits on T7-early-named); the facts' heldChip states it
  the same. Test: car-lost.test "a hit aimed at a car".
- Late notes: 59 rows, unchanged. Slot still held by only-skating's fixer.
- 13:23Z slot taken. LN405 probe on HEAD's build (0ffc3a44): frame 0 the same, frames 8 to 40 differ in 6 pixels, the
  rounded corners of the Yard Bull's health bar (x 76-162, y 372-383 at 1440x900), 4 levels apart, to rest. Cause: the
  plate is lifted onto a compositing layer in one replay and not the other (its opacity fades, ui/presence.ts), and
  the bar's corners are painted a little differently. Fix: every fight plate `willChange: opacity` (fight.tsx
  `PLATE_LAYER`). Probe on the new build: every frame the same. Test: fight.test "every plate of a fight" (fails
  without). A repeat probe is queued.
- 13:30Z build `6a40d75d37a7` (0ffc3a44+dirty). Frames: 96 frames, 112 pictures, 0 failing (99.7 s). Facts: 96 frames
  at 5 sizes, 520 files, 26 of 26 plants (1190 s). Read by eye: the act card over the Steerworks, Heelers clear of the
  train with intents over their heads at 1440x900, the Hangman fight, the Cash Cow's stand-in in the shop.
- Early gate on these facts (outside the slot): every gate passes but screen.resize-sweep (the record was the old
  build's; the input loop is sweeping again now); screen.covered passes (was 10 controls in r1); art.screens band
  examined 0 (composed from an older build); words.cold-read-list advisory has no answers yet (cold read queued).
- Input loop running (job 40). Late notes: 59 rows, unchanged.
- 14:36Z input loop (1 worker): resize sweep ok (8 screens, 3 plants, 538 s); specs 42 pass, 11 skip, 5 fail:
  start.spec x4 "the hero comes in from the left" (T7-early-hero-entry) and wide-card.spec (T7-early-chip-text).
  stage-contract.spec passes (LN405 fixed); play.spec passes (19.3 min); resize.spec passes.
- Changed test files rerun (fight, chart, pages-run, lay-taught, engine, slice, pages, beats): 121 pass, 3 skip.
- Gate running (job 50), then the cold read (job 60). Late notes: 59 rows, unchanged.
- 14:53Z cold read 1: 120 lines answered, 123 left (bound 120 a run): run again (job 61).
- Gate (job 50) on build 6a40d75d37a7: every gate passes; band art.screens examined 0 (old composition); advisory
  words.cold-read-list fails (answers partial). From the first cold read: "Last day: Rustlers" read as a day gone by
  (2 of 3): now "Last chance:". Rebuild, frames, facts, resize and gate queued again (jobs 70-74) after cold read 2.
- 15:16Z build 2bf8f7e873ba: frames 96/112/0 failing, facts 520 files 26/26 plants, resize 8 screens ok, gate: every
  gate passes. Cold read done (777 answers on file): 42 lines do not read cold, most the content's, the protocol's
  spoken names or the game's own words; mine mended: the hook's lines ("the car on the hook" was not known), intents'
  subject ("it gains 6 Block"), "You can't see what it does next.", the chart's "you are here". Slot given back 15:20Z.
- Whole client suite after: 23 files, 253 pass, 4 skip. Rebuild and loops again for the final words (slot permitting).
- Late notes: 59 rows, unchanged.
- 15:35Z report written: run/results/T7/r2/p0/fixer.md. Final build 7018c4e5034d: every gate passes. Late notes: 60 rows (LN408 added, A6's).
