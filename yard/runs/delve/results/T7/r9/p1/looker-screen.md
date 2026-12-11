# T7 r9 p1: looker-screen

Stage T7 (the slice) of `delve` (*The King Below*), round 9, part 1. My lens is the screen at every size of the grid:
every control and every state. I changed no code.

- **Lane:** graphics, at `yard-trunk-lanes/words`, branch `yard/delve/T7`, head `3bf9d80f3` with the r9 fixer's
  uncommitted work.
- **Build:** the fixer's gate build (`packages/shell/dist/delve`, stamp `3bf9d80f-dirty`, which carries the ending's
  new tooltip). I copied it to my scratch folder and served the copy, so no rebuild moved under me. I did not rebuild.
- **Paths:** code paths are from the lane's `yard/` folder. `ls9/` is my scratch folder,
  `yard-trunk-lanes/delve/scratch/T7/r9/p1/looker-screen/`. Its `tools/` holds every script that made a number or a
  picture below.

**In one line.** Every page draws at every size with no error, and both runs I played by mouse replay. But on Hard
half of the run pages offer one way on. The Guard shield cannot be seen on any plate. Work's tooltip lies over the foes'
plates through every Work at 1024 and 1280. And with Names on, Mattock's tier is cut at every size.

## What I did

- **Every scripted frame at six sizes:** the grid's five and the owner's 1728x923 (LN42). That is 59 frames, 354
  photographs, 0 page errors and 0 failed loads (`ls9/all/shots/`, `ls9/all/read.json`, `tools/frames.ts`).
  - For every control and tooltip anchor I read its box, whether its middle is its own, whether an ancestor clips it,
    and whether it lies outside the window.
  - I read every frame at 1024x768 and 1280x720 by eye, and the run, reward and boss frames at 1728x923 and 2560x1440
    (`ls9/sheets/`).
- **Played by mouse at two sizes.** Every card was dragged, and every button and dig cell was clicked, by the game's
  own gesture. The hooks only listed the legal actions and the sim's expert's planned keys (`tools/plan.ts`,
  `tools/play.ts`). Each Work was photographed before, mid-replay and at rest.
  - **1024x768, Hard, seed 3:** 286 actions over 10 fights. Lost to The Thing in the Lake, Act Two's harder fight, which
    its run page offered as the only way (`ls9/play/1024-hard-s3/`).
  - **1440x900, Regular, seed 7:** 349 actions over 12 fights. Lost to the Mason, Act Two's last fight
    (`ls9/play/1440-regular-s7/`).
  - **Every gesture took:** 0 refused and 0 that left the page as it was. On the first fight, reward and run page, and on
    the ending, I hovered every tooltip anchor: 38, 9 to 11, 14 and 5. Every one opened a tooltip inside the window.
  - **Recorded:** `pnpm sim:runlog ls9/runlogs` replays both runs: 635 decisions, 0 refused, and both end lost as
    recorded.
- **States no frame holds:**
  - the ways each run page offers, over 12 Hard and 16 Regular planned runs (`tools/ways.ts`);
  - Work's tooltip on four composed fights at six sizes, and what it covers (`tools/worktip.ts`, `ls9/worktip/`);
  - the plates' drawn opacity, every 25 ms for 600 ms after each of 14 Works go idle (`tools/rest.ts`, `ls9/rest/`);
  - the boss banner's life, from the skip that opens the Great Tor (`tools/banner.ts`);
  - Names on, on 23 fight and reward frames at six sizes, with every card word an ancestor clips (`tools/frames-names.ts`,
    `ls9/names2/read.json`);
  - a Tab walk on the fight and the reward at 1024 and 2560;
  - the window dragged through ten sizes from 1024x768 to 2560x1440 and back, during three Works' replays
    (`tools/resize.ts`, `ls9/resize/`).
- **Not rerun:** the loops and the gate. The fixer ran both on this build (`pnpm gfx` green; `gfx:input` 36 of 37 on
  T7-flash-turn; the gate fails only `screen.harder-way`, on content). A rebuild would restamp the build the records are
  of.

## Found

Worst first. Each item says where it shows and how to see it again.

