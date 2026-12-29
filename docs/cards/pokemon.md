# Pokémon

The real card game with real, printed cards: what the picture prints is what the card does. Six decks of 60, one opponent, first to take six Prize cards.

| Piece | Where |
|---|---|
| Rules | `src/engine/pokemon_core.py`: plain data, `moves(g)`, `make(g, move)`, `copied()` |
| Cards | `src/cards/pokemon/printed/`: `cards.json` is what they print (made by `scripts/fetch_pokemon_cards.py`), `effects.py` what they do, `decks.py` the six lists and which printing each card is |
| Port and bots | `src/ai/pokemon/{port,facts,policy,value,think,bot,registry}.py`: `facts.py` is what the bot sees in a position. What it has learnt from its own matches: `policy.bin` (what a move is worth at a glance: both levels look closer at the moves it likes best), `value.bin` (what a position is worth), made by `scripts/pokemon_teach.py`. After a change of cards or lists both want a few rounds more |
| Measuring | `scripts/pokemon_lab.py`: deck against deck, bot against bot, one match move by move. `scripts/pokemon_newcomer.py`: a program that stands in for a new player (`newcomer` in the lab). `scripts/table/newcomer.py pokemon --against hard`: a language model that is told the position and its moves and nothing else |
| Seat at the table | `src/table/games/pokemon.py` |
| Board | `frontend/src/table/games/pokemon/`: `index.tsx` the court, `Mon.tsx` a Pokémon with its attacks, `Hand.tsx`, `Asked.tsx` questions and the spread of a searched deck, `scenes.tsx` the place each Stadium makes |
| What moves on it | `Meets.tsx` the two of the door, `Toss.tsx` the coin, `Turn.tsx` the turn goes over, `arrive.ts` and `Lands.tsx` whatever comes to the court (Energy, Tools, Pokémon, a card that is used up), `Evolve.tsx`, `strikes.ts` every attack by its name, `Fx.tsx` blows and Prize cards, `Breaks.tsx` a Knock Out, `beat.ts` how each beat is shown and for how long, `Ending.tsx` the last page, `places.ts` its paintings |
| Wiki | `src/wiki/pokemon.py`: rules, words, cards, decks. Its words are the board's (`terms.ts`); a test holds the two together |
| What an AI at the table reads | `src/table/guides/pokemon/`: `game.md` and one page a deck |
| Pictures | `/api/pic/pokemon/<card>?w=640`: the scan, fetched the first time it is asked for and kept on the server. None is in the repository |

## The rules

**Winning.** Knock Out a Pokémon and take a Prize card; a Pokémon **ex** gives two. You win when your six are taken, when the other side has no Pokémon left in play, or when it cannot draw at the start of its turn.

**The table.** One Pokémon stands in the Active Spot and fights. Up to five wait on the Bench. Six Prize cards lie face down.

**Beginning.** The winner of a coin flip goes first or second. Each side draws seven and puts one or more Basic Pokémon down, face down until both are ready. A hand with no Basic is shown and dealt again, and the other side draws one more card for it.

**A turn.** Draw a card. Then, in any order and as often as the cards allow:

- put Basic Pokémon on the Bench;
- evolve a Pokémon that has been in play since before this turn (once a turn each);
- attach **one** Energy;
- play Items and Tools, **one** Supporter and **one** Stadium;
- use Abilities;
- retreat **once**: discard the Energy it costs and send in another.

Then attack, which ends the turn. Whoever goes first can neither attack nor play a Supporter on the first turn, and nobody evolves on their own first turn.

**Damage.** An attack needs its Energy on the Pokémon; it is not spent unless the card says so. A Pokémon weak to the attacker's type takes double, a resistant one 30 less, and both count only in the Active Spot. Damage stays until something heals it. Damage counters that are *put* on a Pokémon are never changed by anything.

**Conditions** (Active Spot only; moving to the Bench or evolving clears them): Asleep and Paralyzed can neither attack nor retreat, Confused may hit itself for 30, Poisoned loses 10 and Burned 20 between turns.

**One of a kind.** Each deck has one ACE SPEC card, a card so strong that a deck may hold only one.

## What a turn asks of you

