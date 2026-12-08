# V1: the retune's tunings in the browser (variants), and the retune's client asks

Notes for unit V1 (docs/yard/harness/BUILD.md section 3) on yard-join. Progress is appended as it goes; a later
session continues from the last line.

## Start (2026-12-07)

- Head fb38151b (yard-join), origin/yard-trunk de8dadf0 already merged. owner-late-notes.md read: the client stage
  also owes the three screen-check faults (reward and Study size steps at 1280, FOLLOW's reason at rest, 31 words at
  rest at 1024) and the unsteady chips of the picture diff.
- Two tracked files were dirty before this unit started (audio CREDITS.md and manifest.gen.ts, a re-check date only).
  Not this unit's; left alone.

## Plan

1. core `variant.ts`: the override helpers (from sim/overrides.ts, which re-exports them) and the variant file read
   into a NamedTuning. content-noir `variants/` holds loose and extra loose (the retune's files, moved, not forked).
2. Client: Session plays `gameForRun`; the save is read against its tuning's game; the new-run screen chooses the
   tuning (loose first), `?variant=` preselects it, Play again keeps it; run bar and page title; run log header.
3. The retune's client asks (gameplay-client-asks.md), each done or given a reason.
4. Play server: the tunings listed, "draft, not measured", logs where told.
5. Tests, gfx:input specs (mouse, touch, 1440x900, 1024x768), frames of the new-run screen; the loops green on 4882;
   one run on each tuning played in a browser, read back with `pnpm sim:runlog`.

## Log
- 18:55 Step 1 done. core `variant.ts` holds the override helpers (sim/overrides.ts re-exports them, keeps the weight
  helpers) and reads a variant file (`{ title, about, sets }`, its name its file's) into a NamedTuning. The retune's
  files moved, byte for byte, to `content-noir/variants/` (extra-loose.ts; loose.ts new; index.ts lists them, a test
  holds that every file is listed). `--variant NAME` on the sim's flags and `pnpm play` (= `--tuning NAME`).
- 19:05 Step 2 (client) done: Session plays `gameForRun` (constructor's observe too: a bug I made and caught), the
  save names its variant and is read against its variant's hash; `readSave(store, game, page)` refuses another
  variant's save as `otherVariant` (title: "Your saved run is Extra loose." and CONTINUE IT, a link to
  `?variant=extra-loose`); the new-run screen's choice (loose first, `?variant=` or VITE_YARD_TUNING preselects, a run
  of another variant moves the address); AGAIN keeps the run's variant; run bar: the title off the fight, a `plus`
  mark on it (the fight's 30 words); page title `Four Dollars · Extra loose · <commit>`; the record's header names it.
  save-format.json gains `variants` (each variant's content hash). Rest reads BoardView.restHeals; previewRest and
  restHeal removed.
- 19:30 Step 3 (the retune's asks), first part: Exposed's fresh mark (EnemyView.exposedFresh: a `next` glyph on the
  chip, "Lasts through your next turn." in its tooltip, plate and inspect panel); rarity read from CardFaceView.rarity
  everywhere a face is drawn (CardFace, Card, the rail's Habit, the Fence, the reward; regression test with Bad Temper
  uncommon under extra loose); an optional step's reward draws every part (coin +10, gift for a card, heal +3, relic,
  then the clue of a flag; regression test); the fist and the aim preview name the flag a pass by fighting sets
  (IfClearedView.text: a clue on each, "In the casebook: The Ragman was warned." in place of "Nothing extra for it";
  regression tests). Rule 101's boss heal: the receipt sums every heal of the close, and closeCase runs inside the
  encounterEnd block, so the boss's reward screen shows it as it now is (no change). The six new cards resolve to the
  drawn stand-in (status "drawn": no painting in final/B, no stand-in file), and their art lines are already in
  notes/art-topup-2.md (card/rub_salt_in, dead_to_rights, on_the_payroll, method, throw_the_book, airtight_case).
- 19:50 Teeth on screen: a new `clock` symbol (intent slot) for any action that lands nothing this turn: the loft's
  countdown shows its number (last word of "Interest due in N"), Bets and Scratching their name on the chip, never
  struck or greyed (rule 155's "does nothing now" keeps the struck pause bars). The interest is the Grit chip and +1 as
  before. An elite's lead draws one more gift a take with the rare corner ("Its take: A choice of 3 rares when the
  case closes."). The take's reward screen is titled "<elite>'s take" (the case's opening speaker; the card choice
  after the case's own, or the first when the lead had soured). Tests: test/encounter/teeth.test.ts, read-by-eye.
- 20:00 Step 4 (the play copy): tools/play-server's GET / is the play page: every variant side by side, loose first,
  each a link to `index.html?variant=<name>` with its sentence and "draft, not measured"; the game itself at
  /index.html. --logs is optional, default ~/.yard/runlogs (outside any checkout). A run's header names its variant
  (the client writes setup.tuning) and its log replays under it (server test).
- 20:40 The late notes' client faults (owner-late-notes.md, "For the client stage"), each at its cause:
  1. Reward and Study card sizes popped at 1280: their `--face-k` was two CSS values either side of the 1279 px rule.
     Now `faceScaleAt` (run/parts.tsx) ramps it over 1180 to 1280 from the frame's width (1024 and 1280 and up draw as
     before); test/run/face-scale.test.ts holds it under the sweep's 32 px step. (useViewport in a screen broke the
     markup tests: the frame is passed instead.)
  2. FOLLOW closed with its reason only in `title`: the case file and a lead's pop draw "Follow the ringed lead
     today." at rest when a lead must be followed, and each closed FOLLOW is aria-describedby it (the check's
     `described:` cause).
  3. Words at rest on the fight: hand cards drop the type's word (`typeWord={false}`; the bar's colour or the outline
     says it), and the IN PLAY rail names as many Habits as the 30 words leave (`railShown`, folding the rest into
     +N MORE). Before: 31 to 41 on about 25 pages; by the report's own words lists, every one but two of them falls to
     22-29 on the type words alone, and the rail takes the last two (expert hard 1056108, 794 and 816). Teeth's
     "Bets" on the Crowd's chip was a word past 30 (gfx caught it): the name stays the clock's tooltip title.
  4. Chips 2-4 px off between page loads: the start waited on `document.fonts.ready` alone, which resolves before a
     face is asked for, so a ChipRow measured itself on a fallback face. Now every face loads before the first layout
     (fonts.ts loadFaces), and a ChipRow measures again when a face comes in late (useFontsIn in its key).
  NEW RUN: the variants' buttons made 41 words on a 40 target: RULES became "?" (its words the tooltip). The fresh
  Exposed mark was 10.4 px at 1024 (under 12): now at least 12.
