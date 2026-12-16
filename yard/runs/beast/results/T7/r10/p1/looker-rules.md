# T7 r10 p1: looker-rules

Stage T7 (the slice) of `beast`, round 10, part 1. Lens: the rules (`docs/yard/beast/mechanic/synthesis.md`) and the
owner's rows. I changed no file of the lane. Build read: the lane's client at `5d98ae01-dirty` (the fixer's tree,
build `df27e660cd0c`), served from a copy in this seat's scratch. Screenshots and run logs named below are in this seat's
scratch folder (`pnpm yard stage scratch T7 --game beast --round r10 --part p1 --seat looker-rules`).

**In one line.** The cage's rules hold on the screen, and every control says what it does. But on the 3D stage, the
stage every player with WebGL sees, a shut moth, guard or drain hands is drawn knocked flat on the open floor with no
cell. A thing in the cage leaves its plate behind at its empty home. And the door that wins a fight is never drawn.

## What I did

- **By mouse, Hard, Act 1 whole.** I played from the title, through the three intro pictures, eight fights (one of
  them Hard), two rests and the Counting Man. I won at 29 of 70. I played at 1440 by 900, then 1024 by 768 for the
  Barricade and the Showers, then 1440 again. The run log is `r-c06ec346`, 172 actions. `pnpm sim:runlog --bot none`
  replays it to "won", with nothing refused.
- **By mouse, Regular.** I started a new run, burst the cage on purpose in the first fight, and read the result.
- **In the text game** (`pnpm play:session`, the same pack): one act on Regular and one on Hard on the slow line, for
  LN185 (3). I also branched single fights from the same start to play the line that shuts the door as soon as it can,
  and played a dare in the text game.
- **Read by eye:** the fixer's composed screens (`art-runs/yard-beast/final/gloss/screens/`, `scenes/`) and the gfx
  shots for the frames I did not reach by mouse (shop, marks, dare, credits, the lost ending).

## Findings, worst first

