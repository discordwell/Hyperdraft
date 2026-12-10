# T6 r2 p0 judge-rows: the three drafts, by the owner's rows and the stage's checks

Stage T6 (style) of `beast`, round 2 (sent back), 2026-12-10. Lens: the rows this brief names (L13-style, L57, L58,
L61, P13, P17, LN17, LN18, LN21, LN23, B5.27-run-page, B5.25-kind, B5.26-send-up), the late notes that bind a style
(LN12, LN16, LN19, LN22, LN24, LN25) and the stage's checks (`art.hue-spread`, `art.vibrancy-and-busyness`). I changed
nothing in the lane. Paths are from the graphics lane's root; "line N" is a line of `docs/yard/beast/style/<draft>.md`.

## The rank

1. **draft-2, *On Air*** (painted; the kept `gloss` look; captions, a steel End turn plate, a drawn floor plan).
2. **draft-1, *On Air*** (painted; the kept `gloss` look; a player window, a play disc, a plan of nodes). Close behind.
3. **draft-codex, *Night Wash*** (built from models; moss Beast in night blue).

Draft-2 and draft-1 are one look. Both carry `gloss`'s blocks word for word, so the art check prints "the candidate
styles' dominant hues: cyan, cyan, blue: they do not all differ". This round offers two looks, not three. What differs
between the two painted drafts is what the owner's words name, and there they split two and two:

| The owner's words | Better draft | Why |
|---|---|---|
| The old things are scared of him, in exchanges (LN19) | draft-2 | The fear is on the fights, in the story's own two exchanges, with their words |
| An in-universe map of the Site (LN23) | draft-2 | A building's drawing: corridors, named rooms, a grid, a title block |
| The paths and every stop's kind seen ahead; a course plotted (LN22, B5.27) | draft-1 | The only painted plan that draws the way taken, the ways open and the ways shut |
| A video being watched; a play button (LN18, LN17) | draft-1 | A player window round the picture, the host in the bar, a round play disc |

Draft-2 is first because its two are the harder to graft: the fear is fifteen paintings, and the plan is a different
drawing. Draft-1's two are code (a window, a disc, three washes on the plan) and move onto draft-2 whole. A reader who
weighs the frame above the fear would put draft-1 first. The kept result should be draft-2 with draft-1's frame and
plan states; the list is below.

## By eye, through the lens

I opened all 34 composed screens and the 4 scene pictures at both sizes (2560 x 1440 and 1024 x 768).

- **draft-2** would make the owner laugh on the first fight. The Counting Man peeks over its arm at a waving Beast,
  with a drop of sweat, under the caption "No. You're meant to hide." In the Offices the Thing from the Bottom hides
  behind the last guard: "Don't let him near me." The dress jokes are the best of the three: *214 watching*, *1* like,
  *12 subscribed*. The plan reads as the Site's own drawing. Against it: no window frames the picture, so a fight
  reads as a game with a joke bar, not as a video. End turn is a plate with an arrow more than a player's play
  button. The plan does not show the ways shut.
- **draft-1** frames best. The picture sits in a rounded window on a page, his face and name are in the bar, and the
  play disc is what anyone knows as play. Its plan says at a glance where he is, what is open and what is shut. But
  the fear is weak on the fights. The thing with a thousand eyes reads as a bunch of grapes. The tall thing reads as
  a jointed doll, attacking. Only the thing behind every warning reads afraid. No fight carries a word of an
  exchange (line 66 keeps captions off fights). The plan's rooms are equal squares on a lattice of grey bands: it
  reads as the reference's map on graph paper.
- **draft-codex** reads as the second game's sibling again: voxel figures on flat rooms. The Beast is a green mass
  whose grin is lost at 1024 wide. No old thing stands on any fight. Floors are beige and grey, and the screens are
  the least vivid of the three by a wide margin (below). Its frame is the nearest of the three to a real watch page.

No draft is led by orange or near-black on any screen. No screen of the painted drafts is busy by eye. Each painted
cutscene is busy and is kept out of `screens/` (below).

## The measures

`pnpm yard art check` on the three `final/` folders in one run and the three `screens/` folders in one run, then the
check's own `screen.py` on all 38 screens and scenes and `measure.py` on all 73 figure pictures, unchanged, so the
three are read by one hand. Outputs are in my scratch folder.

