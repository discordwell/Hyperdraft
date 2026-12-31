# Where this game stands, for whoever takes it over

What the game is stands in `own.md`, and what players by hand have found in `hands.md`. This page is the rest: what is open, in what order, what
did not work, how one plays and counts it by program, and what surprised. Last written on 30 December 2026, 20:00 UTC.

## Where it stands

- The branch is `work/run`, and one person leads all of it, the fight too. Every push goes to the page the owner plays within two minutes, so only
  what builds and plays is pushed. It goes onto `yard-trunk` when main says so, and not before.
- It is a whole game from the title to both ends. Thirteen people have played it by hand, each new to it, at a desk and on a phone, on Regular and on
  Hard; most who came as far as the last building have won it, and the last three, on 28 December, all did. Their rounds are told in `hands.md`,
  worst first, crossed out when mended, and under them the great turns and what they had cost.
- The last picture is the first one again (`Last` in `client/figure/drawn/scene.js`; the owner, 29 December): the same bed, the same cut, he beams, Tess holds a reel for him,
  and the last boss mows where Bryce mowed on the first morning, the others smaller behind. After a win the title shows it too (`client/lawn.ts`). There is no third step of difficulty (main, 28 December).
- `told.md`: what three players who saw it for the first time told of their whole evening, 28 December. Read it before anything is changed.
- It is played without its page by `packages/players/bin/make-them-work-session.ts` (since 30 December): whoever wants to know how hard something is lets somebody play there, and not by mouse.
  `players/notes/act4-hard.md` is what the first three found there, on Hard in the last act: all won, and the last boss cost none of them anything.
  `players/notes/act4-hard-2.md` is the second round, after Hard had been given numbers of its own: all won again, the last bosses took 7, 0 and 0, and one of them fell on the first evening. `players/before4.ts` makes such runs and plays them on.
  `players/notes/bosses.md` is what came of it the same night: the last bosses and how a fight ends, changed and played against by nine more, three at a time. All won, and the last bosses took 17, 29 and 0, then 47, 47 and 1, then 18, 23 and 16.
- `evenings.md`: five fights, one for each who is higher up, pressed out card by card, printed by `players/evening.ts`.
- `pictures.md`: every picture the game shows, what is drawn by program now and what would be painted, in what order. A painter works on the first
  nine on the branch `work/pictures`. A file laid into `client/figure/painted/` under its name there takes the place of the drawn one by itself. `Opens`
  (`client/figure/index.tsx`), the page an act begins with, is drawn and stands on no page yet: it waits for the four paintings `opens/…`.

## Fights that bite (since 30 December 2026)

Three people who had never seen the game played it by hand on 29 December, and nobody was ever in danger: 8 to 20 of 145 patience a fight, bosses full before they had done anything, one man
who did it all, and cards that did not matter. Counted then, whole runs of whoever knows the game (`players/bite.ts`, read by `players/bites.ts`), 100 each: the rooms of acts 3 and 4 took 6.5 of 145
patience a fight and in 46 of 100 fights nothing at all, a quarter of those fights were won on the first day, in half the offices and apartments the boss had not worked once, on a run built on the
Biohacker he alone did 69 of 100 hours, and whoever took no card at all won nearly as often as whoever took good ones (his people as cards, Hard: 43 and 48 of 100). The owner, on
30 December: "this is a good balance by the way", and "We might consider making our hired guns weaker just because we have the ability to hire bosses". So how often one wins was to stay where it
was, and what decides it was to change.

What was changed, each counted alone first:

- **The boss is at it from upstairs,** goes up a step every morning from act 2 on, and hands something over himself where his job only helps the others (`isAtIt`, `climbs`, `besides` in `fight/rules.ts`;
  `BOSS_HANDS` in `fight/people.ts`). His number stands on his door (`Glass` in `fight/board.tsx`).
- **A night is as long as the most cans on one desk when it begins** (`finish`). It took away every win on the first day: they were a quarter of all in acts 3 and 4, 99 of 100 of them with the Chief
  Efficiency Officer. He is as good as before beside two others, for after his nights nobody sleeps.
- **Rooms from act 2 on** begin with three people, not four, and the weeks of the others are a fifth to a half longer (`office2` to `last4`), the bosses' a fifth. A room of act 4 had been no larger than one of act 3.
- **A Brand Coach, a Chief of Staff and a Team Lead who are the boss stay on their step** (`CLOCKS`), for what they do makes the whole room more: going up every morning too, a single day of theirs took 80 to 107, three times
  the day before. And **END TURN says what tomorrow evening costs** if he plays nothing until then (`tomorrow` in `fight/read.ts`): the number is seen a day before.
- **No first evening asks for nearly everything.** It is the one number nobody can see a day before. For whoever does nothing at all it is 50 now at the worst of 40 shuffles (The Apartment With Somebody in Every Room), and
  it had been 157 (The Summit, ten Assistants beside a Speaker). Whoever makes the whole room more comes with the second group.
- **Nobody is pulled along by what they set off themselves, and whoever joins in with FOMO does so once a round** (`work`, `once`). A player who had never seen the game won the whole of Hard at the first try with four
  people: somebody who hands hours over, somebody who has them work again, Healthy Competition between the two, and FOMO. How often the first one works in a day, by a count of every job:

  | An Intern beside | alone | linked | all linked, and FOMO |
  |---|---|---|---|
  | a Partner on step 2 | 3 | 9, now 5 | 33, now 5 |
  | a Banker and a Team Lead on step 2 | 5 | 25, now 9 | 381, now 13 |
  | a Partner and a Team Lead, both on step 2 | 15 | 45, now 25 | 2,093, now 51 |

  Healthy Competition made better costs 1 as before and draws a card; it had cost nothing.
- **27 cards that saved no more than a plain line do half as much again or more** (`players/cards.ts` counts what a card saves), and what a rare does every morning it does at once too. That was the half of the
  rares: whatever pays from tomorrow on is late in a fight of three days.
- **His row has 6, 7, 8 and 9 seats** in the four acts, not ten, and his people and theirs share them (`TUNE.seats` in `fight/joins.ts`), after the owner's "maybe we can only take some of their people to our
  side, even for the fight". The empty ones stand in his row. Whoever signs and finds none works once and goes home; anybody of his can be sent home for nothing.
