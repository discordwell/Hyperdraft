# T6 r4 p0 judge-bold: the style, judged on boldness

Stage T6 (style) of `delve` (*The King Below*), round 4, after the owner's send-back (LN48). My lens is one question:
is it bold, a big payoff with a steep cost of its own, nothing averaged down. I judged nothing else.

Paths are from the graphics lane's root (`yard-trunk-lanes/graphics`) unless they start with `run/`. "Doc" is a
draft's treatment document, `docs/yard/delve/style/<draft>.md`. "Report" is its file in `run/results/T6/r4/p0/`.

## The ranking

1. **draft-2, the Diorama.** It commits to one strength and pays for it.
2. **draft-1, the built world.** It has the boldest figures of the three and then averages its colour down.
3. **draft-codex, Fernlight.** It is calm and careful, and its two strengths are the same screen.

The bold whole is draft-2's world and colour with draft-1's cast scale and staging. Neither draft is that by itself.

## What I looked at

- Every composed screen, opened one by one at 2560x1440 and 1024x768: draft-1's 20, draft-2's 10, draft-codex's 20.
  draft-codex's ten 1440x900 screens I read on its contact sheet.
- Each doc and each report, whole.
- Pose sheets: draft-1's `sheets/player.png` and `sheets/villain.png`, draft-codex's `contact-cast-finals.jpg`, and a
  strip I made of ten of draft-2's finals.
- `pnpm yard art check` on each screens folder, run by me. All three pass. It wrote nothing in the lane.
- The check's own `measure.py` on all 60 screens, for the share of strong colour a whole screen holds. No draft prints
  that for its screens; each prints it for its cast only.

## By eye

All three are built from cubes and spend nothing from the image plan. None is led by orange or by black. So the
ranking turns on how far each one goes.

**draft-2** is the brightest set of screens. The meadow is green turf on violet soil under a blue night. The Old
Country is a violet floor with rose stubs, a blue stone sky and a sea-green King. The home is a house in a green hill
that fills the frame. The interface joins the world: intents are small floating blocks, Work is a rose slab. It looks
like a toy world you would want to poke. Its cost shows too: the screens are dense, and its figures stand at rest.

**draft-1** has the best single screen of the round, the built meadow fight: Wren large with her pick up, a wolf
mid-lunge, a round moon. Its figures read as cubes at any size. Then the colour stops. The lower two fifths of every
fight is grey-violet stone. The caves are a dull teal. The Old Country has a grey sky and grey folk. The run is a small
block of earth in a pale empty sky.

**draft-codex** is pastel and polite. A serif title band takes the top eighth of each fight. The course is a strip of
text labels, not blocks. Wren's head reads as two heads at both sizes. The King is on no composed screen. Its
"voxel-figures" and "voxel-built" screens differ by a bevel.

## By the measures

The check's lines are in `yard/harness/targets.ts`; I quote what the check printed.

| | draft-1 built | draft-1 figures | draft-2 | draft-codex built |
|---|---|---|---|---|
| Art check on the screens | pass | pass | pass | pass |
| Hues held, least to most | 3.93 to 4.42 | 4.01 to 5.57 | 4.01 to 4.83 | 3.84 to 4.44 |
| Closest to the busy line | 11.9% at 1024 (line 12.1%) | 11.6% | 11.8% at 1024, twice; 10.5% at 2560 (line 10.7%) | 10.6% at 2560 (line 10.7%) |
| Weakest outline (median) | 15.8 | (same batch) | 22.0 | 20.0, with 14.0% of its edge under 10 (line 14.6%) |
| Strong colour, mean of the screens | 39.4% | 32.9% | 86.0% | 71.2% |
| Dull (muted plus neutral), mean | 52.2% | 57.3% | 7.4% | 26.5% |
| Chroma, mean of the screens | 23.3 | 21.5 | 33.7 | 26.1 |
| Least strong colour on one screen | 20.4% (run, 1024) | 14.5% (run, 1024) | 74.9% (caves, 1024) | 29.8% (shaft, 1024) |

The last four rows are the finding. Half of a draft-1 screen is dull. draft-2 holds more hues than draft-1 with a
saturated ground, so draft-1's muting was not needed to pass the hue line.

## By cost

All three spend nothing from the image plan and render in under a minute or two. What costs is modelling, and the
estimates are close: draft-1 says "about a working day" for the rest of the game (doc line 212); draft-2 says 15 to 25
agent-hours (doc line 201); draft-codex gives render time only and no figure for the modelling (doc line 248). Cost
does not move the ranking.

## Nothing that belongs to one game, with one mark to drop

No draft loses a place for this. Each keeps a list of the founder's own and holds to it. Two things to watch:

- draft-2's unread intent is a dark block with a white question mark on it (the meadow fight). A block with a question
  mark on its face is one game's. Take draft-1's shut eye in its place (draft-1 doc line 130).
- draft-2 names its own risk: grass on a cut of soil, seen in section, "is still the genre's most famous picture"
  (doc lines 73 to 75, 220). Its soil is violet and its blocks carry no texture, so it stays ours. I count it as a
  cost it chose, and the right one: the owner asked for more of that picture, not less.

## draft-2, the Diorama: first

**Where it is bold.**

- It built one strength and stood on it: "This draft is the step beyond, whole" (doc lines 11 to 12). No fallback
  screen.
- It put strong ink in the ground itself. Violet soil, blue stone, a violet stair climbing into the teal caves (doc
  lines 81 to 88). Every place holds two or three inks before a figure walks on.
- The interface is made of the world's blocks (doc lines 111 to 113), and rarity is a block on the card's corner (doc
  lines 117 to 119).
- It tested the image tool, found it drew the founder's square moon, and threw the painted route out (doc lines 210
  to 215). That is a choice with evidence, not a default.

**What it paid.**

- It runs at the busy line: 11.8% against 12.1% on two fights at 1024, and 10.5% against 10.7% at 2560. A third foe
  kind or a ten-card hand will cross it. The owner disliked busy screens, so this is the steep cost.
- Its fine grain loses faces: "built faces lose their cheeks below about 120 pixels" (doc line 223).
- Its interface is flatter than its world (doc lines 221 to 222).
- The run has no pack at 1024 (doc line 228; report line 77).

**Where it averaged down.**

- The figures stand at the client's sizes at one cube size (doc lines 139 to 140). The King is 1.48 of Wren (doc line
  95) and half hidden behind a lamp-eater. The villain is the smallest idea on his own screen.
- Every figure on every screen is in idle. The models have a wind-up and a contact (doc line 127), and the screens
  use neither.
- Heads and boulders are "rounded stacks of small cubes" (doc lines 35 to 36). At 1024 the risen stones read as
  smooth lumps. The cube, which is the owner's ask, is smoothed away on the foes.

**Take.** The place inks (doc lines 79 to 88). The one committed strength. Block tokens and the rose Work slab. The
rarity blocks. The home screen as composed. The paint-over-a-render rule for any later painted picture (doc lines 49
to 52).

**Drop.** The question-mark block. The scatter of loose cubes under the course and in the hand tray, which buys
busyness and no meaning. The white halo round a dimmed foe: dim it and keep the indigo keyline. The laid cards
floating above the course, where they overlap Wren's plate.

## draft-1, the built world: second

**Where it is bold.**

- Scale comes from the models, not from the client's one height: "the King fills the stage's room, his folk stand a
  head over Wren" (report lines 75 to 77; doc line 55, the King at 1.74). On the Old Country screen he is the largest
  thing in the frame, as a last boss should be.
- One grain for people and world: a world block is six voxels, a fifth of Wren, and "a course block is the size of a
  world block" (report lines 72 to 74). The cube is never in doubt, at 1024 as at 2560.
- The fights are staged mid-blow: Wren's pick raised, a wolf lunging, a crawler reared, a maul up.
- The course is rendered blocks of the place's own stone, with the seam showing in one (doc lines 133 to 134).
- The run is a model: a block of the earth cut open, the house on top (doc line 122). It is the one run screen of the
  three that is not the genre's flat side cut.
- It says which strength it picks and why: "on the flat ground the figures look like toys stood on a painting" (doc
  lines 34 to 35). Its `figures-*` screens prove the point.

**What it paid.**

- The King's intent chip runs under the top bar at both sizes. The height is right; the chip needs a place.
- The Old Country sits at 11.5% and the caves at 11.9% against 12.1%.
- No contact shade under the feet (report lines 170 to 171).

**Where it averaged down.** This is why it is second.

- Decision 2: "Muted cut faces and far walls ... With them saturated the Old Country held 1.5 hues and the run 2.9;
  muted, every screen holds 3.9 or more" (report lines 68 to 71; doc lines 19 to 20). It met a measure by taking the
  colour out. The screens show it: 39% strong colour, 52% dull.
- Decision 5: the King's folk are "dark muted stone", chosen because it "held the Old Country's hues" (report lines
  78 to 79).
- The stone sky of the Old Country is grey (doc line 46, `#5e5a6c` to `#7c788c`).
- The run fills about half the frame; the rest is pale sky (20% to 24% strong colour).

draft-2 shows the other answer to the same measure: give the ground a second ink instead of no ink.

