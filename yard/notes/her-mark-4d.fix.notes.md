# Her Mark 4d: the fix (notes)

Run: 2026-12-11, worktree `yard-her-acts` from 42311226b (the look). Task: fix what the look found
(`her-mark-4d-look.md`), merge origin/yard-trunk, rerun the loops, commit, push, then the play build.
Scratch: `yard-hm-scratch/acts-d/fix/`.

## Log
- start: read worker.md, the look report and notes, the integrator's report.
- finding 1: director.ts repaint() + app.ts view hand-off; director.test.ts 'draws a person a beat repaints...' (fails on base: dot_vault kept)
- finding 2: client, no record moves. stage.ts: encounterStarted presents the case's first beat (place, people, opening
  line), not the newest observation's. timeline.ts/durations.ts: an encounterStart block that fills a speaking step or
  opens a beat holds the opening line 250 ms a word. store.ts: a seam step's events are cut at the cold open's
  encounterStart (`cutAtFight`); the head folds at once, the fight's start plays when the seam ends (`heldStart`; an
  action sent during the seam lands it at once). Test: seam.test.ts "the Ball when its start serves the papers" (fails on
  the base: the first frame had only the crepe portrait).
- finding 4: chips.ts `rewriteLine` (the step quoted by its tile's name; "now asks" when the name stays, "turns into"
  with the new name and what it asks); band.ts's rival tip and the intent chip use it; symbols.ts rewrite line now
  "{change} What you've put on it stays." Test: encounter/rewrite-words.test.ts (4 of 5 fail on the base).
- log names: protocol narrate.ts `said` names a line by a later line of the same speaker on the stage (the eulogy was
  logged under the id "ashworth"). Test: seam.test.ts "logs the eulogy and the thanks under the one name".