- **He chooses two who start, and whoever started the last fight has the day off.** Two of his people, three from nine on, are set down for nothing as a fight begins, chosen among all who did not start the last one (`starters`,
  `TUNE` in `fight/joins.ts`; the run keeps `own.started`). Whoever rests lies among them, grey, so that nobody seems to have got lost. Then the others go back into the pile, and one comes up every morning besides the five
  cards. With fewer than four people everybody might start until 31 December 2026; since then the best one of two or three rests (`spared` in `fight/joins.ts`). How it came to that, all on Hard with 60 patience, 60 runs each (±12):
  - While his people lay in the pile each other card kept them there, and a run without a card was as good as any.
  - While they were drawn by lot each weak one made it less likely that the best was there: 45 of 100 won with eight people, 10 with four, and a player on Hard turned everybody down eleven times running.
  - Chosen among one or two more than may start, with the others left in his hand for what they cost: 48 and 70, and nearly all of the difference was one more who sat there on the first day. "I set down both. No
    reason to hold one back", and from the sixth person on "more people hurt".
  - Among everybody the same two would open every fight. So whoever started rests, one can be kept for a boss who is seen on the map, and with five, six, seven and eight people at the most he won 22, 37, 48 and 47.
  - One of four, rounded up, started then, and with four people the first fight of act 2 was a wall: 17 of 159 runs ended in it. With two from the second person on it is none, and acts 1 and 2 are easy for whoever knows them.
- **Whoever has others work passes over whoever else does** (`repeats` in `fight/rules.ts`): the Accountability Partner, the Team Lead, the Chief of Staff, the Rowing Coach, and the Brand Coach, for whoever goes up a step
  works. Two of them add up now and do not multiply. A Chief of Staff, a Networker, a Team Lead and an Accountability Partner, as they come and without a card, had made 2,745 jobs in an evening (the rules stop at 3,000)
  and make 11; a Brand Coach and a Chief of Staff with three plain ones between them did 27,000 hours in the night of the fourth day, and do 6,400. A row with one of them is as it was. Whoever invents another one who has
  others work puts him into `REPEATS`. Two Yes-Men pass over each other for the same reason. `.count`-style rows are quickly tried with `start` and `step`, and it is worth it for each new one.
- **Each step of an executive adds one** (`grown` in `fight/people.ts`): a Team Lead has the two before him work 2, 3, 4, 5, 6 times and not 2, 4, 6, 8, 10, a Brand Coach and a Chief Efficiency Officer the same. Each of those
  jobs is itself worth as much more as whoever does it stands higher. It takes the largest nights down and leaves the usual one as it was.
- **An evening he wins costs Doug nothing** (`finish`). His own work takes patience, and with the win in sight he was seated first, by one press more, for nothing.
- **Whoever is set down has no can that day, and whoever is out of cans in a night is asleep: nobody can have them work** (`TUNE.cans`, `TUNE.awake`, `outOfCans`). The Chief Efficiency Officer hands cans out once a day. Two
  players on Hard had won a fight on its first day, one of them the last of the run in eleven rounds: one person with ten cans who has others work had kept a whole row going. The usual night of the third day is as large as before.
- **A night is as long as the cans of those who work in it** (`roundsOf`). Doug had sat, kept his cans and held it open for the others. Counted alone it changes nothing one can tell (37 and 35).
- **White collar is weaker:** the Biohacker counts every second shrug, the Thought Leader hands over 3 and 1 for everybody (it was 2 for each), the Morning Person shrugs off 3 (4). Whoever is higher up
  takes two seats, Bryce too (three), and is worth them.
- **Whoever is set down works at once,** also who costs nothing that day (`TUNE.atOnce`). Until then those of the first morning did not, and three of three players had planned their first turn on it.
- **130 patience on Regular and 60 on Hard,** in place of 145 and 45. What a fight takes has grown by half.
- **From the third act on Hard has a little more of everything** (`TUNE.hard`, `hardBy` in `fight/joins.ts`, and what each alone comes to beside it): whoever sits at the top is a step higher from the first day on, one more of them is
  down on the first morning, their weeks are a quarter to two fifths longer, and whoever was set down in a fight at all has the day off in the next one. Less patience did next to nothing. "The best pressure in the act", three of three players on
  Hard said of the day off, for it is what made them win in another way. With whoever makes the whole room more there is nobody more on the first morning, nor in the room the last act begins with (its first evening took 62 of 60 at the worst, and takes 40 now), nor with the last boss of a run.
- **A room of act 3 has weeks a twentieth longer than its table says, one of act 4 a tenth** (`TUNE.size`; on Hard a fifth and two fifths). Whoever knows the game was through with the last act's offices in two to three days, for 3 to 5 patience each,
  while act 1 took four to five: what somebody up there does from the third day on nobody ever saw. What a night does against a week, counted on Regular over 60 runs (the middle one, hours): in act 4 it would do 84 on the
  first day, 680 on the second, 2,180 on the third, 2,500 on the fourth. The usual night has three rounds; twelve come in 5 to 9 of 100 evenings. Of the third day's there would be left, with one can each 40 of 100,
  without those who have others work 34, with everybody on step 1 26. 98 of 100 fights end with a night, which does 4 times the work of the day before in act 1 and 18 times in act 4: nobody wins by days.
  Weeks alone do little against that, for a night grows about threefold a day: 1.6 times as long they put the end off by a third of a day, and a first-time player on Regular won 13 of 100 instead of 42.
- **Titles for All and Crate of Cans stay as strong as they were.** "By fight 3 I knew how it would end: titles, cans, overtime" (a player at a desk in the last act). Beside a Team Lead the two, made better, make a night 16 to 28
  times as large for two energy. Weaker they changed nothing over 60 runs, and of those who come to the last act on Hard 80 of 100 win with Titles for All on the list and 82 without it, on Regular 95 and 93: whoever has not
  got them wins another way.

Counted after, at 20991205e0 on the evening of 30 December, his people as cards, by whoever plays by `players/table.ts` (60 to 120 runs each, ±9 to 12):

| | Before | Now |
|---|---|---|
| Whoever knows it wins on Regular | 91 | 93; the four who lost all lost in act 1 |
| On Hard | 48 | 41 |
| The same with a bare list, no card taken, on Hard | 43 | 12 |
| A first-time player on Regular | 37 (chairs) | 30 |
| What a fight costs | 8 to 20 of 145 on Regular | on Hard, of 60: an office 6 in act 1, 11, 17 and 15; the last boss 26, and 14 of 63 lost to him |
| Of the last three, on Hard | | The One-Thing Man beat 9 of 31, the Worried Builder 3 of 18, The Man Who Came Back 2 of 14 |
| How long, on Hard | a quarter of the last two acts' fights won on the first day | 3 to 4 days; the last boss 5 |
| On Hard with the last bosses of `players/notes/bosses.md` (102 runs) | 41 | 35; The One-Thing Man beat 9 of 27, the Worried Builder 6 of 14, The Man Who Came Back 4 of 14 |
| The same by a player who does not give himself up (`fair`, 96 runs each) | 55 | 51; 7 of 29, 4 of 17 and 1 of 15 |
| Then on Regular: a first-time player (120 runs each), and whoever knows it (60) | 30 and 93 | 32 and 88 |
| Whoever does most of a run's hours | 69 of 100 with the Biohacker | 37; in 120 runs on Hard it is the Lawyer 39 times, the Senior Partner 24, the Assistants 11 |

