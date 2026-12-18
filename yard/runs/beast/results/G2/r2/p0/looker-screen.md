# G2 r2 p0: looker-screen

Stage G2 (screens on fixtures) of `beast`, round 2, part 0. Lens: the screen at every size of the grid, every control
and every state shown. Build looked at: the lane's `packages/shell/dist/beast` (build.json `a3eed355`, the lane's head
`a3eed3557`, clean; facts build `5a160c37101a`). I copied it to the seat's scratch (`stage scratch G2 --round r2 --part
p0 --seat looker-screen`) and served it from there. I wrote nothing in the lane and changed no code. Notes:
`run/notes/G2-r2p0-looker-screen.md`. Pictures and logs named below are in the seat's scratch.

**In one line.** Round 1's screen findings are mended, and nothing errors, scrolls, blanks or goes dead at any size. The
new bare faces put their number chips over the card's name on small faces, worst on the shop's deck row.

## What I ran

- **Sweep** (`tools/sweep.ts`): all 165 scripted frames at the five grid sizes, and 25 new or changed frames at six
  sizes off the grid (1366x768, 1280x800, 1280x1024, 1600x900, 3440x1440, 900x600). Each frame got a picture and a
  census of its controls: cut, covered, click points that reach the control, tooltip, page scroll.
- **Facts read offline**: the lane's facts (165 frames at 5 sizes). No control is off the window or has no tip. No
  label or text is cut.
- **Mouse pass** (`tools/use.ts`) at 1024x768 and 1280x720 on 35 frames, the new pages among them (`shelf-*`,
  `fight-draw`, `fight-discard`, `study-held`, `deck-raised`, `rested`, `cells`). That was 2,994 hovers and 970 clicks,
  each click on a fresh load.
- **States no frame holds** (`tools/states3.ts`): decks of 30 and 40 on Ruth's page, the shop and the deck drawer. A
  25-card draw and discard pile opened by a click. A sleep with 3 to 15 trophies and health going from one digit to
  two. The full shelf resized 2560 to 1024 and back.
- **Live runs by mouse** (`tools/live.ts`): one at 1280x720 (135 steps) and one at 1024x768 (65 steps), from the
  title. Each step was made by the game's own gesture. The window was resized round the grid mid-fight.

What holds:

- No page error at any size, frame or live step. No page scrolls.
- With nothing drawn over the page, no control is cut or covered. The exceptions are the fanned hands and the lone
  dare, which stands on his plate's row by design.
- Every tooltip hovered opened inside the window.
- Every click that should act did. The only click that changed nothing was Regular, already chosen.
- Every live drag and click took.
- The trophy shelf folds into "+N" at 1024 and unfolds on the way back up, with Settings always inside the window.
- The big decks fit with no scroll.

## Findings for the fixer

Worst first. Paths are from the lane's root.

1. **Small faces put their number chips over the card's name (worst 2, L140).** The faces drawn without rules
   (`yard/games/beast/client/views.tsx` `SmallFace` and `Bare`, chips from `fight.tsx` `FaceNumbers`) stand the chips
   at a fixed place on the face. When the name takes three lines, the chips cover it. On the shop's deck row at
   1280x720, in the `shop-act2` frame's 20 cards, "Jump Scare" and "Hello, Every-bo…" run under their chips. With a
   deck of 30 at 1024 by 768, most names on the row are hidden: Air Horn, Creepy Mask, Hold Still, The Crowd Goes
   Wild, Lean On It and A Prize Nobody Asked For. At 40 at 1280x720, the faces are about 40 px wide and none reads.
   The shop's deck row is where a card is picked to take out, so a player must hover card by card. The 25-card pile
   drawer at 1024 shows the same thing. `screen.clipping` does not read it: the name is not cut by its box but
   covered by a sibling.
   *See it:* `shots/crops/shop-act2-row-1280.jpg` (the frame), `shots/crops/shop30-row-1024.jpg`,
   `shots/states3/shop-act2-deck40@1280x720.jpg` and `shots/states3/pile-unseen30@1024x768.jpg`. Load `shop-act2`'s
   save with a 30-card deck at 1024 by 768 (`tools/states3.ts`).
2. **In the deck drawer, the copy badge hides under the next row's rarity pin (worst 1).** On Duck, "×2" stands under
   Lean In Hard's pin. On Put Up Bars, "×3" stands under Take Cover's pin, so it reads as a pin and a "3". The badge
   also covers its own card's last chip (Duck's calm glyph). This holds in `deck-run` and `deck-raised` at 1024 and
   1280x720 (`views.tsx` `Deck`).
   *See it:* `shots/crops/deck-run-1280x720.jpg`, `shots/crops/deck-raised-1024.jpg`.
3. **At 1024 by 768, a caption of three beats stacks as a ragged block (worst 1, L61-dress).** On the Director's
   fight, the first beat breaks onto two short lines ("The Director's at / the lift to the yard,") inside a box twice
   their width, and the second beat sits under it. `marks` does the same with its three beats. At 1280 and up, each
   reads on one line (`dress.tsx` captions).
   *See it:* `shots/1024x768/encounter-beast_fx_director.jpg`, `shots/1024x768/marks.jpg`.
4. **The end card says the run is won in small print under an empty band (worst 1).** On `ending-card`, at every
   size, the scene panel's band for lines is empty. "YOU WON THE RUN!" stands in small letters at its foot, beside
   NEXT VIDEO and TITLE SCREEN. At 2560 the band is a third of the screen with nothing in it.
   *See it:* `shots/1024x768/ending-card.jpg`, `shots/crops/sheet-2560.jpg`.
5. **The "+N" trophies chip's hover is one run-on paragraph (worst 1).** `fight.tsx` `MoreTrophies` joins every
   folded trophy's name and text with a space. On `shelf-run` at 1024 by 768, "+14" opens a tip 300 by 457 px of
   fourteen trophies with no break between them. This is the bar most players will see late in a run at 1024.
   *See it:* hover the "+14" chip on `shelf-run` at 1024 by 768 (`logs/use.jsonl`).

## Round 1's findings, as built now

| r1 finding | Now |
|---|---|
| 1. Trophies pushed Settings off the bar | Mended. 18 trophies fold to "+13" at 1024 and to "+6" at 1280x720, and refit on resize and after a sleep |
| 2. Bare faces with an empty words box | Mended as glyph-and-number chips, which brought finding 1 |
| 3. Nan's opening with no picture | Mended: Nan at her bars over her three things. Her scene still plays after the choice (`T4-nan-order`, harness) |
| 4. The plan's paths knot between rows 7 and 9 | Still there, and between rows 4 and 5 (`rest`, `shelf-run`, every size). Waits on `G2-map-fan` (gameplay) |
| 5. The boss's page lettered 5 px | Mended: "THE COUNTING MAN" reads at 1024 |
| 6. The dare chip on his feet | Mended: on his plate's row |
| 7. A caption at rest ending on a comma | Mended: the gate's way in ends on "…" |
| 8. One card alone under a full row | Mended |

Also still seen: his plate's empty status row in every fight with no status (`G2-plate-row`). A Hundred Days' picture
is a strip at 1280x720 (`G2-card-squash`). The deck drawer at 900 by 600 is narrower than its cards (`G2-drawer-narrow`).
All three are harness asks.

## The carried rows

- **LN399** (`screen.glyphs`): Starstruck's chip under e3 on `marks` has no count at every size. The game states it on
  or off. It waits on `T7-onoff-starstruck`.
- **LN400** (`screen.hand-veiled`): A Hundred Days, picked on a play turn (`pick-hundred`), is drawn whole and lifted at
  1024 and 1280x720.
- **LN401** (`screen.installed-card-seen`): the 85 faults are all on frames tagged `moment:` (`run-in` and the scare
  frames at motion light and lively), with the card in flight. The motion-off frames do not fault. At rest, the played
  column draws its cards. It waits on `T7-moment-installed`.
- **LN402** (`screen.words-at-rest-fight`): passes.

## Asks

Filed `G2-slot-beat` (harness, `yard/packages/lock/src/browsers.ts`). A browser job keeps its slot by a timer, and a job
whose event loop is blocked loses the slot after 10 minutes while its process still runs. My mouse pass ran its child by
`spawnSync`, so my next job took the slot as well, and two of my browsers ran at once for about 7 minutes. That slip
was mine. The ask is so that no seat can do it again. No ask to graphics is open from me.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| Chips over names on small faces are a defect (worst 2) | Accepting them, since every face names itself behind a hover | The shop's deck row is where a card is picked out. At the frame's 20 cards two names are covered, and at 30 most are | Say small faces may leave names to the hover |
| A deck of 30 counts as reachable | Judging only the frames' 20 | One card is offered per fight over three acts, plus shop buys. The live run at 1280x720 held 16 cards in Act 1 | Say a run's deck stays under 25 |
| Filed the slot gap as a harness ask | Only noting my own slip | The lock drops a live holder after 10 minutes, and its env hand-off invites a child pass | Decline the ask |

## Done, and open

**Done:**

- The sweep: 165 frames at the five grid sizes, and 25 frames at six sizes off the grid.
- The mouse pass at 1024x768 and 1280x720.
- The state probes: big decks, pile drawers, the shelf across a sleep and a resize.
- Two live runs by mouse with resizes.
- The offline facts read.
- The four carried rows, read through this lens.
- One ask filed.

**Open** (I fix nothing):

- Findings 1 to 5 are for the fixer.
- The plan's knot waits on `G2-map-fan`.
- The plate row, the squashed card and the narrow drawer wait on `G2-plate-row`, `G2-card-squash` and
  `G2-drawer-narrow`.
- Nan's order waits on `T4-nan-order`.
- `G2-slot-beat` waits on the harness.
- Not run by me: the gate and the input loop, which belong to the fixer. The live runs never reached Acts 2 and 3, a
  boss or a cell of two; those pages were read on their frames.
