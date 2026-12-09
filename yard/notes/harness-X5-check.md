# X5, the client shell: the independent check

2026-12-08. Branch `yard-shell`, checked from the integrator's push (99f64ffb), with the trunk merged in (a98542c0)
and six fixes on top (65cc6e26 to 7a617aa6). The checker built none of the shell. Running notes:
`yard/notes/x5-check.notes.md`. Evidence pictures (not in git): `art-runs/yard-noir/review/x5-check/` in the main
worktree. Paths below are under `yard/` unless they start with `art-runs/`.

## For the maintainer

**Can the second game's slice stage build its client on this today? Yes, with two pieces of its own work first.**
The recipe works as written: copying the template, naming it, typechecking and building took under a minute, and
`pnpm gfx` drew the copy at once. In about an hour of code the checker wrote a game the template does not look like (a
bench of three slots with no energy, cards one or two slots wide, FIRE playing the bench left to right, and an SVG
cross-section run layer) on a scratch copy of the tree. The shell took it without a change to `game.ts`. It drew 19
frames with none failing, passed the resize sweep, and five of the six T7 checks. The sixth failed correctly, because
the checker's page drew no prompt for a pending choice.

What T7 for the second game will take:

1. **Its engine first.** The template's engine is the first game's chassis (cases, leads, days). A bench is a mechanic
   of its own, so `engine.tsx` is replaced first. Every template file is typed on its `Shape`, so that first step
   touches all nine files at once. Step 6 of the recipe ("replace one at a time") holds only after the engine is in.
   The run layer has no engine interface yet. The scratch game kept its dug rows in the slice's local state.
2. **A run recorder.** The shell's `Recording` comes from the game. The only one in the tree is the protocol's
   `RunRecorder`, which records chassis actions. A game whose actions are its own records nothing. `play.spec` part 2
   then fails, and it should (BRIEF 5.13: every run is recorded). The shell could record any game itself: a run's setup
   and the action keys it was stepped by are enough to replay a deterministic engine.
3. **`play.spec`'s policy needs a progress rule.** It takes a drag first, then any action that does not move the game
   on. A pair of actions that undo each other (place a card, take it back) loops until its 400 steps run out, so a slot
   game never leaves its first fight. Not fixed here, because no game in the tree has such a pair.

What is left, worst first: the fight's start pops in (finding 2 below); a card drawn from a pile does not fly; none
of the six checks fails a control partly under another control. Audio, the wiki, the site per game and the first
game's port are left for later, as `X5-shell.md` section 6 says.

**The first game is untouched.** `git diff 261e22a7 -- yard/packages/client` is empty. `pnpm game --workers 4` passed.
Its `pnpm gfx` with its art passed every step at the merge, except one 5 s test timeout at load average 32, and that
file passed alone. The final head's results are in section 4.

## 1. The stub played by mouse

Two runs, from the title to the ending: one at 1440 by 900 (WON, 5 fights, 98 s) and one at 1024 by 768 (WON, 6
fights, 145 s). The motion level was cycled per fight (LIGHT, LIVELY, OFF). Every action was a real mouse click or
drag at the control's box. The hooks page was used only to read what is legal and the stage's probe. A third run on
the player's page, with no hooks and served by `tools/play-server`, checked presses made during animations and the run
log. The scripts are in the checker's scratchpad: `hooks-drive.mjs`, `player-drive.mjs`, `resize-video.mjs`,
`hand-follow.mjs`.

Motion, measured from the stage probe every animation frame. The numbers are the same at both sizes, except the
attacker's step, which is in screen pixels.

| | breath at rest | attacker moves | hero knocked | flash when hit |
|---|---|---|---|---|
| LIGHT | 4.05 px (hero), 3.78 px (enemy) | 702 px at 1440, 473 px at 1024 | 31 px, 23 px | yes |
| LIVELY | 5.27 px, 4.91 px | 710 px, 478 px | 48 px, 34 px | yes |
| OFF | 0 | 0 | 0 | no |

Plates and statuses never moved. An intent row moved 24 px once, when the intent changed from one chip to two. At
LIGHT a blow lands with a burst at the point of contact and the hero is knocked back. At OFF the plate's number and bar
are the only sign of a blow: there is no burst and no flash. The pictures were taken about 120 ms apart and caught no
damage number at any level, so whether one pops was not confirmed. Pictures: `03-enemy-turn-light.png`,
`04-enemy-turn-off.png`.

Findings, worst first:

