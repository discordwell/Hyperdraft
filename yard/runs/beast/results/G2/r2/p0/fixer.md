# G2 r2 p0: fixer

Stage G2 (screens on fixtures) of `beast`, round 2, part 0. Lane: graphics, from `a3eed3557` (clean). Paths are from
the lane's root. Notes: `run/notes/G2-r2p0-fixer.md`. Scratch: the seat's own (`stage scratch G2 --round r2 --part p0
--seat fixer`): loop logs, the gate's log, a browser probe (`tools/probe.ts`, `probe.jsonl`, `shots/`). Nothing is
committed; the stage's end does that.

**In one line.** Every finding of the three lookers that the client owns is mended at its cause, each with a regression
test; five new asks name what other lanes own. `pnpm gfx` and `pnpm gfx:input` are green on one build, and the gate gives
r1's verdicts again: 20 of 23 pass, and the same three fail on the same harness faults (46, 5 and 85, fault for fault).

## Mended

All under `yard/games/beast/client/`. Each test fails without its fix.

| Finding | Cause | Fix | Test |
|---|---|---|---|
| A fight's first door on two drew two cells through its beat, and the plate kept its bars, push and short chip (first-timer 1) | `table.tsx` `cellGroups` stood each shut thing alone when the page's observation held no cell yet (`cellHeads` empty); the plate read the observation of before the step | Only an observation with no `cellHeads` stands each alone. The replay's `shut` and `taken` cues set `CageTold.shut` (`slice.tsx`), and `fight.tsx` `cageNow`/`shutOn` draws the cage emptied, its bars less what the cell took | `test/fight.test.tsx` "through the beat of a fight's first door on two ..." |
| A won fight's pay and its square were told only to a screen reader (looker-rules 1, first-timer 8) | The reward page drew no pay | `engine.tsx` `paidOf` gives `BeastObs.paid` (the cells the close added on his row, paid by the mechanic's `cellPay`), stated in the facts (`VALUE.paid`). `views.tsx` `CellsPaid` draws "▣ 1×1 + ▣ 2×2 = +5" under the heading, with the cage's own line behind its hover. The money's hover now names the square (`PRIZE_LINE`) | fight "draws on the reward page what a door on two paid ..." (gold +4, drawn) |
| Small faces' chips covered the name (looker-screen 1) | `FaceNumbers` stood at a fixed height over a Loud chip placed apart (`LoudOver` `under`) | `fight.tsx` `packMarks`/`bareMarks` pack the numbers, the Loud chip and the copies in rows at the foot, under the name's foot as the shell fits it (`views.tsx` `Bare` reads it with a ResizeObserver): all whole, then small, then without the Loud chip, then the copies alone, else behind the hover. `LoudOver`'s `under` mode is gone | `test/rooms.test.tsx` "stands its numbers and its Loud chip under its name ..." |
| The deck drawer's copy badge hid under the next row's tag and over the face's last chip (looker-screen 2) | A badge on the face's corner | The copies are a mark among the face's marks (`Copies`); the marks keep 8 px under them, clear of the next row's tag; the drawer's first row keeps the tag's room under the toggle | rooms "counts a drawer's copies among the face's marks ..." |
| A caption of three beats stacked ragged at 1024 (looker-screen 3) | The shell's caption keeps the width it is offered once its words wrap | `fight.tsx` `fitLines`/`captionsAt` cut a beat that would wrap into as few even one-line pieces, the speaker on the first; the layout reads the same cut. Probe at 1024 and 1280: every caption one line | fight "cuts a line said over the stage that would wrap ..." |
| The end card said the win small, under an empty band (looker-screen 4) | The won words stood in the foot row | The won end card says "You won the run!" in the lines band, once | rooms "ends a won run on the end card ..." |
| "+N" trophies' hover was one paragraph (looker-screen 5) | `MoreTrophies` joined every trophy with a space | `moreTrophiesTip`: a trophy a line, behind the chip's hover | `test/run-pages.test.tsx` "names each folded trophy on a line of its own ..." |
| Peer Pressure read "50 × push" (first-timer 2) | `scareByPush` is a share in percent, drawn as a number | `table.tsx` `CardNumber.as`: "share" draws "½×push" (¾ raised), "every" draws Turn It Up's "draw 1/4 Hype", which the face had dropped; Buffering wears the move-lost mark | fight "writes a share as the share, ..." |
| Walking past a Hard room named no place (first-timer 4) | Every page said it "waits further on" | `behind.ts` `CLIMBS`: the bar, an open room's hover and a room walked past say what the game's flag says, "climbs the stairs ahead of you to the front gate" | run-pages "says where what got out of a Hard room walked past goes ..." (held to `content/fights.ts` `FLAGS`) |
| The book's Cut the Bars left out the bars (looker-rules 2) | `history.tsx` `moveLine` read a move's hit alone | `movesOf` reads the move's cage operation in the cage's intent words: "It hits for 9, and cuts 2 bars off the cage." | `test/history.test.tsx` "say every move's work in the book ..." |
| Hype's hover left out Turn It Up's draw (first-timer 7, the client's words) | The keyword and `HYPE_UNREAD` named Fright, bars and Block | `cage.tsx` `HYPE_INTO`: "Fright, bars, Block or cards drawn" | fight "Hype in a deck that reads none" |
| Starter cards wore no rarity mark (first-timer 9) | `skin.tsx` `Tag` drew none for a starter or a card never offered | A paper tag for a starter, a dark steel one for a card never offered, each with its words | `test/look.test.tsx` "draws a card's Loud number ... and its rarity as a tag ..." |

## The carried rows

- **LN399** (`screen.glyphs`): Starstruck is on or off, so its chip has no count; 5 faults, waits on `T7-onoff-starstruck`.
- **LN400** (`screen.hand-veiled`): passes.
- **LN401** (`screen.installed-card-seen`): 85 faults, all on `moment:` frames; waits on `T7-moment-installed`.
- **LN402** (`screen.words-at-rest-fight`): passes. The renamed cards (`A3-card-renames`) are A3's pool; this lane's
  `mechanics/cage/cards.ts` still names "A Prize Nobody Asked For", so the coat rack frame keeps that name.

## The loops, on one build

- Typecheck clean (client and tests). The client suite passes 447 of 447 (434 at r1's end).
- `pnpm gfx --game beast`: green in 377 s. 165 frames, 181 pictures, none failing; facts 165 frames at five sizes, 26 of
  26 plants. Read by eye at 1440: `reward`, `deck-run`, `shop-act2`, `ending-card`.
- `pnpm gfx:input --game beast`: green in 466 s. The resize sweep and 47 specs pass; `rest.spec` passes this run.
- A browser probe (scratch `tools/probe.ts`) at 1024 by 768 and 1280 by 720: `shop-act2` and `deck-run` with the
  frame's deck and decks of 30 and 40; no face's marks overlap its name, and no name is covered. The Director's fight,
  `marks`, `fight-draw` and `ending-card`: every caption on one line. No page error.
- The gate, `pnpm yard check --stage G2 --game beast`: the same 46, 5 and 85 faults as `run/verdicts/G2.json`, all on
  harness asks (`screen.clipping` `T7-name-slack`, `screen.glyphs` `T7-onoff-starstruck`, `screen.installed-card-seen`
  `T7-moment-installed`); the other 18 gate checks and both advisories pass.

## Asks filed

- `G2-plus-frame` (harness, `packages/shell/src/ui/card/Card.tsx`): an upgraded face's inner frame stands on a narrow
  face's content, so The Unboxing+ read cut in the hand at 1280 by 720 (first-timer 3).
- `G2-syllable-x` (harness, `ui/card/name.ts`): the name's last step breaks "UNBO-XING" before an x (first-timer 6).
- `G2-hype-says` (gameplay): the Hype count's sentence leaves out cards drawn (first-timer 7).
- `G2-event-room` (gameplay): the Unknown room is a fight; the screen list's Event line says nobody fights in it
  (first-timer 10).
- `G2-tenant-man` (gameplay): The Tenant's lines still name a man the stage never draws (first-timer, carried).

No open ask to graphics is one this stage must close: the 116 are the A3 pool's, which this lane does not hold.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| A face too short for its name and its marks drops the marks (then the Loud chip first), never the name | Chips over the name, or smaller faces | The take-out row is picked by name; the probe shows no name covered at decks of 20 to 40 | `fight.tsx` `bareMarks` |
| The walked-past words say "the front gate", as the game's flag does, though this build's run ends before Act 3 | "Further on" | The flag's meaning (content `FLAGS`) promises it; the return is `T5-walked-hard` | `behind.ts` `CLIMBS` |
| A caption beat that would wrap is cut into one-line pieces, read at a measured mean advance (0.46) | Leave the wrap to the shell's caption | At 1024 the probe reads every caption on one line; the shell's box cannot shrink to balanced lines | `fight.tsx` `MEAN_ADVANCE`, `fitLines` |
| The won end card says the win in the lines band, as a line | A larger title of the client's own | The band is the shell's (`SceneWindow`); a line there reads first | `views.tsx` `Ending` `wonCard` |
| Starter tags are paper, a card never offered dark steel | No tag for them | The brief's "every card face carries its rarity mark" | `skin.tsx` `TAG_INK` |

## Done, and open

**Done:** twelve findings mended at their causes, each with a regression test; the four carried rows read; five asks
filed; `pnpm gfx` and `pnpm gfx:input` green on one build, with the shots read; the gate run; a browser probe at two sizes.

**Open**, worst first:

- The gate's three failing checks, each on its harness ask: `screen.clipping` (46 `screen.name-cut`, `T7-name-slack`),
  `screen.glyphs` (5 `screen.glyph`, `T7-onoff-starstruck`), `screen.installed-card-seen` (85
  `screen.installed-card-unseen`, `T7-moment-installed`).
- The Unboxing+ read cut in the hand at 1280 by 720 (first-timer 3). Waits on `G2-plus-frame`.
- The days on a door have no job (LN171, first-timer 5). Waits on `T7-days-job`.
- Nan is offered before her scene says who she is. Waits on `T4-nan-order`.
- With a deck of 30 or more at 1024 by 768, Nan's deck row lays faces 44 px wide: some names do not fit the shell's
  name box ("AIR HOR", "CRO BAR RIER") and those faces keep their marks behind the hover. The row's room at that size
  holds no wider face; a take-out panel of its own would.
- Nothing walked past comes back in this build. Waits on `T5-walked-hard`.
- The Hype count's sentence (`G2-hype-says`), "UNBO-XING" (`G2-syllable-x`), the Unknown room (`G2-event-room`), the
  Tenant's man (`G2-tenant-man`).
- Carried, each on its ask: `G2-map-fan`, `G2-tip-stuck`, `G2-card-squash`, `G2-plate-row`, `G2-drawer-narrow`,
  `G2-stores-one`, `G2-curse-nan`, `G2-finish-word`, `G2-seed`, `G2-book-lines`, `T7-continue-won`, `T7-map-skipped`,
  `G2-slot-beat`.
