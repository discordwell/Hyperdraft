# T7 round 1, part 0: the verifier

Pelagic's slice on the lane `yard/pelagic/T7`, read at f66165d06 (the integrator's cold read; its last code is
b5e13e762, the commit the gate read). Files are named from the lane's root (`yard/...`) or the run folder (`run/...`).
Here `client/` means `yard/games/pelagic/client/`. I changed no file of the lane. Every break and every play below ran
on a copy of the lane's `yard/` in my scratch folder.

## What I did

1. **Read the gate's verdicts** for b5e13e762 (`checks/pelagic/verdicts/T7.json` in the game's scratch): 24 of 33
   pass. The gates `screen.clipping`, `screen.harder-way`, `screen.phone-fits`, `screen.phone-no-hover-only` and
   `screen.phone-press-size` fail. The band `art.screens` fails. I did not run the gate or the loops again: they are the
   integrator's.
2. **Ran the client's tests** on the copy: 25 files and 206 tests pass, in 219 s.
3. **Made 26 deliberate breaks**, one at a time. For each, I ran the test files that should catch it. 16 were caught
   and 10 still passed (table below).
4. **Built the client in the copy and played it by mouse** in headless Chromium (software GL, in the machine's browser
   slot), at 1440x900 and at 1024x768. I went from the title through a new run and the three intro screens to the map
   and the first fight, and played the fight by its gestures to its end. I then checked the button and a basic-source
   setting on the first board. No page threw and no console error was logged.
5. **Read the composed screens** in `art-runs/yard-pelagic/final/lime-mat/` against the style packet
   (`docs/yard/pelagic/style/packet-lime-mat.md`) and the owner's rows.

## What holds

- **LN2061c, both gestures (in the browser).** Nip is played by a press on the card and then a press on its foe. The
  first press rings all three foes and the second press plays the card. A drag onto a foe also plays it, and while the
  card is held every foe it can go to is ringed.
- **The rest of the turn's gestures.** A press on a follower opens its ring. Guards stand on the strikes' chips. The
  ink toggles. A scry's answers are pressed while END TURN waits and says why. No dead control was met.
- **LN2005, LN2006.** BALANCE and a basic-source setting on the first board each take a step, the button's line updates,
  and travel goes on. Nothing hangs.
- **The intro (B5.24-intro-pictured).** It is three pictured screens drawn in code, with 15, 15 and 18 words.
- **The title (LN2064d)** shows the hook alone.
- **Breaks the tests catch.** These rules have a test that fails when the rule is broken:
  - LN2064b: the clean-out's way back and its list shown only on a click;
  - LN2061c: the rings;
  - LN2061d: the outcome's number;
  - the draft kept through a play;
  - the settings in `legal`;
  - the spend step's limit;
  - undo of a draft change;
  - one mark for each pip;
  - money on the bar (LN294);
  - keepsakes drawn as themselves (LN2016);
  - a removal that ends the visit;
  - the figures' size;
  - the attack beat;
  - an intro line held to the bible;
  - a word from the voice page's list;
  - the hand row's jump.

## Deliberate breaks that still pass

| Break (file) | What it does | Verdict |
|---|---|---|
| `aim-pick-dead` (`client/fight.tsx` `pick`) | A press on a targeted card picks nothing up, so press-then-press is dead | **Gap.** `client/test/aim.test.tsx` sends the Local `aim` itself, so it never presses the card. LN2061c asks that a test play each targeted card by both gestures. |
| `foe-no-thing` (`client/fight.tsx`) | A foe carries no `data-thing` | **Gap.** The LN2064a test checks only the `data-thing` values that are present. It never asks that each thing with a meaning carries one. |
| `ctx-on-offered` (`client/stops.tsx` `OfferedCard`) | An offered card's own handler takes the right click | **Gap.** The right-click test reads `fight.tsx`, `table.tsx`, `gestures.tsx` and `cards.tsx` only. Cards are offered in `stops.tsx` and `shop.tsx`, and the three.js stage is in `skin/`. |
| `gang-now-hidden` (`client/gang.tsx` `BasicsOf`) | A basic source's count is no longer drawn | **Gap.** `client/test/gang.test.tsx` reads the `aria-label`, not the drawn number. |
| `drag-drop-ignored`, `eat-drag-waits` (`client/fight.tsx` `dragCard`, `dragFollower`) | A card dropped on a foe is read as dropped on the stage; a follower dropped on the fall waits | **Weak.** The client's tests check only the gesture table and `playAt`. Only the shell's `play.spec` drags for real, and it is red at this head (`T7-setting-events`). |
| `aim-no-press-target` | The press over a foe's figure is removed | Equivalent: the foe's plate still takes the press. |
| `scry-says-flipped` | A scry's claim says "gains" with a negative number | Equivalent under the test's sum. The sign of a claim is not held. |
| `phone-tap-small` | The fight's phone controls are 30 px | Not held by the client's tests. The gate's `screen.phone-press-size` holds it, and that gate is red already. |

The breaks are in `mutants.json` and their results in `mutants.jsonl`, both in my scratch folder.

## Findings for the fixer

Worst first. The scale goes from 1 to 3. Nothing found blocks a player, so nothing is rated 4.

1. **The phone form fails three gates (worst 3).** LN2009, LN4011 to LN4013.
   - `screen.phone-fits`: 6492 faults. The phone's 80x92 hand faces cannot hold their words.
   - `screen.phone-press-size`: 2596 faults. The fight's tip spans give a finger less than 44 px.
   - `screen.phone-no-hover-only`: 7 faults. A tap or hold on a hand card opens a glyph's tip inside it, not the card's.
