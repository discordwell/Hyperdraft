# PONDEROUS: what the game is

Five sentences of the owner. Everything is built from them, and where a page of ours says something else, they are right:

> I do want the ponderous battleship [...] roguelike; I know it might be hard to do like a proper roguelike for this b/c [that] is a pvp game but we're going to test harness tek and my playing abilities

> I'm kind of going for a grand spaceship theme

> almost unimaginably huge, powerful, ponderous

> Eventually you can gain more mobility options but you start ponderous

> the Ponderous Battleship where positioning matters, and you deploy fighters and smaller vessels and torpedos

On setting out in the ship of a captain one has beaten (27 December 2026):

> Yes on ponderous, though if there are like starter & boss varieties can we make it so that if you beat the boss (actboss, maybe miniboss), you get to start in the starter version?

> b/c if the boss ships are turbo-upgraded we'll need to balance for that

So most fights are matches against a captain who plays by the same rules and as well as you do: `duel.md`. It may be hard to make and hard to beat. (Left out in brackets: the name of a table game. Its kind of rules is a model; no name, look or sentence of it comes in here.)

What every thing is called is in `names.md`. She is a ship in space, and nothing on the page is at sea.

**The one tension.** She is too heavy to turn in time and too heavy to be stopped. Whatever lies where she will be in two turns is crushed, so nobody stays there of their own will. What she is too slow for, her small ships do: they stand in the way, they hold, they shove, they arrive. A won fight is a manoeuvre one can tell.

**What only this game does:** The one who holds the end of an act comes without a name written over him: the camera never cuts, his body comes in and is larger than any before. She dies slowly: she goes dark from the wound outward, her engines catch twice and are out, she drifts and breaks; near her end the marks of her hull go out along her ridge from the bow, and she hangs over to her worst wound. A card is made better by cutting its plate and welding a new piece in; the seam stays. After a fight his wreck lies alongside, and what can be had hangs in her cranes. After a run her hull is the page: every wound at its place, with who made it. She is the frame: her two hulls cut open bow to bow for the hull that is left, the edge of her deck with lifts for the hand, levers of her engine room for the settings. It counts in compartments, turns until he breaks off, and orders. What does not go is heavy: it gives a little, stops against its lock and settles back. You see where everything will be before you end the turn, his moves too. (The wreck with the cranes, the hull as the last page, the cut hulls, the lifts and the levers are being built on 23 December 2026; the rest is there.)

**What it leaves to others:** A heart near death, a large name before the boss, a stamp or a hammer on a card, a shaken price, a silence of a fixed length before the boss, a row of equal cards, a page of rewards, a strip on top, coins. The sea and everything of it. Crew, dialogue and a told story. A clock on the screen.

## A turn

1. You hold five cards and have three orders. A card costs what stands on it. A swing costs one, and she swings one turn later.
2. **Every ship of yours that is out can be sent each turn, for nothing.** It goes at once, she can send it elsewhere as often as she likes before End turn, always from where it was as the turn began, and Undo takes it back. What it does there, it does when the turn ends.
3. **End turn, always in this order:** your ships work; torpedoes run, yours and theirs; they fire where they have aimed; they move; she goes two ahead or swings, and if told to, her loaded guns fire at what comes past. Then they aim for the next turn, and you see it.
4. **What reaches one foe in one turn is added up. If it comes to its size, it breaks; if not, nothing has happened.** Ships, torpedoes and guns count together. So the skill is that things arrive in the same turn.
5. **Her way** is where she will lie after this turn, outlined where she will lie after the next. What cannot get out of it is crushed, whatever its size, unless it says so.

## Rubble

Space is empty, and some of it is not: here and there lie blocks of ice and rock, four to twelve cells of it, each for a reason. Every shot and every torpedo ends there. A small ship sent into it stays there, safe from anything that is shot, while she goes on: something can be left behind, or wait for him. Getting in and out costs it half its pace. A great ship goes straight through and breaks it, but her side feels it when she swings into it: that costs 2, past armor. So it shuts one of three ways for two turns, and both captains see which.
(First a ship in rubble went along with her like any other, and was out of its cover before anybody had shot at it.)

**Each act has a ground of its own** (`ground.mjs`). In act 1 the rubble lies still. **In act 2 it moves:** all of it one space, the same way, at the end of every turn, and the page shows from the first turn which way. Most of it crosses, so what covers one side now covers the other a few turns on. Whoever hides in it is carried along unseen, a torpedo has to be timed, and a small foe before it is moved along. It hurts nobody: at a great ship it breaks.
(It moves when both great ships have gone and before the bays open. So everything this turn meets it where the page draws it, and a torpedo never leaves a bay into rubble that has just come. Whoever goes along with a great ship lets it pass: carried off, the ships beside her would have been scattered every turn by something nobody ordered.)

