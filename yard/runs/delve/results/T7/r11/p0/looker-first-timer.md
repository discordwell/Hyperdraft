# T7 r11 p0: looker, first-timer

Stage T7 (the slice) of `delve` (*The King Below*), round 11. Lens: a first-time player who has read nothing: what is
unclear, what is hidden. I fixed nothing. Paths are from the graphics lane's `yard/` folder (`yard-trunk-lanes/words`,
branch `yard/delve/T7`, head `ceee15e20`). `sc/` is my scratch folder, the one
`pnpm yard stage scratch T7 --game delve --round r11 --part p0 --seat looker-first-timer` prints
(`yard-trunk-lanes/delve/scratch/T7/r11/p0/looker-first-timer/`). Pictures are in `sc/shots/`.

**In one line.** The fight teaches itself: the forecast says what the row's order does, what a Work will wake, and when
the foes' hits will drop you, before you press Work. What a newcomer trips on is the look around it. Half the foes are
flat stand-ins beside voxel figures. Act 2's run page is half a blank panel. The run page still shows only the next row.

## What I played

I played the lane's built client, `packages/shell/dist/delve` (commit `7c811562`, contentHash `f0da7b7fc78dcf01`). Since
then the lane changed only a type in `packages/core/src/mechanic.ts`, so the client is the same. I played a copy in
`sc/build`, served by `node tools/play-server/serve.ts --dir sc/build --game delve --logs sc/logs`. One headless
Chromium was driven by mouse through `sc/tools/driver.mjs`: drags, presses to lift, and hovers on every mark I met.

- **Hard, 1440x900, motion on.** The title, the three intro screens, and Act 1 whole:
  - Wolves at the Door (7 Works), Walking Rocks, The Ice Cave (the harder one), Bear in the Hill, Three Wolves, and The
    Great Tor in 3 Works.
  - Then Act 2: Out of the Lake, The Thing in the Lake (the harder one), Crawlers, Watch on the Shelf and The
    Shell-Beast.
  - I lost at The Mason. I took Read the Grain, False Dawn, Muffle, Temper, Hone, Light the Room, Sledge, Swing Through,
    Drystone Wall and Read the Grain, and forged six cards.
- **Regular, 1024x768, Names on, motion off.** I won one fight and reached the run page. I did a resize sweep with a card
  held, at 1280, 1920, 800, 2560, 1440 and 1024. I opened the deck view, and laid a card on a taken block to see the
  refusal.
- **Recorded.** All 3 runs replay through delve's engine to their end rows: 221, 15 and 25 actions, with 0 refused.
  The command was `node packages/sim/bin/runlog.ts sc/logs --out sc/report`.
  - The 15-action Regular loss is my tool's fault, not the game's. My auto-player laid one card a Work. Nothing in this
    report comes from it.

## Findings

Worst runs from 1 to 4, higher is worse. Each finding says where it shows and how to see it again.

### F1. Half the foes are flat pictures beside voxel figures (worst 2)

- **Where.** Every fight with one of these foes, at both sizes:
  - Walking Rocks' Risen Stone (`a30-rocks.png`) and Bear in the Hill's Woken Bear (`a51-bear.png`).
  - Every Lake Eel (`a72-act2.png`), the Lake Serpent (`a82-serpent.png`), the Stair Watches (`a98-watch.png`), the
    Coiled Shell-Beast (`a106-shell-laid.png`) and The Mason (`a108-mason.png`).
  - They stand beside a voxel Wren, voxel wolves, the Thaw, the Tor and the Crawlers.
- **What a newcomer sees.** Two games on one screen. In Act 2, five of the six kinds of foe I met are flat, and only the
  Crawlers are voxel. Act 2's boss is a flat picture of a man.
- **Rule.** LN48, the send-back this round follows: figures and the world are voxel-built. The slice text: "the figures
  the style stage kept, each with its idle, its attack and its hit". A picture the slice lacks is painted as one small
  batch, or drawn as a stand-in and listed in the report.
