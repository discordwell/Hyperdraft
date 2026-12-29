# Depths

Two fleets in five depths of water. **You cannot shoot what you cannot see.**

You win by sinking the enemy Flagship. It has 25 hull, it lies somewhere in the water like every other boat, and it can fire, dive, hide and guard.

## The rules

**The water** has five depths: Surface, Periscope, Mid, Deep, Crush. Each side has room for 6 boats at each. A boat's card says which depths it can reach. Both Flagships start at Mid and can go down to Deep; Flagship Leviathan can go down to Crush.

**Dark or seen.** A boat the enemy has not found is a dark shape. The enemy sees the depth it lies at and the price that was paid for it, not what it is. Nobody can aim at a dark boat. It is numbered, so that both sides can speak of it. What makes it seen:

- The enemy **looks** at it. That costs 1 Sonar for each depth between it and the light, at least 1.
- It fires, or it guards.
- It lies in the light.

A boat that was found stays seen until it **dives**. At the lowest depth it can reach a boat has nowhere to dive: to hide again it must come up first.

**Your turn.** You draw a card and get 3 Torpedoes and 2 Sonar. What you do not spend is kept, up to 10 of each. Then, in any order and as often as you can pay:

- **Launch** a boat at a depth it can reach, or play an order. A launched boat can guard at once; it moves and fires from your next turn on.
- **Move** a boat one depth, once a turn each. Rising is free. Diving costs 1 Sonar.
- **Look** at a dark boat.
- **Fire.** A boat holds one torpedo and gets a new one at the start of your turn. It hits for the boat's power, 1 less for each depth between the two.

**Guarding.** A shot can be taken by a boat it passes: one that lies at a depth from the shooter's to the target's, those two included, and still has its torpedo. The guard takes the damage in place of the target and fires back at the same moment. A boat that fired on its own turn has no torpedo left to guard with until its next turn. A guard fires back and no more: what a card does "when you fire it" happens only on your own turn. Nobody is asked about a shot when no answer would change what comes of it.

**The light** sinks one depth every 3 rounds, for both sides. Everything in it is seen, and looking below it gets cheaper.

The side that goes second starts with 1 card, 1 Torpedo and 1 Sonar more. Nobody holds more than 10 cards; an empty deck costs nothing.

### Keywords

| Keyword | What it does |
|---|---|
| Pack | +1 power for each shot its side has already fired this turn |
| Silent | For 1 Sonar it stays dark as it fires: nobody can guard before it has been found |
| Homing | Its torpedo loses nothing to distance |
| Ambush | +2 power while it is dark |
| Quick | Fires on the turn it is launched |
| Ram | When it is fired and sinks a boat, the damage left over hits the other side's Flagship |
| Escort | Guarding does not use up its torpedo |
| Cover | Guards against any shot, whatever depths it crosses |
| Aircraft | Cannot guard |
| Pressure | +1 power for each depth it lies below the Surface |

## What a turn asks of you

- Whether to pay to look, and at which shape: its depth and its price are what you know of it.
- Which boats fire, which stay loaded to guard, and in what order: each guard stops one shot.
- Whether to come closer and hit harder, or to stay far and be hard to reach.
- What to do with the last Sonar: look, or dive and be gone.

## What each fleet wants

- **Wolfpack**: find one boat and let everybody fire at it. Every shot makes the next Pack shot bigger, and Saturation Strike takes the guards out of the sum for a turn. The greatest turn is laid out one turn ahead, where the other side can see it: Wolf Admiral lies in the water and Wolfpack Doctrine is played a turn before they count.
- **Silent Hunter**: stay unfound. Its boats hit harder while they are dark. A den in a Cold Layer, a Phantom that grows for every turn nobody finds it, and Black Sea Doctrine, which hurts the enemy Flagship for every boat still dark.
- **Carrier**: hide nothing and show everything. It holds the Surface with Drones and frigates, lights the depths from above, and its torpedoes lose nothing to distance.
- **Deep Strike**: go down for profit. Its boats pay, draw, strike or come back when they dive, and hit hardest at Crush.

How to play each of them, for a person or an AI, is in `src/table/guides/depths/`.

## The page