- **What attacks, and with what.** One Energy a turn is the clock of the game; every deck has its own way round it.
- **Which of theirs to hit.** Boss's Orders, Counter Catcher and Prime Catcher bring a Benched Pokémon to the front. Two Prize cards for a wounded ex on the Bench may be worth more than the Pokémon that threatens you.
- **What to throw away.** Ultra Ball, Earthen Vessel and Secret Box are paid with cards from the hand. For Gardevoir the discard pile is where Energy belongs; for the others it is lost until a Super Rod.
- **When to use the one Supporter.** Draw, search, or pull somebody forward: only one of them this turn.
- **What stands in front when you are done.** The other side attacks next.

## How the board shows it

`board(game, seat)` in `src/table/games/pokemon.py` holds every fact; the board draws from nothing else.

- **An attack is a plate on the card.** Rest on it to see what it leaves; a click aims it, a second click (on it or on the other Active) strikes; or pull it across. Pulled to the own Bench, the Pokémon retreats. A bead with a dashed edge is the Energy that is missing.
- **What an attack leaves** stands beside the old number, struck out. What a coin or a choice still decides stands after it with a question mark (`now` and `now_most` in the board, `useLeft` in `Mon.tsx`).
- **Energy** lies on the card as beads. A dashed ring is the place for the one you may still attach.
- **Four signs by the hand** are what a turn allows once: Energy, Supporter, Stadium, retreat. A used one goes grey.
- **A search** spreads the deck in groups, with what fits lit. A deck of five cards or fewer turns its number red.
- **A card they play** is laid at the foot of the court, over your idle hand: nobody who stands there is covered. Your own works in the middle, where you let it go.
- **An attack with the body** stops at the near third of whom it hits (`acted` in `strikes.ts`: 1 is that far), so that the number stands on the victim.
- **A Knock Out** cracks the card at the contact and breaks it along the same cracks 0.3 s later, in the way of the attack's element (`WAYS` in `Breaks.tsx`); one worth two Prize cards harder.
- **The place** changes with the Stadium in play.
- **A move's steps** come as `beats`: flips, cards taken, damage, Knock Outs, Prize cards. `beat.ts` gives each its picture and time.

## What is ours and what is theirs

The cards are the printed ones, and nothing off a card or of the printed game stands in the repository or is drawn on the page beside them. Everything drawn was gone through with that eye on 29 December 2026.

- **Changed, because it was somebody else's mark:** the match won (a Poké Ball, now the gold star of our card back) and lost (the same star, dull and cracked); the coin's heads side (a ring, a small ring and a line through both; now the star, light on dark, while tails is dark on light, so that they are told apart small and without colours); the middle of the court (now a plain ring); Fire Blast and Combustion Blast (a flame with five arms; now a ball of fire that bursts); the card back; the places of the Stadiums (no windmill over timbered houses, no street of stalls with a gate, no cage, no blue court under a cliff).
- **Kept:** the ten signs of the Energies. They are our own drawings of the same motifs in the same colours (flame, drop, leaf, bolt, eye, moon, fist, hexagon, claws, star), for a player matches them with the signs in the printed costs, and no card can be read without them.
- **Kept:** the orange discs for damage counters, which many games have; the yellow rim round the picture of an older card, which only continues the card's own edge while the picture loads.
- **Never ours to begin with:** the signs of the Special Conditions, the person, the flag and the arrows, KO, the Prize signs, the attacks, the meadow, the halls of the last page.
- **For a new picture:** lay the printed card beside it before it is ordered. If somebody who knows the cards would call it by its name, it is too near.

## The decks

**Hard answers your deck.** Where nobody has chosen the other deck, Hard takes one of the two that do best against yours, by the toss (`ANSWERS` in `src/cards/pokemon/printed/decks.py`); until somebody chooses, a face-down card with a die stands in the other side's place, and beside it what each strength brings. A deck somebody chose stays, a rematch keeps the pairing, Regular knows nothing of it. Decided by the coordinator on 29 December 2026; the owner has not seen the question.

