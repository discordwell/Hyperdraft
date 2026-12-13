# T7 r3 p0: looker-first-timer

Stage T7 (the slice) of `beast`, round 3, part 0. Lens: a first-time player who has read nothing. I changed no code and
wrote nothing in the lane. Screens are named by number; each is
`yard-trunk-lanes/beast/scratch/T7/r3/p0/looker-first-timer/shots/<n>-*.png`.

## In one line

The slice plays from the title to both endings, the call is told once, and the won ending now says the run is won. A
first-timer still meets eighteen things that are hidden or unclear. The worst: the plan's corridors still run together,
the end-turn tooltip stays open over the next turn, and the end-turn forecast leaves out a dare's forfeit (17 health in
one turn).

## What I played

- **Build:** the lane's `packages/shell/dist/beast`, `build.json` `3c759ab2` (the lane's head `5acbb4e6a` adds only art
  records). I copied it to my scratch and served it from there with `tools/play-server/serve.ts`, so a rebuild could
  not change it while I played.
- **Input:** a headless Chromium page driven by mouse events at screen points (clicks, one drag, hovers), read as
  screenshots and as the tooltips the hovers open (`driver.mjs`, `d.sh` in my scratch).
- **Run 1, Regular, 1440 by 900, by hand:**
  - The intro (004-006), then the first fight at once: two Night Guards, won on turn 4 (007-046).
  - Nan's scene, the plan, three moths (061-079), Ruth's scene, an Unknown with an Office Chair (086-091), an Unknown
    with Drain Hands (094-095), the shop (097-100).
  - The row-6 fight of three (102-116), then the Hard room at 7C: the Hall Monitor and a Night Guard (120-142).
  - Lost there. The lost ending (143-144).
- **Run 2, Hard, 1024 by 768, then 1440 by 900:**
  - The intro (147-149) and the first fight by hand (150-160). Nan, the plan (165).
  - The resize sweep: the plan and a fight at 1024, 1280, 1440, 1920 and 2560 (174-192).
  - Reload and CONTINUE (193-194). Motion LIVELY and OFF (pixel diffs: figures move, then hold still).
  - The rest of the act by a mouse autopilot (`auto.py` in my scratch, decision 1), the boss by hand for two turns
    (201-211). Won at 40 of 70 (222).
- **Run 3, Regular, 1440 by 900:** one moth caged, then reload and CONTINUE: the cage is drawn from the save (224-225).
- **Replay:** `pnpm sim:runlog <scratch>/logs` read 2 runs and 313 decisions, with 0 refused (run 3 was not
  recorded to its end: I left it mid-fight).
- **Closed:** the browser and the server. No page error was logged.

## Findings for the fixer, worst first

`worst` is on the result's scale of 1 to 3. None of these stops a player, so none takes 4.

1. **The plan's corridors still run together** (worst 3; LN22, LN23). Run 1's plan, rows 7 to 8 (084-crop-r7r8,
   054-crop-r7r8). The ways are C7 to E8, C7 to G8, E7 to G8 and G7 to G8. C7's two corridors and E7's corridor run in
   one band a few pixels deep, and E7's stub rises into it. E7 reads as reaching E8 and C7's ways. It reaches G8 only.
   - Run 2's plan does the same on rows 7 to 8 and 3 to 5 (165-crop-r7-9, 165-crop-r3-5).
   - Cause, as I read it: `client/grid.tsx` `corridor()` draws each corridor as one straight run between two stubs
     inside a gap of about 22 px. Runs that cross two or three columns lie within a pipe's width of each other. The r2
     test proves only that two corridors never touch.
   - To see it again: run 1's plan (`travel` rows in run 1's log), or any row where one room feeds a room two columns
     over.
2. **The end-turn tooltip stays open over the next turn** (worst 3). Click END TURN and move the pointer off it while
   the press plays. When the press ends, the tip opens and stays for the whole next turn. It covers the rightmost
   thing's plate and its status chips.
   - Seen at 1440: 032, 039, 224. Seen at 1024: 155, 156 and 158, where moving the pointer did not close it.
   - Cause, as I read it: the button keeps focus after the click (`document.activeElement` is the end-turn button).
     `PlayDisc` (`client/pen.tsx` 379-388) hides the tip only while `quiet`. When the press ends, the focused button's
     tip opens again, and nothing closes it.
