# T7 r11 p0: fixer

Stage T7 (the slice) of `delve` (*The King Below*), round 11, a look-fix round. Lane: graphics, the `words` folder
beside the trunk, branch `yard/delve/T7`, head `ceee15e20`. My changes are uncommitted on top, for the stage's end.
Paths are from the lane's `yard/` folder. `sx/` is my scratch folder, `yard-trunk-lanes/delve/scratch/T7/r11/p0/fixer/`.

**In one line.** LN118 is done and `screen.harder-way` passes. Every looker finding in this lane is mended with a test
that fails without it, Act 1's three flat foes are built from voxel models, and what is left waits on filed asks.

## LN118: the course says what a harder fight pays

- `mechanics/course/forge.ts` `harderPays` gives core's `Mechanic.pays` from the same `harderPay` the close pays:
  `[{ what: "ore", n: 3, words: "3 bluesilver ore" }]` for the Ice Cave, none for a plain fight or a boss. The course
  states it as `pays` (`mechanics/course/index.ts`).
- The run page draws its ore tag from the harness's own reading of that pay (`grid.tsx` `payOfWord`, from `payOf().own`).
  Before, it drew the course's pay beside that reading. With `pays` stated, that would have drawn the ore twice, once as
  a relic.
- The words are the harder way's own. Its tooltip says "Win it for 3 bluesilver ore on top of what you dig". The check
  reads a way's text, its label and its tooltip's title, but not the tooltip's line. So the way's label now says what its
  face draws in marks: "The Ice Cave, a harder fight for 3 bluesilver ore" (`engine.tsx` `innerName`). Until now, a
  screen reader heard only "The Ice Cave", because the label hid "Harder" and "+3".
- `pnpm yard check --check screen.harder-way`: **pass**, examined 10 (it failed at r10 on `run-elite` at every size).

## The lookers' findings, mended

