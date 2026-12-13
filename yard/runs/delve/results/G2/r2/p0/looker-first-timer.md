# G2 r2 p0: looker, first-timer

Stage G2 (screens on fixtures) of `delve`, round 2. Lens: a first-time player who has read nothing: what is unclear,
what is hidden. I changed no code. Paths are from the graphics lane's `yard/` folder (`yard-trunk-lanes/words`, branch
`yard/delve/G2`, head `be5a05be4`, the merge of the trunk into the lane). `sc/` is my scratch folder,
`yard-trunk-lanes/delve/scratch/G2/r2/p0/looker-first-timer/`: pictures in `sc/shots/`, page dumps in `sc/dumps/`, batch
logs in `sc/logs/`, the run logs the page recorded in `sc/runlogs/`.

**In one line.** The merged build plays whole: a Regular run went from the first morning through all three acts to the
won ending, the fight reads by eye, and the shell's three changes (the card fit, tooltips that close with their anchor,
recorded runs) hold in play. A newcomer is misled in four places: the forge quotes a metal the act cannot dig, a reload
during the won ending loses it, "Last fight:" under "You won the fight." reads as the fight just won, and with Names on
most card pictures are cut to a strip or gone.

## What I played

The build `packages/shell/dist/delve` (`be5a05be`, clean, built after the merge). I played a copy in `sc/build`, served by
`tools/play-server/serve.ts` with its run logs in `sc/runlogs`. One headless Chromium, driven by mouse (`sc/tools/drive.ts`),
holding the machine's browser slot one batch at a time. Every action was a real gesture: a drag of a card onto a block or
a click. Where I handed play to the sim's expert, it chose from a copy of the run stepped in time with the page, and the
page still took each key by mouse (`__yard.gesture`).

- **Hard, 1440x900, seed 9101.** Title, new run, the three-picture intro, the first choice (Raise the Fold). Wolves at the
  Door turns 1 and 2 by my own hand: four lays, a lift, a lay again, Work with a burst of pictures, then a Lampstone and a
  Pick. The reward with a raise at the forge (the Fold to bluesilver), Sledge taken, the run page, the trader (bought a
  Cairn), the Ice Cave (harder). Lost in the Ice Cave at 1 · 3.
- **Regular, 1024x768, seed 9203.** The first choice (Temper), the draw pile, This run and Settings drawers, the peek of a
  Lampstone, then the expert's play and choices with a picture before every Work: Act 1 to the Great Tor, Act 2 to the
  Mason, Act 3 to the King. **Won.** Then the same keys replayed to the ending, and its six panels, the summary and the
  title walked by mouse.
- **Hard, 1440x900, seed 9107.** The first choice (Drive Home), the tooltip checks below, a resize sweep with a card laid
  (1024x768, 1280x720, 1920x1080, back to 1440x900), then a route I set (trader, rest, bench, fight; take the first card):
  a removal at the trader by mouse, the rest, and the Great Tor. Lost at 1 · 7.
- **Names on, frames on the live page** (`__yard.frames()`, `loadSave`, `place`), 15 frames at 1024x768 and at 1280x720:
  each frame read with Names off and with Names turned on in Settings by mouse (loading a frame resets the setting, so it
  was turned on after each load). Card faces measured in `sc/logs/s15.log`.

## Findings

Worst runs from 1 to 4, higher is worse. No finding stops a player from going on.

### F1. A raise the ore does not reach quotes a metal the act cannot dig (worst 2)

- **Where.** Act 2's run page, Regular at 1024 (`g-121-run.png`). The forge's heading says "A raise here takes 4 lake-iron
  ore." Three of its four tiles show "3" by a grey ore glyph. Their tooltips say "Forge Chisel to bluesilver. You need 3
  more bluesilver ore for it. It costs 3 bluesilver ore." Act 2's seam gives lake-iron; the bar shows only lake-iron.