- **Evidence.** The build holds voxel pose sheets only for the player, the wolf, the Thaw, the Tor, the crawler, the
  household, Stowe and the smith (`sc/build/assets/char.*`). The image plan ends 2026-12-12 (LN22).
- **Regression test.** For every foe the slice's encounters can deal in Acts 1 and 2, the client's art table resolves
  `char.<id>.idle`, `.attack` and `.hit` to a painted key, or the foe is on the stop page's stand-in list.

### F2. Act 2's run page is half a blank panel, with the meadow's turf showing at the side (worst 2)

- **Where.** Hard, Act 2, every run page, at 1440x900 (`a81-act2-run.png`, `a90-act2-run2.png`).
  - The top 414 px is one flat colour.
  - At the right, beside the dig grid, the green turf of the meadow's section still shows (x 860 to 1180, y 450 to
    495).
  - Act 1's page draws the hill and the house there (`a28-run1.png`).
- **Rule.** `B5.27-run-page`: the run page is a map of its place, so a glance says where the player is.
- **Cause.** `client/grid.tsx` `RunSection` covers the meadow's section above the act's window (`data-section-cover`,
  height `win.y`). The section picture's turf runs lower than `win.y` at the right, so it shows below the cover. The
  code's own comment calls the cover a stand-in until the art run builds a section for each act.
- **Regression test.** On Act 2's run page at 1440x900 and 1024x768, the cover hides every row of the section picture
  above the grid's foot line outside the grid, so no meadow pixel shows beside the King's Stair.

### F3. The run page shows only the next row (worst 2, seen again)

- **Where.** Every run page on both difficulties (`a36-run2.png`, `a50-run3.png`, `b15-run-1024-names.png`).
  - Below the open ways, every cell is plain rock until the boss's figure at the bottom.
  - Hovering a cell below gives nothing.
  - On Regular, The Ice Cave sits in row 2 with no warning before it.
- **Rule.** `LN22`, the owner's golden rule, and `L20`. `screen.map-shows-ahead` examined 0 in the last gate: delve
  declares no map, so the gate passes without reading the page.
- **Waits on.** Ask **T7-map-ahead** (open, gameplay).

### F4. The harder fight's ore glyph shows the wrong metal (worst 1)

- **Where.** Act 2, The Thing in the Lake, on both the run page's way (`a81-act2-run.png`) and its reward
  (`a88-serp-won.png`).
  - The tag reads "+4" by the ore glyph, and its tooltip says "4 lake-iron ore".
  - The glyph is drawn in bluesilver's ink (fill `rgb(169, 196, 242)`). The top bar's lake-iron is green
    (`rgb(86, 172, 155)`).
  - A newcomer who has learnt the bar's two ores reads the tag as bluesilver.
- **Cause.** `client/views.tsx` `HarderTags` draws `<Tag glyph="ore">`, and `client/grid.tsx` draws
  `<Tag glyph={p.glyph}>` for the way's pay. Neither passes the metal's ink, which `client/bar.tsx` `metalInk` gives the
  bar.
- **Regression test.** For a harder fight that pays lake-iron, the way's and the reward's ore glyph fill equal
  `metalInk(lake-iron)`.

### F5. Temper's words are a paragraph, and "12 tiers up" names no metal (worst 1, seen again)

- **Where.** The reward after Bear in the Hill (`a55-reward-bear.png`): Temper's hover is 112 words. Raise the Fold
  (140) and Light the Room (75) are unchanged since round 9.
- **What a newcomer meets.**
  - "Fires 2 tiers up ... 6 if two are, 12 if three are". The game names five metals, so a newcomer cannot picture 12
    tiers.
  - The face's "+2/6/12" reads as damage.
  - In play, the forecast answers it clearly: "Fires at tier 15 (roots-metal +11)" (`a102-watch-t3-laid`). The card
    itself does not.