| Deck | How it wins | Its ACE SPEC |
|---|---|---|
| **Charizard** (Fire) | Charizard ex brings three Fire Energy with it when it evolves and hits 30 harder for every Prize card the other side has taken. Falling behind makes it stronger, and Radiant Charizard cheaper, which is no ex and gets past a Mimikyu. Dusknoir falls to put 13 counters where they are wanted; Chi-Yu ends the other side's Stadium | Unfair Stamp |
| **Chien-Pao** (Water) | Baxcalibur puts any number of Water Energy down each turn, Chien-Pao ex finds them, and Hail Blade throws them for 60 each. It can Knock Out anything in one blow, and has to load again after it | Prime Catcher |
| **Miraidon** (Lightning) | Big Basics that need no evolving. Miraidon ex fills the Bench, Electric Generator charges it from the top of the deck, and Iron Thorns ex goes in front, where it silences the Abilities of Pokémon ex. Iron Hands ex takes a Prize card more than it should; Battle Cage keeps damage counters off the Bench | Prime Catcher |
| **Gardevoir** (Psychic) | Energy in the discard pile is its battery: Gardevoir ex attaches any number of them, at 20 damage each, to Pokémon that hit harder the more they are hurt. Mimikyu stands in front where only an ex attacks | Secret Box |
| **Dragapult** (Dragon) | Phantom Dive hits the front for 200 and puts six damage counters anywhere behind it, so that several fall at once later | Sparkling Crystal |
| **Festival** (Grass) | Small Pokémon worth one Prize card that attack twice while Festival Grounds is in play, each blow 20 for every Pokémon on the own Bench | Hyper Aroma |

## For whoever builds on

