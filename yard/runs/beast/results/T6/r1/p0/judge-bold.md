# T6 r1 p0 judge-bold: the three style drafts through the bold lens

The lens: a big payoff with a steep cost of its own, and nothing averaged down. As the task asks, the drafts are
ranked by eye first, then by the measures `pnpm yard art check` prints, then by cost.

The drafts are in the graphics lane (`yard-trunk-lanes/graphics`, branch `yard/beast/T6`, uncommitted): the documents
at `docs/yard/beast/style/<seat>.md`, the pictures at `art-runs/yard-beast/style/<seat>/`. Line numbers below (l.N)
are lines of those documents. I opened all 30 composed screens, ten a draft, each at 2560 x 1440 and 1024 x 768, and
each draft's contact sheets.

## The ranking

| Rank | Draft | What it bets | Verdict through the lens |
|---|---|---|---|
| 1 | draft-2, *Gloss Paint and Chalk* | One hot colour for one person. The whole Site gives up colour so the Beast can have it. | The only draft with a spike, and the only one that pays for it. The price is on the screens: green on green, and a dark panel under every fight. |
| 2 | draft-1, *Tiled* | A washable building that is a studio to him and a morgue to everyone else. | The best idea on paper and the best single creature. On the screens the hero wears the colour of his own wall, and every risk was calmed. |
| 3 | draft-codex, *Cold Porcelain* | One hue for everything, and built models with seven poses a figure. | The biggest commitment of the three, with no payoff on any screen. It gives up the Beast's face, which is the one thing this game cannot lose. |

## By eye

**draft-2.** It looks like its own game. A plum monster with a stick of pink chalk stands in a green government
corridor, and nothing else on the screen is his colour. Three pictures carry the game alone:

- The home screen's cell wall, full of pink tallies, with the camera in the corner. It is the joke and the dread in
  one picture.
- The kennel dog standing on its back legs like a man, with too many teeth, under a floodlight.
- The Counting Man card: a huge green back filling the frame, forehead on its arm.

The pink tag on the cage, the rosette on the prize card and the pink slashes on the top bar's door boxes all say
"his" without a word. The Porter at the gate, eyes shut, palm out, is the right villain at fight size.

Against it, by eye:

- The bottom two fifths of every fight, and a third of home, is a dark grey-green panel. It is not black by the measure, but
  it is the darkest thing in the round, and the owner disliked dark screens.
- The Act 1 moths are mint and cream on a green wall. The caged one nearly goes.
- The run's plan is pale green on pale green with three round icons.
- The Beast has two horns, a round dark nose and a wide grin. That silhouette is near a well-known film monster's,
  in another colour (see "Decided here").

**draft-1.** It is clean, bright and likeable, and I would play it. The Yard fight is the best single screen in the
round: night blue, two cones of rain, and the fence walker, an umbrella of torn mesh on four stilts with a round
face-plate. The cage with its big lemon tag reads at once at both sizes. The card of Nan's armchair under a clawed
shadow is the best horror joke on a card.

Against it, by eye:

- Nothing on a screen is hot. The Beast is cream fur in an aqua suit, in front of aqua doors, on cream and mint. In
  the Offices he is the palest thing on a pale screen.
- The lemon is the right idea at the wrong size: a chalk stick and a few strokes.
- The tile the document is built on does not show in the fights. The walls are flat panels. The tile is only on the
  cards.
- The run is a bare diagram, and home is a row of doors.
- The Beast reads as a friendly yeti. Nothing about him is a compulsion.

**draft-codex.** It does not look like its own game. Every screen is cobalt and periwinkle: the Beast, the doors, the
guard, the dog, the cards and the band under the fight. It sits beside the second game's built look on the owner's
own shelf, and its own row on that game (l.26) is its only answer. The Beast is a blue-grey bear of cubes whose grin
is a white slab. He stands in the same idle in all three fights, though the draft built his attack and his hit. Each
fight has one enemy and three cards on a wide empty floor (the Yard adds the Porter, far off). The Porter at the gate is a few cubes. The run's plan has
text struck through by door lines at both sizes ("Card and keepsake", "Prize money").

