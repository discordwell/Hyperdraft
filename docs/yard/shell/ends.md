# The end of a fight

A fight is over with a blow, and the player sees it there: what lay on the table leaves, and where the run is over with it a few
large words say so on the fight's own page, before any other page opens (HOW.md, section 6). Until the 27th of December each game had
this to do by itself. In five the hand and END TURN stood for four to six seconds under the last blow, and the word that the run
was won came behind a story.

A new game has all of it with nothing written, but for its own words.

## What the player sees

1. **The blow that decides it lands.** At once the hand sinks out of the page, and the piles, UNDO, END TURN, what the foes meant to do
   and the plates of those who fell fade. The hero's plate stays, and after a lost fight every plate does: its bars say how it
   stood. That is so after every fight, not only after the last.
2. **Whoever goes down goes down,** in the game's own time.
3. **Where the run is over with it, the words come:** 0.9 s after the last one is down, large, where the hand lay. They stand for 2.4 s
   and the picture stands still behind them. A press after the blow hurries the rest on; one while the words stand lets the page go
   once they have been there for 0.9 s.
4. **The next page opens.**

At Fast the words come after half of that and stand for 1.6 s. At Instant they come at once and stand for 1.2 s, for a run ends once.
With motion off all of it is there, and nothing moves. A screen reader hears the words. A lesson has none.

A run that is won on Regular can't be taken back, so its last page shows no UNDO. After a lost one UNDO stands there and takes the last
step back.

## The words

```ts
words: { over: { won: "Everybody's back in.", lost: "They got you." } }
```

Five words at the most, to be said aloud, in the game's voice. Say what has come of it, not "Victory". Where a game writes none,
the page says "You won." and "You lost."

`null` for an end that says it in a way of its own, a moment later in the same picture: a run that is lost in Only Skating goes on
in its own dark, which says so. Read twice in three seconds the words are noise.

They stand in the page's ink with an edge of its ground, 84 px on a desk and 44 on a phone. A game gives them another place or another dress
in its sheet, by `[data-region="decided"]` and the `p` in it. `data-how` is `won` or `lost`, `data-form` is `desk` or `phone`:

```css
[data-region="decided"] { bottom: 0; height: 23%; }
[data-region="decided"][data-form="phone"] { height: 17%; }
```

Look at both ends on a desk and on a phone. They may lie across a line or a face there.

## What the shell can't know

It goes by the names every game gives these things (`data-hand`, `data-region="band"`, `data-control="end-turn"` and the like). For the rest
there are four marks, each on an element that has a box of its own (`display: contents` has none):

| The mark | What it says |
| --- | --- |
| `data-table` | This goes with the table: a gauge, a notice, a sign of the game's own. |
| `data-stays` | The shell leaves this alone. On the foot of the page (`data-region="band"`) its ground stays, and what stands on it goes. |
| `data-stays="hand"`, on a box round the hand | The page puts its hand away itself. |
| `data-ends="own"`, anywhere on the fight's page from its first frame on | The page clears all of itself. The words come all the same. |

And three things for its replay:

- **`{ beat: "decided", after }`** where the last blow does not say that it is over: no blow is struck in the step, or more comes after the one
  that decides. `after` is how far into its cue, in ms at Normal, for a game that plays a whole moment in one.
- **`stays: true` on the pose in which somebody goes down for good.** A pose runs out, and whoever was down in it gets up again while the
  words stand. The Beast did, laughing (12-27).
- **`last: true` on the mark `fought`** of a fight that wins the run though its story goes on for a page or two, as the Beast's does at
  his gate. In a game on the core that is the won fight after which one is asked whether to go on to one more (`asks`), and it has the
  mark by itself.

## A game that draws its fight itself

Harrow, PONDEROUS and HOLD FAST have a table the shell knows nothing of. They do the same by hand, and say `over: { won: null, lost: null }`
where the shell has any part in it. PONDEROUS shows its words beside both ships (`play/grid/board/table.js`, `cameTo`), Harrow on its stamp
and in its dark (`packages/client/src/encounter/fx/fx.ts`).

## Where it is

`src/app/fight-over.ts` has the times, `src/theme/decided.ts` what leaves and how, `src/app/Decided.tsx` the words, `src/stage/timeline.ts`
(`decidedAt`) which blow decides. `test/fight-ends.test.ts` and `gfx/input/fight-ends.spec.ts` hold it.
