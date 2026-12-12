# T7 r7 p0: looker-first-timer

Stage T7 (the slice) of `beast`, round 7, part 0. Lens: a first-time player who has read nothing. I changed no code and
wrote nothing in the lane. Screens are named by number; each is
`yard-trunk-lanes/beast/scratch/T7/r7/p0/looker-first-timer/shots/<n>-*.png`.

## In one line

Yes: a person who has read nothing can play Act 1 through from the cover. I won Hard at 1280 by 720 (59 of 70) and
Regular at 1920 by 1080 (69 of 70), by mouse. I put the owner's soft-lock state back on the board in the Tenant on
Hard at 1024 by 768: 8 bars against a push of 9. The pen burst once, the moth came out at half its nerve, and I caged
it two turns later. Nothing a player cannot go on past. The worst things left are hidden ones. A Rest still happens off
screen, even when you click it. Holding the door says who will run in next turn but not that the pen will then burst.
The Rat Swarm takes an aimed card on only two thirds of its picture. A new slip doubles the article: "The The Counting
Man runs into the pen".

## What I played

- **Build:** the lane's `packages/shell/dist/beast` at `5b98410d` (`build.json`; index.html `edf2ffaecdb8`), the round 6
  fix merged with the trunk. I copied it to my scratch and served it with `tools/play-server/serve.ts`; run logs went to
  my scratch.
- **Input:** a Chromium page driven by mouse events at control centres, read as screenshots and as the tooltip each
  hover opened (`driver.mjs`, `d.sh`, `pa.sh`, `st.sh`, `tip.sh` in my scratch).
- **Run 1, Hard, 1280 by 720** (001-096): title, the three intro screens, three moths, Nan, the plan (plotted a course),
  2E, Ruth, 3F, the shop, the Rest (off screen), the Lockers, the Stores (The Old Padlock), the Mirror, the Hard room at
  9F (two Rat Swarms; Double or Nothing), Cell Nine, a Read, the boss. **Won at 59 of 70**, "Locked up: 22, in 14
  cells" (my count agrees).
- **Run 2, Hard, 1024 by 768, the owner's seed** (097-116): `?hooks&seed=3919102971&record=1`. This build deals a
  different act from that seed (the first fight is two Night Guards), so I played the owner's way instead: every card,
  into bursts. Two over-scares on the guards, then 2A, the Tenant, where I rebuilt the owner's state exactly (114).
  Stopped after the Tenant (decision 2).
- **Run 3, Regular, 1920 by 1080** (117-166): the new-run page warned it gives up the saved run. Hands, the laundry, Two
  Chairs, a Read, the Room With No Door, the Lockers, the shop, the Tenant, a clicked Rest, Cell Nine, a clicked Rest at
  full health, the boss. **Won at 69 of 70**, "Locked up: 21, in 12 cells" (agrees).
- **Run 4, Regular, 1440 by 900** (167-171): settings (motion OFF, NAMES ON), then END TURN with no plays to the lost
  ending.
- **Resize sweep** on a fight (172-183, `sheet-sweep.png`): 1024, 1280, 1920, 2560, 1366, 1024, each shot at 30 ms and
  at 700 ms. No blank frame, no jump.
- **Replays:** `pnpm sim:runlog` read the four logs (156, 50, 135 and 4 decisions; won, abandoned, won, lost): 345
  decisions, 0 refused.
- **Closed:** the browser and the server. The page logged no error or warning.

## Findings for the fixer, worst first

`worst` is on the result's scale of 1 to 4. No finding here takes 3 or 4.

1. **A Rest still happens off screen, even when you click it** (worst 2; ask T7-rest-seen). Run 3: I clicked the Rest
   at 9C. The next frame, 500 ms later, is Cell Nine's scene (154). The heal shows only as a "+15" chip on my plate in
   the next fight (158). At 11C, at full health, the Rest left a "+0" chip and opened the boss (159). Run 1 walked
   through the Rest at 5F on a plotted course the same way (054, "You heal 9, to 70" in the screen-reader line only).
2. **Holding the door names who will run in next turn, but not that the pen will then burst** (worst 2). Run 3, the
   laundry, turn 2 at 1920 (128-130). The END TURN tip said "The pen holds: 21 bars against a push of 9 ... That takes
   two of the Hall Moths to their nerve, so they run in when you end that turn." The bars tip said 20 bars would stand
   "against a push of 9". Neither said 20 bars against 9 + 6 + 6 = 21. On turn 3 the pen read "Pen will burst". Duck and
   Lean on It were in my hand, so I held. A hand of Loud cards only would have made it worse: each Loud card adds 1 to
   both runners. Round 6's mend (its row 6) names the runners. It does not add their push to the next turn's sum.
