# T6 r1 p0, judge-buildable: the three treatments, ranked on what this engine can build and its checks can prove

The drafts are `docs/yard/last-train/style/draft-{1,2,codex}.md` and `art-runs/yard-last-train/style/draft-{1,2,codex}/`
in the graphics lane. Line numbers below are lines of those documents. I changed no file but this report and my notes.
My measures are in my scratch folder (`scratch/T6/r1/p0/judge-buildable/` beside the lanes): the art check's six
outputs, `screen-table.txt`, `tallest.txt`, `packet.txt`, `poses.txt`.

## The ranking

| Rank | Draft | In one line |
|---|---|---|
| 1 | draft-1, *Night Line* | The only treatment whose parts are already the shell's parts (one picture a car, one figure a car) and whose foes stand near the size the figure gate asks; it proves a train of four cars and no longer, and its hand is cut |
| 2 | draft-2, *Under the Green Moon* | The cleanest to hand on: its document is a packet the tool reads, its places cost no picture, its hand is whole; its figures stand well under the figure gate and its one lane cannot show a foe alongside or aboard |
| 3 | draft-codex, *Malachite Grade* | Two ideas worth taking; the art check cannot read its pictures as they stand, it has no packet and no pose plan, and its cast is the palest and the only one led by orange |

Draft-1 and draft-2 are close through this lens. Each fails one layout gate as composed and each can be mended.
Draft-1 leads because its mend is smaller and because it is also first by eye and by the vibrancy the owner asked for.
The best result is draft-1's train and lanes built the way draft-2 documents and makes things.

No draft loses a place for taking what belongs to one game. I saw nothing on any screen that is one game's own.

## By eye, at both sizes

I opened all 30 composed screens and draft-1's four scenes.

- **draft-1** looks like its own game. Violet and rose night, a slate engine lined in jade, cars painted lemon, azure
  and jade. The train reads first on every fight. Its cost by eye: all three acts lead violet, and the Steerworks plate
  is busy behind the train.
- **draft-2** is calm and clear, and each act has its own sky (violet, iron blue, bottle green) with the moon lower
  each time. It is flatter and smaller: at 1024 wide the train is a strip and Daisy's head is a few pixels.
- **draft-codex** is the most painterly engine and the least vibrant screen. The engine is brown and brass-olive on a
  muted green. The cars are near-black and hard to tell apart at 1024. The home has no hero and no button.

## By the measures

`pnpm yard art check` and its `screen.py`, run again by me on every folder.

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Art check on the pictures | reads all 36; hue pass, consistency pass (22 figures, 0 faults) | reads all 38; hue pass, consistency pass (21 figures) | **FAIL: 32 of 32 names the check cannot place, no manifest; every part read nothing** |
| Cast: red plus orange (references 12.8%) | 0.6% | 0.2% | 4.6% by its alias catalogue; orange is its lead band |
| Cast: chroma (references 6.0 to 19.1), strong colour | 13.9, 9.2% | 13.9, 13.4% | 8.3, 5.9% |
| Fights: chroma, saturated share | 24.9 to 33.3, 46% to 62% | 15.7 to 20.5, 28% to 42% | 12.3 to 14.3, 10% to 25% |
| Fights: hues held | 2.59 to 3.59 | 1.83 to 2.90 | 2.15 to 3.69 |
| Fights: figure band edges | 14.9% to 21.3% | 16.1% to 19.9% | 12.8% to 21.9% |
| Fights: weakest outline (median, share under 10) | 18.8, 14.6% | 24.0, 2.8% | 24.4, 0.0% |
| Busiest plate's band | 13.4% (the cab) | 8.1% | 5.0% by its alias catalogue |
| Tallest figure on a fight, share of screen height, 1024x768 | 0.198, 0.201, 0.155 | 0.143, 0.155, 0.126 | 0.128, 0.129, 0.128 |
| The same at 2560x1440 | 0.206 on all three | 0.192, 0.192, 0.171 | 0.170, 0.172, 0.170 |

- The drafts' printed numbers reproduce. Draft-1's outline column (its lines 346 to 355) differs from my run on three
  rows; its worst reading is the same.
- Draft-1 is the most vibrant by a wide margin and is not the busiest: the three sit in one range on the figure band.
- The last two rows are mine, read from each draft's masks. They matter because `screen.figure-size` is a gate from
  T7 on. Its line is in `yard/harness/checks/screen/figure-size.check.ts` (half the figure band; the check prints it as
  20.8%). **Every fight of every draft is under it.** Draft-1 is under by about one point in Acts 1 and 2. Draft-2 and
  draft-codex are under by five to eight points at 1024.