`frontend/src/table/games/depths/`. The sea is painted in the browser (`scene/paint.ts`) and everything that moves in it is drawn by one `Stage` (`scene/stage.ts`): React says how things stand and what has just happened, springs do the rest. The boats are cut from the cards' own paintings (`hulls/`). What a hand takes hold of are the frame's `Thing`s, which ride on the boats. `beats.ts` says what each of the server's beats looks like; a card that strikes without a torpedo gets its look in `BLOWS`, and where an order goes that does no damage is `goesTo`.

The change of turns is `Telegraph.tsx`, the course of the match on its last page `Story.tsx`, the back of a card `Back.tsx`.

Its music (`music.ts`, 29 December 2026) is a boat under way at night, in D minor because the bell, the Sonar and the end of a match are. Twelve sections of eight bars go round in five minutes and never come back quite the same; one phrase, A D E F E D, is the boat's own. At the door there is no engine yet. In a match it runs three strokes to a bar; once a Flagship has lost a quarter of its hull, or three boats lie on the ground, twice as many and a valve that ticks. When theirs is at 40 of 100 or less the harmony brightens and the engine gallops; when yours is, the engine stops, the bass goes down step by step and the hull beats like a heart.

The wiki is `src/wiki/depths.py`; `tests/table/test_depths_rules.py` plays what it says.

## What the screen must make plain

