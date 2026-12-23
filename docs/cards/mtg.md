# Magic at the table

Magic: The Gathering for two, one game, with eight decks from tournaments. 20 life each; you lose at 0, or when you must draw from an empty library. The cards do what they print. Whoever starts does not draw on the first turn. You may throw back an opening hand for a new seven, and then put one card on the bottom for each time you did.

The table's home is `src/table/games/mtg.py` (its docstring is the board, field by field). The rules are the shared engine, driven a decision at a time by `src/ai/mtg/port.py`; the person's moves are `hand.py`, when they are asked is `stops.py`, the bot is `bot.py` with `worth.py` and `combat.py`.

## What a turn asks of you

You are asked when you have something to decide, and not otherwise.

- **Your first main phase, always.** Play a land, cast things, send creatures to attack, or end the turn. A spell or ability of yours resolves by itself when nobody could answer it, and stops for the other side when they could.
- **Your attack.** Put each attacker forward, at the player or at a planeswalker, and take it back as you like. The whole fight is worked out while you do: every block they could make, and what each would do. Then attack.
- **After blocks,** if you hold something that can still change the fight.
- **Your second main phase,** if there is still something you could do.
- **On their turn:** when a spell or ability of theirs could be answered; when they attack (blocks and instants are one decision: put a blocker in front of an attacker, or cast something, in any order, and then say that is all); and at the end of their turn, if you have something to use then.
- **Every "may", "choose", "up to" and target** on a card. Several cards are picked one at a time and confirmed.

"End turn" passes the rest of your turn, and stops if they do something you could answer. You can also hold priority (you are asked after every spell of your own) and set a stop in any step of either turn.

Lands pay by themselves. The table taps lands of one colour before lands of two, and keeps the colours the rest of your hand asks for. Creatures that make mana are tapped last, and what Badgermole Cub adds to them is counted. You can tap them yourself first.

When one of your attackers is blocked by several creatures and cannot kill them all, you say which it strikes first.

You can take a move back until something hidden has been shown or the other side has acted on it.

## The decks

| Deck | Wants | Fears |
|---|---|---|
| Mono-Red Aggro | creatures from turn one, burn for what blocks, a Nova Hellkite to finish | a sweeper, a big blocker on turn four |
| Golgari Midrange | one good creature a turn, a kill spell for theirs, Unholy Annex drawing | being raced in the air |
| Simic Ouroboroid | mana creatures, then Ouroboroid with four friends beside it | losing the mana creatures early |
| Mono-Green Landfall | a land every turn and two from the fetches, with a landfall card in play | a hand of lands and nothing to feed |
| Izzet Lessons | a small creature early, fire for theirs, then Nova Hellkite and Quantum Riddler | big creatures it cannot burn |
| Dimir Excruciator | kill everything, a Qarsi Revenant in the air, then the demon: six cards left in each library | drawing too much once it has landed |
| Azorius Control | mana open on your turn, a sweeper for three creatures, a dragon at the end | two threats in one turn |
| Jeskai Control | an answer each turn until Jeskai Revelation | burn, and creatures that come back |

## What the board shows

Both life totals, hands (theirs as a number), libraries, graveyards and exile (cards exiled face down as a number: neither side may look). Creatures with their power, toughness and damage as they are now, their counters and keywords, tapped, or new this turn. Lands in piles by name, with the mana left in them, by colour. What waits on the stack, the next to happen first, each with its card and its targets. In a fight, a lane for each attacker: its blockers, who dies, what goes through, and both life totals afterwards, with first strike, trample, deathtouch and lifelink counted.

## The opponent

Hard thinks through its whole turn, plays its creatures after the attack when they add nothing to it, keeps a counterspell for something worth it, and counts your next attack before it makes its own. Before it chooses between its best few ways, it plays each on through your whole next turn, with hands you might hold. Regular is the same player seeing only the turn before it: it plays one good thing at a time, weighs a card by its body and its cost and not by what it will go on doing, and uses instants on your turn only to counter. Only when everything you have on the table could kill it in one attack does it count that attack, and then it uses its removal on your turn too. Both see what you would see from their chair and no more.
