# T7 r7 p0: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 7, a band round. Lane: graphics (`yard-trunk-lanes/graphics`)
at 3842eef27, round 6's checkpoint. My changes are uncommitted, for the stage's end. Paths are from the lane's `yard/`
folder unless they start with `art-runs/`. `fx7/` is the session scratchpad's
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx7/`.

**In one line.** The band is in: `art.screens` passes on 20 of 20 composed screens (it was out on 15), the Hall's boss
screen is now composed with its course laid, and every gate of the stage passes. Every finding of the three lookers
that lies in delve's client is fixed at its cause, each with a test that fails without its fix. The cold read still
seats no reader (ask `T7-cold-read-seat`).

## The build to play

From the lane's `yard/` folder (the loops built `packages/shell/dist/delve`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## The band (looker-screen 1)

I found where the band's edges were with a probe before changing code: the compose frames photographed with CSS
variants and measured with the check's own `measure.py` (`fx7/probe.ts`, `fx7/bandof.py`; its base reproduced the
gate's numbers exactly). The course and the plates held most of the edges, as the looker said. The fixes:

| Change | Where | Why |
|---|---|---|
| Plates in the night's own ink, a step lighter than the band, with paper words; no frame, a dark trough | `skin.tsx` (`INK.plate`, plate tokens) | Paper plates on the night band were 3 to 4 points of the band |
| Statuses and the after tag on a plate drawn in the plate's ink, with no white chip | `fight.tsx` `ON_PLATE` | The marks were already frameless for the same reason |
| A laid card's window on the card's paper; the hand keeps the night window | `course.tsx` `LAID_WINDOW` | A dark box in every laid card was a point at 1024 |
| A fire mark only where the row changes a card: past its own tier, or more than once | `table.tsx` `marksShown` | The mark repeated the tier the face shows over every block |
| No pale line atop the hand's band | `fight.tsx` | A full-width double edge at 1280 and 1920 |
| The run bar in the band's muted night | `bar.tsx` `BAR_INK` | Its keyline blue held the Hall boss screen to 3.56 to 3.79 hues |
| `compose:hall-8` moved to `hall-8-row` | `facts.tsx` | Composed bare, the widest course passed only because no card lay on it |

Result (`fx7/screens.log`, the 20 screens in `art-runs/yard-delve/final/print/screens/`, build b64c7870c37e): 0 of 20
out. The figure band is 10.5 to 11.6% at 1024 (line 12.1%), 8.6 to 10.1% at 1280 (11.4%), 9.1 to 10.4% at 1440 (11.2%),
7.8 to 9.0% at 1920 (10.5%) and 7.9 to 8.9% at 2560 (10.7%). Hues are 4.06 to 5.24 (least 3.83). Red plus orange is 0.0
to 0.1% and near-black 0.1 to 0.2%.

## The findings

| Finding | Fix | Test (fails without the fix) |
|---|---|---|
| Rules 1: foe hovers built from fragments | Every part of a move is a whole sentence: "Spear: it hits you 2 times for 14. These hits pass your walls." A just-in foe: "After that it uses Bite. It hits you for 14." | rendered "says each part of a move with a verb, and two hits are never 'this hit'"; fight "says what a status does on the intent that brings it" |
| Rules 2: an arrival's coming move only in a hover | A lit foe just in draws the wait chip, then its next move's chips, each saying it waits first. A hidden one draws the wait chip alone | rendered "says on its intent that it does nothing when the foes act, and no tag says it acts then" |
| Rules 3: the wall chip says it mends once a Work | "Each time it fires after it is built, it gains health." The card's words are the gameplay lane's: ask `T7-wall-mend-words` | rendered "says it gains health each time it fires after it is built, never once a Work" |
| Rules 4: a foe that falls first wears "Loses its move" | Its own glyph, "Comes to nothing" (`void`) | fight "shows a move that will do nothing as its own chip with its reason, never a hit of 0 and never a lost move" |
| Rules 5: Rubble shows a width | A card the course never lays shows none | rendered "shows no width on its face" |
| Screen 2: the discard drawer never shows a card | A pile opens its drawer only while it holds a card; empty, it is a count | rendered "is a count with no drawer while it is empty, as it is at every turn after the first Work" |
| Screen 3: the boss warning in the smallest type, away from the forge | The next fight's line is in the page's size; the forge's own line says "Raise a card with ore now, before the next fight starts." | rendered "names that fight, and says to use the forge first while it offers a raise" |
| Screen 4: no card can be laid by keyboard | A hand card takes focus; Enter or Space picks it up, and focus goes to the first block that takes it, which Enter lays | rendered "lets a hand card take focus and be picked up, and then every block that takes it is a button" |
| First-timer F1: the falling mark went away while a dark foe could kill | Wren's tag stays while a foe in the dark will act, with the unread mark: "Then the foes act. You can't see what the one in the dark will do, and it can hit you." | rendered "says a foe in the dark can still hit her, and says nothing of it with none" |
| F2: the Pail's stone not shown during the Work | From the stone's fire on, the foe it robs wears the lost-move chip | rendered "robs the foe of its move from the fire on, as its tag before Work said" |
| F3: ore dug shown nowhere | The run bar shows "+3" beside the seam's metal, dashed, with its words | rendered "shows on the run bar what this fight has dug, paid when it is won" |
| F4: Guard never explained | Wren's tag: "68 health left, and 6 Guard." and what Guard does; a card that gives Guard says it too | rendered "says what Guard does, and never 'left' of Guard she did not have" |
| F5: forge offers do not say their cost | The hover opens with "It costs 3 bluesilver ore."; with Names on, Tier and Ore are named | rendered "says what it costs in its hover, and names its glyphs with Names on" |
| F6: the run page's fights are three identical icons | Each fight's cell shows its first foe's picture | rendered "shows in each fight's cell the foe that waits there" |
| F7: the act's boss starts like any fight | Its opening reads "Act one's last fight" over its name | rendered "names a boss as its fight opens" |
| F8: "Salt-Eels starts as soon as you take a card or skip." | "Act two starts…", "The Great Tor, the last fight of this act, starts…", or "The next fight starts…" | rendered "names that fight, and says to use the forge first while it offers a raise" |

The band's tests: look "draws a plate on the night band with no box…", "draws the run bar in the hand band's muted
night…"; rendered "draws a laid card's window on the card's own paper…", "meets the hand's band by its tone…", "draws a
fire mark only where the row changes a card…", "draws everything on a plate in the plate's ink…", "compose the Hall's
widest course with its cards laid…".

Each fix was mutated out in turn and its test failed: 27 of 27 (`fx7/mutate.py`, `fx7/mutate.log`). The client's tests:
268 pass (250 before). `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.

