# SCP

One side guards a site where impossible things are kept. The other breaks in to steal them. The two sides have different cards, different turns and different ways to win.

The rules are in `src/engine/scp_core.py`, the cards in `src/cards/scp/guards.py` and `thieves.py`, the decks in `site.py`. The port and the bots are in `src/ai/scp`, the seat at the table in `src/table/games/scp.py`.

## The rules

**The site.** Four cells and an office. In front of each stands a corridor for up to three doors.

**The guards win with 6 points, the thieves with 9.** A monster is worth its points to whichever side ends up with it.

**The guards** have 4 actions a turn. They lay cards face down in cells: any card, a monster or not. A laid card that is not a monster is a lie. They put heat on laid cards, 1 for each action and 5 at most on one card. When a monster has as much heat as it needs, and has lain there since an earlier turn, they lock it up: it leaves the cell and scores. They set doors face down in the corridors, also before the office.

**The thieves** have 3 actions a turn. They play crew, who break doors, and gear and jobs. For 1 action they break into a cell with a card in it, or once a turn into the office.

**The break-in** goes door by door, from the outside in.

1. An open door is face down. The guards may close it now, for its price. Then it is turned up and stays closed.
2. Before a closed door the thieves choose:
   - Break it. A member of the crew who can break that kind pays the difference between the door's strength and their own power. The door is still there afterwards.
   - Walk on, if it is not a wall. A shot burns their cards. An alarm puts heat on what is behind it.
   - Turn back.
3. Behind the last door lies the card. If they met a closed door they may still turn back. If they met none, it is turned up at once.
   - A monster is stolen: it leaves the cell and scores for the thieves.
   - A lie burns 1 of the thieves' cards, and 1 more for each heat on it, from their hand, at random. Then the lie is thrown away.

**The office** is the guards' hand. Its wall, the Front Desk, is always closed. Behind it the thieves see one card of the hand at random: a monster is stolen, anything else stays.

**The thieves' hand is their life.** If they must burn a card and have none, the guards have won.

**The rest.** A turn begins with a card from the deck. For 1 action either side draws a card or gains 2 money. Whoever ends a turn with more than 6 cards throws some away. An empty deck is made again from the discard pile. Guards who have not won by the end of round 30 have lost.

## What a turn asks

**The guards:** which cell gets a monster and which a lie, how hot to make each, and which door to pay for when somebody stands before it. Heat locks a monster up sooner. On a lie it burns more, and it looks the same.

**The thieves:** which cell is worth opening. A hot card that has waited a round is either nearly locked up or a trap. Every card in hand is one more lie they can survive.

## The decks

| Site | Boss | What it wants |
|---|---|---|
| The Long Corridor | Warden Vela Cross: the first door closed each turn costs 2 less | One cell behind three doors, and the big monsters in it |
| The Black Files | Director Ana Vale: a lie that is opened brings 2 money, one that is only looked at a card | Full cells, and lies hot enough to burn the thieves out |
| The Night Shift | Captain Nora Rem: each break-in puts 1 heat on every other laid card | Small monsters in every cell, locked up the next turn |
| The Second Chance | Chairwoman Inez Salt: when a monster is stolen, 2 money and a card | To lose a monster early, get strong on it (the Aftercare Ward warms what it lays), and take it back |

| Crew | Boss | What it wants |
|---|---|---|
| The Graves Job | Felicity Graves: a stolen monster brings 3 money | A breaker for every kind of door, and then several cells in one turn |
| The Red Rite | Sister Redline: once a turn, burn 2 cards to walk through any closed door | Cards that like to burn |
| The Wrecking Crew | Captain Ferro Kane: the first door broken each turn is wrecked | A site without doors and guards without money |
| The Serpent's Hand | Serpent-Speaker Ilya: once a turn, for 1 money, look at a laid card | To know which cell to open |

## What the board must show

- For each cell: its heat, how many of the guards' turns the card has lain there, and how many cards it burns if it is a lie.
- For each door: open or closed; closed, its kind, its strength and the cheapest price to break it; to the guards, the price to close it.
- Both purses, both scores with their targets, the actions left.
- The thieves' hand as their life: the number of cards, next to what the cell in question would burn.
- In a break-in: the door they stand before at full size, the doors still to come, both purses, the price of every way on.
- The last door opening on the painting and the name of what lay behind it.
- Whether the office can still be broken into this turn.
- What the thieves have seen: a laid card they have looked at is face up to them, and marked as seen to the guards.

## The board

`frontend/src/table/games/scp`. A house cut open: the guards' rooms above, the office and four cells behind curtains, shafts with doors, and the thieves in the drain below. Both sides look at the same house; only what they know of it differs. A break-in leaves the house and stands before one door at its full size, and what lies behind the last door is torn open across the whole screen.

- `plan.ts` holds the places (from `scripts/scp-house`, which also bakes the light), for the desk and for the phone.
- `glow.ts` lights the house and the corridor in WebGL from the baked pictures. It draws only when something changes. Without a graphics card it draws coarsely first and finely once nothing has moved for 0.7 s.
- `House.tsx`, `Near.tsx` (what is yours), `Corridor.tsx` (a break-in), `Reveal.tsx` (the curtain torn open), `Blow.tsx` (how each of the thieves gets past a door), `words.ts` (what a sign or a number says to whoever points at it), `manual.tsx` (every sign in the middle of a sentence, for the wiki's chapter "The signs").
- `words.ts` turns the rules' account of a move into what is shown. Its `TERMS` are the wiki's glossary, word for word (`tests/table/test_scp_rules.py`).