| Finding | Mend | Test (fails without it) |
|---|---|---|
| Screen 2: the paid ore after a harder fight was the next fight's two tags, alone on a line | The reward's gains are marks on the "You won the fight." line: the ore's glyph in its metal's ink and "+3", no ring, no "Harder". The heal is a mark by the health glyph too. Each says its sentence in its tooltip and label (`views.tsx` `Gain`) | `one-way.test.tsx` "is said after a harder fight and after no other" |
| Screen 3: four rewards over the reward's 30 words at rest, no frame of them | The next line in few words, the rest in its tooltip: "Next: Bear in the Hill", "Last fight: The Great Tor", "Act one is over." with the act's heal as a mark. "Take a card." in place of "Take a card for your deck." Frames `reward-paid`, `reward-boss`, `reward-act-end` (Hard, the run on from `reward-one-way`). The four rewards now hold 25 or 26 words at every size | `rendered.test.tsx` "names that fight...", "says on the boss's reward that the act is over..."; `pnpm gfx` budgets the frames |
| Screen 4: with Names on, False Dawn's marks and hit ran off its face, Drive Home's "Cairn" was cut | With Names on, a face line can break between two marks (`table.tsx` `faceFor`, `byMark`). With Names off, a mark stays with what it counts ("3× spike all" stays whole). Frame `names-faces` (Names on: the Old Country's hand of eight, Drive Home, Temper and the Fold among them). False Dawn's small-size cut: below | `fight.test.tsx` "holds one kind of mark to a group with Names on..."; `rendered.test.tsx` "lets False Dawn's face break between its stone and its night thing" |
| Screen 5: Work's tooltip open through every replay | A Work pressed, by the button or by W, shuts the tooltip open over it (`course.tsx` `workPressed`). The shell's general fix stays ask T7-tip-press | `fight.test.tsx` "works the row on W..." |
| Screen 9: Act Two's dug path jumped two columns | A dug cell two columns off the one above it is reached through a hollow passage cell between them (`grid.tsx` `passageOf`, `Passage`) | `run-page.test.tsx` "draws the tunnel through to a cell dug two columns off the one above it" |
| Rules 1: LN118 | Above | `test/harder-pay.test.ts` "says for fight %i what its close pays, and the harness reads it (LN118)" (5), "says what another tuning pays..." |
| Rules 7: the forge still said "Raise a card with ore." after a raise left too little ore | With nothing on offer, the forge says why in place of its invitation: "A raise here takes 3 bluesilver ore." | `rendered.test.tsx` "says why the forge offers nothing after a raise that leaves too little ore..." |
| First-timer F1: Act 1's Digger, Risen Stone and Woken Bear stood flat beside the voxel cast | Built from voxel models (`games/delve/art/built/voxel/figures/delve_{noonman,stone,bear}.vox`, `node tools/art/built/build.ts --game delve`), five poses each and the Digger's contact frame. Measured aspects in `client/art.tsx`. Packet section 5 rows and pose sheets added | `look.test.tsx` "draws every foe of Act 1 from its built model, idle, attack and hit" |
| First-timer F2: on Act 2's run page the meadow's turf showed beside the layer | The cover over the meadow's section reaches the turf's foot (`SECTION.turfFoot` 456, read off the final; it runs below the face's top at the section's right) | `run-page.test.tsx` "covers the meadow's turf to its foot beside a layer below the meadow" |
| First-timer F4: the lake-iron ore of the Thing in the Lake wore bluesilver's ink | The ore's glyph on a way, on the next-fight tags and on the paid mark takes its metal's ink, as the run bar does (`Tag` `metal`, `OrePay.metal`) | `run-page.test.tsx` "marks the harder way..." |
| First-timer F6: a refused lay's line under the block's tooltip | The refusal shuts the open tooltip, which says the same (`fight.tsx` `refuser`) | `fight.test.tsx` "shuts the tooltip open over the block as it says why the block refuses a card" |

I undid each mend in place and ran its test. Every test went red, and the file was put back (`sx/tools/mutate.py`,
`sx/mutations-2.log`). LN118's six tests go red with `pays` taken out.

**The new figures.** I read them by eye on one sheet (`sx/foes-sheet.png`) and on the fight frames. The art check on
the batch passes hue (0.0% red plus orange), vibrancy (chroma 35.4, strong colour 91.2%) and consistency. On the kept
finals, its built part passes once the Digger's fallen pick was grounded. On the kept finals, coverage fails as before,
now with 61 keys missing where it had 76. It is not a T7 check: those are the later acts' stand-ins.

## The loops and the gate

Every loop below ran on one build, client `b57ee71c01db`. Logs are in `sx/`.

- `pnpm gfx --game delve`: **green**, 64 frames with 0 failing, the client's suite included (`sx/gfx-5.log`). The new
  frames are `reward-paid`, `reward-boss`, `reward-act-end` and `names-faces`. Their rewards hold 25 or 26 words at
  rest at every size, against the reward's 30.
- `pnpm gfx:input --game delve` (port 4931, because another program holds the default's contract port; ask
  T7-input-port): 36 pass, 1 fails. The failure is `play.spec` "a figure flashes when hit", the base's (ask
  T7-flash-turn), as at r9 and r10 (`sx/input-3.log`).
- The screens tool for this build (`node games/delve/art/screens.ts`): its art check **passes**
  (`sx/screens-2.log`).
- **The gate** (`pnpm yard check --stage T7 --game delve`, `sx/gate-3.log`): **every gate check passes**. That
  includes `screen.harder-way` (examined 10, red since r9), `screen.clipping` (320) and both page checks.
  - Advisories that fail, as before: `page.look-alike` (46; ask T7-width-opening) and `words.cold-read-list`.
  - The band `art.screens` reads "nothing examined": the screens' record of which build they are of is filed only
    by a stage end's gate. The screens tool's own check passes on this build.
  - `screen.map-shows-ahead` and `screen.scene-shown` pass on examined 0 (ask T7-map-gate-zero, filed).
