# The rules under every toy of the grid

Plain modules, no page, no names of a world. States are plain JSON. `../sample/rules.mjs` is a small fight built on them, and it
already gives what `../players` asks for: copy it, then throw its fight away.

**What the players say of the sample (400 fights each): too soft.** Whoever looks three turns ahead wins 99 in 100, but hiding wins 90, fleeing 88 and staying put 84,
so where to be hardly matters in it. Make your foes hit harder or last longer than these, and run the table again.

    node --test test.mjs                                     what a player could see go wrong, on squares and hexes
    node ../players/table.mjs ../sample                     the players on the sample

| file | gives |
|---|---|
| `board.mjs` | `board({ kind: 'square' or 'hex', w, h, shapes })`: cells of a piece, one cell on, one swing, lines from a side, edges |
| `orders.mjs` | `give`, `due`: orders under way. `coming`: the next turn and the one after, played on copies |
| `turn.mjs` | `play`: one whole turn in its fixed order. `redraw`: the pieces after some events. `roll`, `copy` |
| `side.mjs` | `fireSide`, `aim`: a full side, gun by gun. `struck`: which of her sides a shot lands on |

A cell is `[x, y]`, y down, on hexes axial and pointed top. A face is a number: 0 looks right, each step more is clockwise.
Both are as in `../board/cells.js` and `../players`. A piece is `{ id, n, shape, at, face, w, hull }` and anything else you like.

## How she turns

**She turns about her middle cell, and never leaves the ring of three around it.** She is 3 by 7, so that ring just holds her.

    squares   . . . . . . . . .        hexes    . . . . . . . . .        o  where she lay
              . + + # # # . . .                  . . # # . . . . .       #  where she comes to lie
              . + + # # # . . .                 . . # # # . . . .        @  both
              . o o @ @ @ o o .                  . o @ @ @ o o . .       +  swept on the way
              . o o @ @ @ o o .                 . o o @ @ @ o o .
              . o o @ @ @ o o .                  . o o @ @ @ o . .       her bow pointed right
              . . . # # # + + .                 . . . . # # # . .        and swings clockwise
              . . . # # # + + .                  . . . . # # . . .
              . . . . . . . . .                 . . . . . . . . .

On squares: draw the box of 7 by 7 around her middle. She sweeps all of it but the two corners of 2 by 2 she swings away from.
On hexes: she sweeps where she comes to lie and nothing else. A turn is one face: a quarter on squares, a sixth on hexes.

Why this one, against turning about her stern or her bow (`pivot`, in cells ahead of her middle; the bow cell is 3):

| pivot | clear cells needed round it | new cells swept, squares | hexes | her middle moves |
|---|---|---|---|---|
| **0, her middle** | **3** | **20** | **10** | **0** |
| 1 | 4 | 22 | 11 | 1 |
| 2, the middle of her bow block (-2: of her stern block) | 5 | 28 | 14 | 2 |
| 3, her bow (-3: her stern) | 6 | 42 | 21 | 3 |

1. There is one thing to count, three from the middle, and it is the same for both ways and from every heading. About the stern the
   box is 13 wide on a board some 12 high, and it lies somewhere else each time.
2. Her middle stays where it is, so where she is after "two ahead and turn" is counted in one go, and four turns (six on hexes) bring her back.
3. The ring is also the rule for edges. Her middle never comes nearer than three to an edge, so she can always turn there and no edge can wedge her.
4. It is whole cells on both grids, and nothing is rounded. A page that draws her half-way round stays on the swept cells on squares; on hexes her two ends
   stand out by about half a cell.

Turning about another cell is the same code with `pivot` set. It sweeps up to twice as much, which makes it a manoeuvre to earn: an anchor at the bow,
tugs at the stern. So are going astern or sideways (`{ go: way }`). One ahead takes three new cells, on either grid.

**What she meets makes room.** Ahead, it is pushed along before her. In a swing, what her bow meets is pushed straight back, along the line she lay in,
until it is clear; what her stern meets goes straight forward. On both grids this lays what her bow swept against the side she turned
towards and what her stern swept against the other, each in front of guns. What has no room is crushed. What is as heavy as she is (`w`) stops her before she begins: only that can hold her fast.

## Orders under way

`state.orders` is `[{ what, in }]`: 1 happens at the next END, 2 at the one after. `give(state, order, takes, events)` sets `in` to `takes`, but never
more than `state.delay`. So `now(state)` is `{ ...state, delay: 1 }`. `due` counts them down before anything moves and returns those that happen this turn.
The events say `given`, `begins`, `goes on`, `done`, for the bell and the engines.

`coming(rules, state)` presses END on copies: what it shows is what happens. `sure` names the pieces that end the same whatever the
dice and the draw pile hold. The next turn is always sure. In the one after, foes may still choose, and the page should draw those paler.

## The order of a turn

1. Orders that are due. Everybody's moves are settled now (`paces`).
2. Pieces act by their number `n`, lowest first. Show it on the piece.
3. A piece acts cell by cell: **move** (what is lighter makes room), **touch**, **fire**, **shove**, the next cell. A swing counts as one cell.
   It also fires once before its first cell (`i` is 0).
4. Then the toy makes the plans for the next turn. Only here are there dice: `roll` throws while a turn plays.

Events: `order`, `go`, `turn`, `held`, `shove`, `crash`, `gun`, `side`, `hit`, `gone` (destroyed, crushed, or your word; `lights`: what comes back to her with it), `new`. Those with the
same `beat` happen at once. `redraw(pieces, events)` gives the pieces after any part of them, and the test holds it against the state.

## A full side

A long side has seven lines on either grid, one from each gun, bow first. `all: false`: each stops at the first ship. `all: true`: it takes everything as far as
it reaches. Each gun looks when its turn comes, so what one breaks no longer covers what is behind it in the next line. `deep` is how many cells of a ship a line runs through:
1 to 3 across, 7 from end to end, for a toy in which crossing an end pays. On hexes a long side fires ahead (way 1, 5) or astern (2, 4): two slanted
sheets of seven lines. A toy has to say which, or let the player choose. Squares have one, straight out.

## Speed

A whole turn of ten pieces with a full side takes about 50 microseconds of processor time, measured while this machine was busy (load 20). The sample does about
9,700 steps a second so counted; most of an END there is the foes thinking. `../players` counts by the clock and said 4,000 at that same load. `board` works out each place once and keeps it, so what it returns is frozen: copy before you change it.
