# The fight

## The door: what the rules say to the page and to the players

`rules.mjs` gives `start(seed, fight, 'hard' | 'regular', { deck, parts, lights, of, taken, next, at, act })`, `legal(state)`, `step(state, key) -> { state, events }`, `see(state)`, `over(state)`, `losses(state)` (three turns played through, for the rows at the left), `worth(state)` (the short list for the players). The state is plain JSON and follows from its seed. `step` never changes the state it is given. Every place, in keys and in `see`, is a place on the board itself: `[x, y]`, y down.

### Ids

`me` is she. `f7` is a foe. `s9` is anything small: a ship of hers, a torpedo or a mine of either side. Bays 0, 1, 2 are port bow, middle, stern; 3, 4, 5 the same to starboard.

### Keys

| Key | What it does | When |
|---|---|---|
| `card:<uid>:<bay>:<far>` | a mine only: lays it on that bay, and it goes `far` spaces out from there, 1 to 3. The key's `to` is `{ cell }`, the place where it will lie when this turn has ended. Without `far` it is 1, and `to` is the bay. While it lies in the bay, `lies` of that bay is its place, and moves when her orders move her | the bay is open and empty, and nothing lies on that place |
| `card:<uid>:<bay>` | lays a ship, a torpedo, a mine or a gun on a bay. It leaves when the turn ends; flights that "leave at once" are out at once, and can be sent in the same turn | the bay is open and empty |
| `card:<uid>:<foe id>` | an order card for a foe (Grapple); `card:<uid>:him` on the other great ship | at once |
| `card:<uid>:me` | an order card for her or for all (Scramble, Recall, Again, Run Again, Full Burn, Barrel Roll, No Time to Weld) | at once |
| `card:<uid>:off<way>` | Jettison, out of one of her sides: 0 ahead, 1 to starboard, 2 astern, 3 to port, and with the (+) `off` alone, out of every one. `to: { cells }`, the spaces it can fly through | it takes every order of a turn. The hand goes to the pile at once, and flies out when the turn ends |
| `card:<uid>:w-1`, `w1` | Swing Now, to port or to starboard | at once |
| `card:<uid>:bow` | a Wrecking Ball goes into the same tube and stays there for the fight | she swings: whoever lies in that quarter when everybody has gone takes 4 |
| `card:<uid>:go-1`, `go1` | Sidestep, three spaces to port or to starboard. `to: { cells }`, the spaces she will lie on; the mass can leave her fewer | whoever small lies right beside her there is held at once, she goes when the turn ends |
| `card:<uid>:call-1`, `call1` | Called It: she says that he swings next to port or to starboard. `to: { cells }`, the spaces beside his bow that it comes round to from where he lies after this turn | it stands until he swings. One that he sealed is counted as its turn begins, one with his Bow Thrusters or near the mass as he orders it |
| `card:<uid>:me` of Hit and Run | her ships work there and then: `work`, `hit` and `gone` come with this key and not with `end`, and the match can be over by it. Each of them can be sent its whole way again | at once |
| `card:<uid>:gun<bay>`, `card:<uid>:guns0`, `guns3` | Loose Cannon: the loaded gun of that bay is out at once as a ship of the kind `cannon`; with the (+) all of her port side or of her starboard side. `to: { own }`, the bays they leave | at once |
| `load:s<id>` | such a gun is loaded where it lies, for an order. `to: { id }` | at once |
| `card:<uid>:bow` | a Torpedo, a Slow Torpedo or a Spread goes into the tube at her bow. `to: { own: [the middle of her bow], beside: [the spaces right before it], tube: true }` | leaves straight ahead when the turn ends |
| `send:<ship id>:c<x>,<y>` | the ship goes there now. **It keeps that place beside her, next to a foe too: there it works on the foe and stands in its way.** (Until 03:55 a ship beside a foe was always with that foe, and so never in its way.) | once a turn, for nothing |
| `send:<ship id>:<foe id>` | the nearest free place beside that foe, and **from now on it stays with that foe** and goes where it goes | |
| `send:<ship id>:s<id>` | a flight goes for one torpedo of theirs and takes it out when the turn ends | |
| `send:<ship id>:<thing>:c<x>,<y>` | a Hauler takes that thing along and sets it down on this space. `<thing>`: `s<id>`, a mine, a torpedo or a ship of hers (with the (+) a mine or a torpedo of theirs), or `r<x>,<y>`, the block of rubble that lies there. `to: { cell, along: <thing> }`, `cell` the place of the thing: the Hauler itself comes to lie beside it. A ship it has set down is not sent on in that turn. Sent anew, without the thing or with another one, the thing goes back to where it lay | once a turn, for nothing, and in the turn it is laid as well |
| `send:<ship id>:<foe id>:pull` | an upgraded Pusher: it pulls that foe along instead of shoving it | |
| `send:<ship id>:b<bay>` | it is aboard at once: whole, fuel full, a card in the hand. The bay stays free, and the card can be laid in the same turn. Not laid, it lies in the next hand as well | the bay is open and empty |
| `wheel:-1`, `wheel:1`, `fire`, `end`, `tugs:-1`, `tugs:1`, `ring:1`, `ring:-1` | as before | |