1. **On the 3D stage a shut thing is drawn knocked down, not caged** (worst 3; LN194, LN40, synthesis 12.1, the
   packet's "Caged, not killed").
   - **What shows.** After a door shuts, a Hall Moth, a Night Guard or the Drain Hands lies flattened at its home on
     the open floor. No cell or bar is drawn round it, and it looks the way the fallen staff look. The tooltip says
     "Caught. It's shut in a cell for the rest of the fight". Only the Office Chair gets a drawn cell.
   - **Shots.** `09-turn2` (Hard, fight 1, turn 2, 1440), `19-t3`, `27-bar-t3` (1024), `57-cell9-t2`. For contrast,
     `49-hold-key` shows the chair in its cell.
   - **Cause.** `yard/games/beast/client/fight.tsx` draws `CellOver` only when `look.cagePainted` is false, that is,
     when the 2D art has no `defeat` pose. The 2D defeat poses are caged pictures. The 3D stage draws a figure of kind
     `down` (`table.tsx`, a shut thing) as its own flattened model, so the painted cell is never seen.
2. **A thing in the cage leaves its plate at its empty home** (worst 2; L74: "a status is a chip under its owner").
   - **What shows.** The thing is drawn in the cage by the hero, with its intent lifted over the cage. Its Fright bar,
     panic, push and chips stay in its old column over empty floor.
   - **Shots.** `32-three-in` (1024): three plates over empty floor and all three things in the cage. On
     `cells-1440x900` and `cells-1024x768` a fallen body lies at the empty home, so "12/8 +4" reads as the body's.
   - **To see it.** Run any thing into the cage.
3. **The door that wins the fight is never drawn** (worst 2; synthesis 2.8, LN194).
   - **What shows.** On the press that shuts the room's last thing, the things leave the cage and the page cuts to the
     reward within about 0.3 s. The cage's one verb is the door shutting, and the door that wins is not seen. At the
     boss, the act's closing picture makes up for it.
   - **Shots.** `29-last-a` to `29-last-c` (1024), `33-a` and `33-b`, and `20-shut-anim1` (1440): the cards grey out,
     and the next frame is the reward page.
4. **The days on the run page have no reason to be higher** (worst 2; LN171, LN181).
   - **What shows.** A cell's tooltip says "You chalk a day on its door for each row of the plan you climb. It's for
     the video, and changes nothing in a fight."
   - **What the row asks.** A player can now say what the days do: nothing. LN171 also asks why a player would want
     the count higher, and nothing answers that.
   - **Who takes it.** Give the days a job, or take the count off the page. That is the mechanic's or the owner's call.
     The fixer files it.
5. **The first fight teaches nothing by script** (worst 2; synthesis 2.9, LN172).
   - **What the rules say.** "The first fight teaches three things by script: a thing's nerve filling, bars over push,
     and Loud."
   - **As built.** Nothing in the client or the content scripts a first fight. Mine were three Hall Moths, The Drain,
     and two Night Guards with a hand of no bars. The tooltips carry it all.
6. **The prize's tooltip is untrue on the Counting Man** (worst 1; B5.29-page-says, synthesis 9).
   - **What it says.** "It holds a prize, so it does nothing on its next turn."
   - **What the engine does.** It counts the move he loses. In boss turn 3 he held a prize and skipped, and his
     Counted still went from +2 to +3.
7. **A dare won at the door that ends the fight pays with no word** (worst 1; synthesis 6). In the Showers I bet on
   three, and the last door shut on three. Prize money went from 33 to 57 on the reward page, and nothing said the dare
   was won (`33-a`, `33-b`).
8. **Row 11 offers four Rests that each lead to the boss** (worst 1; LN379, B5.24). The page draws one option as four
   choices. This is the map's rows (content), on every seed I played.
9. **"You slept. Go on." comes after the next row's scene** (worst 1). I slept at 9b. Cell Nine's scene (row 10) played
   first, and then the result of the rest at row 9.
10. **On the 3D stage the Counting Man attacks with his afraid face** (worst 1; LN28). Shots `61-boss-atk1` and
    `64-cm-atk1`, during his hits of 9 and 17. This is the look's call. I record it as data.
11. **Ordinary rooms play themselves** (worst 1; LN170, data for the mechanic and the pool).
    - **What a turn asks.** With no energy every card gets played, so a turn is an order. Bars go first and Duck goes
      last.
    - **Where it bit.** In most rooms the slow line and the fast line were one line (below). In the Hall Monitor's
      third turn the hand was five quiet cards and asked nothing.
    - **Where the tension was.** The Barricade's cut bars and the boss.

## What holds, checked against the rules

- **The intro.** It is three pictures, with the call told once on the third (LN119, B5.24-intro-pictured).
- **The two ends of the turn.** When the cage is short, both ends are drawn with their prices:
  - HOLD DOOR shows "−4", then "−20", then "−8" with Spare Key at 1 a bar.
  - END TURN shows the heads that get out and the hits.
  - Each tooltip says what it does: "End turn: the cage bursts (2 get out)"; "hold the door (take 4) ... the fight is
    won" (LN24, L61, LN153).
- **The burst** (LN152, LN155). It leaves the thing at half its nerve (7 of 14), Cornered 1, hitting 13 for 9. Nothing
  re-bursts from Fright that already landed.
- **Duck** calms the cage to the nerve, and its preview shows it before it is played.
- **Nothing waits in the cage** (LN179, LN184). Every end of turn empties it.
- **The pot is gone** (LN173, LN182).
- **The counts.**
  - Hype shows as a chip on his plate once a trophy names it (LN175).
  - The dare chip shows bet, forfeit and pay: "3 7 15".
  - Counted, Cornered, the prize and Hiding are each a chip under their owner, with a hover.
- **The map and the run.**
  - The map shows every stop's kind ahead and draws each Hard fight's trophy. The key is on the plan (LN21, LN22,
    LN23, B5.24-harder-shown, B5.27-run-page).
  - Money is on the top bar of every page I met: fight, map, reward, scene, rest (LN294).
- **The fallen.** Hovering a body gives "They liked 8 of your videos and were a subscriber." No text says they serve no
  purpose (LN205, LN207).
- **The credits.** They carry the SCP-3125 line with "What the game makes from it is shared under the same licence."
  (LN230, LN356).
- **The shop.** Its deck row says "Nan keeps the greyed cards in: every deck needs them." (LN185 (2), from the
  recorded frame).
- **A pending choice** keeps the hand and puts "ON TOP 1" where the end of the turn stands (L100).
- **Tooltips.** Every control I pointed at had one: ends, plate, counts, piles, dress counts, map stops, trophies and
  cells.

## LN185 (3): the safest slow line (LN180)

The slow line: bars first, a little Block, no thing brought in unless the bars hold the whole room, and no hurry.

**Regular, text game, dev seed 1000353.**

| Stop | Turns | Health |
|---|---|---|
| 1a The Drain | 3 | 70 to 57 |
| 2a Coat Rack | 2 | to 52 |
| 3a Drains | 2 | to 48 |
| 4a Barricade | 3 | to 25 |
| 5c Crates | 3 | to 11 |
| 6a Lockers | 2 | to 8 |
| Rest | | to 29 |
| Prize Cupboard | 1 | 29 |
| Cell Nine | 2 | to 19 |
| Rest | | to 40 |
| Counting Man | lost on turn 8 | 0 |

At the Counting Man it lost one Fright short of the cage, with 62 bars standing and 10 Hype unspent. The slow line wins
every room and loses the act. It also took bars and Block cards at every reward, so it had too little Fright for the
boss.

**Hard, text game, dev seed 1000360.**

| Stop | Turns | Health |
|---|---|---|
| Hall Moths | 2 | 70 to 63 |
| Coat Rack | 3 | to 50 |
| Barricade | 4 | to 27 |
| Rest | | to 48 |
| Showers | 3 | to 21 |
| Lockers | 2 | to 11 |
| Stores, Rest | | to 32 |
| Gym | 3 | to 22 |
| Cell Nine | 3 | to 17 |
| Rest | | to 38 |
| Counting Man | turn 6 | see below |

At the boss's turn 6 I had 9 health, 13 hits shown, no Block in hand and the Counting Man at 56 of 75. The slow line
dies there. I won only by leaving it: Rattle the Bars turned all 28 bars into Fright, the run-in left the cage 1 short,
and I held the door for 2. I won the act at 7 of 70.

**Beside the line that shuts as soon as it can,** each pair from the same start:

| Fight | Slow line | Fast line |
|---|---|---|
| Regular, Crates | 3 turns, 25 to 11 | 2 turns, 25 to 22, with a door held 1 short for 2 |
| Hard, Coat Rack | 3 turns, 63 to 50 | 2 turns, 63 to 59 |

In the other rooms the hands made the two lines the same line.

**What pressed me to finish:** the room's hits every turn, since the cage empties at every end of turn and nothing in it
waits, and at the boss his count, which rises with every move. Bars kept in an empty cage are no shelter.

**By mouse, Hard** (the fast line): won at 29 of 70. The cost per fight:

| Fight | Health lost |
|---|---|
| Hall Moths | 7 |
| Laundry | 7 |
| Barricade | 13 |
| Showers | 13 |
| Fire Door | 0 |
| Lockers | 1 |
| Hall Monitor (Hard) | 6 |
| Side by Side | 14 |
| Cell Nine | 8, the door held with Spare Key |
| Counting Man | 14 |

## LN163: can a person who has read nothing play Act 1 from the cover?

By the rules, yes. Every control and count says what it does on hover, both ends of a short turn show their price, and
I played Act 1 through by mouse on Hard from the cover. Three things work against a cold reading:

- finding 1, where caging looks like knocking down;
- finding 2, the plates left behind;
- finding 5, the first fight that teaches nothing by script.

The first-timer seat is the judge.

## Known asks seen again (not filed again)

- `T4-nan-order`. Nan's three trophies are offered before "This is Nan.", and her own "Take one." comes after the
  choice.
- `T5-walked-hard`. "Hard rooms walked past: 2. What was in them got out, and is waiting further on". The boss fight
  holds none of them.
- `T5-gus-early`, `T5-barricade-close` (text run: "each got a cell of their own" after a cell of two), `T7-close-true`
  (Coat Rack: "It's in its cell" after a cell of two), `T7-cell-nine-line`, `T7-ruth-cold`, `T7-won-speaker`.
- `T7-choice-words` ("Put on top Surprise!", with no line), `T7-hook-site` (the cover names a real site),
  `T7-name-five`.
- In the text game, a bare "End turn" on a short cage takes the burst, the first end listed. This is protocol's, not
  this stage's.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I played LN185 (3)'s act-long slow lines in the text game on the same pack, and the mouse run on the fast line | Both slow lines by mouse | One browser slot serves the whole machine, and other seats held it for about 70 minutes. The engine and the pack are the client's | Play the slow lines by mouse |
| 2 | I served a copy of the lane's build from my scratch with its own run-log folder | `yard play --build` | That command reused the first-timer's server and would have logged my runs into the first-timer's scratch | Use the shared server |
| 3 | Finding 1 is worst 3, not 4 | Worst 4 | Play goes on, and the tooltip says "Caught" | Raise it |
| 4 | Findings 4, 5 and 8 go to the fixer to route (mechanic, content, map) | Leave them out as not this stage's | They are where the slice does not do what the rows and the rules say | Drop them |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing. It held 121 rows each time,
LN6 to LN390. Each row is in the result as taken or not mine.

## Done and open

**Done.**

- Act 1 by mouse on Hard at two sizes, won and replayed.
- The first fight of a Regular run, with a burst.
- The slow lines on Regular and on Hard in the text game, with fight pairs.
- The owner's rows and the rules checked one by one, as above.

**Open, worst first** (each the fixer's; none waits on an ask):

- Shut things on the 3D stage are drawn knocked flat with no cell.
- Caged things' plates stay at their empty homes.
- The fight-ending door is never drawn.
- The days have no job (LN171).
- The first fight teaches nothing by script.
- The prize's tooltip on the Counting Man.
- The dare won at the last door pays with no word.
- Row 11's four Rests.
- The order of the rest's result after the next row's scene.
- The 3D Counting Man's attack (LN28).
- Rooms that play themselves (LN170 data).
