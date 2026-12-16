# T7 r10 p1: looker-screen

Stage T7 (the slice) of `beast`, round 10. My lens is the screen at every size of the grid, with every control and every
state shown. I changed no code and filed no ask. My shots, the driver, the run logs and their replay are in my scratch
folder (`pnpm yard stage scratch T7 --game beast --round r10 --part p1 --seat looker-screen`): `shots/`, `runlogs/`,
`driver.mjs`, `chk.py`, `lg.py`, `replay.log`.

## In one line

The round's build plays from the cover to an ending by mouse, at 1024 by 768 and at 1920 by 1080, with spot play at
1280 by 720. No control is off the window, cut or covered on any page I reached, at any of the five sizes. Nothing
stops a player. The owner's soft lock stays mended. These are the main problems:

- On the 3D stage, a shut moth or guard has no cell. Moths lie flat like the dead staff, and a shut guard stands
  shrunk at its home.
- The run's last END TURN does not say the run ends.
- Clicking a card that has only one way to play does nothing. Only a drag plays it.
- At 1024, a narrow card's peek is covered by its own tooltip.

## What I played

I played the lane's build (`build.json` "5d98ae01-dirty": the integrator's last checkpoint with the p0 fixer's mends).
The first-timer made it with `pnpm yard play --game beast --build` at 14:37Z. I copied it to my scratch and served it
with the bundled play server, with run logs to my scratch. I played it by mouse in a headless browser, in the browser
slot, from 15:20Z.

