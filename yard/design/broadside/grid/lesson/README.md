# The refresher, for every toy

Before the first fight, and always in the menu: about five positions with one move each. A wrong move is played out, so that he sees why, and runs back.
One press skips all of it at any moment. It works for any toy that gives what `../players` asks.

    node find.mjs <toy> --out lessons.json     looks for the lessons of a toy, about 45 seconds, and draws each: before, after the right move, after the habit
    node find.mjs <toy> --check lessons.json   says of each whether it still holds and has its words; add --show 1 to see them drawn
    node --test test.mjs                       five seconds

**What you do:** run the first, read the drawings, write `words` into each lesson (at most eight), delete a lesson you do not like and run it again.
Lessons that have words and still hold are kept as they are; only the gaps are filled. When the numbers of your toy change, run it again.
`--show 3` draws three more for each mistake to pick from, `--seconds 90` looks longer, `--lineup id` looks in one fight only.

## A lesson

```js
{ mistake: 'HIDE',                // whose mistake it is about, below
  words: '',                      // what stands over it, at most eight words. A person writes them
  ends: 2,                        // turns that pass after the one move, without another order
  done: { dealt: 3 },             // solved when at least so many `sunk`, so much `dealt`, and at most so much `taken`
  line: 'wheel:-1',               // the move that solves it, and no other does
  wrong: 'ahead',                 // what that habit does instead
  open: ['ahead', 'wheel:-1'],    // the few moves he chooses from, five at most
  state }                         // the position: the toy's own plain state
```

Five mistakes, one lesson for each, in this order. They are the habits of the dull players:

| | the habit | what the lesson shows |
|---|---|---|
| `NOW` | orders as if they happened at once | a helm order that would be right now and comes too late |
| `PARK` | stays where it is | the move that is better than any shield |
| `RUN` | keeps away | nothing is won out there |
| `TAIL` | gets behind somebody and stays | the seat behind is not where the ship can hurt |
| `HIDE` | takes the square that is hit least | a hit worth taking, for a bigger one given |

## What the finder takes

It plays cheap fights and looks at the beginning of every turn. A position is a lesson when
- one move leaves her better off than every other by 15 in a hundred of a hull or more, on the board and within three turns, and still does after three;
- a dull player moves otherwise, gets what its habit is after (of all moves it is hit least, moves least, ends farthest away, ends nearest to the stern; `NOW`: it would have been as good
  had it happened at once), and loses by it;
- what tells it from the others can be seen: a foe gone, a tenth of her hull more kept, or half as much damage again;
- there are at most six foes and small ships, and she has two fifths of her hull;
- it is no accident: with the hidden things dealt eight times again the move solves it and the habit does not;
- THREE, who looks three turns ahead, makes that move too, so that no lesson teaches something that is wrong a little later.

The rest are ranked: how clear it is, how many habits go wrong in it, few pieces, few orders under way, an order to the helm before a shot, one thing to reach and not two.
When a mistake finds nothing in some thousand positions, that is news about the toy: the habit is not punished clearly in it. A toy slower than
10,000 steps a second shows fewer positions; give it `--seconds 90`.

## On a page

```js
import { refresher } from './page.mjs'
const stop = refresher(element, { rules, lessons, leave: ({ skipped }) => {}, draw })
```

`draw(element, rules, state, events)` paints one state, and `events` are what led to it; without it a plain board is drawn. A page of its own that wants more
takes `lesson.mjs` alone: `begin(lessons)` gives a plain state, `act(rules, lessons, state, press)` the next one, with the `frames` to show. The phases stand above `begin`.

`index.html` tries the lessons of a toy: serve the folder `grid/`, open `lesson/index.html?toy=../players/tiny/huge.mjs&lessons=found/huge.json`.
`found/` holds the lessons of the big made-up fight, without words: it is no toy. The sample has none since it is played with cards.
