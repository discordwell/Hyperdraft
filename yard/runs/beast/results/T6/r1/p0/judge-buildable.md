# T6 r1 p0, judge-buildable: the three treatments, by what can be built and proved

Lens: whether a treatment can be built in this engine and proved by its checks. The drafts are in the graphics lane:
documents at `docs/yard/beast/style/`, pictures and screens at `art-runs/yard-beast/style/`, the built models at
`yard/games/beast/art/built/draft-codex/`. Line numbers below are lines of the three documents.

I opened all 30 composed screens, ten a draft at both sizes, and each draft's cast sheet, before ranking.

## The ranking

| Rank | Draft | In one line |
|---|---|---|
| 1 | draft-codex, *Cold Porcelain* (built) | The only one made again byte for byte by one command, and the only one a check proves is one figure in every pose. Its screens show the least of the game. |
| 2 | draft-2, *Gloss Paint and Chalk* (painted) | Nearest the hues line of the three, and everything it is out on moves in code. Its low busyness reading is not of its figures. |
| 3 | draft-1, *Tiled* (painted) | Fits the shell best as drawn. Its fights are the busiest by far, and the edges are inside the painted figures. |

The order is the lens's alone. It does not weigh which one a person would rather look at. Two things the lens does see
count against rank 1 and are said in its section: the fights of draft-codex show no cage and no health plate, and a
face of cubes does not change between its poses.

If the kept style is painted, keep draft-2 and graft from draft-1 what the last section lists.

No draft meets the composed-screen line the second game was gated on. That is the finding the synthesis most needs,
and it is the next section.

## What no draft passes yet

`pnpm yard art check` reads every draft's screens and outlines as undecided, because beast records no accepted screen
and no outline line. The second game was in the same place. Its references file carried the first game's accepted
composed screens "until the owner accepts a composed screen" of its own, and `art.screens` gated its slice on them at
T7. I read the three `screens/` folders against that file (`--refs docs/yard/delve/style/references.json`). Its lines
are its own: hues at least 3.83, figure band at most 10.7% at 2560 wide and 12.1% at 1024 wide, and the second game's
outline line (a median of 14.5 or more, 14.6% of the edge under 10 or less).

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Hues a screen holds | 1.47 to 2.34 | 1.28 to 3.34 | 1.36 to 2.08 |
| Screens under the hues line, of 10 | 10 | 10 | 10 |
| Fights' figure band | 14.3% to 20.8% | 8.3% to 11.0% | 9.3% to 13.0% |
| Fights over the band line, of 6 | 6 | 1 | 2 |
| Figures out on the outline, of those read | 0 of 21 | 3 of 23 | 0 of 20 |
| Weakest figure: median, share under 10 | 21.2, 14.3% | 14.1, 25.2% | 20.7, 0.1% |

- **Hues.** Every screen of every draft holds too few hues for that line. Each treatment is one family of colour and
  an accent. The nearest is draft-2's Offices fight, at 3.03 and 3.34. Whichever is kept, the synthesis either widens
  its colours or records screens of beast's own that the owner accepted. Until one is done, `art.screens` does not
  pass at T7: with no line it is undecided, and with the carried line it fails.
- **The band.** draft-2's reading is not comparable. The measure reads rows 430 to 880 of 1080, where a fight's
  figures stand. draft-2 stands its figures in the top half (draft-2 lines 165 to 167): 24% to 30% of its figures'
  pixels are inside those rows, against 94% to 100% for draft-1 and 91% to 93% for draft-codex. Its band is its lower
  panel, its plates and the tops of its cards. Read over the rows each draft's own figures stand in, at 2560: draft-1
  16.3% to 18.8%, draft-2 9.3% to 15.8%, draft-codex 9.4% to 12.1%.
- **Where draft-1's edges are.** Inside its figures. Edge share inside the figure masks: draft-1 44% to 50%, draft-2
  33% to 39%, draft-codex 28% to 31%. Its plates are calm (3.1% to 5.1%, draft-1 lines 209 to 211). So its fights come
  under the line only by painting the cast again with less line inside the fur and wings.
- **The caged figure.** Both painted drafts lose it behind its bars. draft-2 reads the caught moth's own edge and gets
  15.6 and 14.1 (line 211). draft-1 read 14.1 with 32% under, then read the cage as the figure and got 29.2 (lines 233
  to 234). That changed what is measured, not the picture. draft-codex put no cage on a fight, so its outline was
  never read on the hard case.

## What the lens was held against

Read in the lane, at its head.

- **Poses.** The stage plays `contact`, `recover` and `defeat` where a figure has them, and idle, attack and hit
  otherwise (`yard/packages/shell/src/stage/director.ts`). A figure with a `defeat` pose falls into it, holds it, then
  goes.
- **Defeat.** The looks are ink, split, stone and fade (`game.ts`, `DefeatLook`). None is a cage, and nothing drops
  from above. So "caged" with no ask is a `defeat` picture of the figure in its cage. The story agrees: what goes in a
  cage is out of the fight. A cage that drops and takes its bars one by one (draft-1 line 250, draft-2 line 156) is
  an ask to the harness.
