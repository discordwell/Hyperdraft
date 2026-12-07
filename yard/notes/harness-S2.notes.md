# S2, the standing screen checks: notes

Unit S2 of `docs/yard/harness/BUILD.md` section 4 (wave 2). Paths: `harness/checks/screen/**`,
`harness/plants/screen/**`, `harness/readers/**`, `loops/resize.ts`.

## 2026-12-07

- Read BUILD.md 0 and the S2 row, DESIGN.md 3.1 to 3.4, 3.8 and 7.4, BRIEF 5.12, 5.13, 5.15, the wave 1a record and
  the S1 and H1 notes. No `notes/owner-late-notes.md`.
- Facts on hand: `loops/.cache/facts/index.json` lists 366 frames at 5 sizes, 1830 files, build 2781ba6ca1d6,
  walker 270376a381f7. Every survey below is of those files.
- Rows pending on S2 (rows.json): L60 words-at-rest (advisory), L74 glyphs, L100 pending-choice, L108
  words-at-rest-fight, L118/L119/L143 input, L140 clipping, B5.13-resize resize-sweep, B5.13-record
  recording-replays, B5.14-rarity-shown affordances.

### Survey of the trunk's facts

- Controls outside the window: only two kinds. (1) Pictures with a hover label (`role=img`, focusable, `data-tip`):
  the waiting figures (`data-stander=waiting`) cut by the window's or the stage's edge, at 1024, 1280 and 1440 wide
  (more than S1's note said: 1440 by 900 too, since there the screen's box fills the width). The least seen is the
  Bootlegger at 1024 by 768: 42 of 149 px wide (28%). Also the misses stamp on a card, cut by the card. (2) Study's
  upgrade buttons in the grid's scroller, below the window at 1024 and 1280 and at every size on one frame.
