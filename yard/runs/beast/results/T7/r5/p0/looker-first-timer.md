# T7 r5 p0: looker-first-timer

Stage T7 (the slice) of `beast`, round 5, part 0. Lens: a first-time player who has read nothing. I changed no code and
wrote nothing in the lane. Screens are named by number; each is
`yard-trunk-lanes/beast/scratch/T7/r5/p0/looker-first-timer/shots/<n>-*.png`.

## In one line

Round 4's build plays from the title to an ending on both difficulties, and the owner's soft lock is gone: I made the
owner's over-scare on turn 1 three times, once in the owner's own fight (the Tenant, Hard), and each time the burst was a
setback the next hand could answer. I found no defect a player cannot go on past. Eleven smaller things are hidden or
unclear, worst of them a Rest that happens off screen and a clipped number on a plate at 1024.

## What I played

- **Build:** the lane's `packages/shell/dist/beast`, `build.json` `4a13432c` (index.html `e357191894c6`), the merge of
  round 4's fix with the trunk. I copied it to my scratch and served it from there with `tools/play-server/serve.ts`.
- **Input:** a Chromium page (GPU) driven by mouse events at control centres, read as screenshots and as the tooltips
  the hovers open (`driver.mjs`, `d.sh`, `tip.sh` in my scratch).
- **Run 1, Regular, 1440 by 900, by hand** (001-114). The title, the three intro screens, fight 1 (three moths), Nan,
  the plan. I plotted a course to the Stores, then went another way. The Tenant (2B), the Laundry (3A) with a dare,
  the Read (4C), the Stores (5D, The One with the High Ceiling), the Lockers (6A), the shop, the Stores (8C), the
  Showers (9B), Cell Nine (10A), the Rest (11A), the boss. **Won at 12 of 70**; "Locked up: 19, in 12 cells", which the
  run log confirms.
- **Run 2, Hard, 1024 by 768, by hand** (115-218). SKIP on the intro, then fight 1 (two Night Guards), the Tenant,
  the Barricade, the Unknown at 4B, the Showers, a reload and CONTINUE, the Lockers, the Read, the Unknown at 8A, the
  Rest (9B), Cell Nine, the Rest (11A), the boss. **Won at 30 of 70**, the boss costing 21.
- **Run 3, Regular, 1440 by 900** (219-223): I ended the turn with no plays until the run was lost, to see the lost
  ending (decision 2).
- **Also:** the resize sweep on a fight with the door choice pending (six sizes) and on the plan (five sizes), each
  read at once and after 0.7 s (`sheet-fight-resize.png`, `sheet-map-resize.png`): no blank frame and no jump. The
  settings drawer at 1024.
- **Replay:** `pnpm sim:runlog` read run 1 (142 decisions, won) and run 2 (173 decisions, won), 0 refused.
- **Closed:** the browser and the server. The page logged no error.

## Findings for the fixer, worst first

`worst` is on the result's scale of 1 to 4. Nothing here takes 4.

1. **A Rest still happens off screen, and the stop after it opens with no map** (worst 2; ask T7-rest-seen). Three
   times: run 1's Rest at 11A went straight into the boss fight, with only a bunk chip "+21" on my plate (100); run 2's
   Rest at 9B went straight into Cell Nine's scene (199-202), and its Rest at 11A into the boss. A first-timer who
   chose to sleep sees no sleep and is in a fight before he knows where he is.
2. **A plate's Fright preview is clipped at 1024** (worst 2). Run 2, the Lockers, three things on the stage, hovering
   Duck: the Drain Hands plate (14/10, with its "+4" chip) draws the preview "→10" as "→1", the chip running off the
   plate's right edge (176, `176-crop.png`). It reads as "Duck takes it to 1". The same preview fits on a two-thing
   stage (`118-crop.png`). The plate has room for the past-nerve chip or a two-digit preview, not both.