- The five depths, how far the light has come and in how many rounds it sinks again.
- Which of your boats the enemy sees now, and which are dark.
- For a dark shape: its depth, the price paid for it, and what a look costs.
- For a boat you are about to fire: the damage to each target, what distance takes off it, and which enemy boats lie in the torpedo's way with a torpedo of their own: what each would take and give back, and the worst that can come to your own boat. A dark shape in the way may be one of them, so there the number is a question mark.
- When a torpedo comes at you: who can guard, what the guard takes and what it gives back, and what happens if you let it through.
- Which boats still have their torpedo and their move.
- Hull of both Flagships, Torpedoes and Sonar of both sides, cards in both hands.

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** 31 ±7 of 100 matches with the Wolfpack ended in one turn that takes 15 hull or more, on Regular as on Hard; it was two thirds of all its wins, and yet the fleet won least (45 ±8). Regular beats Hard in 36 ±8.
- **That turn has to be earned (the owner, 28 December 2026).** Wolf Admiral loads the others when it is fired and no longer as it is launched, Wolfpack Doctrine counts from the next turn on, and Quick Reload does not load the Flagship, which nobody has to bring there. No cost, power, hull or list was touched. On the same 165 deals: 29 one-turn ends of 100 before, 20 after (9 ±7 fewer), in rounds 1 to 3 8 before and 3 after; the Wolfpack wins 45 before, 41 after (5 ±7 fewer). Against the Carrier it wins only 28 ±12 (34 ±12 before). In a quarter of the turns that are left the whole blow lay in the water a turn before. In the others a card out of the hand made up the rest: mostly Quick Reload on a strong boat, or a Pack Runner, launched and fired last.
- **The Wolfpack's boats live long enough to strike together (29 December 2026).** It was the weakest fleet against all three, most of all against the Carrier. Its boats died before the turn they had gathered for, so four of them have 1 more hull (Wolf Cub 3, Coastal Raider 4, Pack Leader and Old Campaigner 5) and lie there longer for the other side to see; no power and no cost was touched. Two Periscope Sweeps and Long Hunter, which lay in the hand, gave way to a Coastal Raider, The Ace and a Pack Leader. Long Hunter is in no fleet now and stays in the code. Regular, 1172 same deals against each fleet, before and after: Carrier 25 ±2 and 42 ±3, Silent Hunter 39 and 38, Deep Strike 31 and 38. Of 100 matches 21 ended in one turn of 15 hull or more before and 24 now; of the Wolfpack's wins that is 67 of 100 before and 62 now. Hard, 108 same deals against the Carrier: 16 ±7 and 35 ±9. Then the Carrier gave one Drone Swarm for a third Chart Plot (1078 same deals each on Regular: 59 of 100 against the Wolfpack before and 55 after, Silent Hunter 57 and 57, Deep Strike 52 and 47). As both lists stand now, the Wolfpack wins 42 ±7 of 100 against the Carrier on Hard (179 fresh deals).
- **Two lists of a fleet are compared with `scripts/table/lists.sh`:** the same deals for each, the rules compiled, about a thousand matches of Regular in eight minutes. It takes cards in and out and puts another number on a card.
- **Do not write over `src/ai/depths/judge.json` with what `scripts/table/learn.py` gives alone.** A second step came after it, which the repository does not hold: the weights shaken at random in 4,248 quick matches, and who won fitted on the shake. That took the hoarding out, and the result won 55 of 100 on Hard against the weights before it (292 matches). The scripts are on the branch `saved/cards-labs`, `coordinator/reports/next/kept/depths/` (`es2.py`, `esfit.py`).
- **Charge Pattern cannot be aimed at the Surface,** where all boats of the Carrier fleet live: the Carrier won 32 of 100 when it could, 43 since. It costs 1 Torpedo and 1 Sonar on purpose, to be payable beside a boat: it is Deep Strike's answer to the one big turn of the Wolfpack (33 of 100 at a dearer price, 43 at this one).
- **The Flagship hides, and starts at Mid.** From the Surface 72 of 100 shots went at it and hiding had no point; from Mid it is 53.
- **Income is a flat 3 Torpedoes a turn.** With 2 the hands clogged and cards of 5 and more were never launched; with one more for each depth of light the hands ran empty.
- **A Listening Post takes a torpedo only from a boat launched at its depth,** not from one that moves there: when it took from both, Silent won 71 to 79 of 100 against the Wolfpack.
- **Do not take cards from the old set as they are** (`src/cards/depths/submarine_fleet`): it has names of real officers, and paintings with eagles and iron crosses. That is why many cards wear a painting made for another card.
- **Whatever is drawn over the water must be told to `scene/crowd.ts`,** or a boat's numbers and names lie on it. Five points of 28 December were this one cause (P7, P15, P16, P19, P20 in `hands/depths.md`): the dive arrow, the other side's counters, the names of the depths, the small card on a phone and the post with the flags.
- **Where a boat lies is remembered in two ways** (`Berths` in `scene/layout.ts`): where she stood this turn, and where she would like to lie. The second is written down for a boat that nobody put anywhere too, so ask whether somebody did before you ask where.
- **Two boats of one depth keep water between them** (`AIR` in `scene/crowd.ts`): hulls that crossed by a little cost nothing, and in 20 of 100 pairs with room beside them two lay on each other; 5 now, over the recorded match. In the upper corners no ship lies under the small cards of standing orders or, on a phone, under what they have (`reaches` in `scene/layout.ts`).
- **Whose boat is whose is seen in a blurred picture (29 December 2026).** One line parts the sea at every depth, and no boat lies across it (`parts` in `scene/layout.ts`; it stands in the middle where both have room, and moves only between two turns). Theirs are red: the keel, the outline of a dark one, the plates of their numbers (`flies` in `scene/hulls.ts`). Tried in stills of the four fullest tables, on a phone held sideways: the line alone leaves a stranger to learn which side is his, the colour alone still has the rows run through each other.
- **Whoever fires and whoever is hit are both in the picture:** the eye goes only as close to a strike as both are whole (`frames` in `scene/stage.ts`).
- **What is written over the water is an icon and its number.** The two sentences that told once what a shield means are gone (29 December 2026): beads run from a boat that can guard to the torpedo, a sight lies on the one that is fired at, and an alarm says that it is one's own move.
- **Pulled onto a dark enemy, a boat that could fire stays and says why she cannot;** one that has fired goes to that depth. Players wanted both (24 and 29 December).
- **Little is little and great is great (29 December 2026).** A hit of 2 lies some 10 dB under the end of a Flagship, a heavy ship shakes the sea as she goes in, and each further shot of a turn comes sooner (`FASTER` in `beats.ts`). That follows from how many shots were fired and from nothing else: a shot that nobody could step into takes as long as one that somebody could, or its time would tell.
- **A card of theirs is held up in their own water, in red, where it covers least** (`shownAt` in `scene/crowd.ts`). Over the hand it was taken for one of mine; in one fixed place it lay on boats (29 December 2026).
- **The first hand lies large, with what each card does in words, until something is pressed** (`FirstHand.tsx`; decided by the coordinator, 29 December 2026: a first hand may be read, a table in a fight is seen). Neither side begins before that; the frame waits (`wait(on, 'hand')`). Nothing is chosen in it, so a hand of which every card has lain in a first hand on this browser before goes down by itself after 1.2 s; a press sends it down at once either way.
- **A boat's card is the boat herself,** her cut-out hull in the water she is made for (`Swims` in `Face.tsx`), in the hand, taken up and read alike. Her old painting is seen in the wiki and on the doors only.
- **An order in the hand shows at every boat what it will change** (`orderAt`, `coming` in `Board.tsx`): read off the previewed board, and for a doctrine its sign at each boat it is about. A new order needs a line there if the board does not say it by itself.
- **The picture of the blow is the truth, and the match is where its number comes from:** a `Blow` carries `was`, her hull by the match before it. As it strikes, `Struck` in `losses.ts` holds what it leaves, and her shield shows that only while the match still says `was`; from the match's next number on it shows that one. Nothing is read off the page or written into it: the blow and the match come in either order, and on a busy machine a hit was taken off twice.
- **A lit arrow lies over every boat** (`OVER_BOATS`), clear of her own numbers too, and stays where it is while she is held.
- **Your turn is called by the beat of your card** (`calls` in `beats.ts`) where their turn ends with a blow, so that the sign stands between what they end with and what yours brings.
- **A newly painted boat goes into the water with one command,** `python scripts/depths-hull/put.py`: it takes every picture that has come to `assets/card_art/depths/fleet/` (orders: `docs/cards/orders/depths-boats.json`), cuts it out, floats it at its waterline and measures its black shape and size; `--look` shows it first, `--sheet` all boats side by side. A boat without a new picture keeps its old hull.
- **A new hull: look at both its ends.** Four were cut off straight by the edge of their painting. Players saw it on the Night Hunter and on Aurora.
- `client-tests` can end with exit 1 though every test passed ("document is not defined", from `stands` in `frontend/src/turning.ts`, after the last test of Depths). It comes by chance: run it again.

