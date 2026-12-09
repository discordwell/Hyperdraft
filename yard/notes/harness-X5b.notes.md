# X5b running notes

Unit X5b: close the gaps the X5 check left open before the second game (delve) builds its client on the shell.
Branch `yard-shell`, worktree `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-shell`. Base 7a6a062c.

## Items

1. Generic run recorder in the shell; sim:runlog and owner-runs replay a shell game's run; stub records with it;
   template carries no recorder.
2. No pop-in at a fight's start (stage tells views when figures arrive; plates/intents/statuses wait; hero entry;
   backdrop on frame 1; unknown numbers not shown as 0). Frames at 1440x900 and 1024x768 per motion level. Test.
3. Draw flies from pile zone; discard flies to pile; drag ghost sized per card; intent tooltip per chip; blow number
   pops at every level but off, where a still mark shows.
4. play.spec policy progress rule; bench fixture game in the tests' folder (three slots, no pool), standing proof.
5. Screen check: control partly covered by another control, registered, with a plant; gate or advisory.
6. Play server index lists the served game's variants; undo history over reload (or why not).
7. Run-layer slot typed in game.ts, used by the stub's grid.

## Progress

- (start) Read worker.md, SKILL.md, X5-shell.md, harness-X5.md, harness-X5-check.md.
- Item 1 done (c65fc09e). The shell's RunRecord (src/session/record.ts) writes format 1 lines; header.game = manifest id,
  setup carries the profile newRun read, coldOpen "" (format 1 requires the field). Engine.record and Engine.content
  removed. src/engine.ts holds the DOM-free engine contract (game.ts re-exports) so Node readers typecheck under
  node-only tsconfigs. node/load.ts uses vite runnerImport (about 0.5-0.8 s). sim:runlog: shell runs read through the
  engine; with no --game the chassis game comes from the headers' content name; a run of another game refused with
  `--game <id>`. owner-runs: --game <shell game> reads only it; no --game appends shell runs after the first game's.
  Proof: test/record.test.ts (handler + readRunLog + replay), test/readers.test.ts (both CLIs). Shell tests 31 files 199.
  Open: `yard runs` (main's) maps header.game by content name, so it refuses shell runs ("names the game stub").
- Items 6 and 7 done (eeaa5dfa). Views.layer + RunLayer<G> (passed, open {key, place}) + GameShape.place; template grid
  draws from layerOf only; template.test checks open keys are controls and passed rows are drawn. Save keeps
  `undo: { base, keys }` (one extra state, stub state 2-4 KB); resume steps keys again and drops on hash mismatch.
  Play server: --game, else shell/dist/<id>, else four-dollars; shell game lists engine.variants.
- Next: item 3 (effects overlay is NOT mounted anywhere in the shell: mount in App over the fight; card flights from
  pile zone; hide hand card while flying; drag ghost size from the lifted card; per-chip intent tips are the template's
  table.tsx giving every chip the whole sentence; pop at light/lively, still mark at off). Then item 2, 4, 5.
- Item 3 done (c6b9540f): the effects overlay was mounted nowhere; now store.fx + App FxLayer. Flights: copy of the
  card (data attrs stripped); a draw waits for its place then flies from the pile; card hidden while flying (Card
  useFlying). Off: no flights/stamps, still pop mark. Drag ghost sized by DragState.w/h (view passes designRect).
  Template intent chips: a tip a part.
- Item 2 done (358bd220): director.enters (StageApp sets it) walks the first scene's fighters in; director.present();
  StageProps.onPresent -> store.setPresent -> App PresenceContext -> Plate/IntentRow (ui/presence.ts) hidden until
  arrived, fade 160 ms. StageUnder draws backdrop inline (and figures at off) under the canvas until ready(). Template
  energy/piles blank at turn 0. Hooks ahead()/here(). gfx/input/start.spec.ts (6 size x level + flow) green on stub.
  Plants (scratchpad plants/run.py): parts-wait, backdrop, hero-entry, zero, no-overlay each RED on the spec.
- Item 4 done (7b9e39a6, 95a06fb7): gfx/input/policy.ts (progress rule), hooks ahead() gains `options`;
  play.spec uses it. Bench fixture games/bench -> packages/shell/test/bench (own tsconfig; shell tsconfig excludes it;
  pnpm typecheck adds it); its non-fight pages are the template's via asTemplate adapter. Fixed a fold mismatch in the
  copied scratch engine (unfired bench cards left without events). play.spec green on bench (54 s) and stub (1.0 m).
- Next: item 5 (overlap screen check), then gfx/gfx:input/yard check on stub and bench, docs, merge trunk, first game.
- Item 5 done (805539a8): harness/checks/screen/covered.check.ts (advisory), plant v2-control-covered, Screen.over.
  First game's current facts (build 59a6c843b34f): 371/1750 pages fail (hand card under next spend bar at 1024; NEXT
  PAGE over wall map). Stub 0/90. So advisory until the first game passes.
- Next: pnpm gfx / gfx:input / yard check T7 on bench and stub; docs (X5-shell.md, harness-X5.md recipe); merge
  origin/yard-trunk; first game: pnpm game, git diff packages/client empty.
- Gates at f00dc8dd: bench pnpm gfx green (19 frames, 35 pictures, 95 pages, 8/8 plants), gfx:input green (resize 8
  kinds 3 plants, 11 specs incl. play + start), yard check T7 7/7 pass (covered advisory pass). Stub: gfx green (18,
  34, 90 pages, 8/8), gfx:input green (11 specs), T7 7/7 pass. Load average 40-90 throughout.
- Finish at 87e5d5a7 (trunk 36f8b6b8 merged as ee0e569d; the trunk had not moved again): pnpm typecheck clean;
  shell tests 33 files 211 tests; screen check tests 57; play-server 8. Stub: pnpm gfx green (18 frames, 34 pictures,
  90 pages, 8/8 plants), gfx:input green (11 specs). Bench: pnpm gfx green (19, 35, 95, 8/8), gfx:input green (11).
  yard check --stage T7: both 7/7 pass. First game: git diff 7a6a062c and 261e22a7 -- yard/packages/client empty;
  pnpm game --workers 2 ok in 404.3 s (37 steps; fast tests 196 files 3,528 tests). The first pnpm game run failed only
  the new play-page test past vitest's 5 s at load 40+ (it passed alone); fixed in 87e5d5a7 and the rerun was green.
- Open: `yard runs` (main) maps runs by content name, refusing shell runs; screen.covered advisory (first game 371/1750);
  a picture backdrop on frame 1 is only requested (decoding="sync"); the scaffold pack has no card of cost 2, so the
  bench never shows a card two slots wide (its engine and fight draw one; no frame or run reaches it).
