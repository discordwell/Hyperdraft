# The card games: for whoever goes on

One hour of reading for a new lead with a fresh clone. What is true of one game stands on its own page (`docs/cards/<game>.md`; its last part says what was tried there), how a table is built in
`TABLE.md`, how a board is built and touched in `FRAME.md`, a visiting AI in `GUESTS.md`, ideas nobody asked for in `LATER.md`. This page holds what stands in none of them.
Keep it true as you go and push it every couple of hours: a machine may go at any time, the repository stays.

## Where it stands

Twelve games are live, each with Regular, Hard and a tutorial on its door, a wiki, sounds of its own, and a seat for a person's own AI (build 112 of 28 December 2026, `5695c56ffc`).
Work goes on the branch `cards/main`; `main` is what is deployed. The row on the front page has this order (`ORDER` in `frontend/src/shelf/cards.ts`):

| Game | id in the code | In one line | Weakest today |
|---|---|---|---|
| Kindling | `kindling` (page: `kin.md`) | feed small creatures until they are enormous; six candles | dead small creatures late in a match (`LATER.md`) |
| Pokémon | `pokemon` | the real card game, six decks, printed cards | Regular never beats a newcomer, Hard always did; decided after turn 8 of 12 |
| Cats | `cats` (rules: `cat_house`) | two houses, ten rounds, the winner takes both cats home | Princess Mayhem's trade decides many matches; the Shadow Cats win 40 of 100 |
| Nine Fires | `hearthstone` | nine heroes; you burn your own cards for mana | the Warrior, about 60 of 100 on both levels; the Shaman, 40 |
| Clankers | `clankers` | robots of welded parts; what falls off anybody may bolt on | 22 of 100 matches of Mirth end in one turn, a third of those by turn four |
| SCP: Subvert | `scp` | guards hide monsters, thieves steal them; two sides that differ | new players are burned out in round 4 before they know their hand is their life |
| Depths | `depths` | submarines; you cannot shoot what you cannot see | the Wolfpack: 20 of 100 matches end in one turn, and it wins 28 of 100 against Carrier |
| Finance | `finance` | traders on borrowed money, the bill comes at the end of the turn | on Hard Quick Money beats Old Money some 60 times in 100, on Regular Bear Raid The Deep End 66; the judge of a position is too sure of itself |
| Yu-Gi-Oh! | `yugioh` | five decks of about 2005; face-down cards ask their owner | Dragons: 43 to 45 of 100, and 3 to 4 of 10 cards in their hand cannot be played; Burn over Goat Control 61 ±2 on Regular, 46 ±4 on Hard |
| Minecraft | `minecraft` | two bases, three lanes, night and light | crowded lanes on small phones |
| Magic | `mtg` | eight tournament decks on the shared engine | Dimir: 72 of 100 over Azorius on Hard and 79 on Regular, 37 and 28 against Mono-Red |
| Draft | `draft` | four people, packs of a cube, then three matches | the card one wins is an eighth in the first hand, and whoever goes second discards one at once |

Nobody has heard the sounds or seen the games on a graphics card. Two rulings hold for all twelve and stand in no other page: **no kettle and no teapot** anywhere, nor
anything that looks like one; and **nothing out of a printed Magic, Pokémon or Yu-Gi-Oh! card goes into the repository**, not the painting, not a cut-out, not a photograph of a board that shows it (the server fetches them, the browser paints with them).

## What is open, in this order

The lead keeps this part.
<!-- hands -->
The round of 27 and 28 December 2026 is over; nothing is half done. **What to do first when there is work again:**

1. **New players, by hand: the second round.** Three a game who have seen nothing of it, two matches each (a desk on Regular, then Hard; one who reads the wiki first, Hard, then Regular; a phone held sideways), and a mender who mends while they play. It found far more than critics and tests ever did: some 700 points in one night, nearly all of them mended or answered. The players won 43 of 50 matches on Regular and 26 of 48 on Hard. The first round is through in all twelve games. A second one with other players and other decks is through in Cats and Clankers and half through in Depths; **the other nine still owe one**. A game is done when two rounds of new players find nothing wrong and nothing they cannot tell. The lists, with what became of each point: `hands/<game>.md`. Still open in them: the draft's P60 to P62 (an ability that may take its own card asks for it in a window its own button lies over; the page of the won cards does not say that a new one takes the place of the last; the cause and the way out are written there) and Nine Fires' P28. How a player gets a seat: `scripts/table/hands/README.md`; the only thing a player is given to read is `PAPER.md` beside it.
2. **The balance.** No page of numbers comes from outside for the card games; the lead decides, by the owner's rule (28 December 2026): "It's fun to hit big combos and chunk through enemies but you have to earn it", and never "one trick that's dominant". What is known: `count.md` (whole matches of all twelve games) and what players said, `hands/<game>.balance.md`. In this order:
   - Depths: the Wolfpack against Carrier was 28 ±12 of 100 and is 42 ±7 since 29 December; its weakest pairing is now Deep Strike (36 to 38 of 100 on Regular). Its turn that wins out of nothing asks for more since 28 December, and what was tried and left out stands in `depths.md`.
   - Clankers: Ethos can deal 15 and more in its second turn (4 of 120 hands), with nothing to answer it, since a program that finds nobody to hit still counts for the ones after it; then Mirth's early turns.
   - Nine Fires: the Warrior, about 60 of 100 on Hard, and 59 on Regular since a rule about melting was mended (52 before). One Stone Breaker less and a second Red Mask bring Regular to 49 and leave Hard where it is, so it was not done. Whoever changes his list deals the tutorial anew (`hands/hearthstone.balance.md`).
   - Cats: Princess Mayhem trading two places was the great round in 8 of the new players' 12 matches; in our own bots' matches she makes a third of the largest swings. See whether she is the one trick.
   - Pokémon: nothing lies between Regular and Hard, and a match is decided long before it ends.
   - Magic: the three uneven pairings.