What a card saves him in a fight, more than a plain line in its place, is `SAVES` in `players/table.ts`: Folding Chairs 7, Nepotism 5, Employee of the Month 4, Sleep In 3, most others less than 2. What it saves in a run that is built round one way is `WAYS` there.

### Three ways to win, and not one (the evening of 30 December 2026)

Runs built round emails won 10 of 100 on Hard and round outdoing 23, where a mixed list won 41, and some twenty cards did nothing even in their own list. The whole way there, with what was dropped, is `players/notes/ways.md`. What whoever changes a card has to know:

| Won of 100, whoever knows the game | Hard, before | Hard, now | Regular, before | Regular, now |
|---|---|---|---|---|
| a mixed list | 41 (120 runs) | 45 (120) | 93 (60) | 95 (60) |
| round emails | 10 (60) | 43 (120) | 83 (60) | 90 (60) |
| round outdoing | 23 (60) | 44 (120) | 84 (56) | 95 (60) |
| no card taken at all | 12 (60) | 18 (60) | | 88 (60) |
| a first-time player | | | 30 (120) | 53 (120) |

Before, a run round a way was counted with five and four people of its own, now with three and one (see `--round` below). With today's people the old rules come to 17 and 22 on Hard (60 runs each), so it is the cards. Hard's weeks in acts 3 and 4 are a little longer for it (`TUNE.hard.size`). Of 100 won fights of act 4 on Hard 5 to 7 end on the first day, as before, and 26 to 31 on the second (20). Regular could not be brought under 90: whoever knows the game loses there in act 1 or not at all, and longer
weeks or less patience only take the first-time player down (the diary has the counts). Three played by hand from act 3 on, two with a list round emails and one round outdoing, and all won (`players/notes/ways-emails-hard.md`, `ways-emails-hard-2.md`, `ways-outdoing-hard.md`): act 4 is still easier for somebody who reads than its numbers say.

- **A card comes up once in a fight,** on day 1 or 2, beside four others and for 3 energy. What only counts emails or pairs is not played then, and does not come again. So every card of a way does a starter's worth alone.
- **Ten emails on day 1 had been worth less than a point of patience.** Whoever lives on them is one person or two, who rest every second fight on Hard. So there are payoffs that need nobody: Read Receipts, Per My Last Email, Inbox Zero, Forty Voicemails, Cc Everybody.
- **Outdoing adds and does not multiply:** a link at most doubles one person, and a step makes a job of 5 one of 10. So what pays in that way is steps (Stand-Up, Trophy Shelf, Team Olympics), links that come by many at once (Open Plan, The Seating Plan, The Group Chat), and free relocating.
- **What has no ceiling is limited by what one holds, and not by a number.** Inbox Zero gives as much energy as there are emails, and one card. While it drew a card for each energy, one player had 253 of both and won five fights of an act on their first day.
- `--change` in `players/bite.ts` did nothing for most cards until that evening: the kit keeps each face from the first time it was asked for (`changed`).

- The test player had to learn it anew: what people and cards are worth to him (`POWER`, `SAVES` in `players/table.ts`) was counted under the new rules. Whoever changes a rule counts both again, or he plays yesterday's game.
- **Whoever reads what each act would do stands well above him.** Three of three such players won the last act on Hard with 57 to 60 patience left, where he had 20 to 43 on the same three runs (`players/notes/act4-hard.md`, before Hard had numbers of
  its own and before the last bosses did what they are about on the first evening). So 41 is his number and not a person's.
- Three who had never seen it played it by hand on 30 December: not afraid in act 1, afraid on some days from act 2 on, and one card or one relocation turned those days. What they stumbled over is mended.

## The rooms of acts 3 and 4 against somebody who reads (31 December 2026)

The whole of it, with the tables: `players/notes/rooms.md`. For whoever goes on:
- **Two players count, and they feel different things.** The program is hurt by hits and wins or loses by them. Whoever reads shrugs hits off and pays only what follows from how he plays. So what is to be harder for the one is done by deeds, and what is to be easier for the other by smaller hits: the two can be turned
  against each other without the game as a whole getting harder.
- **A deed belongs to one place** (`fight/act3.ts`, `act4.ts`, `act4b.ts`) and stands in the first group of most of its rooms: a room lasts two or three days, and who comes on the third has nobody left to do it to.
- What a deed needs of the rules is there: `tally` (what each of his has handed over today, and how often each has worked; kept only while somebody up there `counts`), `kept` and `guest` (who does nothing this evening, and who sleeps tomorrow, with a tag and a line by `keptBy`), `fines`, `turns`, `comes` with `copied`.
- **Look at the first evening of a room after every change of who stands in it.** A Newsletter Editor beside a Senior Partner, who lives on emails, made it 135. No test shows that.
- Counted at the end, the same 105 seeds on Hard: 31 of 100 won (36 before), and 19, 41, 59 and 71 patience lost act by act (33, 44, 60 and 69). On Regular a first-time player 34, whoever knows it 92. Nearly all that is missing on Hard is lost to The One-Thing Man, who is as he was: whoever comes to him with 54
  patience and not 60 loses a third of the time, for his second day takes 51.
- `players/rooms.ts play` with lists real players brought to a door says in a minute what a change does; the simulated reader pays about three times what a real one pays, so it only says more or less.

## One person, one day (the night of 31 December 2026)

The whole of it: `players/notes/late.md`. For whoever goes on:
- **Whoever reads wins acts 3 and 4 by one person in one day or one night.** In 14 of 17 fights of the two strongest of round 1 one person had more than three quarters of the hours, and in 8 of the 17 no evening came. So a deed that waits for the evening, or for somebody to stand in the room, meets only weaker lists. What reached them acts from
  upstairs and holds from the morning on (`afar` in `fight/jobs.ts`, `mark` in `fight/rules.ts`).
