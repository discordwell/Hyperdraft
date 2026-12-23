# The fight

## The door: what the rules say to the page and to the players

`rules.mjs` gives `start(seed, fight, 'hard' | 'regular', { deck, parts, lights, of, taken, next, at, act })`, `legal(state)`, `step(state, key) -> { state, events }`, `see(state)`, `over(state)`, `losses(state)` (three turns played through, for the rows at the left), `worth(state)` (the short list for the players). The state is plain JSON and follows from its seed. `step` never changes the state it is given. Every place, in keys and in `see`, is a place on the board itself: `[x, y]`, y down.

### Ids

`me` is she. `f7` is a foe. `s9` is anything small: a ship of hers, a torpedo or a mine of either side. Bays 0, 1, 2 are port bow, middle, stern; 3, 4, 5 the same to starboard.

### Keys

| Key | What it does | When |
|---|---|---|
| `card:<uid>:<bay>` | lays a ship, a torpedo, a mine or a gun on a bay. It leaves when the turn ends; flights that "leave at once" are out at once, and can be sent in the same turn | the bay is open and empty |
| `card:<uid>:<foe id>` | an order card for a foe (Grapple) | at once |
| `card:<uid>:me` | an order card for her or for all (Scramble, Recall, Again, Run Again, Full Burn) | at once |
| `card:<uid>:w-1`, `w1` | Swing Now, to port or to starboard | at once |
| `send:<ship id>:c<x>,<y>` | the ship goes there now. **It keeps that place beside her, next to a foe too: there it works on the foe and stands in its way.** (Until 03:55 a ship beside a foe was always with that foe, and so never in its way.) | once a turn, for nothing |
| `send:<ship id>:<foe id>` | the nearest free place beside that foe, and **from now on it stays with that foe** and goes where it goes | |
| `send:<ship id>:s<id>` | a flight goes for one torpedo of theirs and takes it out when the turn ends | |
| `send:<ship id>:<foe id>:pull` | an upgraded Pusher: it pulls that foe along instead of shoving it | |
| `send:<ship id>:b<bay>` | it goes into that bay now, takes what is shot at the bay, and is aboard when the turn ends: whole, fuel full, in the hand next turn | the bay is open and empty |
| `wheel:-1`, `wheel:1`, `fire`, `end`, `tugs:-1`, `tugs:1`, `ring:1`, `ring:-1` | as before | |

`legal(state)` gives `{ key, kind, text, to, undo }`. `kind`: `end`, `helm`, `fire`, `card` (with `card: <uid>`), `send` (with `ship: <id>`). `to` says where the finger presses: `{ own: [cells of her deck], beside: [cells] }` for a bay, `{ id }` for a foe or a torpedo, `{ cell }` for a place, `{ wheel }`. A place that lies beside a foe has `with: <foe id>` as well: a ship there works on that foe.
`refuses(state, uid or ship id)` gives `[{ to, why }]`: where it cannot go, and why, in a few words.

### What `see(state)` gives

- `ships`: `[{ id, kind, card, name, cell, face, hull, of, fuel, move, sent, on, bay, next, does, work, hit, ends, cells, foes, bays }]`
  - `card` the id of its card, `kind` the same without the upgrade; `hull` of `of`; `fuel` the turns it has left (`null`: it needs none; at 1 it must come aboard this turn).
  - `sent`: it has been sent this turn and cannot be sent again. `on`: the foe it stays with, or null. `bay`: the bay it lies in, coming aboard, or null.
  - `next`: where it lies after End turn. `does`: what it will do, in a few words with its number, or `''`. `work`: the same as `{ to, n }`.
  - `hit`: what will be shot at it this turn. `ends`: how it is gone after End turn, or null: `lost`, `fuel`, `home`, `spent`.
  - `cells`, `foes`, `bays`: where it can be sent now: `[[x, y]]`, `[foe or torpedo id]`, `[bay]`.
- `out`: `[ships out or on their way out, how many may be]`.
- `me.bays[b]`: `{ bay, side, cells, at, holds, id, card, n, hull, of, shut }`. `holds`: `null`, `'gun'`, `'torpedo'`, `'mine'`, `'out'` (a ship on its way out), `'home'` (a ship coming in: `ship` is its id). `id` the card in it, `n` what a gun brings now. `next`: where what lies in it will be after End turn, `run`: of a torpedo in it, as below. `shut`: why no bay card goes there this turn: `null`, `'steam'` (it has fired), `'hit'`, `'boarded'`.
- `me.full`: `{ port, starboard }`: three loaded guns on that side, each counts double.
- `foes[i]`: as before, and `size`, `reached` (what will reach it this turn as things stand), `by` (`[{ id: ship id, 'torpedo' or 'gun', n }]`), `ends` (`null`, `'destroyed'`, `'crushed'`, `'taken'`, `'left'`), `held` (turns it cannot move), `next` (where it lies after End turn).
- `small`: every small piece for the picture: her ships (`ship: true`), torpedoes, mines. `mine: true` for hers. A torpedo has `run: [{ in, cells, meets, n }]`: turn by turn where it goes, and whom it meets.
- `hand`: `[{ uid, id, cost }]`. `piles`, `crew` (orders left, orders), `falls`, `comes`, `turn`, `note`: as before. `gone`: the cards that are out of the deck for the rest of the fight, `lost`: those among them that are lost for good. The run reads `lost` when a fight is over.

### Events, in the order they happen

`go`, `turn`, `shove`, `shot`, `gun`, `hit`, `gone`, `held`, `new`, `order`, `state` are what they were, for foes, torpedoes, ships and her: `../board/acts.js` reads them. New:

| Event | When |
|---|---|
| `new { piece, bay }` | a ship, a torpedo or a mine has left its bay |
| `work { id, to, n, how }` | a ship of hers does its work; the `hit` it makes follows. `how`: `hit`, `clear`, `guard`, `shove`, `pull`, `board`, `send` |
| `gone { id, why }` | for a ship: `destroyed`, `fuel`, `home`. For a foe also `taken` (boarded), `crushed`, `left` |
| `home { id, bay, card }` | a ship is aboard |
| `shut { bay, why }` | a bay was hit and is shut next turn. One that has fired is too: its `gun` says it |

### End turn, in this order

1. Her ships work: first whoever takes out torpedoes and flights, then whoever hits, then boats that board, then whoever shoves.
2. Torpedoes run, hers and theirs. What was told turns ago comes down.
3. They fire where they have aimed. The first thing in the line takes it.
4. They move. Ships that stay with a foe go with it.
5. She goes ahead or swings, and her guns fire if told to. Ships that keep a place beside her go with her; when she swings they stay on the ice and step clear.
6. The bays open: what lies in them goes out, what has come in is aboard. Fuel is counted.
7. Who is still to come comes. They aim for the next turn.

### For the foes' hand

`state.ships`: `[{ id, kind, card, x, y, face, hull, fuel, sent, on, bay, keep, ... }]`. In `grid(s)` she is 1, a ridge 2, foe i is 10 + i, ship i of hers 40 + i, torpedo i 70 + i. A shot that meets a ship: `hurt(s, s.ships[v - 40], n, by)` from `ships.mjs`. A shot at her: `hitHer`, which gives it to what lies in that bay. A foe that is shoved has so many spaces less to go this turn (`f.slow`), one that is held cannot go. A foe goes only where a way is free: ships can box it in.
