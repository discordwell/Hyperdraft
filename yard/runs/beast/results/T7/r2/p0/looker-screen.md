# T7 r2 p0: looker-screen

Stage T7 (the slice) of `beast`, round 2. Lens: the screen at every size of the grid, every control and every state
shown. I changed no code. Shots, the browser driver, the run logs and their replay are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r2/p0/looker-screen/` (`shots/`, `runlogs/`, `driver.mjs`, `tips.py`,
`tipsgrid.py`, `textsize.js`).

## In one line

Most of round 1's screen faults are mended: a hand of six at 1024 stands whole, Dead Air reads as dead, cards keep
their places, the cover's disc continues a saved run, and the lost ending pictures him locked in. Every control stood
whole, in the window and uncovered on every page I reached, at all five sizes, and every tooltip opened inside the
window. What is left is in motion and at the edges:

- On the first step after each row scene, that scene's picture is drawn over the fight for about a second.
- During the intro and every scene, the bar's buttons look live, but a click on them turns the page.
- The pen's row runs past its plate.
- Card names break mid-word on narrow faces.
- A card's forecast stays on screen after the card is gone.
- A Rest passed on the way into a fight heals with no word.

## What I played

The served build is a copy of the lane's `packages/shell/dist/beast`. Its `build.json` says `5977ef64`, the lane's
HEAD, and the lane is clean. I served it from my scratch on its own port and played it in a headless browser by mouse:
clicks at coordinates and drags from card to figure. At each state I checked every control at all five sizes. The
check reads whether a control is off the window, cut by a parent or covered at its middle, and whether its text
overflows. A second script hovered every `data-tip` and read the tooltip's box.

- **Run 1: Regular, 1280 by 720.**
  - Title, the new-run page, the intro's three screens and the row-1 scene.
  - Fight 1 (three moths) won on turn 5.
  - Nan's scene and the map. The 2C Unknown (one moth) won.
  - The Director and Ruth's scene. The rats and moth won.
  - The 4F Read (Crowd Barrier improved), then the lockers (chair, drain hands, moth) won.
  - The 7D Hard fight (the thousand eyes, a moth) won on turn 6. Its trophy (the Bullhorn) and a card.
  - The 8A Rest page, then the 9A night guards: one burst and the loss on turn 4. Then the lost ending.
- **Run 2: Hard, 1024 by 768.** The intro skipped. Fight 1 (three moths): one caged, then bursts every turn, and the
  loss on turn 7. Then the lost ending.
- **Run 3: Regular, 1440 by 900.** I used it for the tooltip audit at 1024 and 2560, a resize sweep mid-fight, the
  settings drawer and NAMES on. I then restarted my driver, which closed the browser without warning, and this run's
  record was lost with it.
- **Run 4: Regular, 1024 by 768.** Motion set to off. One turn.
- **No page errors.** `pnpm sim:runlog` on my logs: 3 runs, 142 decisions, 0 refused. The report is in
  `runlogs/report`.

## Findings

Worst first, on a scale of 1 to 5. Each says where it shows and how to see it again.

1. **A row's scene flashes back over the fight (3).**
   - What shows: the first step after a row scene draws that scene's first picture and lines over the fight for
     about 0.6 to 1.5 s, then it goes. It happened after every scene I passed: fight 1, the rats, the lockers, Hard
     fight 1, and on an END TURN as the first step (motion off).
   - Times, from a recorder of the page's regions: 200 to 450 ms (first sighting), 587 to 1533 ms, 672 to 1665 ms,
     22 to 960 ms. The player sees a scene come back after it has been passed.
   - Shots: `09-play-anim-1.png`, `40-f3-play1-b.png`, `109-offb-00-0.jpg`.
   - See it: pass any row scene, then play one card.
   - Likely cause (read, not proved):
     - `client/views.tsx` line 727 draws `over` while `m.scene < scenePictures(pageObs(m)).length`, and
       `pageObs` is `m.shown ?? m.obs`.
     - `client/slice.tsx` `onStep` sets `scene: 0` on every step.
     - While the step replays, `m.shown` is the observation from before the step, and it still holds
       `run.map.scenes`.
2. **The bar's buttons work only in looks during the intro and the scenes (2).**
   - What shows: while an intro screen or a scene page is up, the bar's deck, map and settings buttons stand
     undimmed above the picture. A click on any of them reaches the full-window overlay instead, and the page turns.
     Clicking Settings on intro 1 went to intro 2. Clicking the deck on the row-1 scene went to its second page.
   - The control check reads all three as covered (`scene-over`, `intro`).
   - Shots: `02-intro1-click-settings.png`, `05b-scene-click-deck.png`, `05-afterintro-sheet.png`.
   - Cause: the shell's `ScenePanel` (`packages/shell/src/ui/Frame.tsx`, `data-region="scene-over"`) and its intro
     (`packages/shell/src/app/Intro.tsx`) are `inset: 0` with `onClick` go. The shell is the harness's, so it is an
     ask to `harness` for the fixer to file.
3. **The pen's row runs past its plate (2).**
   - What shows: once the bars reach two digits and the pot, the Everybody Back In or the burst chips show, the row
     is 303 to 339 px wide in a 294 px plate. It spills at every size. The cells count, or the bursts count with its
     glyph, is drawn past the plate's edge, dark on the dark green.
   - Shots: `70-pen-1024x768.png` and the other `70-pen-*.png`, `z-pen-overflow-1024.png`, `77-f9-t2.png`.
   - See it: Hard fight 7D with Everybody Back In down, or any fight after a burst.
   - `screen.clipping` passes it, since nothing clips the row: it overflows.
4. **Card names break mid-word on narrow faces (2).**
   - Fight hand at 1024 (98 px faces): "SURPRI / SE!", "HELLO, EVERYB / ODY!", "EVER / YBO / DY" with BACK IN cut
     off.
   - Fight hand at every other size: "EVERYBO / DY BACK / IN", with the rare pin over the title.
   - Deck drawer at 1024 and 1280: "HELLO, EVERYBOD / Y!", "EVERYB / ODY / BACK IN", "CROWD / BARRIE+ / R" (the +
     lands inside the word).
   - Read page at 1024: "EVERYBO / DY BACK + / IN".
   - Shots: `z-ebi-1024.png`, `z-ebi-1440.png`, `z-ebi-1920.png`, `89-hard-f1-t1-1024.png`, `59-deck-1024x768.png`,
     `z-deck-1280x720.png`, `z-read-1024.png`.
   - Round 1's mends 21 and 22 took the rules off such faces. The titles still break.
5. **A card's forecast stays after the card is gone (2).**
   - What shows: after a card played by click is undone, its hover forecast stays drawn with the pointer elsewhere:
     a "→10" Block chip at his feet and a "→4" in the pen. A card drawn again a turn later brings its stale forecast
     back: "→6" Block on turn 4, "→26" on the thousand eyes' plate, and "→12" Block at his feet on Hard fight 7D
     turn 5.
   - It clears only when the card is hovered and left.
   - Shots: `14b-crop.png`, `21-t4-1280.png`, `65-hard-t3.png`, `68-hard-t5.png`.
   - The screen says a number the state does not hold.
6. **A Rest passed on the way into a fight heals with no word (2).**
   - What shows: the 4F Read went one way through the 5F Rest and the row-6 scene into the lockers. Health went
     from 45 to 66 with no rest page and no note. The bar showed health last at 45 on the Read page.
   - Round 1's mend 24 shows the heal on a run, reward or hatch page (`RestedNote`, `views.tsx` lines 320, 403 and
     475). A step that ends in a scene or a fight never draws it.
   - Shots: `49-after-take3.png`, `50-after-upgrade.png`, `51-lockers-t1.png`.
7. **Shaken shows out of step (2).**
   - What shows: when a thing reaches half its nerve during a turn, its hit chip drops at once (5 to 3, 6 to 4), and
     the chip's tooltip says "It's Shaken". No Shaken chip is drawn under it until the next turn. On that turn the
     chip shows, but the hit's tooltip ("Dive at the Light: it hits you for 5", 7 at full) gives no reason.
   - Shots: `92-hard-1024-t1-played.png`, `64-hard-t2-played.png`, `93-hard-1024-t2.png`.
   - L74: a status is a chip under its owner.
8. **The Rest note on the run page cannot be read (2).**
   - What shows: "+13" with the rest glyph is drawn in white (250,250,242) across the hall's green band and its
     cream ceiling. Its lower half stands on cream (244,234,190), at 1.15:1. The floor in `targets.ts`
     `screen.contrast-floor` is 2.5.
   - Shot: `73-after-card.png`, `z-rest-note.png`.
   - See it: take a card after a Hard fight on a one-way path to a Rest.
9. **The captions contradict the stage in the 2C Unknown (2).**
   - What shows: the room dealt one moth. Its way in says "This man's been in his cell for eleven years. He's reading
     the paper,", and its way out says "I've shut his door for him, and he waved."
   - The cold-read answers flag "this man" against the moth on screen.
   - Shots: `32-after-2c.png`, `34-u-t2.png`, `36-u-reward.png`.
10. **The Read page shows no before (2).** It draws every card only as it will become ("SURPRISE!+ … Frighten it 7"),
    with no current version and no difference on hover. One click improves the card and leaves the page. Shot:
    `49-read-sheet.png`, `49b-read-hover.png`.
11. **The lost ending forgets the last fight's cages (1).**
    - What shows: on the Hard loss, the bell dropped from 1 to 0 SUBSCRIBED (a moth was caged in that fight), and the
      "Locked up" line was missing.
    - TITLE SCREEN stands at the left on that ending and at the right on the Regular one.
    - Shots: `100-hard-end.png`, `81-lost-1280x720.png`. This is round 1's S16, left open by the fixer.
12. **The END TURN tooltip covers a thing's plate through the enemy turn (1).** With the pointer left on the disc, the
    tooltip (now opened above the pen) covers the third thing's plate while the hits play. Shot: `80-lose-sheet.png`,
    `16-end-anim-4.png`.
13. **The Bullhorn reads as a button (1).** In the bar, the trophy is a ringed left-pointing triangle, between the
    money and the deck button: a video player's back control. Its tooltip says what it is. Shot: `z-bar-trophy.png`.
14. **The map's key and the 1024 map (1).**
    - The key names neither the pink underline under walked-past rooms nor the pink arrow beside a walked-past Hard
      room.
    - At 1024 the Beast stands behind the plan, with only an arm in sight.
    - Shots: `73-after-card.png`, `31-map1-1024x768.png`. This is round 1's S17.
15. **The drawn cage leaves the office chair's back outside (1).** On the lockers, the caged chair's back pokes out of
    the bars at the top right (`55-lockers-t3.png`).
16. **NAMES leaves some counts unnamed (1).** With NAMES on, the pen's counts are named. The draw, discard and played
    counts and the hits-coming count are not (`104-names-1024.png`). Round 1's mend 25 says every count.
17. **The thousand eyes' eyes do not read at stage size (1).** At 1280 its eyes read as a leaf print, and its attack
    reads as a lean with claws (`z-eyes-attack.png`, `62-hard-enemy-sheet.png`). LN28 asks for its worst.
18. **Old open items still show (1).**
    - The reward, Read, trophy and new-run pages stand on a bare field (round 1's S15).
    - The cover's lower third is a flat blue band at every size (round 1's S19a, missing from the fixer's open list).
    - The bar's tooltips say the same thing two ways between a fight and the run pages: "Every card you have." and
      "Every card you own.", and "Spent between fights." and "Every door you shut pays it".
19. **Tuning data, not a screen fault (1; dull to play).**
    - Hard fight 1: two moths ran in together on turn 2 and burst. On turn 3, every bar card in hand made 16 bars
      against a push of 21. On turn 4 the hand held no bar card. Turns 3 to 7 were END TURN and watching it burst,
      until the loss.
    - The 9A guards did the same from turn 2.
    - This is round 1's finding 9 again. It is the rules seat's (LN37, LN43 S21).

Known and waiting on asks, seen again but not counted:

- At 1024 a hand of seven fans with no names (T7-fan-names).
- A disabled Undo looks live (T7-undo-look).
- The map draws a Hard room's pay only in its tooltip (`screen.harder-way`, T7-harder-pay-words).
- The trophy offer has no leave (LN41).
- The row-1 scene says the call again (T7-call-twice). LN119 gives it to this round's fixer.

## What passed

- Controls stood whole on every page I reached, at all five sizes: none off the window, none cut by a parent and none
  covered. The only exceptions are finding 2's bar buttons and the bar under an open drawer, which is by design.
- The pages: the title with and without a save, the new-run page, the intro, the scenes, and the fight in every state
  (holding, set to shut, bursting, caged, after a burst, Dead Air in hand). Also the reward, the Read, the trophy
  offer, the map and the run page after a Rest, the deck drawer, the settings drawer and both lost endings.
- Tooltips: every target had one, and each opened inside the window at 1024, 1280 and 2560.
- Resize mid-fight with a card picked (eight sizes, shot at 0 and 120 ms): no blank, no jump, and the pick was kept.
- Round 1's mends I saw work:
  - A hand of six at 1024 stands whole, with the peek on pick.
  - Dead Air is faded, with its own glyph and a reason on hover.
  - The cards keep their slots.
  - Danger chips are yellow.
  - "Door stays open" replaces "Hold door".
  - The cover's disc says CONTINUE.
  - Scene stand-ins draw who speaks.
  - The lost ending shows him locked in, and its count matches the bell when the last fight caged none.
  - A Rest passed on the way to the map shows its heal.
  - The END TURN label fits.
- No page error. All three recorded runs replay with no action refused.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Served a copy of the lane's built client from my scratch | Rebuild in the lane | `build.json` is the lane's clean HEAD. A copy writes nothing in the lane | Rebuild, then rerun `driver.mjs` against the new build |
| 2 | Filed no asks. Finding 2's cause is the shell's, named for the fixer to file | Append an ask to `run/asks.jsonl` | The brief lets a looker write only its report and notes | File the ask to `harness` from finding 2 |
| 3 | Played Regular at 1280 by 720 and Hard at 1024 by 768, and checked states at all five sizes | Play at every size | The brief names two play sizes. Round 1 played 1440 | Replay at 1440, 1920 and 2560 |
| 4 | Gave the forced bursts (finding 19) as tuning data | Count it as the slice's fault | The cause is the pen's rules, and LN37 and LN43 put such findings to the rules | Raise it as a defect for the module |
| 5 | Did not count hit numbers at motion off as a finding | Report them missing | My first shot after END TURN took 1.2 s, so I could not see the hits' 240 ms holds | Record a frame-by-frame video at off |

## Late notes

I read the file at the start, at each append to my notes and before finishing. It held 42 rows: LN6 to LN44, LN115,
LN116 and LN119. No row was added while I worked. The result lists each row.

## Done

- Four runs by mouse at 1280, 1024 and 1440: 8 fights entered (7 played to their end, 2 of them lost), a Read, a Hard
  fight with its trophy, and a Rest.
- Every state reached was checked at all five sizes with the control check. The fight was checked with the tooltip
  check at three sizes.
- A resize sweep mid-fight, the settings drawer, NAMES and motion off.
- The recorded runs replayed.
- 19 findings with shots.
- The browser and the server are closed.

## Open

Findings 1 to 18 above, for the fixer, worst first. Finding 19 is the rules seat's.

## Left

- Not reached: a shop, Nan's hatch, an open dare and its forfeit, the boss and the won ending.
- Not settled: hit numbers at motion off (decision 5). Light and lively were not compared.
- Run 3's record was lost to my driver's restart. It was the browser's abrupt close, not the game.
- No whole fight was played at 1440, 1920 or 2560. At those sizes I checked states only.
