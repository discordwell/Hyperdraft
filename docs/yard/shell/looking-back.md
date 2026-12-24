# Why did I lose?

After a lost run the player presses WHY DID I LOSE? and the game tells him the turn that lost it, what he did in it, and the
one thing done otherwise that wins (the owner, 2026-12-24):

> Turn 3. You kept Brace in your hand.
> Had you played it, you would have kept 5 more health.
> The game played on from there 10 times, with the cards to come shuffled anew each time. Your way it won none, the other way 10.

SHOW ME plays that turn on the stage as it was, then the other way. Four lines and no more, and one more only where his last
turn could have been lived through.

It works in his own browser, with no server and no model of a company's. What he did stays on his machine: the lost fight
lies in the run's save, with RECORD RUNS on or off, and goes nowhere else. A new run writes over it.

## What it does

1. It begins the lost fight again and goes through it by his own keys, to have every turn as it began. His last turn is looked at
   first: if it could have been lived through, that line stands within a second or two.
2. From where a turn began the strong player of `packages/sim`, with a narrow search, plays on to the end four times. The cards to
   come and all else he could not see are drawn anew each time, so the answer never rests on a hidden card.
3. A quarter of the fight at a time it finds the turn before which it mostly wins and after which it seldom does.
4. It plays that turn his way and its own way on the same shuffles. If his way is worse, the turn is told at once, before the
   search for what to change in it. If it is no worse, the cards that came after lost the fight, and the line says that.
5. It tries one change at a time: a card left out, played, or played on another; two in another order; another way to end the turn;
   the strong player's own turn, cut down to the least that does as well. The best stay for a second and a third round.
6. Of those that win about as often it keeps the smallest, and plays both ways again on ten shuffles nobody has seen yet. It says the change only
   if that wins at least four in ten more than his way.
7. Where nothing stands out it says so, and names the fight on the way that cost the most health.

Up to four workers share the plays, one fewer than the machine has cores. Each finding is told as soon as it is there. The script of the
workers is about 390 KB, and is fetched on the press, not before. A fight the player thinks long over (one turn takes the machine more
than a second and a half) is played by one that looks less far ahead, 600 steps a turn in place of 1500. A game that such a
player plays too badly says `full` in its `Rules`, and waits longer instead.

| Last Train in Chromium, four workers, a busy 8-core machine | First finding | The turn | Done |
| --- | --- | --- | --- |
| an early fight, 5 turns | 1.5 s | 2.3 s | 6 s |
| a late fight, 6 turns | 5 s | 9 s | 17 s |
| the last boss, 7 turns with a full deck | 13 s | 44 s | 102 s |

## How a game takes it up

A game on `packages/core` writes one file and one line.

`games/<id>/client/lookback.worker.ts`:

```ts
import { serve } from "../../../packages/lookback/src/worker.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";

serve({ engine, game });
```

In its client (`GameClient.lookback`):

```ts
lookback: () => new Worker(new URL("./lookback.worker.ts", import.meta.url), { type: "module" }),
```

- **The engine needs `marks` and `opening`.** They say where a fight begins, what it is called and the health it began with. Without them no
  fight is kept, and no button is drawn.
- **The shell's ending has the button already.** An ending of the game's own places `<WhyLost />` (`src/lookback/WhyLost.tsx`).
  It draws nothing on a won run. `style` is the button's place, and `box` the place of its lines where that is another
  one, as on a phone. `onShow` runs before SHOW ME takes the stage: a drawer that holds the button shuts itself there.
- **Other places ask `useLostFight()`** (`src/lookback/asking.ts`): the fight the last run was lost in, or null. `fight.id` is its
  encounter's. The answer is one for the page: two places that show it show the same, and it is asked once.
- **Words.** Cards and foes go by the names the player reads, and END TURN is said by itself. A key that is neither a card nor the end of
  the turn gets its words in the second argument of `serve` (`Words` in `packages/lookback/src/words.ts`). Last Train says
  its lever that way: "pulled the lever to HIGHBALL". The second argument of `step` is what stood there, so that a word can
  depend on it. `not` is what leaving the step out is called ("let a ghost wait"), and `who` the name in it that becomes
  "it" the second time. `together` says several steps as one: "sent three ghosts to guard". More than three things are not told
  one by one: SHOW ME plays them.
- **A game whose keys are not the steps of a turn** gives an engine of its own for this and says how the page's fight goes into
  it and back (`Rules.page`). In Pelagic the orders of the followers are keys of the page's, may stand over from the turn
  before, and are all named again in END TURN's key: with one of them changed, END TURN is another key. Its
  `client/lookback/turns.ts` makes a turn of what was done in it, each thing once. An action that is no card's says whose it is
  (`who`), and then another order to the same follower is tried in its place.
- **An engine not on core** writes its own worker. What page and worker say to each other is `src/lookback/talk.ts`, and no
  word in it is a rule of a game.

## What to know

- The lost run's ending can be opened again after a reload, by SEE THE ENDING on the title, for as long as no new run is begun. A
  won run's could be already.
- A run that came from a build that did not keep its fight, or whose fight this build plays otherwise, cannot be gone through. It says so
  in one line.
- With four plays a turn is a sample, not a proof. That is why a change is judged on fresh shuffles and must win by
  a wide gap: it stays silent sooner than it blames a card wrongly.
- Workers have no disk. `node/worker-files.ts` puts the two tables the strong player reads into the script as it is built: the prior,
  and the game's own `players/run-policy.json` where it has one.
- `packages/shell/test/lookback.test.ts` proves what is kept and how the pool shares the work;
  `games/last-train/client/test/lookback.test.tsx` loses fights on purpose, one with a planted blunder, and reads the lines.
