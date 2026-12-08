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