1. **Fixed (65cc6e26): the hand popped at the end of every enemy turn.** The template drew the hand and both piles
   from the page's observation, which is the one from before the step. Through the enemies' whole turn the old hand
   stood beside the new turn's energy. Then five cards and both counters changed in one frame (`05-hand-pop-before-fix
   .png`, frames b-009 to b-010, 40 ms apart). The first game's client draws the hand from the presented view. The
   template now does the same (`presentedHand`): a discard leaves as it folds and a draw comes in as it folds
   (`12-hand-after-fix.txt`). `template.test.ts` fails on the old behaviour.
2. **Open: the fight's start pops in** (`06-fight-start-pop-ins.png`, 25 fps). The page cuts from the grid. The stage
   is blank for one frame, the backdrop comes the next frame, and the hero appears the frame after with no entry. The
   enemy's plate and intent stand over an empty spot for about 250 ms before its figure walks in, and the energy reads
   0 until the turn beat. A view cannot know when a figure has arrived, because the stage tells the views nothing. So
   this needs the shell, not only the template.
3. **Open, small: an intent's tooltip is one sentence for every chip.** "HIT / Brace: 3 damage and gains 4 Block"
   comes up over both the hit chip and the Block chip (`07-tooltips.png`). Hovering a hand card gives no tooltip; only
   its keywords have one.
4. **By design.** UNDO is not kept over a reload. Each enemy blow is a dash across the stage (470 to 710 px).
5. **No defect: resizing.** A screenshot taken right after `setViewportSize` shows a stale frame, with the run bar
   drawn twice and END TURN cut off (`08-resize-screenshots.png`), and the video screencast lags viewport changes. An
   in-page `ResizeObserver` reads each frame after layout and before paint. It found END TURN inside the window in
   every frame of a seven-size sweep. The shell's own sweep (`gfx:input`) passed with its three plants caught.

Questions the brief asked:

- **A card played and the turn ended during an animation.** Two cards clicked 60 ms apart were both taken. A card and
  then END TURN 100 ms later were both taken: a press during the player's own replay ends it, then acts. During the
  enemies' turn, a click on a card only skipped, and nothing was played (the run log shows no play there). Controls
  ignore presses for 300 ms after a replay the player did not start, then take them.
- **Save and continue after a reload mid-fight.** After a card was played, the page reloaded and CONTINUE pressed: the
  page kind, the legal actions, every shown number and the hand were equal, at both sizes.
- **The run recorded and read.** The player's page sent 9 chunks. The play server wrote a 227-line log, and the run
  was kept in `yard.stub.runs`. `pnpm sim:runlog <logs> --game stub` replayed it (1 run, 225 decisions), and `pnpm yard
  owner-runs --game stub --from <logs>` read it. Without `--game`, `sim:runlog` refuses the run as "a run of scaffold,
  not noir" and says to replay it with the same commit, which is the wrong remedy. The owner-runs hint line `pnpm
  sim:runlog <file>` also leaves out `--game`. Both messages are older than X5 (`packages/sim`). The play server's `/`
  lists the first game's variants for any build it serves.

## 2. The recipe on a scratch game

The checker worked in a copy of `yard/` and `docs/yard` in the scratchpad, as its own git repository. The game `trench`
was made with `harness/scaffold/scaffold.ts`'s `gameFiles`, which is what `yard new` writes. `yard new` itself is the
whole T0 stage, with intake, lanes and a commit on the trunk. Then the recipe as written:

| Step | Result |
|---|---|
| 1-2. Copy the template, name the client | as written; the copy needed no edit |
| 3. `tsc -p games/trench/client` | clean, 1 s |
| 4. `pnpm client:build --game trench` | 2.5 s |
| 5. `pnpm gfx --game trench`, the copy as it stands | green |
| 6. Engine (`place`, `lift`, `fire`; widths by cost; no energy), a bench fight, an SVG cross-section | about 185, 160 and 115 lines; tsc clean |
| 5 again | green: 19 frames, 35 pictures, none failing; facts 95 pages; 6 of 6 plants |
| 7. `pnpm gfx:input --game trench` | resize sweep (8 page kinds, 3 plants caught), contract and resize specs pass; `play.spec` fails twice (below) |
| 8. `yard check --stage T7 --game trench` | 5 of 6 pass; `screen.pending-choice` fails, correctly |

Pictures: `09-scratch-game.png`. The scratch client is kept beside them (`trench-client/`), with the drive scripts. The
scratch tree itself was removed. Where the shell fought, and what the checker reached around:

1. **No recorder for the game's own actions.** The checker gave the game a silent recorder, and `play.spec` part 2
   failed on it, as it should. This is item 2 of "what it will take".
2. **`play.spec`'s policy loops on place and take-back.** Part 1 showed motion and undo, and never reached the run
   layer. This is item 3.
3. **The engine is the template's first file and its widest change.** This is item 1.
4. **A card drawn from a pile never flies.** The effects overlay flies a `card` beat from an element that shows the
   card. The draw pile has none, so a drawn card appears in the hand with no flight. Small, and open: a flight could
   start from the pile's `data-zone` element.
5. **One ghost size per drag layer.** `DragLayer` takes one `w` and `h` for every card. A wide bench card dragged back
   would ghost at hand size. Small, and open.
6. **A control partly under another passes every check.** The checker's choice buttons ran under UNDO
   (`11-scratch-choice-overlap.png`). `screen.clipping` checks a control against the window and its frames, not against
   other controls, and the walker records covering only for cards in reach.
7. **What worked with no reaching around.** `Engine<G>` over the game's own state, actions and events; the game's own
   event turned into a `card` beat that the overlay flew; `Card` with `cost: null` (no mark) and at any size; drop
   targets by name (`slot:<i>`); gestures as selectors; scripted frames of the new state shape; a facts table with no
   energy and the bench as a reach zone.

## 3. Planted faults

Each fault was planted in the scratch tree unless marked. "Green" means every check stayed green, which is a defect.
Every defect is fixed, and its regression test fails with the fix taken out (each was run that way).

| Fault planted | Before | Fix and test |
|---|---|---|
| **Namespace:** the scratch client's `ns` set to `stub` | green: both builds, 190 shell tests. In one browser a scratch run overwrote `yard.stub.save`, and the stub's title lost CONTINUE | c8b09474: `clientRefusal` in `src/game.ts`, called at boot, refuses a client whose namespace is not its manifest's id (`test/game.test.ts`) |
| **Lint:** a shell file imports a game's content | red (caught) | none needed |
| **Lint:** a shell file imports the client template (`harness/scaffold/client/table.tsx`), which imports its pack and core's rules | green | 1dcfd333: banned outside the shell's tests (`test/no-game.test.ts`); replanted in the worktree, red |
| **Screen check on the stub:** END TURN 72 px wide with its overflow hidden, reading "END T" | green: `pnpm gfx` and all six checks (`10-plant-cut-label.png`) | 7a617aa6: the walker records `labelCut`, and `screen.clipping` fails it. Plant `screen.v2-label-cut`, a live plant in the facts step (8 of 8 on the stub), and `gfx/test/facts.test.ts`. Replanted on the worktree's stub: fails on 30 pages, "END TURN has its words cut inside it" |
| **Frames record:** the stub's facts copied into the scratch game's folder | red with the scratch game built (untrusted); **green with its build absent**: all checks passed on the stub's 90 pages and hid the scratch game's own failing check | 2ace9728, 7a617aa6: the facts index and the resize record name their game, and a reader refuses another game's (`facts-checks.test.ts`, `sweep.test.ts`). For a shell game, the frames file `loops/.cache/<id>/frames.jsonl` is written by the facts step and read by no check |
| **Motion off:** `rig.sample` moves figures at OFF | red: 3 motion tests | none needed. Setting `director.reduced = false` alone changes nothing on screen, because the rig holds every move at OFF |
| **Manifest field:** the delve manifest names a client that does not exist | green: `readManifest` accepted it, `clientOf` said shell, `client:build` died in a Vite stack, and T7 said "examined 0" | 72c1e1e0: the manifest refuses a missing client, as it refuses a missing pack (`packages/core/test/manifest.test.ts`) |

## 4. The first game, the trunk, the push

- The trunk had moved (8e0fca85). It was merged as a98542c0. The one conflict, `harness/run/stage.ts`, took the
  trunk's `loopFor`, which already passes `--game` to `pnpm gfx` for a game with a client. The harness stage tests
  passed (28).
- `git diff 261e22a7 -- yard/packages/client` is empty at the final head.
- `pnpm game --workers 4` on a98542c0 passed in 955.3 s: 37 steps, fast tests 196 files and 3,527 tests. Most of the
  time was spent waiting for the worker lock, with 8 of 8 slots held by other runs.
- The first game's `pnpm gfx` with its art, on a98542c0: 350 frames and 701 pictures with none failing; facts v1 1,750
  pages with 0 mismatches and 6 of 6 plants; the drawn suite 20 passed. The loop failed on one timeout: `packages/
  client/test/stage/stage.test.ts` ran past 5 s at load average 32. Run alone, it passed 6 of 6 in 2.4 s.
- On the final head (7a617aa6): the stub's `pnpm gfx` passed in 14.5 s (18 frames, 34 pictures, facts 90 pages, 8 of 8
  plants) and `gfx:input` in 190.5 s (resize 8 page kinds, contract, both `play.spec` parts, resize spec). `yard check
  --stage T7 --game stub` passed all six (90, 90, 90, 8, 90, 90 examined). Shell tests: 29 files and 193 tests. Screen
  check tests: 5 files and 55 tests.
- On the final head, the first game: `pnpm game --workers 4` passed in 183.4 s (37 steps, fast tests 196 files and
  3,528 tests). Its `pnpm gfx` with its art passed in 440.5 s: client unit tests, 350 frames and 701 pictures with
  none failing, facts v1 1,750 pages with 0 mismatches and 6 of 6 plants, and the drawn suite (20 passed). Its build
  left no tracked file changed.
- The trunk had not moved again at the push.
