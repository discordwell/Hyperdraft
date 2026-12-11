# T7 r11 p0: looker-screen

Stage T7 (the slice) of `delve` (*The King Below*), round 11, part 0, a look-fix round. My lens is the screen at every
size of the grid: every control and every state. I changed no code.

- **Lane:** graphics, at `yard-trunk-lanes/words`, branch `yard/delve/T7`, head `ceee15e20`, a clean tree when I started.
- **Build:** `packages/shell/dist/delve`, stamp `7c811562` (the r10 checkpoint). Head differs from it only by a core
  type (`ModulePay`) and the harness's sim and checks, so the build is head's client. I copied it to my scratch folder
  and served the copy, so a fixer's rebuild could not move it under me. LN118's `Mechanic.pays` is not in it.
- **Paths:** code paths are from the lane's `yard/` folder. `sx/` is my scratch folder,
  `yard-trunk-lanes/delve/scratch/T7/r11/p0/looker-screen/`. Its `tools/` holds every script that made a number or a
  picture below.

**In one line.** Every page draws at every size with no error, and every action of three runs played by mouse took.
But the reward after a harder fight shows its pay with the same two tags that mark the next fight as harder. Four
rewards that a run plays hold more words than the client's own budget, and no frame records any of them. With Names
on, False Dawn loses its hit off the card. And the run page still shows no map ahead, which its gate passes on zero
pages.

## What I did

- **Every scripted frame at six sizes:** the grid's five and the owner's 1728x923 (LN42). That is 60 frames and 360
  photographs, with 0 page errors, 0 failed loads and no page scroll (`sx/all/`, `tools/frames.ts`).
  - For every control, card and tooltip anchor I read its box. I checked whether it lies outside the window, whether
    its middle is its own, whether an ancestor clips it, and whether any text run is cut.
  - I read every frame at 1024x768 by eye (`sx/sheets/s1024-*.png`). I read the run, reward, hall and boss frames at
    1280x720, 1728x923 and 2560x1440.
- **Played by mouse at three sizes.** Every action was made by the game's own gesture: a card dragged to its block, a
  click on Work, a way, a reward or a raise. The hooks only listed the legal actions and the sim's expert's planned
  keys on dev seeds (`tools/plan.ts`, `tools/play.ts`). Each Work was photographed before, mid-replay and at rest.
  - **1024x768, Hard, dev seed 1000003:** 134 actions over 6 fights. Lost to the Great Tor (`sx/play/1024-hard/`).
  - **1440x900, Regular, dev seed 1000010:** 336 actions over 12 fights. Lost to the Mason, Act Two's boss
    (`sx/play/1440-regular/`).
  - **1728x923, Hard, dev seed 1000045:** 119 actions over 6 fights. Lost to the Great Tor (`sx/play/1728-hard/`).
  - **Every gesture took:** 0 refused and 0 that left the page as it was, in 589 actions. On the first page of each
    kind I hovered every tooltip anchor: 2 on the new run page, 39 on the first fight, 10 or 11 on a reward, 14 on a
    run page and 5 on the ending. Every one opened inside the window. The four blocks under laid cards cannot be
    hovered, because the laid card covers them.
  - **Recorded:** `pnpm sim:runlog` replays the 1440 run (336 decisions) and the 1728 run (119 decisions), each with 0
    refused, to the final state the page recorded. The 1024 run was not recorded: my tool opened it without
    `&record=1`, which a page under the test hooks needs.
- **States no frame holds,** read by the harness's own page reading (`collectFacts` and `pageProblems` from
  `packages/shell/gfx/facts.ts`) at all six sizes. I reached each state by the planned keys (`tools/reach.ts`,
  `tools/p-facts.mjs`, `sx/states/`):
  - the reward after the Ice Cave;
  - the reward before the Great Tor;
  - the reward at the end of Act One;
  - Act Two's run page;
  - the reward before the Mason.