2. **The foes' plates and chips cover each other in a crowded fight (worst 2).** L74, `screen.covered`.
   - At 1440x900, with the Pack Squid and six kin, a kin's plate covers the hunter's health.
   - At both sizes, the near row's intent and guard chips sit over the far row's plates and numbers.
   - In my two plays the first fight reached six kin when the proposed orders were kept.
   - The gate lists only controls under other controls, so it does not catch this.
3. **L61 is not built (worst 2).** The packet draws End turn as a whorled shell roundel and mana as beads in a shell's
   cup with a big number (sections 3 and 5, and table rows "End turn" and "Mana"). The client draws END TURN as a
   plain shell button and mana as "1 [mark] 1". The drawing exists as `endTurn` in `yard/games/pelagic/skin/ui.ts`,
   but no page uses it. The comment in `client/dress.tsx` says the skin draws END TURN as the whorled shell, which no
   page does.
4. **One mark for three piles (worst 2).** LN617, LN2088, L74. The unseen, spent and out piles draw the same card back
   (`client/fight.tsx` `Pile`), and only their tooltips tell them apart. The unseen pile has no `data-thing`.
5. **A press on a card with no target does nothing (worst 2).** LN503. The architect's gesture table
   (`run/results/T7/r1/p0/architect.md`, "The turn, by its gestures") promises "drag onto the stage, or click the card
   and then the stage" for a source, a follower or a trick with no target. In the browser a click on such a card
   changes nothing and shows nothing, and only a drag plays it.
6. **`screen.harder-way` fails on the frames, not the content (worst 2).** `client/facts.tsx` records `run-1` to
   `run-3` only on each act's first board. No recorded board offers a hard fight beside a plain one. The content does
   offer one: `client/test/ahead.test.tsx` finds such a board on seed 7. The fix is to script a frame of that board.
7. **`screen.clipping`: 203 faults on 14 pages (worst 2).** Practised names and their words are cut on the practice
   page (121 faults) and on the clean-out (25). "Rockfish" is cut on a hand face on `fight-played` and `fight-ink` at
   1024x768.
8. **The composed home is the shell's bare title (worst 2, band `art.screens`).** `client/facts.tsx` tags
   `compose:home` on the title page, which draws no picture, so the check reads 1.0 hues. T6's home is the home
   crevice. Last Train and Delve compose home from a page that draws the game's picture.
9. **The other `art.screens` faults (worst 2, band).**
   - The intro pictures have 2.2 to 2.8 hues against the accepted 4.36.
   - The run page has 2.7 to 2.9 hues and the drawer 3.1 to 3.4, against 3.83.
   - The busiest fights' figure band is over the line.
   - 33 of 195 figures lose their outline.
10. **LN2061c's test does not press the card (worst 2).** This is break `aim-pick-dead` above.
11. **Other test gaps (worst 1).** These are the breaks `foe-no-thing`, `ctx-on-offered`, `gang-now-hidden`,
    `drag-drop-ignored` and `eat-drag-waits` above.
12. **The lost ending says nothing of the loss (worst 1).** It shows a picture of the empty floor, the depth, "0/80",
    the catch and TITLE. Only TITLE's tooltip says the run is over (`client/views.tsx` `Ending`).
13. **The run page reads as a node map (worst 1).** The packet's look-14 row says "the run is the slope and not a map".
    The page is the shell's node map over a slope picture (B5.27-run-page).

## Open, waiting on an ask or the trunk

- **Runs do not replay after the button or a setting.** A run that took the button or a setting does not replay to its
  final state: core gives no event for the deck's change. This is mended on the trunk (`T7-setting-events`) and reaches
  the lane at the stage's end (LN2093). Live play is not blocked.
- **The clean-out's list fails the frames.** LN2089 says to leave this failure standing.
- **The kit is shown as the word "Kit".** Its pieces appear only in its tooltip (LN2016). This waits on `T7-kit-held`.
- **Four shell specs wait on harness asks:** `T7-ink-face`, `T7-start-flow`, `T7-wide-card-face` and `T7-hand-rule-jump`.
- **The units' open asks:**
  - to the harness: `T7-face-head`, `T7-stop-thing`, `T7-keyword-case`, `T7-cinema-mask`, `T7-webkit`;
  - to gameplay: `T7-run-terms`, `T7-ending`, `T7-intro-lines`, `T7-hard-same`.
- **Content's advisory faults.** `page.look-alike` finds 4 pairs of cards, and `words.cold-read-list` lists 71 lines
  that did not pass.

The four asks this stage must close (`T4-snow-word`, `T4-settings-client`, `T4-fall-view` and `T4-card-head`) are closed
in `run/asks.jsonl`. I checked what each one names against the code. No card is called "snow", and no button the slice
deals says "snow".

## Decisions

- **No new asks.** The faults I found are the client's (`client/facts.tsx`, `client/fight.tsx`). The shell's title page
  has no picture slot, but other games compose home from a page that has a picture, so the composed home is a Pelagic
  fault. To overrule: file an ask to the harness for a picture on the shell's title.
- **Live play is not blocked by the replay fault.** I pressed BALANCE and a setting in the browser and the run went on,
  so `T7-setting-events` is rated 2 and not 4. To overrule: rate it 4 if a saved run that cannot replay counts as a
  page with no way on.
- **The crowded-fight overlap is rated 2.** A player can still act, and the numbers come back as kin fall. To overrule:
  rate it 3 on L74.

## Done and open

Done:

- read the gate's verdicts for the commit it gated;
- ran the client's tests (green);
- made 26 deliberate breaks (10 survive, 5 of them real test gaps);
- played the slice by mouse at two sizes and checked the button and a setting;
- read the composed screens against the packet;
- listed 13 findings for the fixer.

Open:

- the findings above, worst first;
- the items waiting on asks or on the trunk's merge at the stage's end.
