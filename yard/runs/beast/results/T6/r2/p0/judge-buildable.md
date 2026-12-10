# T6 r2 p0 judge-buildable: the three drafts, by what this engine can build and its checks can prove

Stage T6 (style) of `beast`, round 2, 2026-12-10. I changed no code and no draft. Paths are from the graphics lane's
root unless they start with `run/`. "Report" is a draft's file in `run/results/T6/r2/p0/`; "doc" is its document in
`docs/yard/beast/style/`.

## The ranking

1. **draft-2** (*On Air*, the kept gloss framed as his video). The base.
2. **draft-1** (*On Air*). Three parts to graft onto draft-2, and one test.
3. **draft-codex** (*Night Wash*, built). Two small things to take.

**Why, in one paragraph.** All three pass the art check, and I ran it again on all six folders: every number the
drafts report reproduces. The lens separates them on what happens next. Draft-2 is the only draft whose files the art
tools read as they stand, whose fights pass the busy line at honest sizes, and whose every screen part lands on a seam
the shell already has. Draft-1 builds too, and is the only draft with a test, but its packet does not parse and its
tightest screen passes by a number that lives in the mock. Draft-codex is the cheapest to make and the only one made
again byte for byte, but its fight screen breaks a gate the client is held to, its plan's drawing joins rooms the
graph does not, and its figures have no face for the round's main ask.