`legal(state)` gives `{ key, kind, text, to, undo }`. `kind`: `end`, `helm`, `fire`, `card` (with `card: <uid>`), `send` (with `ship: <id>`). `to` says where the finger presses: `{ own: [cells of her deck], beside: [cells] }` for a bay, `{ id }` for a foe or a torpedo, `{ cell }` for a place, `{ wheel }`. A place that lies beside a foe has `with: <foe id>` as well: a ship there works on that foe.
`does(state, key)` of a `send` key: what comes of that order when the turn is played, `{ work, ends, breaks }`, kept for the state. `work` as in `see`, and `lands` with every blow: how much of it comes to the one it is meant for, which is less than `n` where a guard or his Drones take it. `breaks`: who is destroyed for it. `brings(state)`, for each side of him, adds the same up over all of hers.

`stands(state, key)` of a `send` key to a space: what the ship does from there beyond its own blows, `{ stops, next }`, kept for the state. `stops`: `{ id, in, left, of }`, the blows to her that come to less for it, `in: 1` with this End turn and `2` with the one after, `left` of `of` hull; a torpedo that would come later still has `in: 3` and `of: null`. `next`: each order that brings the ship to a foe in the turn after, `{ to, work, ends, breaks }` as `does` gives it for that turn. What he has sealed is not in it.
`refuses(state, uid or ship id, thing)` gives `[{ to, why, is, n }]`: where it cannot go, and why, in a few words; of a ship also as a sign of `../board/icons.js` and its number (`far` 2: two spaces are missing). `see(state).me.silent`: why Fire cannot be ordered, or `null`.

`WORDS.cards[id]` and `WORDS.parts[id]`: `brief` is one sentence of at most 60 letters, true by itself, for the face of the card. `text` is the whole rule, `short` the name on a chip.

### What `see(state)` gives