**In act 3 there is one dark mass**, three by three, near the middle. Nobody breaks it and nothing goes through it: every shot ends there, and a great ship stops before it. Within three spaces it pulls, and the page draws that line. A torpedo that lies inside it when the turn ends turns a quarter toward the mass, once, so there is a shot round the corner, hers and his. A great ship inside it that swings toward the mass swings at once and not a turn later: the one place where she is quick. It cannot be hidden either: such a swing is seen.
(The letter had every small ship turn as well. They go where they are sent and nobody asks which way they look, so it would have been a sentence for nothing.)

**No empty end.** In about 150 matches of a careful test player, three were empty at the end: nobody hit for three turns and nobody nearer. What it came from was the starting place. Long Range began so far to the side that the first five turns were empty and three of eight matches ran out; now he begins ahead of her and none did. Dead Stop, who hardly goes, begins three spaces nearer: two of twelve ran out, not three of eight. What is left are matches in which she herself keeps off with a whole hull until he leaves on turn 12, and that is her choice.
(Tried and taken out again: a captain who has hit nobody for two turns wants to come nearer. Played with it and without, 32 matches each, the ends were the same: he already comes as near as his ship can.)

**A mine goes off under the keel**, past any armor: 4. A great ship meets a mine with its bow, and the 4 armor there left 1 of its 5, so nobody had a reason to lay one. Now a Minelayer that lies before a bow and is sent aside leaves what cannot be missed: three mines, 12, from the better one (a captain's: hers are in no pool any more, cards.md). Whoever sees it lying there swings away or shoots it, for it has a hull of 1.

**Eight cards nobody wanted** by the players' table of worth (1022 matches), and the job each has now. None is taken out.
- *Pusher*: sent to the great ship of a captain it pushes that one a space, off its line or onto what lies beside it. Nothing else moves him, and everybody has one from the first deck on.
- *Mine*: past any armor (above). *Minelayer*: what it leaves behind when it steps aside before a bow is the same.
- *Repair Ship*: loads Bombers at once and not only upgraded, so Bombers beside it hit for 4 every turn and never come home. (+) reaches four spaces, not two.
- *Slow Torpedo*: one shot does not stop it, so it is the one that arrives. (+) turns once.
- *Close Gun*: stays loaded. It keeps a side for the whole match, for one order; Guns are for one blow.
- *Spread*: costs one order, not two.
- *Hold Fire*: no Fire this turn, but each loaded gun hits and stops one torpedo or small ship that strikes at its side, and stays loaded; next turn her guns reach eight spaces and bring 1 more each. (+) What fires then stays loaded. (Until 23 December what fired stayed loaded and no more: ordered in 2 of 100 turns in which it lay open. duel.md has the count.)
(Swing Now does what Bow Thrusters do. Bow Thrusters took all three orders until 23 December, and a gun deck was better off with nothing in their place; now they take none. It stays until somebody misses its place in an offer.)

## What a match does that a fight does not

`duel.md` is the design; these came out of playing it.

- He and she are the same thing with the same rules. Whoever hits, both hit: guns of the two go off at once, ships work at once.
- **A boarded bay is shut for the rest of the match**, with what lay in it. It takes two turns at the same bay.
- **What stays with a ship of his goes where that one goes, if it can fly.** The others are left behind.
- **Small ships under the other's bow are crushed.** Flights and whoever is beside him get out of the way.
- **Guns aim, and a Decoy drew them**: every gun that bore on its side, for as long as it lay as near to him as she did. It is in no pool any more (cards.md, 23 December): one turn of his fire was not worth a card.
- **Bow against bow is no trade.** Both have rammed, each pays 1, both lie still. At 3 each, 12 hull won it against every lighter captain.
- A stern without room keeps a swing from happening.
- More than 26 spaces apart, or after turn 12, he is away: nothing lost, nothing won. Who holds the end of an act does not get away.
- **Where he can lie in two turns is drawn, and it is true.** Three places by his wheel, and for whoever asks, those he can only reach by an order she would see first.
- Seal the Bays and Hold Fire each take a turn's work from the bays for something that comes later. A match asks for both.

## The deck is her hangar

At least half of all cards are things that go out and stay.

- **A ship is laid on one of her six bays and leaves when the turn ends.** From the next turn on it can be sent. Fighters leave at once.
- A bay holds one thing: a ship on its way out, a ship coming in, a torpedo or a loaded gun. **A shot at a bay hits what is in it and not her**; an empty bay costs hull. So one launches on the side nobody is aiming at. A bay that was hit is shut for a turn: nothing goes on it.
- **Sent to a place, a ship keeps it beside her:** it goes along when she goes ahead. When she swings it stays where it is on the ice, and steps out of her way. **Sent to a foe, it stays with that foe** and goes where the foe goes. It works every turn until it is sent somewhere else. **As a turn begins, whoever worked on somebody is on its way to the same one again** (the lead, 23 December, of a fresh player: "placing many flights by hand every turn was the tiring part"): if it can get there, at the best space for it, and works there when the turn ends. It is her own order that goes on and no choice made for her. A flight with one turn of fuel left does not go by itself, for it would not come home; it lies idle and asks. His ships do the same. **For one order it works twice this turn, and rests the next** (the lead, 23 December): not more work, but all of it at once, past armor and past a size. A ship that keeps a place works too, on a foe that lies beside it, and it is in that foe's way: so a foe can be boxed in and crushed. When the foe is gone, the ship keeps the place where it is, beside her.
- **Sent to a free bay, it comes aboard at once**: whole again, fuel full, and a card in your hand. One order more and it goes out again, on whichever side. Not played, it lies in the next hand as well, on top of the five. (The lead, 23 December: "That is deploying, it is the game's own word." It took until the turn ended and the next turn to go out again: two turns of work for one ship, and nobody did it.)
- A ship that is out is not in the deck. **A ship that is lost is out of the deck for the rest of the fight.** None is lost for good: that was the third rule on the Frigate and the Destroyer, and a card has two at most, a part as well (the owner, 23 December: one sentence on the card where that can be done). What a part takes goes before what makes it useful in any deck.
- Fighters and Bombers have fuel for so many turns. Not aboard when it is gone, they are lost, and their wreck lies there as rubble.
- **Five ships out at most.** Parts change that.
- **Torpedoes** leave straight out from their bay when the turn ends, run so many spaces a turn, and hit the first thing in their way, yours too. A Torpedo turns once toward the other great ship, where a straight line then meets it (24 December). One that runs into rubble breaks that block, and the next one comes through. Where and when each arrives stands on the board. Whoever lies right before a bay, yours or theirs, keeps a torpedo or a mine in it, and a ship of yours keeps a gun from firing: so torpedoes are for what is further off, and guns for what lies beside her.
- **Guns** are few and heavy. One lies loaded in its bay until she fires. Fire costs an order and sets off every loaded gun, each at the first foe that comes past its bay within four spaces. When to let them go is the question, for a loaded gun takes the shot that is meant for her hull. **A gun that has fired stays in its bay, empty. One order loads it again**, and any card can take its place (the lead, 23 December): a gun is owned for the match, like a ship that is out. Three loaded guns on a side bring 1 more each. (Until 23 December a Gun brought 2 and a full side counted double: two of three guns never fired.)

Several ways to win come out of this, and no card names one: the swarm, a few great escorts, torpedoes that all arrive in one turn, the ram, the full side.

## What a run is

Three acts of nine, nine and six stops, a captain at the end of each. A captain who is beaten leaves one card of three of his deck, and besides that a part of his or his yard crew. A part sits at one of her six bays, and one says at which; where one sits already it comes off and is left behind. On the map too she swings late: one orders two stops ahead. All choices of an offer lie there at once. Passing a card pays nothing. Whatever has a drawback can be refused. How each kind of stop gives (one chooses, is given, finds) follows from what it is: `play/run/README.md`.
Hard is set against the player who knows: a first run played blind is lost, whoever knows cards well gets through the first act, and the strongest test player wins a third to a half of all Hard runs.

## What stays from before, and stands above taste

- What the page says will happen is what happens. Undo is always there and says what it takes back. The game never chooses for the player. No damage in the first turn that cannot be avoided.
- A press never spends a card. The odd rule is said at the start. Each blow is seen.
- She starts ponderous. Every other way to move is earned in the run, costs something of another kind, and is never needed to win.
- Every card has a job no other has. An upgrade does something new and not only more.
- **No line whose only work is to sound.** Names, rules, costs, choices, and the few words that say something true which cannot be seen. Silence is the default. Everything has a reason (`reasons.md`) and nobody says it.
- One picture of a whole fight is painted first. When it is chosen, she, the ships, the ice and the page are made after it, by one hand.