3. **The end-turn forecast leaves out a dare's forfeit** (worst 3; B5.29-page-says). In run 1's Hard fight, turn 4
   (141), the disc said "When you end the turn, they hit you for 21, and 11 gets past your Block." Health went from 31
   to 3: 11 from the hit, then 7 and 10 for two dares lost (142, run log).
   - The dare chips' tips say it. The control that ends the turn does not.
   - Cause, as I read it: `pressLine` (`client/fight.tsx` 138) and `hitsLine` (`client/pen.tsx` 146) read the door
     plan's hits only.
4. **A dare that cannot be won is taken with no word, and its loss is silent** (worst 2).
   - I Bet I Can ("shut the door on two") was played in a room with one thing, the Office Chair (087, 088). Its chip
     says "by the end of next turn". Nothing says the room holds one.
   - The forfeit (7) landed at the next fight's first turn: 55 health became 48 with nothing on screen. Only the top
     bar's "7" (tip "Forfeit owed: 7 health", 092) and the screen-reader log say it.
   - A dare won (+10, +5) is still said only to a screen reader (r2 F17).
5. **The game's words still say "gold"** (worst 2; LN124). `content/index.ts` `words` (163-183) has no `money`,
   `relic`, `outFirst`, `hits` or `statusEnds`. The log reads "Dare won. +10 gold, 34 in all.", "The Hall Monitor has
   no Riled." and "you take 21: 10 into Block, 11 off your health". On this build only a screen reader hears them, and
   LN124 makes them this round's.
6. **At 1024 the hand hides every card's numbers** (worst 2; L74). A hand of six stands at 98 px. Each card shows its
   name, a glyph and the Loud chip, and nothing else (150, 154).
   - Put Up Bars and Lean on It wear the same bars glyph, and neither shows how many bars.
   - Lean on It's 5 Block shows nowhere.
   - A hover shows the whole card (151). But "a symbol and a number" is not on the card at rest.
7. **A name breaks mid-word on a full-width hand card at 1440** (worst 2). With a hand of six or more, MEGAPHONE reads
   "MEGAPH / ONE" (086-crop, 114). The Loud chip takes the title's left, leaving a 49 px name box at 11 px.
   - r2's mend 7 made room on the 98 px card only.
   - The shell's break-anywhere last step is ask T7-name-break.
8. **A hand of nine shows eight blank cards** (worst 2). At the Hard fight's start, at 1440, eight cards are spines with
   a glyph and a Loud chip and no name (120). After plays, the rest stand apart in the kept slots, still nameless
   (105, 123). This waits on ask T7-fan-names.
9. **The Riled sentence reads as added on top** (worst 2). The Hall Monitor's chip said: "Patrol: it hits you for 21.
   It's Shaken, so it hits a quarter softer. The pen bursts when you end the turn, and it gets out Riled 14: each hit
   lands 14 harder." It hit for 21 (run log). A first-timer reads 35. Where: `client/table.tsx` `hitWhy`, which
   appends the burst's cause after a number that already counts it.
