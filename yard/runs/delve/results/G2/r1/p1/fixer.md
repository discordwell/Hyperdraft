# G2 r1 p1: fixer

Lane: the graphics lane of delve (`yard-trunk-lanes/words`, branch `yard/delve/G2`), base `b63498bef` plus the p0
fixer's uncommitted work, left uncommitted for the stage's end. Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p1/fixer/`.
Notes: `run/notes/G2-r1p1-fixer.md`. Paths are from the lane's `yard/games/delve/client/` unless they start with `run/`
or `yard/`.

## The result

The three lookers reported 31 findings. Of these, 24 are fixed in the client, each with a regression test that fails
without its fix. One is not a defect (looker-rules 9). Six wait on asks to the harness, filed this round, and a seventh
ask covers a page that this round's own fix showed. LN168 holds on this lane's build.

The loops ran on one build of the lane's final working tree:

| Loop | Result |
|---|---|
| `pnpm gfx --game delve` | Green in 312 s: typecheck, the shell's tests, 97 frames and 113 pictures with none failing, facts of 485 pages, and the client's suite (534 tests, 1 of them an expected fail). |
| `pnpm gfx:input --game delve` | The resize sweep passes on all 8 screens. 34 specs pass and 6 fail: `fill.spec`, and `names.spec` at 5 sizes. These are p0's same six, on the shell's card fit (Drystone Wall on `fight`, Raise the Fold on `names-faces`). They wait on G2-fit-input and G2-fit-subpixel, which are closed on the trunk (LN168). |
| `pnpm yard check --stage G2 --game delve` | 20 of 21 checks pass. `screen.clipping` fails on the base's three faces at 2560 by 1440 (1.33 px), which LN168 leaves to the trunk's merge. Verdicts: `yard-trunk-lanes/delve/scratch/checks/delve/verdicts/G2.json`. |
| Names on at 1024 by 768 and 1280 by 720, all frames (scratch `frames.ts`) | 194 pages. No failures. No face stands past its box by 1 px or more. Every fight reads 29 words at rest or fewer. |

Logs `gfx-2.log`, `input-2.log`, `gate.log` and `names.log` are in my scratch folder. The run before (`gfx-1.log`) failed on
two things, both fixed: a colour literal in Work's look, and a facts test that still expected the stamp for a hidden
intent.

## Fixed

| Finding | Fix | Test |
|---|---|---|
| looker-first-timer F1: the lost ending named no fight when a boss killed Wren | The engine's record of the run's last fight (`RunState.lastEncounter`) is stated as `DelveObs.fell` (`engine.tsx` `fellIn`), and `views.tsx` `tookWren` reads it. Before, it read the map stop's name, and an act's last stop has none. | `test/between.test.tsx` "names an act's boss when Wren falls to it, with the boss's glyph" |
| looker-rules 2, first-timer F4: the bench's heading named the three cards drawn under it | The bench's heading is "Take a card." (`rewardHeading`). The map stop's tooltip still names the cards, where they cannot be seen. | `test/map-run.test.tsx` "heads the bench with what to do, and names none of the cards drawn under it" |
| looker-rules 3: no one stood at the trader or the bench | Tansy's and Keld's busts from the cast stage's finals (`bust/trader`, `bust/smith`) stand left of the cards they offer (`HostBust`), each with a tooltip. | `test/map-run.test.tsx` the bench and trader tests (`data-host`) |
| looker-screen 2, first-timer F2: the removal rows looked like her stock, and nothing said which card went | The removal row has its own dashed ring and a removal mark (`RemoveMark`). Each removal price shows the new `out` glyph before its gold. After a removal, the card taken out stands in the row's place, faded, with the glyph over it (`GoneCard`, `Local.removed` from `slice.tsx` `removedBy`). The new frame `trader-removed` draws it. | `test/map-run.test.tsx` "marks every card she would take out apart from her stock, and once one is out, draws that card in their place" |
| looker-rules 7: the trader said to buy when no card was in reach | `traderLine` reads how many cards the gold reaches and says only what the gold does. With nothing in reach it says nothing, or gives the removal's price. | `test/map-run.test.tsx` "never tells the player to buy when the gold reaches no card"; A1's after-removal test, which asserted the old line, updated |
| looker-screen 1: the harder way's "+3" ran into the stop below at 1024 and 1280 | "Harder" and its pay stand side by side on one line, `MARK_H` high (`grid.tsx` `HarderMark`). | `test/run-page.test.tsx` "keeps each harder mark clear of every stop under it, at every size of the grid" |
| looker-screen 7: the rest said "+21" twice | The bar does not draw the rest's "+N" on the rest's own page (`bar.tsx` `onRestPage`). The bunk's mark says it. | `test/map-run.test.tsx` "says what it mended on the run bar..." (updated) |
| looker-screen 8: `ending-won` drew a won run that no run reaches (0 rows, 0 keepers) | The frame is dropped. The won run's page under its pictures is the walked run's summary (`ending-summary`). | `test/facts.test.tsx` "draw a won run's ending only as a won run reaches it: on the last act's last row" |
| looker-rules 5, first-timer F9: the reward drew the heal and not the gold or the ore dug | `slice.tsx` `gainedOf` keeps what the fight's end put in the run while its reward stands. The reward draws the gold and the ore dug as glyph-and-number marks with tooltips. A harder fight's own pay keeps its mark. | `test/rendered.test.tsx` "draws the gold and the ore the fight put in the run..." |
| looker-screen 3, first-timer F8: a peek read as a fourth reward card, and as a card laid on an empty block | The raised face stands raised by a quarter of its height when it stands beside its card (`PEEK_LIFT`). At rest it wears the next tier's chip over its top edge and a ring in the focus ink. | `test/peek.test.tsx` "beside a card in a row of cards, stands raised out of the row"; "marks its raised face at rest as the card raised..." |
| looker-screen 6: an open peek hopped sides on a resize | `peekAt` keeps where the peek stood from its card while that place still fits (`keep`). | `test/peek.test.tsx` "keeps where it stood from its card while that still stands clear, as the window is resized" |
| looker-screen 4: a boss's line stood over its speaker's legs | `fight.tsx` `lineRoom` puts the line in the widest stretch of the opening's room that no figure stands across. | `test/fight.test.tsx` "stands a boss's line where no figure stands, at every size of the grid" |
| first-timer F3: every scene showed an empty meadow by day | A scene with no final is drawn from the cast's own finals (`art.tsx` `SCENE_CAST`, `sceneStandIn`). Its place's plate is behind it, and the people and things its lines name stand in front (Marl, the rocks, the Great Tor, the Mason, the King, his folk, Keld). The finals are inlined, since a stand-in is an SVG drawn as an image. | `test/map-run.test.tsx` "draws in each scene with no final its place and everyone who speaks in it..." |
| first-timer F5: a scene played again after a reload | The save keeps how far the player has gone through what the run plays (`slice.tsx` `kept`). | `test/map-run.test.tsx` "keeps over a reload how far the player went on through what the run plays..." |
| looker-rules 6: a hidden foe's hover said both that its move could not be seen and that it was Hammer | Where the pack marks the next move of a foe in the dark (LN94), the hover and the chip say "Next is Hammer. In the dark you can't see what it does." (`table.tsx` `nextOf`, `darkNextLine`). | `test/fight.test.tsx` "says a foe in the dark whose next move the pack marks by that move..." |
| first-timer F7: the keepsakes' words used terms the player had never seen; the find had no heading; its Skip said "none of them" over one | The fixture's keepsake words were rewritten. The find's heading is "You found this." The Skip on a single keepsake says "Leave it where it is." | `test/fixtures.test.tsx` "use the words the game shows a player..."; `test/between.test.tsx` find test |
| first-timer F11: "1 · 0" was not explained on the first page | Before the map, the depth's tooltip says what the second number is. | `test/stats.test.tsx` "says what its second number is while it reads 0" |
| looker-screen 9: with Names on, `beside` read 31 words at rest against 30 | A move that comes to nothing is named "Fizzles", one word. "Comes to nothing" was three words, under each of three foes. | `test/look.test.tsx` "names each glyph a foe's move or status wears in three words at most..." |
| looker-rules 10: Work was the same mustard button as Skip | Work is drawn as a voxel block: a keyline, the block's deeper side under it, and the course's glyph by its plain word (`course.tsx` `WORK_LOOK`). | `test/fight.test.tsx` "draws Work as a block of the game's world, its glyph by its plain word" |
| looker-rules 4: in Acts 2 and 3 the run page was Act 1's section under a flat band | Below the meadow, the run page stands on the act's own place, its plate (`grid.tsx` `placeArt`). | `test/run-page.test.tsx` "draws Act 1 over the run's section, and each act below the meadow over its own place..." |

Not a defect: **looker-rules 9** (the rest frame's 61/70 beside "+21"). The frame rests from 40 of 70 (`facts.tsx`, the
rest's moment) and the bunk gives back 21, so 61 and 21 do stand together. Its tag is computed from the step.

## LN168

I loaded all 97 frames with Names on at 1024 by 768 and 1280 by 720 in this build, 194 pages, using the harness's walker
(`collectFacts`, `pageProblems`; scratch `frames.ts`, `out/names.jsonl`). No page failed. No face stands past its box by
1 px or more. The most is 0.67 px, Raise the Fold on `names-faces`, the sub-pixel residue that the trunk's fit mends
(623728783). The trunk's build before this stage had Sledge at 55 px and Raise the Fold at 37 px. Those runs are gone, so
nothing is left to mend at the face. Every fight page reads 29 words at rest or fewer, so `beside` is in its budget
(looker-screen 9).

## Asks filed (all to harness)

| Id | About | Finding |
|---|---|---|
| G2-drawer-inert | `packages/shell/src/app/App.tsx`: the page under an open drawer is inert, as under a panel | looker-screen 5 |
| G2-plot-tip | `packages/shell/src/ui/RunMap.tsx`: a plottable stop's tooltip says that a press marks it | looker-rules 8 |
| G2-map-key-order | `packages/shell/src/ui/RunMap.tsx`: the key keeps one order through a run | looker-first-timer F10 |
| G2-scene-narrated | `packages/core/src/content.ts`: a scene's panel keeps the hero's speech apart from narration | looker-first-timer F6 |
| G2-after-raise | `packages/core/src/run/days.ts`: a step that leaves one way on and nothing else goes straight on | looker-rules 1 |
| G2-names-art | `packages/shell/src/ui/card/Card.tsx`: with Names on, the fit keeps a card's picture readable | looker-first-timer F12 |
| G2-fence-one-way | `packages/core/src/run/fence.ts`: after a removal with nothing left in reach, the trader's page offers Leave alone | shown by the new frame `trader-removed` |

looker-rules 1 is narrower than reported. Arriving at a rest with no raise in reach, the run already goes straight on
into the next fight (core `startDay`; `test/map-run.test.tsx` "is met both ways"). Only a raise taken on the page can
leave one way on with nothing else.

## Decisions

1. **The trader's removal stays one press.**
   - Not chosen: a removal that opens on a first press and takes on a second, with a way back.
   - Why: a gesture is one press or one drag (`yard/packages/shell/src/page.ts` `Gesture`), and every legal action needs
     its control at rest. The architect read the removal on its card's tooltip and peek before it is taken
     (`shape.tsx` `Local.peek`). The rows are now marked apart at rest, and the card taken out is shown after.
   - Overrule: ask the harness for a gesture of two presses, then stage the removal in `views.tsx` `Trader`.
2. **A find at a stop has a heading again: "You found this."**
   - Not chosen: the p0 fixer's page with no heading (its decision 2).
   - Why: looker-first-timer F7 found nothing at rest that said the panel was a thing found that could be taken. The
     heading is three words and names none of the stop's cards.
   - Overrule: `views.tsx` `rewardHeading` and `FIND_LINE`.
3. **A scene with no final is drawn from the cast's own finals, inlined in the build.**
   - Not chosen: the empty meadow; an ask for the shell's `ScenePanel` to draw a speaker's bust beside the lines.
   - Why: the lines name people and things that the cast stage has already built. The scene's picture is the art key
     the content names, and a stand-in is an SVG drawn as an image, which can show another picture only as data. The
     cost is about 430 KB in the build's main script. G3 paints the scenes (LN22), and a final, once there, replaces its
     stand-in.
   - Overrule: `art.tsx` `SCENE_CAST`, `INLINE`, `sceneStandIn`.
4. **Below the meadow, the run page stands on the act's own plate.**
   - Not chosen: Act 1's section under a flat band of the act's rock (the base).
   - Why: B5.27-run-page asks for a map of the act's place. The plates are the act's place as its fights show it. A
     section for each act is the art run's to paint.
   - Overrule: `grid.tsx` `RunSection`.
5. **A move that comes to nothing is named "Fizzles".**
   - Not chosen: dropping the name under Names on, or saying it once for several foes.
   - Why: the name stands under each foe that has it, and three words under each of three foes took the fight past its
     30 words. One plain word keeps the glyph's meaning in label mode and in tooltips.
   - Overrule: `glyphs.tsx` `void`.
6. **A foe in the dark whose next move the pack marks says that move.**
   - Not chosen: hiding "Next is ..." while the dark hides the intent.
   - Why: the pack marks the first move on the opening (LN94), so the page says what the engine shows (B5.29-page-says):
     the move by name, and that the dark hides what it does.
   - Overrule: `table.tsx` `intentOf`, `intentLine`, `foeSaid`.
7. **Work keeps Wren's mustard and gains the block's look and the course's glyph.**
   - Not chosen: a new colour for Work alone.
   - Why: the style's composed screens draw Work in mustard (L61). The block's deeper side and keyline give it the
     world's character without changing its plain word.
   - Overrule: `course.tsx` `WORK_LOOK`.

## Open

Worst first. Each waits on the ask named.

1. **A raise taken on the rest's or the run page can leave a page with one way on** (looker-rules 1, worst 1 as it now
   stands: the arrival case the looker probed by editing the save does not happen in play). Ask G2-after-raise.
2. **After a removal with no card in reach, the trader's page offers Leave alone** (worst 1). It shows the card taken
   out, then the one way on. Ask G2-fence-one-way.
3. **The fight stays live under an open drawer** (looker-screen 5, worst 1). Ask G2-drawer-inert.
4. **A plottable stop's tooltip does not say a press marks it** (looker-rules 8, worst 1). Ask G2-plot-tip.
5. **The map's key changes its order within a run** (looker-first-timer F10, worst 1). Asks G2-map-key-order,
   G2-map-key.
6. **Wren's line in a row scene is drawn as narration** (looker-first-timer F6, worst 1). Ask G2-scene-narrated.
7. **With Names on at 1024 and 1280, card pictures shrink to a strip** (looker-first-timer F12, worst 1). Ask
   G2-names-art.
8. **`screen.clipping` at 2560 by 1440** on the shell's card fit, 1.33 px (Burst the Vein and Read the Grain on
   `names-faces`, Drystone Wall on the Names-on fight). Closed on the trunk by 623728783 (G2-fit-subpixel), which this
   lane takes at the stage's end (LN168).

Known before this round and still waiting on their asks, as the lookers list them: the statistics drawer's one line
(G2-run-counts, G2-dug-count), the map's key (G2-map-key), a boss's keepsakes with no "none" (G2-keepsake-leave), no
seed, run history or device-wide hints (G2-seed, G2-run-history, G2-device-flags), no house built (G2-house), no
keepsakes in the pack (G2-keepsakes), the screen list's Neow line (G2-neow-words), and a pool piece's narrated line
(G2-narrated-line, G2-piece-narrated).

## Done, and open

**Done:** 24 of the lookers' 31 findings are fixed in the client, each with its test (listed under Fixed). One finding is
not a defect. LN168 holds on this build. The frame `ending-won` is dropped, and the frame `trader-removed` is added. All
changes are in `yard/games/delve/client/`, uncommitted for the stage's end. No tracked file shrank by half.

**Late notes:** 145 rows at my last read, LN1 to LN190. LN190 came in during this part and is placed at A3. LN121,
LN158 and LN168 are this stage's, and all three are taken. Every other row is placed at another stage.

**Open:** the eight items under Open, each waiting on its ask. Six of the asks were filed for the lookers' findings, and
G2-fence-one-way covers the page the new frame showed.