- **What the engine does.** On the reward page just before it, holding 6 lake-iron, the same raise was offered as "Forge
  Chisel to bluesilver. It costs 4 lake-iron ore." (`g-119-reward.png`, dump `g-119-reward.json`). So the run page tells
  the player to find ore they cannot dig, for a raise that costs ore they are digging.
- **Act 3 again.** "A raise here takes 6 roots-metal ore." over a Brace tile at "3" bluesilver (`g-266-run.png`,
  `g-267-reward.png`).
- **Rule.** `B5.29-page-says`: what a page says an action costs is what the engine's step does. `screens.json`, Crafting
  table: the forge "says what is missing". LN34: a newcomer understands it cold.
- **Cause.** `client/views.tsx` `ShortTile` quotes the raise's cheapest metal path (`raise.ore`), not the metal the engine
  will charge (`mechanics/course/forge.ts` `payWith`: the lowest metal past the tier that the pack holds a price of).
  `forgeLine` names only the top metal.
- **Regression test.** In Act 2 holding 2 lake-iron and no bluesilver, the Chisel's short tile says it needs 2 more
  lake-iron (4 in all), the price the reward page charges once the ore is held.

### F2. Reloading during a won run's ending loses the ending (worst 2)

- **Where.** The won Regular run at 1024, on the first ending panel ("You climb back up to his door with the keystone.").
  Reloading the page shows the title with New run and Settings and no Continue (`h00-title-at-ending.png`). The six
  panels, the summary and the credits cannot be reached again.