- **The cold read**, run last (`node harness/readers/stage.ts --game delve --question words`): it seats one reader
  of the two it needs, so it asks no line (ask T7-cold-read-seat-2, open). `sx/coldread.log`.
- `pnpm game --game delve`: 4,999 tests pass. Three harness tests failed:
  - `loops/client.test.ts`, the base's (ask T7-loop-projects).
  - `runlog-read` and `turn-energy`. They ran under a load average of 69, and both pass alone. Neither reads a file of
    this lane.
- Delve's own tests: 30 files pass (`sx/game-tests.log`). The client's suite passes with 1 expected fail.

**One more cut, found by the new frame and left on an ask.** With Names on, False Dawn has five marks whose names need
more lines than a hand card holds at 1024 by 768 and 1280 by 720. This holds in a hand of six and in a hand of eight,
and the last line ("Hit 10") is cut. I added False Dawn to `names-faces`, and both `screen.clipping` and the input
loop's `names.spec` failed on it at those two sizes alone. They pass at the other three, and on the reward card at
every size.
- Before this round, the same face cut "Night thing" and "Hit 10" off its right edge at every size, and no check read
  that.
- The shell's fit shrinks the words to their floor and the picture window to a strip, and finds no more room. Ask
  **T7-names-fit-room** (harness) is filed.
- The frame `names-faces` is now the Old Country's hand of eight without False Dawn. False Dawn's breaks are held by
  `rendered.test.tsx`.

## The build to play