- **The keyline.** The stage draws the skin's one keyline round every figure (`stage.keyline`). A rim per place is not
  a token.
- **Grounds.** A backdrop is a picture from the art table or SVG the client draws. A ground drawn with Pillow ships as
  a `bg.*` picture, or is written again as SVG.
- **Plates and cards.** The shell draws the plate under a figure (health, Block, statuses, the intent above it) and
  the card (title, kind, rules text, cost, rarity, picture). A game lays its own table out.
- **Words.** `screen.words-at-rest-fight` gates from T7: the screen's and the cards' words at rest at most its target,
  and no block of five words.
- **The pose plan** is data in one shape (`parsePosePlan`: painted, roles, enemies, code), and coverage asks every
  enemy for each painted pose.
- **Finals** are named as the catalog names them. All three batches are placed: none has a picture the check cannot
  name.

## What was run

From my scratch folder, with nothing written in the lane.

1. `pnpm yard art check` on the three `final/` folders and the three `screens/` folders. Every number the drafts
   report is confirmed. Hue spread passes for all three (red plus orange 0.2%, 1.4%, 0.0%). The lead hues are cyan,
   magenta and blue, and the check says they differ.
2. `screen.py measure` on all 30 screens with their masks, one job list. It matches each draft's own table.
3. The same screens against the second game's references file: the table above.
4. `pnpm art:build --game beast draft-codex` into the scratch folder: 46 pictures in 36.8 s, and all 48 files the same
   bytes as the draft's finals.
5. Each figure mask against the measured band, and the edges over each draft's own figure rows.
6. `belongs.py check` on each document with its prompts or composing script. draft-codex exits 0. draft-1 and draft-2
   exit 1, and every hit is inside their own lists of what to hold off; no prompt block has one.

## draft-codex, *Cold Porcelain*: first

**Why first.** It is data and one existing command. `pnpm art:build` made it again exactly. It spends nothing from the
image plan and cannot drift. It is the only draft with the built part of the art check: 34 figure pictures on their
baselines, 27 poses that differ from their idles, 21 pairs of figures that differ from each other, no faults. Its
finals come through the finals tool with a manifest; the painted drafts' do not. Its weakest outline is the strongest
of the three. Everything it is out on is a palette swatch or a line of its composing script.

**Take.**

- The seven poses a fighter (line 34, and the table at lines 181 to 186). The stage already plays contact, recover and
  defeat, so they cost a render each and no ask.
- Defeat as a pose that goes in the cage (line 179). It is the one cage that needs nothing from the harness. Render
  it with the cage: the draft stops short of that.
- The accent as one swatch (line 16). In a built palette "his colour on his things only" is true by construction. No
  check holds that rule for a painted cast.
- The heading "Belongs to one work" (line 223). The names tool skips a section so headed, and this document alone
  passes it.
- Costs counted by rig, pose and scene (lines 196 to 201).

**Drop.**

- Fights that show one foe, three cards, no health plate and no cage (line 68). They prove a stage and not a fight,
  and the theme's verb is missing from all six. Compose them again with the shell's plate and a caged figure before
  the outline is called proved.
- Statuses as words under a name (lines 68 and 256): "Guard 3", "Wary 1". The story's screen list asks for chips, a
  symbol and a number.
- The cast's chroma where it is (line 80): 25.9 against a band that ends at 26.5, with the Porter, Nan and the chalk
  tin each over it alone. The draft's first cast was over the band (line 192). One more saturated rig fails
  `art.vibrancy`.
- One hue. The cast is blue 53.0% and azure 23.7%, and no screen holds more than 2.08 hues. The second game's kept
  style is also built and also led by blue.
- The same face in every pose (line 179 keeps "the same source blocks for the face"). On the cast sheet the Beast's
  idle, hit and defeat share one snout. The story puts most of him in his face. This route changes a face by a few
  blocks.
- The plan's door labels as drawn: at both sizes a door's line is drawn through "Card and keepsake" and "Prize
  money". A fault of the mock only.
- The estimate of 24 to 46 hours of authoring (line 205) as a planning number. The draft built seven figures, 21 props
  and its scenes in about nine minutes (line 192); the two do not agree.

## draft-2, *Gloss Paint and Chalk*: second

**Why second.** It holds the most hues of the three, and what it is out on moves without the image tool: its grounds,
its cage and its masks are code. Inside its figures it is calmer than draft-1. Its cards, as drawn, put the fewest
words on a fight at rest. It is behind draft-codex because every picture is a call to a shared tool that drifted, and because two of
its rules are held by hand.

**Take.**

- The card that says what it does with a glyph and a number, with no sentence at rest (lines 177 to 178). By my count
  from the mock its fight has about 15 words at rest; draft-1's has about 43, with a seven-word rules line on a card.