- finding 3: story/act1.ts each form its own close key (Cage close/ragman; close/ragman.roofs, close/ragman.vault, not
  painted: the close shows the form's own place behind his line); art jobs in games/four-dollars/art/words.ts;
  catalog.gen.ts regenerated (775 keys). Test: act1-enemies-spine.test.ts "closes each form on its own picture".
- finding 5: the hat stand-in w 0.17 -> 0.24 of Augie's height, its crown and brim lit (standin-inks dunneGreenLit);
  same place (left of his back foot, by the wheel). Still for the art run (fx/dunnes_hat).
- wiki: cases.ts `enemySaid` (a named elite or boss with no article: "Graves does", "Mayor Hale", "Gus the Bricklayer",
  "Alderman Ashworth" were all "the X") and the held-things list mid-sentence ("the special police's pay").
  Test: wiki flag-sentences.test.ts (fails on the base: 14 lines).
- HARD's tooltip: TipWords.below (opens under its anchor when there is room); NewRun's HARD uses it. Test:
  gfx/input/variants.spec.ts "HARD's tooltip leaves REGULAR clear" (both sizes).
- Dead Cart same morning: core run/leads.ts freshStreet: a once case is told when closed or offered (a lead to it
  went cold unplayed). Test: core street-once.test.ts (fails on the base). Moves Act 3 draws: re-record.
- Lamp Pin relic vs the exhibit "a brass lamp pin": left. The bible makes the League's lamp pin an emblem many wear
  (Strand, Benny, the relic "Strand's brass lamp"), a planted truth (story-v2 audit); listed for the owner.
- 16:20 trace re-record started on db703860d (merged head + fixes), 2 workers
- finding 3 amended: card-close.test.ts holds every close to a painted picture (W13), so the Roofs' and the Vault's
  closes name none until painted (the close shows the form's own place, as a close with no found thing does); the two
  jobs stay in games/four-dollars/art/words.ts for the art run.
- Cage staging: dots_page at 0.18 (was 0.12); the behind-Augie test now asks a tenth of the picture between them.
- merged origin/yard-trunk (147 commits; no conflict; hands-off paths equal the trunk's). The trunk did not re-record
  the trace.
- the frames record (loops/frames.jsonl, keyed by engine+content+bots) is stale after the merge and the Cage change:
  the client tests that load it fail until `pnpm game:frames` records again (pnpm gfx does it).
- 16:24 game:frames started (2 workers) beside the trace
- 16:30 words checks pass again after first-run.md (the Vault's close as built). Waiting on the trace and the frames.
- Decisions: finding 2 by engine order on the client (the fight's start seen after the seam, its opening held 250 ms a
  word), no number and no record moved by it; a rule that the start never fills a speaking step is left (it would change
  Head Start's play and the chassis's placement, shared by other games). Finding 6 (the ending's pace) left: the owner's.

## What the look found, and what this part did

| # | Finding | Done | Test |
|---|---|---|---|
| 1 | Dot keeps her cage live | director.ts `repaint`: a kept rig whose figure changes takes the new figure; the old fades where it stood (app.ts hands it its loaded view) | director.test.ts (fails on the base) |
| 2 | The Ball opens served, Ashworth unseen | the fight's own start is held behind the seam and played after it, from its first beat; the opening line holds 250 ms a word when the start goes on past it; the log names both lines "Alderman Ashworth" | seam.test.ts, two (both fail on the base) |
| 3 | One Ragman close for three places | the Cage keeps close/ragman; the Roofs and the Vault name no picture (their own place shows) until the art run paints close/ragman.roofs and .vault (jobs in art/words.ts) | act1-enemies-spine.test.ts |
| 4 | The rival tips' Rewrite words | chips.ts rewriteLine on the rival's tip and the intent chip; the table's symbols.ts:325 and chips.ts:87 | rewrite-words.test.ts (4 of 5 fail on the base) |
| 5 | Dunne's hat reads as nothing | the stand-in larger (0.24 of Augie) and lit; still the art run's | acts-look.test.ts (unchanged, passes) |
| 6 | The ending runs itself | left: the owner's call | |
| 7 | Augie covers Dot in the Cage | dots_page at 0.18 | act1-enemies-spine.test.ts (fails at 0.12) |
| 7 | "Ashworth" and "Alderman Ashworth" | narrate.ts names a line by a later line of the same speaker | seam.test.ts |
| 7 | Lamp Pin and "a brass lamp pin" | left: one emblem many wear (bible), a planted truth | |
| 7 | The Dead Cart cold and back | core freshStreet: a once case is told once offered | street-once.test.ts (fails on the base) |
| 7 | The house's stall | left: the tuning wave's | |
| 7 | HARD's tip over REGULAR | TipWords.below | variants.spec.ts |
| 7 | "the Graves does", "The special police's pay" | wiki cases.ts enemySaid and midSentence | flag-sentences.test.ts (fails on the base) |
- story checks at e0292797a (T2 + the two gates outside it, runs in fix/runs-head): no finding moved against the integrator's head (fix/cmp-checks.py): cast-wants 2, refrains 2, seams 6, turn-teased 1, one-face-one-person 9 faults (likeness pairs vary run to run); the rest pass.
- live check B (built client, 1440): after the 2-3 seam with the lamp pin, three exhibits and Head Start, the first frame shows Ashworth at the lectern, the eulogy, the case's name, Serve the papers at 4 of 6; then the thanks, the dark room, the wave (verify/B-*.png). PASS.
- 16:47 the trace re-recorded on db703860d (merged head + every play change): 101 items in 1,616.0 s on 2 workers.
  Against wave d's record (2ae88df06/72be62903): 97 keep their play, 4 moved; 100 digests moved (the content hash: the
  Cage's spot), 1 kept. The 4 moved are all Act 3 routes, the once rule's (probe with the base's freshStreet: expert and
  careless 1063038 play as before): expert regular 1063003 won in 1,144 actions, now STALLED in the house on Act 3 day 12
  (1,099 actions: the house's stall, the tuning wave's); expert 1063038 811 -> 748, mid 1063038 842 -> 809, careless
  1063038 850 -> 865, all still won.
- 16:56 frames recorded (1,932.7 s, 2 workers): 306 frames cover 591 of 614 items, 0 needed missing, 64 place frames;
  370 in all. The probe swapped leads.ts back for its run from 16:53:56; both rounds of play had ended by then (the
  report's times are from the start: 16:45 and 16:48), and the place frames only read the states, so the record is the
  new rule's. The two known.ts frame ids still exist.
- a vitest run of packages/sim begun before the probe was stopped unread (it could have loaded the swapped file).
- probe (the base's freshStreet): expert regular 1063003 stalls the same (1,099 actions) under the old rule too, so its
  stall is the merge's: the trunk's run harness now cuts a fight at 100 turns (sim harness.ts STALL_TURNS) and calls the
  cut "stalled" when no health was lost in its last 10 turns; the house fight ran past 100 turns (the old record won it
  in 1,144 actions). The house's length is the tuning wave's.
- live check A (built client, frames of the new record, 1440, the expert pressing the real controls, no reload): the
  Vault (run/expert/regular/1056038/118) and the Roofs (run/newcomer/regular/1056017/191): before the gate Dot is drawn
  as dot_vault / dot_loft; after it, as dot, the caged painting gone. PASS both (verify/A-*.png). C: the hat on three
  Sluice Gate frames (verify/C-*.png): a green fedora at the water line by the wheel, small at the screen's left edge.
- 17:08 pnpm game --workers 2 started at 478d3d85e
- 17:09 pnpm gfx --workers 2 started (YARD_GFX_PORT 4889, YARD_E2E_PORT 4891, art B-frozen-words3) beside pnpm game's last steps
- the new frames record against the integrator's (cee962d3): 368 of 370 ids kept; gone run/expert/regular/1056073/604 (the Dead Cart, beat 1) and run/expert/hard/1056052/533 (a lost screen), new run/mid/hard/1056024/433 (the Dead Cart) and run/expert/hard/1056052/509; known.ts's two ids are kept.
- 17:15 pnpm game --workers 2 at 478d3d85e: 36 of 38 steps green in 393.7 s (load 22 to 97 from other sessions). Fast
  tests 5,036 passed, 4 expected fail, 23 skipped; story check tests 50 passed, 1 skipped (no pinned reading moved); the
  wiki check 375 pages, coverage 172 of 193 (unchanged). Red, both standing: harness tests' fights.test.ts:48
  (fights.harder-pays, wave d's Open); and the fast tests' loops/client.test.ts:77, the trunk's own: HS-C (cddf84a1d)
  added harness/scaffold/client/test/tsconfig.json and the test still expects one project under harness/scaffold
  (loops/client.ts is guarded; listed for the maintainer).
- gfx frames: 408 frames, 852 pictures, 17 failing (247 s): the 17 wave d listed as standing, same ids and classes (words at rest at the Mirrors 31 and the house 32, the case file's 103, the arrival chips over a Guest and a Goon, the line's tail at Cable Street, skin A's +15, the Lamplighter's Round's crowded row); known entries seen.
- 17:29 pnpm gfx --workers 2 (1,176 s): typecheck, unit tests (30.5 s), build pass; frames 17 failing, the standing 17;
  facts 408 frames at 5 sizes, 2,040 pages, 0 mismatches, 22 of 22 plants; drawn 21 of 21.
- 17:32 pnpm gfx:input --workers 2 (144.7 s): the resize sweep fails on the map (Twelve Dollars and a Watch's pin 73 and 81 px, the window explains 48 and 51) and the fight (the third fighter's chips 50 to 56 px, 48 to 49 explained), wave d's two standing reds; the other 12 screens pass (scry, reward, the ending among them); 3 plants caught.
- 17:39 the input specs on their own (6.0 min, 2 workers): 253 passed, 1 failed, 2 skipped (the base's skips). The red is
  wave d's standing notes.spec.ts:129 at 1024 (a step note over the tell's row at the Ball's beat 2). The new
  variants.spec.ts tests (HARD's tooltip, both sizes), the cutscene and the seam specs pass.
- typecheck: every project but games/delve/client (the trunk's). The words tools: the five checks pass, rekey plans
  nothing, their own tests 79 pass.
- 17:47 the build: `pnpm wiki:build` (375 pages), `YARD_ART_OUT=<yard-wb>/.../B-frozen-words3 pnpm client:build` (773
  keys: 676 real, 97 drawn; schema 13, content 3e56df63887d1e7f) at e694576ab; the live checks A and B again on this
  build at 1024 (PASS); dist copied beside the review folder with its BUILT-FROM.txt and swapped into
  art-runs/yard-noir/review/play-build-her-mark-acts by two renames; wave c's build it replaced is kept at
  yard-hm-scratch/acts-d/fix/replaced-build/play-build-her-mark-acts-4c. No server started for it; every browser and
  server of this part closed (ports 4889, 4891, 4951).