- `ships`: `[{ id, kind, card, name, cell, face, hull, of, fuel, move, sent, on, next, does, work, hit, ends, cells, foes, bays }]`
  - `card` the id of its card, `kind` the same without the upgrade; `hull` of `of`; `fuel` the turns it has left (`null`: it needs none; at 1 it must come aboard this turn).
  - `canTwice`: one order, `twice:<id>`, and it works twice this turn, and that does something as things stand. `twice`: it has that order; `work` then holds both blows, `does` their sum. `rests`: it worked twice the turn before and does nothing now.
  - `sent`: she has sent it this turn. It can be sent again, as often as she likes: `cells`, `foes`, `him` and `bays` are told from `from`, where it was as the turn began. Its keys in `legal` have `again: true` then. `on`: the foe it stays with, or null.
  - `stays`: the id of whom it is with again by itself as this turn began, or null: it worked on that one when the last turn ended. A `go` in the events of `his` moves it there (in a short fight in those of `end`). Null as soon as she sends it.
  - `loot`: of a Burglar, what it would take from each it can be sent to: `{ him: [[bay, card]], foes: [[id, card]] }`. Its `work` is `{ to, n: 1, how: 'rob', card, bay }`, `bay` only of a great ship, and `ends` is `home`; in the hand `home` follows with the same card.
  - `done`: it has done its work of this turn already (Hit and Run).
  - `hauls`: of a Hauler of hers, what it can get beside: `[{ id, cell, along, why, cells }]`. `cells`: where it can set that thing down. `along`: it has taken it there this turn. `why`: why it cannot go along, or null. `hauled: true`: this ship was taken along this turn, and nobody sends it on.
  - `gun`: of a gun that is out as a ship (Loose Cannon), `{ id, n, waits, load }`: which gun it is, what it brings when it goes off, whether it waits for Fire, and whether it can be loaded now. `load` of the ship is 1 while it is loaded.
  - `guards`: of a Guard Flight, `{ n, who }`: so many hits it still stops this turn, and for whom: `me`, `him` or the id of a ship of its own side, null when it lies beside nobody. Its `foes` are the ships of its own side it can be sent to, with keys as for a foe. Its `work` is `{ to: who, n, how: 'guard' }`; the event has `by`, who struck, and the board has it fire at that one.
  - `idle`: it is out, does nothing this turn as things stand, and could get to somebody it can work on; to send it costs no order. What it could stop of his is in `stops(s)`, by its id; there `guns` are his guns together, `ram` is his bow, and a Grapple that is at her is always one of them, and `by` says who can break it (nobody: an empty list).
  - `next`: where it lies after End turn. `does`: what it will do, in a few words with its number, or `''`. `work`: the same as `{ to, n }`.
  - `hit`: what will be shot at it this turn. `ends`: how it is gone after End turn, or null: `lost`, `fuel`, `home`, `spent`.
  - `cells`, `foes`, `bays`: where it can be sent now: `[[x, y]]`, `[foe or torpedo id]`, `[bay]`.
- `out`: `[ships out or on their way out, how many may be]`.
- `me.bays[b]`: `{ bay, side, cells, at, holds, id, card, n, hull, of, shut }`. `holds`: `null`, `'gun'`, `'torpedo'`, `'mine'`, `'out'` (a ship on its way out). `id` the card in it, `n` what a gun brings now. `next`: where what lies in it will be after End turn, `run`: of a torpedo in it, as below. `windows` (her own torpedoes, against a captain): `[{ by, in, n }]`, one for each way of `him.cone`: in which turn it meets him if that is what he has sealed, and with what; `in: null` where it passes him by. `reach` (her own guns): `[{ in: 1, cells }, { in: 2, cells }]`: every space it comes to this turn, from each place she passes, and next turn if it has not gone off; small ships that may stand in its way are not reckoned with. For a card in hand over a bay, ask `see(step(state, key).state)`: that is how the page draws it before it is laid. `shut`: why no bay card goes there this turn: `null`, `'steam'` (it has fired), `'hit'`, `'boarded'`.
- `me.tube`, `him.tube`: what lies in the tube at a bow, in the words of a bay: `{ bay: 'bow', side: 'bow', at, cells: [the middle of her bow], holds: null | 'torpedo' | 'ball', id, shut: null, next, run, windows }` (`windows` only for hers). Nothing there: `holds: null`. `waits: true` and no `next`: rubble or a ship of its own lies right before the bow, and it stays in until that is gone. A Spread leaves it as three: `run[i].cells` are those of all three and `n` what they bring together. Its events are those of a bay with `bay: 'bow'`: `new`, then `go`, or `held`, `hit`, `gone` when the bows touch.
- A Wrecking Ball in it has `holds: 'ball'` and neither `next` nor `waits`: it stays. When its ship has swung and everybody has gone comes the event `sweep`, `{ id, by, cells }` (`by`: 1 to starboard, -1 to port; `cells`: the spaces it comes through; `astern` for the upgraded one), and then the `hit` of each one it meets, `by: 'ball'`, his great ship with `bay: -1`.
- `me.full`: `{ port, starboard }`: three loaded guns on that side, each counts double.
- `me.orders` has `slide: -1` or `1` in the line that says she goes to port or to starboard (Sidestep). Her `go` events of that turn carry the same as `aside`. A great ship she takes along has a `shove`, and a `hit` with `by: 'side'` for every space.
- `me.thrown`, only where there is one: `{ n, cells }`: so many cards fly out when this turn ends (Jettison). `cells`: for each side of her they go out of, the spaces they can fly through.
- `wait`: Wait for It as long as theirs wait this turn: `{ ids, bays, falls }`, the ships, torpedoes and small foes that stand, those of his bays whose gun does not fire, and the shots that are told already. `waiting(s)` says the same of whom it would stop if it were laid now. `twice`: true in the turn after it, in which they do everything twice. Each of those bodies has `rests: 'told'` in the one turn and `eager: true` in the other, and in the one a told shot comes down a turn later (`falls[].in`).
- `foes[i]`: as before, and `size`, `reached` (what will reach it this turn as things stand), `by` (`[{ id: ship id, 'torpedo' or 'gun', n }]`), `ends` (`null`, `'destroyed'`, `'crushed'`, `'taken'`, `'left'`), `held` (turns it cannot move), `hook` (true in the turn in which a Grapple closes on it: it still goes, and is held from the next one), `next` (where it lies after End turn).
  - With a shell (a sixth number behind a foe in `road.mjs`): `shell`: `'shut'`, twice its size breaks it this turn, or `'open'`, it strikes this turn and its size breaks it. `size` is what it takes as things stand. Not there: it has none.
  - With No Time to Weld: `open`: so much more breaks it, because hits of the turn before still count (`null`: it is whole). `stays`: the same for the next turn, as things stand.
