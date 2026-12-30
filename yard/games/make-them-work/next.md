# Where this game stands, for whoever takes it over

What the game is stands in `own.md`, and what players by hand have found in `hands.md`. This page is the rest: what is open, in what order, what
did not work, how one plays and counts it by program, and what surprised. Last written on 29 December 2026, 23:46 UTC.

## Where it stands

- The branch is `work/run`, and one person leads all of it, the fight too. Every push goes to the page the owner plays within two minutes, so only
  what builds and plays is pushed. It goes onto `yard-trunk` when main says so, and not before.
- It is a whole game from the title to both ends. Thirteen people have played it by hand, each new to it, at a desk and on a phone, on Regular and on
  Hard; most who came as far as the last building have won it, and the last three, on 28 December, all did. Their rounds are told in `hands.md`,
  worst first, crossed out when mended, and under them the great turns and what they had cost.
- The last picture is the first one again (`Last` in `client/figure/drawn/scene.js`; the owner, 29 December): the same bed, the same cut, he beams, Tess holds a reel for him,
  and the last boss mows where Bryce mowed on the first morning, the others smaller behind. After a win the title shows it too (`client/lawn.ts`). There is no third step of difficulty (main, 28 December).
- `told.md`: what three players who saw it for the first time told of their whole evening, 28 December. Read it before anything is changed.
- `evenings.md`: five fights, one for each who is higher up, pressed out card by card, printed by `players/evening.ts`.
- `pictures.md`: every picture the game shows, what is drawn by program now and what would be painted, in what order. A painter works on the first
  nine on the branch `work/pictures`. A file laid into `client/figure/painted/` under its name there takes the place of the drawn one by itself. `Opens`
  (`client/figure/index.tsx`), the page an act begins with, is drawn and stands on no page yet: it waits for the four paintings `opens/…`.

## Fights that bite (since 30 December 2026)

Three people who had never seen the game played it by hand on 29 December, and nobody was ever in danger: 8 to 20 of 145 patience a fight, bosses full before they had done anything, one man
who did it all, and cards that did not matter. Counted then, whole runs of whoever knows the game (`players/bite.ts`, read by `players/bites.ts`): BEFORE

What was changed, each counted alone first:

- **The boss is at it from upstairs,** goes up a step every morning from act 2 on, and hands something over himself where his job only helps the others (`isAtIt`, `climbs`, `besides` in `fight/rules.ts`;
  `BOSS_HANDS` in `fight/people.ts`). His number stands on his door (`Glass` in `fight/board.tsx`).
- **A night is as long as the most cans on one desk when it begins** (`finish`). It took away every win on the first day: they were a quarter of all in acts 3 and 4, 99 of 100 of them with the Chief
  Efficiency Officer. He is as good as before beside two others, for after his nights nobody sleeps.
- **Rooms from act 2 on** begin with three people, not four, and the weeks of the others are a fifth to a half longer (`office2` to `last4`), the bosses' a fifth. A room of act 4 had been no larger than one of act 3.
- **The Biohacker counts every second shrug.**
- **27 cards that saved no more than a plain line do half as much again or more** (`players/cards.ts` counts what a card saves), and what a rare does every morning it does at once too. That was the half of the
  rares: whatever pays from tomorrow on is late in a fight of three days.
- **100 patience on Regular and 55 on Hard,** in place of 145 and 45. They had lain three times apart, and nothing can be right for both.
- **Where his people are cards** a third of them are there at the start and one more comes up every morning, besides the five cards (`TUNE` in `fight/joins.ts`). Before, each other card kept his people in the
  pile, and the run without a card was as good as any.

AFTER

- The test player had to learn it anew: what people and cards are worth to him (`POWER`, `POINTS`) was counted under the new rules. Whoever changes a rule counts both again, or he plays yesterday's game.
- Not known: how somebody new does by hand. The three people of 29 December played like the program that knows the game; on that the 100 patience rests.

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
- It is longer than act 2 now, which has seven stops. A run saved before keeps its own map, but meets the larger Bryce at its end.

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

## A trial: his people are cards (since 29 December)

The owner: "place your dudes and have them fight their dudes. They do an initial draw and then your dudes come up as cards kind of." It is the variant `people`
(`?variant=people` in the address; no page names it) and off otherwise: today's game is the same act for act. All of it stands in `fight/joins.ts` and
`fight/joins-page.tsx`, its numbers in `TUNE`, and what whoever is higher up does there in `HIGHER_THERE` (`fight/people.ts`). The owner has not chosen yet.

- No chairs and no patience for them. After a fight one of those who signed goes onto his list, or nobody. Two of them come up as a fight begins and are set down
  for nothing on any place; the others come as he draws, for 1 energy (2 from an executive on), work as they sit down and bring him a card.
- The row has ten seats: white collar takes one, an executive two, Bryce three. Whoever signs needs a seat too, and an Intern makes room for them. In a full row he sets
  somebody down on another one, who goes home and comes again by their card (`makesRoom` in `fight/rules.ts`).
