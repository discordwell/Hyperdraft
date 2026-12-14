# T6 r1, draft-2: Under the Green Moon

Stage T6 (style) of `last-train`, round 1, draft-2, 2026-12-13. Direction B of the research (moonlit lime), taken by
seat order as the third game's second seat took B. Paths are from the graphics lane's root.

- Treatment: `art-runs/yard-last-train/style/draft-2/` (raw, final, screens with masks, compose scripts, jobs,
  measure, `poses.json`).
- Document and packet: `docs/yard/last-train/style/draft-2.md`. The packet parses with `yard/tools/art/packets.ts`
  `readPacket`, and `compose/jobs.py packet` prints the same blocks the jobs were built from.

## What was done

- **The look.** A painted Western in broad flat planes, cut down to poster shapes: a thin bottle-green line on every
  figure, a rim of lime moonlight on its top and left edges, light coloured shade, nothing black. A huge lime-green
  moon is the light of the whole game, and it climbs past the line act by act: high over the pens (Act 1), on the
  horizon behind the works' steam (Act 2), below the trestles (Act 3). Hell's fire burns cold (the stolen engine
  lime-white, the Devil's irons and furnaces blue-white). Raspberry rose marks only what the Devil owns. Each place
  keeps the story's own colours (synthesis 5.2): violet dusk, iron-blue smoke over blue-grey slag, bottle-green night
  over violet rock.
- **The train is the player (LN221, LN222).** The Devil's engine (charcoal plum, raspberry driving wheels, steel
  rods, a Gothic cab window with Daisy's head in it) pulls Daisy's cars in silver wood and sage iron. Each installed
  card is a car of its own shape; a free carriage is a bare flatcar; a number under each car gives its place in the
  firing order, engine first (LN215).
- **Pictures, through `codex_image.py` only.** 30 kept from 42 asks: Daisy's sheet and idle, attack, hit; the Devil's
  sheet and the Devil riding; the engine; six cars from two sheets; a brand hand (Act 1), a Company machine (Act 2) and
  a hound (Act 3), each idle, attack, hit; Clinker as the bystander; six cards across the cab and the three acts;
  three relics; the intro's first picture; the Act 3 opening as the cutscene panel. One face, one person: every later
  picture of Daisy and the Devil was painted from their sheets, and the patches, tag, hat, horns and band hold.
- **Drawn in code.** The four places, the run's chart, the cab, every frame, plate, intent (a symbol and a number),
  chip, icon and order number; Energy as the boiler's pressure gauge and End turn as the whistle's pull handle, both
  with their plain words (L61); rarity as one, two or three signal lamps; smoke and sparks; the Drovers as enormous
  shapes in the smoke.
- **Composed screens** at 2560 x 1440 and 1024 x 768 with masks: a fight in each act's place (train, foes with plates
  under their feet and intents over their heads, the hand under them), the run (the Devil's printed chart pinned in
  the cab: the way taken in soot, a red disc on every way shut, the ways open lit lime, a key in plain words; B5.27),
  and the home (the cab, with the owner's LN213 line).
- **Measured** (`measure/check.final.txt`, `check.screens.txt`, `table.md`). Cast of 23: red plus orange 0.2%
  against the references' 12.8% (hue spread passes), near-black 7.4% against 34.3%, lead hue lime, chroma 13.9 inside
  6.0 to 19.1, strong colour 13.4%. Screens: no red or orange on any; near-black at most 4.5%; fights hold 28% to 42%
  strong colour; every fight figure keeps its outline (weakest median difference 24.0, at most 7.4% of an edge under
  10); figure-band edges 16% to 20% on the fights, 3% to 7% on the run and home. Vibrancy, busyness, screens and
  outline are undecided: the game records no picked style and no accepted screens yet. The stage gate passes
  `art.public-paths`; its two band checks wait for the synthesis to name the art run.
- **What the tool did badly**, and how each was met: "nothing is black" turned the Devil and his engine green (the
  core now names his black as a charcoal plum); it painted shade far darker than asked (cast 32% near-black, brought to
  7.4% by asking for light coloured shade); it added a second engine and drivers to two cards and reared Daisy onto her
  hind legs in a third (asked again with what must not be in them); one sprite came back on a backdrop. Rejected
  pictures are kept in the draft's scratch, outside the lane.
- **Cost.** About 59 s an ask, three at once: 14 minutes of the tool here. The whole game is about 390 asks (one card
  picture and one car at rest and firing for each of about 90 cards, 36 foes at three poses, the cast, 15 story
  pictures), two hours of the tool alone; places cost nothing.
- **Ask filed:** `T6-train-figure` (to harness): the shell's fight stage needs the train as a composite player figure.

## What is open

- The weakest figure on any screen is Daisy on the 1024-wide home (median difference 17.7, 24.7% of her edge under 10,
  where her shaded belly meets the green wall); at 2560 she reads 20.5 with 0.2%.
- The cast's strong colour is 13.4%: the figures are pale (a white cow, grey hands, a plum engine) and the colour is in
  the places and the cards. The floor is set on the picked style, so it decides nothing yet.
- The fights' figure band reads 16% to 20% edges, most of it the train's own spokes, rods and rivets. No accepted line
  exists yet to hold it to.
- At 1024 x 768 the engine is about 0.15 of the screen's height and Daisy's head in the window about 20 px.
- The home is the plainest screen: a cab drawn in code with two painted figures.
- Not painted: the engine's layers and the cars' firing states (the pose plan's), the Devil on foot in his
  shirtsleeves (Act 1), the Hangman Express and the Company Town (only printed on the chart).
- The panels are read as panels, not composed in `scenes/`: the art check fails every scene while the references hold
  no scene line.