- `small`: every small piece for the picture: her ships (`ship: true`), torpedoes, mines. `mine: true` for hers. A torpedo has `run: [{ in, cells, meets, n }]`: turn by turn where it goes, and whom it meets. `turns` (only where it is so): `[{ at, face }]`, where it turns in that turn and which way it flies from there: a drilled Torpedo or Slow Torpedo, or any with a Magazine, his and hers. The turn comes before the rest of its way, so its line is `at` of the piece, `turns[0].at`, the last of `cells`. It is a `turn` among the events.
- `hand`: `[{ uid, id, cost }]`. `piles`, `crew` (orders left, orders), `falls`, `comes`, `turn`, `note`: as before. `gone`: the cards that are out of the deck for the rest of the fight, `lost`: those among them that are lost for good. The run reads `lost` when a fight is over.

### Events, in the order they happen

`go`, `turn`, `shove`, `shot`, `gun`, `hit`, `gone`, `held`, `new`, `order`, `state` are what they were, for foes, torpedoes, ships and her: `../board/acts.js` reads them. New:

| Event | When |
|---|---|
| `new { piece, bay }` | a ship, a torpedo or a mine has left its bay |
| `work { id, to, n, how }` | a ship of hers does its work; the `hit` it makes follows. `how`: `hit`, `clear`, `guard`, `shove`, `pull`, `board`, `send` |
| `gone { id, why }` | for a ship: `destroyed`, `fuel`, `home`. For a foe also `taken` (boarded), `crushed`, `left` |
| `roll { id }` | a great ship has rolled about her own length: what lay in bay 0, 1, 2 lies in 3, 4, 5 and the other way round, already in the state that comes with it |
| `haul { id, piece, from, at, back }` | a Hauler takes something along from one space to another, at the moment it is sent. `piece`: that thing as `small` gives it, a block of rubble has none. `back`: it goes back by itself, because the Hauler was sent anew |
| `scrap { id, i, from, at, face, stopped }` | a great ship throws the `i`th card of its hand overboard, from space to space; the `hit` it makes follows. `stopped`: a gun shoots it down at `at` |
| `home { id, bay, card }` | a ship is aboard, at the moment it is sent. `bay: null`: called back from anywhere |
| `shut { bay, why }` | a bay was hit and is shut next turn. One that has fired is too: its `gun` says it |

### End turn, in this order

