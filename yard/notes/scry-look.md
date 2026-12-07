# Scry look: the one-panel scry, staged spends and the controls that move on, played as the owner would

2026-12-06, branch `yard-hub` at c7c9daf5. I changed no code. I built the client with
`YARD_ART_OUT=<main checkout>/art-runs/yard-noir/final/B` (458 real images, 0 stand-ins), served a copy of `dist/`,
and played it in Playwright's Chromium. All of it ran on Hard.

- **The scry deck.** I started a Hard run through the test hook (`load({newRun})`) and edited its save to add Canvass,
  Tip-Off, two Peepholes, Eyes Open, Stakeout, Paper Trail and the Pocket Loupe. I loaded it back with the hook's
  `loadSave`. With the Loupe, Peephole scries 3 and draws nothing, which is the owner's case. Snoop scries 4 and then
  draws 1. Every play, arrangement and DONE was a real click, drag, tap or key.
- **1440 by 900, mouse.** I ran the owner's case: Canvass with a window of 4, staged spends, a scry that runs out of
  draw pile, 10 cards (Canvass+ scrying 6 over a window of 4, without the Loupe) and Eyes Open's count. Then I checked
  the draw that follows.
- **1024 by 768, touch.** I ran the owner's case by taps and by touch drags, staged spends, 11 cards (Canvass+ with the
  Loupe scrying 7 over a window of 4), and three empty-pile cases from rule 90.
- **The controls that move on.** I walked a Hard run by clicks from the title to the Fence. The route was New Run, Hard,
  the case card, the fight, the reward, the passage, the office's pages, the door, the map and a lead's FOLLOW. Then a
  second fight, reward and passage, Study and Rest looked at and backed out of, the map again, and Sorkin's. I did the
  walk at 1024x600, 1280x720, 1366x768, 1512x982, 1920x1080 and 1440x900. I also did it at browser zoom: 1280x720,
  1280x800, 1440x900 and 1920x1080 at 125%, and 1366x768 at 110%. Fights went through the hook's `driveTo` after their
  first turn was photographed. Separately, I opened 18 screens from `loops/frames.jsonl` and from my own set-up states
  and swept each over 196 window sizes (14 widths from 1024 to 1920 by 14 heights from 576 to 1200, zoomed windows
  included). My own reader checked each control (`scry-look-tools/moveon.js`, not the frame check): whole inside the
  window and every clipping box, and its middle and four inset corners hit it.
- The browsers, both drivers and the static server are closed. There were no console errors.

The screenshots are in `packages/client/shots/scry-look/`, which git ignores, so they stay local. Files starting
`a` to `h` are the 1440 pass and `t` the 1024 touch pass. `sw-<size>-NN-<screen>` are the walks, `sheet-<size>` crops
every control that moves on from one walk, and `fr-<screen>-<size>` are frames from the sweep. The tools and logs are
in `notes/scry-look-tools/` (`out/walks.log`, `out/frames-sweep.json`, one `out/walk-<size>.json` per walk).

## The owner's sentences

