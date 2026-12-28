# Where Last Train stands

For whoever leads this game next. Read `own.md` (his words, and what the game leans into) first, then this page, then `hands.md` (what new
players ran into) and `playtests/readings/last-train.md` (how hard it is, counted). `LATER.md` holds ideas nobody has begun.

## Now (27 December 2026)

- Live: 543d8d971e. What is mended since stands in `hands.md`.
- The story pages, the pictures and the cutscenes are made elsewhere (branch `last-train/story`) and come onto the trunk in steps. This line
  makes the train, the cards, the fights, the rules, the phone and what one can't tell.
- No number of the balance is changed before the game's page of `earned` is here (BRIEF 5.231).

## Open, in this order

1. New players by hand: two at a desk and one with a phone held sideways, then a second round of others. Done after two rounds that find
   nothing wrong and nothing they can't tell.
2. One large thing for somebody's tenth run. What speaks for each candidate is under "What surprised".
3. Two hints for the wiki on how long a train should be (what the seventh and the eighth carriage are worth): to be counted on today's rules
   before a line is written.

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
- A run starts the same way every time: Buck has six cards to bring in all, and each act has the same three riders.
- One fitting that draws a card for a Cinder made every number of the turn ahead unsure (`forecast.ts` `turnsOnTheDraw`). Whatever turns on
  what comes up spreads like that, so a new rule that hears a draw needs a look at the lever.
