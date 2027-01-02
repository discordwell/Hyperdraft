# Only Skating: for whoever carries it on

One page, kept as the work goes. What the game is and what the owner asked for stands in [own.md](own.md), what new players ran into in [hands.md](hands.md), what waits in
[later.md](../../../docs/yard/only-skating/later.md). How a game is made: [`docs/yard/HOW.md`](../../../docs/yard/HOW.md); the faults that come back: [`docs/yard/AGAIN.md`](../../../docs/yard/AGAIN.md).

Last changed: 1 January 2027, 10:45 UTC.

## Where it stands

- **The trunk is `yard-trunk`;** `skate/main` is kept equal to it. Every batch that plays through goes onto it the same hour and is what one can play.
- **All of it is painted miniatures since 31 December** (the owner's words: BRIEF 5.260 to 5.269; who is who: [cast.md](../../../docs/yard/only-skating/cast.md)): every cutscene, every figure, every room of the three acts and the Last Park. Three things are not, on purpose:
  the Emperor's palace in the good ending is a skateboard's graphic in seven flat inks and moves like a comic's page (`client/ending-pages.tsx`); the blow that wins a fight, any fight, turns the whole page into a print of its own for a moment (`client/win-print.tsx`, `art/painted/wins.json`)
  (`client/skin/cutouts/`); and the game opens on a black page with a golden eagle and one sentence, once a page load, before the script (`client/opening.tsx`, printed into the page). The keys kept their old names (`lord` is **The Collector**, until 31 December
  Lord Alabaster; `bedtime` the Hungry Tick; `critic` the Gunner; `mummer` the Crusher). Nothing of his may look or sound like a mime, a clown or a circus again.
- **Two endings.** The good one, *Emperor's Own Grind*, asks for both: the 8x4 in the last fight, and eight blessings with no debt left (`skateFor`, `mechanics/line/payload.ts`). The Wall in Act 3 shows the four signs and x8 for whoever looks. The plain one: Velvet lands for
  the first time and her hair goes white, the two skate the whole park, the zine's last page, and The Collector with one of his kind on the gallery: "Call it a living exhibit."
- **What a rule did on 31 December:** the Great No nails up a sign a turn against what she did most, five at the most, never hits her himself and never gets up; the Gunner no longer minds two tricks alike; a Forewarned Spear makes her first trick of each turn score nothing, and
  nobody hides his move. What a sign hits for (`content/act1.ts` `sign`, 8 on Hard and 4 on Regular) is the number to turn. From 48 doors of the careful player on Hard he costs 13.7 health in 2.9 turns, where he cost 16.1 in 3.2.
- **Act 3 has its small losses in one plain room and one boss only** since 1 January 2027 (the owner: "we can have it occasionally but it's annoying so we should have it be limited"): the price tag at Attendants,
  and the marks on the Collector's floor. What the other rooms took in threes and sixes past her Block is one blow she sees a turn ahead and can block. Why, room by room, with the counts:
  [level.md](../../../docs/yard/only-skating/level.md#act-3-two-stand-there-and-a-landing-stops). What is weak there: the Bailiffs' room, where doing nothing of their kinds for five turns is the plan, and the daemons come next.
- **Nobody follows her into the dome** ([cast.md](../../../docs/yard/only-skating/cast.md), 3, *What gets loose*): the Levy want her bag in Act 1 and nowhere else, orcs are Act 2's enemies and nothing else, and Act 3 has The Collector's own and what got loose out of his cases.
- **What a trick throws off is painted too** since 31 December, evening (`client/skin/marks.ts`): the rail under a grind is a picture (`art/painted/rail.py`), and sparks, the strokes of a spin and a flip and the dust are laid on like
  paint, darker at their edges, so that they are seen on the white wall of the pool as on a night. Nothing there is added light any more: on the title its tails were black on the wall.
- **How she dies** has a painting for each kind of killer since 31 December (`client/deaths.ts` says whose is whose, and asks for it when a new foe comes; `client/death.tsx` is how it comes down over the page and draws back as a print;
  what each shows is in `art/painted/deaths.json`). It is played dead straight: what makes it funny is in the picture, and half of them need no line. Those the gods send have none yet.
- **The gods answer in lines of their own** as a debt goes (`mechanics/debt/said.ts`). The owner's stays the first of every run. The can has the letters those lines need and no others: a test says so when a new one lacks one.
- **What a boss says first stands at his side** where there is no room over him (`nearHim`, `client/fight.tsx`); over Scuff's head it was read as hers.
- In the round of 27 and 28 December three people who had never seen the game played it by hand for hours (a desk on Regular, a phone held sideways on Regular, somebody with the wiki beside them on Hard), and most of
  what they wrote down was mended while they played ([hands.md](hands.md)). The next round begins with new players, for these have seen the game: two rounds in which somebody new finds nothing wrong and nothing they cannot tell, and
  this part is done.
- **Who comes out of Velvet is Her Highness** since 1 January 2027, a daemon princess (the owner: "they are very strong and everyone loves them and they never mess up their ballet moves"). The rule and the numbers are as they were; what one
  sees of them is new and stands in [bosses.md](../../../docs/yard/only-skating/bosses.md), section 4. She moves by a file of her own (`client/skin/cutouts/highness.ts`), and so do those who adore her (`house.ts`, driven by `client/her-house.tsx`). Their small pictures are
  cut out of the painted foes by `art/painted/house.py`: whoever paints a foe anew runs it after `lay.py`. She waits for her leap in the middle of it on purpose. All of it lies over the next turn and holds nothing up.
- **The last fight is one boss with one bar** since 31 December (the owner: "way too many phases"). The parts, the cards it kept and the prices are gone, and the Bailiffs of her own debts go as it comes out. What it does
  now, why, and the counts before and after are in [bosses.md](../../../docs/yard/only-skating/bosses.md), section 4; its numbers are `content/park-level.ts`, and `players/last-park.ts` counts them. The counts of the Last Park in point 5 below are from before.
- **The measure for "it has to be earned" is there for this game** (27 December): nothing breaks it any more, and nothing pops. So no strong card was made weaker, and one find was added that lets a line
  go round (No Brakes). How hard Regular and Hard shall be, the owner has not said yet; those numbers rest.

## What is open, in this order

1. Of 83 points in [hands.md](hands.md) none is open: 80 are mended and three are left as they are, each with its reason. New points come from new players. One thing would make their page plainer: with two foes in reach each bar shows what
   its own LAND does, so both can wear the fallen figure though one LAND fells one. Pointing at one LAND could show on every bar what that one does.
2. **No Brakes**, the one large thing of 28 December, is in the game: a rare part with which the kind of trick a turn begins with does not go stale that turn, the second of that kind counts twice, the third three times. Its rule, its
   words, what was counted and each picture of its show stand in [round.md](../../../docs/yard/only-skating/round.md). All of the show is built but the last step, the rising edge of the place; nobody has looked at it in a flat place yet. It is the only thing with which a line goes round for good, and only in a deck of eight to eleven cards
   with two or three free tricks of one kind that draw; 70,000 small decks without it were tried and none goes round.
   **How often it comes together,** counted on 29 December (`players/brakes.ts`): of 1,200 roads by somebody who goes for it from the start none has it going by the end of Act 1 (meant: at most one in ten), 5 of 100 by the end of Act 2 and 32 before the
   Last Park (meant: a third to a half). With its one place in Act 2 it was 18, because the part was seldom met and not because the deck was not there; so it lies at Load-Bearing (the Private View then) in Act 3 too. Nothing about its strength was touched. Next, somebody
   new plays with it by hand; whole runs with somebody who goes for it are not counted.
   A first look on 28 December, the strongest player, forty runs on Hard (3b0e78bed5): 10 runs held it and 4 of those won, 5 of the 30 without it. That is more, and with so few runs it can still be luck (about one time in seven).
   No turn failed to end, and the longest fight with it took 14 turns.
   **The Pay Wagon shoots at the line she rides on with** since 29 December, 2 for each trick in it: "one more trick makes it bigger, and they hit me while I ride", asked by the first boss ([bosses.md](../../../docs/yard/only-skating/bosses.md), 1, with the
   counts). On Hard the strongest pays it 10 health where it paid 7, and the three bosses of the act take 10, 10 and 8. **On Regular they are still over too soon to be felt:** the strongest fells them in about two turns, so each has one move, and no blow
   mends that. The Giant and the Clock hit there as on Hard now; the strongest pays 0.4, 3.5 and 2, a first run 1, 9 and 5, and nobody ends. What would change it is their health on Regular (`APART`, `content/level.ts`), which was not to be touched.
   Scout stays as it is: three of them from the start win 8 of 40 runs, without them 11 of 40. Mixtape is not counted yet.
3. Nothing waits for a later act any more (the owner, 27 December: "if you find a combo enabler early you can build your run around it"). Built and up: what keeps a strong part seldom is how rare it is and what it asks
   ([pairs.md](../../../docs/yard/only-skating/pairs.md), "Where each half lies"). A boss's part that a deck is built round lies on a hard fight's table about once in five runs before the first boss, never in a shop. Somebody new
   tried to break the first act with all of it and found no pair that locks runs often. Three parts help little when they come early ([later.md](../../../docs/yard/only-skating/later.md)).
4. Pieces like Ice Cream (the owner, 28 December: "I do like my "unstated combos" where you kind of have to figure it out"): Jammed Scoreboard, Hand-Me-Downs, Tow Rope, Magazine Shin Guards, each one plain sentence. (A fifth, Walk It
   Off, was left out: Harrow has that idea.) The count under an offer says only which kind of card the piece's own words name (`mechanics/line/names.ts`, a closed list), and nothing on any page, the wiki's included, gives away what one
   of these four goes with; it stays so. Next, somebody new plays with them and is asked nothing about them.
   Counted alone in 60 fights: Jammed Scoreboard 15.5, Magazine Shin Guards 13.6, Tow Rope 8.9, Hand-Me-Downs 4.7, beside Heavy Wheels 12.7. The Shin Guards are strong for an uncommon one and stay; Hand-Me-Downs and the Tow Rope do
   little in the first act.
5. How hard. Counted on 25 December, runs won of 40: on Hard the strongest 8 (of 39), one with a person's habits 7, a first run 5; on Regular a first run 21 (of 39). Regular is kinder than asked for;
   two further steps are reckoned and not built ([later.md](../../../docs/yard/only-skating/later.md), top). Act 1 is never made harder to fill a table.
   Counted again on 28 December, forty first runs on Hard after nothing waited for a later act any more (c1fbf923a9, the same starts): 5 won, as before, though five other ones. Where they end has moved to the back: 1 in Act 1, 11 in
   Act 2 (17 before), 13 in Act 3 (11), 10 in the Last Park (6). Of fifteen who came to the Last Park ten lost there; they came with 51 health on average and it takes 42. Four took a boss's part on the road and none of the four won, so
   early luck is no free win. The dearest fights after it: Gravy (36 health) and Suet the Cook (30).
   The strongest on Hard, counted on 28 December (3b0e78bed5, forty runs): 9 won, 20 to 30 of 100 are meant, so nothing is turned. 4 end in Act 1, 5 in Act 2, 12 in Act 3, 10 in the Last Park, which ends 10 of the 19 who come to
   it (they come with 46 health and lose 32). The Collector ends 8 of 27 (they come with 33 and lose 15), Old No (The Great No since 31 December, with another fight) 3, each time walked into with 26 to 35 of 70 health. This player chose its own road; the 8 of 25 December was made to
   take the bolder one, so the two are not to be compared. Tow Rope and Magazine Shin Guards came later and are in no count.
6. Chicken+ pays for itself every ride, and the Provost's Whistle blows at every line's second ride: "anything that skips enemy turns is really good by default". Once a fight would do for both.
7. The painting of Hung Up, the last of the cards without one. The dust sheet at the end of Act 3's map is cut out of a story picture and wants a painting of its own.
   In the story two strangers still ask how Scuff got up onto the hanging street; no page says it.
8. A run is played through by program beside every batch (`pnpm yard full`, a line an action, a picture where the page and the rules part). Read what it says each time: it found the map that did not hear a click after the window had
   changed its size, which no player wrote down. What is left of that guard is meant (`useAsItStood` in `client/grid.tsx`): when the gods' offer goes and the map moves up, a click on a stop within 0.9 s, where another stop had stood,
   does nothing, for a fight begun by mistake cannot be taken back. It gives no sign that it did nothing; whether it should is open.

## Tried, and it did not work

- **More health for everybody.** Power doubles from act to act in a deck that works, so it is nothing to a strong deck and the end of a middling one. Rooms and rules came before numbers
  ([level.md](../../../docs/yard/only-skating/level.md)).
- **More rooms that ask one question each**, to make Hard harder: a question costs the strongest health and hardly any runs.
- **A heavier rule for a trick done again**, by the card's name, or worth nothing after the second time: level.md, "Tried and not kept".
- **Whoever steps in takes what is left in the hand:** people waited a turn for it, and nothing here may get better by staying in a won fight ([staying.md](../../../docs/yard/only-skating/staying.md)).
- **The multiplier told in words.** A stranger reads it only where it stands on the line itself, before and after.

## How it is played and counted by program

From `yard/`, after `pnpm install`:

| What | Command |
|---|---|
| Can it be played through at all | `node harness/bin/yard.ts playable --game only-skating --out FILE` |
| Is what the page foretells what happens | `client/test/truth.test.tsx`, whose head says how more fights are dealt, at one place, with one part, or one of them told event by event |
| Where her health goes in an act, blow by blow, and whether Block could have met it | `node games/only-skating/players/blows.ts --gather --act 3 --player ahead --runs 30 --out games/only-skating/doors.jsonl`, then `--play` of that file (its head says the rest) |
| Its page | `pnpm client:build --game only-skating`, then `packages/shell/dist/only-skating` |
| Its tests | the page: `node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts`; the rules: `... run --project game --project game-isolated --tags-filter '!sweep' games/only-skating/test`. What each is for: [tests.md](../../../docs/yard/only-skating/tests.md) |
| Whole runs, a newcomer who knows such games | `node packages/sim/bin/play-build.ts --game only-skating --tree --player genre --from 0 --runs 20 --out FILE.jsonl` (Hard; with `--regular` Regular) |
| Whole runs, a person's habits, the strongest | the same with `--player habits`, `--player strongest` |
| How often No Brakes comes together | `node games/only-skating/players/brakes.ts --runs 200` |
| What each card saves | `pnpm yard count learn`, `decks`, `cards` with `--game only-skating` ([BALANCE.md](../../../docs/yard/BALANCE.md), page two) |
| Played by hand by somebody new | [`tools/hands/README.md`](../../tools/hands/README.md) |
| Read by somebody new | [`tools/lead/cold.md`](../../tools/lead/cold.md) |

On a machine without a graphics card add `?sharp=0.4` to the page's address: the painted stage is drawn coarser, everything one reads stays as it is, and a picture of the page takes one second instead of four.

## What surprised us

- **A page that is fine by itself can stop the game as the page after another.** The good ending's last three pages did on every phone for an afternoon (31 December): a picture over the whole window asked React for one thing less than the one
  before it. Pages drawn one by one never show that; `client/test/end.test.tsx` goes through both endings on a page that stays, and `yard playable` says THE GAME STOPS where it did say that a page has no speaker.
- The kit's own check on a phone, `packages/shell/gfx/input/explain.touch.spec.ts`, says of this game that WIKI on a held card's note is 34 px high and wants 44. That is meant: only a tap on the word itself opens the wiki (asked on
  24 December; `client/sheet.ts` says so beside the rule). Leave it.
- **Somebody who had never seen the game won their first run by hand** (Regular, a desk at 1500x811, 28 December; about five hours, 16 cards at the end, 17 of 70 health). Each of their great turns had been paid for an act earlier. What did much of the
  work: Ledge Hog+ after a full bar, Say Your Prayers+ as the first trick, Run It Back with Cannonball, Razor Tail in a thin deck. They never touched the radio, HARD, or the arrow beside UNDO.
- **Two more came to the last act on their first run.** The one on Hard with the wiki beside them won all fifteen fights they fought, both bosses among them, and stopped in Act 3 with 56 of 70 health; their greatest landing was 3,834. The one
  on a phone, on Regular, won all nineteen up to and with The Collector and stopped before the Last Park with 68 health; every boss fell to one large landing after a ride or two, and Full Send alone won fights in Act 1.
- **By the tenth run nearly everything has been seen** (111 runs in six series, each dealt by the profile the last one left): of about 15 fights one or two are new, of some 55 cards on offer two or three; bosses, blessings,
  foes and parts are as good as all met after nine runs. No stop is an event with a story and a choice. In more than half of all runs one meets Brother Many, the Huntsman, The Great No. That is where the next large thing lies.
- **A lost run tells late:** on Regular 22 of 34 lost runs came to their last fight with half their health or more.
- **A big number ends a fight before its rule is asked.** Strong decks clear a room a turn. A rule that waits for turn 3 does nothing. A price for every landing or kind of trick
  does, but in health it is small, comes every turn and nothing stops it, which the owner found tiresome. What does as well is a real blow from whoever steps in, with its number there from the first turn.
- **One good landing decides more than ten good picks:** cards chosen well earned the test players little over cards at random until the first offer showed what a deck can be about.
- **Whoever plays by program lands too late** when the line is already enough and landing costs health, so some fights are counted longer than they are.
- **The player of `pnpm yard count` does not get to know this game:** after 4,800 fights it wins no more than before. A line is one long thought, and it thinks one turn. Use the players above.
- **Two minutes of every build are the wiki's file** (`packages/wiki/bin/entries.ts`, 105 s of work, measured 28 December): 69 of them reckon the odds of a run exactly (`packages/wiki/src/plan/odds.ts`, `Ways.add` and
  what calls it), 35 play the foes' turns. Whoever makes the first quicker helps every game's build. A build that cannot make the file goes out without it and says so in one line only: read that line.
- **What the page leaves out is nearly always what one thing sets off in another.** 3,000 dealt fights on 28 and 29 December, with every number and sentence of theirs held against what came: a landing kept the next one out, so whoever stood in front counted as the last one, and it hit nobody
  where LAND said that it fells three and ends the fight; Dominoes felled the last of them after the landing, and who stepped in hit her unsaid; Bail Money paid all her coin for a card that said 3 health; a Style was the eighth card at the pot. Each is
  mended where it began, all seven stand in one test, and LAND now says whom a card of hers fells after it ("Then Front Trooper falls too."). One is left, met once: with
  Take the Hit first in the line and the Jammed Scoreboard in her bag, a card that makes her wipe out says 12 points and brings 15, for the first card has just got more. And one of 31 December, met once in some 800 fights at Act 3's changed places and there before them: with
  the Style Hangtime, late enough that they close in anyway, LAND says what that hit puts on her line ("that's 10 points on your line"), and the next turn's line has 0.
  2,100 fights of Acts 3 and 4, dealt on 31 December evening, did not meet it again. They met one thing no page can know: at the First Brooms, with Switch Up in the line, RIDE ON counts the tricks that stay in the hand as it is, and Switch Up swaps the
  hand first (it said 18 health and took 15).
- A sum on the page is true only when it comes from the card played on a copy of the fight. Every sum typed beside its rule was found wrong sooner or later.
