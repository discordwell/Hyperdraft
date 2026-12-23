# Ponderous (`broadside`): where it stands, for whoever goes on with it

Written 2026-12-23 by the lead of this game. If the branch and this page disagree, the branch is right. The game stands on `broadside/main`, in `yard/games/broadside/`; its id, folder and saved runs keep the name `broadside`.

## What it is

The owner, 2026-12-23: "I do want the ponderous battleship [...] roguelike; I know it might be hard to do like a proper roguelike for this". The table game he named stays out of this repository: no name, ship, text, design or look of it.
A run is a campaign of three acts with one great ship that grows. The other side is a captain with a ship like hers, by the same rules, and he sees what you see. Whoever plans three turns ahead gets the guns to bear. Three measures stand above every other: she is ponderous (her swing comes a turn after the order, and her weight is a weapon), where one lies matters, and small ships and torpedoes go out and work by themselves.

Read, in this order, in `yard/games/broadside/`: `own.md` (his sentences and what follows from them), `reasons.md` (the one reason behind everything, which nobody in the game says), `duel.md` (the match), `cards.md`, `foes.md`, `names.md` (what a thing is called), then `play/grid/shadow/README.md` (the door between rules, page and players) and `play/run/README.md`.

## How to work on it

From `yard/games/broadside/play/`:

- `node grid/board/build.mjs grid/shadow` builds the fight and the run as one plain page, `grid/shadow/index.html`. `#match=match.headlong` opens it at one captain after the lessons.
- `node --test grid/shadow/test.mjs grid/shadow/foes.test.mjs grid/shadow/lessons.test.mjs grid/players/*.test.mjs run/*.test.mjs` runs every test, about a minute and a half.
- `node grid/shadow/open.check.mjs` opens the built page and plays into a fight.
- From `yard/`: `pnpm client:build --game broadside` builds what is hosted, and `node games/broadside/test/site.check.mjs [--phone] [--match] [--act N]` plays it as a person meets it. `--act N` sails a whole act by the strong player's advice.
- All numbers of the run stand in `play/run/table.mjs`, how heavy each captain is in `play/grid/shadow/tuning.mjs`, every color in `play/grid/pieces/palette.js`.
- `play/grid/shadow/count.mjs` counts matches and whole runs; what was found stands in `COUNTS.md` beside it.

## What was decided, and why

- **He orders first, in the open; only his swing is sealed.** So the page can say exactly what End turn does, and one thing stays to be guessed.
- **What reaches one side in one turn is added up, and armor takes the first of it.** Things have to arrive together. That is the whole reason to plan.
- **He is lighter than she and clever, never heavier and dull.** Two equal ships cost each other half their hull whatever either thinks, and no run was won.
- **Where he begins decides more than his hull.** Bow to bow at 14 spaces he is on her in turn three, and a swing takes two.
- **Bow against bow costs both one.** At three it was a trade she won against every lighter captain, and then nobody turned.
- **The picture never turns.** It used to, so that her bow lay to the right; a fresh player lost their bearings each time, and her swing, the great moment, was not seen as hers.
- **Whatever has a drawback can be refused, and all choices of an offer stand there at once.** Passing a card pays nothing. Both are the owner's.
- **A part is of use in any deck and is no card.** The owner: parts may have a drawback, but should not be "one-trick-combo-ponies". A few pairs that are simply strong are fine.
- **One sentence on a card, the whole rule when one points at it.**
- **Hard is set by whole runs, not by single fights.** The strong player has to win a third to a half of them. That player chooses cards by what each was measured to be worth; before he did, he lost and it looked like a wall.

## What is weak today

- Acts 2 and 3 are played by the counting player and by nobody else yet.
- No style is chosen. The steel of today is a stand-in; everything takes its colors from one file for that reason.
- Nobody has heard the sound or measured a phone.

# The toys before it

What follows was written on 2026-12-22 about the toys this game came out of. They stand in `yard/design/broadside/` and get no more work.