- **Cause.** The shell drops a run that has ended (`packages/shell/src/app/store.ts` `readSave`: "A run that has ended is
  not offered: CONTINUE would open its last page, whose only control goes back to the title"). That premise holds for a
  lost run. A won run's last pages are six panels and a summary.
- **Owner.** The shell is the harness lane's: an ask to `harness` on `packages/shell/src/app/store.ts`. Not filed by me.
- **Regression test.** A save that stands on a won run's ending panel, read by the title, offers Continue, and Continue
  opens that panel.

### F3. "Last fight:" reads as the fight before (worst 1)

- **Where.** The frame `reward-boss` at 1280: "YOU WON THE FIGHT." over "Last fight: The Great Tor" (`n-reward-boss@1280x720.png`).
  Live: the bench before each boss, "TAKE A CARD. Last fight: The Great Tor" (`g-76-reward`) and "Last fight: The King"
  (`g-267-reward.png`).
- **Why.** Under a fight just won, "last fight" reads as that fight. The words mean the act's final fight, which comes
  next. Only the tooltip says so ("The last fight of this act. It starts as soon as you take a card or skip.").
- **Cause.** `client/views.tsx` `nextWords`.
- **Rule.** WORDS.md (LN34): understood cold.
- **Regression test.** The line on a reward page before an act's boss names the boss with words that cannot be read as
  the fight just won.

### F4. With Names on, most card pictures are cut to a strip or gone (worst 1; LN191 item 2)

Measured on 15 frames at each size, Names off against Names on, the height of each face's picture window
(`sc/logs/s15.log`; pictures `n-<frame>@1024.png`, `n-<frame>@1280.png`).

| Cut | 1024x768 (hand face 96x134) | 1280x720 (hand face 90x126) |
|---|---|---|
| To 2 px, nothing drawn | Drive Home, Temper, Raise the Fold (`names-faces`), Set a Prop (`hall-8-row`); was 43 px (Fold 32) | the same four; was 40 px (Fold 30) |
| To 9 to 11 px, no glyph drawn, art cut to a strip | Hone, Cairn, Sledge (`names-faces`), Mattock (`fight`), Chisel (`fight-hard`); was 43 px. Laid on blocks: Chisel (`salt-mason`), Set a Prop (`hall-8-row`); was 41 px | Hone, Cairn, Sledge, Mattock; was 40 px. Laid: Chisel (`salt-mason`) |
| To about half (18 to 22 px) | Drystone Wall (`fight`), Burst the Vein, Swing Through; laid Drive Home, Drystone Wall, Mattock | Drystone Wall, Swing Through, Burst the Vein; laid Mattock |

- No face stands past its box at either size (the largest overhang read is 0 px), so the trunk's fit holds.
- **Cause.** The names, not their length: each glyph gets a name under it ("Width", "Tier", "Hit", "Stands", "Spike",
  "Worked edge"), and a face with five or six glyphs stacks them in lines that take the picture's height
  (`n-names-faces@1024.png`: Temper and Raise the Fold run their names after the glyphs, one per line).
- **Mend.** At the face, as LN191 says: fewer names on a narrow face (the width and tier glyphs that every card carries
  are the first to drop), or none where they cannot stand, and keep the picture whole.
- **Regression test.** With Names on at 1024x768 and 1280x720, every hand face in `names-faces` keeps a picture window of at
  least half its Names-off height.

### F5. The Mattock's picture is the ore glyph (worst 1)

- **Where.** Every Mattock face (hand, deck drawer, trader) and its forge tile (`crop-mattock-ore.png`, from
  `g-28-reward.png`). The tile reads "ore, tier 2, ore 3". A newcomer reads the Mattock as a card about ore, and its tile
  as a lump of ore for sale.
- **Regression test.** The Mattock's picture is not the glyph the page uses for ore.

### F6. The forge draws Drystone Wall and Raise the Fold with one picture (worst 1)

- **Where.** The forge's tiles after Wolves at the Door, at 1440 (`crop-forge-tiles.png`, from `d90-after-fight1.png`),
  and the run page's forge panel. The two tiles are the same stack of blocks, "2" and "3", side by side. In the hand they
  differ (the wall's picture against the Fold's glyph). The tooltip is the only way to tell which wall a tile raises.
- **Regression test.** No two tiles of one forge row draw the same picture for different cards.

### F7. A card bought from the trader still looks like stock (worst 1)

- **Where.** Hard at 1440 after buying the Cairn (`e04-trader-bought.png`). The Cairn stands in her row at full colour
  with "75" under it, faded as the two cards the gold no longer reaches are. Only its tooltip says "Sold.". The deck went
  from 13 to 14 with no word or mark of what came in.
- **Cause.** `client/views.tsx` `TradeCard` draws a sold card as an unbought one and fades only its price.
- **Regression test.** A card bought on this visit is marked at rest as bought, apart from a card the gold does not reach.

### F8. "Right-click it to see it raised" on cards the forge never raises (worst 1)

- **Where.** The Lampstone's and the Cairn's tooltips (dumps `c08-after-work.json`, `e03-trader.json`). Right-clicking the
  Lampstone at 1024 shows a "raised" face that differs from it only by the tier number (`g03-peek-first.png`). The forge
  never offers either card (`mechanics/course/forge.ts` `raisable`: a card whose words do not change a tier up), and no
  forge row of three runs showed them.
- **Why.** A newcomer is told the card can be raised and goes looking for its raise.
- **Regression test.** A card the forge cannot raise offers no raised face and no line about one.

### F9. The pictures of the act's seam and of the won ending do not show what their lines say (worst 1)

- **Where.** Act 3's opening, live at 1024 (`sheet-225.png`): "That night his things came up through the open door. By
  morning your house had no roof." over the house whole, roof on, by day. The won ending (`sheet-end.png`): six panels
  on one picture while the lines name the keystone set in the door, the mortar, the last block on the roof, "his horn"
  over the door and "the thief's sack of lights" in the rafters. None of these is drawn.
- **Rule.** `B5.14-scene-shown`: a scene is drawn on the screen, its picture and its lines.
- **Cause.** These are stand-ins drawn from the place's plate and the cast (`client/art.tsx` `sceneStandIn`). The scenes'
  own pictures are the art stages'. If they stay stand-ins, an ask to `gameplay` (G2-piece-lines' kin) or to the art
  stage names them.

### F10. The reward page drops what the fight paid once a card is raised (worst 1)

- **Where.** Hard at 1440 after Wolves at the Door: "YOU WON THE FIGHT. +15 gold +4 ore" (`d90-after-fight1.png`). After
  one raise at the forge on the same page, the heading reads only "YOU WON THE FIGHT." and the raised Fold's tile jumps
  from fifth place to first (`d91-after-raise.png`).
