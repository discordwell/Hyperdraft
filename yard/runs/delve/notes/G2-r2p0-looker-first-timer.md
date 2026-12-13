# G2 r2 p0 looker-first-timer: notes

- Lane: yard-trunk-lanes/words (branch yard/delve/G2). Scratch: yard-trunk-lanes/delve/scratch/G2/r2/p0/looker-first-timer/
- Late notes read at start: LN1..LN191 (146 rows). LN191 is new for this round: lookers play the merged build whole (fit, tooltips closing with anchor, recorded-run rule).
- Read: r1 p1 looker-first-timer report (F1-F12) and r1 p1 fixer report (24 fixed, 7 asks to harness).
- Gate G2.json at 19:11Z: no blocking, no refused.

## 19:40Z play so far (Hard, 1440x900, seed 9101, build be5a05be copied to scratch/build, server port 4941)
- Title, new run, 3-picture intro, first choice (took Raise the Fold), Wolves at the Door turn 1-2 by my own mouse (lay, lift, relay, Work), bot finished. Reward + forge (raised Fold), took Sledge. Run page. Trader: bought Cairn.
- Candidate findings:
  - Forge tiles: Drystone Wall and Raise the Fold draw the same glyph at rest (reward page and run page forge panel). Mattock's tile glyph is a pentagon like the ore glyph.
  - After a raise on the reward page, the "+15 gold +4 ore" marks leave the heading; the raised card's tile jumps to first place.
  - Trader after a purchase: the bought Cairn stays in her stock at full colour with its price; only its tooltip says "Sold." Heading becomes "Taking a card out of your deck costs 75 gold." while no removal is offered (gold 39).
  - Map key order changed between visits (open ask G2-map-key-order): still there.
  - Forge panel shows 6 tiles; Cairn, Lampstone not among them (check whether they can be raised).
- Late notes re-read at 19:40Z: LN1..LN191, no new rows.

## 20:20Z
- Hard run seed 9101 lost at The Ice Cave (row 3, harder fight) from 70/70: the Thaw fell, then the Fold's noise kept waking heavier wolves (16,21,26,30,35 health, Rise 2..8) until Wren died. Ending names THE ICE CAVE and 1 · 3 (r1 F1 fixed). Balance, not this lane: one line.
- Driver bug fixed: panels() clicked through the ending into a new run. Patched to stop at the ending.
- Run 2: Regular 1024x768 seed 9203, took Temper; bot plays with a shot before every Work.
- Seen at 1024: peek of Lampstone shows a tier-2 face the forge never makes (Lampstone reads no tier, forge.ts raisable). This run drawer shows only the depth (asks open). Settings: chosen option drawn white, unchosen yellow.
- Late notes re-read 20:20Z: 146 rows, LN191 last. No new rows.

## 21:05Z
- Run 2 (Regular, 1024x768, seed 9203, took Temper; bot fought, chose) WON the whole run: Act 1 boss Great Tor, Act 2 Mason, Act 3 King at 3·7. Shots g-*, dumps g-*.
- Scenes now draw the cast (r1 F3 fixed). Ending names the fight (r1 F1 fixed). Bench heading "Take a card." (F4 fixed). Trader removal ring (F2 fixed). Depth chip 0 explained (F11 fixed).
- New candidates:
  - Reload during the won run's ending: the title has no Continue; the ending panels and summary are gone (h00-title-at-ending.png). Shell save at game over.
  - Act 3 seam scene "By morning your house had no roof." drawn over the house standing whole in daylight (sheet-225.png panel 3-4).
  - "Last fight: The King" on the bench page reads as the fight before (g-267-reward.png).
  - Act 3 forge: heading "A raise here takes 6 roots-metal ore." while the Brace tile costs 3 bluesilver, which Act 3 cannot dig (g-266-run.png).
  - Mattock's picture is the ore glyph (crop-mattock-ore.png).
  - Act 2 seam: "Then I'm going down his stair." (Wren's) drawn as narration: G2-scene-narrated, open.
- Batch 13 running: replay run 2 to the ending at instant speed, walk the ending panels, then Names on/off card measures at 1024 and 1280 on frames.
- Late notes re-read 21:05Z: 146 rows, no new.

## 21:40Z
- Batch 13 done: replayed run 2 to the won ending (282 keys), walked 6 ending panels + summary. All 6 panels one picture; lines name the horn, the lamp-thief's sack, the last block: none drawn. Summary counts 2·3·7 with tooltips.
- Reload at the ending: shell store.ts readSave drops an ended run (ask T7-title-pages premise: "its only control goes back to the title"), so a won run's panels are lost on reload.
- Names-on measure in batch 13 was void: loading a frame resets the Names setting. Batch 15 redoes it: toggle Names after each frame.
- Act 2/3 forge: a short raise quotes the cheapest metal (bluesilver) though the act digs lake-iron/roots-metal; the reward page with enough ore prices the same raise in lake-iron (g-121-run vs g-119-reward). B5.29-page-says.
- "Last fight: X" under "You won the fight." (frame reward-boss, live g-76-reward) reads as the fight just won.
- Batch 14 running: Hard 1440 seed 9107, Drive Home, tooltip-close checks, resize sweep (fine: j04-j07), then tour.
- Late notes 21:40Z: 146 rows, no new.

## 22:05Z
- Batch 14 (Hard 1440 seed 9107, Drive Home, route trader>rest>bench>fight): tooltip closed after taking a reward card and after laying a hovered hand card; resize 1024/1280/1920/1440 kept the laid card, no blank. Trader removal by mouse: gone card faded with out glyph, page then has no heading. Lost at the Great Tor (1·7) on Hard.
- Batch 15: Names on toggled per frame. 1024 and 1280: pictures cut to 2 px (Drive Home, Temper, Set a Prop, Raise the Fold), 9-11 px (Hone, Cairn, Sledge, Mattock, Chisel), about half (Drystone Wall, Swing Through, Burst the Vein, laid cards). No face past its box (max 0 px).
- Settings tooltip stays open after Escape closes the drawer (focus returns to the button), covering the right foe's intent at 1024 (n-names-faces@1024.png).
- Card frames drawn in their metal (Act 3 hand: lake-iron green, roots-metal pink): LN121 holds.
- Late notes 22:05Z: 146 rows, LN191 last. Writing the report.
- Final late-notes read 21:22Z: 146 rows, LN191 last. Report written.
