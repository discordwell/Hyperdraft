# The players that prove a toy

One tool plays any toy of the grid, on squares or hexes, and says in about a minute whether a dull plan wins it.

    node yard/design/broadside/grid/players/table.mjs <toy>             the table; <toy> is a folder with a rules.mjs, or that file; --deck <id> plays one of its decks
    node yard/design/broadside/grid/players/tell.mjs <toy> --who THREE --lineup <id> --seed 4      one fight, turn by turn, on a drawn board

## What a toy gives: `rules.mjs`

A plain JavaScript module that runs in the page and in node. States are plain JSON; no clock, and no chance outside the seed.

```js
export const GRID = 'square'                    // or 'hex'. A cell is [x, y], y down; on hexes [q, r], axial, pointed top
export const LINEUPS = [{ id, name }]           // the fights: foes that ask different things
export function start(seed, lineup, difficulty) // -> state. difficulty: 'hard' | 'regular'
export function legal(state)                    // -> [{ key, kind, text }], some 40 at most, 'end' always among them. kind: 'helm' for an order
                                                //    that moves or turns her, 'take' for a choice of a card or part (with its `build`), 'end', or your own word
export function step(state, key)                // -> { state, events }. Never changes its input. 'end' plays everything up to your next choice
export function over(state)                     // -> null | 'won' | 'lost'
export function see(state)                      // -> what a player sees, below
export function guess(state, seed)              // -> the same state, with what a player cannot know (dice, draw pile) dealt again
export function now(state)                      // -> the same state, but from here on her orders take effect the turn they are given
```

`see(state)`:

```js
{ turn: 4,
  me: { cells: [[x, y], ...], facing: [dx, dy], hull, hullMax,        // every cell she takes; facing is one step ahead
        shields: { bow, port, starboard, stern },                     // what each side still stops
        ready: { port: true, starboard: false },                      // the sides that would fire
        orders: [{ text: 'wheel to port', in: 2 }] },                 // under way: 1 happens at the next 'end', 2 at the one after
  foes: [{ id: 'f1', kind: 'ram', cells, facing, hull, hullMax }],    // only those still afloat
  small: [{ id: 's1', kind: 'corvette', mine: true, cells }] }        // small ships and torpedoes of both sides
```

`events`, of which the table reads three; add any others for your page:

```js
{ t: 'use', id: 'longwatch' }                              // a card was played, a part worked, a small ship of hers acted: id is its name, not its number
{ t: 'hit', by: 'longwatch', to: 'f1', dmg: 12, stopped: 4 } // by: that same name, or a foe's id; to: 'me', a foe's or a small ship's id; dmg came off the hull
{ t: 'side', side: 'port', hits: 2 }                      // a full side of hers fired, and hit so many ships; 0 when it hit nothing
```

Optional: `export const NAMES = { longwatch: 'The Long Watch' }`, every card, part and small ship of hers, so that the table can say which never did
anything; `size: [w, h]` in what `see` returns, for the drawn board.

Three things that make the players honest: **no log in the state** (two ways to the same position must be the same state); **the delay is a number
in the state**, so that `now` is one line; and `step` at 10,000 a second or faster, because THREE plays some thousand turns for each it makes.

## The players

- **THREE** looks three turns ahead, and then as long as its last orders need. It should win most Hard fights.
- **HIM**: a person. Eight plans a turn, and no look past the next one.
- **HIDE** takes the square that is hit least, and of those the one that hits most. **TAIL** gets behind somebody and stays there. **PARK** stays where
  it is behind its shields. **RUN** flees and leaves its small ships and torpedoes in the way. They see as far as their own order reaches, so that they play a dull plan well.
- **NOW** picks the best plan as if orders took effect at once, and then has to live with when they do.

Choices of a card or part are the same for all: what there is most of already, and never nothing. Every player gets the same fights.
All plans of a turn are weighed over the same number of ends, or whatever takes time would look worse than doing nothing.

`tiny/` holds made-up fights that prove the tool, and are no toys: `huge.mjs`, 3 by 7 cells and a wheel that answers two turns later, which THREE wins about half
the time and the dull ones seldom; `rules.mjs`, the same rules at 1 by 3 on ten by ten squares, which hiding wins too often; `hide.mjs`, where she answers at once and is always
loaded, which everybody wins. `node test.mjs` checks that the table tells them apart, and that each dull player does what its name says.
