# The card games: for whoever goes on

One hour of reading for a new lead with a fresh clone. What is true of one game stands on its own page (`docs/cards/<game>.md`; its last part says what was tried there), how a table is built in
`TABLE.md`, how a board is built and touched in `FRAME.md`, a visiting AI in `GUESTS.md`, ideas nobody asked for in `LATER.md`. This page holds what stands in none of them.
Keep it true as you go and push it every couple of hours: a machine may go at any time, the repository stays.

## Where it stands

Twelve games are live, each with Regular, Hard and a tutorial on its door, a wiki, sounds of its own, and a seat for a person's own AI (build of 25 December 2026, `8a518fc864`).
Work goes on the branch `cards/main`; `main` is what is deployed. The row on the front page has this order (`ORDER` in `frontend/src/shelf/cards.ts`):

| Game | id in the code | In one line | Weakest today |
|---|---|---|---|
| Kindling | `kindling` (page: `kin.md`) | feed small creatures until they are enormous; six candles | one pairing 64 to 36 on Hard |
| Pokémon | `pokemon` | the real card game, six decks, printed cards | Hard plays a stalled match poorly |
| Cats | `cats` (rules: `cat_house`) | two houses, ten rounds, the winner takes both cats home | on Regular the Shadow Cats win 38 of 100 |
| Nine Fires | `hearthstone` | nine heroes; you burn your own cards for mana | Priest 40 and Shaman 42 on Hard |
| Clankers | `clankers` | robots of welded parts; what falls off anybody may bolt on | Mirth can win in one attack on turn four |
| SCP: Subvert | `scp` | guards hide monsters, thieves steal them; two sides that differ | on Regular the Corridor 35 against the Red Rite, an old count |
| Depths | `depths` | submarines; you cannot shoot what you cannot see | small shapes under the numbers on a phone |
| Finance | `finance` | traders on borrowed money, the bill comes at the end of the turn | Bear Raid 34 and 37 in two pairings on Hard |
| Yu-Gi-Oh! | `yugioh` | five decks of about 2005; face-down cards ask their owner | Burn against Goat Control, 37 on Hard and 68 on Regular |
| Minecraft | `minecraft` | two bases, three lanes, night and light | crowded lanes on small phones |
| Magic | `mtg` | eight tournament decks on the shared engine | 15 of 28 pairings beyond 60 to 40 |
| Draft | `draft` | four people, packs of a cube, then three matches | Spells beats Ninjas 64 |

Nobody has heard the sounds or seen the games on a graphics card. Two rulings hold for all twelve and stand in no other page: **no kettle and no teapot** anywhere, nor
anything that looks like one; and **nothing out of a printed Magic, Pokémon or Yu-Gi-Oh! card goes into the repository**, not the painting, not a cut-out, not a photograph of a board that shows it (the server fetches them, the browser paints with them).

## What is open, in this order

The lead keeps this part.
<!-- hands -->
Begun on 27 December 2026, as it stands at 01:30 on the 28th (builds 104 to 106 live, 107 and 108 up):
1. **New players, by hand.** Three a game who have seen nothing of it, two matches each (a desk on Regular, then Hard; one who reads the wiki first, Hard, then Regular; a phone held sideways). What is wrong or cannot be told is mended while they play. The first round is on in all twelve games and over in Cats; then a second one with other players, for each game as soon as its first list is mended. The lists: `docs/cards/hands/<game>.md`. How a player gets a seat: `scripts/table/hands/README.md`; the only thing a player is given to read: `PAPER.md` beside it.
2. **The road**, the one large thing for the whole shelf, because a card game here was the same two ready decks on the tenth evening: one deck through six others, whom to meet is chosen each time, and out of every beaten deck come up to three cards for three of one's own; the decks one meets grow the same way; two losses end it. It stands in Nine Fires (how a game joins: `ROAD.md`; `src/table/road.py`, `src/server/routes/road.py`, `src/ai/hearthstone/road.json`, `frontend/src/table/road/`). A game joins by its `Way`: its decks as lists, how many of a card a deck may hold, a card's face, and what a card is worth (`scripts/table/road_learn.py`). Next: Kindling, Clankers and SCP, each by whoever mends that game; the others when the first new player and the owner have said what they think of it.
3. **The count of whole matches is done** (`count.md`: all twelve side by side, what not to trust, how it is made again). What most needs a hand: Depths (31 of 100 matches of the Wolfpack end in one turn that takes 15 or more of 25 hull, and playing well pays little), then Pokémon (decided after turn 8 of 12), then Magic (three pairings of 28 surely beyond 60 to 40). **No number of the balance is changed before the owner's page for it has come**; hands never judge how hard or how even a game is.
4. Done when two rounds of new players find nothing wrong and nothing they cannot tell. Nothing is begun because there is room for it.
<!-- /hands -->

