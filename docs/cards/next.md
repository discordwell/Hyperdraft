# The card games: for whoever goes on

One hour of reading for a new lead with a fresh clone. What is true of one game stands on its own page (`docs/cards/<game>.md`; its last part says what was tried there), how a table is built in
`TABLE.md`, how a board is built and touched in `FRAME.md`, a visiting AI in `GUESTS.md`, ideas nobody asked for in `LATER.md`. This page holds what stands in none of them.
Keep it true as you go and push it every couple of hours: a machine may go at any time, the repository stays.

## Where it stands

Twelve games are live, each with Regular, Hard and a tutorial on its door, a wiki, sounds of its own, and a seat for a person's own AI (as of the last build of 29 December 2026; the commit that is live is the head of `main`).
Work goes on the branch `cards/main`; `main` is what is deployed. The row on the front page has this order (`ORDER` in `frontend/src/shelf/cards.ts`):

| Game | id in the code | In one line | Weakest today |
|---|---|---|---|
| Kindling | `kindling` (page: `kin.md`) | feed small creatures until they are enormous; six candles | the Old Orchard, 62 of 100 on Regular and the weakest on Hard; the first turn on a phone, many small signs at once |
| Pokémon | `pokemon` | the real card game, six decks, printed cards | newcomers win 81 of 100 on Regular and 58 on Hard (before Hard chose its deck); Festival loses to Dragapult |
| Cats | `cats` (rules: `cat_house`) | two houses, ten rounds, the winner takes both cats home | Princess Mayhem's trade in the last round undoes a lead of twenty; the Shadow Cats win 58 of 100 in Hard's hands |
| Nine Fires | `hearthstone` | nine heroes; you burn your own cards for mana | Priest and Druid in a newcomer's hands, 4 of 48 won on Hard each; the Warrior, about 59 of 100 between the bots |
| Clankers | `clankers` | robots of welded parts; what falls off anybody may bolt on | whoever begins has it much easier with Ethos, Mirth and Bulwark; on Regular Mirth's crowd stands and does not come |
| SCP: Subvert | `scp` | guards hide monsters, thieves steal them; two sides that differ | the computer is a weak thief: newcomers win 88 of 100 as guards on Regular |
| Depths | `depths` | submarines; you cannot shoot what you cannot see | the Wolfpack against Deep Strike, 36 to 38 of 100 on Regular; a full sea on an upright phone |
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
**The round of 29 December 2026 polished six games: Kindling, Pokémon, Cats, Nine Fires, Clankers, SCP: Subvert.** 60 new players sat at them, press by press, in five or six rounds a game, and wrote down 680 points; what each met and what became of it stands in `hands/<game>.md`. 103 paintings came in (blows, doors, windows, endings, places). Nothing is half done. What is left, the most worth first in each game:

- **Clankers**: Hard does not see a blow that comes partly out of the other hand; the mend waits on `cards/why-hard-clankers` (250d2451b1) with a test, and is not in because the level is right (`clankers.md`). Whoever begins has it much easier with Ethos, Mirth and Bulwark. The signs were made anew at the end of the round (52 little pictures became 12, the first hand says in words what each card does); the pair that sat before them asked for the meaning of one sign, where the pair before had asked for thirteen; on Regular Mirth stands with twenty robots and sends one at a time (`clankers.md`).
- **Pokémon**: A press meant for "Play" ended a turn with an attack still open, for "End turn" stands in the same place: let it ask once there, and try that with somebody new. Choosing from the deck on a phone: small cards, smaller still in the tutorial. The die on Hard's button (the other side brings a deck that answers yours) was understood by neither of the two who first met it: since then a die lies in the place of the other deck, and beside it stands which deck comes on Regular and which two may come on Hard. No new player has seen that yet. A match is no longer lost long before it ends: of 480 against Hard it is decided after turn 9 of 12 at the median and 38 of 100 stay open to the last turn; of the lost ones 17 of 100 are lost by turn 4. What is left there is the knock-out before one stands (13 of those 35 ended with nobody left; Festival most): Festival has four Nest Balls and two Bug Catching Sets since then (alone after its first turn in 4.9 of 100 instead of 6.0), a small help. On Hard Dragapult beats it 67 to 73 of 100, whatever was tried in its list.
- **SCP: Subvert**: Hard's guards count on thieves who burn themselves out, and rightly: newcomers do in 39 of 100 matches (a trial that made them expect careful thieves won nothing, `scp.md`). A hand of ten and more on a phone held sideways lies very close together. The count on the last page is that of the strength one has just played, and nothing says so there (all games). The first thing to mend is Regular as a thief: newcomers win 88 of 100 against it as guards, and it loses a quarter of its lost matches by burning itself out. The second is Hard as a guard with The Long Corridor and The Second Chance (newcomers beat them in 35 of 64, the Black Files and the Night Shift in 11 of 64); its 102 lost matches lie on `cards/school`.
- **Cats**: New players have sat for one round only at the larger table on a phone held sideways. In Hard's hands the Shadow Cats win 58 ±4 of 100, by The Shadow Loaf (with Pillow Princess in her place 40): taking her out goes too far, something between is wanted (`cats.md`). Princess Mayhem the Fourth still turns whole matches in the last round: the last phone player led 28 to 8 on Hard and lost 18 to 20 by her trade in round 10, after her rule of 29 December (`cats.md`, `hands/cats.balance.md`). A trade in round 10 leaves nobody an answer; that is the first thing to look at in this game.
- **Kindling**: The Old Orchard, 62 of 100 on Regular and the weakest on Hard: Regular cannot answer its first large tree (Grandroot). Four sets of changes were counted and none held on fresh deals without hurting Hard (`kin.md`). It wants a Regular that brings a tree down, not another card. "Turn 4 cost you the most" needs a quicker search there first (35 to 160 s a match, `LATER.md`). Drinking, stinging and "felled" count only for the blow at the creature in front: a rule nobody has decided on purpose. About nine kinds of card ask "Feed or Play" with two seals since the end of the round, a touch more for each such feeding; the one new player who met them answered without trouble. The weakest moment is the first turn on a phone: many small numbers and signs at once. On a phone one has to guess whose shadows stand over the bench.
- **Nine Fires**: A full board on a phone held sideways hides most of the country behind the window. Taking a card with one press of the mouse ("Choose it") would change five other games (`hands/frame.md`). Priest and Druid: newcomers win 4 of 48 with each on Hard, Hard in their seat 21 and 24; no one reason is found; peculiar to the two is that newcomers hit the hero half to two thirds as often as Hard (with Rogue, Warlock and Shaman there is no such gap) and lose slowly, a little every turn. The two guides say so since 29 December.

**What to do first when there is work again:** (1) Cats, Princess Mayhem in the last round, for she can still undo a lead of twenty when nobody has a round left to answer. (2) SCP, the computer as a thief on Regular, then Hard's guards with two of their four decks. (3) Kindling's Old Orchard, by a Regular that can bring a tree down. (4) What is open for the frame all twelve share (`hands/frame.md`). (5) New players again, two a game: how one gets a seat stands in `scripts/table/hands/README.md`, and the only thing a player is given to read is `PAPER.md` beside it. For every change of balance the owner's rule holds (28 December 2026): "It's fun to hit big combos and chunk through enemies but you have to earn it", and never "one trick that's dominant".

**The levels, measured by somebody who does not know the game** (the school, branch `cards/school`: a model without memory, whole matches, every deck, both seats). This is the only measure that foretold anything: our stand-in program and a model at the bare door had both promised that a new Regular in Pokémon was stronger, and on the same 120 deals newcomers won 96 against it and 97 against the old one.

| Game | Regular, won of 100 | Hard, won of 100 | |
|---|---|---|---|
| Nine Fires | 67 ±6 (216) | 28 ±4 (432) | right as it is; a better value of a stone for the bots is known and left out for that reason (`hearthstone.md`) |
| Pokémon | 81 ±7 (120) | 58 ±4 (480) | Hard brings a deck that answers yours since 29 December (decided by the coordinator), worth about 9; no rule is changed for it |
| Clankers | 62 ±8 (144) | 32 ±6 (240) | right as it is; whoever begins wins 40 of 100 against Hard, whoever sits second 23; a mend of Hard's look for danger is known and left out (`clankers.md`) |
| Cats | 59 ±6 (240) | 26 ±6 (239) | since 29 December, a step easier than before (52 and 20 on the same deals), and one more such step short of the wish; `LEVELS` in `src/ai/cat_house/bot.py` is the one line to turn (`cats.md`) |
| SCP: Subvert | 78 ±7 (128) | 40 ±6 (256) | as thieves 69 and 36, right; as guards 88 and 44: the computer is a weak thief, on Regular most (`scp.md`) |
| Kindling | not measured | not measured | the lead's new players won 10 of 11 matches on Regular and 5 of 10 on Hard in rounds two to six, too few to say anything |