1. **On Hard, half the run pages offer one way on, and one of them is the harder fight with no other choice** (worst 3;
   LN46, B5.24-harder-shown: "a page that offers one way is a page with one choice", WORDS.md rule 8).
   - In all 12 Hard planned runs (seeds 1 to 12), Act One's third and fourth run pages each offer exactly one way. The
     third page offers only the Ice Cave, marked Harder, and every other cell of the row is shut rock. The fourth offers
     only Bear in the Hill. Each of the 3 runs that reached Act Two's third run page was offered only The Thing in the
     Lake, Act Two's harder fight. On Hard that is 27 of 57 run pages (`tools/ways-names.ts`).
   - The Ice Cave is also one of three ways on the first two pages. The planned player never took it there, so I have
     not read what a run that takes it early is offered next.
   - On Regular every page offers three ways, except the one before each act's boss, which offers two.
   - The likely cause is the content's `hard: { elites: 1, firstEliteBy: 4, ... }` in `games/delve/content/index.ts`.
     The core's leads rule then forces the elite onto the board as the day's only lead. The page draws what it is given.
   - The owner plays Hard first (LN42). The gate's `run-elite` frame shows three ways, so no check sees this.
   - **To see it:** Hard, seed 3: after the third fight the run page is one cell, ringed in rose with "Harder"
     (`ls9/play/1024-hard-s3/061-run-open.png`). The next page is one plain cell (`082-run-open.png`). Or run
     `node tools/ways.ts plan-hard.json` from the lane's `yard/`.
   - **Wanted:** every run page offers two ways or more on every difficulty. The harder way stands beside a plain one.
     It is held by a test over Hard seeds. This is the gameplay lane's content (A1, LN46): an ask.
2. **The Guard shield is invisible on every plate, so Guard reads as a bare number** (worst 2; L74, LN37 (2)).
   - The voxel skin makes a chip the plate's own colour: `chip: { fill: INK.panel, frame: INK.panel }` and
     `plate: { fill: INK.panel, ... }` (`games/delve/client/skin.tsx:194`, `:198`). The shell's `BlockShield` fills and
     strokes its shield in the chip's colours (`packages/shell/src/ui/plate/PlateParts.tsx:69`), so the shield has
     the plate's own colour. Inside the Guard's box the only colours are the plate's (54, 55, 74) and the digits' ink.
   - So the Great Tor's plate reads "10 123/123" and Wren's after a Brace reads "6 70/70". Nothing says the 10 is Guard
     and not part of her health. With Names on, every chip on the plate is named except the Guard.
   - Round 7's skin filled chips in paper with a key frame, so this round's look unit made the change.
   - **To see it:** frame `tor-stood` or `two-folds` at any size (`ls9/crops/tor-guard-2560.png`). In play, the first
     Work with a Brace laid (`ls9/play/1024-hard-s3/049-f3-w13-mid.png`).
   - **Wanted:** a Guard shield a player sees on its plate. Its fill stands apart from the plate's. A test fails on the
     skin as it stands.
3. **Work's tooltip lies over the foes' plates and the course through every Work's replay** (worst 2; L74, L61-dress:
   nothing makes the fight harder to read).
   - The shell's tooltip neither closes nor cancels its wait on a mouse press. `onPointerDown` returns at once for a
     mouse, and nothing calls `clear()` on a press (`packages/shell/src/ui/Tip.tsx:256`, `:162`). A player who
     presses Work and watches the replay without moving the mouse has WORK's tooltip open for the whole replay.
   - It was open at rest after 56 of 66 Works at 1024 and 66 of 78 at 1440. The other 12 and 12 ended the fight.
   - What it covers, on `fell-row`, `salt-row`, `hall-row` and `hall-8-row`:
     - **1024 and 1280:** 52 to 65% of the front foes' status chips and the forecast ("Once the course fires"), the
       seam's ore chip, and the top of the last laid card.
     - **1440 to 2560 and 1728:** the seam's chip (64%), 17% of a plate, and 12% of the last card.
   - In the mid-replay photographs at 1024 the course's last card reads "PI", "BI" or "CI" under it.
   - The run log records "looked at tip:Work" before every action after a Work, and "looked at tip:Skip" after a skip. So the record of a person's runs counts
     a tooltip nobody asked for. The tuning stages read those counts (LN42).
   - **To see it:** any fight at 1024: press WORK and leave the mouse there (`ls9/sheets/play1024-mid-a.png`,
     `ls9/worktip/*-worktip@1024x768.png`).
   - **Wanted:** a press on a control closes its tooltip and cancels a pending one until the mouse moves again. A spec
     that presses Work and finds no tooltip open during the replay. This is the shell's: an ask to the harness.