| Measure | draft-1 | draft-2 | draft-codex | Held to |
|---|---|---|---|---|
| Art check, the pictures | pass | pass | pass | |
| Art check, the screens | pass (10) | pass (12) | pass (12) | |
| Red plus orange, the cast (`art.hue-spread`) | 0.0% | 0.0% | 0.0% | the references' 12.5% |
| The cast's lead hue | cyan 21.4%, then magenta 11.5% | cyan 10.5%, then magenta 5.9% | blue 18.5%, then azure 17.2% | printed |
| Bands over the advisory margin | 2 | 2 | 6 | advisory |
| Chroma, the cast (`art.vibrancy`) | 19.8 | 16.0 | 25.9 | the references' band; its top is 0.6 above draft-codex |
| Strong colour, the cast | 41.2% | 31.5% | 67.1% | the kept style's floor |
| Hues a screen holds | 4.44 to 5.56 | 4.30 to 5.34 | 4.02 to 5.70 | the accepted screens' least |
| Fights' figure band, 2560 wide | 8.7% to 10.4% | 9.6% to 10.1% | 8.9% to 9.2% | the accepted screens' busiest |
| Fights' figure band, 1024 wide | 9.6% to 11.6% | 8.8% to 10.7% | 7.3% to 7.8% | the same |
| Weakest outline: median, share under 10 | 20.7, 0.0% | 17.7, 6.0% | 20.9, 10.7% | `art.outline`'s line |
| **Chroma of a whole screen, mean** | 21.7 | 21.9 | 13.4 | no line |
| **Saturated pixels of a whole screen, mean** | 60.3% | 63.7% | 22.5% | no line |
| Old things: strong colour, inner edges | 2.5% to 70.8%, 21% to 40% | 7.5% to 9.9%, 15% to 22% | none drawn as figures | |
| The cutscene as a screen: figure band, hues | 19.5% to 22.8%, 4.8 | 25.6% to 26.2%, 2.65 | 8.6% to 11.3%, 4.6 to 5.0 | no line holds a scene |

Each target's number is in `yard/harness/targets.ts` and the game's references file; I repeat none as my own.

What the numbers say, check by check:

- **`art.hue-spread`.** All three pass. The painted drafts are `gloss`'s spread, unchanged. Draft-codex is led by two
  neighbouring blues again, at 35.7% of the cast where round 1's read 77%. Its `NOTES.md` says eight screens were
  under the hues line at first, and that the plan and the Yard were then given "distinct material colours". The plan
  screen's green, lilac and gold blocks are there for the measure and are nothing in the place.
- **`art.vibrancy`.** All three pass, and the check misleads here. It reads the cast alone. Draft-codex has the
  strongest cast and the dullest screens: its home holds 3.7% to 4.8% saturated pixels and its Offices 7.0% to 7.5%,
  where the painted drafts hold 68% to 77% on the same places. The owner asked for vibrancy on what he plays, which
  is the screen. Draft-codex's cast is also 0.6 under the top of the chroma band, as in round 1.
- **The old things are pale in both painted drafts.** Draft-2's two read 7.5% and 9.9% strong colour, and its fifteen
  new pictures alone read 20.4%, under the floor (its line 242). Draft-1's tall thing reads 2.5% and its thousand
  eyes 17.5%. A full cast with more old things, guards and dogs than Beasts may fall under the floor. Draft-1's thing
  behind every warning reads 70.8% and is still afraid, so an old thing can wear colour.
- **Busyness.** Draft-codex is calmest. Draft-1 is tightest: its Deep Cells fight is 0.3 points under the line at
  2560 and 0.5 under at 1024, and it got there by drawing the caged figure at 0.8 of its size (lines 174 to 176). The
  cage is what the game is about (LN6, LN8), so the check's line shrank it. Draft-2 got under by standing one guard
  where the story has more than one (lines 304 to 305). Draft-1's old things are busy figures: 37% to 40% inner edges on
  two of three. Draft-2's are calm: 15% to 22%.
- **Outline.** Draft-2's weakest figure sits on the line. It is the carried fence walker in the Yard at 1024, the
  figure the line was recorded on. Draft-1 swapped that figure out. Nothing new in draft-2 is weak.
- **The scenes.** A painted panel shown full frame reads about twice a fight's figure band in both painted drafts,
  and draft-2's holds 2.65 hues, 70% of them cyan. Both drafts moved the scene to `scenes/` so the screens' lines do
  not read it (draft-1 lines 205 to 208, draft-2 lines 306 to 307). The owner disliked busy screens; a cutscene is a
  screen he will see at every act's end, and no line holds it.

