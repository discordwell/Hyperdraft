# The match: she against a captain

The other side is a captain and not a list of moves. He has a great ship like hers, turns as slowly, has six bays, five cards, three orders and a deck built like a player's, and the same rules move both. You lose by being outmanoeuvred, and you can see afterwards where.

What makes that readable is weight. Where a ship of that mass can be in two turns is a narrow cone, and both sides see it. Torpedoes on their way, ships out, guns loaded on one side: all of it lies open. Hidden is one small thing worth guessing: which way in the cone.

## The rules that are new

1. **He orders first, in the open.** At the start of a turn he has laid his cards, sent his ships, said whether he fires. You see all of it on the board and then give your orders. Everything he ordered happens when the turn ends, exactly as shown.
2. **One order of his is sealed: whether he swings, and to which side.** Where he goes this turn is certain, because he ordered it a turn ago, and is drawn like her own way. For the turn after stand three pale outlines: ahead, port, starboard. When the turn has ended the right one is certain. He does not know your swing of this turn either: he ordered before you did.
3. **Armor.** What reaches one side of a great ship in one turn is added up, and the first of it does nothing: 2 on each long side, 4 on the bow, **0 behind**. The rest hits what lies in the bay it meets, or the hull if that bay is empty. So things have to arrive together, on one side, and whoever gets behind somebody has them. The same for her.
4. **The ram.** A great ship is not crushed. A bow that goes into a side or into the back takes 5 off that hull, past any armor, and costs the one who rams 1. Bow against bow both have rammed, and nothing else comes of it. (At 3 each it was a trade she won against every lighter captain.) Whoever rams has lost all way and lies still the next turn. (At 6, and with nothing after it, he rammed her again the turn after, and a match was over on turn three.) The one that was hit is shoved a space, and the one that rammed stands.
5. **Great guns** go off as both ships go, each at the first thing past its bay within four spaces. What is loaded can be seen, so nobody lies beside a loaded side of their own will.
6. **Small ships** of his are the same cards as yours, with the same numbers and the same hull. Flights take out torpedoes and flights, his too. Whoever knows their own deck can read his board.
7. **A match lasts eight to twelve turns.** After the twelfth he breaks off. With half his hull gone or more he is beaten, and that is a won match; if not, he gets away: no loss and nothing to take. (Before, six of ten matches against Long Fuse ended with nothing.) The captain at the end of an act does not leave; from the twelfth turn on a small ship of his joins him every second turn.
8. **Fair.** He sees what you see: not your hand and not what you will draw, but your deck's list, as you see his. He never gets a turn that could not have been foreseen from the board.
9. **After a match one can go back over it**, turn by turn, with his sealed orders open.

Later, when this stands: at half her hull a great ship loses the bay that was hit last until it is mended; an order that braces (armor counts double this turn, nothing leaves a bay the next); ground that matters, thick plates that stop a torpedo in act 2, the pull of the planet in act 3.

## Who he is

A captain is five things: **a hull, a deck, parts, a temper, how far he looks.** The temper is weights and not a script: one wants to ram, one never closes and lets flights work, one saves torpedoes until all of them arrive in the same turn, one shows only his armor and shoots at long range, one hunts the ships that are out. His name says it. Hard is a captain who looks as far ahead as a good player does; on Regular he looks one turn.
The twenty-one of them are data, `play/grid/shadow/captains.mjs`; `asks` says in a sentence what each wants of her, and his hull is in `tuning.mjs`. Act 1: Headlong, Long Fuse, Full Side, Interceptor, Held Fire, Sealed, Ambush, and The Carrier at its end. Act 2: Mine Belt, Close Escort, Long Range, Boarder, In and Out, Spearhead, and The Salvo. Act 3: Twice Over, Dead Stop, Blind Side, One Pass, Closing In, and The Other One.

**One knows him by how he moves** (the lead, 23 December). Until that day nearly all of them came down the lane beside hers for three turns and differed by their cards. Now each has three things that show at once, whatever he draws:
- a **wish** (`wish` in his temper, `play/grid/players/wishes.mjs`): his bow looks at her, he lies across her way, his flights stay home. It is worth so many tenths of a hull to him and is never an order: where a move costs him more than that he leaves it.
- **nerve**: how far he counts on her going on as she goes. Without it he saw that he could ram her and did not, because she might swing. Headlong has half. That is what makes him worth reading: he commits, and she can answer.
- a **place** to begin from which the wish shows on the first turn: Mine Belt goes before her, Blind Side begins behind her, Boarder comes in from the side, Dead Stop lies across.
They use their Engine Telegraph and Bow Tugs too, which the search had never tried.