**By eye, as far as the lens reaches.** I opened all 38 composed images at both sizes. Draft-1 reads most as a video
(a frame round the picture, the host's face, the disc). Draft-2 has the plan that reads as a building and the fear
that reads in a face. Draft-codex's faces do not read at either size, and its look is the nearest to the second
game's built one.

## What I checked, and what the engine gives

| Seam | What is there now | What it means for the drafts |
|---|---|---|
| The art check on `final/` and `screens/` | Run by me on all six folders; outputs in my scratch | All pass. Margins are in the table below |
| The stage's gate | `art.hue-spread` and `art.vibrancy-and-busyness` read the manifest's style, `gloss` | No gate reading covers any draft until the synthesis names its finals in `game.json` |
| The map | `RunLayer.map` and `RunMap` are in the shell (`yard/packages/shell/src/ui/RunMap.tsx`); `screen.map-shows-ahead` holds every stop and path ahead at T7. Core has no map run layer yet (`T2-site-plan`, `T2-plan-settled`, open) | All three plans wait on the same asks. A game may draw its own map with `data-stop`, `data-stop-kind` and `data-path`, one element a path |
| The frame | `StageScene.rect` is the game's; the bar's items are a glyph and a number with words in a tooltip (`RunBar.tsx`) | A frame round the picture is buildable. A bar of words is not what the shell's bar draws |
| Words on a fight | `screen.words-at-rest-fight`, a gate: at most the target's count (`screen.words-at-rest-fight` in `targets.ts`), no block of five words. A line bubble is counted apart | My count on each Deep Cells fight is below. A caption over a fight is free; a label is not |
| Fear in motion | Beats hold `pose` and `hold`. A game makes no move of its own in code | A caption with a `hold` is buildable. `cower` and a shake of fear are not, without an ask |
| The cage | The `defeat` beat falls or flees (`T6-cage-stays`, open) | A caged figure leaves the stage in all three |
| Scenes | The shell's `IntroPanel` draws a picture with its lines under it and its own two controls | No draft's scene "in the frame" is what the shell draws |
| The title | `Views.title` is the game's | Draft-2's cover is buildable |
| The packet and the pose plan | `readPacket`, `parsePosePlan` | Draft-2: both parse. Draft-1: the pose plan parses, the packet fails. Draft-codex: neither file exists (built) |
| Names | `belongs.py check`, `entries.py check` on every draft's text files | Exit 0 on all three. No account path in any |

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Busiest fight's figure band, 2560 / 1024 | 10.4% / 11.6% | 10.1% / 10.7% | 9.2% / 7.8% (a hand of three) |
| Cast's strong colour (floor 27.2%; `gloss` reads 39.8%) | 41.2% | 31.5% | 67.1% |
| Weakest outline, median | 20.7 | 17.7, at the line (the carried fence walker) | 20.9, with 10.7% of its edge under 10 |
| Words at rest on the Deep Cells fight at 2560, my count | 28 | 29 (7 are the Route bar's act names) | 32 with three cards; about 38 with five |
| A caged figure's size | 0.8, set in the mock | full size, inside the line | 0.52 |
| Pictures kept from `gloss` unchanged | 1 of 25 | 29 of 46 | none |
| A test of its own files | yes, shown failing on a plant | none | none |
| Image sessions this round | 22 | 15 | 0 |

## draft-2: take and drop

**Take.**

- **The kept look and its finals, carried byte for byte** (report lines 18, 37 to 40; doc lines 178 to 179). I
  compared them: 29 files of its `final/` are the same bytes as `final/gloss`. The kept style's records stay true.
- **The document as the packet** (report line 16). `readPacket` reads it. No other draft's document is one.
- **One door for each corridor on the plan** (doc lines 103 to 107 and 297 to 298). What the drawing joins is what
  the graph joins, and each path is one drawn line, which is what `data-path` wants. Make it a T7 test: no two paths
  share a run.
- **The fear as captions over the fight** (doc lines 80, 84 to 85, 295 to 296). A caption is a line bubble with a
  `hold`: buildable today, and outside the fight's word count. This is the one LN19 exchange on a fight that needs
  nothing new from the shell.
- **Per-pose sizes in the finals step** (`compose/finals.py` lines 39 to 43), and a caged moth at full size inside
  the busy line (doc lines 210, 237). The stage reads the finals, so this size is the one a player sees.
- **Both old things in all four painted poses of the pose plan** (doc lines 161 to 162). It is the only draft that
  shows its own plan met for a new figure.
- **The `host` pose, used off the fight** (doc lines 159, 200). The kept Beast's fight pictures stand.
- **End turn with its words on its face** (doc lines 89 to 91): one button whose label is its name.
- **The cover** (doc line 81), as the game's own title view.
- **The Route bar in the top bar**, with its measured reason (doc lines 288 to 290).

**Drop.**

- **The old things pale** (doc lines 301 to 303; report lines 104, 118 to 119). The cast reads 31.5% against the
  check's floor of 27.2%, down from `gloss`'s 39.8% with eight pale pictures added; by its own reading this round's
  paintings alone are under the floor. More old things are to come. Give each a saturated part, as draft-1's robed
  thing has.
- **The act names on the Route bar** (`compose/frame.py`, `route_bar`). They cost 7 of the fight's words. His chalk
  runs along their foot, and where pink stands behind a letter the contrast is about 2.5 to 1, the contrast floor's
  own number. His ring covers one on two screens (the Yard fight, the run).
- **`cower` as a move made in code** (doc lines 135, 199). The shell has no such beat. Paint it and show it with
  `pose`, or file the ask.
- **Sweat drawn beside a figure** (doc lines 125 to 131). The art check lists the Thing's idle and attack as figures
  in several pieces. Draft-1's fear closing keeps fear in the body.
- **The cutscene composed in the frame** (doc lines 218 to 220). The shell draws scenes, with the lines under the
  picture. Keep the picture.
- **The cover's panel laid over the tally wall.** It cuts a row of tallies in half at both sizes.

**Lacks.** A frame round the picture, which story 5.4 asks for. A test (report line 134). The count *12 subscribed*
(doc line 79) needs a field of the run's state to be true on screen.

## draft-1: take and drop

**Take.**

- **The player frame round the picture** (doc line 61; report lines 17 to 18). `StageScene.rect` lets the game stand
  the stage inside it.
- **`compose/test_style.py`** (doc lines 264 to 271; report lines 70 to 72). I ran it: ok. It holds his pink on him
  alone, the plan's key and the End turn label against the bible's strings, and no belongs word in a prompt. Carry it
  into the kept style.
- **The fear closing** (doc lines 372 to 379), written into each old thing's colour line: the packet format reads
  no such block.
- **Saturated old things** (doc lines 430 to 432). Its cast reads 41.2%, over `gloss`'s own.
- **The ways shut, washed grey and barred** (doc lines 98 to 99), and the key's words held by the test.
- **The dress shortened on a narrow screen** (`compose/frame.py` line 207).
- **The cause table of its first failed reading** (doc lines 240 to 249): each part probed apart before it moved.

**Drop.**

- **"### Frame line for trophies"** (doc line 393). `readPacket` fails on it: the heading it reads is "Frame line
  for relics".
- **The caged figure at 0.8, set in `compose/screens.py`** (lines 128, 171; doc lines 174 to 176, 343 to 344). The
  client never reads that file. Before it and three other moves this fight read 11.9% against the line's 10.7%, and
  the cage carried about 3 points of it (doc line 243). With them the margin is 0.3 of a point.
- **The camera in every fight pose** (doc lines 337 to 338). It paints the kept Beast again, and every later picture
  he is in. Take draft-2's `host` pose and draft-codex's camera on a shelf.
- **"and subscribe!" as a chip beside the control** (doc lines 64, 329 to 331). It is drawn as a second button, and
  it spends two of the fight's words. Chalk it on the room, or put it in the tooltip.
- **"The Beast" and "from the shelters" in the bar on a fight** (doc line 62): 28 words at rest before a card has a
  real name.
- **The thing with a thousand eyes as the Deep Cells' sample** (report lines 159 to 160, 167). It is the busiest
  figure of the round, and its shut eyes read as balls.
- **Fear as a `shake` on the idle** (doc line 185), and **the sweat-drop chip as a status** (doc lines 122 to 123).
  The shell has no such beat, and `screen.truth` holds a chip to a status the state does not have yet.
- **The play disc as Next on a scene** (doc lines 199, 207 to 208). The scene's controls are the shell's.

**Lacks.** A `defeat` picture for any of its three old things (doc line 172), though its pose plan paints one for
every enemy.

## draft-codex: take and drop

**Take.**

- **The camera propped on a shelf in each room, drawn in code** (doc line 49). It keeps story 5.4 on every fight for
  no picture.
- **The plan's key of states**, Open now, Door shut, Ahead (doc line 75), as the stops' tooltips.

**Drop.**

- **The bar of words** (doc line 51): Health, Prize money, Trophies, Deck, Plan, Hard fights ahead, Route. With the
  footer it puts 32 words on a fight that holds three cards.
- **The footer under the picture** (doc line 51): a view count, a like and a bell with Subscribe in one row. No check
  reads a layout; of the three it stands nearest the row `format-22` describes.
- **The plan's corridors** (`compose.py` lines 473 to 476). Every elbow of a row shares one run, so the sheet shows
  every room joined to every room above it.
- **The caged moth at 0.52** (`compose.py` line 394), and **the hand of three**: both make the screens read quieter
  than a client's would.
- **The built look for this game.** The likeness reader finds no face (report lines 69 to 71), the Porter's attack
  moves 5.4% against a line of 5.0% (doc line 157), blue and azure hold 35.7% of the cast, and the route sets aside
  every kept picture. Fear on a face is this round's ask, and a figure of blocks does not carry it.

## Decisions the owner would have been asked

1. **Draft-2 first, the built draft last.** Other choice: the built draft first for its cost, as this seat ranked
   round 1. Evidence: the tables above. To overrule: `pnpm art:build --game beast draft-codex` makes its pictures
   again; the frame and plan of any draft take its tokens.
2. **A caption over a fight is counted as a line, apart from the fight's words.** Other choice: count it, and
   draft-2's fight reads 36. Evidence: the word counter's kinds. To overrule: count captions in the T7 walker.

## Done

- Read the three reports and documents, the last round's synthesis, and the story's sections on the video and the plan.
- Opened every composed screen and scene at both sizes.
- Ran the art check on all six folders, draft-1's test, the packet and pose plan parsers, and the two names checks.
- Read the shell's map, bar, stage, beats, intro and title, and the screen checks that hold them.
- Ranked the drafts and listed what to take and drop, by line.

## Open, worst first

1. The plan cannot be played or proved until the run layer exists (`T2-site-plan`, `T2-plan-settled`).
2. A caged figure leaves the stage after its fight (`T6-cage-stays`).
3. Both painted drafts sit one or two words under the fight's word gate with stand-in card names.
4. No ask is filed for a fear move made in code, or for a scene drawn in the game's frame. This seat writes no asks.
5. Every route crosses rooms with one way on (rows 1, 6, 10, 12). `screen.harder-way` fails a page with one choice
   on a lead board; the map layer has to say what a single way on is.

## Left

- I did not run the stage's gate: it reads `gloss`, not a draft.
- I did not build any draft's frame or plan in the client. The word counts are mine, made on the mocks.
- I did not run `pnpm art:build` again to prove the built draft is made byte for byte.
