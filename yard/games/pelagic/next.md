# For whoever leads Pelagic next

What is true of the game stands in [own.md](own.md) (the owner's words, and what this game does its own way) and in the bible (`bible/story.ts`); what players ran into in
[hands.md](hands.md); ideas nobody has missed yet in [later.md](later.md). This page is where the work stands.

## Where it stands (28 December, 05:00 UTC)

It is on the public site and plays from the title to the last page: Regular, Hard, a tutorial, a wiki; three acts of eleven stops, four bosses that may sit at the foot of Act 1
and four of Act 2, Carmine at the end of every run.

- **New players, first round, held to its end:** four, three of them won. On Regular ann (desk) with 59 of 80 health left, cleo (phone) with 71, a third (phone) with 80. On Hard
  one who read the wiki first lost in Act 3 to the Deep-Sea Lizardfish, which had 6 health left. Some eighty of their points were mended while they played. hands.md has no open
  point under "Wrong".
- **The one large thing: FROM THE WHALE.** Every run's third stop is what fell out of the dead whale: three things of twelve, each of which changes a rule of the sea for the whole
  run, and she takes one or none (`content/map.ts`, `FROM_THE_WHALE`). Six of the twelve are new. Nothing says what any of them goes with, and nothing should: the owner likes the
  combinations one has to find ("don't rely on the feature" that names them). To take the stop out again: the line `through` in `content/map.ts`.
- **A strike let through is a way to build now.** The game's one great turn was Stargazer alone: leave every strike unguarded, and all who wait strike back. Four seldom taken cards
  pay for it too, each in its own way: Alarm Jelly (your biggest strikes back), Remora (a card), Trench Amphipod (it grows), Octopus Squid (the hunter's next strike is halved).
  The build is called `wounds` in `mechanics/types.ts`, for the offers alone; the wiki leaves it out, so that it is found by playing. A strike's arm shows the cards it will bring
  and the number it will come for (`Brought` and `Turned` in `client/board/water.tsx`).
- **What may be found:** nothing is kept for a later act because it is strong. What a strong find costs is how rare it is, that there is one of it, and what it asks once one has it.

## Open, in this order

1. **How hard Hard is, since the whale.** Meant is about 20 of 100 first runs won by somebody who knows such games (the owner's agent, 28 December). With the whale's stop it was 11 of 19
   (`b083a1337b`), 4 of the same 19 starts before it. The stop stays as strong as it is: a power everybody gets is a good thing. Hard answers it, and Regular is not touched. Since
   `05ebd4855b` every boss has a tenth more health on Hard, strikes a tenth harder, and from turn 3 on strikes as its row in `content/foes.ts` has it a turn later (`onHard`, `BOSS_ON_HARD`);
   turn 2 stays soft, because it says what the hunt is. HARDCOUNT
   If it is still too easy, the next lever is the plain fights of Act 3, and not a second round on the bosses. Under 10 of 100, take the bosses back a notch: `health` and `strike` in
   `BOSS_ON_HARD` do most of it. Which turn is left out does little: with the last turn gone in place of the third (only the frenzy a turn sooner) six real decks paid 48 health to a boss of
   Act 2, 52 as it is, 39 before (`players/measure.ts`, decks `end-1` to `end-3`, nothing from the whale in them). Act 1 is to stay a walk for whoever knows it: 47 of those 48 fights were won.
2. What stands uncrossed in [hands.md](hands.md). The ones I would take first: the arrow and the curl on a strike's number decide the turn and were taken for ornaments (D76, F147); on
   a phone the hunter's name comes only at a finger's rest (F26 and six more).
3. A second round of two or three new players, one of them from a kept moment in Act 3: the last fight on Hard has been seen by few hands. Two rounds that find nothing wrong and
   nothing they can't tell: then the game is done for now.
4. The owner's wish that the cards of the hand slide aside as one is lifted is half met (`raise.ts` carries it with its date).
5. Do players find the unstated combinations by themselves? Only one of four was offered any of the whale's six new things: they left Harpoon Head for Lantern Shard, and took Oil Flask
   late, which gave them 20 mana as Carmine began. Nobody has met Crab Pot, Glass Eye or Pocket Watch yet, and nobody the four cards above.
6. Small: in the deck of a finished run on a desk, a long name is cut ("FIREFI SQUID"): `syllables()` in the shell's `ui/card/name.ts` finds no break in "FIREFLY".

For the owner, not for a mend: two practised Morays side by side set each other off until the chain's own stop at 99, about 300 damage out of one strike. It takes two of one card, both
made better, and it is foretold. It stays until the owner says otherwise.

## Counted

**The four cards (28 December, `e2d8bfd5`).** The quick player of `pnpm yard count tricks`, Hard, 40 runs that go on though they are lost: whoever goes for it holds three of the six cards
by the end of Act 2 in 42 of 100 runs, and two by the end of Act 1 in 35. Whoever takes what is good holds three in 6 of 100. The aim was a third.
Whoever goes for it wins as often as before, as far as so few runs can say: on Regular 7 of 9, and 7 of 8 without going for it, on the same starts. (That player took the cards as prizes
and did not look for them in the shop, so it held three of the six at the end of Act 2 only once.)

**Whole runs before the whale's stop (`a31fca0b`, 63 of them):**

| Player | Hard | Regular |
|---|---|---|
| `genre`, a first run by somebody who knows such games | 2 of 20 won | 11 of 20 |
| `strongest` | 10 of 19 | 3 of 4 |

- The lead `players` counted forty first runs on Hard on `32de3eeb`: 9 won, and 9 of the same forty before five strong keepsakes came to Act 1 (`be7c50d6`). None ends in Act 1, 11 in Act 2,
  20 in Act 3; Carmine ends 9 of the 18 that reach him. Every number: [`playtests/readings/pelagic.md`](../../playtests/readings/pelagic.md).
- The aims the owner's agent wrote down: Regular 25 to 45 of 100; on Hard 10 to 20 for one who goes by habit and 20 to 30 for the strongest.
- Over before they ask anything: the ordinary fights of Act 1 on Regular, 101 of 114 without a scratch. On Hard half of them. Nobody falls in Act 1, and the owner says that is right
  for one who knows the genre.
- Two runs share 17 percent of the cards they took. In most wins: Immortal Jelly 12 of 15, Cracked Jar 9 of 11, Hot Light 9 of 11, Manganese Heart 6 of 6. In few: The Bloom, Long Whisker,
  Vent Skate, Sperm Whale.
- **One trick wins by itself:** Greenland Shark (it grows for good with every fight won), made better, and Moray, who makes the biggest bite at once. cleo's whole run is that. It is what the
  owner likes about the genre, so it gets no cap; if it is too much, another foe asks another question.

## Tried, and it did not work

- **A boss of Act 1 a little softer.** Bull Sea Lion with each strike one lower from turn 4 on ended as many first runs as before (10 of 18, and 17 of 27). It was taken back.
- **More food and harder strikes at once for the Rattails:** 33 health a fight and a run lost, where more food alone gave 20. Two levers on one hunt are one too many.
- **The strikes of Act 1 for a beginner.** What cost beginners their health on Hard was turn 9 and later, not the strikes: the frenzy came at turn 8 and comes at turn 10 now.
- **Counting on the seeds one has tuned on.** Nine won of 24 was the fifth try on the same seeds; fresh ones gave 2 of 16. Every count since is on fresh seeds (`--seeds confirm`).
- **A beginner made of `--bot greedy`** leaves sources in its hand that it could lay. It loses more than any newcomer does: its number is an upper bound.
- **Judging a keepsake by a bot's price.** For a thing that changes a rule it is noise. The strongest player's trial fights say more, and with one deck they say little too.
- Not tried, and not to be: a cap on a pair that breaks the game. Chum practised with the Kettle burned 66 food for 198 and lost 33 health on the way: two pieces and a price, so it stays.

## How it is played, counted and looked at

All from `yard/`. Three heavy things at once are enough for one machine; whole suites once a batch.

| | |
|---|---|
| Everything a batch goes through before it lands | `games/pelagic/tools/batch.sh`, about five minutes. A walk with faults on a busy machine: run it again before you believe it |
| Runs begun in an older build go on in this one (after a change of rules, cards or core) | `games/pelagic/tools/older.sh DIR OLDTREE`. "undo shorter" is right where a rule changed on the way; "THROWS" and "not opened" never are |
| The page at one kept moment, pressed and photographed | `node --experimental-strip-types games/pelagic/tools/look.ts URL SAVE 844x390f OUT.jpg "tap X,Y" "drag X,Y X,Y" ...`; what is shown before a card is let go is `OUT-held.jpg` |
| A made moment to look at | a test that writes `JSON.stringify(stateOf(new Water({ hunt, floor, hand })))` to a file (`client/test/page.ts`, `test/helpers/water.ts`); `look.ts` opens it |
| Two stops of a map that lie on one another, over 360 maps | `... games/pelagic/tools/maps.ts`: 0 near is right; on 28 December 2 of 360 on a desk, by a hair |
| How a boss falls, picture by picture, and the page after it | `... games/pelagic/tools/ends.ts URL boss-2,boss-2b 1500x811 OUTDIR`; the whole story's breaks: `pnpm yard film seams pelagic` |
| A boss at once | the address `?trial&start=carmine` (`?trial` alone lists them); any other fight in a test by `test/helpers/water.ts` |
| New players, press by press | [`tools/hands/README.md`](../../tools/hands/README.md) |
| Whole runs | `node packages/sim/bin/play-build.ts --game pelagic --acts --seeds confirm --player genre\|strongest [--regular] --runs 20 --workers 2 --out ROWS.jsonl`, then `python3 games/pelagic/tools/counted.py ROWS.jsonl`. A run takes 10 to 25 minutes. Somebody who goes for a deck: `--turned "once take card:x; once take card:y"` |
| How many of some cards somebody holds who goes for them | `node --experimental-strip-types games/pelagic/tools/share.ts "stargazer,chum,remora"`, 15 minutes |
| The game in words, for a player without a page | `players/`, and docs/yard/players/README.md |

## What surprised me

- **The preview is the fight, played ahead** (`mechanics/fall/ahead.ts`). Nothing on the page may reckon for itself; every fault of this kind so far was a second reckoning somewhere.
- **"Nothing foretold it" is often "nobody looked while the card was held".** A player by program lets go in the same breath. Play the kept page again and look at `-held.jpg` before you
  mend: two of the last three points under "Wrong" fell that way.
- **A boss is drawn under a key that is not its animal's name** (`foe_glim`). Whoever compares names asks `animal(art)` in `client/board/stand.ts`. It cost me an hour.
- **UNDO in a run from an older build is that run played again by the new rules.** One step the new rules refuse, or a map they deal otherwise, and what lies before it is gone. The run itself
  goes on; `older.sh` counts both.
- **A word cut off on a phone is a card drawn too narrow.** The shell's card says so itself (`onCut`), and whoever draws it can draw it wider (`client/looking.tsx`). Smaller letters are the
  worse answer.
- **A card that fits its words by trying sizes can swing between two of them for ever,** and then React throws the page out. It did so in two live builds, for one card at one width on a
  phone. A size tried before ends the search now (`Card.tsx`, `ends()`), for every game.
- **A turn's flags (`turn.` in `s.flags`) are wiped after the rules that hear the turn begin,** not before. What a keepsake does as a turn starts has to be remembered under another name.
- **Not everything a player calls wrong is.** They press at a place out of a picture, and by then the page has moved on: a mark on the map's boss, a card that was not the one meant. The seat's
  log (`log.jsonl` beside the player's folder) says what was pressed on which page; it has settled every such case in a minute.
- **On a phone the finger hides what it holds.** The held card stands above the finger, and the card's own middle decides where it falls, not the finger's place.
- **Three tests of the page met their cases by the luck of their seeds.** Six new keepsakes dealt other fights and they went red. A case a test needs is set up by name.
- Without a graphics card the page draws slowly, and two presses in one second are read as one slow one: many of the "it did not take my tap" were ours.