10. **"In the pen" leaves out what runs in this turn, and nothing says so** (worst 2). Squeeze In ("Put up 5 bars for
    each thing in the pen") put up none with two things marked to run in (106, 107). The forecast shows it only by a
    bars count that does not move. Head Count reads the same.
11. **A thing past its nerve never calms down, and the screen never says so** (worst 2). In the Hard fight the Hall
    Monitor stood at 44 of 34 after its first burst. It ran in at every end turn with a push of 31 to 33, against bars
    back at 0, and nothing lowers Fright. The fight became a slow loss (131-143).
    - The Frighten keyword says each point past nerve pushes 1 harder.
    - The burst tip says each burst hits harder.
    - Nothing says the Fright stays, or that a burst lets the thing run straight back in.
12. **The fight still does not read at a glance as a video** (worst 2; LN18, LN26, a person's read). LN26 asks for
    "louder than a thin line and one bar". r2's answer is a thin pink line along the top of the hand's band (131, 140).
    With it are the top bar's eye, thumb and bell, the projector and the play disc. I read a game with a stream's
    counters.
13. **Act 1 is trivial until the Hard room, and Hard falls to an autopilot** (worst 2, tuning; LN44 places it at A2).
    - On Regular, fights 2 to 5 ended in one or two turns with no damage taken. The Office Chair and Drain Hands rooms
      ended on turn 1 (086-095). Then the Hard room killed me.
    - On Hard (seed 3637480619), a mouse autopilot won the act at 40 of 70. It plays every card that does not make
      the pen burst, and shuts the door when it can. The boss cost it 21.
14. **The lost ending miscounts, and its tip says "Your block"** (worst 1).
    - "Locked up: 10, in 5 cells" (143). I had shut in 11 in 6: the Night Guard caged in the lost fight is left out.
    - The tip's title "Your block" (144-crop) reads as the Block keyword.
15. **Ruth's scene opens on people never named** (worst 1; B5.21). "Ruth! You came back." and "She shut the shelter
    with me outside it." (082, 083). Ruth stood unnamed in intro 1, and "she" (the Director) has not been met. The cold
    read's list is the fixer's.
16. **The shop has no heading** (worst 1). Every other page between fights has one (097).
17. **A caption leaves one word alone at 1024** (worst 1). "There are grey hands coming / up" (150) and "...out of
    all of / them." (194).
18. **Small things** (worst 1).
    - The Hype keyword's tip on a reward card says "It does nothing by itself" and not how Hype is gained (080).
      Megaphone was offered twice before any card that gains Hype. The fight's counter tip does say it.
    - The fight-ending shut shows for under 0.7 s before the reward page (090 at 0.15 s shows the cage; 075 at 0.7 s
      is the reward). The turn's climax goes by fast.

## Seen, already filed

- An old thing's attack pose shows for about one frame in ten: caught once at 0.12 s (211, the Counting Man glaring),
  never at 0.25 s or later (boss-press-sheet). Ask T7-attack-hold.
- Dead Air on Hard: faded, "Can never be removed." (152). Ask T7-junk-words.
- "Gus is back in his locker" before Gus is met (116; T5-gus-early). Nan's "Take one." with nothing offered (053;
  T5-nan-take; LN125 places her choice at A1).
- "GUARD POST" at row 0 (T7-post-word). The Hall Monitor and others are stand-ins (G1).
- The top bar's view count, thumb count and SUBSCRIBED count have no hover (r1 fixer's decision 5).

## Mended since r2, checked by playing

- The call is told once: intro screen 3, then the first fight opens at once, on both difficulties (006, 007, 149, 150).
- The won ending says "You won the run!" with the count (222).
- A Hard room wears a trophy on the plan, its hover says "win a trophy and a card", and the key names Cleared, Walked
  past and Pays a trophy (117, 118).
- The end-turn tip says what the pen does at the next turn: "every loose thing takes 1 Fright" (157).
- Reward pages say "Pick a card" (116). A card that draws wears the draw glyph (142).
- A save keeps a caged thing in its cage after reload and CONTINUE (224, 225; LN40).
- The plan and a fight settle at every size of the grid with no blank frame (174-192).
- Motion LIVELY moves the figures at idle, and OFF holds them still.

## Dull or not

The first fight was a real count: how far to frighten each guard against the bars, and when to shut (014-043). Fights 2
to 5 were not: each ended in one or two turns with nothing landing (finding 13). Then the Hard room was a wall I could
not see coming, because Loud on my bar cards pushed the Hall Monitor past what any bars I had could hold (finding 11).

## Late notes

Read at the start, at each append to my notes, and before finishing: 46 rows, LN6 to LN44, LN115, LN116, LN119 and
LN124 to LN127. LN127 was added after the brief's launch list, before I started. No row was added while I worked. The
result lists each row.

## Done

- Three runs by mouse, at 1440 by 900 and 1024 by 768, on Regular and Hard: a loss, a win and a save test.
- The resize sweep at five sizes, two motion levels, and Continue from a save.
- Eighteen findings, each with its screens and, where I read it, its cause.
- The runs replayed with no refusal. The browser and the server closed.

## Open

All eighteen findings above, for the fixer.
- Finding 7 waits partly on ask T7-name-break.
- Finding 8 waits on ask T7-fan-names.
- Finding 13 is tuning, placed at A2 by LN44.

## Left

- Not played: a Read, the Stores, a Rest's own page (a Rest passes into the next stop), and motion LIGHT.
- Not played: Cell Nine on Hard seed 1001515 (LN43's S21). Every fight I played ended by its rules.
- The NAMES setting was not checked.
- The gate's verdicts and the cold read's list were not read: they are the fixer's and the other lookers'.
