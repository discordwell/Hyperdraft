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
| Pack | +1 power for each shot your side has already fired this turn |
| Silent | Pay 1 Sonar as it fires, and it stays dark: nobody can guard before they have found it |
| Homing | Its torpedo loses nothing to distance |
| Ambush | +2 power while it is dark |
| Quick | Fires on the turn it is launched |
| Ram | When you fire it and it sinks a boat, the damage left over hits the enemy Flagship |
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

- **Wolfpack**: find one boat and let everybody fire at it. Every shot makes the next Pack shot bigger, and Saturation Strike takes the guards out of the sum for a turn.
- **Silent Hunter**: stay unfound. Its boats hit harder while they are dark. A den in a Cold Layer, a Phantom that grows for every turn nobody finds it, and Black Sea Doctrine, which hurts the enemy Flagship for every boat still dark.
- **Carrier**: hide nothing and show everything. It holds the Surface with Drones and frigates, lights the depths from above, and its torpedoes lose nothing to distance.
- **Deep Strike**: go down for profit. Its boats pay, draw, strike or come back when they dive, and hit hardest at Crush.

How to play each of them, for a person or an AI, is in `src/table/guides/depths/`.

## The page

`frontend/src/table/games/depths/`. The sea is painted in the browser (`scene/paint.ts`) and everything that moves in it is drawn by one `Stage` (`scene/stage.ts`): React says how things stand and what has just happened, springs do the rest. The boats are cut from the cards' own paintings (`hulls/`). What a hand takes hold of are the frame's `Thing`s, which ride on the boats. `beats.ts` says what each of the server's beats looks like; a card that strikes without a torpedo gets its look in `BLOWS`.

The wiki is `src/wiki/depths.py`; `tests/table/test_depths_wiki.py` plays what it says.

## What the screen must make plain

- The five depths, how far the light has come and in how many rounds it sinks again.
- Which of your boats the enemy sees now, and which are dark.
- For a dark shape: its depth, the price paid for it, and what a look costs.
- For a boat you are about to fire: the damage to each target, what distance takes off it, and which enemy boats lie in the torpedo's way with a torpedo of their own: what each would take and give back, and the worst that can come to your own boat. A dark shape in the way may be one of them, so there the number is a question mark.
- When a torpedo comes at you: who can guard, what the guard takes and what it gives back, and what happens if you let it through.
- Which boats still have their torpedo and their move.
- Hull of both Flagships, Torpedoes and Sonar of both sides, cards in both hands.