- **Names on,** on 18 fight and reward frames at six sizes (`sx/names/`).
- **Resize:** the window dragged through eleven sizes, 1024x768 to 2560x1440 and back, during a Work's replay, three
  times (`tools/resize.ts`, `sx/resize/`, `sx/sheets/resize-p2.png`).
- **Motion:** the figures sampled every 40 ms through a Work at OFF, LIGHT and LIVELY (`tools/p-motion.mjs`).
- **Also:** every drawer on a fight and a run page at 1024 and 2560, and a Tab walk on the fight at 1024.
- **Not run:** the loops and the gate. The gate builds the client into the lane's tree, which a looker does not write.
  The fixer runs it on this round's work.
- **Load:** the machine's load average stood near 62 while I worked, so the timings below were read under load.

## Found

Worst first. Each item says where it shows and how to see it again.

1. **The run page shows only the next row, so no route through an act can be planned. Its gate passes on zero pages**
   (worst 3; LN22 in this stage's rows, the owner's golden rule; B5.27-run-page).
   - On every run page of the three runs, at every size, only the row under Wren holds ways. Every row below is blank
     rock down to the boss's figure in the last row. No stop ahead shows its kind (`sx/play/1440-regular/225-run-open.png`).
   - `screen.map-shows-ahead` passed at the r10 gate with "examined 0". The client declares no `MapRules` map and
     draws no `data-stop`, so the check reads nothing. `screen.scene-shown` passed on 0 the same way (finding 6).
   - The content is gameplay's (ask T7-map-ahead, open). That a gate passes on nothing examined is the harness's.
     `words.cold-read-list` already fails on that ground: "a check that looked at too little has not passed".
   - **Wanted:** the map's rows ahead drawn with each stop's kind, and the gate failing a run page it cannot read.
2. **The reward after a harder fight draws its pay with the same tags that mark the next fight as harder**
   (worst 2; B5.24-harder-shown, L74, LN117 (1)).
   - On Hard every run is sent into the Ice Cave on its third day. The reward after the Ice Cave reads, top to bottom:
     "You get back 12 health.", then **"[Harder] [ore +3]" alone on a line**, then "Next: Bear in the Hill". The line
     has no word at rest.
   - The reward before it marks the coming fight with the same pair: "Next: The Ice Cave [Harder] [ore +3]". So the
     line after the fight reads as a mark of Bear in the Hill: a harder fight that pays 3.
   - Only a hover says what it is: "The harder fight paid 3 bluesilver ore on top of what you dug." It opens inside
     the window at all six sizes.
   - No frame records this page, so no gate reads it.
   - **To see it:** `sx/states/paid@1728x923.png` and `sx/play/1024-hard/081-reward-open.png`. Or play Hard on dev
     seed 1000003 to its 85th action (`node tools/reach.ts <lane yard> <build> plan-hard.json 1000003 85 ...`).
   - **Wanted:** the paid ore drawn as paid: the ore glyph and its number by "You won the fight", or one word. It must
     not look like the next fight's tags. A frame records this reward.
3. **Four rewards a run plays hold more words at rest than the client's own budget, and no frame records them**
   (worst 2; L60, LN34, B5.21-words; `screen.words-at-rest`).
   - The harness's own reading gives the same count at all six sizes. The reward budget is 30 (`facts.tsx`
     `budgets.reward`).

     | Reward | Words at rest |
     |---|---|
     | Before the Great Tor (Hard 1000003, action 98) | 46 |
     | At Act One's end (Regular 1000010, action 161) | 49 |
     | Before the Mason (Regular 1000010, action 319) | 44 |
     | After the Ice Cave (Hard 1000003, action 85) | 33 |

   - The recorded reward frames pass. The comment over `views.tsx`'s budget says "the fullest reward (a harder fight
     won, the next fight named, five raises on offer) keeps to its 30 at rest". The page after the Ice Cave holds 33
     with four raises.
   - Act One's end says two heals in a row: "You get back 18 health." and "Act one is over, and you get back 21 more
     health." (`sx/states/seam@1024x768.png`).
   - One page kind names the next fight three ways: "Next: Bear in the Hill", "The Great Tor, the last fight of this
     act, starts as soon as you take a card or skip.", and "Act two starts as soon as you take a card or skip."
   - **Wanted:** frames of these four rewards, so the check reads them. Then the words cut to the budget.