The aim is about 2 of 3 on Regular and 1 of 3 on Hard; it is a wish and no law (decided by the coordinator, 29 December 2026).

**"Turn 4 cost you the most"** (`src/table/dearest.py`, `docs/cards/hearthstone.md`): after a lost match one line names the turn, and a press plays it again both ways. On in Nine Fires (of 275 lost matches of newcomers a turn is named in 100; it is the dearest in 90, that or one within 5 wins of 100 in 97, worth nothing in 2; 26 more, better only in next turn's mana, wait until that number is lit, `LATER.md`) and Cats (named after 40 of 182 lost matches, right in 39; before the end of the round it had been 118, but in half of them "Better" ended with a lower score and no better couch, and a player who pressed it could not see what was better: now a round is named only where one sees it; the 45 that fell silent for a lower score were right all the same, with Hard on both sides they win 50 of 100 for 21, so what they want is a sentence that says what is kept for later, `LATER.md`). Each game has a table of its own, held against whole matches: a judge that checks itself said 94 of 100 and was right in 78. On in Yu-Gi-Oh! too, by the same rule: named after 52 of 188 lost matches, the dearest in 47, that or one within 5 in 49, worth nothing in 3. Too slow in this form for Kindling (and there only 26 of 30 within 5), SCP, Clankers, Magic and Minecraft until their search is quicker; Finance and Depths want a night of counting. Of three people who had the line before them one pressed it, twice, did what it had shown and won the match after each time (but so did all who lost and had not pressed it: whether it makes better players nobody has shown); most people look for the reason in "What happened", so it stands there as well now, and nobody has met it there yet. A fourth, in Cats, pressed it and could not see what was better; that is what the rule above comes from.

**Decided by the coordinator, 29 December 2026; the owner has not seen the questions:** a hand that is being chosen may be read, a table in a fight is seen (`FRAME.md`); a sentence that teaches one pull goes once it has been done; Pokémon's Hard brings a deck that answers yours, and no Prize card fewer.

**Open for the owner or for later:** nobody has heard one of the sounds; nothing was seen on a graphics card or a real phone; the old Pokémon pages outside the table (deck builder, gatherer) were not gone through for the printed game's marks as the table was (`pokemon.md`); in Nine Fires taking a card back loses up to five stones, is about even at six and seven, and wins from eight on (+11 ±8 of 100 over all nine decks, 67 turns; the price of the card makes no difference one could be sure of; `docs/school/data/nine-fires-taken-back.jsonl` on `cards/school`); guide and hints say so.

**Known since before and still open:** the draft's P60 to P62 (`hands/draft.md`), Depths' Deep Strike (36 to 38 of 100 on Regular, `depths.md`). Nine Fires' Warrior, about 59 of 100 between the bots on both levels by an older count (`hands/hearthstone.balance.md`; whoever changes his list deals the tutorial anew). The road (`ROAD.md`) stands in Nine Fires alone, by the owner's word; SCP's and Clankers' lie ready on `cards/road-scp` and `cards/road-clankers`.

**What this round taught about the work:**
- New players find what critics and tests do not, and the fifth round still found faults that cost a match. But from the fourth on most points are signs nobody explains: take signs away, do not explain them.
- What a preview calls sure has to be so in every deal, not in three that agree by luck (Kindling, Pokémon and "You win" were wrong so within one night).
- A count that says "right in 112 of 118" says nothing about what somebody sees: ask of each what it looks like when it is pressed, before it goes out.
- A sign that promises must be tried: a test that carries out what stands over every cell and door found two false promises after the players had found one.
- A count of 64 matches is a hope: three mends that looked good on so few were nothing on fresh deals.
- Whoever makes a level weaker looks for what is measured by it: "Round 7 cost you the most" played its whole matches by Regular, and has a player of its own now (`yardstick`).
- Whoever changes a bot or a list runs `tests/table/test_lessons.py`: Pokémon's tutorial had become a match that whoever followed it lost.
- Names of movements in a style sheet are shared by the whole page: the later wins (`frontend/src/table/sheets.test.ts` knows it).
- A finger is only simulated here, in Chromium: nobody has pulled a card on an iPhone in Safari. What only page tests had shown was once called mended and was not (`scripts/table/lead/finger.mjs` asks a real browser now).
- Several builders on one machine: let `tsc` and `vitest` wait for one another, or it runs out of memory.
<!-- /hands -->

<!-- six: kept by the lead of Depths, Finance, Yu-Gi-Oh!, Minecraft, Magic and the draft -->
## The six that were polished on 29 December 2026: Depths, Finance, Yu-Gi-Oh!, Minecraft, Magic, the draft

The round is over; nothing is half done. The last build of it is `fff7538736`.

- **The second round of new players is through** in all six (18 players; Finance and Depths won 5 of 6 matches, Magic and Minecraft 4, Yu-Gi-Oh! 2; the draft's runs ended 2-1, 2-1 and, on Hard, 3-0). Every point has an answer or a line for later in `hands/<game>.md`.
- **How polish is measured:** two people who have never seen a game film the nine moments one meets most, at a desk and on a phone held sideways, and mark them beside Hearthstone, Marvel Snap, Magic Arena, Runeterra and Balatro (`hands/looks.md`). In the last look 71 of 108 moments got a 3, and what kept the others from it was mended after it, unseen by new eyes. A builder's own marks were a full step too high in every game.
- **Weakest now, over all six:** a card taken up and played (a 3 in 1 of 12 looks), then their turn (4 of 12). Yu-Gi-Oh! has the most room left, 7 of its 18.
- **What a hurried mend costs:** the two worst faults of the day were made that day. A number that was to show sooner was taken off a hull twice; a first hand that was to be read stood over a lit "End turn", and one press threw the first turn away. Both were found by eyes that did not know what had changed, within two hours. At the very end six new players looked for a quarter of an hour only for what was broken, and found four presses more that cost a turn: do that before every last build (a brief for it: play three matches, press the big button early and twice, hold every number against the match, write down only what is broken). After a change to what one presses or counts by, press it and hold it against the match in a browser before a build is named.
- **Decided by the coordinator, 29 December 2026:** a hand one chooses from may be read, a table in a fight is seen, a sentence that teaches one pull goes once it has been done (`FRAME.md`). The big button says Begin while a first hand lies open (`looksAtHand`).
- **Tools made for it** (`scripts/table/lead/README.md`): `films.sh` films a game from the door to the next match in one command, `near_end.py` lays down a match one turn before it is won, `wander.py` plays at random and finds positions that cannot be drawn or never end (it found one in the draft that had hung matches for five days; a fault as rare as one in 300 matches takes 1,500 matches to be sure of), `node hear.mjs GAME --film` prints a match as it was heard.
- **Music:** all six have a piece of their own, notes in `games/<id>/music.ts`, the player shared (`FRAME.md`, "Music"). Nobody has listened yet: whatever an ear says goes before anything written here.
- **Balance** (Finance and Yu-Gi-Oh! counted by two people, each on deals of their own): the Wolfpack wins 42 ±3 of 100 against Carrier on Regular (25 before). Quick Money ends a match out of nothing by its fourth turn in 0.5 of 100 on Regular (3.2 before) and 2 to 4 on Hard (8 to 9 before), and is about as strong as it was. Goat Control sits with a dead card in 23 of 100 card-turns on Regular (28 before). A card won in the draft no longer costs one of the hand.
- **Magic's three uneven pairings were left:** Dimir wins 72 of 100 over Azorius on Hard and 79 on Regular, 66 and 68 over Golgari, 37 and 28 against Mono-Red (400 matches a number). A new list evened the first on Hard and not on Regular; it was the fourth attempt, and what was tried stands in `mtg.md`.
- **Open:** Quick Money over Old Money on Hard, about 60 of 100; Bear Raid over The Deep End on Regular, 64 to 66; Burn over Goat Control on Regular, 61 to 63; `scripts/table/duel_learn.py` has not been run since Goat Control's list changed; Minecraft has 48 matches counted, too few to touch it.
- **Small and known:** in Minecraft's "What happened" the last blow may say 3 to 1 where the match says 3 to 0; Finance's last page gives one Trader what two of the same name took together; in Yu-Gi-Oh! a face-down monster pulled up shows nowhere to go.
- **Waits for a person:** an ear for the music and the sounds, and a look at Minecraft on a real graphics card (what moves in ten seconds, whether the land darkens at night).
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
