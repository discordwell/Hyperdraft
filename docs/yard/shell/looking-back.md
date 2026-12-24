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

1. It begins the lost fight again and goes through it by his own keys, to have every turn as it began.
2. It looks at his last turn: what it lacked, and what in the hand would have given it. That takes a second and is said at once.
3. From where a turn began the strong player of `packages/sim`, with a narrow search, plays on to the end four times. The cards to
   come and all else he could not see are drawn anew each time, so the answer never rests on a hidden card.
4. It asks that of the last two turns first, for a fight played on from there is a short one. Won from one of them half the time, that is
   the turn. Else it goes to the start, and finds a quarter of the fight at a time the turn before which it mostly wins and after which it
   seldom does.
5. It plays that turn his way and its own way on the same shuffles. If his way is no worse, the line says how often the game won with his.
6. It tries one change at a time: a card left out, played, or played on another; two in another order; another way to end the turn;
   the strong player's own turn, cut down to the least that does as well. The best stay for a second and a third round.
7. Of those that win about as often it keeps the smallest, and plays both ways again on ten shuffles nobody has seen yet. It says the change only
   if that wins at least four in ten more than his way.
8. Where none does, it says so, and names the fight on the way that cost the most health.

Every sentence says what was played out or looked up, and no more. Where the game has not won the fight from its start either, it says how
often it tried, and not that the fight was lost: this player is a quick one, and at the Beast's last boss the strongest won 3 of 12 where
it won none of 16.

Up to four workers share the plays, one fewer than the machine has cores. Each finding is told as soon as it is there. The script of the
workers is about 390 KB, and is fetched on the press, not before. A fight the player thinks long over (one turn takes the machine more
than a second and a half) is played by one that looks less far ahead, 600 steps a turn in place of 1500.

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
  its lever that way: "pulled the lever to HIGHBALL". The step's name on the page is handed in beside its key, for a game whose
  words hang on it: the Beast tells "End turn: hold the door (take 4)" as "held the door for 4 health".
- **A turn laid out and worked as one.** Delve! lays cards on blocks, lifts and moves them, and then works the row. Its `Rules.plain`
  gives the keys that lay the row as it was worked, so what was laid and lifted again is no step of the turn.
- **A blunder to test with.** `packages/lookback/test/lost-on-purpose.ts` plants one in a game's own fights: a card kept in the hand, or
  one laid or aimed elsewhere, that alone lost a won fight.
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