3. **A card that needs aiming has no tooltip** (worst 2; LN160, `screen.tip-every-control`). With two or more loose
   things, hovering Surprise! shows nothing at all, where Lean on It shows "Play Lean on It" and the same Surprise! with
   one thing loose shows "Play Surprise! on Hall Moth". The aim card is a `UiButton` with no `tip`
   (`games/beast/client/fight.tsx` line 920). It is the core gesture of the fight.
4. **The first reward offers three cards that do nothing in the starter** (worst 2, tuning; asks T5-card-now,
   T7-act1-wall). After run 1's first fight: Crowd Barrier ("3 bars for each Hype"), You Haven't Heard the Prize!
   ("by the pot plus 2") and Day One Hundred ("by the days on the door") (034). The starter has no Hype, no pot and no
   held days. I took Crowd Barrier. For two fights it put up 0 bars and frightened everything 1, and its hover preview
   showed only the Loud, never the 0 bars (049). A first-timer is punished for the plain pick.
5. **The One with the High Ceiling brings back the kept-Fright relapse** (worst 2). The trophy reads "when its last
   bar is gone, everything in it walks out with its Fright kept", and the rule does so "neither riled nor calmer"
   (`mechanics/pen/press.ts` `rattle`). A thing past its nerve walks out at 0 bars and runs back in at the next press,
   into a short pen that cannot be shut, while the rattle takes twice the bars. That is the 'stays' loop LN156 took off
   the burst. Duck answers it, but the shop offered "TAKE OUT DUCK 15" (081). In run 1's Lockers the pen stood short
   for two turns, with the door unshuttable and every thing keeping its move (069-072); I got out only with a Hype
   card. Not driven to a lock; LN156's arms read the burst alone.
6. **A hand of eight or nine at 1024 is nameless spines** (worst 2; LN160). Run 2's Showers (162), Cell Nine (203) and
   the boss (209): every card but the last is a strip with a glyph and a Loud chip. The shell's hand row (ask
   T7-fan-names, answered) is not in the client yet.
7. **The Barricade's close says what did not happen** (worst 1; ask T7-close-true). I shut one guard alone and two
   together; the reward page said "They've each got a cell of their own, and one of them asked if he could keep his
   helmet on." (145).
8. **The won page keeps a forfeit for a fight that will never come** (worst 1). Run 1's boss: I played I Bet I Can with
   only the boss loose, a dare to shut the door on two that no play could meet; nothing said so until the END TURN
   forecast. The won ending's top bar then kept "Forfeit owed: 7 health. You take 7 at the start of your next fight's
   first turn." (112-114).
9. **The title's buttons have no tooltip** (worst 1; LN160). CONTINUE, NEW RUN and SETTINGS on the cover open none:
   `games/beast/client/cover.tsx` draws plain buttons, where the shell's title uses `TipButton`.
10. **A hovered card's name covers counts at 1024** (worst 1). The rightmost card's "PLAY SQUEEZE IN" stands over the
    pen's bar count, the number its preview changes (`129-crop.png`); the leftmost card's covers the draw pile (132).
