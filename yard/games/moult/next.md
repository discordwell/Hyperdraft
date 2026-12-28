# For whoever leads Moult next

What is true of the game stands in [own.md](own.md) (the owner's words, whole, and what this game does its own way), [DESIGN.md](DESIGN.md) and [names.md](names.md);
what players ran into in [hands.md](hands.md); ideas nobody has missed yet in [LATER.md](LATER.md). This page is where the work stands.

## Where it stands (28 December, 00:05 UTC)

It is on the public site and plays from the title to the last page: Regular, Hard, a tutorial, a wiki, 45 stops, five bosses in each of the first two acts and Loy in
three last fights. The owner has called for a round of new players on every game, and for one large thing in each.

- **New players, first round:** three are playing (Regular at a desk, Hard with the wiki, Regular on a phone). Their points are mended while they play.
- **The large thing is being built:** she wears what she broke. Whoever has broken a boss of Act 1, in any run, may begin the next run in its shell, and a moult then does something
  else for the whole run. Five of them: the Stag's throws the old shell at a foe and gives no Might; the Wallfish's holds 10, stands full at the start and grows with every fight won; the
  Hornet's lets every card cost 1; the Dor's piles the old shells up in front of her; Forty-legs' has 15 health and no hit takes more than 1. It is for somebody's tenth run: the
  opening of every run is alike today, and these five are not. `deals/` and `mechanics/shells.ts`. Off on the site until it has been played; the address `?shells=all` opens all of them.
- **A great find may come early** (the owner, 27 December; BRIEF 5.236): nothing is kept out of the first act any more because it is strong. A rare relic lies in its oysters and events,
  half as likely there as another (`likelier` in `mechanics/things.ts`), and Pask has one of the nine relics that any boss may leave on his cart, for a limb. The six that belong to one boss stay with it.
- **The story** was read cold by somebody new, and the missing steps have a line now. Two pictures are ordered and not in yet: the gold chain on Loy's shell in the last fight, and the King's
  door with the shell standing empty, for the last fight in which Loy is a squire (`content/story.ts`, `DOOR`: a second picture under the condition `boss`, `a3_loy_squire`).

## Open, in this order

1. What stands uncrossed in [hands.md](hands.md): what is WRONG first.
2. The five shells: played by hand, then as a `TOY:` line, then painted.
3. The two pictures of Loy.
4. A second round of three new players, some of them from a kept moment in Act 3: few hands have seen the last fight on Hard.
5. Whole runs counted, Hard and Regular (below). **No number of the balance is changed** until the page with the owner's measure for it is there.

## Tried, and it did not work

- **Softer rooms do not win a first run on Hard.** Six counts of 98 runs, each with something softer: 0 or 1 won, and the strongest player went from 19 to 34 of 96. What wears a first run down is
  Act 2 as a whole. More in LATER.md.
- **The Wallfish's numbers are not why it stops newcomers.** Health, blows and lid were each cut, one on top of the other: it stopped as many.
- **Loy in more parts, or fewer,** made no difference: in four, five or six, the strongest player's decks won 50, 48 and 48 of 100.
- **More company in the rooms of Act 2** costs whoever goes by habit three to six times what it costs the strongest player. It is not the way to ask that one more.
- **Counted 27 December** (214 runs, before the great finds came early). Won on Hard: `knows` 4 of 22, `keen` 0 of 40, `blind` 0 of 40; on Regular `knows` 84, `keen` 48 and `blind` 0 of 100. These three are the game's own
  (`players/run.ts`) and are not the kit's of the same kind, so their numbers are not laid beside the table's. The rules have not become harder since 25 December: on the same forty starts all forty runs of
  `blind` and 31 of `keen` end as they did then. `blind`'s nought says how weakly it plays. For a first run take the kit's `genre` (`packages/sim/bin/play-build.ts --player genre`): 11 of 40 on Regular and 0 of 40 on Hard (4 lost in Act 1, 23 in Act 2, 13 in Act 3), on both builds;
  the aim there is about 30 of 100. **Nothing is made softer because of the noughts.** With the great finds from the first act on (8ef3b4a4e5) `genre` won 7 of the same 40 on Regular and 0 of 40 on Hard: within
  chance the same, no easier and no harder. The first act's
  ordinary fights cost whoever plays well nothing in the median. Nobody takes The Key to Your Room, The Hornet's Jaws, The Wallfish's Tongue or Everything Must Go: the players in `players/` may simply not know what to do with them.
- **Loy's fight has no clock, and gets none.** One run of those stood 101 turns before Loy: she moulted every turn, Loy ran for the shell she had just left instead of the next of
  Loy's own, and in the open the last quarter of Loy's health is out of reach. Nobody is stuck: the first turn without a moult sends Loy into the next shell, and there a blow ends it. Waiting gains her
  nothing, for no fight comes after this one, and a clock would only press those who are thinking. If a player at the page ever goes round like that without seeing why, it is the sign over Loy that has to say it.
- Not tried, and not to be: a cap on a card that wins too much. Another foe asks another question, or the card gets a price.

## How it is played, counted and looked at

All from `yard/`. Three heavy things at once are enough for one machine; whole suites once a batch and not after each change.

| | |
|---|---|
| Everything a batch goes through before it lands | `games/moult/tools/batch.sh` (about ten minutes; commit first, and change nothing under it) |
| Onto the trunk, and so onto the site | `pnpm yard land --game moult --to yard-trunk -m "..."` |
| The page at one moment, pressed and photographed | `node games/moult/tools/look.mjs SAVE.json 844x390f out.jpg "word Continue" "press 477,112" "shot"` |
| Every event on its page, one sheet | `ONLY=scales node games/moult/tools/see-events.mjs SAVE OUT 844x390f 1500x811`, SAVE being any kept moment at an event |
| New players, press by press | [`tools/hands/README.md`](../../tools/hands/README.md) |
| Whole runs on Hard: the strongest (`knows`), one who goes by habit (`keen`), a first run (`blind`) | `node games/moult/players/table.ts play --pilots knows,keen,blind --seeds 1-40 --minutes 9 --workers 3 > runs.jsonl`, then `... table.ts read runs.jsonl` |
| Somebody who reads and thinks turn by turn | `players/careful.ts`; not run again until the owner has said how hard Hard shall be |
| A boss at once, with a deck a run really brought there | the address `?start=stag`, `?start=loy-squire` and so on (`client/starts.ts`); any other fight in a test by `test/helpers/fight.ts` |

## What surprised me

- The preview is a promise, and it is broken by whatever is added last. Each relic that touched the moult had to be found by hand, until one check asked every relic and every foe
  (`client/test/foretold.test.ts`, `test/foretold.test.ts`). Whatever new rule touches a number belongs into those two before it is looked at.
- Without a graphics card another painter draws the fight (`client/stage/flat.ts`). It has to say what the other one says: until 27 December it did not show her Shell plate by plate, and every player's seat is drawn by it.
- On a phone a sign that answers a tap in the fight is expected to answer it everywhere. In an event it bought what it stood on.
- The pictures that are cut into limbs are cut by `client/pages/cuts.ts`, which `tools/limbs.mjs` writes. After a cut is changed in a table, run it, or nothing changes.
