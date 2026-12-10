# T6 r2 p0 judge-bold: the three style drafts through the bold lens

The lens: a big payoff with a steep cost of its own, and nothing averaged down. As the task asks, the drafts are
ranked by eye first, then by the measures `pnpm yard art check` prints, then by cost.

The drafts are in the graphics lane (`yard-trunk-lanes/graphics`, branch `yard/beast/T6`, uncommitted): the documents
at `docs/yard/beast/style/<seat>.md`, the pictures at `art-runs/yard-beast/style/<seat>/`. Line numbers below (l.N)
are lines of those documents. I opened every composed screen at 2560 x 1440 and at 1024 x 768: draft-1's five screens
and its scene, draft-2's six screens and its scene, draft-codex's six screens. That is 38 pictures.

## The ranking

| Rank | Draft | What it bets | Verdict through the lens |
|---|---|---|---|
| 1 | draft-2, *On Air* (the kept gloss, framed) | The story's own bosses, huge and pale, afraid of him on the fight itself, with their lines as captions. The run as a real building's drawing. | The only draft where the owner's joke is on a fight screen. It pays for it: its new pictures alone fall under the strong-colour floor. Its frame is the timid part. |
| 2 | draft-1, *On Air* | The screen as a player: a frame, a host's face, a play disc, "and subscribe!", and his camera in his fist in every pose. | The boldest frame and the boldest Beast. It then paid for the frame out of the cage, kept words off the fights, and drew fear as a chip. |
| 3 | draft-codex, *Night Wash* | A new built look in place of the one the owner did not fault. | The steepest cost of the three, and again no payoff on a screen: no face, no fear, and a frame laid out like a real video page. |

The two painted drafts made the same first choice (the kept look, carried) and gave it the same name. They differ in
where they spent the round. draft-2 spent it inside the picture. draft-1 spent it round the picture. The owner sent
back four things, and each draft is bold on two of them. Neither is bold on all four.

## By eye

**draft-2.** Two screens carry the round.

- The Offices fight. A heap of grey hide and far too many eyes has squeezed in behind an angry guard with a net, and
  sweats. Five wall monitors each play the Beast's grin. The caption: "Don't let him near me." This is LN19 as the
  owner said it: an exchange, and funny. It is also LN18 inside the world: the Site is watching his video.
- The Deep Cells fight. The Counting Man fills the stage, cream and humped, peeking over its arm with one drop of
  sweat, while a plum mop waves at it and presents it with an open hand like a prize. "No. You're meant to hide."

The plan is the best in-universe map of the round. It has square corridors with jogs, rooms named DAY ROOM and GUARD
POST, a grid lettered A to G and numbered 0 to 12, a title block, drawing pins, and a lemon highlighter on the rooms
in reach. It reads as a drawing a guard would keep. At home he holds the Site's own wall camera, torn off its
bracket, wires hanging. That object tells the story's joke (5.4) without a word.

Against it, by eye:

- It does not look like a video at a glance. There is no frame round the picture. The dress is "small and grey"
  (l.79). End turn is a riveted blue plate with an arrow on it: a button, not a play button. The owner asked for
  the button to "look like" one.
- The cover is a menu panel laid over his cell (l.81). Nothing about it is a video's cover but the triangle.
- He carries no camera in a fight. The host pose is "never in a fight" (l.200).
- On the plan, the course he means to take is a few short dashes that hardly read, and the rooms behind him look
  the same as the rooms ahead. The ways shut are not shown.
- The chalk ring on the Route bar sits on the act's name on the run and on the Yard fight.
- At 1024 the caption lies across the ceiling lights.

**draft-1.** It looks like a video at once. The picture sits in a rounded window on a paper page. The bar has his
face in a pink ring, his name, a furry thumbs-up, and "212 watching from the shelters". The end-turn control is a
paper disc with a pink triangle, labelled End turn, with "and subscribe!" chalked beside it. The same disc says Next
on the cutscene, so the play button is a system and not one prop. He holds his camera in every pose. When he is hit
he curls round it to keep it safe, which is the best single Beast picture of the round.

