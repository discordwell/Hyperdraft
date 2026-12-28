# Harrow, 1931: for whoever carries it on

One page, kept as the work goes. What the game is and what the owner asked for stands in [own.md](own.md), what new players ran into in [hands.md](hands.md), what waits in
[later.md](../../../docs/yard/four-dollars/later.md). How a game is made: [`docs/yard/HOW.md`](../../../docs/yard/HOW.md); the faults that come back: [`docs/yard/AGAIN.md`](../../../docs/yard/AGAIN.md).

Last changed: 28 December 2026, 02:59 UTC.

## Where it stands

- **The trunk is `yard-trunk`;** `harrow/main` is kept equal to it. Every batch that plays through goes onto it the same hour and is what one can play. The game's folder is `four-dollars` (its first name); its cards, foes and rooms live in
  `packages/content-noir`, its rules in `packages/mechanics`, its page in `packages/client`, its pictures in `art-runs/yard-noir/final/B-frozen-pool`.
- **In work:** new players carry whole runs through by hand (a desk on Regular, a wiki reader on Hard, a phone held sideways), and one builder mends what they write down while they play
  (branch `harrow/crew`). The one large thing for somebody's tenth run is chosen and waits (point 2).
- **The numbers rest.** The owner has not yet said how hard Regular and Hard shall be, and no number is turned until the measure for "it has to be earned" is there for this game.

## What is open, in this order

1. The points in [hands.md](hands.md) that are not struck out: what is wrong, then what nobody can tell, then what looks unfinished.
2. The one large thing, chosen on 28 December and not begun: [the lie you tell Strand](../../../docs/yard/four-dollars/statement.md). From the second run on you tell him a lie before the first fight, such as "He fell down the stairs", and it
   comes true until he catches you in it. The page has every rule, number and word, three units with their files, and what is playable after the first landing. It changes how the game is played, so the owner plays it first beside
   the game, under an address of its own; nothing of it is in the game until he says yes.
3. Nothing waits for a later act any more (the owner, 27 December: "if you find a combo enabler early you can build your run around it"): rarity, price and what a thing asks do that work, and one of five
   boss relics can lie on a hard fight's table before the first boss ([pairs.md](../../../docs/yard/four-dollars/pairs.md), "Where the halves are met"). Next, somebody new tries to break the first act.
4. Pieces like Ice Cream (the owner, 28 December: "I do like my "unstated combos" where you kind of have to figure it out"): four are chosen, each one plain sentence, being built on
   `harrow/cream` in this order: Late City Final, Work the Body, Torn Photograph, Novocain. No page says what goes with one of them; somebody new plays with them and is asked nothing about them. The small row of cards on an offer's foot, which shows how many cards of your deck it speaks of, is there since 28 December: it is read off the piece's own rule (`packages/content-noir/src/speaks.ts`) and says
   only what the piece says itself.
5. How hard. Counted on 25 December, runs won of 40: on Hard the strongest 17, one with a person's habits 16, a first run 5; on Regular a first run 14. On Hard 20 to 30 of 100 are meant for the strongest. If a first
   run is ever to be helped on Hard, Down Number Nine is made kinder first: it ends six of the seventeen that meet it.
6. The thread to Dot breaks on days 6 to 9, and a third of the steps are done to nobody ([later.md](../../../docs/yard/four-dollars/later.md)).
7. One planted fault no test sees yet (B26, in later.md).

## Tried, and it did not work

- **More rooms that ask one question each**, to bring the strongest from 42 to 30 of 100: it costs them the health it should and almost no runs.
- **A rule that waits for turn 3.** A strong deck played by hand closes 47 of 100 cases before the room first shows what it does ([room-turns.md](../../../docs/yard/four-dollars/room-turns.md)).
- **A case that goes on after it could be closed**, for a prize: whoever plays as well as possible then stays for it, and nothing here may get better by staying ([staying.md](../../../docs/yard/four-dollars/staying.md)).
- **Painted people beside modelled ones.** The owner chose the modelled ones, and only them; the painted places stay.
- **The Other Mr. Sloane** who plays your own best card against you: asked a strong deck nothing in three forms.

## How it is played and counted by program

From `yard/`, after `pnpm install`:

| What | Command |
|---|---|
| Can it be played through at all | `node harness/bin/yard.ts playable --game four-dollars --out FILE` |
| Its page | `YARD_ART_OUT=<the pictures' folder above> pnpm --filter @yard/client build`, then `packages/client/dist` |
| Its tests | the page: `node_modules/.bin/vitest run --project client --project client-isolated`; the rules: `... run --project game --project game-isolated --tags-filter '!sweep' packages/content-noir/test games/four-dollars/test`. What each is for: [tests.md](../../../docs/yard/four-dollars/tests.md) |
| Whole runs, a newcomer who knows such games | `node packages/sim/bin/play-build.ts --game four-dollars --tree --player genre --from 0 --runs 20 --out FILE.jsonl` (Hard; with `--regular` Regular) |
| Whole runs, a person's habits, the strongest | the same with `--player habits`, `--player strongest` |
| What each card saves | `pnpm yard count learn`, `decks`, `cards` with `--game four-dollars` ([BALANCE.md](../../../docs/yard/BALANCE.md), page two) |
| Played by hand by somebody new | [`tools/hands/README.md`](../../tools/hands/README.md) |
| Read by somebody new | [`tools/lead/cold.md`](../../tools/lead/cold.md) |

On a machine without a graphics card add `?sharp=0.4` to the page's address: the people are drawn coarser, everything one reads stays as it is, and a picture of the page takes one second instead of four.

## What surprised us

- **By the tenth run nearly everything has been met** (73 runs dealt in four series that remember): of about 25 fights one is new, no hard case, no boss, 3 of 67 cards on offer. The four first rooms come round in a fixed order and play much alike.
- **A good player's won deck on Hard is about nothing much:** its largest kind holds 34 of 100 cards, and chance alone makes 31. Three of the six ways to build carry 94 of 100 wins; Drinking, Legwork and the Fixer hardly win.
- **No turn over 100 damage came before Act 2** in thirty runs; Hothead, taken in Act 1 each time, is in four of the ten greatest.
- **A case is two games at once,** and the test players see one of them. They close by steps as well as anybody and hardly ever lay a card down only to be done sooner; whoever plays by hand does it in the first fight.
- **The player of `pnpm yard count` does not get to know this game:** after 6,800 fights it wins no more than before. It sees blows and health, and half of a case is closed by steps. Use the players above.
- **"The first step first" is worth almost nothing** (a quarter of a health a fight), though every new player asks how to choose it.
- **What a room does has to come before the first card, or strong decks never meet it.** What is seen as one walks in is played; what comes on turn 3 is read about in the wiki.
- **A number typed beside its rule** was the commonest fault of all, in the wiki as on the cards; now both come out of one function, and `packages/protocol/test/truth` holds them together.
- **The wiki's plan of a run is reckoned exactly and slowly** (`packages/wiki/src/plan/odds.ts`, `Ways.add`; measured 28 December). That is why it leaves out the five boss relics that can lie on the road: with them a
  reader's browser works for a minute. Made quicker, it can tell the whole.
- The same face twice is taken for the same person. Every new foe needs a body of its own.