3. **The Rat Swarm takes an aimed card on only two thirds of its picture** (worst 2). The aim box is centred on the
   swarm's feet (`client/fight.tsx` 712 and 1082, `figureWidth`), but the rats are drawn further left. 1280 by 720, the
   Hard room: rats from x 475 to 790, box `[589,302,206,122]` (067, `067-crop-swarms.png`). With Surprise! armed, a hover
   at x 530 showed the Loud preview only (→6 on both), and a click there did nothing; the card stayed armed. 1920 by
   1080, Cell Nine: rats from x 600 to 1115, box from 785 to 1127 (158). Round 6's mend (its row 7) widened the box, but
   not toward where the rats are.
4. **The first rewards keep offering cards the starter cannot use** (worst 2, tuning; asks T5-card-now, T7-act1-wall).
   Run 3, the Room With No Door (140): Turn It Up (Hype), Tally (days), A Prize Nobody Wanted (the pot). All three. Run 1,
   the first reward (019): And the Prize Is... (the pot), Jump Cut (days), Read Me the Rules. The starter makes no Hype,
   pot or days.
5. **Flat turns, and a last boss that does not threaten** (worst 2, tuning; ask T7-act1-wall, LN44). The Counting Man
   cost me 1 health on Regular (70 to 69, three turns) and 5 on Hard (64 to 59). Flat turns: run 2, the second guard,
   turns 5 and 6, where my hands held 2 bars at most and the guard's Cut the Bars took 2 each turn (109); run 3, the
   laundry turn 1 and the Tenant turn 1, hands of Surprises and one Lean on It, 2 bars against a push of 6 (150).
6. **"The The Counting Man"** (worst 1; new since round 6). Both boss fights, the END TURN tip: "The The Counting Man
   runs into the pen ... The The Counting Man stays behind the door", and "The door shuts on the The Counting Man" (090,
   091). The cause: `client/pen.tsx` 52, `namesSaid`, writes `the ${x}` for one thing of a name, and this name already
   starts with "The". It came in with round 6's row 20.
7. **The push chip's tooltip is titled by the thing's class** (worst 1; B5.21-words). Hover the 6 under a moth: "SAFE /
   Once it's in the pen, it will push on the bars with 6." (184). The same chip is labelled "Push" with NAMES on. Drain
   Hands' reads "Euclid", the Counting Man's "Keter". A first-timer reads "Safe" as "harmless". The game says what Keter
   means only in the last ending line ("Keter means it gets out", 093). `CLASS_WORD`, `client/fight.tsx` 213.
8. **The map's paths are hard to follow by eye** (worst 1; LN22). The ways are drawn as bundles of double lines that
   run side by side and pass under rooms they do not join. At 1920 I read the fight at 3D as leading to the Rest above
   it. It leads only to the Read at 4F (`126-crop-rows3-5.png`; the page's own `data-path` list says `3b>4c` only).
   Clicking a room to plot a course shows the way, so a player can find it. The picture alone does not show it.
9. **Dead Air is drawn see-through, so the card under it shows through it** (worst 1). In a fanned hand its grey face
   lets the neighbour's edge show through its title (058, `058-crop-hand.png`; 075). It reads as two cards stuck
   together.
10. **Two words for one thing: "rattle" and "knock off"** (worst 1). Hold the Door says "Nothing rattles this turn". The
    plates, the bars tip and the forecast say a held thing "knocks 1 bar off each turn". The rattle tip explains it
    (shop, 049), but a first-timer meets "knocks off" first and does not know "rattle" is the same thing.
11. **The Lockers scene puts the shut locker its line points at behind the Beast** (worst 1). "Every locker ... is
    hanging open and empty, except the one on the end" (054 at 1280, 141 at 1920): the shut end locker stands behind his
    head and camera. No "things crowding round it" are drawn.
12. **Round 6's open look items, still as they were** (worst 1 each; LN26, LN28, LN165). The fight reads as a game with
    a video's counts (likes, chapters and the faint channel mark are there; 122). The Counting Man's attack frame is his
    idle leaning forward, face still hidden in his glove (087 at 1280, 163 at 1920). Every fight room is the one
    corridor: the laundry, the Lockers, the Room With No Door ("four blank walls"), Two Chairs, Cell Nine (042, 055, 138,
    158).

## Seen, already filed or another stage's

- Nan's "Take one." offers nothing (022; T5-nan-take, LN125).
- Rooms whose lines name what the fight does not hold: the coat rack over an Office Chair (027), the Tenant's man
  reading the paper over one Hall Moth (113), Cell Nine's scene and win line naming the Counting Man (073, 078), "Gus is
  back in his locker" (059) (T5-room-story, T7-tenant-moth, T7-cell-nine-line, T5-gus-early).
- "That's two guards in one cell" after I shut them in two cells (110; T7-close-true).
- A Hard fight's trophy offer has no way to leave it (071; T5-trophy-leave).
- Hard rooms walked past: ↑1, ↑2, ↑3 in the top bar; the boss held two moths either way (T5-walked-hard).
- The new-run page says Hard means "less healing"; the Rest says "heal up to 21" on both (T7-hard-healing).
- The lost ending gives no count of what he locked up (171; T7-lost-cells).
- The screen-reader line says "Relic: The Old Padlock" (sr-only; T7-relic-word).

## Mended since round 6, checked by playing

- **The soft lock (LN152 to LN156).** The owner's state, 8 bars against a push of 9 in the Tenant on Hard (114): the
  burst left the moth at 4 of 8, outside the pen, and it did not run back in on Fright it already had (115). Guard B on
  Hard: 24 of 14 against 14 bars, out at 7 of 14 (105-108). Every fight I played ended in my favour.
- **LN153's means.** Duck is in every starter I drew. Its hover previews each plate and the push (20 → 14, push 14 → 8,
  103), and it brought a guard 6 past its nerve back so the pen held.