## By the measures

I ran `pnpm yard art check <folder> --game beast` on each draft's `final/` and `screens/`, with the output in my
seat's scratch folder. All six read UNDECIDED, as any draft does before a style is kept. Hue spread passes on all
three. The lines it prints, for the cast:

| | draft-1 | draft-2 | draft-codex | references |
|---|---|---|---|---|
| Red plus orange | 0.2% | 1.4% | 0.0% | 12.5% |
| Dominant hue | cyan 24.4% | magenta 9.9%, emerald 8.2% | blue 53.0%, azure 23.7% | orange |
| Near-black | 1.0% | 8.3% | 0.2% | 40.3% |
| Chroma (references 8.7 to 26.5) | 18.6 | 15.0 | 25.9 | 16.9 |
| Strong colour | 42.6% | 23.0% | 77.0% | 29.4% |
| Busiest plate | 5.1% | 5.7% | 7.6% | |
| Consistency, built | pass | pass | pass, pass | |

Read through the lens:

- **draft-codex is the most vivid by the numbers and the least on the screen.** Strong colour of 77.0% in two
  neighbouring bands is one colour, loud. The measure cannot see that the hero and his ground share it.
- **draft-2 is the least vivid by the numbers** (chroma 15.0, strong colour 23.0%), on a game whose owner asked for
  vibrancy. This is the real cost of its bet, and part of it was not chosen: see what it averaged down, below.
- **draft-1 sits in the middle of every line.** That is what it looks like too.

The art check prints no number for a single screen. The drafts' own readings (screen.py) put the weakest outline at
14.1 for draft-2 (the caged moth, l.211), 21.2 for draft-1 (the Beast in the Offices, l.230) and 20.7 for
draft-codex (l.84). I did not rerun them.

One rough reading of my own, not the art check's: the share of each large fight screen under L* 30 is 36% to 55% for
draft-2, 7% to 32% for draft-1 and 1% to 4% for draft-codex. draft-2's panel is the cause. The hot accent is about
0.9% of a draft-2 fight (pink) and 0.1% to 0.2% of a draft-1 fight (lemon).

## By cost

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| This round | 32 image sessions, 25 kept (l.273) | 27 calls, 25 kept (l.233) | no image job; 186 renders in about 3 minutes (l.192) |
| The full count | about 200 pictures, 250 sessions (l.280-281) | about 230 pictures (l.239) | 211 plus cards and keepsakes; 24 to 46 hours of authoring (l.205) |
| Places | code | code | models |

The two painted drafts cost the same. The built one spends nothing from the image plan and the most hours. Cost
does not move the ranking.

## draft-2: *Gloss Paint and Chalk*, first

**Take.**

- The rule that makes the game (l.40-41, l.21-23): one hot magenta belongs to the Beast alone, and the Site plays it
  straight in its colours. It is the tone rule (LN11) said in paint.
- The plum Beast as the hot spot on a cold ground, "by design ... not a drift" (l.202-205). Keep the hero's colour
  out of every wall.
- Home's wall of tallies, the camera, the door with no lock, and Nan's shadow far too big (l.102, l.175).
- The kennel dog (l.117) and the Counting Man seen close from behind (l.90, l.256-257).
- The cage holding a count: his tag chalked, "holding 2 more turns" (l.171). A cage that shows its own days is the
  owner's hundred-days joke on the fight screen.
- Cards that say what they do as a glyph and a number, with rarity as punched holes on a hanging tag (l.141-143).
  They are the only cards in the round that read at 1024 x 768.