4. **With Names on, card faces still lose words off their right edge** (worst 2; L140, "No control is ever clipped").
   - **False Dawn** is offered on the reward before the Ice Cave on Hard (frame `reward-one-way`). With Names on, its
     second line runs "Turned to stone | Night thing" past the card's edge. "Night thing" is cut by 30 to 50 px, and
     the whole "Hit 10" group after it falls outside the face, at all six sizes. So the card's hit is not on it
     (`sx/crops/names-falsedawn-1024x768.png`).
   - **Drive Home**'s "Cairn" is cut to "Cai" by 9 to 14 px at 1440, 1920, 2560 and 1728
     (`sx/crops/names-drivehome-1440.png`, frame `hall-8`).
   - Round 9 mended the Mattock by letting its line break between groups. A group wider than the face is not covered.
   - No scripted frame carries `names:on`, so `screen.clipping` never reads these pages. Ask T7-names-width (open)
     covers the shell's fit, which reads height only. Delve's face groups can be mended without it.
   - **To see it:** turn Names on in the settings. Then look at the reward before the Ice Cave on Hard, or at any hand
     that holds Drive Home at 1440.
5. **Work's tooltip stays open through every replay, and at rest** (worst 2; L74, L61-dress; ask T7-tip-press, open).

   | Run | Work's tip open mid-replay | Open at rest |
   |---|---|---|
   | 1024 | 33 of 34 Works | 28 of 34 |
   | 1440 | 76 of 76 | 64 of 76 |
   | 1728 | 30 of 30 | 24 of 30 |

   - Every Work that left the tip closed at rest ended its fight.
   - At 1024 the tip covers the Ice Cave's status chips and the laid Pick's name ("PI") through the replay
     (`sx/play/1024-hard/061-f4-w1-mid.png`).
   - The run log writes "looked at tip:Work" after every Work, a look nobody asked for.
6. **The act's end is a reward page with a line, with no scene or picture** (worst 2; B5.14-scene-shown, LN47; ask
   T7-act-seam, open).
   - Act One's end at 1440 is `sx/play/1440-regular/141-reward-open.png`: the reward with "Act one is over...".
   - `screen.scene-shown` passed at the r10 gate on "examined 0".
7. **Walked foes stand bare at rest for a moment** (worst 1; B5.13-resize; ask T7-rest-bare, open).
   - Their plates read opacity 0 when the page first reports rest after 3 of 34, 10 of 76 and 2 of 30 Works. All were
     shown 300 ms later.
8. **The shell's own controls have no tooltip** (worst 1; asks T7-tip-shell-more and T7-tip-every-control, open).
   - The title's NEW RUN and SETTINGS have none. Neither do the new run page's BACK and START, the intro's SKIP and
     CONTINUE, a drawer's close, or every choice in the settings drawer (`sx/all/read.json`).
9. **Act Two's dug path jumps two columns** (worst 1; B5.27-run-page, "the way taken").
   - At 1440, Regular 1000010, Wren stood at row 3, column 2, at the layer's edge. The ways stood in columns 2 to 4,
     and the expert took column 4. The next run page draws the dug cell at row 3, column 2 and Wren at row 4,
     column 4. The tunnel breaks (`sx/play/1440-regular/207-run-open.png`, `225-run-open.png`).
   - This is the r9 fixer's decision for a layer's edge ("one stands two columns off"; overrule in `grid.tsx`
     `waysStart`). On screen it reads as a jump.

## Earlier screen findings on this build