## What it is for

The owner, 2026-12-22: "I want to capture the feeling of being in command of something that's almost unimaginably huge, powerful, ponderous." That stands above every other wish.
Huge is comparison: people, boats and towns beside her. Powerful is a full side that takes a row away, never a small sum. Ponderous is an order given early that arrives late.
The world is played straight, with awe, and since the evening of 22 December it is medium-hard: `world-ship/bible.md`. The owner, that evening: "The enemies are a bit too goofy!", "the lamps and letterboxes and suchlike just don't fit", never dreams or light, nor what comes to mind first. So the lamps between the suns are gone. A planet has a ring of ice, a lane through it shuts unless something heavy enough goes along it, she is that something, and her guns are for the ice. She fights with a fortieth of the load, and every gauge goes to forty. The working title is SLOW AHEAD, the ship is the *Lengthsman*, what she loses is districts. The look and every name are our own; nothing of the company behind Battlefleet Gothic is used, in words or in shapes.

## What there is to play

Everything stands on `broadside/main`, in `yard/design/broadside/grid/`. Each toy is one built page, `<toy>/index.html`, and opens from the disk.

| Toy | In one line | Its rules |
|---|---|---|
| `fullside` | Squares. Five guns a side fire together; what a side wrecks it flies on through | [design](grid/full-side.md), `fullside/README.md` |
| `sixsides` | Hexes. She goes on by herself; the rows at the left are the futures you can still choose | [design](grid/six-sides.md), `sixsides/` |
| `shadow` | Squares without an edge. The black in front of her is where she will be; what cannot leave it is crushed | [design](grid/her-shadow.md), `shadow/` |

All three have the refresher, a voyage of three fights with one deck, three strong decks, two real ships, the first look at the start and a film at the end: the wall of ice she opens with everything she has (`grid/pieces/wall.js`, `cliff.js`, `gauges.js`, `heavens.js`).
The owner picks one, and the game moves onto it. In reserve is [The Narrows](grid/narrows/design.md), where the small ships are the game; it exists as a model with its players, without a page.
Not chosen: [The Long Side](grid/long-side.md).

Behind the address of a toy: `#fight` skips the refresher, `#look` is the first look, `#wall` the last film, `#speed` says what a picture costs, `?ship=dam` is the asleep ship.

## How to work on it

From `yard/design/broadside/`:

- `node grid/board/build.mjs grid/<toy>` builds a page. Build all four after a change to `grid/board/`, `grid/pieces/`, `grid/organ/` or `grid/her/`.
- `node --test grid/<folder>/test.mjs` runs the tests of a folder: orders, rules, board, lesson, players, fullside, sixsides, shadow.
- `node _bench/hand.mjs open|shot|click|drag|key|eval|errors|close <session> ...` is a hand on a page. It draws in software, a few pictures a second.
- `node grid/players/table.mjs grid/<toy>/proof.mjs` (Her Shadow: `grid/shadow/rules.mjs`) is the table of the test players: THREE looks three turns ahead, HIDE, TAIL, PARK and RUN are the dull ones, NOW looks at this turn only.
- `node grid/pieces/wall.check.mjs <toy>#wall` and `<toy>#look` hold the two films: nothing of the table on the stage, a changed window breaks nothing, and every shader compiles (the ice under the first lamp was missing for three hours, and nothing said so).
- On a merge, a conflict in a built `index.html` means nothing: take either and build again.

Shared by all three: `board/` (the table, the scene, the voyage, the refresher), `rules/`, `orders/`, `players/`, `pieces/` (small ships, crowd, the two films), `organ/` and `her/` (the two ships), `names/`.

## What was decided, and why