- The pink held off everyone else in code (l.254-255). It guards the spike. Extend it to cards, where the dog's ear
  is still pink (its report's first open item).
- The Beast's own defeat as a pose: sat on the floor, arms folded, sulking at a shut door (l.156).

**Drop.**

- The dark panel under every screen. It was made grey-green to lift a reading (l.220-221), and it left two fifths
  of each fight a dark slab. The fix was to the number, not to the screen.
- The horns and the round dark nose (l.113). A hero whose outline is near another work's is an averaged hero. The
  mop of fur with no neck in draft-1 (l.54) is nobody else's.
- The pale grey jumpsuit (l.113) and the dove grey Porter (l.114). The second person on the screen has no colour, so
  the last fight is a hot hero against a grey man (the draft says so, l.272-273).
- Mint moths on a mint wall (l.115, l.268-269). The fix it made was to dim the place (l.224-227). Change the moth.
- The run and home at one hue (l.266-267). The cost is fair on a fight, where the hero fills a third of the stage.
  On the plan he is a small figure and the screen has nothing else.
- The eased poses (l.258-259): "far too small" came back a little small, and the cage slam came back a lunge. The
  suit should not fit, and the attack should be a cage.

**What it averaged down.** The bet is "the Site gives up colour". The draft then also gave up light, and that part
was not in the bet. The grounds are low in chroma and the panel is dark, so the hot hero stands on a dull screen. A
hot hero on a bright cold ground is the same bet at full size.

## draft-1: *Tiled*, second

**Take.**

- The surface (l.13-15): washable tile that is a pool-side studio under his eye and a morgue under anyone else's.
  It is the best single idea in the round, and it is one sentence a painter can follow.
- "Nothing hides in shadow: the horror is what stands in plain light" (l.18-19). That is a real cost, taken on
  purpose: the game gives up darkness. It also answers the owner's dislike of dark screens.
- The fence walker (l.59). It is the only invented thing in the round that is wrong in a way no other game has.
- The Yard (l.43): rain only inside the beams, the town's lights down the hill.
- The Porter in deep violet (l.55, l.22-23). Two colours for two people is bolder than one: the last fight has a
  colour of its own.
- The cage as the defeat, with the bars sliding in one by one and a chalk mark written above it (l.161-162, l.250).
- Rarity as chalk tallies on the frame (l.155-157).
- The rim of the place's light round a figure on a dark ground (l.231-233).
- Light screens with no panel: the hand sits on the floor of the room.

**Drop.**

- The cream Beast in an aqua suit (l.54). He wears his wall. The weakest figure in the draft is the hero on Act 2's
  wall (l.230-231), and the document's own cast rule causes it: "the cast is cool and pale" (l.20-21).
- Lemon as his colour at this size (l.21-22). On cyan and cream it is a near neighbour, and it covers a fifth of a
  percent of a fight. If the lemon stays, it has to be on things the size of a door.
- The Offices as "flat, shadowless, the brightest act" with nothing in it (l.42). It is the palest screen in the
  round, and the hero vanishes on it.
- The run as a bare diagram (l.150-153 describes more than the screen shows).
- Card rules as small words on the frame, unreadable at 1024 x 768 (l.184-185).
- The fights' walls as flat panels. The tile must be on the wall of the fight, or the idea is only on the cards.

**What it averaged down.** Everything. Each time a reading came back high, the draft took the thing off: the drawer
handles, the paper, the tile lines (l.210-211). The result passes every line and risks nothing. Its two bold
statements (the tile, the plain light) are in the prose and are faint on the screens.

## draft-codex: *Cold Porcelain*, third

**Take.**

- Seven poses a figure (l.34, l.179-186): idle, wind-up, attack, contact, hit, recover and defeat. The two painted
  drafts plan three. If the image plan allows it, a painted wind-up and a painted defeat for every figure is the
  bolder pose plan.
- A defeat pose that is alive and low, made to sit behind the cage's open centre (l.179). A caged thing that sulks
  is funnier than a caged idle.
- Home as cells in a row, each cell a thing to do (l.70). The choices are doors, which is what each of them costs.
- The name and the status under the feet, the intent over the head (l.68, l.256).
- Light spilling from the gate behind the Porter (l.84). It turned a lost figure into a framed one.
- The door on the plan that says in words what it pays (l.70), once the words stop colliding with the walls.

**Drop.**

- Cobalt for everything (l.2, l.80). The Beast's suit is cobalt (l.38) in a building of cobalt doors. It is
  draft-1's fault at full strength.
- Built figures for this game (l.211). The draft's own cost line says caps and hoops "still read angular up close"
  (l.205). The story puts the Beast in his face, and a slab of white cubes is not a grin.
- The wide, empty fights (l.278): one enemy, three cards, the same idle three times.
- The lemon at a few pixels (l.16).
- The muted brass on the Porter's buttons (l.16): a small warm thing on a cast that has no other.

**What it averaged down.** Nothing, and that is the trouble. It committed everything to one hue and one route, and
bought no picture with it. The cost is steep and the payoff did not arrive.

## What the lens asks of the synthesis

No draft made the whole bet. The pieces are in two of them:

1. **The Beast owns one hot colour, and it is worn large** (draft-2, l.40-41). Plum fur and pink chalk, tags,
   tallies and ribbons. Nobody else wears it, in pictures or in code.
2. **The Site is bright, cold and washable** (draft-1, l.13-19). Tile on the fight's own wall, tube light, no dark
   panel. This removes the dullness and the darkness that draft-2 did not mean to buy, and it keeps the cost that
   draft-2 did mean: the place has one cold family of colour and no second hot note.
3. **The villain has the only other colour** (draft-1, l.55).
4. **The step neither took: his colour grows.** Every cage keeps its pink tag on the screen, every shut door keeps
   its chalk, and the top bar counts in his marks. Act 1's first fight is then the plainest screen in the game, on
   purpose, and the Yard at the end is half his. That is the payoff, and the plain start is its price.

Taken whole, these are not an average of the drafts. Each part is one draft's bet at full size, and the two bets do
not pull against each other: a hot hero needs a cold bright ground, and a washable studio needs somebody loud in it.

## Decided here

- **draft-2 is first although it is the darkest and the least vivid by the measure.** The lens is the bet, and
  draft-2 is the only draft that made one and paid for it. The other reading puts draft-1 first as the brightest
  and the nearest to what the owner asked for in words. To overrule: swap the first two; draft-codex stays third.
- **draft-2 does not lose a place for its Beast's outline.** The research's row on the monster film
  (`belongs/comedy.json`, `comedy-29`) is a `name` row and matches names only. No look row covers a horned, shaggy,
  grinning monster, and the colour, the suit and the build are the draft's own. I read it as a nearness to remove
  (the horns and the nose), not a taking. To overrule: move draft-2 to second.
- **Pink over lemon for his colour.** Two drafts chose lemon and one chose pink. Pink is the opposite of the Site's
  green and cyan, and lemon is their neighbour. draft-codex's reason for lemon is that it stays clear of the red
  lamp (l.250). The lamp is 16 pixels across on one screen (draft-2, l.105-107). To overrule: keep lemon, at the
  size of a door.

## Checked

- All 30 composed screens were opened at both sizes, and each draft's contact sheets.
- `pnpm yard art check` was run by me on all six folders. The lane's `git status` was the same before and after.
- `pnpm yard check --stage T6 --game beast --runs <my scratch folder>`: both band checks examine 0, "beast has no
  art run on disk". The manifest names no art run until the synthesis, so the gate reads no draft yet.
- The per-screen outline and hue readings are the drafts' own. I did not rerun them.
- The lightness reading is mine, a rough one over small copies of the large screens. Its mean L* agrees with
  draft-1's own table (l.217-226).

## Done

The three drafts are ranked through the bold lens: draft-2, draft-1, draft-codex. Each has what to take and what to
drop by line, and what it averaged down. The measures are the art check's own, run here.

## Open

- draft-2's Beast is near a film monster in outline. The synthesis changes the horns and the nose if it takes him.
- draft-codex's run plan has text struck through by door lines at both sizes. Its report does not list it.
- A growing colour is judged here as an idea. No draft drew it, so no screen shows whether a plain first fight
  reads as a start or as a thin game.
- Vibrancy, busyness and the outline have no line for this game until a style is kept, so no draft passed or failed
  them.
- The gate's two checks read nothing until the synthesis names the art run in `game.json`.
