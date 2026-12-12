# T7 r3 p0: looker-rules

Stage T7 (the slice) of `beast`, round 3. Lens: the rules and the owner's rows. Lane: graphics
(`yard-trunk-lanes/graphics`, head `5acbb4e6a`, a clean tree: round 2's fixer and the trunk's HT merge). I changed
nothing in the lane. Paths are from the lane's `yard/` unless they start with `docs/` or `art-runs/`. Shots, tools and
the run-log replay are in my scratch folder, `yard-trunk-lanes/beast/scratch/T7/r3/p0/looker-rules/`.

## In one line

The slice plays from the title to both endings, and round 2's mends hold: the call is told once (LN119), the way in
is said whole, the won ending carries Act 1's close, the plan draws a Hard room's trophy, and a save keeps its cages.
Seven defects remain for the fixer, plus small ones. The worst: the END TURN tooltip stays open over the rightmost
thing's plate after every mouse press of END TURN. Two late notes of this round are not done yet: LN124 (the game's
words and the plan's inks) and LN127 (the Hard room's pay word, the burst frame).

## What I played

The build: a copy of the lane's `packages/shell/dist/beast` (`build.json` commit `3c759ab2`; the checkpoint after it
adds only records), served from my scratch by `tools/play-server/serve.ts`. Every action was a mouse gesture: a click,
or a drag of a card onto its thing.

- **Run 1, Regular.** At 1440 by 900: the cover, NEW RUN, START, the intro's three pictures, Two Guards (won on turn
  4, two cells of one), Mixed Company taken, the Cell One scene, the plan, a plotted course. At 1024 by 768: the
  Laundry (won on turn 4, a held pair shut on turn 3), Mixed Company in the hand, Raise the Stakes taken, the
  Director's scene, the Drains. `pnpm sim:runlog` replays it: 41 decisions, 0 refused.
- **Run 2, Hard, 1024 by 768.** SKIP on the intro, the opening hand with Dead Air.
- **Run 3, Regular, 1440 by 900.** The Drain: a moth shut in on turn 1, then a reload and CONTINUE. The cage stands
  after the reload (LN40).
- **The hooks page** (`index.html?variant=as-decided&hooks=1`), the scripted frames' saves: the plan at row 7, a
  Hard fight's trophy offer, the Stores, the Shop, Ruth's page, a Rest, the boss, the burst (pressed by mouse), both
  endings, and the settings.

## Findings

Worst first. Weight 1 to 3.

1. **The END TURN tooltip stays open over the rightmost thing after a mouse press (3).** Press END TURN, then move the
   pointer away. The tooltip stays open through the press, then shows the next turn's forecast and stays open all
   turn. It covers the rightmost thing's plate: its Fright, nerve and class. At 1024 by 768 it also covers most of that
   thing's figure. It closes only when the pointer enters the disc and leaves it again. Every mouse player meets it on
   every turn. Rows: L74 (the fight is read by eye). Round 2's mend 13 (`quiet`) does not hold on the live page.
   Likely cause, from reading the code: `pen.tsx` `PlayDisc` hides the open tip only when
   `open.el.closest('[data-control="end-turn"]')` matches. The tip is opened with `discTipAnchor` (the pen region), so
   `open.el` is that region and the hide never runs. While `quiet`, `tip` is undefined, so the button also loses its
   pointer-leave handler. Shots: `14-sheet.png` (press frames at 1440), `16-t4-start.png`, `28-f2t2-1024.png`,
   `30-f2t3-tipstuck.png`, `32-sheet.png`. To see it: in any fight, click END TURN and move the mouse to the stage.