## What the engine holds, that decided the order

I read the shell's contract (`yard/packages/shell/src/game.ts`), its stage (`stage/director.ts`, `backdrop.ts`,
`actors.ts`), its run map (`ui/RunMap.tsx`), the client template (`yard/harness/scaffold/client/table.tsx`), the
catalog and the packet reader (`yard/tools/art/`), and the synthesis's list of what it must write
(`yard/harness/stages/T6.synthesis.md`).

**The shell does these today.**

- A scene is a list of figures, each with its own picture key, feet, height and kind. So each car can be a figure. A
  car coupling on is the `arrive` beat from the left. A car firing is `turn`, then `pose` or an `attack` with the swing
  `shot`. A foe striking one car is an `attack` at that figure. A destroyed car is `defeat`.
- The fight's plates, intents and anything drawn over a figure are the game's own client. Chips over cars, order
  numbers and brackets round a target are that client's to draw.
- The run map takes a picture under it, a glyph for each kind of stop and an ink for each part (taken, ahead, open,
  shut, the course, a stop, here). All three charts fit it.

**The shell does not do these.**

- A backdrop is one still picture, cover-cropped, or one drawing in code made for the stage's size. It does not
  scroll. No draft's moving ground, streaming smoke or dust has a route.
- A figure is one picture a pose. There are no layers, so no wheel turns and no rod pumps except as a painted pose.
- A melee blow travels along x only. A foe on a lower lane does not reach up to a car.
- A figure cannot be clipped to a window in another figure.
- The template's hand is a band of whole cards. `screen.clipping` fails words that stand past their box.

**The synthesis must write these**, and each draft is nearer or further from them.

| The synthesis writes | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| The packet, in the one format | fails `readPacket` on a missing heading; its two light blocks and its backdrop line need the format's headings | **parses now** (places are drawn in code, so no stage line, as the format allows) | no core block; the prompts are 32 files |
| Finals named as the catalog names them, with a manifest | yes | yes | no |
| The pose plan, `parsePosePlan` | **parses** | fails: `code` holds names with hyphens | no file |
| Screens with masks | yes | yes | yes |
| Scenes, for the scenes' line | yes, two at both sizes | none composed | none composed |

## The gap all three share

The research sized the train at eight carriages and the locomotive across the narrowest box, each about 114 by 38 px
(`research/look.md` section 7). No draft composes that train.

- draft-1 shows three installed cars and the caboose. Its cars measure 14.7% of the width each and the engine and
  tender 35%, so four cars fill the rail edge to edge. It gives no rule for a fifth.
- draft-2 shows five cars and the caboose and fits the train to 70% of the width. The engine is then 0.12 of the
  height at 1024.
- draft-codex shows four cars. It is the only one that tried the cars at 114 by 38 (`contact-carriages.png`).

A long side-on train is low. At eight carriages no engine reaches the figure gate's line at 1024x768. A foe must
reach it. Draft-1's near lane, where foes stand larger under the train, is the only layout here in which the tallest
figure does not shrink as the train grows. That is the main reason it is first.

## draft-1: take and drop

Take:

- **One picture a part, coupled in code** (lines 186 to 191). This is the shell's own shape: each car a figure with
  its own key. The stage needs no composite figure for it.
- **A car read by its outline and one of three paints** (lines 193 to 198), with the same colour as a stripe under the
  card's picture. Three colours are cheap to hold across about 80 cars and survive 114 px.
- **The chip over each car and the ring on the next to fire** (lines 200 to 203). The client draws them.
- **Three depths: far country, the line, the near ground** (lines 250 to 254), for the reason above.
- **The light split into two blocks** (lines 88 to 98). It is what put the cast inside the chroma band. Fold the
  figures' light into the packet's figure closing and the places' light into its card and picture closings.
- **The chart** (lines 256 to 273). Soot, lamp-lit, washed out: these are the run map's `taken`, `open` and `shut`
  inks. The trouble marks wait on ask `T2-trouble-mark`.
- **`compose/train.json`**: the cab window, stack and tender as shares of the engine's box. Use it to bake Daisy's
  head into the engine's picture at finish time, one picture a pose, since the shell cannot clip a figure.
- **The pose plan** (line 393) and **the two scenes** (lines 247 to 248).

Drop or change:

- **"The train grows"** (lines 190 to 191) with no rule for its length. Line 197 says a car is about 125 by 45 px at
  the smallest size; on the 1024 screen it measures 151 by 89. Take draft-2's fit rule and compose the eight-car
  train before the look is called proved.