3. **The road** (`ROAD.md`), one deck through six others, stands in Nine Fires alone, by the owner's word: the other games wait until he has said what he thinks of it. SCP's and Clankers' lie ready on `cards/road-scp` and `cards/road-clankers`. How hard it is has been counted there; on `cards/road-weaker` the first two decks one meets are weaker. That goes in when a new player loses twice before the third deck; the first one who walked it beat both.
4. **A large thing nobody has begun:** a look back at the turn that decided the match (`LATER.md`, at the top). Four menders named it, each by itself.

Nothing is begun because there is room for it.
<!-- /hands -->

<!-- six: kept by the lead of Depths, Finance, Yu-Gi-Oh!, Minecraft, Magic and the draft -->
## The six that were polished on 29 December 2026: Depths, Finance, Yu-Gi-Oh!, Minecraft, Magic, the draft

As it stood at 07:00 UTC; the round goes on.

- **The second round of new players is through** in all six (18 players; Finance and Depths won 5 of 6 matches, Magic and Minecraft 4, Yu-Gi-Oh! 2; the draft's runs ended 2-1, 2-1 and, on Hard, 3-0). Every point has an answer or stands in the game's list.
- **How polish is measured:** two people who have never seen a game film the nine moments one meets most, at a desk and on a phone held sideways, and mark them beside Hearthstone, Marvel Snap, Magic Arena, Runeterra and Balatro (`hands/looks.md`). A builder's own marks were a full step too high in every game: ask eyes that have not seen it. In the second look 12 of 90 moments of five games got a 3 (Minecraft was still being looked at).
- **What kept them from it, the same in all:** what matters most happens at the edge or under something; the effect comes before its cause (a number falls a third of a second before the blow); light and heavy are alike; on a sideways phone the names in the hand cannot be read. Look for these four first.
- **Tools made for it** (`scripts/table/lead/README.md`): `films.sh` films a game from the door to the next match in one command, `near_end.py` lays down a match one turn before it is won, `wander.py` plays at random and finds positions that cannot be drawn or never end (it found one in the draft that had hung matches for five days; a fault as rare as one in 300 matches takes 1,500 matches to be sure of), `node hear.mjs GAME --film` prints a match as it was heard.
- **Music:** all six have a piece of their own, notes in `games/<id>/music.ts`, the player shared (`FRAME.md`, "Music"). Nobody has listened yet: whatever an ear says goes before anything written here.
- **Balance:** the Wolfpack wins 42 ±3 of 100 against Carrier on Regular (25 before), Goat Control has a new list, a card won in the draft no longer costs one of the hand. Quick Money (Finance) and Dimir (Magic) were being counted.
- **Pictures:** 24 boats of Depths are painted anew as one fleet; the orders are on the branch `cards/asks-depths-boats`.
<!-- /six -->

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
| Does a deck end matches in one turn, out of a healthy life | `python scripts/table/one_turn.py ~/count depths`, after a count |
| What a changed rule or card does to one deck, same deals before and after | `python scripts/table/before_after.py hearthstone Warrior HEAD~20` |
| What whoever lost could have done a turn before (Clankers) | `python scripts/table/what_if.py`, its head says how |
| What a changed list does to a deck of Yu-Gi-Oh!, and which cards lie dead in the hand | `python scripts/table/duel_lists.py hard goat --change "+1 Metamorphosis, -1 Exiled Force"` |
| Is this bot better than that one, same deals, both seats | `python scripts/yardstick.py finance hard:nodes=200 hard` |
| Somebody new against a level: a model told only the position, the cards' words and its moves | `python scripts/table/newcomer.py pokemon --against hard --matches 4 --out ~/new` |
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
4. When it is up (`scripts/table/lead/own_words.py` tells), look there whether it stands and whether the matches that were open go on (`scripts/table/lead/goes_on.py`).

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