The gate (`pnpm yard check --stage T6 --game beast --runs <my scratch>`) passes 2 of 2. It reads the kept `gloss`
pictures the manifest names, so it says nothing of any draft.

## The rows

| Row | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| **L13-style**: the style exists before the mechanic | Whole; cards and numbers marked as stand-ins (lines 201 to 203) | Whole; stand-ins marked (line 308) | Whole; sample amounts marked (line 51) |
| **L57**: candidates side by side on composed screens, vibrant, not busy | The kept look. Vivid screens. Tightest under the busy line | The kept look. Vivid screens. Inside the line with more room | A second look. Calm, and dull on screen |
| **L58**: real examples; no one hue for the light and the clothes | Read against the 41. The thing behind every warning wears a pool-tile cyan robe (line 431) in front of the pool-tile cyan dado: round 1's "cyan cloth on cyan tile" in one figure | Read against the 41. The old things are bone and grey on green and cyan: no clash | Read against the 41. Moss fur on a sage tile wall in the Deep Cells and at home |
| **L61**: end turn and energy in the game's character; panels flat | A paper disc with his chalk triangle; chalk tallies (lines 64 to 65). Panels flat | His chalk on the Site's riveted steel; chalk sticks in a tin (lines 89 to 93). Most a thing of this world. Panels flat | Two flat slate buttons with type (line 51). Plain; any game's |
| **LN17**: a video player's play button; like-and-subscribe jokes | The nearest to a play button. "and subscribe!" beside it on every fight (line 64): one joke, read every turn | A plate with an arrow. The jokes are the bar's three counts and his own line as a caption (line 79) | A small white triangle on a button. "Like & shut the door", "Subscribe" at the foot |
| **LN18**: the screen is a video watched; he is its host | A player window, his face and name in the bar, "212 watching from the shelters" (lines 61 to 62). He carries his camera in every pose | A title bar and captions, no window; a host pose and a cover (lines 77 to 81). His camera is in the host pose and the story pictures | A title strip above and a strip of views, like and subscribe below (line 51) |
| **LN19**: the eldritch things are scared, in exchanges | Three pool things, one a fight. Fear reads on one of three. No words on a fight. The prize card and the Act 1 close read well | The spine's two: the Counting Man and the Thing from the Bottom, afraid in every pose, their lines over the fights (lines 125 to 135) | One stair scene. The fear does not read from the shapes |
| **LN21**: a map of the Site with branching paths | Yes, rows 0 to 12 as the story's | Yes, rows 0 to 12, both spine rooms named | Yes, but three columns on long bands: a path is hard to trace |
| **LN22**: paths and every stop's kind seen ahead; a course plotted | Every kind, a key in the bible's words held by a test, the plotted course in dashes (lines 87 to 101) | Every kind, a key, the plotted course in dashes (lines 108 to 115). The ring for "here" round a cross is a ringed cross, the Hard fight's mark | Every kind and a key. The only plan that keys its states: Open now, Door shut, Ahead (line 75) |
| **LN23**: an in-universe map he plots on | Paper, tape, a title block, grease marks, chalk. The rooms are a lattice of nodes | The Site's drawing: orthogonal corridors, GUARD POST and DAY ROOM printed, rows and columns, pins | A typeset diagram with "You are here": an app's, not the guards' |
| **B5.27**: the way taken, the ways open, the ways shut | All three drawn, and his face pinned where he is (lines 94 to 101) | Taken and open drawn. Shut is not: a room he passed looks like a room ahead | All three, by a key |
| **B5.25-kind**: unmistakably the genre | A hand, intents, a branching map | The same | The same |
| **B5.26, LN12 (1), LN24**: a send-up; nobody's site | Names checks pass. No red box. Its doc says no red is in the frame (line 68), and the bar holds the guards' red ring (line 62): small, a ring | Names checks pass. End turn and New run are a rounded box with a triangle, in blue and pink with the words on it (line 89): the held-off shape in other colours | Names checks pass. A view count, a like and a bell with "Subscribe" in a row under the picture (line 51): the order of the real page's row, which `format-22` holds |
| **LN24**: every control says what it does | End turn, Next | End turn, New run, Leave them | End turn. "Subscribe" with a bell reads as a button and does nothing |
| **LN25**: the dress may joke | The furry thumb, the alarm bell, the shelters | The three counts, each true in the story | The foot strip |
| **LN12 (2)**: no entry's look | Its Counting Man card has a toothed mouth and an ear, nearer the shy entry than the story asks (its line 289). The tall thing is clear of the statue | The Counting Man is huge and humped, hands off its face. The Thing has no jaws or scales | Clear |
| **LN12 (3)**: caged, not killed | One caged moth, drawn small. No old thing caged | A caged moth; both old things painted in their cages; the Counting Man caged in the close | A caged moth; empty cages on two fights |
| **LN16**: painted or built, and why | Painted: a frightened face lives in a line (lines 29 to 31) | Painted: the host's face and talk (lines 183 to 185) | Built: one hinge, repeatable (line 193). It grants the face has less range, and LN19 is about a face |
| **P13**: the existing tools, no new pipeline | `codex_image.py`, but its own `jobs.py` and `finish.py` in place of `art:catalog` and `art:finals` (lines 255 to 262) | The same, with `jobs.py` and `finals.py` (lines 315 to 318) | `pnpm art:build` alone (lines 55 to 60) |
| **P17**: done and open; no follow-up offered | Yes | Yes | Yes |