**Take.** Heights from the models and the King at 1.74 (report lines 75 to 77). The six-voxel block and one grain
(report lines 72 to 74). Poses in mid-action on the fight screens. The rendered course (doc lines 133 to 134). The
run as a cut model (doc line 122), filled to the frame. The shut-eye mark for a hidden intent (doc line 130). The
`figures-*` screens as the asked step, shown beside the pick. Defeat as a pose per figure (doc line 192).

**Drop.** Decision 2's muted `*earth`, `cavewall`, `hallwall` and `indigo` (report lines 70 to 71 say how). Decision
5's grey folk. The grey sky. The dead stone under the course: put the place's second ink there.

## draft-codex, Fernlight: third

**Where it is bold.** One picture: jade lamp-eaters on violet stone (the Old Country screens). And it built all six
poses for all five fighters, a defeat for each (doc line 50), which neither other draft did.

**Where it is not.**

- Its two strengths are one screen. The doc says "voxel-built" only "raises the course and furniture on lit faces"
  and "shows thickness at the edges of the hand" (doc line 75). By eye they cannot be told apart at 1024. LN48's step
  beyond is not taken.
- The name promises "fern green" and "hard raking light" (doc lines 1 to 2, 6). The doc then says "The measured cast
  leads blue" (doc line 120), and the faces on screen are soft. The claim was dropped on the way to the pictures.
- The course, the one thing this game has that no other has, is drawn as numbered text slots.
- The King is "the largest, oldest figure" in words (doc line 28). On the cast sheet he is thin and no taller than
  the others, and he stands on no composed screen.
- The shaft and the house fall to 30% and 56% strong colour. The shaft is a wall of grey tiles.
- Nothing in it was risked, so nothing in it was paid: no screen is near the busy line except one at 2560.

**Take.** The lamp-eater's jade against violet as the Old Country's pairing. Six poses for every fighter. The home's
depth: terraces, a river, trees fading into the air (the house screens). A drawn shade under each figure, which
answers draft-1's open item.

**Drop.** The serif title band. The text course. The pastel finish. The second strength as built. Wren's model.

## What the synthesis should hear from this seat

- Start from draft-2's places and colour. Do not mute a ground to pass the hue line; add an ink.
- Put draft-1's cast scale and mid-blow staging on those grounds. The cast must stay cubes at 1024: draft-1's grain
  does that and draft-2's does not on the foes.
- The busy line is the price. Pay it by cutting scatter, never by cutting colour or the size of the King.
- Show two strengths that differ at a glance, as draft-1's do. draft-codex's pair is one screen twice.

## Decisions the owner would have been asked

1. **draft-2 over draft-1.** The other reading puts draft-1 first for its figures, which are what the owner's words
   name first. Evidence: draft-1's screens are half dull by the check's own measure (39% strong colour against 86%),
   by a choice its report states. To overrule: take draft-1 as the base and give its grounds draft-2's inks; the
   models and palettes are code, so either graft is a palette file and a render.
2. **draft-2's missing asked-step screens cost it nothing here.** LN48 asks the stage to show both steps. Under my
   lens, building one step whole is the bolder act. The stage still owes both on the stop page; draft-1's `figures-*`
   screens show how. To overrule: rank the missing step as a fault.
3. **The question-mark block is marked to drop.** It is a small mark and the block is dark, not gold. I read it as
   too near one game's sign. To overrule: keep it.
4. **I measured whole screens with `measure.py` as pictures.** The art check prints hue count and figure band for a
   screen, not its strong colour. To overrule: read the table's first four rows only.

## Late notes

LN1 to LN60, as the file stood at my last read. Taken: LN1 and LN17 (judged with the harness's art check and its
measure, nothing by another route); LN4 (each draft read for digging, building and the night on its screens); LN7
(each draft read against the founder's list; one mark named to drop); LN9 (its kept part: red plus orange and
near-black read for every screen, none led by them); LN15 (ranked by eye, then measures, then cost); LN16 (item 2,
more than one hue a screen and places that differ, is the ground of the ranking); LN21 (each choice reported with how
to overrule); LN48 (the round's reason: each draft judged on the asked step and one beyond); LN60 (I read
draft-codex's document and report; both speak only of this game). The rest are other stages' rows, or a drafter's and
not a judge's; the result's `late_notes` field gives each.

## Done

- Opened every composed screen at 2560x1440 and 1024x768 for all three drafts.
- Ran the art check on each draft's screens (three passes) and measured all 60 screens for strong colour.
- Ranked the three through the bold lens, with what to take and drop from each by line.

## Open

Nothing of my own.

## Left

- draft-codex's ten 1440x900 screens were read on its contact sheet, not one by one.
- I did not run the art check on any draft's finals; the cast numbers quoted are the drafts' own saved runs.
- Picking the treatment and grafting are the synthesis's.