2. **An intent tells Hold's outcome while the door is set to Shut (2).** Two held moths with the door set to Shut
   still show the rattle intent: "RATTLE: It's held in the pen, so on its turn it does nothing but knock 1 bar off,
   and you chalk a day on the door for each one." The press cages them, and no day is chalked (the days stayed 2). A
   guard running in under Shut shows "SKIPS ITS MOVE: It does nothing on its next turn" rather than being caught.
   Rows: B5.29-page-says (what the page says an action will do is what the engine's step does); mechanic 2.4 ("What is
   shown is what happens"). Their plates show the cage mark correctly, so only the intent reads the other setting.
   Shots: `13-t2-shut.png`, `31-f2t3-shut.png`. To see it: hold two things in the pen, then click Shut door and hover
   their intents.
3. **LN124 is not done (2).** `content/index.ts` `words` sets none of `money`, `relic`, `outFirst`, `hits` or
   `statusEnds`. The screen-reader line after a fight says "Fight won. +2 gold, 22 in all." The plan is still drawn by
   `client/grid.tsx` and not by the shell's `RunMap` with the plan's inks (the comment at `grid.tsx` line 10 gives ask
   T7-plan-inks as the reason, and that ask is closed). Row: LN124.
4. **LN127: `screen.harder-way` still fails on the round's verdicts (2).** The check looks for the game's relic word on
   the Hard room's own control (its words, aria label or `data-tip`) or on a mark with `data-mark-of`
   (`harness/checks/screen/harder-way.check.ts` lines 82 to 94 and 195). `Words.relic` is unset, so the check looks
   for "relic", and the room draws a trophy glyph with "Win a trophy" in its tooltip. The plan does draw the pay: a
   trophy badge on every Hard room ahead, and "Pays a trophy" in the key (`40-run7c.png`). The burst half of LN127 can
   be read only from the round's own `pnpm gfx`. At rest after the burst the intents are true: 10, 7 and 7
   (`63-after-burst.png`). Rows: LN127, B5.24-harder-shown.
5. **A room's way out says what did not happen (2).** Two Guards won with two cells of one and no day chalked. The
   reward page then says "That's two guards in one cell, with a chalk mark on the door for each of them." It is the
   bible's fixed `close` for `a1-first-guards`, drawn whatever the fight did (`client/dress.tsx` `FIGHT_CLOSES`,
   `closing`). Row: B5.21-words (a line a person would say in that moment). Shot: `18-win-c.png`. To see it: cage the
   two guards one at a time.
6. **LN26 is answered with another thin line (2).** Round 2's answer to "louder than a thin line and one bar" is a 5 px
   timeline along the hand's band (`dress.tsx` `Timeline`, `TIMELINE_H = 5`). The fight's video dress is now one bar,
   two thin lines (Route and the timeline), the captions and the camera prop. At a glance it reads as a game with
   counters more than as a video being watched. Rows: LN26, LN18. Shots: `06-fight1-t1-1440.png`,
   `25-fight2-1024.png`.
7. **LN28: the Counting Man's attack reads cross, not dreadful (1).** The repaint gives it a small V-browed scowl on
   the same hunched body, with its hands lifted a little. The thousand eyes' repaint reads as menace: every eye is
   open, and it reaches with clawed hands. Shot: `60-attacks.png` (idle and attack, side by side).
8. **Small ones (1 each).**
   - The hits chip by the disc reads "✱ 8 /14" (8 gets past Block, of 14). This is the same x/y form as a nerve bar's
     "7/14", which means something else.
   - With nothing in the pen, the disc's tooltip title is "END TURN: HOLD THE DOOR" while the pen says "Door stays
     open". The hold tooltip says "there's nothing to shut". One setting has two names, and there is nothing to hold.
   - The plan prints "SHEET 1 OF 3", and the Route line has three parts. The content has one act (`acts: [ACT]`), the
     boss's tooltip says "win it and the run is won", and the won ending stands with the Route at one third. Both
     counts are fixed in the client (`grid.tsx` line 277, `dress.tsx` `route`).
   - The boss's intent says "Ready or Not: it gives itself 2 Counted." and not what Counted does. The status's note
     ("every hit lands harder by the count") shows only once the chip is under it.
   - The bar's dress counts (214 watching, 1 like, N subscribed) have no tooltip. "Subscribed" is the run's count of
     things caged, and no other screen shows it at rest. The shell's `DressItem` has no tip, so this needs an ask to
     the harness.
   - At 1024 by 768 a caption wraps inside its box and can leave one word on its own line: "There are grey hands
     coming / up"; "Every dryer in the laundry is / still going round," (`73-sheet.png`, `25-fight2-1024.png`).
   - The rarity pin stands over the end of a long name on a narrow face: "A Prize Nobody Asked For" on Ruth's page at
     1024 (`61z.png`), "Read Me the Rules" in the Shop.
   - Rows with wide fans draw long corridors bundled together (rows 2 to 3, and 3 to 4, on the first plan;
     `21z-rows2to5.png`). The links are right, but which end of a bundle a room joins is hard to read (LN22).
   - The screen-reader lines say "Night Guard 1 loses 5 nerve left to Surprise!": `Words.health` ("nerve left") set
     into the chassis's "loses N health" form.

## What holds

