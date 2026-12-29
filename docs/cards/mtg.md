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

Hard thinks through its whole turn, plays its creatures after the attack when they add nothing to it, keeps a counterspell for something worth it, and counts your next attack before it makes its own. Regular is the same player seeing only the turn before it: it plays one good thing at a time, weighs a card by its body and its cost and not by what it will go on doing, and uses instants on your turn only to counter. Only when everything you have on the table could kill it in one attack does it count that attack, and then it uses its removal on your turn too. Both see what you would see from their chair and no more.

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** the most uneven pairings of the twelve games: Dimir over Golgari 83 ±21, Mono-Red over Dimir 81 ±19 and Dimir over Azorius 80 ±20 are surely beyond 60 to 40 (12 to 16 matches each). Regular beats Hard in 35 ±7 of 100, who begins wins 58 ±5; Deadly Cover-Up, Ultima and Day of Judgment lie in the hand more often than they are played.
- **Regular attacks since 28 December when that is worth it, and is no stronger for it.** It weighed your strike back against every attack and not against staying at home, though it is not to look so far (`_doom_bound` in `src/ai/mtg/combat.py`). On the same deals, from both seats: against itself as it was 49.5 ±6.6 of 100 (218 matches); against Hard 32.7 ±6.2 now and 35.6 ±6.4 before (217 and 216). The matches last as long as before, 18 turns against Hard, both sides' counted. Whether it feels fairer to somebody's first match no count says.
- **Landfall keeps its four Earthbender Ascension, though it is the strongest deck on Hard** (about 60 of 100). Without them it wins 24 of 99 on Regular, and on Hard still 31 of 45 against Izzet, Dimir, Jeskai and Azorius. Four Sentinel of the Nameless City in their place made it weaker, and not evener.
- **A card's effect must never find its own spell by asking "is this the same function".** A move is tried on a copy of the game, which has copied functions: the answer is no, and the card does nothing. `make_tiered_resolve` in `src/engine/tiered.py` still asks so in two places. No card at the table uses it; the first one with Tiered needs it mended first, by name, as `src/engine/spree.py` does it.
- **"End the turn" on Ultima is done in `_end_the_turn` in `src/ai/mtg/port.py`, and only there.** `src/engine/turn.py` does not know it: whoever compares the two leaves matches with Ultima out.
- **A new creature needs two entries that belong together:** `src/server/printings.json` names the printing its painting comes from, `frontend/src/table/games/mtg/outlines.json` holds the outline cut from that very painting. With another printing the outline cuts through the figure; without an outline the whole painting stands in a round.
- **Whether a person is asked for an answer is read from the words of their card.** `src/ai/mtg/answers.py` sorts instants and abilities by patterns in the rules text; words it does not know count as a strike. Look up every new instant there, or the table stops at the wrong moments.
- **What a power is comes before what is added to it, whichever is older** (`Interceptor.sets_base`): "becomes a 0/0 creature" is marked so, and a new effect of that kind has to be. `becomes_copy_of` is not marked, for it reads the power of what it copies with everything already added to it; under two effects that give all your creatures something a copy may still be wrong.
- **Creatures keep their places within a turn, until one more would lie on somebody** (`HIDES` in `games/mtg/layout.ts`); then the whole row is drawn up anew. No head of theirs goes higher than the foot of their hand (`head` of their row). On a phone held upright the "×7" of a pile may still lie behind the numbers of the one beside it.
- **A card has one face** (`games/mtg/Face.tsx`): the strip of cloth, which grows when it is read and shows all of its painting and its words; on a phone the words stand beside it. The printed card is seen in the wiki alone.
- **A figure whose painting ends before it does** gets tips and hollows there, or one round (`cloth/hem.ts`), from its outline in `outlines.json`; at its foot it stands in the grass.
- **A card that does two things to two** ("return ... to its owner's hand, 4 damage to any target") says at each aim which it is (`aimsOf` in `games/mtg/blows.ts`), a sentence for each target. One whose sentences do not fall apart so says nothing: look at a new one.
- **Who dies in a fight comes undone at the blow.** Each blow names who falls by it (`falls` in `magic/strikes.ts`: the last blow that hits somebody who is dead afterwards).
- **The cause comes before what comes of it, and that has one place.** A spell or an ability that does something to somebody is a beat (`falls`, made in `_struck_first` in `src/table/games/mtg.py`) on the board as it was; the board changes when it touches, and number, plate, wound and death come with that one picture. What will come of a move is shown only while you decide. All that moves in a blow goes by one clock (`onTime` in `magic/felt.ts`): without it a number fell before the striker had moved.
- **Weight is what it takes of the life that is there** (`weightOf` in `magic/struck.ts`): voice, wound, number and light follow it. The white table is for 3 and more. That somebody small dies is heard as they tear.
- **A blow opens the cloth** (`cloth` and no icons: `games/mtg/gash.ts`): the warp shows, the wool stands out, it is sewn shut. A new creature says in `blows.ts` how it strikes, and `OPENED` says what that does to cloth.
- **Mana is one number at each side's first tree** (`ManaLeft`): what is left of how much, by colour, and in gold what the card in the hand will leave.
- **On a phone held sideways names are in the plain face**, 11 to 13 px; black letter is for a desk.
- **Nobody falls in a corner.** The banner of whoever falls by a blow comes into the middle of the cloth, large, is struck there and tears there, and goes home with the light (`stepsUp` in `games/mtg/flights.ts`). It stands there before the blow asks where it is, so whatever strikes goes there by itself. A spell waits 0.32 s for it, and the frame with it (`lands`, `useFeltEnd`).
- **An attack that was confirmed is asked again only if it has got worse** (`stops.holds` in `src/ai/mtg/stops.py`): Ouroboroid makes its side larger as combat begins.
- **The music hangs on one note** (`games/mtg/music.ts`): F sharp, as the strings of a win have it, or F, as those of a loss do. Whoever changes the notes of `win` and `loss` in `sound.ts` changes `ends` there with them. "Near the end" is 5 life or 3 cards in the library; 5 is also where the board and its room say so (`data-low`, `warp`). `breaks`, the pole that snaps, stands on the rung `ends`, because that is what breaks the music off.
- **`data-line-end` is where a line ends, `data-meant` is not:** that one tells the frame that nothing under it may be pressed. The number on a life had both meanings for a day, and no spell could be sent at it by pressing it.
- **To look at one moment** lay it down: `python scripts/table/lead/mtg_scene.py ...` makes a match of any position, and `scene.mjs` films what a hand does in it. A whole match shows an attack into two blockers or the demon once an hour.
- **Two orders are not asked of the player:** that of own abilities which trigger together, and that of cards put on the bottom by Stock Up and Accumulate Wisdom. Everything else is meant to do what is printed.
- **Azorius and Jeskai lose to Dimir with an empty library, and not through weak play:** Dimir's demon leaves each side six cards, and the slow decks have drawn more.