- **Whatever has a drawback can be refused, and all choices of one offer stand there at once.** The owner, 22 December. A part has its None as a card has.
- **A hit must have waited.** Any card that hits without having been loaded, aimed or held lets a player win who looks at this turn only. It was found in every toy: a torpedo, an anchor, fighters, a card for the wheel. The cure each time was the order before the need, or once a fight, never a smaller number.
- **Hard Over (Full Side) pays on the turn after she swings.** Paying while the wheel was over let the player of this turn win 41 of 100 hard fights; now 24, nearly all of them the two shorter ones (of the long two 2 and 0). Three turns ahead wins 88.
- **On Hard a perfect turn still costs something (Full Side).** A loaded gun used to stop a hit whole; a fresh player then won a whole voyage on Hard with every light she had, and more foes changed nothing. Now a loaded gun stops 1 of a hit, foes stand on both sides in the same turn, and 2 lights come back between fights, not 4. Three turns ahead brings home 43 of 100 voyages, two turns 3, one turn 1, this turn only none. Regular has none of the three.
- **The last one alone turns away (Full Side).** It says so, and the fight is won; not while it is astern (else nobody would touch the wheel) and not while one hit of it could sink her. Two fresh players in two toys had chased a last small ship for four turns with nothing to decide. In Six Sides the last two, if they are small, shoot once more and run.
- **A card one takes must do something in the very next fight.** A fresh player in Six Sides: "the starting cards did the work". So it is counted: how often the player who looks three turns ahead uses a card for its own words in the next fight, and what it gives in a whole voyage. What stood under one use a fight was made bolder or left out. In Six Sides a card is taken twice, and both lie in the first hand; there she loses 9 of 12 cards a fight, so cards that only count when a side fires are dead, and cards that do something when they are knocked out are alive.
- **On Hard in Six Sides one heavy ship comes from dead ahead and one from dead astern, some turns apart.** A fresh player won a whole voyage there with every light and never touched the wheel in the first fight. Now 3 of 306 fights won on Hard were won without the wheel. Three turns ahead brings home 49 of 100 voyages, one turn 13, this turn only none. Since 13:45 each fight asks something else: between two; three heavy ones before her, one side after the other; three in a row on one side; one on each flank at once.
- **A dull player must do what anybody does.** The first count said 1 of 100, because that player never turned when nobody was beside her and sat there until the time was up. Give it that one habit before you believe its number.
- **Her Shadow has no edge.** With one, hiding in a corner won 23 of 100; without, 6.
- **Passing a card pays nothing.** The owner: "adding a card that's kind of mid is a cost." The count for it: a deck half way through a run, real offers, and the middle card of each added. It should cost something in most offers. Six Sides stands at 55 to 65 of 100 offers, by a rough count.
- **One deck of three may eat anything** (Give It Back). That is a character and not a fault.
- **The first deck asks a question.** Twelve times the same card made every reward right.
- **Every way to move is earned, costs something of another kind, and is never needed to win.**
- **No film holds anybody up.** Any key or press ends it and does its work on the board.

## What is weak today

