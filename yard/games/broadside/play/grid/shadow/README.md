# The fight

## The door: what the rules say to the page and to the players

`rules.mjs` gives `start(seed, fight, 'hard' | 'regular', { deck, parts, lights, of, taken, next, at, act })`, `legal(state)`, `step(state, key) -> { state, events }`, `see(state)`, `over(state)`. The state is plain JSON and follows from its seed. `step` never changes the state it is given.

New for the ships that stay out (the first draft; the rules hand keeps this true):

| Key | What it does |
|---|---|
| `card:<uid>:<bay 0-5>` | lays a ship, a torpedo or a gun on a bay. Bays 0, 1, 2 are port bow, middle, stern; 3, 4, 5 starboard |
| `card:<uid>:<foe id or 'me'>` | an order card, at once |
| `send:<ship id>:c<x>,<y>` | the ship goes to that place now, and keeps it beside her |
| `send:<ship id>:<foe id>` | it goes to that foe now and stays with it |
| `send:<ship id>:b<bay>` | it comes aboard there when the turn ends |
| `wheel:-1`, `wheel:1`, `fire`, `end` | as before |

`see(state).ships`: `[{ id, kind, card, cell, hull, of, fuel, move, sent, on, bay, next, does, cells, foes, bays }]`. `on` the foe it stays with, `next` where it lies after End turn, `does` what it will do there in a few words with its number, `cells`, `foes`, `bays` where it can be sent now. `see(state).foes[i]` has `size` and `reached`: what will reach it this turn as things stand.
Events in the order they happen: `launch`, `go`, `work`, `run` (torpedoes), `shot`, `broke`, `lost`, `home`, `move`, `her`, `crush`, `aim`.