**Tried, and did not work**

- Evening the lists: three rounds, two dozen changes, ten new cards, some 3,000 matches, and still 15 of 28 pairings beyond 60 to 40. The last rebuilt lists went from 42, 43 and 35 to 39, 32 and 37 on fresh deals. Red a card or two weaker was not tried.
- Keeping a bracket beside the sign before it with a word joiner: the line still broke there. `.t-whole` round the two holds.
- An animation that reads a custom property while it changes: it is drawn with the value it had as it began. Set the value first, then let it begin.
- Looking through their whole next turn: 54.8 ± 5.8, for up to 4.4 s a move instead of 0.2 in the slowest tenth. Not taken; the branch `saved/cards-mtg-control` holds it.
- Four times the search in its own turn: 27 of 60 against 28 of 60 on the same deals. Sixteen new worths for cards, lands and answers at once: none clear of luck (101 matches).
- A judge learned from quick matches: it named the winner 70 times of 100 there and the hand-made one 61, and was worse on positions from Hard's own matches.
- Elixir against the empty library: Azorius 47 of 100 against Dimir and not 28, but 5 to 7 points less against creature decks, and no better over the field (branch `saved/cards-mtg-design`).
- Another list for Izzet: twelve lists, 38 to 43 of 100 over the field. What helps against creatures hurts against control.
- A stricter or looser mulligan: hands with two to four lands that the rule sends back win 44 of 100 when kept and 41 when sent back (470 deals).