- **A number on a card did nothing, and what it asks for did.** Three last jobs in place of five ended as many rooms before their first evening as before.
- **Take each card and each person out of a real list, one at a time,** before anything is made weaker: `players/rooms.ts play LIST --who finds --swap exit=line`, and `who:chief=who:lawyer` for people. It was not the card one would have named: with one list 7 of 9 rooms of act 3 ended before an evening, and none with a Lawyer in the Chief of Staff's place.
- **What is open here, worst first:**
  1. ~~Whoever stays at three people has no day off, so the same best one starts every fight, and turning everybody down is right.~~ Whoever did the most hours has it since, and nobody of so few twice in a row (`dayOff` in `fight/joins.ts`, `mostFirst` in `fight/rules.ts`). The way there, and what three, six and ten people pay: `players/notes/crew.md`.
     **What is left of it:** two people who can do hours take turns, and whichever of them has the day still does 80 to 100 of 100 hours in it: 7 of 12 fights from act 2 on ended on their first day for the second of the two new players, and act 4 cost 2 patience. And three people with two such ones are still cheaper in act 3 than the same list with six.
  2. **An evening in an empty room costs nothing.** What a Press Secretary puts off buys the room one evening, and where a row has emptied it by then nobody is left to use it: "33,000 h put off until tomorrow still won the same evening." To let the boss wait for those hours would only add a day without a danger.
  3. **Act 2 is where a Senior Partner found in act 1 walks now:** 0 and 13 patience for the act for two of three.
  4. ~~Dish Gloves give a can to Doug alone, for everybody else sits down after the morning in which it is handed out.~~ Whoever sits down on the first day has it now (`firstCans` in `fight/rules.ts`).
- `--who finds` first looks whether a fight can be won before either button (`byDay` in `players/think.ts`). He finds what a list can do and is still worse than people at the one great night: he says what a change does to a list, never what a room costs somebody who reads.
- `players/crew.ts` plays a real list on to the end of its act with three, six or all of its people, or with somebody else among them: what a crew costs, and not what a room does.
- The players' own turns can be played again under a new rule from their `log.jsonl`, or from the `.acts.txt` in the notes on the build they were played on.

## Whoever comes along costs patience (since 28 December)

Main counted all 680 threes on the chairs: they decide the run, and they cost nothing. The best three as they come won 90 of 100 on Hard. So whoever sits on a
chair costs him patience once as each fight begins, 2 each, and 4 for the five higher up; it is seen before anybody sits down, a chair may stay empty,
and whoever sits can be sent home. The best row comes down to 73 and stands level with plain people. `own.bears`; `fight/people.ts` `bearing`,
`fight/along.ts`, `fight/chairs.tsx`, and why each is hard to bear in `content/words.ts`. A run saved before that has no `bears` and goes on as it began.

- By hand on Hard (desk7 in `hands.md`): the price made them weigh a chair twice in the first two acts, when a dearer one stood against a cheap
  one; later "-8 is what the machine costs". It annoyed nobody, and it did not take the machine apart either: see the first point below.

## Random encounters (since 29 December 2026)

Twelve stories in elevators and ten on buses, told and with their numbers in `content/events.ts`; what they can do beside the run's own verbs is `content/meet.ts`, the page
`client/encounter.tsx`. A new story is one entry there, its name in `NAMES`, and a painting `elevator/NAME` or `ride/NAME`, with `-CHOICE` and `-CHOICE-lost` for what comes of it.
- Counted before and after, 200 whole runs each. Whoever sees it for the first time won 64 of 200 on Regular and wins 61, and none on Hard; whoever knows it 191 and 184 on Regular, 31 and
  27 on Hard. A won run meets seven of them (4 to 10), about half of them buses. The program that knows it takes bets by what they are worth on average and mostly leaves the wrong bus.
- After two players by hand, the same evening, on the longer act 1, 200 runs each: a first-time player wins 75 on Regular, whoever knows it 183 there and 37 on Hard. The Wrong Bus comes in 5 to 7 of
  ten runs, 6 to 8 of ten that are won (it was 3), for a run has only one or two bus stops with another street beside them. Whoever keeps his three to himself was asked about the chairs after every fight
  and is now after some half of them, each time about somebody new.
- Eighteen more since 30 December 2026, three for each city of acts 2 and 3. Same 200 seeds with and without them: 87 and 84 won, The Wrong Bus in 112 and 126 (since then one of a city's own is
  a little less likely against it). About two of three encounters in those acts are a city's own. Their pictures are plain drawings (`client/figure/local.ts`) until a painting comes by its name.
- Nine for The Frontier since 30 December 2026 (`content/frontier.ts`), three for each of its places: they come as soon as the map has the cities `openrange`, `grandtotal` and `careful`. New in them: a
  line that was crossed off comes back, a button that can be pressed again and again, and what comes after each of the next fights (`own.due`, told in the bar and on the page after the fight).
- A run saved in an elevator before that goes on in it (`stillThere` in `client/engine.ts`).
- `players/look.mjs --names` had measured the pages an act opens with, on which no name stands, since those were painted: it goes on to the map now, and a plan without a name is a fault.

## Act 1 has eight stops (since 29 December)

It was the shortest first act of all our games: six stops, 14 cards shown, 5 of them taken (`docs/yard/balance/pools.md`). The owner likes the longer acts. Any way
through it has a fight and an encounter more now (`ACTS` in `content/cities.ts`, the hours by `hourOf`), and with so many more cards Bryce fell in four days and not in
six, so his week and those of his guests grew with it (`lunch` and `last1` in `fight/people.ts`).

- `pnpm yard pools` counts 16 cards shown on 4.6 offers in it, and 6.7 that join. That is still the fewest of all.
- 600 whole runs each on the same seeds, before and after: a first-time player on Regular 35 and 37 of 100 won, whoever knows it on Hard 13 and 14. Two or three points either way may be chance.
- Bryce costs what he did: 26 patience and 5 days on Regular (27 and 6 before), 17 and 4 on Hard (15 and 5).
- The act takes 110 presses and 19 days on Regular in place of 93 and 17.
- Act 2 has as many since 30 December. A run saved before keeps its own map, but meets the larger Bryce at its end.

## Act 2 is a place of its own (since 30 December 2026)

After act 1 hardly anybody new came: the same fifteen people filled all four acts, and a run in Raleigh was a run in Pittsburgh. The owner, that day: "I think we should start building out Acts 2 & 3."

- **What it asks is whom to sign first.** The others do something about it when somebody leaves, and leaving is one rule for both rows (`hasLeft` in `fight/rules.ts`, the hook `leaves` in `fight/jobs.ts`): in
  the room whoever signs, in his row whoever goes home. So pressing one of theirs to go first, and moving one of theirs for an energy, are worth something here.
- **Everybody and every room stands in `fight/act2.ts`:** nine people with their jobs, three bosses, twelve offices and four apartments. Three offices and an apartment stand in all three cities, the others in one.
  `players/people.ts` `POWER` says what each is worth in his row.
- **One city, one boss** (`LAST` in `content/cities.ts`). Raleigh: Retired at Forty does the job of whoever left last (`jobIn`), and his tag says whose. Salt Lake City: the Serial Founder has money for three days;
  then he closes, and half of his week is free again. Pittsburgh: the King of the Car Washes, as he was.