**The Other One carries what she left** (the lead, 23 December). `play/grid/shadow/left.mjs`: the run keeps all she was offered and refused (`left`), and he has it, on the map from the first stop of act 3 under "What she left", and more of it with every stop. All her refused parts work. Of the cards the newest fourteen, but not blindly: most of what a good player refuses does nothing alone (Decoy, Guard Flight, Hold Fire, Swing Now), and with the plain newest fourteen he cost her 0.9 of 12. So nine of them take hull by themselves, the newest nine of those, and what lives off other cards comes only when he has three of those; what is missing comes from the deck she began with. Counted against the decks runs had when they met him: 4.6 of 12 and lost to in 2 of 16 for whoever chooses best, 6.0 and 6 of 24 for whoever takes every part.

**Where he begins decides more than his hull** (23 December, counted). Bow to bow at 14 ahead he is on her in turn three, and a swing takes two: Headlong cost 8.4 of 12 there and 4.2 from 22 ahead, with the same hull and deck. Begin him 16 to 24 off. Whoever stays keeps away until turn twelve and then comes at her (`last`): without that, The Carrier still stood at turn 25 in every fourth match. From then on it matters more to him every turn, and from turn 16 on he goes one space more a turn than she does: of two that are as fast, the one who runs is never met (`comes` in duel.mjs). Against a player who only runs, twelve matches of the three who stay ended between turns 11 and 27.

**What they cost her** (23 December, 05:15 UTC, the strongest test player, 10 to 16 matches each, so give or take one). Act 1 with the first deck: Long Fuse 1.6, Ambush 3.1, Held Fire 3.8, Full Side 3.9, Interceptor 4.6, Sealed 5.2, Headlong 5.4, in 7 to 10 turns. The first deck loses to The Carrier in half of all matches; with five more cards and a part he costs 2.5. Act 2 with nine more cards and two parts: Close Escort 1.2 to Spearhead 4.3, The Salvo 3.3. Act 3 with six more: Dead Stop 1.2 to Twice Over 7.0; The Other One 7.6, and lost to in half.
On the map one sees who he is before choosing him: name, hull, parts, what his deck holds. **What one takes after a won match comes out of his deck, and a part off his ship.**

## The run around it

Three acts. In each: up to two short fights against small foes (`foes.md`, five turns, a card), three or four captains, and the captain who holds the end of the act. Between them foundry, cover, wreck, signal. A match hurts her for the rest of the road.
Set against the player who knows: a captain of act 1 costs the strongest test player 1 to 3 of 12 hull and is seldom lost to; the ends are the wall. The strongest test player wins a third to a half of all Hard runs.

## How it is built

- **One set of rules, two chairs.** The state gives a view with the sides changed over (`turned(state)`), and in it `legal` and `step` work for him as they do for her. Nothing about him is written a second time. The end of a turn runs each step for both sides and only then counts what was hit.
- `captain(state, temper) -> [keys]` in `players/` is the searching player in his chair: his orders for this turn, sealed swing included. It gets a state without your hand. It has to answer in about a second on a phone, while the last turn is still being shown.
- `see(state).him` has the shape of `see(state).me`, and with it `cone: [{ by: -1|0|1, cells }]`, `armor: { port, starboard, bow, stern }` with what reaches each of them this turn, `cards` (how many he holds), `deck` (the list). Ships in `ships` carry `mine`.
- Small foes of `foes.md` may stand on his side in a match and keep their own minds.

## What somebody gets to do: the economy of acts

The owner, 23 December 2026: "The key principle here is action economy." A turn is three orders, five cards and one swing. A thing can **give** an act (an order, a card), **save** one (it works on without an order), **return** one (what was spent is fresh again) or **deny** him one (a ship held, a bay shut, a card broken in its bay, he lies still).

Counted in 238 matches of the strong player, decks by lot, every captain (23 December, 06:30). *Laid*: times a match when it is in the deck. *Hits*: what one laying brings to his ships and his hull before armor, in brackets what comes past it. *Bays*: how many of his one laying shuts for a turn.