- **The two levels (29 December 2026).** Meant is that a newcomer who knows card games wins Regular two times in three and Hard one time in three. Regular (`EFFORTS` in `bot.py`) looks at four moves in six deals, to the end of its own turn, and is easier by two things a simple player does: it fights whoever stands in front (`front`), and what it lays down or looks for is nearly the best and not always the best (`ease`). It keeps its attack, the larger Knock Out and its wins, so a choice that costs it more than 40 of 100 comes 0.2 times a match and not once as before (19 and 18 matches, each choice weighed in 40 deals). Hard is as it was.
- **What says so:** a program that plans its own turn by what lies on the table (`newcomer:tries=40,sense=0.9,reply=1`) wins 60 ±3 of 100 against Regular (938) and 32 ±4 against Hard (454); before, 55 ±4 and 35 ±5. Regular beats Hard in 27 ±4 (391). How strong the program is was chosen so that Hard comes out near one in three, so trust the distance between the levels and not the two shares: beside newcomers on the same pairings it is some 15 points too weak (35 ±7 of 208 where they won 60 of 119). New players at the page have won 3 of 4 on Regular and 1 of 4 on Hard, all before this change.
- **Newcomers themselves (29 December 2026):** Sonnet without a memory, all six decks against the other five, both seats, on the state of `601f286900`: Regular 97 of 120 won (81 ±7); Hard 278 of 480 (58 ±4; the first 120 alone, the same deals as Regular's, gave 60, and were unkind ones). On those 120 Regular gives 31 ±10 more, about the distance that is meant, and both levels are too easy. Going over each match and keeping notes helped nobody (57 ±6 of 240). Deck by deck on Hard, of 80: Charizard 53, Gardevoir 51, Chien-Pao 48, Dragapult 45, Festival 43, Miraidon 38. On half of these deals our own Hard, in the newcomer's seat, won 49 ±6 and the newcomers 59: they know the printed cards, so somebody who does not will win less. **When a match is decided** (never below 90 of 100 again for the later winner): against Hard after turn 9 of 12 at the median, 12 ±3 of 100 by turn 4, 38 ±4 open to the last turn; of the 202 lost ones 17 ±5 by turn 4, and 13 of those 35 ended with nobody left, Festival most (9 of its 37). The coordinator took the shares for a wish and no law (29 December 2026; the owner has not been asked) and left it at that but for the deck Hard brings.
- **Neither the model nor the program foretells what newcomers win.** A stronger Regular (no `front`, `ease` 0.1) took the model from 22 of 23 to 18 of 24 and the program from 60 ±3 to 52 ±4, and newcomers won 96 of 120 against it and 97 of the same 120 against today's. It did not go in. Whoever sets a level next asks newcomers, on the same deals, and takes the other two only to throw candidates out.
- **What is left for Hard costs no thinking:** the deck the other side brings where the player leaves it open. The two best answers on Hard, in shares of 100 (150 to 272 matches each, ±6 to 8): to Charizard Chien-Pao 64 and Festival 61; to Chien-Pao Miraidon 55 and Festival 48 (the next, Dragapult, 45); to Dragapult Miraidon 58 and Chien-Pao 55; to Festival Dragapult 73 and Miraidon 63; to Gardevoir Charizard 63 and Chien-Pao 57; to Miraidon Charizard 58 and Gardevoir 53. That is 59 on average, and newcomers' 58 would become about 49 (nobody has counted it). Who begins is no lever: beginning wins 54 of 100 between two Hards, it is worth something to every deck, and the bots begin whenever they may.
- **A search that finds nothing** is passed over on both levels (`think.finds_nothing`, `Bot.in_vain`), by what the side knows: once it has looked through its deck it knows its Prize cards. Hard had attacked with Evolution though the only card that fitted lay among them. It costs neither level anything (Hard 52 ±5 against the Hard before, Regular 51 ±4).
- **The dial, should Regular turn out too easy or too hard for people:** the program's share against it was 45 with neither of the two, 54 with `front` alone, 50 and 53 with `ease` alone at 0.1 and 0.2, 58 to 62 with both as they are. More `ease` than 0.3 changes nothing (61 at 0.5).
- **A strong model at a bare door is no newcomer:** opus, told only the position, the cards' words and its moves, won 20 of 24 against the Regular of 28 December and 19 of 24 against Hard. For it there was nothing between the two.
- **Counted in whole matches (29 December 2026, 386 against 405 before the change of the lists):** 4 of 100 end because somebody has nobody left (11 before). The decks stand between 42 and 54, each ±9. A match is still decided early: after turn 9 of 12 (8 of 13), in 20 ±6 of 100 by turn 4 (18 ±5), and then played on for four turns. Whoever takes the first Prize card wins 65 of 100, before and after, and whoever is two behind after turn 6 wins about one in ten. The cards for whoever is behind are in the lists and are played: of the turns in which they are held and one is behind, Counter Catcher in 44 of 100, Unfair Stamp in 72, Iono in 32 (6 when ahead).
- **Basics decide whether there is a match at all.** Dragapult had six, dealt anew in 46 of 100 opening hands, and lost 12 of 100 matches with nobody left. Its two Latias ex are there for that, and for the front: with one on the Bench every Basic retreats for nothing.
- **Mimikyu is a wall for a deck whose attackers are all ex.** Against Charizard it stood for five of Charizard's turns in a row, with less than 50 damage possible, in 18 of 100 matches on Hard. Radiant Charizard, which is no ex, makes that 12, and 35 instead of 44 for three turns. A card that opens it wider has not been found.
- **A first hand with one Basic (29 December 2026).** Of eight matches that newcomers lost by turn 4 on Regular, five ended with nobody left, and four of those began with one Basic and no card that surely finds another, three of them with Festival, whose Bug Catching Set looks at seven cards and may find none. Regular had pulled nobody up in any of the eight. So Festival has four Nest Balls and two Bug Catching Sets, for two and four: it stands alone after its own first turn in 4.9 of 100 matches and not in 6.0 (some 3,500 deals each), and wins as before (Hard +1 ±6 on the same 265 deals, Regular 47 for 48 of 1,200). Four Nest Balls for a Boss's Orders and a Black Belt's Training help more (3.8), but then it beats Charizard in 70 ±6.
- **Festival is behind on Hard:** Dragapult beats it in 67 ±6 of 100 (219), Miraidon in 63 ±6 (218). It was so with the lists of 28 December too (65 ±8, 159 matches), and it does not hang on Dragapult's list: with one Latias ex less 69, with a Munkidori for it 66, with a Nest Ball for a Night Stretcher 65. Without its Fezandipiti ex Festival fares worse still (76).
- **What the bot never thinks of is cut away by card names.** `options()` in `src/ai/pokemon/think.py` drops moves before the policy sees them, on both levels and in every play-on; `MAIN` in `facts.py` names the attack a Pokémon is built up to where that is not its strongest. A new card needs a look at both, or the bot plays it badly and the deck looks weak: Chien-Pao once counted 20 points too low for it.
- **Hard's Energy goes to whoever needs none when it is stalled and losing, and the cause is not in `weigh`.** All its play-ons are lost there, so every move is worth 0 and the policy's first thought decides. That policy does not know how to stall; it would have to be taught.
- **Dragapult plays two Dragapult ex and three Night Stretcher, not three and two.** With the third it won 64 of 100 against Festival, so 57 (500 matches, 28 December).
- **For a first count of a list let the policy play alone:** `hard:deals=0` in `scripts/pokemon_lab.py`, 2,000 matches in 40 seconds compiled. For a single card it is a hint only, up to ten points off: prove a swap on Hard.
- **A question with one answer is answered by the table** (`Pokemon.only`), but three kinds stay questions on purpose: whatever lays a Pokémon on the Bench, since its Prize cards lie there from then on, "up to two", and everything before the first turn. Two of three new players had the match begin under their hands, and one of them lost the first turn to an "End turn" that stood where "Ready" had been (28 December).
- **What the table answers by itself has to be seen.** A card that nobody was asked about comes as a `look` beat with `sought`, the question it answers. Without it a second card stood in the hand and nobody knew where from.
- **A change to `only` ends the replay of matches that were begun before it.** They go on from their kept position and say "The game was updated"; a match of a player's list can then no longer be stood up at an earlier picture.
- **Charizard ex is a Darkness Pokémon, weak to Grass, in a deck of Fire Energy.** That is the printed card, and no slip.
- **A new card whose picture stands in a frame goes into `FRAMED` in `Ground.tsx`,** with how far across the Pokémon stands. One that is missing there is cut and laid out as a picture that fills the card.

**Tried, and did not work**

- More thinking for Hard: four times the deals 48 of 100, twice the first moves 51, four turns ahead 54 (76 to 120 matches); three times the deals, twelve first moves and four turns ahead together 53 ±5 (352) for three times the time.
- A Hard that plans whole turns: sixty ways through the turn drawn from the policy, the best of them played on in the same deals again and again, against the best first move. 53 ±3 of 100 (1,464 matches) for three times the time, and with 150 ways no better (50 ±8). It is not in the code.
- A policy that can hold more than a sum of facts: 24 hidden numbers that the facts add up to, and a weight for each of them in every mark, learnt by `climb` from the served one (fourteen rounds, some 350,000 matches). At a glance 52 to 56 of 100 against the served policy (six counts of 180 to 750 matches), inside Hard 48 ±9 (131) and 46 ±6 (272). A better glance does not make a better Hard. It is not in the code.
- One Prize card fewer for Hard to take (5 for 6), measured on the same deals and never built: 73 for 63 of 100 against the program (worth 10 ±8, 204 deals), 58 for 53 against Hard (5 ±14, 79). Matches were a turn shorter, and Charizard ex, Radiant Charizard and Ursaluna, which count from six, stood one step higher from the first turn. Decided by the coordinator, 29 December 2026: "the rules of a game people know stay as they know them, on every level".
- Play-ons in which no turn ends while a Knock Out worth more lies one step off (send in, pull up): 51 ±7 at a glance, 48 ±8 on Hard (143).
- Teaching the policy what Hard chose wherever it had to think (48,000 choices): 50 ±3 at a glance against the policy before. Five more rounds of `climb` on the final lists (200,000 matches): 51 ±4, and one tested position was played worse. The policy has learnt what it can hold; a new card is learnt that way, and then only its own rows are worth taking over.
- Weights fitted to who won, for a bot that adds up what lies on the table: 32 of 100 against the ones set by hand. What worked was a policy that learns from its own matches move by move (`pokemon_teach.py climb`).
- One Mimikyu for the third Dragapult ex: Festival came to 56, and Charizard fell to 35. One bad pairing for another.
- Mending Festival against Dragapult in Festival's own list: Precious Trolley 38, an Iono for a Nest Ball 38, two Iono 32, Fezandipiti ex for Arven 39, as served 36 (240 matches each). Its thin Bench of small Pokémon is what loses.
- Dragapult with a Latias ex and a Fezandipiti ex: nobody left in 1 of 100, and too strong on Hard (61 ±7, 192 matches of two such lists).
- For Charizard, by the policy alone: a third Nest Ball, a second Charmeleon, a third Duskull, a tenth Energy, a third Boss's Orders, none better than the list it has. Chi-Yu for the Counter Catcher: 45 ±6 on Hard, 53 ±8 without.
- A rule that keeps Regular from standing with an empty Bench: 47 of 100 against the bot without it (440 matches).