The plan is the easiest to read. The way taken is thick chalk with a tally on each door. The ways shut are washed
grey. The two ways open are lit. His face is pinned where he is. The eye lands on the choice in one look, and the
plotted course in dashes is plain.

Against it, by eye:

- The fear is weak on the fights. The thing with a thousand eyes reads as a bunch of lilac balls (the draft says so,
  l.291). The tall thing is shown attacking, not frozen. No old thing speaks on a fight: captions are "never over a
  fight" (l.66), and fright is a sweat-drop chip (l.122-123). The exchange the owner asked for is only in the
  cutscene, where the Thing from the Bottom is small at the far end of a hall (l.287-288).
- The plan is a diamond lattice of nodes on paper. Its own row says "a building's plan, not a tower of nodes"
  (l.309). By eye it is a tower of nodes. It answers LN21 and LN22 fully and LN23 half.
- The caged moth stands at 0.8 of its size to fit the busy line (l.174-176). The cage is what the game is about, and
  it is the thing that got smaller.
- At 1024 "from the shelters" drops off the count, and the joke goes with it.
- The Counting Man's page on the plan has an open, toothed mouth and a big ear, nearer the wiki's shy entry than
  the story's look line wants (l.289-290).

**draft-codex.** It does not look like its own game. The figures are blocks with a dark contour on flat pastel
planes, the house's built look again. The document names night blue as the dominant hue (l.2); the screens are sand,
sage and pale blue. The Beast is a moss-green lump whose grin is a row of white cubes. The Thing from the Bottom is
a blue slab with eyes, and the Beast and Ruth overlap it. No screen shows a frightened face, because no figure has a
face that can be frightened. The plan is rows of long bands with a room at each end; I could not trace a branch
through it at either size, so it fails LN22's rule by eye. Each fight has three cards and labels in words (Health,
Prize money, Trophies, Energy).

The frame is a header with the title and a footer with "204 views", "Like & shut the door" and "Subscribe" under the
picture (l.51). That is where a real video page keeps them. LN24 forbids a copied page layout, and "Subscribe" with a
bell beside it reads as a button that does nothing. This loses it a place it did not have to lose.

Two things in it are good. "Like & shut the door" is the best dress joke of the round. And it is the only draft that
composed Act 3's home exchange: "Is he gone?" "No, dear. He lives here."

## By the measures

I ran `pnpm yard art check <folder> --game beast` on each draft's `final/` and `screens/`, two workers, one run
after another, with the output in my seat's scratch folder. All six pass. The lines are the ones the check prints.

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| The cast | 14 pictures | 28 pictures | 32 pictures |
| Red plus orange, the cast | 0.0% | 0.0% | 0.0% |
| Dominant hue, the cast | cyan | cyan | blue |
| Chroma, the cast | 19.8 | 16.0 | 25.9 |
| Strong colour, the cast | 41.2% | 31.5% | 67.1% |
| Busiest plate | 3.8% | 3.8% | 0.9% |
| Hues a screen holds, least to most | 4.44 to 5.56 | 4.30 to 5.34 | 4.02 to 5.70 |
| Highest figure band, 2560 wide | 10.4% | 10.1% | 9.8% |
| Highest figure band, 1024 wide | 11.6% | 10.7% | 11.3% |
| Weakest outline: median, share under 10 | 20.7, 0.0% | 17.7, 6.0% | 20.9, 10.7% |

Read through the lens:

- **draft-2 is the least vivid by the numbers, and that is the price of its bet.** Its 15 new paintings alone read
  strong colour 20.4%, under the floor the check prints (l.242-244). It passes only because the kept cast is counted
  with them. The story has about eight more old things to paint, so the share will fall as the cast grows. Its
  weakest outline sits exactly on the line.
- **draft-1 has the most room on colour and the least on busyness.** Its Deep Cells fight is the closest screen in
  the round to the busy line at both sizes. The frame's furniture is what fills it.
- **draft-codex is the most vivid by the numbers and the flattest on the screen**, as in round 1. The measure counts
  saturated blocks. It cannot see that none of them is a face.

