# Down and up again

A house is a way there and back, not a fight to the death. Seven places in a row: roof, chimney, living room, hall, stairs, landing, desk.
Carry the present to the desk, leave it there, be out on the roof before the night is over.

## Four answers

1. **What can I always do?** Walk one room: 1 energy, noise 2. Shut a tap in the room: 1 energy. Leave the present at the desk: nothing.
2. **What does the special thing cost?** Noise has no price now and one later. Run makes two rooms of one energy and 3 noise; Tiptoe one room
   and none. Whoever that wakes stands between you and the roof, holds you there for an energy each, and hits.
3. **Why build around it?** Snow gets under every ear (Fresh snow: all night 1 quieter) and turns silent cards into long steps (Drift). Storm is
   paid for waking them (Thunder: energy and a card; Bells: noise is armour) and goes through them (Charge). Skittles bumps one into the other and
   is paid for that (Rebound). Snowball, Shoulder and Lullaby fit two of them each.
4. **How do I read a plan?** Dots and a pale figure show where each will stand, the red number on you what it takes, the heart what is left. A
   number at an ear is the noise it still sleeps through. All of it follows the card while you drag it.

## A turn

3 energy. A hand of 4 while you carry the present, since it takes a place in the hand; 5 from the moment it lies on the desk, and one card at once.
**That is what the present does: the way out is easier for you, and the house is awake.**

- **Noise** is heard where it is made and next door, by whoever sleeps. It comes off the number at the ear; at 0 they wake. Your own is made where
  you stop, not in rooms you run through; of a thing you push, where it lands.
- **Whoever is awake** stops you in its room, and holds you: each one makes your next move out of it dearer by 1.
- **Push** wakes what you push. If it bumps into somebody, both are dazed. Against the end of the house it alone is.
- **Dazed**: until the end of this turn it does nothing, hits nobody and holds nobody.
- **END TURN**: each that is awake moves, then hits if you share its room; the clock ticks; taps grow; armour and hand go; five or four new cards.
- **Won**: on the roof without the present. **Lost**: health 0, or the last moon is over.

Keys: 1 to 9 a card, arrows its target or a step, Enter plays, E ends the turn, U undoes (back to the last card drawn).

## Who is in the house

| | Regular | Hard | What it does |
|---|---|---|---|
| Walker (clock) | hits 9 | 13 | One room a turn, up and down between two rooms. Its tick is noise 1. Never asleep, unless you sing |
| Lump | ear 4 to 5, hits 11 | ear 3 to 4, 16 | Awake it fills its room: hits as you come in and if you stay. Nobody else gets past it either |
| Follower | ear 4 to 5, hits 7 | ear 3 to 5, 10 | Comes after you, two rooms a turn |
| Tap | 1 | 1 | 1 more each turn until shut. Whoever stops in its room is that much louder |

Health 40. The night has 7 turns, on Hard 6. Small house: clock, follower, lump. Wet house: tap and three sleepers. Full house: clock, tap, three
sleepers. Hard puts one more in each.

## Cards (energy, noise)

Plain, ten: 3 Tiptoe (1, 0: 1 room), 2 Run (1, 3: up to 2), 2 Hide (1, 0: armour 6), 2 Shove (1, 2: push 1), Hush (1, 0: ears here and next door +3).
**Snow:** Fresh snow (1), Drift (1, 0: 1 room and 1 more for each silent card before it), Hold breath (0, 0: draw 2 if you made no noise), Lullaby
(1, 0: one that is awake sleeps), Rug (0, 0: move a sleeper 1 room). **Storm:** Charge (2, 4: up to 3 rooms, nobody holds or stops you, those on the way
dazed), Ho ho ho (1, 4: all awake here and next door dazed), Thunder (1), Bells (1). **Skittles:** Bowl over (1, 3: push 3), Snowball (0, 1: daze one
within 2 rooms, the noise is there), Rebound (1), Shoulder (1, 2: 1 room, pushes on who is there).

## Cut, and why

- **Killing anybody.** Nobody has health. The first question here is where they stand, not how much is left of them.
- **The sleeper at the desk waking.** One more rule at the place where the turn is fullest.
- **A noise the follower goes after instead of you.** Good, but nobody would read it off the picture.
- **A bump that dazes for two turns.** It was in the first version, which was far too easy; one of several things made harder at once.
- **Falling off the roof.** Not built: pushing everybody out by the chimney would be the one plan worth having.

## Proof

`node test.mjs` (under a minute), `node table.mjs 12` for each house. `players.mjs` holds the lazy plans and the player that looks ahead.
