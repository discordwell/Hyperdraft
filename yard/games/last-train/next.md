# Where Last Train stands

For whoever leads this game next. Read `own.md` (his words, and what the game leans into) first, then this page, then `hands.md` (what new
players ran into) and `playtests/readings/last-train.md` (how hard it is, counted). `LATER.md` holds ideas nobody has begun.

## Now (28 December 2026)

- Live: dc6886318c on the trunk. What is mended since stands in `hands.md`.
- The story pages, the pictures and the cutscenes are made elsewhere (branch `last-train/story`) and come onto the trunk in steps. This line
  makes the train, the cards, the fights, the rules, the phone and what one can't tell.
- "You have to earn it" (BRIEF 5.231, 5.232): what pays for itself costs something. Five cards have their prices since 28 December (Second
  Wind, Dining Car, Dine and Dash, Pressure Valve, Cut Loose), each another one. Nothing is held back until a later act only to curb it:
  where a thing is opened, its rarity is its price. No other number is changed before the game's page of `earned` is here.
- Things that are good for anybody and change what a deck wants (the owner likes these): Old Tarp, Leftovers, Loop Line. The page says what
  they do and never what goes with them.

## Open, in this order

1. New players by hand: two at a desk and one with a phone held sideways, then a second round of others. Done after two rounds that find
   nothing wrong and nothing they can't tell.
2. The large thing: whoever you pick up brings a carriage of their own, one plain rule for whatever card stands on it, and Buck's carriage
   has one of the nine from a player's second run on. It is built beside the game (`?variant=riders-carriages`), and becomes the game once it
   has been played and liked. To be counted then: later runs apart from first ones, and by whose rule Buck's has.
3. Two hints for the wiki on how long a train should be (what the seventh and the eighth carriage are worth): to be counted once the large
   thing is decided, for it changes what a carriage is worth.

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