- **Run 1: Regular, 1024 by 768, seed 4242, lost.**
  - The title, the new-run page and the intro's three screens.
  - Fight 1, the moths: a held door, then a shut.
  - Nan's offer, then Nan's scene, then the plan.
  - 2A, the Coat Rack: a burst, then two held doors.
  - Ruth's scene, and 3B, an Unknown, with Read Me the Rules' choice.
  - The Stores, and the Shop: a take-out and a buy, after which the visit ends.
  - The row-6 scene and the lockers.
  - A Rest (Sleep), and a Shop with nothing I could pay for.
  - 9B, Hard: the Hall Monitor and a guard, and its trophy pick.
  - Cell Nine's scene and fight, with a dare met.
  - A Rest (Ruth's page), and the boss at 2 health.
  - The lost ending, "LOCKED UP: 15, IN 11 CELLS", which matches my count.
- **Run 2: Hard, 1920 by 1080, the owner's seed 3919102971, with NAMES on and lively motion. Left in play.**
  - The credits and settings drawers, fight 1 (two guards) and Nan.
  - 2A, The Tenant, played as the owner played it.
  - The boiler room at 1280 by 720 with NAMES on, and the deck and map drawers mid-fight.
- **Checks.** At every state I reached, a check at all five sizes:
  - a control off the window, cut by itself or a parent, or covered at its centre;
  - a control with no tooltip.
- **Resize.** I resized mid-fight, from 1920 by 1080 to 1280 by 720, with frames at 0 to 600 ms.
- **Replay.** `node packages/sim/bin/runlog.ts <my runlogs> --bot none` read 2 runs and 130 decisions, with 0 refused.
  The page logged no errors.

## Findings

These are worst first, on the result's scale of 1 to 3. No defect I found stops a player from going on.

1. **On the 3D stage, a shut moth or guard is drawn with no cell (2).**
   - **What I saw.**
     - Shut Hall Moths lie flat on the floor, in the same pose as the fallen staff (run 1, fight 1, `16-hold-end`).
     - A shut Night Guard stands shrunk and crouched at its home, like a smaller loose guard (`111-boiler-t2`,
       `99-hard-two`). Its hover says "Caught", but by eye it is still in the fight.
     - A shut Office Chair does get a cell (`40-fight5-2560x1440`), so one screen draws two shapes of "caught".
   - **Cause.** `yard/games/beast/client/fight.tsx` draws `CellOver` only where `look.cagePainted` is false, which
     means where the 2D caged pose is not painted. The 3D stage does not draw that painted pose. It draws `kind: "down"`
     lying flat.
   - **Rule.** `table.tsx`'s own contract says a shut thing stands "down in its own cell for the rest of the fight". LN40
     says to draw the caged.
2. **The run's last END TURN does not say the run ends (2).**
   - **What I saw.** In run 1's boss fight, at 2 health with 5 Block, END TURN's tooltip said "Nothing is in your cage,
     so its bars stay up. Then they hit you for 8, and 3 gets past your Block." The row under it showed "✷8 ✚−3".
     Pressing it ended the run (`91-prize`, `92-lose-end`).
   - **What it said before.** Round 7's build said "That takes all your health, and the run ends." Nothing in the lane
     says it now.
   - **Cause.** `client/cage.tsx` `hitsLine` has no case for hits that take all his health.
   - **Rule.** B5.29-page-says: the page says what the step does, and this step ends the run.
3. **Clicking a card that has one way to play does nothing (2).**
   - **What I saw.** Clicking these cards does nothing, single or double: Duck, Put Up Bars, Hello, Everybody!, and
     Surprise! once one thing is left. Only a drag plays them.
   - **The tooltips.** A card with several targets says "Drag it onto a loose thing, or click it and then the thing".
     A card with one way to play gives only "Play Duck", with no line. So a player who has learned to click a card
     clicks Surprise! and then the last moth, and nothing happens (run 1, fight 1, `20-pick`, `20-after`).
   - **Cause.** `fight.tsx` plays such a card through `ActionButton keyboardOnly`, as the template does
     (`yard/harness/scaffold/client/fight.tsx`).
   - **Rule.** B5.4-tip-every-control: a tooltip says what its control does.
4. **At 1024, a narrow card's peek is covered by its own tooltip (2).**
   - **What I saw.** Pointing at a narrow Jump Scare grows its peek above the slot. The card's tooltip ("PLAY JUMP
     SCARE / Drag it onto a loose thing…") then opens over the peek's words, so the card cannot be read while pointed
     at (`35-peek-js`).
   - **Why it matters.** Narrow faces are common at 1024 once cards are played.
5. **The two ends' forecasts run together (1).**
   - Under HOLD DOOR and END TURN, the two rows of numbers stand side by side as one line, for example "✚−12 ✷4+?
     ▥1 ✷10+?". It is not plain which numbers belong to which end (`32-short`, the `15-twoends` sweep).
   - The tooltips are right. The row at rest is the problem.
6. **A burst draws stale counts for up to 1.5 s (1).**
   - **The thing's line.** Its line vanishes, and its Cornered glyph stands alone on the floor (`33-burst`, frame 0;
     `105-burst`, frame 0).
   - **The cage's plate.** It keeps "6 / 8, 2 bars short" after the cage is empty (`105-burst`, frames 1 and 2), and
     "0 / 6, 6 short" for about 1.5 s in the Coat Rack.
   - **History.** This is round 7's finding 2's class.
7. **Nan's offer comes before the player meets Nan (1).**
   - After fight 1, the page says "NAN HAS KEPT THESE FOR SIXTY YEARS. TAKE ONE:".
   - Then her scene plays and ends "I've kept these for sixty years. Take one.", with nothing offered. This happens on
     both difficulties (`25-after-pick`, `28-nan-2`).
   - LN125 and LN126 place the offer after the first fight's rewards. The scene still plays after it, and still says
     "Take one."
8. **The map's way taken has no key entry (1).**
   - **The way taken.** It is drawn as a solid pink line, which is what the key calls "Walked past" (a room skipped).
     "Your route" is keyed as a dashed line (`63-after-lock`, `64-rest`).
   - **The map drawer at 1280.** The Beast's face covers row number 3 (`113-mapdrawer-1280x720`).
9. **The winning shut is not seen (1).** On the last END TURN of a fight, the page goes to the reward about 0.7 s after
   the press, before the shut plays (`23-win` film). "Nothing pops in" ("Alive").
10. **The played pile, small faults (1).**
    - With NAMES on at 1280, the top played card's rarity pin covers the "A" of DISCARD (`z-piles-names`).
    - With NAMES off, at every size, that card's Loud number is cut by 3 px (text 37 px wide in a 34 px box).

These were seen again and not counted, because each is an open ask:

- `T7-name-five`.
- `T5-twin-numbers`: "Hall Moth 2" and "Hall Moth 3", with no 1.
- `T5-room-story`: the Coat Rack's line, over an Office Chair.
- `T7-tenant-moth`: "This man", said over a moth.
- `T7-cell-nine-line`: the Counting Man, named over rats.
- `T5-gus-early`.
- `T7-choice-words`: "Put on top Surprise!".
- `T7-hook-site`: the cover's "the Beast of YouTube".
- The Beast is cut at the stage's left edge, as the p0 verifier noted.

## What passed

- **Controls.** No control is off the window, cut or covered, and every control has a tooltip, at all five sizes, on
  these pages:
  - the title, the new run, the intro's three screens, and the fight in each state I reached;
  - the rewards, Nan's offer, the plan, the Stores, the Rest and Ruth's page;
  - both Shops, the credits and settings drawers, the deck and map drawers, the boss and the ending.

  Two things the check flagged are not faults. The prices' ", for" is unseen by design. The SKILL and SCARE tags'
  overflow is not drawn.
- **Resize.** Mid-fight resizing blanked nothing, and nothing jumped.
- **The owner's soft lock (LN152, LN155, LN156).** I played the Tenant as the owner did: Hard, seed 3919102971, the
  moth frightened past its nerve.
  - The forecast offered "hold the door (take 4)" or "the cage bursts (1 gets out)".
  - The burst left the moth at 4/8, Cornered, with the bars at none.
  - On turn 2, Lean In Hard and Put Up Bars shut it in.
- **The ends.** Holding the door, a burst and a dare met each read as the tooltips forecast:
  - "take 16" with Duck brought down to "take 4";
  - "You win the dare: 15 prize money";
  - Cell Nine's three shut in on a held door.
- **LN153.** Every deck holds Duck and the held door, and HOLD DOOR is drawn beside END TURN whenever the bars are short.
- **LN171, LN173, LN179.** The fight keeps no pot and no tally.
  - The days stand only on the plan's LOCKED UP card. Its hover says they change nothing in a fight.
  - Nothing waits in the cage: every END TURN shuts it, holds it, or bursts.
- **LN208.** On the 3D stage, the fallen lie at the back of the room, not in the cage and not under the things. The
  p0 fixer's mend holds.
- **LN22, LN23, B5.24, LN294.**
  - The plan shows every room's kind ahead, with a trophy pin on each Hard room, whose tip reads "pays a trophy".
  - Prize money is on every page.
- **Is it dull?** No. Each fight asks a real choice at END TURN: bars now, Duck, or how far to frighten. The Coat Rack's
  turn 1 showed it: "take 16", then Duck, then "take 4".

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Played a copy of the lane's `--build` folder from my scratch, served by the bundled play server | Run `pnpm yard play --game beast --build` myself | That command rebuilds into the one folder the first-timer's server was serving, and a second run would send my run logs to that seat's folder | Rebuild and replay my run logs |
| 2 | Waited for the browser slot (about 45 minutes) | Play beside the other lookers | The machine was at load 40, and `slots.browsers` is 1 | None needed |
| 3 | Filed no ask. Finding 3's cause is the template's `keyboardOnly`, and finding 7 is partly the content's scene order | File asks to the harness and gameplay | A looker fixes nothing and reports. The fixer decides where each mend lives | File them from this report |
| 4 | Rated findings 1 to 4 as 2 | Rate finding 2 (no lethal warning) as 3 | The numbers under END TURN still show the loss to a reader who sums them, and the run ends by the rules | Raise it in the result |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes and before writing this. It held 121 rows each
time, LN6 to LN390. Each row is in the result.

## Done

- Two runs by mouse: Regular at 1024 (lost at the boss), and Hard at 1920 and 1280 (left in play).
- Every state I reached was checked at all five sizes, with a mid-fight resize.
- The replay read 0 refused. The browser and the server are closed.
- 10 findings, with shots.

## Open

Findings 1 to 10 above, for the fixer, worst first.

## Left

- I did not play the 2D stage, which is the one a player without WebGL sees.
- I did not reach a won ending, the Counting Man's attack, or an act's close.
- I did not hover a fallen body.
- I did not read the composed screens' band (`art.screens`) or the cold-read list.
