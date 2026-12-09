# T6 r3 p0: referee

Stage T6 (style) of `delve` (*The Buried Sun*), round 3. I held the revised style against the owner's rows, the
late notes placed at T6 (LN9, LN15, LN16, LN18), the carried lines and the story's light and dark. The result is
uncommitted in the graphics lane (`yard-trunk-lanes/graphics`). Paths are from that lane's root unless they start
with `run/`. I changed no code, and the lane is byte for byte as I found it.

**In one line.** The gate passes in the lane and no row is contradicted. Round 2's four findings are taken. Three
smaller findings remain for a fixer. One thing outside this lane will stop the run after T6 merges: three harness
test files fail at this head, and the next stage's loop runs them.

## What I checked besides the rows

| Check | Result |
|---|---|
| No prompt holds a word that pulls one game's look | Holds. I scanned 138 prompt strings in 80 sidecar and job files (round 3's pulls, round 2's probe, draft-1) for the banned words, flame words and the names of games, studios and artists: none. `pull.py --check` exits 0. |
| Nothing is built from boxes | Holds for every figure. Blocks are drawn face on in code. One caveat: the risen stone's patches have stepped edges (F3). |
| Every place's colour comes from the story | Holds for the Fell and the Salt (story 5.2, 5.3). The Noon Hall's ground is white stone where the story says violet gem-rock, by the maintainer's ruling LN16 (2). The home is slate blocks where the story says a plank house, by LN16 (1). Both are in the readings below. |
| The measures beside the references are the art check's own | Holds. `screen_measure.py` calls `yard/tools/art/check/measure.py` unchanged. I measured every screen and the first game's three accepted screens with `measure.py` directly, and my numbers match the revise's. Two readings are the stage's own and not yet the art check's: the hue count (asks `T6-screens`) and the outline (ask `T6-outline`). |
| The composed screens show every part the drafts' list names | Holds. A fight in each place with figures standing, intents as a stamp and a number, a row of cards with rarity cut into the frame, the run's cross-section and the home, each at 1440x900 and 1024x768 and at both strengths. |
| `game.json` names the art run and the kept style | Holds: `art.run` is `art-runs/yard-delve`, `art.style` is `print`, `art.references` is `docs/yard/delve/style/references.json`. |

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L13-style` (owner): the picked style exists before the mechanic is designed | answered | The pick, its packet, its kept pictures and its references exist. The gate passes in the lane: `art.hue-spread` (examined 20) and `art.vibrancy-and-busyness` (examined 23). T3 is still held on T6. |
| L139: judgment stages run on the strongest model | answered | `harness/brief/cast.ts` gives the referee the strongest model, and this seat runs on it. |
| P7: every real defect gets a regression test | answered | `style/packet/scripts/test_screens.py` (all pass), `measure_screens.py` (exits 1 on a busy or hue fault) and the partial-read plant's test (passes). I did not plant each fault again to watch the tests fail. |
| P13: art briefs name the existing tools and forbid new pipelines | answered | Packet section 10. The pulls' sidecars carry `codex_image.py`'s own fields. `keep.py` still stands in for finals (ask `T6-finals`). |
| P17: a report ends with done and open, no automation | answered | The revise ends so. |
| LN4 (owner): each verb has its place in the look, in this world's own words | answered | Digging: the room dug block by block and the tunnel as blocks taken out. Crafting: the forge and the ladder's three materials on its shelf. Building: the drystone wall, lampstone set down, the home raised, the dashed places to raise. Surviving: the night sky, the rings of light, the unread arrival. No drawn thing is on the "Belongs to one game" list. |
| LN9: colour from sky, water, stone and glow; shares printed; terrain in code; no box creatures | answered | Red plus orange is at most 0.2% of any screen and near-black at most 0.4%, both printed. Terrain, icons, stamps and chips are code. |
| LN15: what a style draft is | partly | All eight items stand. Missing on (6) and (7): the kept pictures hold two finishes, so a person changes between idle and attack (F1). |
| LN16 (1): the world is made of blocks | partly | As round 2 found. Blocks are on every screen, and ore, lampstone, crust and salt-iron read at a glance. Plain slate, salt and white stone read as wall tile. On the run, unlit blocks are blank squares (R6). |
| LN16 (2): each screen holds more than one hue | answered, read another way on the line | All 20 screens hold 4.04 to 4.99 hues, and every fight holds at least 3.88 with the row covered (my own cover; the revise reads 3.93). The places lead blue, cyan and violet. The line is still the least accepted screen, not their mean (R1). |
| LN16 (3): busyness on composed fights | answered, read another way on the line | Every fight is measured. Against round 2's flat line of 10.55%, the Noon Hall and the Salt at 1024x768 are over (10.6% to 11.6%). The revise holds each screen to the accepted screens' reading at its own width (R7). I composed each fight at 1920x1080, the accepted screens' own size, where nothing is scaled: the busiest reads 9.97%, under the flat line. |
| LN16 (4): the furniture is a placeholder | partly | Captions say so, and no energy, cost, pile or End turn is drawn. The row still holds five card faces (R4). |
| LN16 (5): two treatments, both cool; the print at two strengths | partly | The stop's first caption says it. The step is now seen on the Fell and the Salt fights. It is in the walls, not the figures (F2), and the run and the home do not move (R3). |
| LN16 (6): the asks and the plant | answered | The harness closed `T6-poses`, `T6-partial`, `T6-plant` and `T6-refs`. The plant's test passes. |
| LN18: references by path, pose plan, plant file, the stop's screens, F2 to F5 | answered | All four files are there and read by the harness. F4 and F5 are fixed. F2 is fixed on the reading R7. F3 is fixed in part (F2 below). |
| L57 (owner verdict): keep the vibrancy, less busy, judged on a composed screen | read another way | Busy: answered. Vibrancy is carried by the things and not the grounds (R2). The cast passes (chroma 29.2, strong colour 70.9%). The screens read chroma 10.5 to 27.9 against the accepted screens' 40 to 41. |
| L58 (owner): not orange and black; no hue carries both the light and the clothes | answered | Red plus orange 0.2% and near-black 0.4% at most, against the accepted screens' 20% to 37% and 46% to 52%. Light is green, cyan and white with gold. Clothes are blue and violet. |
| L37, P14 (owner): pictures on the owner's plan | answered | Every pull went through `codex_image.py`. |
| L38 (owner): generated pictures mixed with parts drawn in code | answered | Only figures, cards, keepsakes and panels are generated. |
| L39 (owner): a few poses a figure | answered, with F1 | `yard/games/delve/style/poses.json`: idle, attack and hit painted, a contact frame for the villain, recover and defeat in code. |
| L74 (owner): combat read by eye | answered | Intents are a stamp with a glyph and a number, statuses are chips with a numeral, and an unread intent is a dashed `?`. |
| L138 (owner): the asked step and one beyond | partly | Two strengths are shown. See F2 and R3. |
| LN1, LN17 (owner): built through the harness | answered | With `keep.py` as the one stand-in. |
| LN2 (owner): a turn unlike Slay the Spire | partly, T3's | The staging and a row of five cards remain, both captioned as T3's (R4). |
| LN3 (owner): no symbol-filling mechanic | not touched | The style adds no rule. |
| LN5 (owner direction): figures idle, react and move | answered for delve's plan | Packet section 8 and the pose plan. |
| LN7: nothing on the "Belongs to one game" list | answered, with F3 | No drawn thing or name is on it. |
| LN12 (owner): no identifier carries the title or the hook | answered | Three docstrings name the title. No identifier does. |
| The story's light and dark (story 5.3, LN14 (5)) | answered | The Fell: the arrival past the light is unread. The Salt: the brine's cyan rings. The Noon Hall: no figure casts a shadow except Wren, who stands in lampstone's green, and Stowe's intent is unread in the glare. No flame is drawn or named. |

No row is contradicted.

## The readings to overrule before they are built

1. **R7 (new). A screen's busy line moves with its width** (revise decision 1): 10.55% at 1920 wide, 11.22% at 1440
   and 12.06% at 1024. *Defensible.* I measured the first game's accepted screens again and they read exactly those
   numbers when resized. Every delve fight composed at 1920x1080 is under the flat line (at most 9.97%). The owner
   should still know that the stage moved its own line in the round it was failing, and that the Noon Hall at 1440
   wide clears the flat line by 0.03 to 0.14 points. *To overrule:* hold `at[W]` to `line["busy_max"]` in
   `measure_screens.py`; four screens at 1024x768 then fail.
2. **R2. Strong colour sits on the things, and the grounds are calm.** This is the reading the owner most needs.
   L57 says "judged on a composed game screen". The fights hold 20% to 57% strong colour against the accepted
   screens' 39% to 45%, so the Fell and the Salt are in range. The Noon Hall (16% to 23%) is white by LN16 (2). The
   home holds 12% and the run 25%, and by eye the home is a white room in a dull navy frame. *Defensible on the
   fights, weak on the home.* *To overrule:* raise the solid courses' chroma in `kit.py` `GROUND_LCH` and accept a
   lower hue count there (the revise measured 1.8 to 2.6 hues).
3. **R3. The step further lands on the fights' walls alone** (revise decision 8). The run moves 0.9 dE and the home
   1.0. Two of the five screens the owner compares are the same picture twice. *Defensible as a limit of the hue
   line, not as the offer LN16 (5) means.* It follows from R1 and R2: with the line at the mean, or dropped for
   ground-heavy screens, the step could reach them.
4. **R1. The hue line is the least accepted screen (3.83), not their mean (4.98).** Unchanged from round 2. The
   least is the accepted screen led 44% by red. Delve's best screen holds 4.99. *Defensible in letter.*
5. **R4. The row holds five card faces.** Unchanged (revise decision 11). LN16 (4) says to leave the row free.
   *Defensible in part:* the frame's rarity has to be shown somewhere, and the hue line now holds without the row.
6. **R5. The tabletop is shown with round 1's furniture** (cost seals, piles, a "Ring" button). Unchanged.
   *Defensible:* LN16 says kept whole, and the caption says so.
7. **R6. Unlit blocks on the run are blank.** Unchanged. *Defensible* as the story's dark.
8. **R8 (new). Eight kept pictures are calm and twenty are round 1's** (revise decision 2). See F1. *Not
   defensible past the slice:* a figure must not change finish between two poses.
9. **R9 (new). The home is slate blocks, and the story's home is a plank house** (story 6.2: "Bare boards. Bring me
   what you dig, and we'll build her up."). LN16 (1) rules the home raised in blocks. *Defensible,* but Keld's line
   will be said in a stone house. Either the house starts as boards and is raised in blocks, which would show the
   building, or the words lane changes the line.
10. **R10 (new). The Noon Hall's ground is white stone; the story's is violet and indigo gem-rock** (story 5.2).
    LN16 (2) rules it. *Defensible.* The corners keep the gem-rock.
11. **R11 (new). Calm figures lose some of the print.** With no grain or gouge marks the calm figures read as flat
    cartoon drawings with a heavy outline. The screens' paper grain carries the print now. *Defensible:* it is what
    brought the fights under the busy line. The owner picked a print, so he should see the calm figure beside round
    1's before batch 1 pulls 260 pictures this way.
12. **Defensible as stated:** the floor recorded again at 65.7% (decision 9; the cast clears the old floor too),
    the stop's look rewritten under `run/stops/1/` (decision 10), the Noon Hall's corners (6), the Salt's lilac dark
    (7; lilac shadow is the story's), the scaled stage at 4:3 (4).

## Findings for a fixer

Severity is `worst`, 1 to 5, higher is worse.

- **F1 (2). The kept style holds two finishes, and the people change between poses.** `final/print` has the calm
  idles and sheets beside round 1's attack, contact and hit. Side by side, Wren's idle is slimmer and flat, and her
  other poses are grained and hatched with a different face. Stowe's idle has a flat purple coat and a green pick
  handle; his other poses have a hatched grey-violet coat and a wooden handle. The risen stone's idle is slim and
  its attack is bulky. LN15 (6) asks that Wren and Stowe be recognisable across their pictures, and the packet now
  rejects the finish that 20 of its 28 kept pictures hold. *Fix:* pull the twelve other poses with the calm block
  and the calm sheets (`pull.py`, `codex_image.py batch -j 3`), keep them with `keep.py`, record the floor again
  with `refs.mts`. If it is left to batch 1, T7's slice must not show an attack or a hit from `final/print`.
- **F2 (2). The step further's figures are no stronger, and the stop says they are.** The caption in
  `run/stops/1/look.json` and packet section 13 say the step "pulls the figures in full-strength inks". By the
  revise's own `pulls/measure.json`, chroma goes from 30.1 to 29.6 on the stone (strong colour 86% to 65%), 21.6
  to 19.9 on the eel, 29.2 to 29.6 on Wren, 31.6 to 33.5 on Stowe and 37.3 to 41.0 on the heat-hungry. Inside the
  figures' masks on the screens, chroma goes 29.7 to 30.7 on the Fell, 23.3 to 21.9 on the Salt and 33.9 to 33.6
  on the Noon Hall. The whole gain is in the walls. The further block also brought the warm drift the packet lists
  (a cream seam, gold claws, 4.8% red plus orange on one figure). If the owner picks the step, batch 1 would pull
  every picture with a block that this round showed does not strengthen them. *Fix:* say in the caption and in
  section 13 that the figures are redrawn but no stronger, and define the step as the walls and the drawn parts.
  Or name stronger inks by hex in the further block and pull again until the figures measure stronger.
- **F3 (2). The risen stone's rime and lichen have stair-stepped edges.** The kept calm idle
  (`final/print/char.risen_stone.idle.png`) shows notched, stepped patches on its head and shoulders, and they
  show on the Fell fight, the first fight the owner sees. Packet section 10, item 8 names this as a thing that
  "could read as one game's square pixels". The revise's LN7 row says the patches are smooth. *Fix:* one pull with
  a clause for smooth rounded patches with no stepped or notched edge, then `keep.py` and `screens.py`.

## By eye

I opened the three fights at both strengths, the Noon Hall at 1024x768, the run, the home, Keld, Wren's calm
sheet, and contact sheets of every kept figure.

- The three places differ at a glance, and the figures stand clear of their grounds.
- The step further is plain on the Fell and the Salt. On the Noon Hall it is hard to see (4.2 dE).
- At the step further the Fell's wall is night blue behind a blue stone. It keeps its outline, but it moves back
  toward the "blue figures on blue ground" of LN16 (2).
- The caged sun still reads as a gunsight: a circle crossed by two lines over gold rings (round 2's note).
- Keld holds tongs: the hinge shows at full size. At the home screen's size the tool can still be taken for a
  spanner.

## What I ran

- `pnpm yard check --stage T6 --game delve --runs <scratchpad>` in the lane: both checks pass.
- `pnpm yard art check <lane>/art-runs/yard-delve/final/print --game delve --parts hue,vibrancy,busyness`: PASS.
  Red plus orange 1.3%, chroma 29.2 in the references' 11.7 to 33.7, strong colour 70.9% over the floor 65.7%,
  busiest plate 2.9% against 6.6%.
- `keep.py --check`, `pull.py --check`, `test_screens.py`, the partial-read plant's test: all pass.
- `refs.mts --out <scratchpad>`: byte-identical to `docs/yard/delve/style/references.json`.
- The three pinned harness test files, in the lane and on the trunk (see Open 1).
- My own probes, each on `measure.py`'s functions: every composed screen; the accepted screens at three widths;
  each fight with the row covered; each fight composed at 1920x1200 and 1920x1080; picked against further, whole
  and inside the figures' masks; the stop's ten print screens against the composed ones (they match).

## Late notes

LN1 to LN18, as the file stood at my last read.

| Row | Status | How |
|---|---|---|
| LN1 | taken | Held: answered, with the `keep.py` stand-in. |
| LN2 | taken | Held: partly, T3's (R4). |
| LN3 | not mine | It is T3's mechanic. The style adds no rule. |
| LN4 | taken | Held verb by verb in the look: answered. |
| LN5 | taken | Held: answered for delve's pose plan. |
| LN6 | not mine | It is T1's research. |
| LN7 | taken | Drawn things and names checked against the list; F3 filed. |
| LN8 | not mine | It is T2's story. |
| LN9 | taken | Held: answered. Shares reread on every screen, prompts scanned. |
| LN10 | not mine | It is T3's. |
| LN11 | not mine | It is T1's. |
| LN12 | taken | Held: answered. Identifiers searched. |
| LN13 | not mine | It is T2's. |
| LN14 | taken | Its item (5), each place's dark and light, is held against the screens. The rest is T2's. |
| LN15 | taken | Held: partly (F1). |
| LN16 | taken | Held ruling by ruling: (1) partly, (2) answered, (3) answered on R7, (4) partly, (5) partly, (6) answered. |
| LN17 | taken | Held: answered. The harness gap that remains is an ask, not a hand fix (Open 1). |
| LN18 | taken | Held: its four items are done and checked. |

## Done, and open

**Done.** I held the result against 28 rows and six besides-checks. I ran the gate, the art check, the references
build, the stage's tests and the plant test again. I measured every screen and the first game's accepted screens
myself. I listed eleven readings for the owner and three findings for a fixer.

**Open, worst first.**

1. **Three harness test files fail at this head, and they will fail on the trunk once T6 merges** (ask
   `T6-pinned-tests`, open to the harness). I ran them: `tools/art/check/references.test.ts` fails 3 tests,
   `tools/art/catalog.test.ts` fails 2 and `harness/stop/test/story.test.ts` fails 1 in the lane, and all three
   files pass on the trunk, whose `game.json` names no art yet. `pnpm game` runs them (`loops/game.ts`). T6's own end runs `pnpm gfx`, which does not, so T6 can end. The
   next stage whose loop is `pnpm game`, T3, would be refused. The fix is in the harness's paths.
2. The screens' colour is calmer than the first game's accepted screens, most on the home and the run (R2, R3).
3. The kept pictures hold two finishes (F1), and the step further's figures are no stronger (F2).
4. The busy line by width is the stage's reading until the harness records it (R7, ask `T6-widths`).
5. The risen stone's stepped patches (F3).
6. The story says a plank house and the screen shows a stone one (R9): one line for the words lane or the packet.
7. Readings left from round 2: R1, R4, R5, R6. Harness asks still open: `T6-screens`, `T6-finals`, `T6-outline`.
8. The caged sun reads as a gunsight.