| Sentence | Verdict | Evidence |
|---|---|---|
| "The side button to move on sometimes was clipped." | **Met.** Every walk reached the Fence. Each walk showed 14 kinds of control that move on: END TURN, a reward's cards and SKIP, the office door and its passage pages, the map's OFFICE and THE OFFICE, FOLLOW, BACK on the Study, Rest and Fence looks, and REST. Every enabled one stood whole and uncovered at all 11 sizes. The 196-size sweep of 18 screens found 0 problems. Those screens were a fight, a recorded scry, my 11-card scry, Exhaust's DONE, a reward, a boss's three relics, an elite's relic, the Fence, Study, the office, the map, a district's FOLLOW, the case file, the Study look, won and lost. The only controls my reader saw covered sat behind a cover on purpose: END TURN under the case card, and the map's OFFICE under an open lead card. Below 768 high the whole screen shrinks: 1280x720 at 125% is 1024x576, drawn at 0.75 with letterbox bars. Nothing is cut there, but text is small. | sheet-*, sw-1024x600-*, sw-1280x720z125-11, sw-1920x1080-04, fr-boss-relics-1280x720 |
| "The tooling for scry, for picking cards: issue 3, it should show you all the cards at once." | **Met.** Peephole showed its 3 cards in one row, numbered 1 to 3 (1 is drawn next), with a discard tray and DONE. Rows held 8 cards in one line at 1440 and 9 at 1024 in two rows. A 10-card scry at 1440 drew 5 and 5 at 130 px. An 11-card scry at 1024 drew 6 and 5 at 97 px. All were readable. | a03, t03, a12, e03, t11, t13 |
| "If you then add additional, it should show you where you've placed the cards and your extra cards." | **Met.** The cards placed before come first, in their order, on paper badges with the window's eye. The new cards follow on yellow badges, and the header shows the eye with N placed and +N new. | a09, t07, e03 |
| "When I do card scry it shouldn't move cards that I've placed in the (I guess) symbol box back into the main deck." | **Met.** I staged Jab and Duck in the spend clip and played Snoop. Both stayed staged and visible beside the panel through the whole scry and after DONE, by mouse and by touch. The Duck I moved to 1 was drawn and Paired with the staged Duck. | c01–c04, t10–t12 |
| "When I scry it should pop out and then I see all the cards at once. I don't have to click through them one by one." | **Met.** The panel pops over the stage and dims it. The hand stays under its veil, and nothing is revealed one at a time. | a03, t03 |
| "And remember that it's stacking. So if I scry 3, I can't get back cards that I've put in the discard." | **Met.** Sweet Talk, discarded by the first scry, never showed in a later panel. A tray card comes back only until DONE. Once rule 90 shuffles the discard pile in, an old discard can be revealed again, as after any shuffle. | a07–a09, t05–t07 |
| "But if I, say, scry 3, take 2 of them, rearrange them, and put 1 into the discard, and then I scry 3 again, then I should actually see 5 cards (with the default positioning of the 2 that I've already placed)." | **Met on both passes.** The first scry kept Gumshoe then Case File and discarded Sweet Talk. The second showed 5: Gumshoe 1 and Case File 2, each with the eye, then Canvass, Tip-Off and Eyes Open as 3 to 5. | a07, a09, t05, t07 |
| "Then I see the next 3 and I can move them in between the first few." | **Met by drag, partly by tap.** Tip-Off dragged between Gumshoe and Case File went there, and Eyes Open dragged by touch went between 1 and 2. A later scry can also discard a card an earlier one kept: Gumshoe went (rule 87). But the first tap after any drag does nothing (defect 1). | a10, t08, b02 |
| "The basic idea is that I want to make it at least somewhat synergistic." | **Met.** See the next section. | a09–a12, e04–e07 |
| "Oh and when my draw pile is too small, scrying should force a shuffle." | **Met.** The draw pile held 2 cards and the discard pile 11 when Canvass (scry 5) was played. It revealed 2, the log says "The discard pile is shuffled into a new draw pile of 11.", and it revealed 3 more. The header shows the discard-into-draw mark, and cards 3 to 5 carry the discard glyph. The two cards that same scry discarded landed in the discard pile after the shuffle, not in it. With the discard pile empty, the scry revealed what there was (2). With one card in the discard pile, that card was shuffled in and revealed. | d02–d05, t14, t15 |

## Is scrying twice better than once?

Yes. The second Peephole showed 5 cards, not 3. I could slot a new card between the two I had kept and discard one
I had kept, so the second scry rebuilt the top of the deck rather than appending to it. Before this change, a second
scry could only place each new card into an order already made (scry.notes.md section 1). Both scries, at 0 energy
each with the Loupe, showed 6 cards and kept the best 4. The draw that followed always took the card the panel numbered
1:

- Snoop drew Tip-Off, left at 1.
- Snoop drew Duck, which I had moved from 9 to 1.
- The next turn's hand drew the five cards in the panel's order.

The window-counting cards give the discard a real cost. Keeping 6 cards took Stakeout from 7 to 9 Block and Paper
Trail from 12 to 18 damage. Eyes Open, kept down to 4 of 9, still gave its energy, because it counts after its own
scry (rule 85). So thinning the top competes with growing the window, which is the synergy the owner asked for.

## Is it quick?

The owner's case, from a hand holding two Peepholes to seeing five cards:

- **Mouse.** 5 actions: drag Peephole up, drag Gumshoe to the front, drag Sweet Talk to the tray, DONE, drag the
  second Peephole up. Playing by click instead of drag adds one click per Peephole (the card, then PLAY).
- **Touch.** 8 or 9 taps: Peephole and PLAY, tap Gumshoe, tap Case File's left half, tap Sweet Talk, tap the tray,
  DONE, and a drag or two taps for the second Peephole.
- **Keys.** 6 keys in the panel: 3, Left, Left, 3, Backspace, Enter.

The old tray took one placement per card and could not touch an earlier scry's cards. The panel takes about as many
actions, shows everything, and lets the second scry rework the first. Two things slow it down: a dead tap after a drag
(defect 1), and tooltips that can't be read (defect 2). Reset (the undo glyph), Esc, right-click peek and long-press
peek all worked, and neither peek picked a card.

## Defects, worst first

1. **The first tap after any drag does nothing, and this carries into the next scry.** After I dragged a card to the
   tray, a tap on another card did not pick it and the second tap did (b01, b02). The same happened after a drag
   within the row, after a touch drag at 1024, and on the first tap of the next scry's panel (b03). In pass A, my tap
   on Duck was eaten and the scry closed unchanged. Cause: in `ScryPanel.tsx`, the drag's `up` handler sets
   `swallow.current = true` on every drag release, and only `tap()` clears it. The click from a mouse drag lands on
   the dialog, the nearest common ancestor of the pressed card and the release point (the lifted slot is hidden), and
   the dialog has no `tap()`. A touch drag makes no click at all. So the flag stays set, and because the component
   stays mounted between scries, it eats the next tap anywhere in the panel. Mixing drags and taps is the natural way
   to arrange cards, so a tap that does nothing reads as broken, worst on touch.
2. **The panel's own tooltips draw under the panel.** They are the badges ("Drawn 4th, new"), the eye and +N counts,
   the shuffle mark, reset and the tray. They render in the app layer at `--z-inspect` (40), and the panel sits at
   `--z-dialog` (50) behind a scrim. A badge's tooltip is wholly hidden (f04). The header's tooltips are dimmed and cut
   by the panel's top edge: "was shuffled in under these cards" is lost (f01, f05, d03c). A card's own keyword tooltips
   render inside the panel and show fine (h01). The owner reads the screen through tooltips (BRIEF 5.4), so what the
   discard glyph on a badge means can't be reached.
3. **The card that scries is not on screen while you arrange.** It is resolving, and the hand is veiled. Eyes Open's
   "if your window holds 4 or more cards, gain 1 energy" has to be remembered. The veiled Stakeout and Paper Trail show
   their values for the window before the answer (e06). Only the last number on the row shows how big the window will
   be.
4. **Number keys stop at 10.** 0 picks the 10th card, and an 11th card has no key (t13 has 11). Numbers past the kept
   row pick cards in the tray, which carry no number.
5. **A scry that reveals nothing does nothing, even with a window it could rework.** This is rule 90's own wording.
   The window held 3 cards with nothing anywhere else, and Snoop opened no panel and only drew (t16). The log says
   "You draw Case File." and nothing about the scry. It is rare (the whole deck in hand, window and exhaust), but the
   owner may expect such a scry to reorder or discard the window, so it is a design question for him.

Seen in passing, not part of this change:

- Coach hints draw over other screens.
  - "Spend a card for its symbols instead." runs off the right edge at 1024 (t04).
  - The map's "Last day. Tomorrow it goes cold." and "Each pin is a lead. One a day." sit over the Fence look's
    quote and LOOKING mark (sw-1440x900-17, sw-1440x900-15).
  - The district's "Red pencil: a hard case. Pays a relic." crosses the Fence's wares at 1024x600 (sw-1024x600-17).
  - The office's "The map is the way out." points at nothing over the Study and Rest looks (sw-1024x600-14, -15).
- During a choice, END TURN is disabled with "Finish the choice first." but is drawn at full strength (g01).
- At 1920x1080 a reward's three cards sit right of centre (sw-1920x1080-04).
- The test hook's `driveTo` fight policy lost one Hard run (the first 1280x720 walk). That is the hook's play, not
  the game's. The rerun reached the Fence.