| Finding | Now | Evidence |
|---|---|---|
| r9 1: on Hard half the run pages offer one way | Fixed in the browser | In three runs no run page offered one way. Hard's forced days go straight on, with "A harder fight / The Ice Cave" over the fight's first frame (`sx/play/1024-hard/059-fight-open-f4.png`) |
| r9 2: Guard's shield invisible on plates | Fixed | Blue shield on `tor-stood` and `two-folds` at every size |
| r9 3: Work's tooltip through replays | Still there (finding 5) | T7-tip-press |
| r9 4: Names on cuts Mattock's tier | Fixed for Mattock. False Dawn and Drive Home still cut (finding 4) | `sx/names/read.json` |
| r9 5: walked foes bare at rest | Still there (finding 7) | T7-rest-bare |
| r9 6: no card laid by keyboard | Does not hold | Hand cards are in the Tab order on `fight` at 1024, from the 11th Tab |
| r9 7: shell controls with no tooltip | Still there (finding 8) | |
| r9 8: `fell-discard` opens an empty drawer | Fixed | The drawer shows four Braces |
| r9 9: Act Two's run page draws the meadow's house | Fixed with a stand-in | Act Two and Three draw a flat cover over the section. That is G1's picture to make |

## What holds

- **Every page at every size.** 360 frame photographs, 108 with Names on, and 589 actions show no page error. No
  control lies outside the window and none is clipped, but for a drawer's scrolling list. At 1728x923 the page
  letterboxes as at 1920.
- **The harder way on the run page** draws "Harder" and its ore as "+3" by the glyph at every size. Its tooltip says
  "Win it for 3 bluesilver ore on top of what you dig." The reward before a forced harder fight names it, "Next: The
  Ice Cave [Harder] [+3]", and its tooltip says when it starts and what it pays.
- **Resize:** at every step of 33, during three replays, the stage was drawn, not blank, with its three plates and
  Work in place. There was no scroll and no error. Nothing popped in the photographs.
- **Motion:** at OFF nothing breathes or glides, and the poses still change. At LIGHT and LIVELY the figures breathe,
  Wren steps in 221 and 238 px, and the struck foe flashes. LIVELY moves more than LIGHT.
- **Openings:** "Act One's last fight / The Great Tor" and "A harder fight / The Ice Cave" stand over the first frame
  and fade.
- **Things beside the course** (the Lampstone, Light the Room) wear their own glyphs at every size (`beside`).

## Open

I fix nothing, so everything I found is open, worst first.

1. No map ahead; its gate and `screen.scene-shown` pass on zero pages (finding 1, worst 3). Ask T7-map-ahead.
2. The paid tags look like the next fight's (finding 2, worst 2). No ask filed.
3. Four rewards over the words budget, unrecorded (finding 3, worst 2). No ask filed.
4. Names on cuts False Dawn and Drive Home (finding 4, worst 2). The client's to mend. T7-names-width is related.
5. Work's tooltip through replays (finding 5, worst 2). Ask T7-tip-press.
6. No act-end scene (finding 6, worst 2). Ask T7-act-seam.
7. Walked foes bare at rest (finding 7, worst 1). Ask T7-rest-bare.
8. Shell controls with no tooltip (finding 8, worst 1). Asks T7-tip-shell-more and T7-tip-every-control.
9. Act Two's dug path jumps two columns (finding 9, worst 1). No ask filed.

## Left

- **Not checked by me:** whether the gate passes `screen.harder-way` with LN118's `Mechanic.pays`. That is the
  fixer's work this round and is not in this build.