- Six Sides, on 198 Hard voyages: three turns ahead brings home 50 of 100, one turn 14, this turn only none. By plan: whole sides 62, the two others 44 each. Gun Drill asks for a full side now (74 of 100 voyages, 66 with no card). A fresh player still won with 9 of 12 lights by holding two of them in the first hand, so a card may soon come once and not twice; another lost two voyages by one light each. Earlier counts (49 of 100, Volunteers 31, the middle card) came from the narrow player and are void. Tools in `sixsides/count/`, times and widths in `sixsides/README.md`.
- **All counts of the players who look three turns ahead before 22 December 17:00 are too low.** They cut nine of ten plans, or all but ten boards, by how the board stands at once, and so never saw what a Hook or a Fighter does two turns later. With a wide player on the same rules: Full Side 47 to 75 of 100 Hard voyages, Six Sides 49 to 68, Her Shadow 40 to 64 (mended since, it is 44). Hard was brought down after that in Full Side (46) and Her Shadow (44) by one thing in each fight that has to be answered two turns early. Before you believe that a card does nothing, make the player twice as wide and see whether the number moves.
- Full Side on Hard: a Gun Barge lies ahead from the first turn, where she has no gun, and says when it fires (5 lights, no gun stops it); in the two long fights a Laden Freighter comes on the second side. Three turns ahead brings home 47 of 100 voyages, two turns 6. Size did it and not the shot: at size 5 the same Barge changed nothing.
- The offer in Full Side is a choice since 22 December 21:00: from the same second fight, with the same part, the plan's card wins 54 of 100 last fights, a wrong one 37, none 33. Two things did it: cards ask for their own kind and say so (Held Breath and Hard Over for each other, Bombers for other small ships, Grit for Trapdoors), and no card is offered twice (`fresh` in VOYAGE). A second copy of the card one has won 35, another of its plan 62. Weak: Fighters and Roll Call as a second card give nothing, Held Breath helps every deck. The tools are in `fullside/count/`.
- **Her Shadow has its road (23 December).** Seventeen fights are places, drawn as maps of letters in `grid/shadow/road.mjs`: a ridge no foe crosses and no shot passes until she or a full side breaks it, and water that lies open like her wake. All sixteen cards have a drilled form that does one new thing. A whole road to the first wall, on Hard: three turns ahead opens it on 87 of 100, two turns 59, this turn only 8, PARK none, and without a card three turns ahead opens 70. `node grid/shadow/count.mjs road`, `drill` and `sail` count fights, drilled cards and whole roads; `run/sailor.mjs` chooses at the stops for any toy. Nobody but the counting players has sailed it. It has eight cards for the offers and none of the old ones.
- Her Shadow: three turns ahead wins 48 of 100 Hard voyages with a part and 40 without, 480 voyages for each of three plans; this turn and the next shot 18 and 13. The three plans are even (46 to 50), the four parts nearly so (46 to 51), and whoever takes no card wins about 10 fewer. Three things did that on 22 December: an Icebreaker in the last fights that she cannot crush and that takes a full side; two of one card in an offer, one card from each plan; and parts that each do something no card does. The middle fights ask for something two turns early: a ferry's chain and a Depot Ship's ice come down where she would lie, and no card stops them. PARK wins no voyage. The Darken Ship order (Lights out, with 4 districts or fewer, once a fight) is worth about 25 of 100 last fights to whoever looks ahead: the foes must still get two spaces away in it, or waiting for it wins every one. Weak: the Winch is the best first card (48 against 27 without), a Deep Note works in one fight of four, and nobody has said yet whether a person feels the choice. The same rules gave 24 on one set of 130 voyages and 41 on another of 120, so count at least 400. The counting tool is `shadow/count.mjs`, and what each card and part does is in `shadow/README.md`.
- Nobody has listened to the sound.
- Cards carry a picture (`board/faces.js`, `pieces/cards.js`): each is a window onto its deed, drawn from the pieces of the board and not from files. They come in one by one in the first seconds. Full Side has all of them, the other two only what they share with it.
- `board/view.check.mjs` fails now and then on a busy machine, each time with another pair: labels are set apart only when the picture rests. It advises and holds nothing back.
- The board drew 224 thousand triangles for an afternoon, for her town was of true houses there; now 155, and a picture costs less than on the morning of 22 December (measured in software only, not on the owner's card since).
- Speed, measured once on the owner's own screen at double density: the board and a turn take the card 4 of 17 milliseconds, so there is room for much more of her. In the first lamp, from the first light on, the card said 40 and single pictures took 50: her shadow was painted twice a second there. That is mended and not measured on the card again.
- How large she looks, asked blind of people who had never seen her (three each, 2026-12-22): the instrument 3000 m at full sharpness, 2000 to 3000 from an arm's length, 1200 to 2000 on a page shrunk to less than half; the asleep ship 3000 to 4000, 2000 to 2500, 2400 to 3000. In the morning the instrument was 800, 600 to 800 and 600. Two things did it: a city with towers and small lit windows, and foes that are long ships and no longer look like small propeller planes. In Six Sides the camera now comes as near as the foes allow (she takes 31 to 41 % of the desk page, 22 before) and strangers say 1200 to 1500 m, 600 to 1000 before; `node board/view.check.mjs` proves on the page that every foe's number stays on its free part. The foes are still taken for shorter than they are.

## The run around the fights (since 22 December, 22:15)

- `world-ship/run.md` is the design, and it is decided: three roads, a chart that is dealt and wholly known, a wheel that answers one stop late on it too, districts at work as pay, one kind of stop for each thing that grows. `world-ship/first-stops.md` has twelve stops in full words. Every number stands in `yard/design/broadside/run/table.mjs`; the wiki's plan page will read the same table.
- The Harbor, the first road, plays from the desk to the first wall by the mouse, in the menu of each toy as "Sail the Harbor": `run/road.mjs` (the rules, plain JSON), `run/README.md` (what a toy brings, `ROAD`), `board/road.js` (the pages), `board/chart.js` (the chart).
- Full Side brings nine plain fights, four hard ones, the chain at the mouth as its last one, eight cards for each trade, twelve parts, and a drilled form of every card (`fullside/road.mjs`, `fullside/README.md`). Eleven of its fights begin with a boat that strikes first from where no gun reaches it: the Powder Boat hits, the Inspection Boat takes an order, the Water Boat shuts two guns. From the third stop on somebody more comes, from the sixth everybody is one size heavier. Her Shadow brings seventeen fights that are places, seventeen drilled cards, and loose ice that comes down on her: told two turns before, one price if she goes on, another if she swings. Six Sides brings the fewest fights of its own, and nobody works on it now.
- **Hard is set by what people lose, not by the counting players.** Three fresh players won the Harbor on Hard at the first try (12, 12 and 4 of 12 districts left) when the count said 69 and 87 of 100 for three turns ahead. So the cards and parts those people had at each stop are replayed in every fight that can stand there (`fullside/count/stops.mjs`): a plain fight from the third stop on should cost such a deck about 2 of 12, a hard one 4, the last one 5. Since then, three turns ahead: Full Side 42 of 100 roads (Give It Back only 25), Her Shadow 68, and 83 for a player who looks four turns ahead.
- `node grid/board/road.check.mjs <toy>` sails the built page through every kind of stop, desk and phone, and then random roads. It was written because one build broke at every stop that is not a fight and no test of the rules could see it. It holds a push back; a time-out on a busy machine is no fault, so run it again alone. Exit code 2 says that all of it was walked and something is cut off on a random road: that only advises.
- Roads two and three (the Cracks, the Last Mile) are designed in `run.md` and wait for the owner's pick.
- `run.md` stands above the old `run.md` of the closed game, which only the numbers of Spire are still read from.

## What comes next

1. What fresh players say of their voyages goes before anything new.
2. When the owner has picked, in this order: say so to the lead of the harness, who moves `yard/games/broadside/rules/` to `packages/run` with the ship's words taken out; nobody here touches that folder meanwhile. Then the new folder `yard/games/<id>/`, with `"rules": "own"` in its `game.json` and its colours in skin files.
3. From its first day every pool, chance, price and count of stops of the new game stands in one table, which the game and `wiki/plan.ts` both read: the wiki a run is planned from (`docs/yard/BRIEF.md` 5.103, `docs/yard/coordinators.md` of 2026-12-22, 08:20 and 09:01). That page never says what goes well with what.
4. Each kind of stop decides for itself whether you choose, are given or find, with the world's reason: a yard offers, a wreck gives what it had, a town asks. No "always one of three" by habit.
5. The title renders without a browser (nothing read from `window` or `document` while it renders, only in an effect), so that it stands after half a second: a still of her first, the 3D behind it.
6. A run: `run.md` holds what the closed game knew of its length, its coins and its aims.

The closed game before this one, Student Driver, is whole on `student-driver/main`. Nobody works on it.