4. **With Names on, card words are cut, and Mattock's tier number is lost at every size** (worst 2; L140, "No control
   is ever clipped").
   - Mattock's face writes "Width Width Tier 1". The run of glyphs leaves the card by 4 to 12 px at all six sizes, so
     the tier's "1" is gone and "Tier" reads "Tie" at 1024 (`ls9/crops/names-mattock-1024.png`,
     `names-mattock-2560-1440.png`). Mattock is in the starter, so it is in nearly every hand.
   - Set a Prop, laid and in hand, is cut by 7 to 16 px at 1024 and 1280. Chisel is cut by 5 to 7 px there. A laid Pick's
     "Hit" and "Seam" are cut by 2 px at 1920 and 2560 (`ls9/names2/read.json`).
   - The things beside the course (Temper's count, Light the Room's) and the Guard get no name with Names on.
   - No recorded frame turns Names on, so `screen.clipping` never reads these pages.
   - **To see it:** Names on, then any hand that holds Mattock.
   - **Wanted:** a card's words fit its face with Names on, held by the clipping check on Names-on frames. The shell's
     Card lays out the run; delve's words choose its length.
5. **Foes that walk to new places stand bare at rest for about 0.2 s** (worst 1; B5.13, ask T7-rest-walk, closed).
   - In 2 of 14 Works on Hard seed 3 at 1024, the page reports idle with the walked foes' plates, health and intents
     at opacity 0. They reach full opacity 201 to 212 ms later. That is the shell's presence fade (`ARRIVE_FADE_MS`
     160), which starts only at rest (`ls9/rest/w4-faded.png`, `rest.json`).
   - So T7-rest-walk's "the page reports rest only once every figure stands with its plate, health and intent shown"
     does not hold yet. A check that reads the page at rest reads those foes bare.
