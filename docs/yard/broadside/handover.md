# Broadside: where it stands, for whoever goes on with it

Written 2026-12-22 by the lead of this game. If the branch and this page disagree, the branch is right.

## What it is for

The owner, 2026-12-22: "I want to capture the feeling of being in command of something that's almost unimaginably huge, powerful, ponderous." That stands above every other wish.
Huge is comparison: people, boats and towns beside her. Powerful is a full side that takes a row away, never a small sum. Ponderous is an order given early that arrives late.
The world is played straight, with awe: `world-ship/bible.md`. The working name is LAMPLIGHTER. The look and every name are our own; nothing of the company behind Battlefleet Gothic is used, in words or in shapes.

## What there is to play

Everything stands on `broadside/main`, in `yard/design/broadside/grid/`. Each toy is one built page, `<toy>/index.html`, and opens from the disk.

| Toy | In one line | Its rules |
|---|---|---|
| `fullside` | Squares. Five guns a side fire together; what a side wrecks it flies on through | [design](grid/full-side.md), `fullside/README.md` |
| `sixsides` | Hexes. She goes on by herself; the rows at the left are the futures you can still choose | [design](grid/six-sides.md), `sixsides/` |
| `shadow` | Squares without an edge. The black in front of her is where she will be; what cannot leave it is crushed | [design](grid/her-shadow.md), `shadow/` |

All three have the refresher, a voyage of three fights with one deck, three strong decks, two real ships, the first look at the start and the first lamp at the end.
The owner picks one, and the game moves onto it. In reserve is [The Narrows](grid/narrows/design.md), where the small ships are the game; it exists as a model with its players, without a page.
Not chosen: [The Long Side](grid/long-side.md).

Behind the address of a toy: `#fight` skips the refresher, `#look` is the first look, `#dawn` the first lamp, `#speed` says what a picture costs, `?ship=dam` is the asleep ship.

## How to work on it

From `yard/design/broadside/`:

- `node grid/board/build.mjs grid/<toy>` builds a page. Build all four after a change to `grid/board/`, `grid/pieces/`, `grid/organ/` or `grid/her/`.
- `node --test grid/<folder>/test.mjs` runs the tests of a folder: orders, rules, board, lesson, players, fullside, sixsides, shadow.
- `node _bench/hand.mjs open|shot|click|drag|key|eval|errors|close <session> ...` is a hand on a page. It draws in software, a few pictures a second.
- `node grid/players/table.mjs grid/<toy>/proof.mjs` (Her Shadow: `grid/shadow/rules.mjs`) is the table of the test players: THREE looks three turns ahead, HIDE, TAIL, PARK and RUN are the dull ones, NOW looks at this turn only.
- `node grid/pieces/dawn.check.mjs <toy>` and `<toy>#look` hold the two films: nothing of the table on the stage, and a changed window breaks nothing.
- On a merge, a conflict in a built `index.html` means nothing: take either and build again.

Shared by all three: `board/` (the table, the scene, the voyage, the refresher), `rules/`, `orders/`, `players/`, `pieces/` (small ships, crowd, the two films), `organ/` and `her/` (the two ships), `names/`.

## What was decided, and why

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