On P13: both painted drafts say a draft may not write the art tables, so their figures are not rows there. That holds
for a draft. The kept result should run through the tables, the catalog and the finals tool, as round 1's did.

## Take and drop

### draft-2 (first)

Take:

- **The two old things and their fear** (lines 125 to 135, 161 to 162, 383 to 384): idle, attack, hit and caged for
  each. They are the story's spine exchanges, they are calm figures, and they are held off the wiki's looks.
- **Captions as the video's own** (line 80): the exchange is on the fight, under the bars, over the ceiling, on no
  intent or card. This is what puts LN19 in play and not only in cutscenes.
- **The plan as a drawing** (lines 100 to 111): orthogonal corridors, a door for each corridor, the two spine rooms
  printed with their names, rows and columns, the key card, the boss's page.
- **The dress's three counts** (line 79), each true in the story.
- **End turn and energy as his chalk on the Site's things** (lines 89 to 93), if the shape changes (below).
- **The cover, the host pose, the monitors showing him** (lines 81 to 82, 159), and home's three named things with
  "Leave them" (line 214).

Drop or change:

- **Draw the ways shut** (lines 112 to 115). Take draft-1's grey wash and barred doors. Without it the run page
  fails B5.27's third part.
- **The ring for "where he is"** (line 113). A ring round a cross is the Hard fight's mark. Take draft-1's face
  pinned on the room.
- **A frame with no window.** Take draft-1's player window and the host in the bar, so a fight reads as a video.
- **The plate's shape** (line 89). A rounded box with a triangle is the one shape LN24 names. Take draft-1's disc,
  and keep the steel, the chalk and the words.
- **The pale old things** (lines 301 to 303). Give each one saturated part of the Site's colours, as draft-1's robe
  does, in a hue its wall does not hold.