- 21:00 Merged origin/yard-core2 (22981b76: a fix to the wiki's Tunings page, which the join had left out, so the page
  and its new test stay out) and origin/yard-trunk (d2e69ebd: L1 and D2). Conflicts: loops/soak.ts keeps --tuning
  and --lab (both sides); the fork meter's new shared suite runs the join's Act 1 game. D2's story tests read the
  joined content: rule 10's finding is matched by file (my band.ts edits moved its line), and Act 1's optional steps
  pay since the retune, so the step that pays nothing is Act 2's lamp. No rule or content changed in the merge.
- 21:05 The play copy, played. Built with the real art (final/B) into the scratchpad, served by
  `node tools/play-server/serve.ts --dir <build> --logs <scratch>/runlogs --port 4884`; the page lists Loose and Extra
  loose, each "draft, not measured". `node tools/play-server/first-fight.ts --url http://127.0.0.1:4884/ --shots
  packages/client/shots/variants --hard` plays each variant from the play page through NEW RUN (the address's variant
  chosen), its first fight (Somebody's Been in Her Room, cracked in 3 turns, 0 HP lost) and its first reward, pressing
  the real controls with the expert bot choosing from the page's own save; no test hooks, so the page recorded as a
  player's does. Page titles: "Four Dollars · 0244ee13-dirty" and "Four Dollars · Extra loose · 0244ee13-dirty" (the
  dirt is the two audio files a build re-dates, not code). No page errors. `pnpm sim:runlog <runlogs> --bot none`:
  2 runs read, 22 decisions, 0 refused; the extra loose header names `tuning: "extra-loose"` and content 42a37ff4
  (loose 9f4baa10). Screenshots: packages/client/shots/variants/{loose,extra-loose}-{0..4}-*.png.