The measures order the drafts codex, draft-1, draft-2. The eye orders them the other way at both ends. I keep the
eye's order, as the task says, and name draft-2's colour as the cost the synthesis must pay on purpose.

## By cost

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| This round | 22 image sessions, 21 kept (l.277) | 15 sessions, 15 kept (l.255) | no image session; four builds of 21 to 41 seconds (l.174) |
| The full count | about 250 pictures, near 75 minutes of the tool (l.281-282) | near 270 pictures, about 80 minutes (l.257-261) | about 280 outputs, about six minutes of render, plus the modelling (l.189) |
| Frame, plan, grounds | code | code | code and models |

The two painted drafts cost the same. The built one spends nothing from the image plan. Cost does not move the
ranking: the cheap one has no face.

## draft-2, first

**Take.**

- The story's own bosses as the frightened things, at full size (l.28-30, l.125-131). The Counting Man peeking and
  sweating; the Thing from the Bottom behind the last guard. A fight still reads them as dangerous: each keeps an
  intent and a number (l.137-138).
- The old thing's line as a caption on the fight (l.80, l.84). This is the exchange LN19 asks for, shown where the
  player spends the game.
- Every monitor in the Offices playing him (l.82, l.147). The frame is in the world, not only round it.
- The plan as the Site's drawing: named rooms, the grid, the title block, one door for each corridor so the drawing
  joins only what the graph joins (l.100-107), and the lemon wash on the rooms in reach (l.114).
- The dress that is true in the story (l.79): 214 watching, 1 like (Ruth), 12 subscribed (what is in his cells). A
  subscriber count that is a count of cages is the like-and-subscribe joke turned into the game's verb.
- The idle as a host's hello: one hand waving, the other presenting the foe (l.159).
- The Site's wall camera torn off its bracket, on the run and at home (l.116, l.159).
- Energy as sticks of his chalk in a tin (l.92-93). It reads without the number.
- Act 1's close with the fear in the picture three ways: the caged boss, the heap of eyes in the door, Ruth startled
  (l.132-134).
- `cower` as a code move for an old thing when he plays a card (l.135, l.199).
- Trophies with their names, and "Leave them" (l.214).

**Drop.**

- The steel plate for End turn (l.89-91). It answers LN17's label and not its look.
- The dress drawn small and grey (l.79). A joke nobody sees is not a joke. LN25 lets the dress speak up.
- The host pose kept out of fights (l.200). A host with no camera in the fight is a monster waving.
- The cover as a panel (l.81).
- The plotted course at its present weight, and a plan with no mark on the ways shut (l.112-115).
- Grey as an old thing's whole colour. The Thing from the Bottom has no colour of its own but its eyes. Pale is the
  bet; colourless is not. See draft-1's cyan robe below.

**What it averaged down.** The frame. Each choice there was made to keep a reading low or to stay clear of a real
site: no window, grey dress, a plate for a button. Each is safe, and together they leave LN18's headline ("make it
look like a video") faint on a screen that is otherwise the round's best.

## draft-1, second

**Take.**

- The player frame, whole (l.61-65): the rounded window on the site's paper page, his face in a pink ring as the
  host, the furry thumbs-up, the Site's alarm bell, and the count that says who is watching.
- The play disc with its label, and "and subscribe!" chalked beside it (l.64). Then the same disc as Next on a
  scene (l.199). This is LN17 built as the owner gave it.
- His camera in his fist in every pose (l.27-28, l.144), and the hit curled round it.
- On the plan: the ways shut washed grey with a chalk bar on each door he passed (l.98-99), his face pinned where
  he is (l.96), the thick chalk of the way taken, the dashed course at a weight that reads (l.100), and the host
  standing by the sheet (l.102).
- The thing behind every warning: a bright cyan robe and seven worried faces behind its sleeves (l.114, l.431). It
  shows an old thing can carry a strong cold colour and still read afraid. That is how draft-2's pale cast holds
  the colour floor without a warm hue.
- The fear closing in the prompt: fear in the eyes and the body, "never in marks, symbols or lines drawn beside it"
  (l.378). Then hold the pictures to it: draft-2's sweat drops are such marks, and they came back cyan.