1. Her ships work: first whoever takes out torpedoes and flights, then whoever hits, then boats that board, then whoever shoves.
2. What she has thrown overboard flies (Jettison). Then torpedoes run, hers and theirs. What was told turns ago comes down.
3. They fire where they have aimed. The first thing in the line takes it.
4. They move. Ships that stay with a foe go with it.
5. She goes ahead or swings, and her guns fire if told to. Ships that keep a place beside her go with her; when she swings they stay on the ice and step clear.
6. The bays open: what lies in them goes out. Fuel is counted.
7. Who is still to come comes. They aim for the next turn.

### For the foes' hand

`state.ships`: `[{ id, kind, card, x, y, face, hull, fuel, sent, on, keep, ... }]`. In `grid(s)` she is 1, rubble with nobody in it 2, the mass 5, foe i is 10 + i, ship i of hers 40 + i, torpedo i 70 + i. A shot that meets a ship: `hurt(s, s.ships[v - 40], n, by)` from `ships.mjs`. A shot at her: `hitHer`, which gives it to what lies in that bay. A foe that is shoved has so many spaces less to go this turn (`f.slow`), one that is held cannot go. A foe goes only where a way is free: ships can box it in.

## Rubble

Blocks of ice and rock on some cells, for a fight (`rubble: [[ahead of her, to her starboard], …]` in `road.mjs`) and for a match, there beside `captain`. `drift`, one of `DRIFTS` in `ground.mjs`, makes it move. The seed turns it about together with everybody who is there, the captain too.

- `see(state).rubble`: `[[x, y], …]`, the cells where it lies now. Broken, it is gone from the list.
- `see(state).drift`: null, or in act 2 `[dx, dy]`: the space all of it moves at the end of every turn, after the great ships have gone and before the bays open. So everything this turn meets it where it lies now, and everything next turn a space further on. A ship that was sent into it goes along (`next` has it), a small foe before it is moved along, a torpedo it comes over is `gone` with `why: 'spent'`, at a great ship it breaks. Whoever goes along with a great ship lets it pass. The event is `{ t: 'drift', way: [dx, dy] }`; the `shove`s after it are `by: 'rubble'`. The page draws where it lies next turn (`drifting` in `page.js`), `../pieces/ridges.js` moves it (`slide`).
- **What is shot ends at it**: guns, the great ships' too, torpedoes of both sides, shots of foes. So nobody can aim at a small ship that lies in it. Another ship can still be sent to it. Three guns of a full side break it.
- **The mass** (`mass: [ahead, to starboard]` in `road.mjs` and `captains.mjs`, act 3): `see(state).mass`: null, or `{ at, cells, pulls }`: its middle, its nine cells, and the cells within `RULES.mass` spaces of it. Every shot and every torpedo ends there, nobody lies there, and a great ship stops before it or does not swing (`held` with `by: 'mass'`): `shadow`, `then` and `cone` have that in them. A torpedo that lies in `pulls` when the turn ends turns a quarter to the side where the mass lies, once in its life (`turn`, and its `run` has it). A great ship that lies within three spaces swings to that side with this End turn: the text of the key is then `Swing to port now`, the order is seen (`order` with `is: 'begins'`), and `him.also` has it with `needs: ['mass']`.
- `ROAD.acts[i].ground`: the ground of the act in a sentence, for the map.
- **A small ship goes into it and out of it at half its pace**: each of these steps counts as two spaces. `legal` and `ships[].cells` have that in them. **Sent into it, a ship stays there** and does not go along with its great ship, until it is sent on. It works on whatever comes beside it. `ships[].cover`: it lies in rubble.
- **A great ship breaks it** and feels nothing at the bow. A swing that sweeps bow or stern into it costs 2 past armor, in the bay that meets it: what lies there takes it, an empty one costs hull. `losses` says so with `by: 'rubble'`; the event is a `hit` with `by: 'rubble'`. A small ship that hides under her bow is crushed like any other.
- Small foes go round it.

`losses(state)[i].sides[j].bays`: the bays that are hit, 0 to 5, and not only the side.

## The match: the door for the second chair

