# Pokémon

The real card game with real, printed cards: what the picture prints is what the card does. Six decks of 60, one opponent, first to take six Prize cards.

| Piece | Where |
|---|---|
| Rules | `src/engine/pokemon_core.py`: plain data, `moves(g)`, `make(g, move)`, `copied()` |
| Cards | `src/cards/pokemon/printed/`: `cards.json` is what they print (made by `scripts/fetch_pokemon_cards.py`), `effects.py` what they do, `decks.py` the six lists and which printing each card is |
| Port and bots | `src/ai/pokemon/{port,facts,policy,value,think,bot,registry}.py`: `facts.py` is what the bot sees in a position. What it has learnt from its own matches: `policy.bin` (what a move is worth at a glance: Regular plays by that alone, and spends no card for nothing; Hard plays its best moves on), `value.bin` (what a position is worth), made by `scripts/pokemon_teach.py`. After a change of cards or lists both want a few rounds more |
| Measuring | `scripts/pokemon_lab.py`: deck against deck, bot against bot, one match move by move |
| Seat at the table | `src/table/games/pokemon.py` |
| Board | `frontend/src/table/games/pokemon/`: `index.tsx` the court, `Mon.tsx` a Pokémon with its attacks, `Hand.tsx`, `Asked.tsx` questions and the spread of a searched deck, `Fx.tsx` blows, `beat.ts` how each beat is shown, `scenes.tsx` the place each Stadium makes |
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
- **The place** changes with the Stadium in play.
- **A move's steps** come as `beats`: flips, cards taken, damage, Knock Outs, Prize cards. `beat.ts` gives each its picture and time.

## The decks

| Deck | How it wins | Its ACE SPEC |
|---|---|---|
| **Charizard** (Fire) | Charizard ex brings three Fire Energy with it when it evolves and hits 30 harder for every Prize card the other side has taken. Falling behind makes it stronger. Dusknoir falls to put 13 counters where they are wanted; Chi-Yu ends the other side's Stadium | Unfair Stamp |
| **Chien-Pao** (Water) | Baxcalibur puts any number of Water Energy down each turn, Chien-Pao ex finds them, and Hail Blade throws them for 60 each. It can Knock Out anything in one blow, and has to load again after it | Prime Catcher |
| **Miraidon** (Lightning) | Big Basics that need no evolving. Miraidon ex fills the Bench, Electric Generator charges it from the top of the deck, and Iron Thorns ex goes in front, where it silences the Abilities of Pokémon ex. Iron Hands ex takes a Prize card more than it should; Battle Cage keeps damage counters off the Bench | Prime Catcher |
| **Gardevoir** (Psychic) | Energy in the discard pile is its battery: Gardevoir ex attaches any number of them, at 20 damage each, to Pokémon that hit harder the more they are hurt. Mimikyu stands in front where only an ex attacks | Secret Box |
| **Dragapult** (Dragon) | Phantom Dive hits the front for 200 and puts six damage counters anywhere behind it, so that several fall at once later | Sparkling Crystal |
| **Festival** (Grass) | Small Pokémon worth one Prize card that attack twice while Festival Grounds is in play, each blow 20 for every Pokémon on the own Bench | Hyper Aroma |