- The rarity tag with one, two or three punched holes (lines 141 to 143). It reads without colour and fits the card's
  rarity slot.
- The honest mask: a caught figure keeps its own alpha and a bar across its edge counts against it (lines 228 to
  229). Record beast's outline line on masks made this way.
- One facing a side, so no picture is flipped (lines 147 to 148).
- Grounds that take the story's own floor to separate pale figures (lines 224 to 227). The fix was made in code and
  measured.
- The Beast's defeat as a pose to paint (line 156), and the Porter's three (lines 158 to 159). Both fit the stage's
  `defeat` pose.

**Drop, or change.**

- The pose plan's file. `poses.json` in its art run is not in the reader's shape. Write it as draft-1 did.
- The pink held by a recolouring pass (lines 252 to 255). The image tool put his pink on the moth, the dog, Nan and
  two cards. `sprites.py` moves it on figures and nothing holds it on cards: the dog's ear on `card.carry` is still
  pink. Every figure of the full count would pass through a step that is not one of the art tools.
- The figures stood above the measured band (lines 165 to 167). Stand them where the measure reads, or say the band
  is read elsewhere for this game. As it is, `art.busyness` will pass on a panel.
- The caged moth as drawn (line 211): 14.1 to 15.6 with a quarter of its edge lost, and Nan at 23.0 with 16.7% lost
  at 2560. A pale thing in a grey cage on a pale wall. draft-1's pale rim is the stage's own keyline token and would
  lift both.
- The run and the home at 1.28 to 1.53 hues (lines 266 to 267). They are the furthest of its screens from the line.
- Six buttons and a sentence at home (line 175). The story gives the block three services.
- The Counting Man's picture as asked for (lines 256 to 257): the tool's moderation refused it once. A kind that is
  refused on its framing costs calls at the full count.

## draft-1, *Tiled*: third

**Why third.** As a drawing of the shell it is the nearest: its plates, card, keyline, names and pose plan are the
engine's as they stand. But its fights are out on the band at every size by 3.6 to 8.7 points, the cause is in the
painted figures, and the fix is the whole cast again with words nobody has tried. Its colours are one family by design
(line 77: cyan, aqua-green, mint, cream), so it is also the painted draft furthest from the hues line.

**Take.**

- `poses.json` (lines 253 to 255). It is already in the reader's shape, with a boss's wind-up as a role.
- The plate under each figure and the intent over its head (lines 158 to 160). This is the shell's plate as built.
- The pale rim on a dark ground (lines 231 to 233), set as the skin's keyline. The stage draws it today. It is why
  all 21 of its figures hold.
- Rarity as chalk tallies on the frame (lines 155 to 157), and the cost token.
- The cage's base with a full keyline (lines 161 to 162, 233 to 234), read with draft-2's mask.
- Grounds saved as place pictures (lines 148 to 149), so the art check reads each one's busyness.
- The home with the story's three services, each showing that it costs a door (line 181).
- The banned-word check on every prompt (lines 135 to 137). It caught a word in its own first draft.
- What it learned of the tool: colour words that lean blue come back azure (lines 285 to 288), and a figure not given
  as a reference is redrawn (lines 289 to 291).

**Drop.**

- The fur and wings as painted. Edges inside the figure masks are 44% to 50%.
- Rules text on the card at rest (lines 183 to 185). It is over the fight's words target, and the draft says itself it
  cannot be read at 1024 by 768.
- The cast one drift from azure. Four of 25 pictures were made again for it, and the Beast's suit is still cyan in one
  pose and azure in another (lines 287 to 288). The second game's kept style is led by blue.
- The cage read as the figure (lines 233 to 234), as a proof of the caught thing's outline.
- The Porter and Ruth as drawn. On the cast sheet they are in a finer, more real hand than the Beast. The likeness
  part finds their faces; no part of the check reads that two figures are in one style.
- The cage's drop in 46 frames (line 250) as a plan the stage can play. It is an ask, or it is the `defeat` pose.

## What no treatment proves

- **One face, one person, for the Beast.** The likeness part finds no face on him in any draft. For the built draft
  the built part stands in. For a painted one it rests on the eye, on every card and panel he is in.
- **His colour on his things only.** No check reads it.
- **The cage arriving.** No draft shows it moving, and the stage has no such beat.

## Done, and open

Done: all 30 screens and three cast sheets opened; the art check and the screen measure run on every draft; the
screens read against the lines the second game carried; the built draft made again and compared; the names tool run;
the ranking, with what to take and drop by line.

Open, worst first:

1. No draft's screens hold the hues the second game's gate asked for. The synthesis widens the kept style's colours or
   records accepted screens of beast's own.
2. The order of the first two turns on what the lens leaves out. A judge who weighs the look may put draft-codex last
   and lose nothing this report measures except its route.
3. The words at rest were counted by eye from the mocks, not from frame facts.
4. The claim that a caged `defeat` pose needs no ask is read from the stage's code, not played.