- The intro is three pictures with a line or two each. The call is told once, as the third picture, and the first
  row plays no scene. `game.json`'s graphics lanes name `content/map.ts` (LN119). SKIP works.
- The cover and the fight are his video: the bar, the window, the captions with his name, the play disc that keeps
  END TURN, and "Like & subscribe" by it in his chalk (LN17, LN24, LN25, LN27). No real site's name, red or layout.
- The pen reads by eye: bars over push, days in chalk, the door's two settings, a tick for who runs and a cage mark for
  who is caught, a burst glyph and the count of bursts, every number behind a hover. The forecasts I read matched the
  press, and a burst makes the next one hit harder (LN43's S21).
- Mixed Company, taken as a reward, was in the next fight's hand. Hard pays a trophy, then a card. The Stores pay a
  trophy with no fight, with LEAVE IT.
- The plan (LN21, LN22, LN23, B5.27): every stop's kind is marked and keyed. The way taken is in chalk, rooms walked
  past are washed grey and underlined, a Hard room left behind waits with his arrow, and a course plots in dashes.
  Hard rooms stand on rows 7 to 9 (LN33). A row with one way on is passed without a page (WORDS rule 8).
- A held thing stands behind the pen's door, and a shut one sits in its painted cage with his tag. After a reload and
  CONTINUE the cage is still there (LN40).
- Both endings: the won ending stands over Act 1's close with its exchange, two lines a page, then the run's end. The
  lost ending stands his painted sulk behind the cage.
- A pending aim keeps the hand and END TURN in view (L100). A hand of six at 1024 keeps its names whole.
- The run log replays to its end through the engine.

## Open

These wait on a filed ask or a band. The fixer cannot close them in the lane:

- `art.screens`, a band: figure-band busyness 12.6% to 16.6% against 10.5% to 12.1%, and some screens hold fewer hues
  than the accepted line (L57).
- Nan says "Take one." and nothing is offered (T5-nan-take; LN125 at A1, LN126 at G4).
- A Hard fight's trophy offer has no leave (T5-trophy-leave).
- A hand of seven or more at 1024 fans with no names (T7-fan-names, `62-hand9-1024.png`).
- During the intro and a scene the bar's buttons look live (T7-scene-click).
- A card name breaks on a narrow face (T7-name-break), and an old thing's attack shows for a flash (T7-attack-hold).
- "Guard post" (T7-post-word), The Tenant's lines (T7-tenant-moth), the loss report (T7-loss-report), no SCP credits
  (T1-credits, G1).

## Left

- I did not run the gate, the loops or the cold read. I read `run/verdicts/T7.json`, the trunk's re-gate of round 2
  on the merged harness (2026-12-12T01:03).
- I did not play one run through to the boss. The boss, both endings, the Hard offer, the Shop, Ruth's page, the Rest
  and the Stores came from the scripted saves on the hooks page. I played the burst from its save by mouse.
- I watched motion at its default only.
- I did not re-read every line of LN43's S22 to M11.
- On the hooks page, `__yard.loadSave` of `example-3` draws its caged moth standing, while the composed screen and a
  player's reload draw the cage. I did not count it against LN40.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Served a copy of the lane's last build | Rebuild in the lane | Its `build.json` is `3c759ab2`. The head after it adds records only. A looker writes nothing in the lane | Rebuild and play again |
| 2 | Read the re-gate's verdicts, not a new gate run | Run the gate | The gate remakes the composed screens in the lane's art run | `pnpm yard check --stage T7 --game beast` |
| 3 | The stuck tooltip weighs 3 | 2 | It meets every mouse player on every turn and hides a thing's nerve. It is not 4, since moving over the disc and off clears it | Weigh it 2 |
| 4 | LN26 counted as unmet | Accept the timeline as the answer | LN26's words: "louder than a thin line and one bar"; the answer is a 5 px line | Rule the dress loud enough |
| 5 | The intent under Shut counted under B5.29-page-says | Count it a tooltip's wording only | The intent's sentence says what the end of the turn will do, and the step does otherwise | Rule intents outside B5.29 |

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN44, LN115, LN116, LN119, LN124, LN125,
LN126 and LN127 (46 rows). LN127 was in the file when I started; it was not in the brief's list. No row was added while
I worked. The result lists each row.

## Done and open

Done: one look by mouse at 1440 by 900 and 1024 by 768 on Regular and Hard, the scripted saves, a replay of the run
log, and this report. Open: the seven findings and the small ones above, for the fixer; the asks and the band listed
under Open.
