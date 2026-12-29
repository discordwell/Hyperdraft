# Harrow, 1931: for whoever carries it on

One page, kept as the work goes. What the game is and what the owner asked for stands in [own.md](own.md), what new players ran into in [hands.md](hands.md), what waits in
[later.md](../../../docs/yard/four-dollars/later.md). How a game is made: [`docs/yard/HOW.md`](../../../docs/yard/HOW.md); the faults that come back: [`docs/yard/AGAIN.md`](../../../docs/yard/AGAIN.md).

Last changed: 29 December 2026.

## Where it stands

- **The trunk is `yard-trunk`;** `harrow/main` is kept equal to it. Every batch that plays through goes onto it the same hour and is what one can play. The game's folder is `four-dollars` (its first name); its cards, foes and rooms live in
  `packages/content-noir`, its rules in `packages/mechanics`, its page in `packages/client`, its pictures in `art-runs/yard-noir/final/B-frozen-pool`.
- **Nothing is in work.** In the round of 27 and 28 December three people who had never seen the game played it by hand for hours (a desk on Regular, a phone held sideways on Regular, somebody with the wiki beside them on Hard), and most of
  what they wrote down was mended while they played ([hands.md](hands.md)). The next round begins with new players, for these have seen the game: two rounds in which somebody new finds nothing wrong and nothing they cannot tell, and
  this part is done.
- **The numbers rest.** The owner has not yet said how hard Regular and Hard shall be, and those two rest. The measure for "it has to be earned" came on 28 December: nothing here is too cheap; what was wrong is the other end, a trick one can read about and never build, and for that there is the telephone (point 2).

## What is open, in this order

1. Of 139 points in [hands.md](hands.md) eight are open, and all wait for paintings: his tie is green in the fights, dark red and golden yellow in the story's pictures; his office has two telephones and two colours of wall; the furnace, the coat
   of day 8, Hale's three portraits, the ballroom with Ashworth, the Ragman's book and the headlines of the newspaper differ between a fight and the picture after it. Look first whether the figure in the fights can take
   the paintings' dark red tie: that one colour settles three of the eight.
2. **Somebody whom one can ask for a kind: in the game since 29 December.** The telephone on his desk reaches Opal Finch at her switchboard. He names one of nine words the cards print (Bleeding, Drink, Paired, Grit, Scry, Exposed, Shaken,
   Exhaust, Block), pays, and three cards that say it are laid out, one to take. No day goes. $75 the first time and $25 more each time after, as the shop asks for taking a card out. A card is of a kind when its own text has the word
   (`packages/core/src/run/informant.ts`), so nothing is listed by hand and nothing says what goes with what. Who, which words and what it costs: `packages/content-noir/src/informant.ts`; the page: `packages/client/src/run/hub/Exchange.tsx`.
   "Hunch" is left out on purpose: five cards say it, and a call would nearly always lay out the one that is wanted. What was counted: [balance](../../../docs/yard/balance/four-dollars.md), section 6. Not known yet: what the strongest player
   makes of it, for only the first-run player (`genre`) and whoever goes for one trick (`count tricks`) know that they can ask. On Regular UNDO takes a call back, as it does everything between two cases, so there he can hear all nine
   words before he keeps one; on Hard a call stands.
   Beside it: the stop at 30 cards a turn (`playsPerTurn`) is gone since 28 December. The longest turn of 128 runs had 19 cards, and no turn without end was found in 349,000 small decks, nor with tonight's early relics in them.
3. The one large thing, chosen on 28 December and not begun: [the lie you tell Strand](../../../docs/yard/four-dollars/statement.md). From the second run on you tell him a lie before the first fight, such as "He fell down the stairs", and it
   comes true until he catches you in it. The page has every rule, number and word, three units with their files, and what is playable after the first landing. It changes how the game is played, so the owner plays it first beside
   the game, under an address of its own; nothing of it is in the game until he says yes.