- **An unaffordable trophy or card now says what it does** (147, 148).
- **NAMES ON labels the push chip "Push"** (170).
- **Spines show their numbers** in hands of eight and nine (062, 075), and a hand of seven at 1280 names its spines
  (031).
- **The forecast names the things the pen's scare sends in** (finding 2 is what it still leaves out).
- **The Lockers and Cell Nine stand-ins draw lockers and tally marks** (054, 073; finding 11 is the lockers' framing).
- **Tooltips.** Every control I touched opened one: the title, the new-run page, settings, the map's rooms, hand cards,
  aim cards, the door, END TURN, undo, the piles, the top bar's chips, the shop, rewards, trophies, the Read.

## Dull or not

Not dull while there is a choice to make. A fight is a count of Fright against bars, and the forecast makes each press
a small sum. The dull parts are finding 5: turns with nothing to do but block, and a last boss that takes almost
nothing from a first-timer. Both my won runs ended above 59 of 70.

## Late notes

Read at the start, at each append to my notes, and before finishing: 56 rows (LN6 to LN44, LN115, LN116, LN119, LN124
to LN127, LN151 to LN156, LN160, LN161, LN163, LN165). LN165 was in the file at my start though the brief's launch list
ends at LN163; I took it. No row was added while I worked. The result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I played in a browser without taking the machine's browser slot | Hold the slot through `packages/lock` for the hour of play | The slot was free; holding it through hand-paced play would stall every loop. Rounds 5 and 6 did the same | Wrap the driver's launch in `openInSlot` |
| 2 | Run 2 stopped after the Tenant (logged "abandoned") | Play the owner's seed to the end | This build deals another act from seed 3919102971; the point was the owner's state, rebuilt by hand in the Tenant | Play a full run on that seed |
| 3 | I started the owner's seed through the page's test hooks (`?hooks&seed=...&record=1`) | Only random seeds | The page offers no seed to a player; the hooks page records with `record=1` and replayed | Drop run 2 |
| 4 | Run 4 reached the lost ending by ending turns without playing | Lose a run by hand | Both full runs were won | Play a loss by hand |
| 5 | No finding takes 3 | Finding 1 or 2 at 3 | Every fight ended; each burst was answered within two turns | Read finding 2 higher |

## Done

- This build played whole by mouse from the cover at three sizes of the grid. Two runs won (Hard 1280 by 720, Regular
  1920 by 1080), the owner's soft-lock state rebuilt and played out on Hard at 1024 by 768, one lost ending, settings,
  and a resize sweep across the grid.
- 12 findings, each with its screens and how to see it again, plus 8 seen items already filed. Four run logs replay to
  their final state with no refusal. The browser and the server are closed.

## Open

Worst first: findings 1 to 5, each worst 2 (1 waits on ask T7-rest-seen; 4 on T5-card-now and T7-act1-wall; 5 on
T7-act1-wall). Then findings 6 to 12, each worst 1.

## Left

- Not played: the Stunt Mat, an Unknown that is not a fight, a Hard room on Regular, motion LIGHT and LIVELY in a fight,
  the keyboard.
- The owner's exact act from seed 3919102971 cannot be reached on this build; the fixer reads it by `pnpm sim:runlog` on
  the replay checkout (LN156).
- The gate's verdicts and the cold read are the fixer's.