- Six Sides: two copies of a card come and nothing leaves the deck. The middle card of an offer still costs nothing for All on One Side (0 of 100 offers; it is worth 8 fights of 100), so there a card is taken without a thought; the other two plans are to be counted again with as many fights. Gun Drill is good in every deck (63 of 100 voyages come home, 46 with no card), Volunteers brings fewer home than taking nothing (31). Three turns ahead brings home 49 of 100 Hard voyages, one turn 13, this turn only none, and the three plans are equal. The tools are in `sixsides/count/`, what each question takes is in `sixsides/README.md`.
- **All counts of the players who look three turns ahead before 22 December 17:00 are too low.** They cut nine of ten plans, or all but ten boards, by how the board stands at once, and so never saw what a Hook or a Fighter does two turns later. With a wide player on the same rules: Full Side 47 to 75 of 100 Hard voyages, Six Sides 49 to 68, Her Shadow 40 to 64 (mended since, it is 44). So Hard is too easy in all three (the bar is a third to a half), and what a card is worth has to be counted again. Before you believe that a card does nothing, make the player twice as wide and see whether the number moves.
- Full Side: which card one takes hardly shows yet: three turns ahead brings home 47 of 100 Hard voyages with cards of a plan, 48 with any card, 21 with none. So the offer is no choice; that is being worked on. Of the ten cards Bombers give most (+20) and Held Breath nothing (+2). The tools are in `fullside/count/`.
- Full Side on Hard: the strongest player still wins the first fight with every light in 13 of 100, one who looks a turn ahead loses it in 45, and no person has played it yet. Its cards were counted before Hard changed; Shutters, Tugs and Fighters are worth more now.
- Her Shadow: three turns ahead wins 44 of 100 voyages with a part and 36 without, this turn and the next shot 18 and 16, on 200 fresh voyages each. That is after the middle fights began to ask for something two turns early: a ferry's chain and a Depot Ship's ice come down where she would lie, and no card stops them. PARK wins 28 of 100 or fewer in every hard fight; the older counts of it are of a player that turned the wheel blindly. With 4 lights or fewer she can put them out, once a fight: the foes must still get two spaces away in it, or waiting for it wins every last fight. A player twice as wide wins about 5 more of the last fights. The counting tool is `shadow/count.mjs`, and what each card and part does is in `shadow/README.md`.
- Nobody has listened to the sound.
- The board draws 223 thousand triangles since her town is of true houses there too, 121 before; without a graphics card a picture takes two to three times as long. Not measured on the owner's.
- Speed, measured once on the owner's own screen at double density: the board and a turn take the card 4 of 17 milliseconds, so there is room for much more of her. In the first lamp, from the first light on, the card says 40 and single pictures take 50: something there is heavy.
- How large she looks, asked blind of people who had never seen her (three each, 2026-12-22): the instrument 3000 m at full sharpness, 2000 to 3000 from an arm's length, 1200 to 2000 on a page shrunk to less than half; the asleep ship 3000 to 4000, 2000 to 2500, 2400 to 3000. In the morning the instrument was 800, 600 to 800 and 600. Two things did it: a city with towers and small lit windows, and foes that are long ships and no longer look like small propeller planes. In Six Sides the camera now comes as near as the foes allow (she takes 31 to 41 % of the desk page, 22 before) and strangers say 1200 to 1500 m, 600 to 1000 before; `node board/view.check.mjs` proves on the page that every foe's number stays on its free part. The foes are still taken for shorter than they are.

## What comes next

1. What fresh players say of their voyages goes before anything new.
2. When the owner has picked, in this order: say so to the lead of the harness, who moves `yard/games/broadside/rules/` to `packages/run` with the ship's words taken out; nobody here touches that folder meanwhile. Then the new folder `yard/games/<id>/`, with `"rules": "own"` in its `game.json` and its colours in skin files.
3. From its first day every pool, chance, price and count of stops of the new game stands in one table, which the game and `wiki/plan.ts` both read: the wiki a run is planned from (`docs/yard/BRIEF.md` 5.103, `docs/yard/coordinators.md` of 2026-12-22, 08:20 and 09:01). That page never says what goes well with what.
4. Each kind of stop decides for itself whether you choose, are given or find, with the world's reason: a yard offers, a wreck gives what it had, a town asks. No "always one of three" by habit.
5. The title renders without a browser (nothing read from `window` or `document` while it renders, only in an effect), so that it stands after half a second: a still of her first, the 3D behind it.
6. A run: `run.md` holds what the closed game knew of its length, its coins and its aims.

The closed game before this one, Student Driver, is whole on `student-driver/main`. Nobody works on it.