`../../../duel.md` says what it is. Everything above and below holds for a fight without a captain, where `see(state).him` is `null`. In a match this comes on top of it. (Written 04:05, before the code: what stands by now is in the log.)

### Two chairs, one set of rules

- `turned(state)`: the same state from his chair. He is `me` in it, she is `him`, his ships are `ships` with `mine: true`. Turned twice it is the same state again. `legal`, `step`, `see`, `worth`, `losses`, `over` work in it as they do for her.
- `veiled(state)`: what the one in the chair may know, for whoever looks ahead: the hand of the other is empty (`him.cards` still says how many), their draw pile holds hand and pile together in an order that says nothing, and a sealed swing is gone. `captain` gets `veiled(turned(state))`. A player in her chair gets `veiled(state)`.
- `over(state)`: `null`, `'won'`, `'lost'`, and new: **`'away'`**, he has got away after his twelfth turn with more than half his hull, or the two are more than 26 spaces apart: nothing lost, nothing to take. A captain who `stays` does not get away: more than 28 spaces off he is drawn along with her. Both gone in the same turn is `'lost'`.

### Whose turn it is to say something

He orders first. After `start` and after each `end` the state waits for his orders: `see(state).waits` is `true`, and `legal(state)` gives one key only, `his`.

| Key | What it does |
|---|---|
| `his:<key>;<key>;...` | his orders for this turn, all in one key: the keys that `captain` gave, in his own chair (`his:wheel:-1;card:3.1:2;send:s7:him:4;fire`). None: `his:`. One he cannot give is passed over |
| `his` | the same with orders from `minds.captain(veiled(turned(state)), temper)`. `minds.captain` is a dull one until somebody puts a better one there: `rules.minds.captain = captain` |

So a page that wants to think while the last turn is shown calls `captain` itself and presses `his:...`. A run that is kept as keys can be played back without the captain, and "go back over it" reads his sealed orders out of these keys. Undo never goes back before `his`.

### Keys that go for him and for his ships

| Key | What it does |
|---|---|
| `send:<ship id>:him:<bay>` | to the nearest free place beside that bay of his, 0 to 5, or `him:bow`, `him:stern`. **It stays with him** at that place and goes ahead with him. When he swings it stays where it was and steps clear |
| `send:<ship id>:s<id>` | to a ship of his, and it stays with that ship. Sent somewhere else, his ship leaves yours behind; only a flight goes after it, as far as it can fly. (For a torpedo as before) |
| `send:<ship id>:c<x>,<y>` | a place, as before. `to.with` is `'him'` (then `to.bay` is 0 to 5, `'bow'` or `'stern'`), a foe or a ship of his |
| `card:<uid>:s<id>` | a Grapple on a ship of his: from the next turn on, for two turns, it cannot be sent and does not go along |
| `card:<uid>:him` | a Grapple on him, within four spaces from hull to hull. It hangs at his side as a small ship of hers of the kind `claw` (hull 1, no order moves it, it is not counted among the ships that are out), and closes: this turn he still makes his way, and it goes along at his side. For the two turns after it he goes nowhere and his swing waits: `orders` says so (in the turn it closes with `in: 2`), `shadow` is where he lies, `cone` has one way, `also` the way he goes when he breaks it (`needs: ['free']`). Any hit on it lets him go the same turn. In the state `grip` counts it down, 3 in the turn it closes; who has to know whether a ship is held asks `gripped(ship)` and never `grip` |

`to` of the first is `{ id: 'him', bay }`. A great ship is never pushed by a small one.

### What `see(state)` gives in a match