6. **By keyboard a fight can be Worked but no card can be laid** (worst 1; round 7's finding 4, unchanged).
   - Hand cards and blocks take no focus (`useTip(..., { focusable: false })`, `games/delve/client/fight.tsx:262`,
     `course.tsx:105`, `:144`). The fight's only key is W (`fightKeys`, `fight.tsx:743`). The reward reaches every card,
     Skip and each raise by Tab.
7. **The shell's own controls have no tooltip** (worst 1; the slice: "a tooltip on everything").
   - The intro's SKIP and CONTINUE, a drawer's close, and every choice in the settings drawer have none, beyond the
     title's and the new-run page's that ask T7-tip-every-control names (`ls9/all/read.json`, `notip` rows). Add them
     to that ask.
8. **Frame `fell-discard` opens a drawer no player can open** (worst 1).
   - The discard pile now opens its drawer only while it holds a card (`fight.tsx:446`). That fixes round 7's finding 2
     in play: no pile could be pressed empty in either run. But the frame still opens the empty drawer, "No cards are in
     the discard pile.", at every size. So the gate reads a page no player sees. Script it on a state where the pile
     holds a card, or drop it.
9. **Act Two's run page draws Act One's meadow house on top** (worst 1; B5.27-run-page: a map of its place).
   - The run page has one section picture (`RUN_ART`, `games/delve/client/grid.tsx:9`). "THE KING'S STAIR" stands over
     the meadow's turf, the house and its door, with Wren in the house's row again (`ls9/play/1024-hard-s3/161-run-open.png`).
     A section per act is the art run's, so this is G1's or the style stage's.

## Earlier screen findings on this build

| Finding | Now | Evidence |
|---|---|---|
| r7 1: the band out on 15 of 20 screens | Fixed | The fixer's gate: `art.screens` passes on 40 |
| r7 2: the discard drawer never shows a card | Fixed in play; the frame remains (finding 8) | No empty pile was pressable in 635 actions |
| r7 3: the boss warning in the smallest type | Fixed | "The Great Tor, the last fight of this act, starts as soon as you take a card or skip." at `--fs-md`, and "Raise a card with ore now, before the next fight starts." by the forge (`ls9/play/1024-hard-s3/093-reward-open.png`) |
| r7 4: no card laid by keyboard | Still there (finding 6) | Tab walk; `fightKeys` |
| r6 1: a tooltip opens by itself at a page change (T7-tip-on-open) | Fixed | 0 of 22 fight opens, 0 of 20 rewards and 0 of 15 run pages |
| r6 2: walked foes bare after rest (T7-rest-walk) | Still there, about 0.2 s (finding 5) | `ls9/rest/` |
| r6 3: a two-block laid card's words smallest (T7-wide-card-words) | Fixed | A laid two-block Mattock draws its name at full size (`beside`, `hall-8-row` at every size) |
| Names on: the unread stamp prints no name (T7-unread-name) | Fixed | "Hidden" under it at 1024 and 2560 |

## What holds

- **Every page at every size.** 354 photographs and both runs show no page error. On a page with nothing over it, no
  control lies outside the window and none is clipped. Only a drawer's scrolled list runs past it, by design. At
  1728x923 the game stands as at 1920.
- **The intro** is three pictured screens with one or two lines each, at every size. The title page draws "The King
  Below" and its hook at all six.
- **Every control works by mouse:** NEW RUN, both difficulties, START, the intro's CONTINUE, a card dragged to a block,
  a lift, WORK, a reward card, SKIP, a forge raise, a dig cell, the draw drawer, the settings drawer and its NAMES switch,
  and the ending's way back. Every one of the 635 actions was taken by its gesture.
- **Tooltips:** every anchor hovered on the first fight, reward and run page, and on the ending, at 1024 and 1440,
  opened inside the window. The ending's way back has its tooltip, the fixer's change.
- **Resize:** dragged across ten sizes during three replays, the stage, the plates and WORK were drawn at every step,
  with no scroll and no blank frame (`ls9/sheets/resize-w1.png`).
- **The boss and act banners** ("Act One's last fight / The Great Tor") stand over the stage for about 1.4 s after the
  page goes idle, then fade. At 1024 they cross Wren's head while they stand. I did not file this: the banner is gone
  before a turn is read.
- **Things beside the course:** the Lampstone, Temper and Light the Room stand in a column left of the course at every
  size. Each has its own glyph (LN108) and a tooltip inside the window.

## Open

I fix nothing, so everything I found is open, worst first.

1. On Hard, half the run pages offer one way (finding 1, worst 3). Gameplay's content: an ask is needed.
2. The Guard shield is invisible on plates (finding 2, worst 2). The graphics lane's skin.
3. Work's tooltip over the plates through every replay (finding 3, worst 2). The shell's: an ask is needed.
4. With Names on, card words are cut (finding 4, worst 2).
5. Walked foes bare for about 0.2 s at rest (finding 5, worst 1). The shell's.
6. No card can be laid by keyboard (finding 6, worst 1).
7. The shell's controls with no tooltip (finding 7, worst 1). Belongs in T7-tip-every-control.
8. Frame `fell-discard` draws a drawer no player opens (finding 8, worst 1).
9. Act Two's run page draws the meadow's house (finding 9, worst 1).

## Left

- **Known and routed, not tested again:** `screen.harder-way` fails on content (T7-elite-pay, A4). The input loop's
  flash check (T7-flash-turn). The cold read reads no line (T7-cold-read-seat-2). Two Tempers (T7-temper-counts).
  `page.look-alike` (T7-width-opening).
- **Stand-ins (G1's):** the Digger, the Risen Stone, the eels, the snail, the Mason and the Act Three foes are flat
  pixel sprites beside the voxel cast. They are listed by the builders. The ending is one line with no picture (LN47,
  LN40).
- **Not reached by play:** Act Three; neither planned run got past Act Two's last fight.
- **Not checked by me:** the wording of lines, whether the turn is fun, and LN106's face cover. Those are the other
  lookers' lenses.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I served a copy of the fixer's build from my scratch folder and did not rebuild | Rebuild at head | A rebuild restamps the build, and the gate's records are of this one | Rebuild, then rerun the loops and the gate |
| I played at 1024x768 on Hard and 1440x900 on Regular | 1728x923, the owner's window | The integrator's Left named these two. I photographed every frame at 1728x923 | Play at 1728x923 |
| Both runs play the sim's expert's keys, each made by its mouse gesture | Play by hand | It reaches Act Two's boss on both difficulties | Play by hand |
| Finding 1 is worst 3 and goes to the gameplay lane | Rate it 2, or call the harder way forced on Hard by design | LN46 and B5.24 say no page with one way, and every Hard run shows two | Drop it, or state that Hard forces its elite |
| Finding 4 is worst 2 | Worst 1, since Names is off by default | A number is lost at every size on a starter card, and L140 is a gate row | Rate it 1 |
| The banners are not a finding | File them under L61-dress | They fade 1.4 s after idle | File it |
| I filed no ask | File them with `pnpm yard ask` | The brief gives me only my report and notes to write. The fixer files asks | Lookers file asks |
| I ran browser jobs one at a time | Run them in parallel | `slots.browsers` is 1 | None |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing. It held LN1 to LN114 each
time (114 rows, LN82, LN83 and LN91 among them), and no row came while I worked.

- **Taken:**
  - LN4: the block world shows at every size: the course of blocks, walls of blocks, and the dug section.
  - LN7: no name or page I photographed takes one game's name or interface. The names list is the builders'.
  - LN12: the title page draws the title and hook from the manifest at all six sizes.
  - LN25: the client keeps `marks` and `opening` (`client/engine.tsx:281`, `:284`). Both recorded runs replay.
  - LN31: on screen, a card's width is on its face; "Batters walls" shows on the Tor's intent; cards are laid by gesture,
    then one Work; and a block's tooltip says why a lay is refused.
  - LN33: the intro is drawn over a new run at every size. `screen.text-size` and `screen.hand-veiled` pass at the
    fixer's gate.
  - LN34: I read every page for words cut or covered (findings 3 and 4). The wording itself is the other lookers'.
  - LN37: (2) the shell's plate shield is in place but cannot be seen (finding 2). (3) the unread stamp is the shell's,
    with "Hidden" under it. (5) the hand of ten at 1024 has no card cut or outside the window.
  - LN39: (1) and (4) the client suite is green at the fixer's run, and I photographed blows and the hand at 1024 and
    1440. (2) `useGlide` is gone.
  - LN42: every frame photographed at his 1728x923.
  - LN46: checked on the screen. Hard's run pages break it (finding 1).
  - LN48: the cast and the places are voxel on every fight. The flat stand-ins are listed (Left).
  - LN49: `game.json` names `art/screens.ts`, and `HOLD.lastFall` is gone.
  - LN68: the intro is three `Intro.screens`.
  - LN107: hands that hold Drive Home draw at every size with no page error (`hall-8`, `hall-8-row`, `example-2-start`).
  - LN108: a built Light the Room and the Lampstone wear different glyphs beside the course at every size.
  - LN114: no page threw or went blank in 354 photographs and 635 actions. Its two checks pass at the fixer's gate.
- **Not mine:**
  - LN106: the face's claim is the rules lens's and the verifier's breaks, and `page.says-true` passes.
  - LN5: it is about the first game.
  - LN43 is A2's: Undo's going unused is no defect, so I report none.
  - LN47 is G1's pictures.
  - LN9: its colour measure is T6's and the art check's.
  - Every other row is placed at another stage (T0 to T6, T8, A1 to A4, G1, G3) or concerns the mechanic, the story,
    tuning, the research or how the run is built.

## What was done, and what is open

Done: every frame photographed at six sizes; two runs played by mouse at 1024x768 on Hard and 1440x900 on Regular, and
both replayed; the run pages' ways counted over 28 planned runs; Work's tooltip measured at six sizes; the plates at
rest measured; Names on checked at six sizes; a Tab walk; and a resize through three replays. Open: the nine findings
above.
