# What every toy is

A toy is one design of the fight, small enough to build in a day and whole enough to judge by playing. Six toys are
built at once, each by its own designer, each around a different heart. One is taken further.

The game: a roguelike deckbuilder about heavy ships in space. Where things are, and where they are going, decides fights.
Its world is not chosen yet: give ships plain working names and spend no time on story. Nothing in it comes from
any wargame's names, text or look.

## The four questions

Your `RULES.md` answers each in one plain paragraph, first thing on the page, and the toy proves it:

1. **What can I always do**, whatever I drew?
2. **What does moving cost** against everything else a turn can do, so that neither is an afterthought?
3. **Why invest in position**: cards and artifacts that make movement a way to win, not only a way to be hit less?
4. **How do I read and plan against enemies that move too**, without guessing and without solving the fight on turn one?

## Files, in `yard/design/broadside/<name>/`

- `RULES.md`: at most two pages. The four answers; the turn, step by step; every number that matters; the foes; what each
  build does and how it grows; what you cut and why.
- `rules.mjs`: all of the rules, in plain JavaScript with no page and no imports from outside the folder. The interface is below.
- `page.js`, `page.css` or whatever you like, and `build.mjs`, which writes `index.html`.
- `index.html`: the toy as ONE file, everything inside it, no network. It opens from any path. At most 3 MB.
- `test.mjs`: run with `node test.mjs`. It proves that the forecast is what happens (both sides, on hundreds of random
  turns of every fight), that `step` never changes its input, that the same seed gives the same fight, that no fight can lock up, and that
  every opening hand can bring turn one's damage to zero or close to it.

## `rules.mjs`

```js
export const meta = { id, title, heart }            // heart: the idea in one sentence
export const FIGHTS = [{ id, name, what }]          // 3: 'first' (2 or 3 foes, soft), 'hard' (4 to 6 foes that move in at least three ways), 'boss'
export const CARDS = { [id]: { name, cost, text, build, job } }   // build: 'starter' or one of your builds, or 'bridge'; job: what no other card does
export const DECKS = { starter: [ids], ... }        // the starter (about 10, plain and a little weak) and one deck of about 14 for each build, as it would be late in Act 1
export const ARTIFACTS = { [id]: { name, text } }   // 4 or more; a deck may be { cards: [ids], artifacts: [ids] }

export function start({ seed, fight, deck, health }) // -> state: plain JSON, nothing else (no classes, functions, Maps)
export function legal(state)                         // -> actions, at most about 80. Each: { key, kind, moves, text, ... }
                                                     //    kind: 'card' | 'move' | 'end' | your own; exactly one 'end' is always there while the fight is on
                                                     //    moves: true when it changes where something of the player's will be, or points
                                                     //    where the page lets a hand drag freely, legal() lists a fair sample of places
export function step(state, action)                  // -> { state, events }. Pure. Playing 'end' runs the whole enemy turn and deals the next hand
export function forecast(state)                      // -> { health, foes: [{ id, health, x, y, heading }], ... } if the turn ended now. It is step(), played on a copy
export function over(state)                          // -> null | 'won' | 'lost'
export function health(state)                        // -> { you, youMax, foes, foesMax }: sums
export function value(state)                         // -> how good this is for the player, in points of the player's health. It must see position
export function guess(state, seed)                   // -> the same state with everything hidden from the player dealt again
export function shape(state, line)                   // -> a short string naming the plan of a whole turn as a player would say it, relative to the ship
                                                     //    ('come left, both sides on two foes'), so that the same plan gives the same string
```

`step` plus `legal` must run at 10,000 a second or faster on one thread: the search player plays thousands of turns.

`node _bench/bench.mjs <name>` plays your toy for about a minute and prints the counts the toys are judged by.
Run it early, while the rules can still change, and read what it says about your design.
`node _bench/hand.mjs` opens your page and touches it for you (its first lines say how): play your own toy with it at both sizes before you say you are done.

## What the page must do

- **It is touched, not read.** Ships, courses and places are dragged. Hover or press anything: it shows what it can do and what it will do. A stranger with
  every word covered finds out what each thing does.
- **The forecast is on the board while you plan**: where every ship will be, what hits what, for how much, who dies, on both sides. One number says where
  your health ends if you end the turn now. The working of a number is a hover away. The preview is the same function as the fight.
- **Undo** stands beside End Turn, carries its word, and goes back to the last thing that showed something hidden (a draw).
- The end of the turn plays out as motion that can be followed (2 or 3 seconds, click to hurry), so that a hit is seen where and why it lands.
- Cards show their words at every hand size. A key for each card and for End Turn.
- It fits 1728 by 934 and 844 by 390 (touch; targets of 44 px), with no scrolling and no overlap.
- A small corner menu picks the fight, the deck and a new seed. After a fight: won or lost, turns, health lost, again.
- It looks good enough that the owner wants to touch it: clear shapes with a front and a side, weight in how they move, a palette of several hues. Not
  orange on black. Few words. Three dimensions are welcome and not asked for.

## What the fight must do

- 4 to 8 turns with the starter deck, 3 to 5 with a strong one. The next turn asks a different question from this one.
- Enemies move, most of them every turn, and not all in the same way.
- Moving well and never moving, sitting in a corner, running away and circling: none of these alone wins.
- Something against stalling, if you need it, is one clause and never punishes attacking.
- The game never makes the player's choice for them. No damage on turn one that a fair hand could not avoid.
- At least three builds, each with a way to grow without a ceiling, and cards that bridge two. No two cards with the same job.
- Strong over safe: a good turn should feel like getting away with something. Tune down from strong.
- One word for one thing, sayable aloud. A keyword is never also spelled out.