| Card | Orders | Does | Laid | One laying brings |
|---|---|---|---|---|
| Frigate | 2 | saves, denies (holds small ships, shuts bays) | 1.2 | 6.1 hits (3.5) in two turns of work, 0.8 bays |
| Destroyer | 2 | saves, gives a torpedo every other turn | 1.1 | 3.9 (1.9), its torpedoes not counted, 0.9 bays |
| Corvette | 1 | saves | 1.1 | 4.6 (2.3) in 2.2 turns of work, 0.9 bays |
| Drones | 1 | saves twice: two flights for one order, no fuel | 0.8 | 5.0 (3.1), 2 bays |
| Bombers | 1 | returns, when they come aboard or lie by a Repair Ship | 1.1 | 4.2 (3.0), 0.4 bays |
| Fighters | 1 | saves; denies (a torpedo or a flight taken out) | 1.1 | 1.5 (1.2), 0.4 bays |
| Lead Flight | 1 | saves, and more for every ship beside it | 0.7 | 1.7 (1.2) |
| Guard Flight | 1 | denies: one torpedo or flight a turn | 0.9 | no hits |
| Pusher | 1 | denies: a small ship is out of its place, he is a space from where he aimed | 1.2 | no hits |
| Boarding Pod | 1 | denies for good: a bay or a small ship is taken | 0.8 | 0.5 |
| Repair Ship | 1 | returns: bombs, fuel and hull without the way home | 1.0 | no hits |
| Decoy | 0 | denies: a turn of his fire goes into it | 0.9 | no hits |
| Minelayer | 1 | saves: a mine every turn it is sent on | 0.9 | hardly any, he goes round them: 0.8 for a Mine |
| Torpedo, Slow Torpedo | 1 | denies when it meets a loaded bay | 1.2 | 3.3 (2.2), 4.1 (2.6), 0.3 bays |
| Spread | 1 | gives: up to three shots for one order | 0.9 | 1.1 (0.6) |
| Gun | 1, and Fire | saves nothing: it waits | 1.5 | 0.8 (0.7): two of three never fire |
| Long Gun | 2, and Fire | denies: the bay and what lies in it | 1.5 | 2.7 (2.2) |
| Close Gun | 1 | saves: it stays loaded and needs no Fire | 1.1 | 1.1 (0.9) |
| Hold Fire | 1 | returns: every gun that fires stays loaded | 0.3 | two or three orders, when a side is full |
| Again | 2 | gives: 4.6 ships work once more | 1.2 | the most acts for an order in the game, and nothing without ships |
| Run Again | 1 | gives: every torpedo runs twice | 0.2 | nothing without torpedoes |
| Recall | 0 | returns: flights are fresh in the hand | 0.7 | an order each, when they are laid again |
| Scramble | 0 | gives two cards | 0.5 | |
| Full Burn, Swing Now | 1, 2 | give a move, or the turn a swing waits | 1.2, 0.5 | no hits; or a ram: he is hit for 5 |
| Grapple | 1 | denies one ship two turns | 0.5 | |
| Seal the Bays | 1 | denies: a turn of his small hits does nothing | 0.8 | 0.5 hull |

| Part | Does | Worth a match, in hull |
|---|---|---|
| Second Hangar | saves: two more ships work | 0.8 |
| Gun Deck | gives two guns every turn | +2.0 (24 pairs, 1.0 either way) |
| Ram | denies nothing, hits harder | +1.3 (36 pairs, 0.6 either way) |
| Standing Patrol, Standing Escort | give one laying before the first turn | 0.4, -0.1 |
| Magazine | gives two layings before the first turn | 0.3 |
| Launch Rail | gives a turn: a ship is there a turn sooner | 0.3 |
| Repair Crew | returns a bay | 0.3 |
| Mine Rack | gives a mine every third turn | 0.3 |
| Side Plates, Deck Guard | deny: small hits, a boarded bay | 0.3, -0.1 |
| Long Tanks | saves the way home | 0.2 |
| Bow Thrusters, Throttle | give a move for orders | not counted |

What it says:

- **The best things do two at once**, and each has its price: Frigate and Destroyer cost two orders, Again is nothing without ships, Drones never come back.
- **Orders are short in the first two turns only.** 2.9 of 3 are given there, 2.1 in turn five, 1.3 in turn seven. From turn four on it is the places that are short: five ships are out.
- **A ship first is always right.** On turn one 85 to 100 of 100 Corvettes, Frigates, Destroyers and Drones in the hand are laid, a Gun 36, a Torpedo 2. Nobody shoots at anybody yet and a ship works for the rest of the match. What stays open is which ones.
- **As her deck grows her guns fall silent.** With the first deck she fires 1.2 times a match, 2.6 guns each, and a full side comes in every third match. With the deck of act 3 it is 0.6 times and every twelfth. Longer reach (six and eight for four) and a Fire that costs nothing change neither. Three ships out and not five does: 0.8 times, 2.7 guns, a full side in every third match again, matches of 7.9 turns and not 6.6, and she still wins 56 of 60. It is one number (`mayOut` in `play/grid/shadow/ships.mjs`), but it takes from the swarm, which is a way to win he wants. Not done.