## What was tried and did not work

Shares are wins of 100 with their 95% margin. What was tried in one game stands at the end of that game's page.

**The computer's play**
- Guessing hidden cards better: a Hard that sees every hidden card wins only 47 to 62 against ours in Clankers, Depths, SCP, Yu-Gi-Oh! and Magic. There is little to win.
- More thinking for Hard: four to eight times the tries won 48 to 52 in Nine Fires, SCP, Kindling, Pokémon, Yu-Gi-Oh! and the draft. Only Cats still gains (57 with four times the looks), and Cats is the one game that is not compiled.
- A judge of positions fitted on who won: it foretells the winner better and plays no better, or worse (Nine Fires 47 and 38, Clankers 41 to 49, Depths' net 49, Yu-Gi-Oh! 49). Let a new one play the old one before it goes in.
- Counting whole matches to prove a small mend of the computer's choices: eight such counts came out between 49 and 52, with margins of 2 to 5. Count how often the choice differs, and play both choices on from those moments.

**The decks**
- Changing one card at a time, 45 matches a trial: 1,583 matches in Finance and nothing found. What works: every match tries many changes at once, a fit says what each is worth, then the whole new list is proved on fresh deals (branch `saved/cards-labs`, `coordinator/reports/even/`, `fit.py` first).
- Believing the matches a change was picked by: Pokémon's best swap stood at 56.8 with them and at 55.0 ± 5.7 on fresh deals alone.
- Counting decks with a quicker Hard: 10 to 20 points off in Nine Fires, Cats, SCP, Clankers, Depths and Yu-Gi-Oh!. Only Finance (`hard:tries=60`) and Kindling have a quick one that gives Hard's table.
- One card for a pairing that is uneven in opposite ways on the two strengths (Burn against Goat Control, SCP's Corridor on Regular): what helps one hurts the other.
- Evening the decks before the computer's play is finished: Nine Fires, Depths and SCP had to be counted anew after Hard got stronger. The decks come last.
- A pairing counted from one seat: Minecraft's Builder won 71 of 100 against the Dominion so (55 matches), 58 ± 12 from both seats.

**The page**
- A strip of words over the card one takes up, on a phone: two critics asked for it, the ruling is an icon and its number, explained under a held finger.
- The held card drawn at 12 pictures a second to save work: it reads as a stutter, and moving it costs next to nothing.
- Filtering a painting into stained glass: faces are ruined. A pane keeps its figure whole; the lead runs round it and only the ground is cut.
- Boards laid out as flat dashboards: they lost all seven comparisons.

**The way of working**
- Many tests: about 16,000 on the server's side became 1,900: most of them said again what the code beside them says. Write one for a real bug, a ruling or a promise of the game, and see it red once (`docs/yard/TESTS.md` on `yard-trunk`).
- Twelve builders on eight cores: load 25 to 40, page tests time out and pass alone, a measured time says nothing. Six builders, three heavy things at a time, and one browser each is what such a machine carries.
- One critic's round after another: fourteen of them passed over a fault that lay in all twelve games (a door opened by its address). Three new players at the seat met it within the hour.

## How a game is counted and played by program

From the repository's root. `scripts/table/lead/README.md` says what a fresh machine needs, and lists the lead's own tools.

| What | Command |
|---|---|
| Which deck wins, who begins, cards never played (a minute; more with `--seconds`) | `python scripts/yardstick.py finance hard` |
| How whole matches go on both levels: how even, how early they are decided, how often a card is played, whether a turn can go on for ever | `python scripts/table/count.py hearthstone --seconds 900` |
| Is this bot better than that one, same deals, both seats | `python scripts/yardstick.py finance hard:nodes=200 hard` |
| A visiting AI against Hard, through the door a person's AI uses | `python scripts/table/ai_series.py hearthstone --matches 6 --at http://127.0.0.1:8400` |
| This tree built as the site has it, rules compiled, served on a port | `scripts/table/lead/serve.sh 8400` |
| A whole match through the page with a real pointer, and what a person would trip over | `node scripts/table/lead/play.mjs cats phone 8400` |
| A new player at a page, press by press | `scripts/table/hands/README.md`: a server, `seat.sh`, an agent with `PAPER.md` |
| The match a player stood in, at that picture | `python scripts/table/hands/stand.py cats cats-desk 41` |
| Is every door whole on the page | `SERVER=http://127.0.0.1:8400 node scripts/shelf/doors.mjs` |
| Did a change leave the rules as they were | `python scripts/engine/same_games.py record before.json`, the change, again, then `compare` |

The rules run four times as fast when compiled, and Hard thinks by the clock: play against a build of `serve.sh`, or it is weaker than on the site. New players and test programs never go to the live site.

**What the repository cannot make again:** Kindling's `worths.json`, the second step of Depths' `judge.json`, SCP's three nets and the weights in Minecraft's bot were fitted by scripts that lie only on the branch
`saved/cards-labs`, in `coordinator/reports/next/kept/<game>/`, with the counting programs of the other games. A changed rule or card leaves these files behind.

## How a build goes up

1. Work lands with `scripts/table/lead/land.sh`. For a build join `main` too, then `scripts/table/lead/check.sh`: the type check and every page test, every server test, the rules compiled as the image has them, the doors, and a match through the page for each game changed.
2. If `src/server` changed, somebody who did not write it looks at the change for ways in. If a board was drawn anew, its picture on the front page is taken again (`node scripts/shelf/shoot.mjs --stale`).
3. Name one full commit of `cards/main`, with what a player will notice in at most seven plain points and what is weak. Nobody pushes `main`: the deploy merges it and puts it up minutes later.
4. When it is up, look there whether it stands and whether the matches that were open go on (`scripts/table/lead/goes_on.py`).

**The deploy refuses** a build that conflicts with `main`; that has lost more than 30 names in quotes from `src/cards` (cards or not: once it was the few words under each cat); or where one of
`tests/server/test_client_pages.py`, `test_no_agents_for_visitors.py` and `test_deck_ids.py` fails or is gone (it runs them by name). A card that leaves a deck stays in the code: matches that hold it need it, and only its owner deletes cards.

**Open matches live through it:** the position lies beside the moves (`TABLE.md`, rule 13), the page takes one step, "The game was updated". It fails when the disk has under 2 GB free (no positions are written then), and once failed because the compiled and the plain form wrote the fields in another order; `tests/table/forms.py` writes in one form and reads in the other.

## What surprised us

**The compiled rules** (mypyc, `scripts/compile_cores.py`) break where plain Python does not, in the middle of a match. `scripts/table/lead/kinds.py` finds most of it:
- `x = [None] * n` or `got = ()` without a type: the compiler holds that nothing else is ever in it. Say `got: tuple = ()`. The same for a name used for two kinds of thing, and for a field read again after `= None` in the same function.
- A list handed to a function that asks for a tuple throws. `vars(x)` and `__slots__` are not there: `names_of(type(x))` in `src/table/keep.py`. A class whose constructor needs arguments needs a `copy()`.
- A core whose files the `Dockerfile` does not copy into its stage `cores` threw all compiled files away, and nothing said so: Hard was four times slower for an hour and a half. `src.engine.hearthstone_core.__file__` has to end in `.so`.

**The page**
- The order of the style files hung on the way one came in: opened by its address, a game got the shared styles after its own, and every tie went the wrong way, in all twelve. The build stops now if they leave the first file; look at a door by its address **and** from the front page.
- A door's picture also stands small in the wiki, without the rest of the door round it: one wiki was an empty page for two hours with every test green.
- When its drawing process has died twice, Chrome gives no WebGL for two minutes. Ask again later.
- happy-dom lets go of a `MutationObserver` at the next collection of memory (`frontend/src/test/setup.ts` holds them), and its pages have no layout: what is cut off is seen only in a real browser.
- A test player that presses before the page has shown the other side's move looks like a fault of the game. Of the faults a script reports first ask whether a slow machine explains them.

- Something that goes away under a finger as another thing comes up: the same touch presses the new one. A press belongs to what was there when it began (`pressedAt` in the frame), and that is tried on a phone.
- A mend in the shared frame, tried only in the game it was made for, took the deck pictures off ten other doors for an hour. Whoever changes the frame opens all twelve doors.

**The machine**
- A Python tool without a first line `#!/usr/bin/env python3` is read by the shell, whose `import` is a program that photographs the screen: it held the screen for twenty minutes, and no new browser could draw.
- Counting whole matches with Python's collector switched off takes gigabytes (Magic: 7.5 in one match). `src/ai/core/uncollected.py` holds it back as the site does, and a match stays under 200 MB.
- What a waiting script takes for "live" has to be a sentence only the new build has: the page's own file also changes with the build before it, and with every other game on the site.
- A Python file changed twice within a second runs from its old bytecode: a planted fault looks green. Give each run a fresh `PYTHONPYCACHEPREFIX`.
- In a clone made with `--filter`, `git log -S` or `-G` fetches every file there ever was and fills the disk.
- Two files that differ only in case are one file on a Mac: `node frontend/names.mjs` refuses them.
- A `timeout` round vitest leaves its helpers running, and four of them grew to 14 GB. End what you started by its number, never by a name everybody uses.
- A bash script that is running must not be edited in place: write a new file and move it over.
- A Python test that reads the client's files fails in the image, which has none: `client_source(...)` from `tests/client.py` skips there.