- `him`: the shape of `me`: `at`, `face`, `facing`, `cells`, `hull`, `hullMax`, `parts`, `speed`, `orders` (in words; a sealed one is not among them), `fires`, `full`, `ready`, `bays` (each with `cells`, `at`, `holds`, `id`, `n`, `hull`, `shut`, `next`, `run`), `shadow` (his way: certain for this turn), and
  - `cone: [{ by: -1 | 0 | 1, cells, sweeps }]`, for `me` as well: where he can lie after the turn after this one; `sweeps`: every space he passes over on that way. Only what is possible: with all three orders spent in the open there is one outline.
  - `also: [{ by, go, needs, cells }]`: where else he can lie then if he gives an order for it next turn, in the open, before she orders: with his Bow Thrusters, his Throttle, a Full Burn or a hard swing. `needs`: the ids of the parts and cards it takes, out of what everybody can see he has. For whoever asks (pointing at him), fainter than the cone. In `cone` or in `also` he always is, if no bow stops him, no Pusher moves him and he has room to swing.
  - `then: { at, face, cells }`, for `me` as well: exactly where the ship lies after End turn, a ram and a shove counted in. `shadow` is what it covers on the way if nobody stops it.
  - `sealed`: `true` when more than one is possible. The sealed way itself is nowhere in `see`.
  - `called`: only with Called It. `{ by, more, cells }` as long as the side she named stands: `cells` as in its key, `more` for the better card. In the turn in which he swings `{ by, right }`, and after that nothing.
  - `name`, `temper`, `cards` (how many he holds), `deck` (his whole list as a match begins), `piles`, `spent` (orders he has spent in the open), `crew` (how many he has a turn), `gone`, `out`.
  - `signs`: `[{ id, n, turns }]`, the signs at his hull: those of the end he holds, and `alone` as long as none of his ships is out: `n` is the hull at which he breaks then, `turns: 1` when it begins with the end of this turn. An empty list when there is none.
  - `later`: `{ parts, from, in, told }`: parts he has from turn `from` on, in `in` turns, and not before; `null` when nothing comes, and once it is there. `told`: it is two turns off or less, and stands at his ship, as the part's picture and the number of turns. When it happens the turn says `{ t: 'order', is: 'done', what: 'part', id, his: 1 }`.
- `me.armor` and `him.armor`: `{ port, starboard, bow, stern }`, each `{ armor, reached, by: [{ id, n }], through }`: what stands there, what reaches it this turn as things stand, from whom, and what comes past it. `null` in a fight without a captain.
- `me.open` and `him.open`: `{ [side]: armor }`, the sides on which armor is still used up from the turn before (No Time to Weld), with what stands there. `stays`: the same for the next turn, as things stand.
- `ships`: hers and then his. **`mine`: `true` or `false`.** Of his: `next`, `does`, `work`, `hit`, `ends`, `on` as for hers, and `cells`, `foes`, `bays` empty. `on` is `null`, `'him'`, `'me'`, `f7` or `s9`; with a great ship `at` its bay, `'bow'` or `'stern'`. `ends` can be `'crushed'` as well. `foes` of hers holds `'him'` and ids of his ships when it can get to them, and `him` the bays it can get to: `[0, 1, 'bow']`.
- `small`: torpedoes and mines of both, `mine` as before.
- `ram`: `null`, or what the two bows do this turn as things stand: `{ by: 'me' | 'him' | 'both', side: 'port' | 'starboard' | 'bow' | 'stern', to: n, cost: n }`.
- `later`: `{ sure, most, by: [{ id, n }] }`, what the turn after this one can take of her hull. `sure`: what comes as things stand (`losses(state)[1].n`). `most`: the most he could bring with the ships he has out and the guns in his bays, past her armor, each ship where it does most; cards he has not laid are not in it, nor what moves his whole ship out of turn. `by`: who brings it, each with its whole blow before armor; his guns are `guns`, a ram is `ram`. `null` while he orders and when the match is over. (`later.mjs`)
- `left`: turns until he gets away; `null` when he does not. `chase`: the turn from which on he comes for her and makes one space more than she does (`cone` reckons with it the turn before); `null` for whoever does not.
- `foes`: small foes that stand on his side.

`WORDS.match`: what is new against a captain, in nine sentences, as `WORDS.turn` for every fight. With Seal the Bays `me.armor` is there in a small fight as well.

### Events in a match

The same as before. **Whatever he or a ship of his does carries `his: 1`, and he is called `'him'`** where she is called `'me'`: `go`, `turn`, `hit` (`to: 'him'`), `gun` (`id: 'him'`), `shut`, `new`, `home`, `work`, `use`, `order`. A `bay` in an event with `his: 1`, and in a `hit` with `to: 'him'`, is a bay of his. New:

| Event | When |
|---|---|
| `hit { ..., side, armor }` | on a great ship: which side, and how much of `n` its armor has taken. `dmg` is what the hull lost |
| `ram { by, to, side, dmg, cost, swings }` | `swings`: which way the bow that rams was coming round, 0 for straight on, first the one that rams (for `both`: hers, his). `by: 'both'` for bow against bow. A `shove { id: 'me' or 'him' }` follows for the one that was hit |
| `gone { why: 'crushed' }` | a small ship lay in the way of the other great ship |
| `gone { id: 'him' or 'me', why: 'destroyed' }`, `away` | the end of a match. The board shows the first as the act `dies`, and what is left of the ship stays |
| `breaks { id, dmg }` | half his hull is gone and none of his ships is out as the turn ends: `dmg` is what is left of his hull, and goes with it. `gone { id, why: 'destroyed' }` follows |
| `called { id: 'him', by, right }` | he swings, and she had named a side: `by` that side, `right` whether it is the one. It comes as the turn of a sealed swing begins, and among his orders where he swings at once. If so his `orders` are 0 from there on, and with the better card hers are twice as many |
| `taken { bay, card }` | a Boarding Pod has a bay: it is out of the match (`shut: 'taken'`) with what lay in it. `bay: null`: it was one of his ships |

### End turn in a match

Each step runs for both sides from the same board, and only then is counted what was hit. So nobody is first.

1. Swings that were ordered a turn ago begin. A sealed one is open from here on.
2. Small ships work, both sides: torpedoes and flights are taken out, then all hits, then boarding, then pushing.
3. Torpedoes run. Small foes on his side fire and go.
4. **Both great ships go, space by space, together.** After each space loaded guns that were told to fire go off at the first thing past their bay, both sides at once. A bow that goes into the other: the ram.
5. Bays open, fuel is counted, who is still to come comes. If none of his ships is out then and half his hull is gone, he breaks (`alone` in `duel.mjs`).
6. Armor is whole again, both draw, and he orders.

**Armor.** 2 on each long side, 4 on the bow, 0 behind, for both. In a turn in which the plates of a bow stop something one of them goes for good (`worn`, `RULES.strips`). What reaches a side in a turn is added up in the order above and the first of it does nothing. The rest hits what lies in the bay it meets, or the hull. A bay is shut next turn only if something came past the armor.

**The ram.** A bow into a side or into the back: 5 off that hull past any armor, 1 off the one that rams. Bow against bow both ram: 1 off each, and in the event `dmg` is hers and `cost` is his. The one that rams stands, and lies still the whole next turn (`orders` says so, `then` and `cone` have it in them; a Full Burn cannot be ordered then, a swing can), the one that was hit is pushed a space. A bow that comes round in a swing rams too; a stern that finds no room keeps the swing from happening: `held { id: 'me' or 'him' }`.

**In the way.** A small ship that lies where the other great ship comes is crushed. Flights get out of the way, and so does whoever stays with that great ship.

### The one rule of whoever holds an end

He plays by her rules, and one more is his alone: one file, `ends/<id>.mjs`, listed in `ends/index.mjs` and named in his entry in `captains.mjs` as `end: '<id>'`. What each place gets that a rule can hang in stands at the head of `ends/index.mjs`. Who holds which end, how a new one is made, what one checks and what is weak in each stands in `ends/README.md`. The page gets `see().him.end`: `{ id, ... }` with what `tells` of the rule gives, or null.

### A match in `road.mjs`

`{ id, name, about, captain: { name, hull, deck: [card ids], parts: [ids], temper, at: [ahead, to starboard, face against hers], stays, orders }, foes: [small foes, as in any fight] }`. `stays: 1`: the captain at the end of an act. `end`: the rule that is his alone (above). `orders`: how many he gives a turn, 3 if nothing stands there; `see().him.crew` says it. With `rubble: [[ahead, to starboard], …]` beside `captain`, ground.
