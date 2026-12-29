# Pokémon

The real card game with real, printed cards: what the picture prints is what the card does. Six decks of 60, one opponent, first to take six Prize cards.

| Piece | Where |
|---|---|
| Rules | `src/engine/pokemon_core.py`: plain data, `moves(g)`, `make(g, move)`, `copied()` |
| Cards | `src/cards/pokemon/printed/`: `cards.json` is what they print (made by `scripts/fetch_pokemon_cards.py`), `effects.py` what they do, `decks.py` the six lists and which printing each card is |
| Port and bots | `src/ai/pokemon/{port,facts,policy,value,think,bot,registry}.py`: `facts.py` is what the bot sees in a position. What it has learnt from its own matches: `policy.bin` (what a move is worth at a glance: Regular plays by that alone, and spends no card for nothing; Hard plays its best moves on), `value.bin` (what a position is worth), made by `scripts/pokemon_teach.py`. After a change of cards or lists both want a few rounds more |
| Measuring | `scripts/pokemon_lab.py`: deck against deck, bot against bot, one match move by move |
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

## The decks

| Deck | How it wins | Its ACE SPEC |
|---|---|---|
| **Charizard** (Fire) | Charizard ex brings three Fire Energy with it when it evolves and hits 30 harder for every Prize card the other side has taken. Falling behind makes it stronger, and Radiant Charizard cheaper, which is no ex and gets past a Mimikyu. Dusknoir falls to put 13 counters where they are wanted; Chi-Yu ends the other side's Stadium | Unfair Stamp |
| **Chien-Pao** (Water) | Baxcalibur puts any number of Water Energy down each turn, Chien-Pao ex finds them, and Hail Blade throws them for 60 each. It can Knock Out anything in one blow, and has to load again after it | Prime Catcher |
| **Miraidon** (Lightning) | Big Basics that need no evolving. Miraidon ex fills the Bench, Electric Generator charges it from the top of the deck, and Iron Thorns ex goes in front, where it silences the Abilities of Pokémon ex. Iron Hands ex takes a Prize card more than it should; Battle Cage keeps damage counters off the Bench | Prime Catcher |
| **Gardevoir** (Psychic) | Energy in the discard pile is its battery: Gardevoir ex attaches any number of them, at 20 damage each, to Pokémon that hit harder the more they are hurt. Mimikyu stands in front where only an ex attacks | Secret Box |
| **Dragapult** (Dragon) | Phantom Dive hits the front for 200 and puts six damage counters anywhere behind it, so that several fall at once later | Sparkling Crystal |
| **Festival** (Grass) | Small Pokémon worth one Prize card that attack twice while Festival Grounds is in play, each blow 20 for every Pokémon on the own Bench | Hyper Aroma |

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** decided early, after turn 8 of 12, in 21 ±6 of 100 by turn 4, and played on. Dragapult wins 58 ±7 and Gardevoir 40 ±7; Regular beats Hard in 35 ±6, with Festival in 51 ±15.
- **What the bot never thinks of is cut away by card names.** `options()` in `src/ai/pokemon/think.py` drops moves before the policy sees them, on both levels and in every play-on; `MAIN` in `facts.py` names the attack a Pokémon is built up to where that is not its strongest. A new card needs a look at both, or the bot plays it badly and the deck looks weak: Chien-Pao once counted 20 points too low for it.
- **Hard's Energy goes to whoever needs none when it is stalled and losing, and the cause is not in `weigh`.** All its play-ons are lost there, so every move is worth 0 and the policy's first thought decides. That policy does not know how to stall; it would have to be taught.
- **Dragapult plays two Dragapult ex and three Night Stretcher, not three and two.** With the third it won 64 of 100 against Festival, so 57 (500 matches).
- **For a first count of a list let the policy play alone:** `hard:deals=0` in `scripts/pokemon_lab.py`, 2,000 matches in 40 seconds compiled. For a single card it is a hint only, up to ten points off: prove a swap on Hard.
- **A question with one answer is answered by the table** (`Pokemon.only`), but three kinds stay questions on purpose: whatever lays a Pokémon on the Bench, since its Prize cards lie there from then on, "up to two", and everything before the first turn. Two of three new players had the match begin under their hands, and one of them lost the first turn to an "End turn" that stood where "Ready" had been (28 December).
- **What the table answers by itself has to be seen.** A card that nobody was asked about comes as a `look` beat with `sought`, the question it answers. Without it a second card stood in the hand and nobody knew where from.
- **A change to `only` ends the replay of matches that were begun before it.** They go on from their kept position and say "The game was updated"; a match of a player's list can then no longer be stood up at an earlier picture.
- **Charizard ex is a Darkness Pokémon, weak to Grass, in a deck of Fire Energy.** That is the printed card, and no slip.
- **A new card whose picture stands in a frame goes into `FRAMED` in `Ground.tsx`,** with how far across the Pokémon stands. One that is missing there is cut and laid out as a picture that fills the card.

**Tried, and did not work**

- More thinking for Hard: four times the deals 48 of 100, twice the first moves 51, four turns ahead 54 (76 to 120 matches).
- Weights fitted to who won, for a bot that adds up what lies on the table: 32 of 100 against the ones set by hand. What worked was a policy that learns from its own matches move by move (`pokemon_teach.py climb`).
- One Mimikyu for the third Dragapult ex: Festival came to 56, and Charizard fell to 35. One bad pairing for another.
- Mending Festival against Dragapult in Festival's own list: Precious Trolley 38, an Iono for a Nest Ball 38, two Iono 32, Fezandipiti ex for Arven 39, as served 36 (240 matches each). Its thin Bench of small Pokémon is what loses.
- A rule that keeps Regular from standing with an empty Bench: 47 of 100 against the bot without it (440 matches).