- **Rule.** `B5.21-words`, WORDS.md: far fewer words, the picture first.
- **Waits on.** Ask **T7-card-words-long** (open). This round the graphics lane holds `mechanics/course/**`, where the
  words are (`words.ts`).

### F6. A refused lay's line sits under the block's tooltip (worst 1)

- **Where.** At 1024x768 (`b13-two-lays.png`). I dropped the Lampstone on block 1, where a Drystone Wall was laid.
  - The block's tooltip "BLOCK 1 / Drystone Wall is already on block 1" opens over the refusal line.
  - Only "...ock 1" of the refusal line shows.
  - Both say the same thing, so nothing is lost, but two boxes stack.
- **Regression test.** When a lay is refused, the refusal line and the hovered block's tooltip do not overlap.

### F7. No act ends on a picture (worst 1, seen again)

- **Where.** After the Great Tor (`a70-act1-end.png`).
  - The page is the plain reward with "Act one is over. Act two starts as soon as you take a card or skip."
  - Act 2's title card then lies over its first fight (`a71-act2-open-0.png`).
  - The loss is one line on a flat page (`a115-ending.png`).
- **Rule.** LN47, `B5.14-scene-shown`.
- **Waits on.** Ask **T7-act-seam** (open, gameplay).

### F8. A light laid behind the blow that fells the front foe still silences nothing (worst 1, seen again)

- **Where.** Hard, Three Wolves, turn 1 (`a58-temper-laid.png`). The Lampstone was laid on block 4, after the Chisel and
  Pick that fell two wolves.
  - The middle wolf's night chip says "The light on your course won't do that."
  - The card still says a night thing in the dark "loses its next move when this light first reaches it".
  - The forecast is honest. The card's words are not.
- **Waits on.** Ask **T7-lamp-words** (open, gameplay).

## Round 9's findings, checked

| Round 9 | Now |
|---|---|
| F1 map ahead | Not met (F3 above). |
| F2 ways under Wren | **Fixed.** The ways sit in Wren's column and the columns beside it, and the rock at the sides is marked shut (`a50-run3.png`, `a56-after-bear.png`). |
| F3 harder pays nothing | **Fixed.** "Harder" with "+3" by the ore glyph on the way, and a tooltip: "Win it for 3 bluesilver ore on top of what you dig." The reward names it and the bar grows by it: 4 dug + 3 = 7 (`a36-run2.png`, `a48-ice-won.png`). The glyph's metal is F4. |
| F4 Drive Home's face | **Fixed.** "5/10/20" by the Cairn glyph matches its words (`a96-dh-reward.png`). |
| F5 long cards | Not met (F5 above). |
| F6 act end and heal | The heal is shown ("You get back 12 health."). The act's picture is not (F7). |
| F7 intro | Unchanged. The owner said "Intro is fine" (LN43), so it is dropped. |
| F8 light after the front foe falls | Not met (F8 above). |
| F9 names on the run page | **Fixed.** With Names on, a plain way says "Fight" and the harder one "Harder" (`b15-run-1024-names.png`). |

## What works for a first-timer

- **The forecast carries the turn.**
  - On Wren: "Foes snap back at you 2 times as the course fires" before a wall stands.
  - On each foe: "→8", "→11" with the lost-move mark.
  - "This Work wakes something" with the waking foe's health before a dig.
  - "Never fires. The fight is over before its turn to fire comes" on a card past the killing blow.
  - "Then the foes act, and their hits take 73, so you fall" before the Work that lost the run (`a113-mason-last`).
- **The intents say their flags.** "Batters walls", "Passes walls", "Rime: it freezes the last 2 free blocks", "Call
  the Watch: it calls one more in". The Rime made me plan the next turn's free block.