- No button, link or field is cut by the window or a clipping ancestor on any page.
- Disabled controls: `control:undo` ("Nothing to undo", hover only) on 1590 pages; END TURN and the scry reset only
  during a choice, each with the choice's prompt on screen; Doc's CLOSED (its own words say CLOSED); a lead's
  FOLLOW (`move-on:follow`) disabled with "Another lead must be followed today." on hover only, 5 pages
  (run/expert/regular/1056045/346#file at each size).
- Pending choices on the trunk: scryPlace 7 frames, topdeck 2, exhaustFromHand 2. Their prompt text runs carry
  kind `prompt`, in `scry-panel` or `choice-banner`.

### Decisions

- **The waiting figure partly off the edge: allowed.** It is a picture with a hover label, not a control that acts:
  `role=img`, focusable only so its label can be read. The stage stands a person who has not come in yet at the
  scene's edge, and the frame cuts them, as a film frame does. The owner's L140 is about a button that moves the
  game on. Its label opens inside the screen: `TipLayer` in `packages/client/src/shared/ui/Tip.tsx` clamps a
  tooltip to the screen's box. The check still asks that a part at least 24 by 24 px stays in the window and its
  frame (WCAG 2.2's least pointer target), so it can be pointed at; the Bootlegger's 42 by 195 passes.
- **Study's upgrade buttons below the window in a scroller: allowed.** The grid scrolls, and the scroller ends
  inside the window at every size (1024 by 768: it ends at y 724; 1280 by 720: at most 683, since the row at 683 is
  hidden entirely). Scrolled out of view is not clipped. The check asks for proof from the facts that what cuts the
  button is the scroller and that the scroller's edge is inside the window; a button below the window with no such
  proof fails.
- Everything else outside the window, or cut by a clipping ancestor outside a scroller, fails.
- **Disabled controls.** The visible-cause rule (DESIGN 7.4) applies to a control that moves the game on or takes an
  action (`data-move-on`, `data-action-key`): its disabled state blocks the way forward, which is L100's fault ("why
  does my turn end?"). A disabled control that does neither (undo with nothing to undo, the scry reset, Doc's CLOSED)
  is listed in the verdict with its tooltip and does not fail. A visible cause is the pending choice's prompt on
  screen (the walker's `prompt:` line) or a `described:` cause whose words are drawn at rest. A tooltip is not.
- **Found on the trunk:** the case file on day 11 of act 3 (run/expert/regular/1056045/346#file, all five sizes)
  shows two leads; the second's FOLLOW is disabled and only its tooltip says why ("Another lead must be followed
  today."). The lead that must be followed has a spot-coloured outline (`.lead[data-must]` in
  `packages/client/src/run/style.ts`), which marks it but does not say the other is barred. The gate fails it. The fix
  is the client's (a line under the greyed button, or a mark on the lead that says "today"), not in S2's paths; the
  gate itself is the regression test.

### Built so far

- `harness/checks/screen/facts.ts` (opens the facts under `ctx.root`: blind for a game no client draws or with no
  index, untrusted for a filtered pass, another client build or an older walker), `clipping.check.ts`,
  `pending-choice.check.ts`.
- `harness/plants/screen/base.ts` and `base.json.gz` (six trunk frames at five sizes, 156 KB, from build
  2781ba6ca1d6; `make-base.ts` rebuilds it). A plant writes its pages under `<root>/loops/.cache/plants/<id>/` and
  hands the check that root.
- Plants: clipped-move-on, clipped-by-frame (L140); hand-covered, no-visible-cause, choice-panel-hidden (L100). Each
  fails its check on the planted page alone.
- On the trunk: clipping passes 1830 pages (290 allowed as pictures, 9 as scrolled); pending-choice fails 5 pages,
  the FOLLOW above.
- More checks, each with plants that fail it alone: `words-at-rest-fight` (gate, target screen.words-at-rest-fight,
  plant words-wall), `words-at-rest` (advisory, plant words-board; an advisory returns `fail` while its list has
  entries, so a plant shows, and blocks nothing), `glyphs` (gate, plants intent-as-words, status-without-count).
- **Found on the trunk:** words at rest on the fight screen at 1024 by 768 on run/greedy/regular/1057767/501 (a
  topdeck choice with 9 cards in hand): 31 against 30. At 1024 by 768 the hand fans so "Get Under His Skin" is not
  under a later card, and its four words count; at every other size the count is 27. The live check reads 1440 by 900
  only, so it never saw it.

### The resize sweep (`loops/resize.ts`, `harness/checks/screen/sweep.ts`, `resize-sweep.check.ts`)

- A recorder (an init script, modelled on gfx/resize.ts `installRecorder`) reads each frame after layout and before
  paint: the stage's blank flag and the box of every control (the facts' id scheme) and region, leaving out anything
  in a running animation (so the client's glides are not counted as jumps). The path: open at 1024 by 768, then
  through 1280 by 720, 1440 by 900, 1920 by 1080, 2560 by 1440 and back to 1024 by 768, at most 32 px of the two
  edges together per frame, 60 frames held at each size; a fresh page at each stop (the starting page for 1024).
- Departure from DESIGN's wording, on evidence: "no control's box moves farther than the window's edge moved" fails
  smooth scaling. Below 768 high the client's box scales with the height and its rectangles interpolate, so at 1280 by
  720 the run bar's buttons move 39 px when the window grows 20 by 23 (measured, the fight screen, no pop). Test 3
  uses gfx/resize.ts's own rate instead: 1.5 times the two edges' moves together, plus 2.5 px.
- Live plants (fight screen): the stage's buffer cleared on each resize and left undrawn 4 frames; END TURN nudged
  1.5 px on each resize event; END TURN thrown 400 px left below 1350 wide by a style. Each fails exactly its own test.
- **Found on the trunk** (full sweep, 14 screens, 142 s on 2 pages): the card reward and Study pop their cards' size at
  1280 wide. Reward: crossing to 1280 by 720, an option grows from 200x273 to 241x331 in one frame (its edges move 78
  px; the window's change explains 49); coming back down across 1280 it shrinks 257x353 to 212x290. Study: an upgrade
  card shrinks 208x286 to 170x233 in one frame at 1269 by 875. The client's glide (shared/ui/glide.ts) eases a piece
  whose centre moves too far, not one whose size steps, and gfx/resize.ts's spec reads region centres, so neither
  saw it. The fix is the client's.
- The record stores every live plant's sweep, and the check runs the three tests on them again (it reads no label the
  sweep wrote). `sweep-base.json.gz` (111 KB): the fight screen's sweep and the live plants cut to their frames.

### Readers (`harness/readers/**`, `harness/checks/screen/first-look.check.ts`)

- `types.ts` (Reader, Question, Answer, CacheEntry, Calibration), `questions.ts` (the first look at a pending choice:
  turn, asked, hand, glance, graded against the engine's pending choice), `frames.ts` (the cache key: the frame's
  hash, the size, and a hash of what is drawn, without the build stamp or the photograph's contrast), `cache.ts`
  (`runs/<game>/readers/answers.jsonl` and `calibration.json`), `calibrate.ts` (two trunk choice frames that must
  read; the tray over the hand and a wall of words, planted on them, that must not), `stage.ts` (calibrates the pool
  in order, keeps the first three it trusts, asks every applicable page not on file), `scripted.ts` (three honest
  scripted readers that read fact files three ways, three faulty ones).
- `screen.first-look` (reader, gate, L100) imports only the cache, the key and the question. Untrusted with fewer
  than two calibrated readers; fails a frame with no verdict or a split; fails a frame two trusted readers fail.
  Plants: first-look-tray (the stage replaces the reader that never sees a cover; its "reads" is put in the cache and
  not counted), first-look-unread (a frame recorded after the stage ran).
- On the trunk the check is untrusted: no reader stage has run (no model reader exists; the scripted ones are not a
  judgement of the game, so I did not write their answers into `runs/`). On a scratch root linked to the trunk's facts
  the scripted stage trusted 3, replaced 3, asked 165 answers, then 0 on a second run; the check read 54 of 55 pages
  and failed the 31-word page at 1024 by 768 as crowded.

### Proof

- Tests: `node_modules/.bin/vitest run --config harness/checks/screen/test/vitest.config.ts`: 40 tests in 4 files,
  under 1 s. `tsc -p harness` and `tsc -p loops` clean.
- My plants on my own code (each applied, the suite run, reverted): untrusted answers counted; box moves read by
  centre; the pointer floor dropped; a tooltip counted as a visible cause; calibration trusting on any one frame;
  the view check dropped from test 3. Each broke 1 to 4 tests. The centre one first passed: my test of a size step
  moved the centre past the allowance too, so it could not tell; a box that grows to one side now does.
- On the trunk (`yard check --stage G4`, verdicts written to a scratch folder): clipping pass, glyphs pass,
  words-at-rest pass (advisory, empty), pending-choice fail (FOLLOW, 5 pages), words-at-rest-fight fail (1 page),
  resize-sweep fail (reward 5 jumps, Study 1), first-look untrusted (settled to fail: examined 0 under its least).
- The full sweep: 14 screens and 3 live plants in 140 s on 2 pages at load 11 to 15; port 4873. No browser or server
  left running.

### Open

- L118, L119, L143 (`screen.input`), B5.13-record (`screen.recording-replays`) and B5.14-rarity-shown
  (`screen.affordances`) are pending on S2 and not built: they need the live input tests, the run log's replay and the
  rarity mark, not frame facts. They should be re-pointed to the unit that builds them.
- H1's `settle` turns a `blind` or `untrusted` verdict with examined 0 into `fail` (under its least), so the page
  loses why. A gate blocks either way.
- The FOLLOW, the 31 words and the reward and Study pops are the client's to fix; until then the three gates are red
  on Four Dollars, and the sweep would turn `pnpm gfx:input` red if added now.