11. **Words a first-timer misreads** (worst 1). The narration tells the burst's calm as "Hall Moth mends 4, to 4."
    (13 Fright down to 4 reads as healing). It tells the pen's scare as "loses 1 to Bleeding" (ask T7-pen-source) and
    a trophy as "Relic:" (ask T7-relic-word). The new-run page says Hard means "less healing", yet a Rest heals 21 on
    both (the shell's line; core `restHeal` is the same 30%).

## Seen, already filed or another stage's

- A wrapped caption centred away from its speaker (200; ask T7-caption-wrap).
- Nan's "Take one." with nothing offered (039; LN125, A1). "Gus is back in his locker" before Gus is met.
- "Waits ahead" arrows by every Hard room walked past, and "What was in them got out, and is waiting further on" with
  nothing that says what it will do (LN41, gameplay).
- The Counting Man's attack reads as a stomp with a star, not dreadful (104; LN28, open from round 4).

## Mended since round 4, checked by playing

- **The soft lock (LN152 to LN156).** Run 1 fight 1: Put Up Bars, Lean on It and two Surprise! on one moth, 13 of 8
  against 8 bars (015). The forecast said "everything in it gets out riled, back down to half its nerve"; it came
  out at 4 of 8, and Duck and the next hand shut it (030-034). Run 2 fight 1: both guards 15 of 14, push 18 against
  8; they came out at 7 of 14, and I won on turn 4. The Tenant on Hard (the owner's fight): 13 of 8 against 2 bars,
  back to 4 of 8, the next hand held and shut (129-135). No thing ran back in from Fright that had already landed.
- **LN153's means is on the screen:** Duck's text, the plate tip "Duck calms it back down to its nerve", and Duck's
  preview (each plate's "→8", the push "→18") (030, 176). The burst chip says "Next time, each of them hits twice as
  hard".
- A plotted course is a walkable chain, and re-plots from where he stands (041, 062).
- Hello, Everybody!'s Loud chip stands low in the picture, clear of the name (048). The plan's tips put the kind in
  the title ("Unknown / A fight with one or two things in it..."). The shop's own row is headed "Your deck" (080). "The Stores: a trophy" over one (064).
- Reload and CONTINUE return to the scene he left (171-172). The won endings' counts match the run logs.

## Dull or not

Not dull. Every fight was a count of Fright against bars, and on Hard each one mattered: the Barricade took me from 39
to 10, and the Hard boss was a four-turn plan (hold the moths so the pen scares it, bring it to 74 of 75, then build
64 bars and Duck it in at 50). The burst is now a mistake that costs a riled hit and a turn, not the end of the run.

The flat spots: twice on Hard a thing stood one short of its nerve, every card in hand was Loud, and the bars were too
few, so the only play was Block and END TURN (run 2, fight 1 turn 3; 8A turn 2). Run 1's first three fights on
Regular each ended in one to four turns with little at stake (LN44's data, ask T7-act1-wall).

## Late notes

Read at the start, at each append to my notes, and before finishing: 54 rows (LN6 to LN44, LN115, LN116, LN119, LN124
to LN127, LN151 to LN156, LN160, LN161), none added while I worked. The result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Played in a browser without taking the machine's browser slot | Take the slot through `packages/lock` for the 80 minutes of play | The slot is for browser jobs (loops, records, screens tools); the two other lookers drove browsers the same way; the lock showed 0 of 1 held; holding it would stall every game's loop | Wrap the driver's launch in `openInSlot` next round |
| 2 | Run 3 ended its turns with no plays, to reach the lost ending | Lose a run by hand | Both hand runs were won; the lost ending is part of the slice | Play a loss by hand |
| 3 | No finding takes 4 | Finding 5 at 3 or 4 | Every fight I played ended; the Ceiling loop was not driven to a lock | Read finding 5 higher |

## Done

- Round 4's build played whole by mouse: two runs won by hand (Regular at 1440 by 900, Hard at 1024 by 768) and one
  lost ending; a save and CONTINUE; the settings drawer; the resize sweep on a fight and the plan.
- The owner's soft lock checked three ways on this build, the owner's own fight among them: mended.
- Eleven findings, each with its screens and how to see it again. Both hand runs replay with no refusal. The browser
  and the server closed.

## Open

Worst first: findings 1 to 6, each worst 2 (1 waits on ask T7-rest-seen; 4 is tuning data with T5-card-now and
T7-act1-wall); then findings 7 to 11, each worst 1.

## Left

- Not played: the Unknown that is not a fight, a Hard room, a dare lost on Hard, motion LIGHT and OFF, NAMES on.
- The Ceiling loop of finding 5 is read from the rule and one fight, not driven to its end.
- The gate's verdicts and the cold read are the fixer's.
