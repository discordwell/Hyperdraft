# G2 r1 p0, unit `fight`: the hand's veil mended, the raised face, the last fights laid out

Lane: the graphics lane of beast. Notes: `run/notes/G2-r1p0-unit-2-fight.md`. Nothing is committed. Paths below are from
the lane's root.

## Done

**LN400 (`screen.hand-veiled`), mended at its cause.**

- The cause: the hand's places were kept by room and turn alone (`yard/games/beast/client/fight.tsx` `keepPlaces`).
  The frames runner opens every frame on one page. So `pick-hundred` (three cards, the moths' room, turn 1) kept the
  seven slots an earlier frame of that room and turn had laid. At 1024 and 1280 its hand was drawn as a fan, and A
  Hundred Days, picked, was a spine under its own peek. Duck was under that peek too. I read this from the cached
  facts of `pick-hundred`: the cards stood 70 px apart, the step of a seven-card fan.
- The mend: `placesKey` adds the shell's session. A run, a save or a frame lays its hand afresh. An undo keeps the
  places.
- The class: a spine picked to aim no longer draws a peek over the hand at rest. It rises `PICK_LIFT` (24 px) in its
  own slot. Its neighbours keep their places and stay in sight. At every size of the grid it stays under the row of
  lines, where the pick's mark stands. A card pointed at still peeks as before.

**The raised face (`yard/games/beast/client/raised.tsx`).**

- `raisedOf`: the observation's own `CardFaceView.upgrade.to`, drawn by `faceOf`, so its Loud number is the card's at
  the next tier. It is null for junk, for a card at its top tier, and for a raise that changes neither the card's
  words nor its Loud number.
- `RaisedFace` opens on a right-click or a long press. Escape shuts it, so does a press off the card and its face, a
  step, a new session, or the card leaving the page. Opening it takes no action and moves no card.
- It stands beside its card over the app box: above it for a hand card, and clear of cards, controls, plates, lines,
  intents, the cage's plate, the counts and the dares. The placing is delve's `peekAt`, carried over as it passed
  delve's gate.
- `shown` puts the raised face in the card's place, for the deck drawer's toggle (`zone` names its zone). `face` sizes
  it where the card is drawn small.
- In the fight, every hand card is wrapped, and so is every card out this turn (at a card's size). Each tooltip ends
  with `RAISE_LINE`.
- A long press's release picks and plays nothing (`tookPress`, read first by the hand's click capture).
- The contract has no message for which card is open, so the page keeps it in raised.tsx. `openRaised(uid)` opens it,
  and the frames unit's `place` already calls it for `raised:<uid>`.

**HOLD DOOR (T7 r11, left open).** While the door's `holdOff` takes the hold away, the play disc's tooltip says why:
"You can't hold the door: it would cost N health, the last of yours." (`yard/games/beast/client/cage.tsx`
`heldOffLine`).

**Content through `gameAt`.**

- `yard/games/beast/client/table.tsx`: `playedGame` is `gameAt`. `weightOf`, `sizeOf` and `intentOf` take the game.
- `yard/games/beast/client/beats.tsx`: a thing's definition and a card's Loud number.
- `yard/games/beast/client/fight.tsx`: the walked-past count in the bar, the figure boxes, the cells and the intents.
- Before this, the fixture's Director and SCP-3125 fell as medium things with a plain blow. Now they move as bosses,
  and their moves are read for their swing.
- `cage.tsx` reads no enemy from content, and the fixture leaves cards and statuses as they are, so it is unchanged.

**The fixture's last fights.**

- The Director's room and the front gate (SCP-3125 and two Hard rooms' things, the frames' `atAct(s, 3, 2)`) are laid
  at every size of the grid. Each figure is inside the window and none covers another. Every line is at least
  `PLATE_LEAST` wide, and the tallest figure is at least half the figure band (`FIGURE_LEAST`).
- Two layout faults were found and mended. At the gate at 1024, narrow things stood at their style's height in a
  share narrower than their box, and two boxes met. A figure is now held to `BOX_HALF` of its share. The Director,
  drawn narrow by the look unit, got a line of 129 px at 1024. A kept thing's share now has the same floor as the rest
  (`sharesOf`).
- Every thing's hover now says its moves in the order they go round (`movesLine`). The intent over its head says
  which comes next.

**LN399, confirmed and standing.** The words state Starstruck as on or off. A thing's line draws its glyph alone, and
`statusChips` now carries `shown: "none"` (and `"adds"`) from `statusCounts`. The check still wants a count. Ask
`T7-onoff-starstruck` is open.

**LN401, confirmed on T7's record.** All 85 faults are on 17 frames, and every one of them is tagged `moment:`. Ask
`T7-moment-installed` is open. After its loop, the integrator reads the new record the same way.

**Asks.** I filed `G2-gate-row` to gameplay, beside the open `G2-gate-crowd`. A fight's row lays three things at
1024 by 768 with readable lines. The fixture's gate with every Hard room walked past puts ten on the board: lines 45 px
wide, figures 23 to 125 px tall. A4's gate should bring them in waves of at most three.

## Verification

- `tsc` is clean on the client and on its tests.
- The whole client suite passes 395 of 395 in 28 files, on the lane as it stood at my last run.
- Each new regression test fails with its mend reverted. I checked this on a working copy in my scratch folder:
  - the places key without the session;
  - the old peek on a picked spine;
  - the pack-only enemy lookup in beats.tsx.
- `pnpm gfx`, `pnpm gfx:input` and the gate were not run. The integrator runs them. No browser was opened.

## For the integrator and the other units

- Frames whose hands had kept an earlier frame's places are now laid afresh at 1024 and 1280. Their pictures change,
  and should be for the better.
- `BOX_HALF` and the kept floor change a layout only where boxes met or a kept line was under `PLATE_LEAST`.
  `art.screens` may move a little on those frames.
- For a page that wraps cards in `RaisedFace` (views.tsx, history.tsx): end the card's own tooltip line with
  `raiseLine(line, raisedOf(...))`, so the card says how to open it. `zone` and `face` are optional props.
- No change to `shape.tsx` is needed. If the slice should own which raised face is open (delve's `Local.peek`), add
  `Local.open` and a `Msg`, and send them from `openRaised`.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| Which raised face is open is the page's own, in raised.tsx, opened by `openRaised` | A `Local` field and a `Msg` (delve's `peek`) | The contract has no message for it; slice.tsx and shape.tsx belong to other units | Add `Local.open` and a `Msg`, and have `openRaised` send them |
| A spine picked rises 24 px in its slot, with no peek over the hand at rest | T7's peek over the picked spine | `screen.hand-veiled` (L100); a peek of 44 px also covered the lines' row, where the pick's mark is | `fight.tsx` `peekOf`, `liftOf`, `PICK_LIFT` |
| The hover gives the moves' order, not the next move | Naming the next move | The pack sets no `movesShown`, so the observation has no cursor; the intent chip names the next move | `table.tsx` `movesLine` |
| The fight keeps one row of things, and the gate's crowd is asked as waves of at most three | Drawing a second rank | The pack's rooms hold three; story 6.2 leaves the count at once to A4 | Answer `G2-gate-row` with a second rank, then lay it in `table.tsx` `layoutFrom` |
| The raised face's words say "made better", the game's own word on Ruth's page | "Upgraded" | views.tsx's study page: "Make one card better", "Made better:" | `raised.tsx` `RAISE_LINE`, `raisedOf` |

## Open

- LN399: `screen.glyphs` stands on `T7-onoff-starstruck`.
- LN401: `screen.installed-card-seen` stands on `T7-moment-installed`. The integrator reads its new record.
- The front gate with more than two Hard rooms walked past cannot be read at 1024 (`G2-gate-row`, `G2-gate-crowd`).
- Nothing of this unit has been seen in a browser: the raised face's placing, the risen spine, or the fixture's fights.