- The pink held to him alone in a test (l.266), and the test of the plan's key and the End turn label against the
  bible's words (l.269).
- The speakers on the Yard's floodlight pole (l.133).

**Drop.**

- The caged figure at 0.8 of its size (l.174-176, l.343-344). Pay the busy line out of the furniture, never out of
  the cage.
- Captions "never over a fight" (l.66), and fright as a chip (l.122-123).
- The thing with a thousand eyes as drawn (l.291), and the tall thing shown in its attack on the one screen it has.
- The diamond lattice as the plan's shape (l.83-86). Keep its marks and its chalk; put them on draft-2's drawing.
- The Counting Man's page with the open mouth and the ear (l.289-290).
- Trophies with no names on the home screen.

**What it averaged down.** The fear. It invented three new things for the pool in place of painting the two the
story puts in every run, kept their words out of the fights, and let a chip say what a face should. The frame got
all the nerve and the thing inside the frame got a status icon.

## draft-codex, third

**Take.**

- "Like & shut the door" (l.51), as dress in draft-1's bar or as his chalk by the disc. Not under the picture.
- Act 3's home exchange composed as a screen (l.75): the Counting Man through its door and Nan's answer.
- A shut latch on each door behind him (l.75). With draft-1's grey wash it marks the ways shut twice over.
- The camera set down on something in every room (l.49). The story says "in his fist or set down"; a boss fight
  could have it set down and watching.
- The Route bar as three plain blocks with no ticks. It is the quietest of the three and costs the least edge.
- "Hard fights ahead" said in words once, on the plan's key or a tooltip. The painted drafts' ringed cross with an
  arrow and a number is not readable cold.

**Drop.**

- The built look for this game (l.6-8). Round 1 dropped it for the same reason: the story puts the Beast in his
  face, and now puts the old things' fear in theirs.
- The moss-green Beast in a lilac suit (l.8, l.36). The owner did not fault the plum one.
- The footer under the picture with "views", a like and "Subscribe" (l.51). It is a real page's layout, and a
  label that looks like a control and fires nothing.
- The plan as rows of bands (l.75).
- The empty cage standing in the middle of the Offices fight (l.69). It reads as a prop left on the stage.
- Labels in words along the top bar, and three cards a hand.

**What it averaged down.** Nothing, again. It gave up the kept look, the painted face and the pink-on-plum hero for a
route that costs nothing to run, and no screen shows what that bought.

## What the kept style should not average

The pick is draft-2's picture inside draft-1's frame. Each draft is timid exactly where the other is bold, so a
synthesis that takes the midpoint of each part keeps both timid halves. Through this lens:

1. **Take draft-1's frame whole**, and make the dress readable. Do not shrink it to draft-2's grey line.
2. **Take draft-2's old things at their size, with their captions on the fight.** Do not move the words back to the
   cutscenes.