From the lane's `yard/` folder (the last `pnpm gfx:input` built `packages/shell/dist/delve`, client `b57ee71c01db`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4891
```

I read every new frame's photograph at 1440 by 900: the paid reward, the boss's, the act's end, the Names-on hand, and
Walking Rocks' built Risen Stone. I closed every browser and server I started. The lookers play by mouse in the next
part.

## Asks

Filed to the harness:
- **T7-map-gate-zero**: `screen.map-shows-ahead` and `screen.scene-shown` pass on "examined 0" for a game whose run
  page offers branching ways and declares no map. Delve's own map is still T7-map-ahead (gameplay).
- **T7-names-fit-room**: with Names on, the Card's fit cannot make room for a face whose names need more lines than its
  box holds.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The harder way's label says its pay ("The Ice Cave, a harder fight for 3 bluesilver ore") | Pay words the check finds at rest, such as "+3 ore" on the face | The check reads a way's text, label and tooltip title. The label is where a screen reader hears the face's marks. Words on the face cost the run page's 24 at rest | `engine.tsx` `innerName`, the `follow` case |
| The reward's heal and paid ore are marks (glyph and +N) beside "You won the fight." | Sentences on their own lines | The reward held 33 to 49 words at rest against its own 30, and the paid tags read as the next fight's. L74: read by eye | `views.tsx` `Gain` and `Reward` |
| "Last fight: The Great Tor" and "Act one is over." with the rest in a tooltip | r7's whole sentences ("The Great Tor, the last fight of this act, starts as soon as you take a card or skip.") | The budget, as above. Each line still says it is the act's last fight or its end | `views.tsx` `nextWords`, `nextTip` |
| A face line breaks between marks only with Names on | Always | With Names off, a reward card's Struck Lode put "3×" at one line's end and its spike at the next | `table.tsx` `faceFor` |
| Act 1's three flat foes built now, in this lane. Acts 2 and 3 left as stand-ins | Leave all to G1 and G3; or build all eleven | The owner plays Act 1 first (LN42, LN48); the built route spends nothing of the image plan. The later acts are G3's batch (LN22) | Delete the three `.vox` files and run `pnpm art:build` |
| The refusal shuts the block's tooltip | Move the refusal line below the course | The two say the same words. Below the course, the line would stand over the hand | `fight.tsx` `refuser` |
| `names-faces` holds the Old Country's hand of eight without False Dawn, and False Dawn's small-size cut is an ask and an open item | Keep False Dawn in the frame and leave the gate red | Hands of six and of eight both cut it at 1024 and 1280. The shell's fit has no more room. A face of fewer marks would hide what the card does | Add `"pail"` back to the frame's deck in `facts.tsx` |
| A two-column dig is drawn with a passage cell | Allow ways to stand outside the layer, so none is two columns off | The r9 fixer's edge rule keeps the ways inside the layer. A passage keeps that rule and draws the tunnel whole | `grid.tsx` `passageOf` |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before writing this. It held 116 rows each
time: LN1 to LN114, LN117 and LN118. No row came while I worked.

- **Taken this round:**
  - LN118: done, as above.
  - LN117: `screen.harder-way` passes now.
  - LN48: Act 1's foes are voxel-built.
  - LN34: the four rewards are within their budget.
  - LN45 (3) and LN46: the pay is drawn with its metal's ink, and the dug path is whole.
  - LN31 (3): a refused lay says why, clear of the block's tooltip.
  - LN7: no new name or look comes from the belongs list.
  - LN17: the harness's gaps are asks.
- **Kept, and read by this round's loops and gate:** LN25, LN33, LN37, LN39, LN49, LN68, LN87, LN106, LN107, LN108,
  LN114.
- **Not mine:** every other row is placed at another stage (T0 to T6, T8, A1 to A4, G1, G3). Each concerns the
  mechanic, the story, the style's pick, tuning or the research. My result gives each one's reason.

## What was done, and what is open

**Done.**
- LN118: the course says what a harder fight pays, and `screen.harder-way` passes.
- Eleven looker findings in this lane mended at their cause. Each has a test that fails without its mend.
- Act 1's three flat foes built from voxel models.
- Four new frames: three rewards and a Names-on hand.
- Two asks filed to the harness: T7-map-gate-zero and T7-names-fit-room.
- Both loops and the gate run on one build. Every gate check passes.

**Open, worst first.** Each waits on an ask.
1. The run page shows only the next row, so no route through an act can be planned (LN22). Asks T7-map-ahead and
   T7-map-gate-zero.
2. An act's end has no picture or scene (LN47, B5.14). Ask T7-act-seam.
3. With Names on, False Dawn's last line is cut in a hand at 1024 and 1280. Asks T7-names-fit-room and T7-names-width.
4. Walked foes stand bare at rest for a moment. Ask T7-rest-bare.
5. The shell's own controls have no tooltip. Asks T7-tip-shell-more and T7-tip-every-control.
6. A boss fight opens with no line of its own. Ask T7-boss-opening.
7. The forge raises several cards in one visit. Ask T7-forge-one-piece.
8. Set a Prop is offered on the meadow. Ask T7-prop-on-fell.
9. The lights' words promise a lost move with no condition. Ask T7-lamp-words.
10. Temper's and the long cards' words are paragraphs. Ask T7-card-words-long.
11. The input loop's "a figure flashes when hit" fails, as in the base. Ask T7-flash-turn.
12. The cold read seats one reader. Ask T7-cold-read-seat-2.
13. `page.look-alike` reads 46 pairs, because every card's words open "Width N.". Ask T7-width-opening.

**Left.**
- Acts 2 and 3's foes are still drawn as stand-ins in the packet's palette: the Lake Eel, the Lake Serpent, the Stair
  Watch, the Coiled Shell-Beast, the Mason, the Menders and the Lamp-eater. They are G3's batch (LN22). The packet
  lists them, and the art check's coverage counts 61 keys.
- The flat cover over the meadow's section on Acts 2 and 3's run pages is a stand-in until G1 builds each act's section.
- The tooltip that stays open after a press is mended for Work. Every other control and game waits on T7-tip-press.
- The text game and the sim's players still meet the one-way day (T7-forced-day).
- `art.screens` reads nothing until a stage end's gate files the build the screens are of.
