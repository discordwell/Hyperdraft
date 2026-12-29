# Where Last Train stands

For whoever leads this game next. Read `own.md` (his words, and what the game leans into) first, then this page, then `hands.md` (what new
players ran into) and `playtests/readings/last-train.md` (how hard it is, counted). `LATER.md` holds ideas nobody has begun.

## Now (28 December 2026)

- What is live and what is mended since stands in `hands.md`, with the commit of each. Three players who had seen nothing of the game
  played whole runs by hand on 27 and 28 December: one at a desk on Regular, one at a desk on Hard after reading the wiki, one on a phone
  held sideways. All three won, with 55 of 80, 59 of 70 and 31 of 80 health. That is more than the counted runs give a first run, and
  three runs are too few to change a number by. Nothing was lost to a fault, and what they met is mended but for what the story's pages
  say and what is marked "stays" or "watched".
- The story pages, the pictures and the cutscenes are made elsewhere (branch `last-train/story`) and come onto the trunk in steps. This line
  makes the train, the cards, the fights, the rules, the phone and what one can't tell.
- "You have to earn it" (BRIEF 5.231, 5.232): what pays for itself costs something. Five cards have their prices since 28 December (Second
  Wind, Dining Car, Dine and Dash, Pressure Valve, Cut Loose), each another one. Nothing is held back until a later act only to curb it:
  where a thing is opened, its rarity is its price. The counted page of who takes and plays what found no trick that wins by itself, so
  no number is changed until the owner has played.
- Things that are good for anybody and change what a deck wants (the owner likes these): Old Tarp, Leftovers, Loop Line. The page says what
  they do and never what goes with them.

- **The land behind the train is a journey** (29 December 2026). An act has four stretches, passed in order (stops 1 to 3, 4 to 6, 7 to
  9, 10 and 11), and each boss waits in a land of his own that no run has seen before it meets him. Which lies where: `client/lands.ts`.
  Act 1 has all of its: the pens, a drowned forest, a town seen from behind, a felled wood; the Hangman's hillside of last carriages, the
  Queen's landing with what she has won, Doctor Sulfur's bottle trees. Act 2: the works on the horizon, a platform of
  commuters, the works' hall from inside, the mountains of luggage; the Company Town's earlier models sunk in the slag, what Old Bessemer
  has left of a town, the Copy Works' yard of casts. Act 3: the canyon's rims, the moon she rides on
  (the world she has left burns in its sky), Hell frozen over, the burning trestle; the last ridge at daybreak with the cows who walked all
  the way up, the Devil's own house and garden, and behind the sky, where it is all painted canvas. A fight with a place in its name has it standing in whatever
  stretch it is fought in (`NAMED` there): a gate, a fence going up, a dairy, a rodeo ground,
  torn-up track, a farm put out of doors; a slag bank, an ice house, a roundhouse, hay gone haywire, a bandstand, a committee's table with a
  ship's wheel.
  How one is made: a sheet of three rows, a band of sky, a band of ground, each painted from a flat plan; `art/lands.py` cuts them into
  strips and writes `client/rail/lands.json`; `client/rail/land.ts` `stretch` draws them. The act's map shows them too (`sheet/land.tsx` `STRETCHES`). The first stretch of each act is the old one, cut by `art/land.py`.

## Open, in this order

1. Whether more cards in a turn are of any use to a train. Let the next new player on Hard try one run in which they take Mail Car,
   Porter, Baggage Car and Whistle Stop, and say. If they are of none, three or four of these want a second line that works once they
   are coupled, in the manner of the owner's own unstated pieces: each says plainly what it does and never what goes with it.