**Tried, and did not work**

- Evening the Wolfpack by its list alone (29 December 2026): seven bundles of two to four swaps among its own cards, 185 same deals each against the Carrier on Regular, win 22 to 28 of 100 where the old list won 23, and single swaps are lost in the chance. And on top of what stands now, 495 matches each: an Echo Repeater or a Hammerhead for a Quick Reload, or an Echo Repeater for a Saturation Strike, makes the one great turn rarer by 2 to 4 of 100 matches and costs as many wins; an Old Campaigner for a Wolf Admiral or a Pack Runner changes nothing. Power 2 for Echo Repeater adds nothing either. In the Carrier, a Chart Plot for a Hunter-Killer takes 7 of 100 from it against Deep Strike, and an Escort Frigate with 4 hull changes nothing.
- Keeping the Flagship down or in the dark: a price on every rise into sight 42 and 44 of 100 on Hard, a ban on Regular 41 (512 matches). Only a rise for a shot of 1 has a price, and only on Hard.
- A small net as the judge: it foretells the winner better and wins 49 (100 matches). A Hard that sees everything wins 52, a search for the enemy's win 46 and took half as much time again.
- Counting pairings without play-outs: Carrier against Wolfpack 46 of 100, with the real Hard 66. The fast table tells which way a card pushes, not where a pairing stands.
- Pack only for a boat that has neither moved nor been launched this turn, on top of the Admiral that must be fired: 36 wins of 100 after 46, and 24 one-turn ends after 28 (the same 99 deals). Pack not in the turn of the launch alone, which hits only the Pack Runner: 33 wins and 17 one-turn ends (75 deals, on top of what stands).
- Quick Reload loading each boat only once a turn, on top of what stands: 38 wins of 100 after 40, and 21 one-turn ends after 21 (the same 156 deals). A boat that fires three times is a picture one remembers, and seldom what ends a match.
- Weakening Wolf Admiral to hold the Wolfpack: 61 of 100 after 64. Answers in the other fleets work; but a third Bathyscaphe in Deep Strike took the Carrier from 37 to 15 against it.
- Choosing cards by "won with this card in the opening hand": off by 13 to 20 points by chance alone.