- For their seats they do more there, on both sides of a fight but Bryce: the Team Lead's two work again twice; with the Chief of Staff everybody else works again,
  and somebody once more for each call; whom the Brand Coach raises works at once, twice; the Chief Efficiency Officer hands out two cans. With Bryce, who
  hands over 5 hours, everybody in the row goes up a step every morning. The rules' panel says so as soon as a run is played so (`met` in `wiki/pages.ts`), and the wiki's own page never.
- How many come up at the start is the dial. One, two, three: Hard 16, 47, 70 of 100 for whoever knows it, Regular 27, 59, 68 for a first-time player. On Regular he
  has too much patience for it: with three at the start it was 69 with 145, 59 with 115 and 44 with 90.
- What decides (Hard, 200 runs each, the trial and in brackets the chairs): the best people and good cards 46 (45), whoever comes along 25 (8), any cards 33 (28), no
  cards at all 44 (36). How many he owns needs no rule: with two at the most he wins 9, with three 24, five 35, eight 47, fourteen 45.
- From the fifth on somebody more adds nothing (Hard, with at most three, five, eight, twelve on his list: 22, 46, 48, 50 of 100), for two come up however many he has, and
  a weak one takes the place of a good one. Counted and not switched on: one in three of his people comes up, rounded up (`TUNE` `certain: 1, oneOf: 3`). Then it is 4, 44, 72, 72, and
  77 for a first-time player on Regular: the sixth to the eighth are worth having, and the fights have to be harder for it.
- Open: four of five are still set down on day 1, for a fight lasts three days. To take no card at all is nearly as good as to choose well. Somebody who signs finds no seat in
  two of three fights from act 2 on. One
  who had never seen the game has played eight fights of it on Regular, 29 December, and was in danger once: what he found is mended, but that it is too easy.
- Counted with `players/people.ts` (whole runs), `players/power.ts` (one fight with and without somebody), `players/worth.ts` (the hours of a row) and
  `players/rows.ts` (how full it gets).

## What is open, in this order

1. Whoever upstairs is the boss is full before he has done anything (F209, F210, F217, F230). All three evenings of `told.md` say it: from act 2 on three
   on the chairs and one long night fill any boss on day 2 or 3, waiting a day costs next to nothing, and "I stopped being curious what the next one
   does, for I know I shall not see it". The rows differ (Biohacker with a Morning Person and somebody who makes him work again; Chief Efficiency
   Officer with a Thought Leader and an Accountability Partner), and main's count says that there is no one engine, so none is curbed by itself. The fights
   they call the best are the ones in which waiting costs something: Bryce, who goes up a step every morning, the Philanthropist, the Angel Investor with
   his clock, Bryce's Father. Not tried yet, and the first thing I would try: whoever is the boss does what he does from upstairs too, from day 1 on,
   so that his rule is met before he comes down and each day of waiting has a price. Count it, then play it by hand.
   Beside it stands the price on the chairs, which "has to hurt more or come back less easily" (F232).
2. F163, F184: the same boss up to four times in a run, while he sits in one's own row. Five people higher up and three owners lead some thirteen fights
   of acts 2 to 4, so only more bosses would help.
3. A phone's hand is the kit's: every card has its name and its picture up to 13 of them, and from seven on no words until one is pressed (F208).
4. P110: on some calendars of act 4 long roads run side by side for a while.
5. The figures (`client/figure/drawn/`) come whole from main and are never edited here: D2, D4 to D9 are for main. The owner has still to choose
   between these figures and painted ones; `client/figure/` is the only place that knows how anybody is drawn.
6. What is not crossed out in `hands.md` besides these is small.
7. The small number on whatever is on offer, how many of his cards interact with it (BRIEF 5.237), goes by the verbs since 29 December (`content/goes.ts`): what
   a verb makes and what it counts, and only where its sentence names it, so that Referral Bonus and the five plain pieces of clothing tell nothing. What he
   wears and whoever sits on his chairs count with the cards, and whoever may come along has the number too. With **Open Bar** out every can that is drunk is an email since the same day, those of One More Thing
   and Birthday Cake too, as the card says (`fight/rules.ts` `drink`). Counted on 90 starts, that bundle in the deck from the beginning, before and after: 16
   and 17 of 100 won on Hard, 22 and 27 on Regular, and 22 and 33 with no card added.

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
- `players/tell.ts` (what runs are like, fight by fight; `--without night,copier` for the strongest without those), `players/last.ts` (the last fight, day
  by day), `players/great.ts` (a great turn to show), `players/evening.ts` (one fight as a list of what was pressed), `players/run.ts` `keepsTo(1)`
  (whoever knows it, with cards of one kind). `tell.ts --still` has nobody relocated, and `--rule moving=2` changes a number of the fight for one count. Twenty runs tell little: seven wins of 60 either way may be chance.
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