2. Whoever you pick up brings a carriage of their own, one plain rule for whatever card stands on it, and Buck's carriage has one of the
   nine from a player's second run on. It is built, on the trunk and switched off (`ridersCarriages` in `mechanics/train/tuning.ts`).
   `?variant=riders-carriages` plays a run with it, and `?trial&start=nell` one fight on Nell's carriage; the other eight have their own
   names in the list of `?trial`. A page with all nine to press is `yard/design/last-train/riders/index.html` (`build.mjs` beside it
   makes it from the game's own sentences: run it again when one changes). A program played two whole first acts with it, by mouse and by
   finger, the Hangman's theft of Buck's carriage among them, and every number foretold for the end of a turn came true; ten runs with
   the switch off went as they had gone before it was built.
   It becomes the game once the owner has played and liked it. Then: turn the switch on (the wiki reads it, so in a run by the variant
   it still says the help of today); count later runs apart from first ones, and by whose rule Buck's has; look at the night shift's
   and the Old Milkers' in the Auditor's fight, where the programs that play lost health by them; show the riders beside the fittings
   on the page of a kept run (P51, the shell's page). By finger, a card with two numbers held over a carriage has its second number on
   the foe's sign under it (Bull Bar), and the count of Drag lies over whoever rides on the caboose; by the code
   both are so with the switch off too, which nobody has looked at.
3. New players by hand again, others than these: two at a desk and one with a phone. Done after two rounds that find nothing wrong and
   nothing they can't tell.
4. Two hints for the wiki on how long a train should be (what the seventh and the eighth carriage are worth): to be counted once 2 is
   decided, for it changes what a carriage is worth.
5. Three of 8,000 trains of made-up cards are foretold wrong, with or without riders (`TRAINS=1 FROM=SEED` before
   `node_modules/.bin/vitest run games/last-train/test/any-train.test.ts`): 700308 a count of Cinders, 704340 what a carriage gives back
   one turn later, 707282 a foe left with no health that is not said to fall. Whether a real deck can come to any of them is not known.

## What was tried and did not work

- A card that came along from the end of one fight to the next: people went on drawing in a fight that was won, to end it with the right
  card in the hand. Nothing kept past a fight gets better by staying in it (`own.md`, 24 December).
- Cinders with a pile and a rule of their own (the ash pan): too complicated. They go into the discard pile now.
- The arrow as a leash that pulls the raised card about: gone, a plain arrow holds.

## How it is played and counted by program

- Whole runs, every act written down: `node packages/sim/bin/play-build.ts --game last-train --commit SHA --acts --player genre [--regular]`;
  `genre` is somebody who knows such games, `--player 'strongest --bot t2 --max-steps 5000' --route bold` the strongest. A won run takes the
  machine about five minutes, so forty need a worker of their own.
- By hand in a browser: `yard/tools/hands`. What the page of a kept fight foretells: `mechanics/train/forecast.ts` `turnAhead`.
- Every boss opens by address (`?trial&start=NAME`).

## What surprised

- On Regular a run that goes well wins most ordinary fights of Acts 2 and 3 in the second turn: the train has hardly rolled by then. Only
  the hard fights and the bosses see it at work.
- The programs that play never take Mabel, Cattle Prod, Mail Car or Get Off My Train, and always take Slow Roast. That is their taste as much as
  the cards' worth: look at what people take before a number is touched.
- A run starts the same way every time: Buck has six cards to bring in all, and each act has the same three riders.
- One fitting that draws a card for a Cinder made every number of the turn ahead unsure (`forecast.ts` `turnsOnTheDraw`). Whatever turns on
  what comes up spreads like that, so a new rule that hears a draw needs a look at the lever.
- What a page works out for one who plays is paid for wherever that page's state is read. The forecast of a turn's end is made for whoever
  reads the fight, and only then (`client/engine.tsx` `observe`): made at every step, it kept the page of a kept run waiting for minutes.
- A player who presses from memory presses the picture that has come over the map since. Before such a point is called a fault, play it
  again from the player's own save (`yard/tools/hands`), and look at what lies there.
- The page's test files share a worker, and which ones do changes with how busy the machine is. A test that is red now and then and green
  alone most likely finds what the file before it left: `client/test/leaves-nothing.ts` puts such things back after every test.
- Pictures that come cut and measured from elsewhere need two things more in `art/grown.json`: their words under `fittings`, and the first 12
  signs of the painted file's sum under `taken`, or `art/take-in.ts` would take them in once more.
