# G2 r2 p0: looker-screen

Lens: the screen at every size of the size grid, every control and every state shown. I looked at the graphics lane of
delve (`yard-trunk-lanes/words`, branch `yard/delve/G2`) at `be5a05be4`, the merge that brought in the trunk's card fit
and its tooltip change. The build `packages/shell/dist/delve` is stamped `be5a05be`. I copied it to my scratch folder
before this round's fixer started, and served the copy. I changed no code. Scratch:
`yard-trunk-lanes/delve/scratch/G2/r2/p0/looker-screen/` (tools, photos in `out/`, logs). Notes:
`run/notes/G2-r2p0-looker-screen.md`.

## What I ran

| What | Result |
|---|---|
| All 97 frames at the 5 grid sizes and at 1728 by 923, read with the harness's walker (`collectFacts`, `pageProblems`), photographed, and each face's picture window and fit step read (`frames-measure.ts`) | 582 pages. No page error, no page scroll, no control clipped, every live control anchors a tooltip. With Names off, no face anywhere gives up any of its picture. The only faults are on `names-faces`, which carries Names on in its tags (finding 4). |
| All 97 frames with Names on at 1024 by 768 and 1280 by 720 (`--addtag names:on`) | 194 pages. Finding 3 (pictures) and finding 4 (Raise the Fold). Fight frames read 29 words at rest or fewer. |
| All 97 frames with Names on at 1440 by 900, 1920 by 1080 and 2560 by 1440, with the smallest name drawn on each page | 291 pages. No words past any face's box; every name at or over the text floor at its size (9, 10.8 and 14.4 px at the least). Ten faces still give up a quarter or half of their picture (finding 3). The run page goes over its advisory word budget (finding 11). |
| By eye: every frame as a sheet of its 6 sizes, grids of every fight frame and every page between fights at 1024 by 768 and 2560 by 1440, and crops at full size | Findings 7 to 11 |
| A Regular run (dev seed 1000073) at 1024 by 768 with Names on, and a Hard run (dev seed 1000010) at 2560 by 1440, each from the title to the ending, every action made by its gesture with the mouse (`play2.ts`, keys from the sim's expert) | 202 and 151 actions, none refused, no page error, no scroll, both lost in Act 1 (the expert loses every dev seed I planned by fight 5). 480 controls hovered: each opened a tooltip inside the window, except the controls under an open drawer (ask G2-drawer-inert). After every action, no tooltip stayed open whose anchor was not under the mouse. |
| L143 in those runs: with cards laid, the deck drawer, settings and a peek opened and closed, twice a run | The state and every card's place unchanged each time |
| A window resize through 7 sizes in a fight with cards laid, in both runs | The state, the figures and the hand unchanged; no scroll |
| The second Work of the Regular run, photographed and read 20 ms to 1 s after the press, at 1024 by 768 Names on and 1440 by 900 Names off (`work2.ts`) | Finding 2 |
| An open peek, the window swept from 1024 to 2560 in 32 px steps at two aspects (`peekside.ts`) | Finding 6 |
| The window swept through 18 sizes (1024 by 768 to 2560 by 1440 in steps, then 1280 by 720, 1728 by 923, 1100 by 900, 2000 by 800, 1024 by 768) over 17 states with Names off: open peeks, the deck drawer in a fight, the statistics and settings drawers, the intro, a row scene, the act seam, the run page, the trader before and after a removal, the rest, the ending, an Act 3 run page and an eight-block fight; and over the fight and `names-faces` with Names on (`resize.ts`) | Names off: no blank, no error, no scroll on any state. With Names on, `names-faces` went blank at 2000 by 800 (finding 1). |
| A hand card dragged by mouse over the course and dropped back on the hand, the Mattock and the Drystone Wall, at 1024 by 768 and 2560 by 1440 (`drag.ts`) | The card lifts, the blocks are outlined, it follows the mouse over each block, and dropped on the hand it goes back. No error. |
| Fight frames with Names on loaded fresh at 27 window sizes between the grid's, and a new run played by gesture at 1440 by 790 with Names on and off, and at 1440 by 900 with Names on (`blank2.ts`, `live.ts`) | Finding 1 |
| A run left in its first fight and the page reloaded, at 1024 by 768 and 2560 by 1440 (`cont.ts`) | The title offers Continue, New run and Settings, each with its tooltip, and Continue goes back to the fight. |

The gate's own verdicts at this head (`run/verdicts/G2.json`, 19:11Z): 21 of 21 pass. I did not run the gate.

## LN191

**(1) fill.spec and names.spec.** I did not run the input loop: it is the fixer's, on the lane, and this build is the
one it reads. I read the same measure on the same frames, at every size of the grid:

- With Names off (fill.spec's case), no face's words stand past their box by more than 0.5 px on any of the 582 pages.
  fill.spec reads 1280 by 800, which I read as 1280 by 720.
- With Names on (names.spec's case), one face still fails: **Raise the Fold on `names-faces` at 1024 by 768 and
  1280 by 720, 0.67 and 0.63 px past its box**, over names.spec's 0.5. Its last line, "+5/15/30", is clipped by the
  face. At 1440 by 900, 1920 by 1080 and 2560 by 1440 no face stands past its box, and every name is drawn at or over the
  text floor at its size, so names.spec's two reads pass there.
- **It is the face, not the fit's measure.** On that face the fit has already tried every step: the picture is gone
  (step 4 of 4), the words are at the smallest size (11 px), and the names are written after their glyphs
  (`data-names="after"`). The face has nothing left to give. Its rules hold six named glyphs (Width, Tier, Wall, Spike,
  Wall, Wall) and three numbers on a 96 px face (86 px of text box). This is this lane's, as LN191 says.

**(2) Pictures with Names on at 1024 and 1280.** Every narrow face in the hand and on the course gives up some or all of
its picture, except Rubble. Faces on the reward, the deck drawer, the trader's stock and peeks (143 to 152 px wide)
keep their whole picture. The whole window on a hand face is 43 px at 1024 by 768 and 40 px at 1280 by 720; a laid
face's is 41 and 39 px.

| Face | In the hand | Laid on the course |
|---|---|---|
| Pick, Brace, Lampstone, Read the Grain | three quarters (32 of 43 px; 30 of 40) | Pick, Brace, Lampstone: three quarters (30 of 41; 29 of 39) |
| Drystone Wall, Burst the Vein, Swing Through | half (22 of 43; 21 of 40) | Drystone Wall, Swing Through, Drive Home: half (20 of 41) |
| Mattock | a quarter (11 of 43; 10 of 40) | half of its two-block window (19 of 38) |
| Chisel, Cairn, Hone, Sledge | a quarter (11 of 43; 10 of 40), a strip | Chisel, Cairn: a quarter (10 of 41) |
| Set a Prop | none | a quarter, names after their glyphs |
| Drive Home | none | half |
| Temper, Raise the Fold | none, names after their glyphs | (not laid in any frame) |

Live play at 1024 with Names on saw the same steps: Pick, Brace and Lampstone at three quarters, Drystone Wall and the
laid Mattock at half, Chisel and the Mattock in hand at a quarter.

The cause is the names' length on a narrow face, and the hand gives up more than it has to. The same Pick, Brace and
Lampstone faces, at the same 96 by 134 px, keep their whole picture in the trader's removal row. In the hand, their
words at 11 px take 50 px in a 48 px box with the picture whole, and the trader's take 48 (`fitprobe.ts`). Something in
the hand's face draws its named words 2 px taller.

At 1440 by 900 and larger, Names on still costs ten faces part of their picture, at every size the same: a quarter
off Burst the Vein, Drystone Wall, Read the Grain, Sledge, Swing Through and Temper in the hand, and Drystone Wall and
Swing Through laid; half off Raise the Fold in the hand and Cairn, Chisel and Set a Prop laid.

During a resize with Names on, the hand's pictures step between whole and three quarters as the window crosses about
1150 and 1280 px wide (`resize.ts`, `fight+names:on`).

**(3) The merged build, played whole.** Two runs by gesture at 1024 (Names on) and 2560, above. The tooltip change
held: no tooltip stayed open after its anchor left, in 353 actions. Findings 1, 2 and 5 came from play and from
sweeps between the grid's sizes; none of them shows on a scripted frame at a grid size.

## Findings for a fixer

1. **With Names on, the fight page goes blank at common window sizes, and stays blank (worst 4).** React stops on
   its "maximum update depth" error (minified error #185, caught by the page's own error hook) and unmounts the whole
   page: no bar, no controls, one flat colour. Resizing back does not bring it back, and a reload at that size goes blank
   again, so the settings that would turn Names off cannot be reached.
   - Live: a new run at 1440 by 790 with Names on (dev seed 1000017, the opening's Drive Home taken) went blank at the
     press of the first Work of the first fight, with a starter hand. The same keys with Names off at 1440 by 790, and
     with Names on at 1440 by 900, played to the run's end. 1440 by 790 is what a 1440 by 900 screen leaves a browser.
   - On frames, each loaded fresh: `names-faces`, and `hall-8` and `hall-8-row` with Names on, are blank at 1440 by 790,
     1440 by 800, 1536 by 780, 1600 by 780, 1600 by 800, 1680 by 800, 1680 by 850, 1920 by 800, 1920 by 850 and 2000 by
     800. They draw at 1536 by 760, 1600 by 830, 1700 by 820, 1800 by 820, 1920 by 900 and at every grid size, which is
     why no check saw it. Eight other fight frames with Names on (`fight`, `fell-lit`, `beside`, `salt-row`,
     `hall-row`, `tor`, `example-1`, the King's fight) drew at 1600 by 800 and 1920 by 800.
   - Likely place: the card fit's layout effect, which sets the face's fit again after each measure (the shell's
     `yard/packages/shell/src/ui/card/Card.tsx`, with Names on: `names` "after" and the picture steps), loops at a
     face size these windows give. If the loop is the shell's, the fixer's ask goes to harness; a face that fits with
     its names (finding 4, LN191) may also take away the trigger.
   - See it: `node live.ts 1440x790 1000017 x` (log and photos `out/live-l1440b/`: `before-7.jpg`, then
     `blank-8.jpg`); `node blank2.ts scen2.json` (`out/blank/scen2.log`, `scen3.log`, `scenarios.log`, photos
     `out/blank/`).
   - Rows: B5.13-resize ("never blanks the screen"), B5.29-renders ("no page that throws or goes blank").
2. **At the press of Work, the foes jump to a smaller line-up and their plates and intents blink out (worst 2).**
   In the Regular run's first fight, a wolf joined at the end of Work 1, so three wolves stand at rest. At the press of
   Work 2 the three wolves are redrawn at once smaller and closer together, and every foe's plate, status and intent
   goes to opacity 0. They fade back in from about 300 ms to 550 ms. The figures do not walk: they are already in their
   new places 20 ms after the press. The line-up then stays smaller.
   - Measured: at 1440 by 900, Names off, the plates stand at x 589, 828 and 1067 at rest, and at 582, 762 and 941,
     hidden, 20 ms after the press. At 1024 by 768, Names on: 416, 576, 736, then 274, 430, 585. It is not a resize, not
     Names, and not the L143 steps my play tool makes before a Work: `work2.ts` makes no such step.
   - Likely cause: `client/table.tsx` `layoutOfModel` counts `ahead` (the arrivals the noise has told) from the newest
     page, which during a replay is the Work's end, where this Work's noise has told the next arrival. So the stage
     makes room for that arrival at the press, before the replay reaches it.
   - See it: `node work2.ts plans-regular.json 1000073 1440x900 r1440 2` in my scratch folder; photos `out/work2-r1440/`
     and `out/work2-r1024n/`, crop `out/crops/work2-1440.jpg` (rest above, 20 ms after the press below). In the play
     photos, `out/play-reg1024names/018-l143-peek.jpg` then `019-work2-150ms.jpg`.
   - Rows: the stage's "Nothing pops in: a plate, a status and an intent wait for their figure"; L74 (combat read by eye:
     the turn's start is when the player reads the intents); B5.13-resize's rule against a jump, in a fight.
3. **With Names on at 1024 and 1280, the hand's and the course's pictures are cut or gone (worst 2).** The table under
   LN191 (2). In the hand, 4 faces keep three quarters of their picture, 3 keep half, 5 keep a strip of 10 or 11 px, and
   4 have none. The pictures are what tell the cards apart at a glance. The same faces keep their whole picture at the
   same size in the trader's removal row. From 1440 by 900 up, ten faces still lose a quarter or half.
   - See it: `out/shots/fight+names-on@1024x768.jpg`, `names-faces@1024x768.jpg`, `names-faces@1280x720.jpg`;
     live, `out/play-reg1024names/030-fight-a33.jpg` and `029-service-a31.jpg` (the trader's Mattock and Chisel as
     strips); data `out/names.jsonl` (`art` per face: `step` 0 whole to 4 none); `out/crops/pick-hand-vs-remove.jpg`.
   - Rows: LN191 (2), L74, ask G2-names-art (open, to harness).
4. **With Names on at 1024 and 1280, Raise the Fold's words still stand past its face (worst 2).** 0.67 px at 1024 by
   768 and 0.63 px at 1280 by 720, so names.spec still fails there. Its last line, "+5/15/30", is clipped by the face
   (`text-clip(ancestor)`). The fit has nothing left to give on this face (see LN191 (1)), so the face must change: the
   names under fewer glyphs, shorter names, or none.
   - See it: `out/shots/names-faces@1024x768.jpg` (the last card); `out/frames.jsonl`, `names-faces` at those sizes.
   - Rows: LN191 (1), LN168, L140.
5. **With Names on, a live fight reads up to 34 words at rest, over the owner's fight budget (worst 2).** The Regular
   run's boss fight at 1024 by 768, the Great Tor with two wolves that joined, read 32 words at rest at four actions in
   a row and 34 at one (`screen.words-at-rest-fight` in `yard/harness/targets.ts` sets the budget). The words: "Hit,
   Batters walls" over the Tor; "Rise, Front, Lit, Night, Snaps" and two wolves' "Loses its move, Lit, Night, Snaps",
   "Just in", "Rise"; "Wall, Wall" under the two laid walls; "Changes nothing"; WORK; and the six hand cards' titles.
   No scripted frame reaches this: the most a Names-on fight frame reads is 29 (`fell-lit`). This is round 1's
   finding 9 again in play; "Fizzles" mended only the frame it was found on.
   - See it: `out/play-reg1024names/log.txt` (PROBLEM lines at a175 to a178); `041-fight-a165.jpg` is the same fight at
     its start.
   - Rows: L108, L60, LN34.
6. **An open hand peek still hops when the window is resized (worst 1).** Round 1's finding 6 is mended for the forge
   peek (one place over the whole sweep) and not for the fight's. `fight-peek`: up and left of its card, 2.1 card widths,
   at 1280 by 720; straight above it, 1.9 card heights up, at 1312 by 738; back up and left at 1568 by 882. The numbers
   are round 1's.
   - See it: `out/peekside.log` (`peekside.ts`). Row: B5.13-resize.
7. **A hand card's peek covers the front foe's plate (worst 1).** With part of the course laid, the peek of a hand card
   stands over the plates: in the Regular run at 1024 the Brace's peek hid the first wolf's statuses, and in the Hard run
   at 2560 it hid the front wolf's health and statuses. Its foot mark also sits on WORK's top edge at 2560. On
   `fight-peek` it covers the course's empty block 2. The peek is the player's to open, and it closes on the next press,
   but it hides what the turn is about while the card is read against it.
   - See it: `out/play-reg1024names/010-l143-peek.jpg`, `out/play-hard2560/010-l143-peek.jpg`,
     `out/crops/fight-peek-1024.jpg`.
8. **With Names on, "Seam" under the seam's chip stands on the seam block's pale top, at 1.9 to 1 (worst 1).** At every
   size, the lower part of the word lies on the block's top band, where white on that pale band reads at 1.9:1 (the
   upper part reads at 6:1 on the dark). `screen.text-contrast` left it unmeasured, so its readers judge it.
   - See it: `out/crops/seam-label-sizes.jpg` (1024 to 2560), `out/crops/seam-label.jpg` (live).
   - Row: L74.
9. **In Act 3 the forge's heading names a price one of its tiles does not take (worst 1).** On `bar-kit` and
   `bar-full`, with 4 roots-metal and 2 bluesilver, the forge says "A raise here takes 6 roots-metal ore." over four
   tiles, and the fourth raises a Brace to bluesilver for 3 bluesilver. The tile's tooltip is right. The heading is
   `client/views.tsx` `forgeShort`, which names only the place's top metal.
   - See it: `out/shots/bar-full@1024x768.jpg`; facts `out/facts/bar-full@1024x768.json`.
   - Row: B5.29-page-says.
10. **The trader's stock that the gold cannot reach is drawn at full ink, and its tooltip says "Buy it for 75 gold." (worst 1).**
   After a removal leaves 39 gold, the three cards she sells are disabled controls whose faces look as ready as before.
   Only the price under each is greyed, and the tooltip still offers the purchase. The line is `client/views.tsx`
   `Trader` (`line={... \`Buy it for ${c.price} gold.\`}`).
   - See it: `out/shots/trader-removed@1024x768.jpg`; facts `out/facts/trader-removed@1024x768.json` (the three
     `text:` controls, `disabled: true`).
   - Rows: B5.29-page-says, L74.
11. **With Names on, the run page passes its word budget on "Tier" and "Ore" under every forge tile (worst 1).** The
    run page reads 25 to 27 words at rest with Names on, over the 24 of `screen.words-at-rest-other` (advisory). Ten of
    them are "Tier" and "Ore", once under each of five tiles. Neither names the card a tile raises; that is in its
    tooltip only.
    - See it: `out/names.jsonl` (`run`, `run-elite`, `forge-all`, `forge-roots`, `bar-kit`, `bar-full`);
      `out/play-reg1024names/027-reward-a28.jpg` (the reward page's tiles).
    - Rows: L60.

## What holds

Round 1's screen findings, read again on this build:

- **The harder way's pay (r1 F1)**: "Harder" and its pay stand on one line, clear of the stop below, on every run page
  at 1024 and 1280, scripted and live.
- **The trader's removal row (r1 F2)**: a dashed ring, a removal mark, and the out glyph before each price. After a
  removal, the card taken out stands faded in its place.
- **The reward's peek (r1 F3)**: raised out of the row and ringed. It keeps its place left of its card over the whole
  sweep from 1024 to 2560.
- **A speaker's line (r1 F4)**: the Mason's, the King's and Wren's lines stand clear of every figure at every size, on
  the frames and at the live boss fight's opening at 1024 and 2560.
- **The forge's peek on a resize (r1 F6)**: one place over the whole sweep. The fight's peek does not hold (finding 6).
- **The rest's "+21" (r1 F7)**: said once, on the bunk's mark.
- **`ending-won` (r1 F8)**: gone.
- **LN121**: a raised card wears its metal. The raised Mattock's frame on the trader's page samples bluer (179, 193, 228)
  than a stone Pick's (154, 163, 180).
- **LN158**: every live control on every frame anchors a tooltip, and so did every control I hovered in play outside a
  drawer (480).
- **L143**: opening the deck drawer, settings or a peek moved no laid card (4 times, 2 sizes).
- **The map (B5.27-run-page, LN22)**: each run page draws the way taken as a thick line, the ways open in the game's
  pink, the ways shut faded and dashed, and every stop's kind ahead, with each stop's pay in its tooltip.
- **Alive**: in the replay photos, Wren steps in, a struck foe reacts, its loss stands over it, and a felled wolf
  fades. Finding 2 is the one pop I saw.
- **The new tooltip rule**: in 353 actions by gesture, no tooltip stayed open once its anchor or the element under the
  mouse left the page.

## Open

These are known, and each waits on a filed ask. I saw each on this build:

- After a removal that leaves no card in reach, the trader's page offers Leave alone (`trader-removed`):
  G2-fence-one-way.
- The page under an open drawer stays live, and the controls it covers open no tooltip (both runs): G2-drawer-inert.
- The map draws its key of stop kinds, and the key's order changes within a run ("Trader, Fight, Bench, Hard fight,
  Rest, Boss" at 1·1, then "Trader, Hard fight, Fight, Rest, Boss, Bench" at 1·4, in the Regular run): G2-map-key,
  G2-map-key-order.
- A harder fight's keepsakes and a boss's have no way to leave them (`reward-keepsake`, `boss-keepsakes`):
  G2-keepsake-leave.
- The "This run" drawer holds one line, the depth the bar already shows (`stats`): G2-run-counts, G2-dug-count.
- The new run page offers no seed (`new-run`): G2-seed.
- The shell's own fit, which squeezes the picture before it drops names (finding 3): G2-names-art. LN191 asks this lane
  to mend the faces meanwhile.

## Left

- I did not play past Act 1 by gesture. The sim's expert loses every dev seed I planned by fight 5 (12 seeds on Regular
  and 12 on Hard, and 6 Regular seeds with a wider search), so Acts 2 and 3 were read on their frames at 6 sizes, with Names on at 5.
- I did not run `pnpm gfx:input` or the gate. The input loop is the fixer's on this lane; I read the two specs' measures
  with the harness's walker on the same frames.
- The pictures of row scenes and act seams are the cast stand-ins round 1 put in. They belong to the art stages (LN22,
  LN47).

## Decisions

1. **I played at 1024 by 768 with Names on and at 2560 by 1440.**
   - Not chosen: round 1's pair, 1024 by 768 and 1280 by 720, both Names off.
   - Why: LN191 is about Names on at the small sizes and about the merged shell, and no run by gesture had been played
     at the largest size.
   - Overrule: `node play2.ts plans-regular.json 1000073 1280x720 reg1280` in my scratch folder.
2. **Finding 1 is worst 4; findings 2 to 5 are worst 2; the rest are worst 1.**
   - Why: finding 1 is a blank page with no way on inside the game: the settings that would turn Names off are gone,
     and a reload at that size goes blank again. Findings 2 and 5 hit the fight screen the owner reads most, at the
     moment the turn begins or on a live fight, and no scripted frame shows them. Findings 3 and 4 are the defect this
     round was opened on (LN191). The rest misdraw something read once, or a state the player opened.
   - Overrule: lower finding 1 to 3 if a reload at another window size counts as a way on; lower the others in the
     result.
3. **Seeds come from the dev pool as `packages/sim/src/seeds.ts` lists it (1000003 plus 7 a step).**
   - Not chosen: round 1's consecutive seeds, most of which are in no pool.
   - Why: the brief says dev seeds for work.
   - Overrule: `node plan.ts regular <seed> <count>` with any other first seed.
4. **I name a likely place for findings 1 and 2 and stop there.**
   - Why: I fix nothing. `Card.tsx`'s fit effect and `table.tsx` `layoutOfModel` are where a fixer starts, and the
     probes that show both are in my scratch folder.

## Done, and open

**Done:** every frame at 6 sizes with Names off and at the 5 grid sizes with Names on; two whole runs by mouse, at
1024 by 768 with Names on and at 2560 by 1440; the second Work probed at two sizes; the peeks and 17 states swept through 18 sizes; fight frames loaded at 27 sizes
between the grid's, and a run played at 1440 by 790; drags photographed.
LN191's three items are answered above. There are eleven findings: one worst 4 (a blank page), four worst 2.

**Open:** the seven items under "Open", each on its ask.