- **The hand as a strip of card tops** (line 253; every fight screen). The rules text is cut mid-line at both sizes.
  With the template's whole hand, the near lane's feet at 74.5% and their plates stand inside the hand's band at
  1024x768. The rail must move up or the near foes shrink, and they are already under the figure gate.
- **Foes on the near ground striking with a blow.** The shell's blow runs along x. A foe alongside needs a shot, a
  throw, or a place beside its target.
- **Painted far plates with the ground and rail drawn over them in the composing script** (lines 139 and 220 to 221).
  The shell takes one or the other. Bake ground and rail into each plate at finish time, and have the client read the
  rail's row from the cover crop, or take draft-2's drawn grounds under a painted sky.
- **"Turning them is the client's"** (lines 209 to 211, 398). The shell has no layered figure.
- **"Its machine's own effect (the hammer drops, the coal glows)"** (line 399) with only an idle painted for each car.
  Take draft-2's rest and firing pictures.
- **About 80 cars painted one at a time** (line 417), the dearest count of the three (about 540 generations). Take
  draft-2's three to a sheet.
- **The prompt blocks' headings** (lines 77 to 146): rename to the packet's.
- **Every act led by violet** (hues 2.59 to 3.59). Draft-2 shows the story's own skies give each act a lead of its own.

## draft-2: take and drop

Take:

- **The packet** (lines 316 to 392). It is the only document the art tool reads today, and `jobs.py packet` prints
  it, so the document and the jobs cannot differ. Use it as the form whichever look is kept.
- **Places drawn in code** (lines 114 to 116, 190). They fit the shell's drawn backdrop, put the rail where the feet
  are at every size, cost no picture, and give the quietest plates (8.1%). The scripts draw with Pillow; the shell
  wants SVG, so they are ported or baked.
- **The moon lower each act** (lines 112 to 114): one cheap thing that tells the acts apart.
- **Cars painted three to a sheet, sharing a wheel and a length** (line 133), each **at rest and firing** (line 204).
  Rest and firing are a car figure's idle and attack poses.
- **The train fitted to the width** (lines 310 to 312), and its saying that the shell needs a rule for it.
- **The number under each car** (lines 165 to 166) for the firing order. At 1024 its ring is about 12 px across on the
  composed screen: draw it larger.
- **The coupling mark on a card** (line 156) and **rarity as a count of lamps** (lines 157 to 158).
- **Ask `T6-train-figure`** (report line 52). Narrow it at the synthesis: cars as figures work today. What the shell
  lacks is the moving ground, layers on a figure, and a blow that travels up.

Drop or change:

- **Every foe ahead on the rail** (lines 214 to 216). The Devil "galloping beside the train" stands in front of the
  cowcatcher, and the hound "leaping to board" is ahead of the engine. One lane cannot show alongside or aboard
  (LN219).
- **Foes at one and a half times the train's scale beside a train fitted to 70%** (lines 307 to 312). The tallest
  figure is 0.126 to 0.155 of the height at 1024, well under the figure gate, and each added car lowers the engine
  again.
- **The pose plan's `code` names** (`poses.json`; lines 195 to 204): `contact-hold`, `left-behind` and `cold-cab` fail
  the parser. The `train` block is not a field the plan has.
- **No scenes composed** (lines 220 to 222). The synthesis records the scenes' line from a `scenes/` folder.
- **The train as one figure in the mask.** No car's outline was read alone.
- **Lime as the light and the cast's lead band** (lines 56 to 60, 238). Lime, yellow and green are the cast's three
  largest bands and the cars are sage. The check passes it; a reader may say the light and the cars share a hue (L58).

## draft-codex: take and drop

Take:

- **The engine with Daisy in an open cab, painted as one figure in idle, attack and hit** (lines 34, 197 to 201). It is
  the shell's player figure as it stands, with one plate, and the whole cow is seen. Its own open item (line 324) says
  the wheelbase drifts between paints, so bake her into one engine picture instead of repainting the engine.
- **The carriage strip at 114 by 38** (lines 230, 250). Make this strip for the kept style: it is the proof the cars
  read at the research's length.
- **Plates directly under each lane, and an aligned plate under the foe aboard so its car stays in view** (line 66).
- **The count as a formula of the pool** (line 222): 172 plus two a card plus the fittings.
- **"Lock the centers of the wheels and the feet before reviewing a pose"** (line 203).

Drop:

- **The scratch catalogue of aliases** (line 76). The art check fails the folder as it stands, so every number in its
  section 5 is of a folder no gate would read. Renaming, a manifest and a finals pass come first.
- **Prompts as files with no blocks** (line 28). There is no packet to keep.
- **The palette.** Cast chroma 8.3 and strong colour 5.9% (line 93), orange the cast's lead band, the engine 10% to
  13.5% red plus orange (lines 118 to 120), the cars 26% to 50% near-black with almost no strong colour (lines 104 to
  108). The owner asked for vibrancy and disliked orange on dark.
- **Intent tags that carry words** ("Rear car", "Track", "Engine"; line 66). The stage asked for a symbol and a
  number; mark the target on the car.
- **Screens without the run bar, the piles or a chip on any car, and a home with no hero and no button** (lines 46,
  64 to 66). They prove less of a page than the other two.

## For the synthesis, whichever is kept

1. Compose one fight with eight cars and the caboose at 1024x768 with the template's whole hand, and read its tallest
   figure against the figure gate before the style is recorded.
2. The train's motion (ground moving, wheels and rods, smoke) has no route in the shell and no draft filed an ask for
   it. LN221 asks for it. File it to `harness`, or settle on painted poses and a still ground and say so.
3. Nothing asks each card for its car: the art check's coverage wants a card's picture only, and LN222's own check is
   not built (ask `LN222-holder`, open). Until then a card with no car passes.
4. Ask `T1-rendered-route` is still open. All three treatments answer it the same way: painted.

## Late notes

Read at the start, at each append to my notes and before this report: LN209 to LN225 and LN275 to LN278, 21 rows.

| Row | Status | How, or why |
|---|---|---|
| LN209 | taken | Judged each treatment on whether this session's own tools and the shell can build it |
| LN210 | taken | Judged how the cow stands as the shell's player figure in each draft |
| LN211 | not mine | Names and lines are the words lane's |
| LN212 | not mine | Balance is T3's |
| LN213 | not mine | T2's; the herd's count on the bar waits on ask `T2-herd-count` |
| LN214 | taken | Judged how an installed card becomes a figure the stage can stand |
| LN215 | taken | Judged each draft's mark for the firing order against what the client can draw |
| LN216 | not mine | The example cards are T3's |
| LN217 | not mine | T3's cards |
| LN218 | not mine | T3's draw rule |
| LN219 | taken | Judged each draft's places for foes ahead, alongside and aboard against how the stage moves a blow |
| LN220 | not mine | The bosses' fight pictures are a later art stage's; no draft has them |
| LN221 | taken | Judged the side-on moving train against the shell's still backdrop and one-picture figures; the motion has no route |
| LN222 | taken | Judged a car a card against the catalog, the cost and the missing check |
| LN223 | not mine | T3's and A6's |
| LN224 | not mine | T3's |
| LN225 | not mine | A verdict on the pitch |
| LN275 | not mine | Story mends for T7 |
| LN276 | not mine | Words for T7 |
| LN277 | not mine | Facts for T3 |
| LN278 | not mine | Act 3's names for A4 |

## Decided here

| Decided | Instead of | Evidence | To overrule |
|---|---|---|---|
| draft-1 first, draft-2 second | draft-2 first, as the one nearest the packet and the cheapest | Both fail one layout gate as composed; draft-1's tallest figure is one point under the figure gate and draft-2's five to eight; draft-1's near lane holds as the train grows | Keep draft-2 as the base and graft draft-1's cars, paints and near lane |
| Held the style to `screen.figure-size`, a gate of T7 and after | Judging on T6's three checks alone | A side-on train sets the height of every figure, and the style fixes that layout now | Leave the section out; the order of draft-1 and draft-2 is then decided by eye and vibrancy, and stays the same |
| Filed no ask | Filing the motion ask and the car-coverage ask myself | A judge writes its report and notes only; both are named above for the synthesis | File them from the synthesis |

## Done

- Read the three documents whole and the three seat reports.
- Opened all 30 composed screens and draft-1's four scenes.
- Ran the art check on six folders and its screen reader on 30 screens; read the tallest figure of every fight from
  the masks; ran the packet reader and the pose-plan parser on each draft.
- Read the shell's stage, map and template code that the treatments must be built on.
- Ranked the three and said what to take and drop from each, by line.

## Open

- No draft's fight holds a train of the research's length with a figure at the figure gate's line at 1024x768.
- The train's motion has no route in the shell and no ask.
- `art.hue-spread` and `art.vibrancy-and-busyness` read nothing until the synthesis names the art run in `game.json`.
- LN222 has no check that asks each card for its car.