3. **Give the Beast his camera in the fight** (draft-1's poses), and make it the wall camera with its torn bracket
   (draft-2's object).
4. **Draw the plan as draft-2's building with draft-1's chalk.** The cost is the graph: a corridor runs to a room's
   own column or a neighbour's (draft-2 l.118-119). That cost is fair for LN23.
5. **Pay the busy line out of the furniture.** The joined screen will read over the line the check prints: draft-1's
   fights are already nearest it, and draft-2's foes are bigger. What gives way is ticks on the Route bar, the
   hand's height, a second enemy. The cage and the old thing stay full size.
6. **Keep the old things pale and give each one strong cold colour of its own.** The colour floor is the real
   price of draft-2's bet, and it rises with every old thing painted. Batching them with the cast hides it; a cyan
   robe or slate-blue eyes pays it.

## Carried, and dropped, from round 1's result

- **Carried by both painted drafts, and right to carry:** the whole `gloss` look, the plum Beast, the pink that is
  his alone, the tally wall, the cage as the defeat with his tag, the punched rarity tag, the three plates, the
  Porter, Nan, the moth, the guard, the dog. The owner's words name none of them.
- **Dropped by both, and right to drop:** the fire plan of doors along one hall (LN21), the plain End turn button
  (LN17), home's four service buttons (story 6.4), the top bar's door boxes.
- **Dropped by draft-codex alone, and wrong to drop:** the plum fur, the sea-green suit and the painted finish.

## Late notes

LN6 to LN25, 20 rows, as the file stood at my last read.

| Row | | How, or why |
|---|---|---|
| LN6 | taken | Judged whether the Beast reads as the one who cages: the cage's size on the fight, his tag, his camera |
| LN7 | not mine | T1's row; all three drafts carry the tallies, so it did not order them |
| LN8 | not mine | T2's row; the story is not judged here |
| LN9 | not mine | T1's row |
| LN10 | not mine | The abilities are T3's and A3's; card names on the screens are stand-ins |
| LN11 | taken | Judged the clash: pale dreadful things in plain light and one delighted host |
| LN12 | taken | Marked draft-1's Counting Man page as near the wiki's shy entry, and draft-codex's footer as a real page's layout |
| LN13 | not mine | T3's mechanic drafts |
| LN14 | not mine | T4's mechanic module |
| LN15 | not mine | T2's round 3 |
| LN16 | taken | Every scratch file in my seat's own folder; the art check's outputs there; no process left; I did not run the gate. Judged painted against built |
| LN17 | taken | Judged which end-turn control looks like a play button (draft-1's disc) and which only says so (draft-2's plate) |
| LN18 | taken | Judged which screens read as a video at a glance, and whether the Beast is its host with a camera |
| LN19 | taken | The main point of the ranking: draft-2 shows the exchange on a fight |
| LN20 | not mine | The harness's |
| LN21 | taken | Judged each plan's branching; did not mark draft-1's lattice down for being the usual shape |
| LN22 | taken | Tried to trace a route on each plan at both sizes; draft-codex's fails by eye |
| LN23 | taken | Judged which plan reads as the Site's own drawing: draft-2's |
| LN24 | taken | Held each frame to it: no red, no box, no scrubber on any; draft-codex's layout and its "Subscribe" faulted |
| LN25 | taken | Did not hold the dress to the story's "in his mouth only"; asked for the dress to be louder |

## Decisions the owner would have been asked

1. **draft-2 over draft-1, though draft-1 builds the owner's two examples (LN17, LN18) more fully.** Other choice:
   draft-1 first. Evidence: LN17 and LN18 are marked examples, loose; the fear with an exchange (LN19) and the
   in-universe map (LN23) are where the owner said "funny" and "extra style", and only draft-2 has them on a
   screen. To overrule: take draft-1 as the base and graft draft-2's two bosses, captions and plan onto it. The
   kept style comes out the same if nothing is averaged.
2. **draft-1's lattice is not marked down as one game's own.** Other choice: lose it a place for the reference's
   map shape. Evidence: LN21 asks for "a more normal map" with branching paths, and the story keeps the
   reference's affordances on purpose (story 9). I ask only that the shape be draft-2's.
3. **draft-codex's words under the picture are read as a fault under LN24.** Other choice: read them as dress that
   LN25 allows. Evidence: LN24 forbids a copied page layout, and every control is to say what it does. To overrule:
   keep the footer and let the referee decide.
4. **The colour floor is named as a cost to pay in paint, not by batching.** Other choice: accept draft-2's pass
   with the cast. Evidence: its new batch alone reads under the floor (l.242-244), and the owner asked for vibrancy.

## Done

- Opened every composed screen of the three drafts at both sizes, and the two scenes.
- Ran the art check on each draft's finals and screens. All six pass.
- Read the three documents, the story's frame and fear sections, and round 1's result.
- Ranked the drafts through the bold lens: draft-2, draft-1, draft-codex, with what to take and drop from each by
  line.

## Open

Nothing of my own. The faults named above are the drafts', for the synthesis.

## Left

- I did not run the stage's gate. It reads the kept style the manifest names, not a draft.
- I did not open the drafts' single pictures one by one, beyond what stands on the composed screens and the scenes.