- 21:40 gfx:input on the merged head: 163 of 164, the one failing "Study keeps every card where it was and its scroll"
  (peek.spec, defect 5), about one load in eight before this unit's Study changes too (run with the old Study.tsx and
  style.ts: 1 of 8). Cause, measured: ScrollMore's 44 px strip under the grid went when the list reached its end, the
  grid grew 44 px, its scroll was cut to fit, and that cut value was the one kept for the Study after the first
  upgrade; the new Study also mounted a frame before its strip came in, and the same cut happened there. Fix: the strip
  stays (empty) while the list overflows the room it has without it, and Study sets the kept scroll again the next
  frame. 16 of 16 after.
- 22:00 The loops at 9ca8a4c2 on port 4882 with final/B: `pnpm gfx` green (348 frames, 699 pictures, 0 failing; facts
  1740 pages; drawn 20 incl. NEW RUN with extra loose chosen, both skins, both sizes); `pnpm gfx:input` green (164,
  incl. variants.spec's five; the resize sweep ok on all 14 screens, reward and Study included).
  `pnpm yard check --stage G4`: resize-sweep, pending-choice, words-at-rest-fight, words-at-rest, glyphs pass;
  first-look fails as expected (waits on a reader stage); clipping fails on one page the base already has:
  run/expert/regular/1056017/244 at 1024x768, a told wave of three waits at the door and the third Goon stands past
  the right edge (staging of the joined game's waiting spot; this unit changed no stage position).

## What is left, and why

- The six new cards (airtight_case, dead_to_rights, method, on_the_payroll, rub_salt_in, throw_the_book) draw the
  game's drawn stand-in (status "drawn"); their art lines are in notes/art-topup-2.md for the art run. No image made.
- `ui/glyph.just_in` is still the hat stand-in (art-topup-2.md).
- The wiki has no Tunings page (the join left it out; core2's later fix to it is not carried). The play page carries
  each variant's sentence.
- The Crowd's Bets and the chute's Scratching show as the clock with the name in the tooltip, not drawn on the chip:
  drawn, it was a word past the fight's 30 at rest.
- A JSON variant file (`readVariant` on parsed JSON) is supported by core, but the sim and the text game take a
  variant by name only; a variant that is not in the game's folder is not a flag yet.

## The late notes of 20:45 (owner-late-notes.md, the teeth's independent check)

- 22:20 Merged yard-core2's head (dbcf30b5, teeth-check.md) and origin/yard-trunk (422bc2dd: X1, Y1, delve's scaffold,
  not edited). Seven conflicts, every one the retune's `--tuning` (and V1's `--variant`) beside X1's `--game`: the sim's
  flags, the trace gate (a tuning's record is the manifest's file with the tuning's name before `.txt`), the census,
  game:frames, game:soak, the text game and the session driver (its run plays its game under its meta's tuning).
  `sim/bin/damage.ts` came from the retune after X1 and still named the first game (game-arg.test found it): it now
  plays `--game`'s, and reads the late-act flags by id where the content has them.
- Ruling 2 (every elite case gives the take): Acts 2 and 3's six elites close with `eliteTake` too. The elite-take
  test reads the elites from the content (9, all three acts) and plays each on both tunings. The wiki's case page says
  each pays its take.
- Ruling 1 (extra loose's take offers a power): `economy.powers` lists the five decks' powers; a card grant's tier
  `power` offers one of them first, whatever its rarity, then rares; extra loose sets the nine takes' tier to `power`
  (word for word, so a tuning). Leads count it as the take. Measured as teeth-check did (whole Act 1 runs on Hard, the
  expert, confirm[500..600), 100 runs a tuning, power played in any fight before or in the Act 1 boss's): loose 29.0%
  before the boss and 48.0% by it (teeth-check, on confirm[500..800): 27% and 49%); extra loose 67.0% and 88.0%
  (teeth-check before this ruling: 36% and 46%). Extra loose leads. Script: the scratchpad's measure/power-by-boss.ts.
- Ruling 3 (the text game): the reward view names the take (`RewardView.choice.take`, "Big Sal's take", from the
  case's opening speaker, else "<case>: the take"); the text game prints "Big Sal's take: choose a card:" and each
  offered card's rarity (reward and Fence: ", uncommon", ", rare"). The client's take title now reads the same field
  (its journal reading is gone).
- Ruling 4: the teeth's client asks were already in this unit's list and done (the loft's countdown and interest,
  the elite's lead and its take screen); rule 90's sentence was done by the merge.
- Frames: `pnpm game:frames` recorded loops/frames.jsonl again on the rulings' content (the old saves' content hash
  is refused; 37 min on 2 workers). frames.extra-loose.jsonl was not recorded again (stopped: no loop reads it; `pnpm
  game:frames --tuning extra-loose` does it, about as long). The re-recorded frames moved every frame id after the first
  elite, so known.ts takes the classes it already lists at their new ids; one new finding was this unit's (a scry over
  a hand of seven showed its cards' type words: the scry panel's and a dragged card's faces drop them too).

## The late notes of 22:55 (art top-up 4 in final/B)

- 23:40 Taken. Hale's Shadow and Benny Lusk draw their own figures (ART_OF empty; the Shadow's plum shade on the stage,
  the wiki and its face disc gone: its painting is plum-dark already). The Runner and the Debtor show their own figures:
  their rows' own files come first, and DERIVED_ENEMY stays only as the fallback where an art set lacks them (this
  branch's art tools make no job for a row with a parent; the art hub's tools on main hold their own skins). The two
  sandhogs stand as their own paintings the same way (DRAWN_AS_ENEMY with the own `person.<id>` file first; facing
  from DRAWN_FACING; height from the manifest's person, the trapped man 0.21, lying); PAINTED_IN is empty, so the
  trapped sandhog is drawn. The Yard Bull's face disc follows his canvas (663 to 747 wide, anchor 363): 0.488 of it.
  Rain on a district plate is the manifest's (`rainsOn`), so the Narrows rains. The new poses (contact, guard, stagger,
  defeat, attack2) break nothing: the catalog builds rows from content's poses, the client tests pass on the new
  manifest. `pnpm yard art check --game four-dollars --parts coverage`: 341 keys, 0 without a picture of their own.
- Pictures that changed and why, by key: card/{airtight_case, dead_to_rights, method, on_the_payroll, rub_salt_in,
  throw_the_book} (drawn stand-in to painting; 40, 1, 2, 12 and 4 frames hold the first five in a pile or hand);
  char/runner/* (4 frames) and char/debtor/* (24) their own figures; char/benny_lusk/* (2) its own file;
  char/hales_shadow/* (no frame reaches Act 3's boss); char/yard_bull/* (10) and char/sandhog/* (15) on re-laid
  canvases; person/old_sandhog and person/trapped_sandhog (Section Four: the trapped man drawn where the plate had him,
  Augie over him as he digs him out: known.ts, staging); bg/district/* (11 frames: the plates to the bottom edge,
  the Narrows raining). gfx at the end: 350 frames, 701 pictures, 0 failing but that one, now known.
- The play copy again, on the final build (content 6e7f6337, extra loose 585e4441): both runs through their first
  fight and first reward on Hard, no page errors, titles "Four Dollars · 73c8ed91-dirty" and "Four Dollars · Extra
  loose · 73c8ed91-dirty"; `pnpm sim:runlog`: 2 runs read, 18 decisions, 0 refused. Screenshots replaced in
  packages/client/shots/variants/.
- 23:55 The wiki followed the art (its tests held the old: Hale's Shadow shaded, the Runner "drawn with the
  Pickpocket's figure", the trapped sandhog shown as Section Four's plate). `pnpm game` green at the head (188 files,
  ledger ok); `pnpm gfx` and `pnpm gfx:input` green on 4882 with final/B (the one new frame finding known: Augie over
  the trapped sandhog he digs out). The late notes re-read at 121 lines: nothing after 22:55.