- **Not judged by me:** the wording of lines, and whether the turn is fun. Those are the other lookers' lenses.
- **Not reached by play:** Act Three. No planned run passed Act Two's boss. Act Three's frames were read at six sizes.
- **Stand-ins (G1's):** the flat cover over the run page's section in Acts Two and Three, and the flat pixel foes (the
  snail, the eels, the Mason, Act Three's). No act ends with a picture.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I served a copy of build 7c811562 and did not rebuild | Rebuild at head | Head's client is the same but for a type. A rebuild writes the lane's tree, which a fixer works in now | Rebuild, then look again |
| I played at 1024 on Hard, 1440 on Regular and 1728x923 on Hard | Two sizes only | The owner plays Hard at 1728x923 (LN42) | Drop a size |
| Each run plays the sim's expert's keys, each made by its mouse gesture | Play by hand | The keys reach Act Two's boss on Regular and the Tor on Hard | Play by hand |
| No-map-ahead is worst 3, above the new findings | Rank it as routed and leave it out | The brief lists it as the owner's golden rule, held by a gate that reads nothing | Drop it to the left list |
| The forge's raised tile at the row's left is not a finding | File it | The r3 fixer kept the forge's room so a raise moves nothing under the pointer | File it |
| The path jump is filed though a fixer decided it | Leave it | On screen it reads as a jump (B5.27) | Drop finding 9 |
| I filed no ask | File them with `pnpm yard ask` | The brief lets me write only my report and notes | Lookers file asks |
| Browser jobs ran one at a time | In parallel | `slots.browsers` is 1 | None |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before writing this. It held 116 rows each
time: LN1 to LN114 and LN117, LN118. No row came while I worked.

- **Taken:**
  - LN4: the block world shows at every size: the course of blocks, walls of blocks, the dug section.
  - LN7: no page I photographed takes Minecraft's name or interface look.
  - LN12: the title page draws the title and hook at six sizes.
  - LN25: the client keeps `marks` and `opening` (`client/engine.tsx:333`, `:336`). Both recorded runs replay.
  - LN31: on screen a card's width is on its face, cards are laid by gesture and then one Work, and a block's tooltip
    says why a lay is refused.
  - LN33: the intro is drawn over a new run at every size. The text-size and hand-cover checks are the gate's, which I
    did not run.
  - LN34: I read every page for words cut or over budget (findings 3 and 4).
  - LN37: (2) the plate shield now shows; (3) the unread stamp is the shell's; (5) the hand of ten at 1024 has no card
    cut or outside the window.
  - LN39: I photographed the hand and blows at 1024, 1440 and 1728, mid-replay.
  - LN42: every frame was photographed at 1728x923, and a Hard run played there by mouse.
  - LN46: I read the run layer on screen: ways, shut rock, the harder way marked with its pay, no page with one way
    (findings 1 and 9).
  - LN48: the cast and places are voxel on every fight. The flat stand-ins are listed under Left.
  - LN49: `game.json` names `art/screens.ts`.
  - LN68: the intro is three `Intro.screens`.
  - LN107: hands that hold Drive Home draw at every size with no page error.
  - LN108: a built Light the Room and the Lampstone wear different glyphs beside the course.
  - LN114: no page threw or went blank in 468 photographs and 589 actions.
  - LN117: (1) the ore is drawn on its way and on the reward (finding 2 is how the reward draws it); (2) no run page
    with one way in three runs, and the forced days open with the fight's name.
  - LN118: the words a player reads of the pay stand on the harder way's tile and tooltip at every size. The module's
    `pays` is the fixer's work and not in this build.
- **Not mine:**
  - LN106: the face's claim is the rules lens's.
  - LN43 and LN47: A2's and G1's. I report no Undo finding, and the act-end picture is finding 6's ask.
  - LN44, LN70 and LN87: the send-back's balance and the strength check, placed at T3, T5 and A3.
  - LN5: it is about the first game.
  - LN9: the colour measure is T6's and the art check's.
  - Every other row is placed at another stage (T0 to T6, T8, A1 to A4, G1, G3). Each concerns the mechanic, the
    story, tuning, the research or how the run is built.

## What was done, and what is open

Done:
- every frame photographed at six sizes, and 18 of them again with Names on;
- three runs played by mouse at 1024x768, 1440x900 and 1728x923, two of them recorded and replayed;
- five states no frame holds read by the harness's own page reading at six sizes;
- a resize through three replays, the three motion levels, the drawers and a Tab walk.

Open: the nine findings above.