- The Founder's week used to grow every morning, and nobody saw a reason for it. Played by hand, "what you handed him is gone" is no robbery as long as it is read beforehand: his tag says on the last day how many
  hours will be free again. Waiting has its price too, for he goes up a step with every new company.
- **It has eight stops with the boss, as act 1 has.** Nine were tried for one count: 56 of 100 came through the act on Hard, and 65 with eight and somewhat easier rooms (100 runs each, ±10, and two things
  changed at once, so it says only that a longer act is more fights and every fight costs).
- No way leads through the same building twice (`met` in `content/cities.ts` draws again until that is so). A city needs six offices and two apartments for it, and act 3 with its eight stops six and three; with three and two, 42 of 100 ways did.
- **What makes a room of act 2 hard is its first two days, and not the boss's week:** a fifth less for the boss changed nothing. Two who hit in several strokes (the Doctor), somebody who has others work again
  at the top (Team Lead, Chief of Staff) and the Middleman do not go together.

## Act 4 is The Frontier (since 30 December 2026)

The owner, that day: "I want you to add a full, proper Act 4", "it will be called The Frontier". One of three places is drawn, each with a question, a boss and people of its own. Open Range and Grand Total stand in `fight/act4.ts`, Careful in `fight/act4b.ts`. San Francisco and the rooms of before (`past`) stay for runs that had begun there.

- **Open Range: can he get rid of them faster than they come?** Several stand on one place with one number (`many` on somebody, `several` on a person), for a phone cannot show more than six places that can be read. Each has a very short week,
  and what is too much for one goes on to the next. In his row they share one seat, however many they are: the first way round what one is short of in acts 2 and 3.
- **The Assistants double every morning,** in both rows. While everybody up there got one more of them they were "a nuisance, never frightening" (a player at a desk, 30 December: twelve of them for 24 patience was the worst of a whole act). They begin as six to fourteen with a very short week, so that day 1 asks already: more than half of them today, or there are more tomorrow. For whoever knows the game a room costs the same as with three of them (43 fights): they look worse than they are.
- What several hand over goes through `strike` once, as what one of them hands over (with what lies on the table) times how many they are. Eighty of them in twelve rounds would be a thousand moments to play.
- **The Man Who Came Back** is let go when his week is full, and back the same evening with 150 hours for each who signs (`comesAgain`, `LETTER`, `names`), and he works that evening. When it was the morning after, he
  "never cost me a point" (a player on Hard). Whoever comes back with him works that evening too on Hard, and on Regular from the next day on: there a first-time player lost to him 5 times of 9, and had lost none before. What it will
  cost stands on him. **The first time everybody signs, his own people too** (`yoursSign`), and after that only whoever is still up there. If nobody signs, he is beaten.
  With a first week of 6,500 hours he came back in none of 24 fights, and with 1,500 in none either: whoever knows the game sees the letter coming and takes the others first. Now he comes back once in every fight, and a crowd in his own row is so many names. Who signs is counted before the morning: the Assistants who are new that day do not know him.
- **He does not come back alone:** the first time whoever has gone home in this fight comes back with him (`remembers`, `gone`), whoever signed and found no seat and whoever was sent home. Alone he came back to a row that had just emptied the room, and the fight was won before a card was
  played ("it ended just as the trick got interesting", a player on Hard, 30 December). So nobody saves names for nothing by sending 24 Assistants home, and whoever has him let go early has fewer names under the letter and fewer people in the morning.
- **He is the last in line, too, unless he is pressed** (played by hand on Regular and Hard, 30 December): the first in line takes a night's hours, and a night of 4,000 went into him while everybody who would sign stood behind him.
- **Grand Total: what does this one do too much of, and what is there against that?** Everybody does one thing once a day, however often they work, or a night would make twelve times as much of it (`first`).
- **The One-Thing Man** has a board with three days on him, and on his door upstairs before he comes down: NO, YOU, MAIL, and from the front again. He goes first in the evening, wherever he stands (`first` in `fight/jobs.ts`), or his emails would come when everybody has counted them.
- **His NO is for whoever hands over the most that day** (`pastNo` in `fight/rules.ts`; `heaps` in the fight): of all heaps but the largest every hour counts, so that it goes over to somebody else in the middle of a turn, and what was refused until then counts. It is on day 1 and day 4. When his second week begins
  it counts at once (`renews`) and all of the next day, for he begins from the front then (`thingOn`, by `begun`). Before that it was a no to the first 1,000 hours, half a good first day and nothing on the second; then to whoever is highest, harmless as soon as somebody was put there who hands nothing over and has the others work.
- **His YOU is patience, which no shrug helps,** one for every so many hours free in his weeks (`THINGS`, `sizeOf`), on day 2. Sleep In and a Peer Reviewer are answers to it. While it could be shrugged off it never came to anything: a Morning Person whom somebody has work shrugs off 165 in an evening. On day 3 it decided by the list alone, nothing or death. His weeks are half as long as they were, so that
  a day's work is seen in it.
- He had a fourth thing, everybody up there works three times. It came in none of eight fights, and with three things his board shows all of him.
- **Five rooms stand in every place of the act** (the Quiet Floor, the Summit, the Help Line, the Cold Plunge, the Apartment with the Pool), with the many and the one enormous thing in one room. They had kept their people of before, and were 45 of 100 rooms on the map. More rooms alone
  changed nothing: nobody meets the same boss twice on one way, so a room whose boss another one has is drawn for only one of the two. With a boss of its own for nearly each and one office more for each place they are 22 and 25 of 100.
- **The two Departments stand at the two ends from the first morning** (`atTheEnds`), with somebody between them. When the second came a day later the first had signed, and in 4 of 5 fights there was nobody to bring together. They have met as soon as they stand side by side, whoever brought them there (`introduces`), and in his own row they sit down with somebody between them (`sitsApart`).
- **A wall that grows every morning is no fight.** The Head of No went up a step a day like every boss, and stood ahead of the row for four days: whoever knows the game lost 31 of 38. As high every day it is a whole day of his row on
  day 1, a third on day 2 and nothing at night. The test player saw no use in setting anybody down behind a wall and sat there for eleven days; `overTheWall` in `players/think.ts` looks over it.
- Rooms were set level with those of before on 43 fights of 24 runs, each fight in every room of its kind: a first look, ±5 to 10 for an office and ±10 to 20 for a boss.

- **What is said ahead goes to the end also where he gives in before.** TOMORROW and the cost of a turn were added up only as far as whoever finished him, so TOMORROW fell from 34 to 18 on the day before the end. Both play the turn ahead with as much patience as nobody can take (`ENDLESS` in `fight/read.ts`).