- **Regression test.** A raise on a reward page leaves the fight's gold and ore marks and the tiles' order as they were.

### F11. The Settings tooltip stays over the stage after Escape closes the drawer (worst 1)

- **Where.** Frames at 1024 with Names turned on by mouse, then Escape (`n-fight@1024.png`, `n-names-faces@1024.png`).
  Focus goes back to the Settings button, its tooltip opens and stays after the mouse leaves, and in `names-faces` it
  covers the third foe's intent.
- **Owner.** The shell's tooltip (`packages/shell/src/ui/Tip.tsx`): an ask to `harness`, not filed by me.

## Seen again, waiting on filed asks

- A line Wren speaks in a scene is drawn as narration: "I can hear it breathing." (the Great Tor) and "Then I'm going down
  his stair." (Act 2's opening, `sheet-a2.png`). Ask G2-scene-narrated.
- The map's key changes order between visits: "Fight Bench Trader Hard fight Rest Boss", then "Fight Hard fight Bench
  Rest Boss Trader" in one run (`e01-after-reward.png`, `e05-run2.png`). Ask G2-map-key-order.
- This run's drawer holds only the depth the bar already shows (`g05-this-run.png`). Asks G2-run-counts, G2-dug-count.
- After a removal with too little gold left, the trader's page has no words and one way on, Leave (`k-30-service-pick.png`).
  Ask G2-fence-one-way.

## Seen, owned by another lane

- Hard, Act 1: the expert lost the Ice Cave from 70 of 70 health. The Thaw fell, then the Fold's noise woke wolves of 16,
  21, 26, 30 and 35 health with Rise 2 to 8 until Wren fell (`sc/runlogs/report/*.turns.md`). The owner's ruling (LN43) is
  that a blind first run on Hard loses, so this is the A stages' reading, not a G2 defect.

## What reads well

- **The shell's changes hold in play.** A tooltip open on a reward card is gone once the card is taken; one open on a hand
  card is gone once it is dragged onto a block (`sc/logs/s14.log`). No face stands past its box with Names on or off at
  1024 and 1280. The run logs were written as I played, and Settings says how to stop them.
- **The resize sweep.** With a card laid, the fight went from 1440 to 1024, 1280, 1920 and back with the card kept on its
  block and nothing blank (`sheet-resize.png`).
- **Round 1's fixes hold live.** The ending names the fight that took Wren ("THE ICE CAVE", "THE GREAT TOR"); scenes draw
  Marl, the rocks, the Tor, the Mason and the King; the bench says "Take a card."; the trader's removal row has its ring
  and the card taken out stays faded with its mark; the reward names its gold and ore; a peek stands raised off the course;
  the depth chip's 0 is explained.
- **The fight.** Wren steps in to strike, a wolf flashes when hit, foes step in to attack (`c07-work-sheet.png`). Every
  control I hovered on every page had a tooltip. Each plate chip says what it means ("Snaps back 6", "In the dim
  starlight", "Ravenous"), and each foe's hover gives its moves in order. Frozen blocks wear frost and a chip.
- **The run page.** Every stop ahead shows its kind, the harder way its "Harder +3" and its pay, and ways not taken fade.
  A rest goes straight on to the next fight. Act 3's keepers count says what it is ("Keepers beaten, 0 of 4").

## Done, and open

**Done.** Three live runs by mouse: two on Hard at 1440x900, lost in Act 1, and one on Regular at 1024x768, won through all
three acts to the ending and the title. Names on measured on 15 frames at 1024x768 and 1280x720 (LN191 item 2). Findings F1
to F11 above. Browser and server closed.

**Open.** Every finding above is open for the fixer. F2 and F11 are the shell's and need asks to `harness`, which I did not
file (my paths are the report and my notes). LN191 item 1 (reading `pnpm gfx:input`'s `fill.spec` and `names.spec` on the
merged lane) is the fixer's; I did not run it.