- **LN31's checklist holds.**
  - A card's width shows on its face: the Sledge wears three block glyphs and the Mattock two.
  - Several lays, then one Work.
  - A refused lay says why.
  - Covering the seam with a wall is said before the Work: "The ore stays under it."
- **Light the Room behaves as its words say.** Laid on block 1, it fired there, then stood beside the course with its
  number, and grew each Work (`a77-lake-t3.png`). LN87's fault did not show.
- **It is not dull.** The Temper road broke the game in the way LN73 welcomes: a Chisel at 74 and a Pick at 84 felled the
  Tor, and a Mattock hit for 270 on the Shelf. The Mason then turned it round. Call the Watch, and the eels my own digging
  woke, took me from 70 to 0 in four Works. Every step was told before it landed.
- **The look holds at size.** The voxel figures idle, step in and recoil. Resizing with a card held never scrolled,
  popped or blanked. Names on at 1024x768 fits the hand and the plates.

## Left

- **Seen again, each on an ask or another lane.**
  - The screen reader's line still says "HP", "gold" and "New lead: ... open until day 5". These are the chassis's and
    A1's (LN28, LN35, LN40).
  - The forge's panel "Raise a card with ore. A raise here takes 3 bluesilver ore." shows when nothing can be raised.
  - A forge visit raises a second card (ask T7-forge-one-piece).
  - On Act 2's page, the forge's line "A raise here takes 4 lake-iron ore" does not say that bluesilver ore still raises
    a stone card. The ore's own tooltip does say so.
- **A document disagreement.** It is not a defect a player meets, and it is in the gameplay lane's document.
  - `docs/yard/delve/mechanic/synthesis.md` says twice that Light the Room keeps its block for the fight: section 2's
    note and the LN99 bullet.
  - Its own rules table (the row "Light the Room is offered, and leaves its block"), the card's words and the game all
    move it beside the course after its first Work.
- **Not reached.** A won run, Act 3, the King, a pending choice, the Cairn and Drive Home in play, Struck Lode, Burst
  the Vein, and a forced one-way day on Hard (day 5 offered two ways on my run).
- **Not mine.** I filed no asks: my brief lets me write only this report and my notes. I ran no gate, no loop and no
  cold read, since those are the fixer's and the integrator's.
- **Closed.** My browser and play server are closed. The lane's tree is as I found it.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played a copy of the lane's built client (commit `7c811562`) | Rebuild at the lane's head `ceee15e20` first | The only change since is a type in core `mechanic.ts`. The copy names the build's contentHash, and no seat can rebuild it under me | Replay `sc/logs` against a fresh build with `pnpm sim:runlog` |
| I graded the flat stand-ins (F1) worst 2 and open | Leave them to G1 as a known stand-in list | LN48 is the send-back this round follows, and in Act 2 the boss and five of the six kinds of foe I met are flat | Move F1 to Left |
| I dropped round 9's F7 (the intro) | Keep it open | LN43: "Intro is fine" | Reopen it from round 9's report |
| I discarded the Regular loss my auto-player made | Report Regular's first fight as hard | The log shows one card laid a Work, which was my tool's bug. A second Regular run laid four a Work and won its first fight | Read `r-bf820e1a` in `sc/report` |
| I ran one headless Chromium with no browser lock | Wait for a browser slot | `slots.browsers` has no holder in code (ask T7-browser-slot, open) | Give lookers' browser work a lock |

## Late notes

I read LN1 to LN118 at the start, at each append to my notes, and before finishing. LN115 and LN116 are not in the
file. No row came while I worked.

## What was done, and what is open

**Done.** I played the slice by mouse at 1440x900 on Hard: the title, the intro, Act 1 whole, and Act 2 to a loss at its
boss. I played at 1024x768 on Regular with Names on and motion off: one fight won, the run page, the deck view, a
refused lay, and a resize sweep with a card held. All three recorded runs replay.

**Open.** F1 to F8 above, worst first, for the fixer and the lanes they name.