- **An apartment after the last shop makes two lines of the list better** (`noShopAfter`, `NO_SHOP` in `content/cities.ts`), besides what it pays: half of the last act's apartments stand there, and dollars buy nothing any more. At full patience a bed offers to cross a line off where lying down would do nothing (`only: "whole"` in the kit's `RestOffer`).
- **Who has the day off in the next fight is said in the list** (`dayOff` in `fight/joins.ts`, the one rule for the fight and the page), and two of one name are two lines where only one of them has it.

### What is open in act 4 (31 December 2026)

By the numbers of `players/notes/act4-hard.md`, `act4-hard-2.md` and `bosses.md`.

- **The Worried Builder is the softest of the last three once a row stands.** His last evening needed no card in any of three fights: the row that has come so far does 5,000 to 10,000 hours by END TURN, at ×1.5 more. Longer weeks do not mend it. What was not tried: two weeks and not three, the second one four times the first, so that no day lies between.
- **An evening OVERTIME wins without a card** still ends five of fifteen fights, and players call it bored: "it was decided the day before, and I only pressed the button". To end those early too would take the great night away (`own.md`).
- ~~Exit Interview with a Chief of Staff wins fights by day, before anybody up there has done anything.~~ It pays for evenings since the night of 31 December, and a Chief of Staff has the whole row work once by day (`players/notes/late.md`).
- It is still won in much the same way: one person who hands over a lot, and somebody who has them work again. The day off, The One-Thing Man and The Man Who Came Back are what makes players do otherwise.
- Relocating is used now: 21 times in 1,235 acts of nine players, in the room (the two Departments, whom a Copy Shop Owner copies) and in one's own row. It had been once in 312 acts and three times in 422.
- Healthy Competition, Job Swap and the places of a card in a full row are thirty lines to compare at the interface.
- Money has no use at the end: $112 to $259 left.
- Choices that are none: a bed at full patience, and stretches of the map with one way on.
- OVERTIME can know what chance brings, two people who only come in the night (`team` in `fight/rules.ts`; seed 506, 90 acts on from the map, "Press the Newsletter Editor": −4, with other dice −7 or −21). "wins tomorrow" is played ahead the same way; "wins a day early" is not said where anything falls by lot.
- The wiki has no pages for rooms, though the calendar names them (four players looked for one).

## Where its words stand (since 30 December 2026)

Whoever plays at the interface reads the sentences of the page, for both take them from the same plain files. A sentence is changed there, and neither in a `.tsx` nor in `packages/players`:

- `fight/ends.ts` the two buttons that end a turn, `fight/held.ts` a card in the hand and on the table, `fight/board-says.ts` somebody in a fight, `fight/yours.ts` what somebody up there would be in his row, `fight/seats.ts` and `fight/moving.ts` the seats and relocating, `fight/notes.ts` what a card's note
  adds, `client/says.ts` the pages between the fights, `client/faces.ts` a card's face. What a job does is one entry of `says`, `brief` and `signs` beside its rule (`fight/act2.ts` to `act4b.ts`, the first ones in `fight/says.ts`).
- **An exception is said only of whom it can happen to** (`outdoesSays`). "Whoever is pulled along pulls nobody else along" stood on everybody, and two of three could not use it.
- **What somebody is for comes before what they come to today.** "Adds no hours today" stood on a Networker beside a Senior Partner, who lives on his calls. With a Thought Leader in the row anybody comes to an hour or two, so the number alone says nothing of them either.
- `yard/tools/lead/cold.py --order FILE` asks somebody who knows nothing of the game: the notes as they stand, then questions with one right answer ("the Banker works: who else?"). Whoever only says whether a sentence is clear says yes to nearly all of them.

## Letters, and a full hand on a phone (30 December 2026)

- **The narrow letters come with the game** (`client/fonts`, Archivo Narrow, Open Font License; `cut.py` says from where and how). The page had named Arial Narrow, which only a Mac has: everything was looked at in letters 22 % narrower than a phone's. Archivo Narrow has its widths to the letter. Liberation Sans Narrow has them too and is
  under the GPL. The sentences stand in Helvetica Neue, which iPhones have as well; Windows and Android take one that is 1 to 2 % narrower.
- **On a phone a hand of nine and more lies in two lines** of low cards (`fight/low-card.tsx`). In one line each of thirteen had 31 px for its name: 40 names were broken inside a word and 8 cut off. In two, and with eight in one line, a name breaks between words or at its own hyphen and nowhere else.

## Relocating (since 29 December)

The owner asked for it. Anybody goes to any place in their own row for 1 energy, in his row and in the room, but for whoever sits at the top. `seat` in
`fight/rules.ts` is the one place that moves somebody, `fee` its price, `fight/seat.tsx` the pull by hand; the numbers under it are `step` played ahead.

- Counted, 600 whole runs each on the same seeds, before and after: whoever knows it on Hard 15 and 15 of 100 won (18 without the two new cards and the
  gloves), a first-time player on Regular 28 and 33. Three to four points either way may be chance.
- It is a choice and not a morning's duty: whoever knows it relocates somebody in 61 of 100 fights, on a quarter of the days, 12 times a run, a third of them
  upstairs; on 81 of 100 of those days a card stayed in his hand that the energy would have paid for.
- The price: for nothing it is done on 40 of 100 days, and a first-time player wins 44 of 100; at 2 energy on 16 to 21, and he wins 25 (200 runs each).
- Upstairs it is mostly the Accountability Partner, who is taken away from behind whoever hands over most. At the front of the room he sets off nobody.
- Relocation Package, Job Swap and the Work Gloves make something of it. None of them stands out: 13 and 21 of 100 on Hard with the first two in the last deck.
- Nobody new to the game has tried it by hand yet. The pointer, a small lift and the last line of everybody's note say that they can be picked up; on a phone
  only the note does. If it is not found, one step in `fight/lesson.ts` is where it goes.

## His people are cards (a trial on 29 December, the game since the 30th)

The owner: "place your dudes and have them fight their dudes. They do an initial draw and then your dudes come up as cards kind of", and "I think one in a bigger crew would actually be nice". All of it
stands in `fight/joins.ts` and `fight/joins-page.tsx`, its numbers in `TUNE`, and what whoever is higher up does there in `HIGHER_THERE` (`fight/people.ts`). A run begun with three chairs goes on
with them (`own.people`, `onChairs` in `client/engine.ts`; `withChairs` for a count).

- After a fight one of those who signed goes onto his list, or nobody; whoever was sent home or found no seat may too. As a fight begins he sets two of them down for nothing (three from nine people on), chosen among
  all who did not start the last one; the others go back. Then one more comes up every morning, for 1 energy (2 from an executive on). Whoever is set down works at once.
- White collar takes one seat, whoever is higher up two. Whoever signs needs a seat too, and an Intern makes room for them. In a full row he sets
  somebody down on another one, who goes home and comes again by their card (`makesRoom` in `fight/rules.ts`), or drags somebody home.