- **Sweat drops** (the Thing's are cyan, a colour no line names; the art check lists the figure in 3 pieces). Draft-1's
  fear closing keeps fear in the body.
- **The cover's panel** covers the last row of his tallies. Move one.
- **The close's panel** (line 132): one hue, and the caged Counting Man peeks where the story has it face the corner.

### draft-1 (second)

Take:

- **The player window and the video's own bar** (lines 61 to 62): the picture in a rounded window on a light page,
  his face in a pink ring as the host.
- **The play disc** (line 64): a triangle on a disc with "End turn" under it. Keep the aside off every turn: say it
  once, or change it, so it does not wear out.
- **The plan's states** (lines 94 to 101): taken in solid chalk with a tally on each door, open ways lit, shut ways
  washed and barred, the plotted course in dashes, an arrow on a Hard fight left behind.
- **The prize card** (lines 117 to 118): the best single picture of LN19 in the round.
- **The fear closing** (lines 372 to 379) and **Ruth as a figure** (line 145).
- **His camera in his hand** (line 428), for the poses where he hosts.
- **`compose/test_style.py`** (lines 264 to 271): the key's words and End turn against the bible's strings, his pink
  on him alone, no belongs word in a prompt. Draft-2 has no test.

Drop or change:

- **The plan as a lattice of nodes** (lines 83 to 86). It is the reference's map on paper. Take draft-2's drawing.
- **The thousand eyes and the tall thing as drawn** (lines 113, 115): the fear does not read at fight size, and both
  are busy figures. The tall thing's frightened idle is on no screen.
- **The cyan robe on the cyan dado** (line 431). Keep the colour, move the hue.
- **The cage at 0.8** (lines 174 to 176). A third figure will cross the line anyway (its report's Open 1). Make room
  another way: a quieter ground behind the cage, or the hand lower.
- **Fights with no words** (line 66).
- **Home's three things with no name and no way to leave them** (line 198).
- **The Counting Man's card** (line 289): paint it again, as the draft says.

### draft-codex (third)

Take:

- **The plan's key of states** (line 75): "Open now", "Door shut", "Ahead". One line of key makes draft-1's washes
  certain.
- **The top bar's plain words** ("Hard fights ahead", line 51) as the tooltip or accessible name of the painted
  drafts' arrow and count.
- **"Like & shut the door"** (line 51) as a line of dress.
- **Its cost and its outline discipline**: no image session, and every figure's outline clear.

Drop:

- **The built look for this game** (line 193). It is the second game's kit again, and round 1 dropped it for the same
  reason. The row it cannot carry is LN19: fear in a face.
- **The colours as composed.** A strong cast on near-neutral rooms; blocks of colour on the plan put there for the
  hues line.
- **The foot strip** (line 51): views, like and a bell with "Subscribe" under the picture is the real page's row.
- **End turn and Energy as flat buttons** (line 51): L61 asks for the game's own character.
- **The plan's long bands** (line 75): the paths cannot be traced at a glance.

## Cost

| | Spent | At the full count |
|---|---|---|
| draft-1 | 22 image sessions, 21 kept | about 250 pictures, near 75 minutes of the tool (line 281) |
| draft-2 | 15 image sessions, 15 kept | about 270 pictures, about 80 minutes of the tool (lines 257 to 261) |
| draft-codex | no image session; four builds, about two minutes | about 280 outputs, minutes of render; modelling is the larger job (line 189) |

The painted drafts cost the same within their own error. Draft-codex spends nothing from the image plan. Cost does
not move the rank: the cheapest draft is the one whose screens the owner would not pick.

## Decisions the owner would have been asked

1. **draft-2 first, draft-1 second.** Other choice: draft-1 first. Evidence: the two-and-two table above; draft-1's
   better parts are code and graft whole, draft-2's are paintings and a drawing. To overrule: take draft-1 as the
   base and paint the Counting Man and the Thing from the Bottom into it.
2. **I ranked the screens' own colour above the cast's.** The check reads the cast; I read both and weighed what the
   owner plays. Other choice: the check's reading alone, which puts draft-codex first on vibrancy. To overrule:
   rank by the art check's cast lines.
3. **I filed no ask.** The brief gives this seat its report and notes only. The check's blind side (vibrancy read on
   the cast, never on a composed screen) and the missing line for a scene are in Open for the synthesis or the
   harness to file.
4. **I counted two looks, not three.** L57 asks for candidates side by side. Two drafts carried the kept look because
   the owner did not fault it, which the brief allows. To overrule: ask a later round for a third look.

## Done

- Read the three seat reports, the three documents, round 1's result and the story's frame, plan and fear.
- Opened every composed screen and scene of the three drafts at both sizes (38 pictures), three of draft-1's finals
  and draft-codex's contact sheet of all 41.
- Ran the art check on the three `final/` and the three `screens/` folders, `screen.py` on the 38 and `measure.py` on
  the 73 figures, the names checks on the three documents and the scripts, draft-1's own test, and the gate with
  `--runs` set to my scratch folder. Nothing of mine is in the lane: its status reads the same before and after.
- Ranked the drafts and named, with lines, what to take and what to drop.

## Open, worst first

1. `art.vibrancy` reads the cast and never a composed screen. A draft with a strong cast on grey rooms passes with
   screens a third as vivid as its rivals'. No ask is filed.
2. Both painted drafts paint the old things pale. A whole cast may fall under the strong-colour floor.
3. No line holds a cutscene shown full frame. Both painted closes read about twice a fight's figure band.
4. Every plan is a mock until the run layer exists (`T2-site-plan`, `T2-plan-settled`).
5. A caged figure leaves the stage after its fight (`T6-cage-stays`).
6. The gate reads the kept style, not a draft; a draft's own art check runs are its measures.

## Left

- I did not open each of the 112 final pictures alone. I read draft-codex's on its contact sheet, three of draft-1's
  alone, and the rest as they stand on the screens.
- I did not run the drafts' scripts again or repaint anything.
- Whether draft-codex's foot strip is too near the real page, and whether draft-2's plate is, are readings by eye.
  The names checks read words, not layouts.
