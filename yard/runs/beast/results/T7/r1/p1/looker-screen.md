# T7 r1 p1: looker-screen

Stage T7 (the slice) of `beast`, round 1. Lens: the screen at every size of the grid, every control and every state
shown. I changed no code. Shots, the browser driver, the run logs and their replay are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r1/p1/looker-screen/` (`shots/`, `runlogs/`, `driver.mjs`, `tips.py`).

## In one line

Every control stands whole, in the window and uncovered, at all five sizes on every page I reached. Every tooltip
opens inside the window. Resizing never blanks the screen, and both runs replay. The faults are in what the screen
shows at rest. At 1024 by 768 a hand of six shows five cards as blank faces, and any window under about 1250 px wide
does the same to a hand of seven. Words are cut in the deck drawer and on the dare chip. The run passes a rest and
the Stores with no page. A turn-ending tooltip shows the wrong turn's numbers. Hard's junk card looks playable.

## What I played

The served build is a copy of the lane's `packages/shell/dist/beast` (`build.json` `b23743e6-dirty`, the fixer's
tree, no source newer), served from my scratch on its own port. I played it in a headless browser by mouse: clicks at
coordinates and drags from card to figure. At each state I checked every control at all five sizes. The check reads
whether the control is off the window, cut by a parent or covered at its middle, and whether its text overflows. A
second script hovered every `data-tip` and read the tooltip's box.

- **Run 1: Regular, 1440 by 900.** Title, the new-run page, the intro's three screens, and the row-1 scene. Fight 1:
  the moth caged on turn 2. A burst on turn 3 by choice, forced bursts on turns 4 and 5, and the loss on turn 6. Then
  the lost ending.
- **Run 2: Hard, 1024 by 768.** The intro skipped. Fight 1 won on turn 5, with a reward. The row-2 scene and the map.
  Fight 2 (three moths) won on turn 2, with the dare paid. The row-3 scene and the deck and settings drawers. The
  Unknown (one moth, played at 1440) won with the dare left open. The Stores relic, then the row-6 lockers fight.
  Then back to the title, CONTINUE, and the run restored.
- **No page errors.** `pnpm sim:runlog` on both logs: 2 runs, 66 decisions, 0 refused. The Hard run's account is
  `runlogs/report/r-4595db46-….turns.md`.

## Findings

Worst first, on a scale of 1 to 5. Each names where it shows and how to see it again.

1. **A fanned hand shows blank cards (3).** At 1024 by 768 a hand of six fans. Every card but the last is drawn by
   its spine: a white face with a glyph and a Loud chip, and no name or words. The cards overlap by only 22 px of 120.
   A hand of seven does the same at every width under about 1250 px (1180, 1100 and 1024 in the resize sweep).
   Hard's hand is six from turn 1. Regular reaches six once the deck holds 11. Reading the hand means hovering each
   card. Dead Air's spine is Hello, Everybody!'s without the chip.
   - See it: `shots/28-hard-t1-1024.png`, `34-hard-t3-1024.png`, `45-f2-t2-1024.png` and `z-resize.png`. Any Hard
     fight at 1024 by 768.
   - Cause: the shell's `handRow` (`packages/shell/src/ui/hand.ts`) fans at any overlap and draws spines. The client
     gives the hand about 610 px at 1024. T3-hand-fan (closed) asked that each card's name stay readable on a narrow
     screen.
2. **Dead Air is drawn as a playable card (2).** It has the same bright face, no unplayable mark and no tooltip. It
   wears the speaker glyph that Hello, Everybody! wears for Loud. Its only words are "Can never be removed." A click
   does nothing and says nothing.
   - See it: `z-deadair.png` and `32-deadair-click-1024.png`, on any Hard fight.
   - The words are T7-junk-words (open, harness). The look is the client's.
3. **The deck drawer cuts words (2).** In a deck of 13 (after I Bet I Can and Read Me the Rules):
   - I Bet I Can's rules are cut at the card's foot. At 1024 they end at "…shut the door on". At 1440 the last line
     is cut after "3 more per dare".
   - "HELLO, EVERYBODY!" breaks as "EVERYBOD / Y!" at 1024.
   - Rarity pins sit over the titles of I Bet I Can and Read Me the Rules.
   - In the hand at 1440, I Bet I Can's rules shrink to about 7 px, and its pin covers the end of its title.
   - See it: `z-deck1024b.png`, `z-deck1440c.png` and `z-betican.png`.
4. **The dare chip is cut at 1024 by 768 (2).** The chip (304 to 423 px) runs under the first thing's plate (from 412
   px), so its gold "10" reads "1". It is clear at the other four sizes.
   - See it: `z-dare.png`. Play I Bet I Can in a fight of three.
5. **The run passes rooms with no page (2).** After the row-3 reward, the run went from 3C to the 4E Rest and on to
   the 5G Stores. The log holds `takeCard` (n43) and then `takeRelic` (n44), with no travel and no rest action. The
   account says "You heal 21, to 56". The first thing on screen was the Stores offer, with health already at 56
   (from 35). No map was shown, and no rest page or heal.
   - See it: `58-map4-1440.png` and `59-mapdrawer-1440.png`.
   - LN22 asks that the player plot the route. Here two rooms went by unseen.
6. **A forfeit is owed with nothing on screen (2).** The Unknown ended with the dare open. The account says "a
   forfeit of 7 health is owed at the next fight", and "The forfeit lands. You take 7" at the lockers' start (56 to
   49). No page between the fights said it was owed: not the reward, the scene, the Stores or the bar. T4-owed-line
   covers the text game's line, not the screen.
7. **After a click play, the next card slides under the pointer (2).** A second click plays a card the player did not
   aim at: Lean On It moved from 674 to 544 px at 1440 when Hello was played. The hover ring is the same pink as a
   picked card's ring, so the card that slid in looks picked.
   - The fixer's report says the cards keep their places. `fight.tsx` puts `held.hand[i]` in slot `i`, so the hand
     closes up and bunches left.
   - See it: `10-after-hello-1440.png` and `30-hard-t1-played-1024.png`.
8. **The END TURN tooltip shows the next turn (2).** Click the play disc and leave the pointer on it. Its tooltip says
   "Then they hit you for 23", the next turn's forecast, while the screen still plays this turn's hits (10 of 15).
   The tooltip also covers the pen's plate for the whole enemy turn.
   - See it: `13-endturn-anim-1.png` and `z-tipstuck.png`.
9. **After one burst, every turn is a forced burst (2; dull to play).** This is Regular fight 1, turns 4 to 6.
   - The burst leaves the Drain Hands at 14 of 10 Fright. It runs back in at every turn's end.
   - On turn 4 the hand's cards make at most 8 bars against a push of 11. On turn 5 they make 14 against 19 or more,
     and Put Up Bars' Loud raises the push.
   - No card lowers Fright or keeps a thing out. Each turn is END TURN and watching it burst, until the loss on turn 6.
   - This deck had already caged the moth. It is tuning data for the rules seat (S21, LN37), not a screen fault.
10. **Every scene draws the same stand-in (2).** Each row's scene shows one stand-in: the Beast's code figure in the
    hall, whoever speaks (Nan, the Director, the lockers). Other faults in the scenes:
    - The row-1 scene repeats the intro's third screen ("No, no. After you.", "I had one day to go!", "Right.
      Everybody back in."), drops the Beast's name, and draws the Counting Man's line with no Counting Man in the
      picture.
    - Nan ends with "Take one." and nothing is offered.
    - See it: `05-afterintro-1440x900.png`, `41-after-take-1440x900.png`, `z-nan.png` and `60-row6-scene-1440.png`.
11. **The pen's glyphs are hard to tell apart (1).** The pen bursting is shown only by a pink push number and a small
    pink door glyph. The play disc looks the same for a hold and a burst. Beside the warning, the count of bursts so
    far wears nearly the same door glyph in dark ink. The bars glyph and the cells glyph are also nearly alike.
    - See it: `z-penplate.png` and `z-pen1024.png`.
12. **The END TURN label is wider than its control (1).** At every size the label is wider than the control's box,
    and the hover ring cuts through it (`z-endturn.png`).
13. **A disabled Undo looks live (1).** It differs from a live one only by a faint dashed edge (`z-undo.png`).
14. **"Hold door" reads as a button (1).** When the door cannot be shut, a "Hold door" label (`role=img`) stands where
    the two door buttons stand. Its words are an imperative, so it reads as a button that does nothing.
15. **The pages between fights are bare (1).** The reward page, the Stores offer and the new-run page are each a bare
    dark-green field with the cards, the relic or the buttons. Nothing of the Site, and no dress but the bar
    (B5.27-run-page, LN26). Rarity borders are the same pink as the hover and picked rings (`40-after-win-sheet.png`,
    `z-reward.png`).
16. **The dress counts do not count (1).** Views (214) and likes (1) never moved across two runs and seven caged. They
    sit beside a bell that counts. On the lost ending the bell drops from 1 to 0, forgetting the moth he caged
    (`z-bar.png`). The prize money moves from the bar's left in a fight to its right between fights.
17. **The map hides him at 1024 (1).** At 1024 by 768 the Beast stands behind the plan, and only an arm shows. A pink
    underline marks the rooms walked past, and the key does not name it (`43-map-1024x768.png`,
    `51-map3-1024.png`).
18. **The title's big button starts over (1).** With a run saved, the big play disc says NEW RUN and CONTINUE is a
    plain button (`z-continue.png`).
19. **Two pictures do not fit their pages (1).**
    - The cover's lower third is a flat blue band fading from the floor, at every size (`00-title-sheet.png`).
    - The lost ending says "The Beast is back in his cell. This time it has a lock." over an empty hall with no Beast
      and no lock (`25-lost-sheet.png`).

## What passed

- Controls stood whole on every page I reached, at all five sizes: none off the window, none cut by a parent and none
  covered. The pages: the title (with and without a save), the new-run page, the intro, the scenes, and the fight
  holding, set to shut, bursting and with things caged. Also the reward, the map, the map drawer, the deck drawer, the
  settings drawer, the Stores offer and the lost ending.
- Every tooltip target has a tooltip, and each one opened inside the window at 1024, 1440 and 2560.
- Each map stop's tooltip says what it asks for.
- Aiming works by click then target, and by drag onto the figure.
- The caged stay on the stage in their cages and are drawn again after CONTINUE.
- Resizing mid-fight (six sizes, shot at 0 and 120 ms) never blanked or jumped the screen.
- No page error in either run. Both runs replay with no action refused.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Served a copy of the lane's built client from my scratch | Rebuild in the lane | No source was newer than the build. A copy writes nothing in the lane, and other lookers' rebuilds cannot change it under me | Rebuild, then rerun `driver.mjs` against the new build |
| 2 | Filed no asks. The shell's `handRow` need is named in finding 1 for the fixer | Append asks to `run/asks.jsonl` | The brief's Paths rule lets a looker write only its report and notes | File the ask from finding 1 |
| 3 | Played Regular at 1440 by 900 and Hard at 1024 by 768, and checked each state at all five sizes | Play at every size | The brief names the two play sizes | Replay at 1280, 1920 and 2560 |
| 4 | Gave finding 9 (forced bursts) as tuning data, not a screen defect | Count it as the slice's fault | The cause is the pen's rules, and LN37 puts such findings to the rules seat | Raise it as a defect for the module |

## Late notes

I read the file at the start, at each append to my notes and before finishing. It held 41 rows (LN6 to LN44, LN115
and LN116) and no row was added while I worked. The result lists each row.

## Done

- Two runs played by mouse, one at each of two sizes, from the title to a loss and to the sixth row.
- Every state reached was checked at all five sizes, with the control check and the tooltip check.
- A resize sweep mid-fight.
- Both runs replayed.
- 19 findings with shots.
- The browser and the server are closed.

## Open

Findings 1 to 19 above, for the fixer, worst first.

## Left

- Not reached: a Hard room, a shop, a rest page, a Read, the boss and the won ending.
- Not checked: motion off, light and lively. The input loop's `start` spec covers the motion levels.
- Not played: the map drawer during a fight, and a whole fight at 1280, 1920 and 2560. At those sizes I checked
  states only.
- The two repainted LN28 attacks (the Counting Man, the thousand eyes) were not met in my runs.