- For their seats they do more there, on both sides of a fight but Bryce: the Team Lead's two work again twice; with the Chief of Staff everybody else works again,
  and somebody once more for each call; whom the Brand Coach raises works at once, twice; the Chief Efficiency Officer hands out two cans. With Bryce, who
  hands over 5 hours, everybody in the row goes up a step every morning.
- Counted with ten seats and two at the start, 29 December: how many he owns needs no rule. With two at the most he won 9 of 100 on Hard, with three 24, five 35, eight 47, fourteen 45.
- The number of seats (55 patience, 60 runs each): the same in every act, five 3 of 100, six 20, seven 27, eight 30; 5 to 8 by act 22, 6 to 9 40, 7 to 10 40.
- What somebody more beside two others saves him in a fight, now (98 fights, ±5): Team Lead 18, Chief of Staff 17, Brand Coach 15, Senior Partner and Bryce 14, Morning Person 14, Chief Efficiency Officer
  13, Thought Leader 11, Biohacker 9, Temp and Lawyer 8, Speaker 7, the others 5 to 7, the Run Club Captain nothing: his Interns take the seats.
- Counted with `players/bite.ts` (`--row`, `--cards`, `--tune`), `players/people.ts` (whole runs), `players/power.ts` (one fight with and without somebody), `players/worth.ts` (the hours of a row).

## Act 3 is a place of its own (since 30 December)

The owner: "I think we should start building out Acts 2 & 3." What act 3 asks: now, or more tomorrow? Its people and buildings stand in `fight/act3.ts`, what is asked of him in
`fight/survey.ts`, the shape of a new job in `fight/jobs.ts` (one entry: its rule, its words, its signs). A building with a `city` stands only there, and `LAST` in `content/cities.ts` says
who is at the end of which city.

- **Austin:** Surveygirl (the owner's word) has five questions, each harder than the one before, and signs when all are answered (`ALL`, `holds`): one every morning, and one more whenever a
  fifth of her week gets full. A player by hand had won after two of them: they are the fight. What he does not answer her garden gnome does, in Overtime at once; he stands beside his answer, and
  pointed at he says "Answers if you don't." Podcast Host, Remote Worker (needs no seat; at it from upstairs); and for whoever thinks only of the boss a Receptionist, a Middleman, a Doctor, a Coach.
- **Boston:** the Fund Manager doubles every morning and begins again on a day on which one of the seven days of his week gets full; the next one has a red edge. Kindergarten Strategist
  (hours for each of the next three evenings, off if she signs), Rowing Coach (when the boat is full), Valedictorian (on the step of the highest), Owner of the Members' Club (introduces two: outdoing, in the room too).
- **New York** left act 4 on 30 December: Bryce's Father, Vivian, the Admissions Lady. Its rooms have names of their own there and `like` says whose painting each shows, so that a run that stood in act 4 before
  goes on in the old ones.
- **Washington:** the Angel Investor's loan may be refused every morning, and then he lends it to the others up there, who go up a step. Press Secretary (what any one of his does past half of the boss's week arrives tomorrow; she is the last to come down, and on Hard does it from upstairs), Lobbyist (may she take your highest out to lunch).
- **What is due later** is `f.later`: a day, a side, by whom, how many hours. It stands on whoever it comes from (`Later` in `fight/board.tsx`), lands as the evening of that day begins, and is off
  once they leave. So END TURN shows it on the day it falls due, for the turn is played ahead.
- **What somebody asks** is `f.asks`, answered by `answer:ID:0` or `:1`; the form lies where the windows upstairs are (`fight/asked.tsx`) and covers nobody. With the pointer on an answer the whole board shows it.
- Owners who are `hired: true` can come along: Fund Manager, Owner of the Members' Club, Surveygirl, Angel Investor. Two seats, as whoever is higher up.
- `act3.ts`, `act2.ts` and `survey.ts` import types only: people.ts takes them in while it loads itself.
- **Counted** (Hard, people as cards, whoever knows the game): of 100 who come to act 3, 86 to 91 get past it (85 to 87 before it was built out, with one stop less). An office costs about 12, an
  apartment 19 to 21, a boss 21. By 60 runs the raised weeks of five offices changed next to nothing: whoever knows the game needs three days for them either way.
- Working from home upstairs is work nobody can answer until they come down. Six of them on step 2 cost him 24 a day from the first day on and he lost 44 of 100 there: one or two, on step 1.

## Careful, one of the three places of The Frontier (since 30 December)

`fight/act4b.ts`. Everything there is larger every morning, on both sides, and nobody grows alone: by whoever stands beside them, by the order they stand in, or all at once.
- **What a last boss is about happens on the first evening** (main, 30 December, after three players on Hard had beaten all three of them without losing a point): the Builder asks on the first morning too, before anything
  stands there, and works on a day on which his week is full as on any other. "Yes" on that morning costs 24, "No" 36, for whoever does nothing else.
- **The Worried Builder** (boss): `f.grew` counts how often everything has grown, `larger(f)` is the factor for both rows (×1, ×1.5, ×2, ×3, ×4 ...). Every morning he asks whether to stop for a day; no answer is no, and on the first morning yes (`silent` on a question). With the pointer on an answer every number on the board is what comes of it. What is said is said
  at once: whoever says No has larger cards all day, and whoever says nothing only a larger evening.
  - He takes a week a day (`daily`): when it is full he takes nothing more, and what is too much goes to the others in the room. It keeps one great evening from ending him.
  - **Each new week is twice the last one** (`doubles`): twice the hours, twice his worry, twice the people, and it begins at ×1 again. **His worry** is patience that no shrug helps, 4 an evening at ×1, and grows with everything else. **Whoever comes for the next week** (`brings` of the building, by name) walks in on the evening this one is full and works
    at once (`crews`): END TURN says what it will cost, and one may leave the week open for a day.
  - What did not work: longer weeks alone (by the third morning a good row does 2,000 to 3,400 hours by END TURN, by the fifth 7,000 and more), a larger hit (it is shrugged off, or it kills whoever has a weak row sooner), new people in the morning (they had signed before one of them had worked), and growth that went on from week to week (at ×3 END TURN filled
    the last one without a card).
- **Yes-Man:** as much as the two before him together have handed over the last time they worked (`Man.gave`, kept only where somebody agrees); he passes over any other Yes-Man. **Man With the Bridge:** whoever sits
  beside him talks about it too from the next morning on, besides their own job (`Man.talks`, the day it began, so that it does not run through a whole row in one morning). At first they did nothing else any more,
  and whoever hired him in act 4 did worse than without him. **Rule Keeper:** hours off each thing handed over (`less`), twice as many every morning. **Gardener:** once a day, the first time she works, whoever sits after
  her hands over half as much again (`Man.times`), which stays with them on whichever side they are.