## The loops and the gate, on one build

- `pnpm gfx --game delve` (`fx7/gfx.log`): green. 52 frames, 64 pictures, 0 failing; facts 260 pages; 24 of 24 plants.
- `YARD_GFX_PORT=4997 pnpm gfx:input --game delve` (`fx7/gfx-input.log`): green, 20 of 20. The resize sweep passes, and
  `play.spec` played listed seed 11 from the title to the ending.
- `pnpm yard check --stage T7 --game delve --runs fx7/runs` (`fx7/gate.log`): every gate passes on 260 pages, and so do
  `art.screens` (band, 20 of 20), `screen.covered` and `screen.words-at-rest`. The most words at rest on a fight are 20
  against 30. `words.cold-read-list` examined 0.
- `node harness/readers/stage.ts --game delve --question words` (`fx7/coldread.log`), run last: 193 lines on the route,
  no reader seated. All four readers pass the 66-word speech plant, as in round 6.
- I looked at the fight, the Fell with a told arrival, the Salt, the Tor, the reward and the run page at 1024 and 1440
  (`fx7/look/`). I did not play whole runs by mouse.

## Asks filed

- To the gameplay lane: `T7-wall-mend-words` (the wall cards' words say they mend at each later Work).
- To the harness: `T7-screens-stamp` (for `T7-screens-build`: compare the screens with the tree by their pictures, or by
  a build hash without its commit stamp).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Plates are the night's ink with paper words | Paper plates | Band: about 2 points at 1024 | `plate` tokens in `skin.tsx` |
| Statuses and the after tag on a plate have no chip frame; the after tag keeps its arrow | Dashed white chips | 0.3 to 0.4 points at 1024 | `ON_PLATE` and `AfterTag` in `fight.tsx` |
| A laid card's window is on the card's paper | The night window, as in the hand | 1 point at 1024 | `LAID_WINDOW` in `course.tsx` |
| A fire mark only where the row raises a card or fires it again | A mark over every block | The face already shows its tier; 0.4 points | `marksShown` in `table.tsx` |
| The run bar is the band's muted night | The keyline's blue | The Hall boss screen's hues | `BAR_INK` in `bar.tsx` |
| The Hall boss screen is composed with its course laid | Composed bare | Looker-screen 1 | the `compose:hall-8` tag in `facts.tsx` |
| A lit foe just in shows the wait chip, then its next move; a hidden one only the wait chip | One chip, with the move in words (round 6) | Rule 2.10; the shell draws the unread stamp or chips, never both | `intentOf` in `table.tsx` |
| A move that comes to nothing has its own glyph | The lost-move chip | Looker-rules 4 | `void` in `glyphs.tsx` |
| An empty pile is a count, not a control | Remove the discard pile | A count of 0 is true | `open` in `Pile`, `fight.tsx` |
| Keyboard: Tab and Enter, focus to the first block | Number keys with keycaps | Smallest change that lays a card by keyboard | `HandCard` in `fight.tsx` |
| Wren's tag shows whenever a foe in the dark will act | Only when she is low | Nothing knows a hidden hit's size | `darkActing` in `fight.tsx` |
| Ore dug is on the run bar | On the seam's chip | A chip on the course adds to the band | `dugNow` in `bar.tsx` |
| Ordinary fights still open with no name card | Name every fight at its opening | The reward names the next fight; only the boss needed it | `openingOf` in `slice.tsx` |
| A fight's cell shows its first foe's picture | A glyph by kind | Looker-first-timer F6 | `FoeStamp` in `grid.tsx` |
| `useGlide` stays in `fight.tsx` | Remove it (LN39 (2)) | Round 6's choice; no harm seen | delete `useGlide` |

## Open, worst first

1. **The cold read seats no reader** (worst 2). Waits on `T7-cold-read-seat`.
2. **A tooltip opens by itself when a fight opens** (worst 2). Waits on `T7-tip-on-open`.
3. **12 of 65 figures lose their outline on their ground** in the composed screens (worst 1). This is the art check's
   outline part, which `art.screens` does not gate. I left it because LN48 sends the figures to a new look at the
   style stage.
4. **Walked foes show no numbers for 0.15 to 0.22 s after rest** (worst 1). Waits on `T7-rest-walk`.
5. **A laid card two or three blocks wide has the smallest words** (worst 1). Waits on `T7-wide-card-words`.
6. **With Names on, card names are 6.82 px** (worst 1). Waits on `T7-names-card-size`.
7. **`art.screens` can measure screens of another tree** (worst 1). Waits on `T7-screens-build`, `T7-screens-stamp`.
8. **The forge raises two cards in one visit** (worst 1). Waits on `T7-forge-one-piece`.
9. **With Names on, the unread stamp prints no name** (worst 1). Waits on `T7-unread-name`.
10. **At Lively a hard knock can carry Wren past the edge** (worst 1). Waits on `T7-knock-edge`.
11. **The wall cards' words say they mend once a Work** (worst 1). Waits on `T7-wall-mend-words`.
12. **The hand card's words say a too-soft Pick digs, and the Lampstone names the Fell** (worst 1). Waits on
    `T7-dig-words`, `T7-lamp-place`.
13. **Struck Lode's face is five glyph groups** (worst 1). Waits on `T7-spike-words`.

## Left

- Routed to the harness, still open: `T7-narrate-felled`, `T7-undo-start`, `T7-shield-digits`, `T7-fall-cut`.
- Routed to the gameplay lane (LN40): `T7-lamp-words`, `T7-sleep-words`, `T7-variant-titles`, `T7-prop-on-fell`; the
  ending panels for the one-line ending.
- The run layer is A1's (LN28, LN46): the run page with one choice, the live line's "day", "lead" and "goes cold", gold
  with no use, and the harder way marked with what it pays.
- LN48 redoes the theme and the look at the style stage; the slice reads it when it goes round again.
- The stoned foe's figure does not look like stone during the Work. Its chip now says its move is lost.
- Whether a foe of stone snaps back (looker-rules, Left) is for the mechanic's rule 2.8.
- `pnpm game --game delve` was not run: no file the client imports from the gameplay lane changed.

## Late notes

I read LN1 to LN41 at the start. LN42 and LN43 were there too. LN44 to LN48 were added while I worked, and I read each.
My last read found 48 rows.

- Taken: LN7 (no name or picture of Minecraft's; the new glyph is drawn in code), LN9 (red plus orange 0.0 to 0.1% and
  near-black 0.1 to 0.2% on the 20 screens; the new ink and glyph are the packet's blues), LN25 (`marks` and `opening`
  unchanged), LN31 (a card's width on its face, none on a card never laid; flags on the intent; cards laid by gesture
  and now by keyboard; no open ask to graphics), LN33 (the intro unchanged; `screen.text-size` and
  `screen.hand-veiled` pass), LN34 (every new line a whole sentence a person would say; the foes' words rewritten; the
  cold read ran last and seated no reader), LN37 (items 1 to 5 hold; `pnpm gfx` ran before the gate), LN39 (item 1
  holds; item 2 `useGlide` kept, see Decisions; item 3 the gate remade records of this tree; item 4 I looked at the hand
  and the course at 1024 and 1440 before measuring the band).
- Not mine: LN42 and LN43 (A2: I added no Undo button and kept hidden intents; Wren's tag now says the dark can hit),
  LN44 (A3), LN45 (A4), LN46 (A1), LN47 (G1), LN48 (T6). Every other row is placed at another stage (T0 to T6, T8, A1
  to A4, G3) or is about the first game (LN5).

## What was done, and what is open

Done: the band brought in on all 20 composed screens; every finding in delve's client fixed, each with the test named
above; both loops, the composed screens and the gate on one build; the cold read run last; two asks filed. Open: the
cold read, the tooltip on a fight's open, the figures' outlines, and ten worst-1 items that wait on asks.