4. Nothing waits for a later act any more (the owner, 27 December: "if you find a combo enabler early you can build your run around it"): rarity, price and what a thing asks do that work, and one of five
   boss relics can lie on a hard fight's table before the first boss or among the relics a caller lets one choose from ([pairs.md](../../../docs/yard/four-dollars/pairs.md), "Where the halves are met"). Somebody who built none of it tried
   to break the first act on 28 December (eight by hand on Hard, 900 by program, 2,000 runs dealt): no pair locks runs except by luck; at most 4 of 1,000 runs have a strong one by the third fight. The one strong thing that is not rare is
   The Big Picture twice, by a copy for $100 or 5 max health; it stays, for strong is allowed. The Whole Story is the same kind: rare, but made better it is not used up, and three copies closed every case but two on turn 1
   from Act 1, day 10 to the end of somebody's first run on Regular. That is a run settled in its first act, which the owner once regretted of another game's find; look at how often a rare card can be copied before anything else. Old Badge, Desk Drawer, Lamp Pin and Thermos do little in Act 1 ([later.md](../../../docs/yard/four-dollars/later.md)).
5. Pieces like Ice Cream (the owner, 28 December: "I do like my "unstated combos" where you kind of have to figure it out"): Late City Final, Work the Body, Torn Photograph and Novocain are in the game, each one plain sentence. No
   page says what goes with one of them, and it stays so. Next, somebody new plays with them and is asked nothing about them. The small row of cards on an offer's foot, which shows how many cards of your deck it speaks of, is read off
   the piece's own rule (`packages/content-noir/src/speaks.ts`) and says only what the piece says itself.
6. How hard. Counted on 25 December, runs won of 40: on Hard the strongest 17, one with a person's habits 16, a first run 5; on Regular a first run 14. On Hard 20 to 30 of 100 are meant for the strongest. If a first
   run is ever to be helped on Hard, Down Number Nine is made kinder first: it ends six of the seventeen that meet it.
   Counted again on 28 December, forty first runs on Hard with nothing held back and the four new pieces in (a6822f4e38, the same starts): 2 won, 5 before; meant are 2 to 8 of 100. 3 end in Act 1 (5 before), 25 in Act 2 (20), 10 in
   Act 3 (10). Down Number Nine ended one of the eighteen who met it, so it is no longer the first to be made kinder; Sluice Gate Nine and Election Night ended three of seven each. Dearest and seldom the end: Benny's Envelope
   (38 health a fight), The Eleventh Day of the Dance (37), On the Book (35). Novocain lay in five kits and the Torn Photograph in one; none of the six won.
7. The thread to Dot breaks on days 6 to 9, and a third of the steps are done to nobody ([later.md](../../../docs/yard/four-dollars/later.md)).
8. One planted fault no test sees yet (B26, in later.md).
9. One act of a whole run is played on the page by program beside every batch (`packages/client/e2e/acts.spec.ts`). Read what it says each time: on 28 December it found a page of June Lacey's draft that went blank for good, which
   three hours of players had not met.
10. In the games made from the shared kit a tap on an underlined word of something on offer explains the word on a phone (since 28 December). Harrow's page draws its own tooltips and has no line under its words on a phone,
   so nothing there promises it: a tap is the card's, and a hold on the word explains it (`packages/client/src/shared/ui/Tip.tsx`, `actsOf`). If its words ever get a line on a phone, the tap comes with it.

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

- **Somebody who had never seen the game won their first run by hand** (Regular, a desk at 1500x811, 28 December; under six hours, 22 cards, the last case closed on turn 1 at 86 of 86 health). Three times The Whole Story for the steps, drinks and Dutch
  Courage under Hit Him With Everything for the bosses. They never touched three favors they had earned, nor pressed a step to make it go first, and used the cot once.
- **The other two did as well.** The one on a phone, on Regular, won too: the last case took two turns and no health, and from Act 2, stop 9, eleven of twelve cases cost none. The one on Hard with the wiki beside them won all 21 cases they
  took and both bosses, and stopped on day 2 of Act 3 with 67 of 70 health. By program a first run on Hard wins 2 of 40, so a person who thinks a turn through is far better than the players we count with.
- **By the tenth run nearly everything has been met** (73 runs dealt in four series that remember): of about 25 fights one is new, no hard case, no boss, 3 of 67 cards on offer. The four first rooms come round in a fixed order and play much alike.
- **The great turn here is a good hand and not a find** (24 runs by the strongest player): a run's best turn is five times its usual one, and what lies in it is Jab and Case File, made better, under Bad Temper and The Long Con. Those
  two habits are taken every time they are offered; everything else that gives cards or energy back is refused more often than taken.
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