- What has grown is seen: yesterday's number under a red stroke beside the new one (`yesterday` in `fight/read.ts`, `before` on a person and on the fight), her list in four lengths, a plant beside whoever is
  watered, a storey more behind the Builder. A player by hand had "seen them grow in tooltips more than I felt them".
- All of it is reckoned in `strike`, in this order: what lies on the table, their own factor, everybody's, and then what a Rule Keeper takes off.
- A tree stands before every page there, larger at each stop (`Grows` in `client/parts.tsx`). Nothing says why.

## What is open, in this order

1. Act 4: "What is open in act 4", above. Acts 2 and 3 are built out; whatever is added to them stands level with what is there (`players/bites.ts` says what each act takes). An owner who can be hired takes two seats, as
   whoever is higher up does, and should be worth more than an executive.
2. F163, F184: the same boss up to four times in a run, while he sits in one's own row. Five people higher up and three owners lead some thirteen fights
   of acts 2 to 4, so only more bosses would help.
3. A phone's hand is the kit's: every card has its name and its picture up to 13 of them, and from seven on no words until one is pressed (F208).
4. P110: on some calendars of act 4 long roads run side by side for a while.
5. The figures (`client/figure/drawn/`) come whole from main and are never edited here: D2, D4 to D9 are for main. The owner has still to choose
   between these figures and painted ones; `client/figure/` is the only place that knows how anybody is drawn.
6. What is not crossed out in `hands.md` besides these is small.
7. The small number on whatever is on offer, how many of his cards interact with it (BRIEF 5.237), goes by the verbs since 29 December (`content/goes.ts`): what
   a verb makes and what it counts, and only where its sentence names it, so that Referral Bonus and the five plain pieces of clothing tell nothing. What he
   wears and whoever sits on his chairs count with the cards, and whoever may come along has the number too.

## What was tried and did not work

- To hold a strong thing back until a later act. Whoever finds it early may build the whole run on it (the owner, 27 December); it costs its rarity and what
  it asks. Counted: an executive on a chair from the first stop on is worth nothing that can be told from chance, and of the twelve rares Reply All at
  most (80 runs of 100 in place of 65).
- To take the Senior Partner's emails away in one rule. Half of them each morning lands near half of the runs won and leaves her as far ahead as before; the
  harder rules make a run without her the better one.
- An order of first, second and third made of the presses before: only the first was shown, and players tapped about until the number was good. Now it is
  the one who is pressed, and then from left to right (`aim` in `fight/rules.ts`).
- A calendar that looks back at who has signed and puts whoever was met least at the top: somebody was the boss three times or more in 21 of 39 runs in
  place of 23. There are too few of them for it.
- To reckon how wide a name is from its letters: the page broke it elsewhere, and it lay on the next sign. It is measured in the page's own letters now.
- A drawn list that hangs in a window with a sleeping head beside it was read as the beaten boss, asleep. Whoever gives something has to be awake and hold it.
- Words that explain a picture. Where a reader who knew nothing did not follow, another picture helped (the last night bus, the chair kept for
  Dad, the broom), and a sentence more did not. A rule was understood by one example with names: "If the Intern outdoes the Lawyer, the Intern works each
  time the Lawyer does", after six players had stumbled over a general sentence.
- A name that gets longer in place. Whatever grows by a sign or a line moves all that stands under it: rows keep their height (`client/list.tsx`).
- `drawScene` answers false when nothing was drawn anew. Whatever is painted over it must then not be painted either, or it is laid on twice.
- Sounds with a "small layer first": drawing the noises takes sixteen times as long as all the rest, so they are drawn ahead in a worker.

## How it is played and counted by program

All from `yard/`:

- `node harness/bin/yard.ts playable --game make-them-work`: whether it can be played through; three minutes. The one check before a push of any size, with
  the three `tsc -p` (`client/`, the game, `audio/`) and `vitest run games/make-them-work packages/run`.
- `node harness/bin/yard.ts heads --game make-them-work --difficulty hard`: 60 whole runs of the newcomer and of the one who knows, half a minute.
- `players/doors.ts`: the last fight alone, from its door on, with every list against its own boss or any other, and any number changed for one count (`--rule bigtree.top=1300,worried.n=3`). A minute for 40 fights. `--who reads` is a player who wants to live and stands nearest to somebody who reads: he pays what real ones paid, within a few points.
- `players/tell.ts` (what runs are like, fight by fight; `--without night,copier` for the strongest without those), `players/last.ts` (the last fight, day
  by day), `players/great.ts` (a great turn to show), `players/evening.ts` (one fight as a list of what was pressed), `players/run.ts` `keepsTo(1)`
  (whoever knows it, with cards of one kind). `tell.ts --still` has nobody relocated, and `--rule moving=2` changes a number of the fight for one count. Twenty runs tell little: seven wins of 60 either way may be chance.
- `players/bite.ts` (whole runs of either player, a line each, read by `players/bites.ts`), `players/cards.ts` (what each card saves in the same fight) and `players/power.ts` (what somebody does in it) made `players/table.ts`, by which the one who knows the
  game chooses. `--round` in the first two builds a run around one list, and in `players/before4.ts save DIR --act 3` keeps
  such runs for a player by hand. The two ways as they were counted on 30 December: `{"who":"night","mates":["lawyer","newsletter"],"cards":["emails","passwords"],"way":"emails"}` and `{"who":"vest","mates":[],"cards":["rivals","package"],"way":"outdoing"}`; `way` has him go by `WAYS` of the table.
- `players/states.ts OUT.json`: runs as they stand at each kind of page. `players/look.mjs` takes them to a picture of any page in seconds, in both
  sizes (1440x800@1 and 844x390@2), and to a film of what one press does. `players/cities.ts` and `look.mjs --names`: whether a name lies on
  anything on the plans of all twenty cities.
- By hand: `tools/hands` on `yard-trunk`, somebody new each round.

## What surprised

- What a player says of a build is said of the page as it was loaded. A run of an hour outlives five builds: each finding is checked on the newest one first.
- People love what is told without a word and miss what is told in small print, even when the small print is the joke.
- The fights they call the good ones made them wait, lose something or choose whom to hold back: the Apartment with the Pool, the King of the Car Washes
  ("the first boss who asks something new of me"), the Philanthropist, the Investor.
- The greatest night of a run was over "between two blinks" for as long as it ran ever faster from its first job to its last; each round begins slower
  again now (`fight/pace.ts`).
- Whoever plays by hand does better than the program that plays as if for the first time: on Regular it wins a third of its runs, and nearly
  everybody who played there to the last building has won.
- The last page counted all but the last fight, since the kit tells a game's book nothing of it: the hook `last` does (`packages/run/src/book.ts`).
