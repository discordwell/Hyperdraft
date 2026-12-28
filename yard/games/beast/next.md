# Everybody Back In: for whoever carries it on

One page, kept as the work goes. What the game is and what was asked for stands in [own.md](own.md), what new players ran into in [hands.md](hands.md), what waits for a
better day in [LATER.md](LATER.md). How a game is made: [`docs/yard/HOW.md`](../../../docs/yard/HOW.md); the faults that come back: [`docs/yard/AGAIN.md`](../../../docs/yard/AGAIN.md).

Last changed: 27 December 2026, 23:20 UTC.

## Where it stands

- **Live:** a31fca0b15 since 27 December; it plays as 7591fa50d7 did, whose `yard playable` ended with 0. The trunk is `yard-trunk`.
- **In work, on branches:**
  - `seams/beast`: what new players could not tell, mended while they play. Three points so far: who waits in the dark behind the last one, the question mark on the map
    that turns into a fight, the card SCP-738 hands back. Four cards say what they do in plainer words.
  - `beast/videos`: WHAT'S THE VIDEO? Before each act he picks one of three videos to shoot in it, each a rule for that act's cage and a goal that pays as the act ends. It is
    built behind `?video` in the address; without it nothing is different. It becomes the game only when the owner has played it and says so.
  - `beast/foundation`: his look, his rooms, the story's pages and every picture. That is somebody else's work. Keep off `client/skin/`, the rooms and the story pages.
- **The numbers rest.** No number of the balance is turned until the measure for "it has to be earned" is there for this game.

## What is open, in this order

1. The points in [hands.md](hands.md) that are not struck out. First what is wrong, then what nobody can tell.
2. New players: one who reads the wiki and plays Hard, one on a phone held sideways with a finger. Few have seen Act 3 and the last fight on Hard.
3. What gives something for nothing: [free-cards-2026-12-27.md](../../runs/beast/notes/free-cards-2026-12-27.md). The six cards have their prices
   (2026-12-28): no two the same, and one Just a Rehearsal a run. The Eye Pods is left. Count it by itself before it is changed.
   The strongest player by program plays Just a Rehearsal after a single card at a lone boss: nothing tells it that a card used up is gone for the turns after the next.
   Odd, and left so: three Sneak Peeks in one turn say NEXT TURN −6, where five are all there is to deal.
   To count as a pair: Sticky Fingers and Oven Mitts. A hand that is only kept gives 24 Block on the second turn and 39 on the third.
4. WHAT'S THE VIDEO? has three videos, behind `?video` (`?video=pick` asks before Act 1 too). Ask a player first about the prize money of ONE MORE!: 266 at an act's end with every call taken, 65 without a video (`ONE_MORE.heads`).
   LAST TO LEAVE is hard in Act 1: a simple player loses 10 of 40 there and 1 of 40 without it, each room from the second on costing about 6 health more. His push not growing, growing half, and those beside him stunned at a burst changed little (9, 13 and 12).
   A run from before told again with `?video` in the address starts with the videos on, so it is not the run it was.
   A next one needs one rule of 22 words that is felt in the first turn and seen in the room, a forecast that knows it, a thumbnail, and a goal that counts one thing ([videos/index.ts](videos/index.ts) says which files).
   Six were thought of: $1 CAGE VS $1,000,000 CAGE (bars you are short of cost prize money), 24 HOURS (after turn three the loose walk off), I TRADED A PAPERCLIP FOR A HOUSE (each full door trades it up), THE QUIETEST PRISON, THE LOUDEST PRISON, and I LOCKED MYSELF IN (the door has to hold him too).
   With more than three, those he has not shot come first and then those shot longest ago: that is built (`videosOffered`), and nobody has tried it across several runs.
5. Hard is too easy for a very strong player (12 of 20 won, the aim is 4 to 6) and a little kind to a first run (5 of 40, the aim 1 to 3). Regular is kind (22 of 40, the aim 12).

## Tried, and it did not work

- **A price on drawing cards.** Six were played. Small ones change nothing, one that goes away by itself is dodged, the one that works is a tax on one plan in every room
  ([drawing-2026-12-22.md](../../runs/beast/notes/drawing-2026-12-22.md)). A foe that counts cards asks it in its own room.
- **One card lent for one of the next turn (Sneak Peek):** it costs its own place too, so who plays it has a card less in the fight. 0 of 40 runs took it. It lends two now.
- **As many cards to choose from as the fullest cell held:** 2.2 a fight, for the rooms are small. It is one more than it held now.
- **Harder by more health.** A rule for each thing is remembered; a thicker foe is only longer.
- **A reward for staying in a won fight.** Donation Box paid without end and people sat there. Whatever is kept past a fight is worth the same on every turn.
- **A deal that wants exactly two heads:** the third always follows the second in.

## How it is played and counted by program

From `yard/`, with Node 25.8.1 and after `pnpm install`:

| What | Command |
|---|---|
| Can it be played through at all | `node harness/bin/yard.ts playable --game beast --out FILE`: 0 yes, 1 no, 75 the machine did not let it answer. Half an hour. A build is named only after 0 on that very commit |
| Whole runs, somebody who knows such games and not this one | `node packages/sim/bin/play-build.ts --game beast --tree --player genre --seeds dev --from 0 --runs 20 --regular --out FILE.jsonl` (without `--regular` it is Hard) |
| Whole runs, the strongest | the same with `--player strongest`; quick: `--player "strongest --ahead 4,4,600"` |
| A page of ten plain lines on a build | `node packages/sim/bin/reading.ts --game beast --tree --rows DIR --to DIR`; the newest: [`playtests/readings/beast.md`](../../playtests/readings/beast.md) |
| What each card saves, what a new number does | `pnpm yard count learn`, `cards`, `levers` with `--game beast` ([BALANCE.md](../../../docs/yard/BALANCE.md), page two) |
| Played by hand by somebody new | [`tools/hands/README.md`](../../tools/hands/README.md): a real browser, every press made and looked at by whoever plays |
| Read by somebody new | [`tools/lead/cold.md`](../../tools/lead/cold.md): pictures of pages, and they say back what they take from them |

The players by program lay the hand as it came. A person puts it in an order of their own, so Butler's Hand Bell is worth more to a person.

The simplest of them can end its turns for ever with Oven Mitts: 15 Block for five cards left in his hand holds off one last thing (seed 836 on Hard, The Moths). A person plays a card, and nothing pays for waiting there.

## What surprised us

- **Loud is a gain before it is a price.** While nobody is in the cage a noise only frightens. Whoever plays the loud cards first pays nothing for them, and a deck of noise wants every Loud +2 that
  was meant to hurt.
- **"Rare" hardly limits a card.** About 85 cards are laid before him in a run; any one rare card is among them in 44 of 100 runs, any one common in 60.
- **Three small free things beat one great card.** Complete Multitool, The Eye Pods and Matchbox of Winter are common and come in the first rooms: seven cards, 8 bars and 4 Chills before the first press. A new
  player on Regular shut ordinary rooms on turn one from then on.
- **Which cards one takes hardly matters** (counted 25 December), which is why a rule for a whole act is being tried.
- **Act 2 is where a run is lost,** not the last fight: 25 of the 35 first runs lost on Hard ended there, on In Every Picture, O-5 and One to One before others.
- A browser that draws his room without a graphics card needs about two and a half cores for itself, and a press then takes seconds. A slow page there is the machine, not the game.
- Old tests of pages fail when they run beside many others and pass alone. Read a red test alone before you believe it.
