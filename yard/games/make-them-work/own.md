# What this game does its own way

This is the run from its title to its end, and its fight (`fight/`). Everybody in it is
drawn (`client/figure/drawn/`, a folder that comes whole and is never edited here); the town is grey on purpose, and whoever works for him has
their colours back.

**His message, whole,** and under it what he said later, each with its day. Whoever designs, writes or orders a picture for this game gets these
words, with `key.png` beside them, and nothing else of this page:

2026-12-27:

> Also I want another automation style game where you are a revolutionary (formerly permanent underclass). Filled with resentment towards the effortlessly successful, the premise is that you've decided that, since AI means only a few people will have to work, that you should make *them* do it instead. Because they're so good at it. Call it Make Them Work!
>
> you have freedom in design but I'm thinking something more pixel art style where you run through various tech cities (four acts this time) You start in a small town, randomly like Madison Wisconsin or Dayton Ohio or something like that, you raid office buildings and luxury apartments. Rarity is "white collar
>
> executive
>
> owner" instead of common/uncommon/rare.
>
> also the premise is that you should start the game looking like a schlubby late 20s early 30s loser guy, and by the end you're fully transformed into a cool revolutionary. Technically I want to test out two things: 1) I like Last Train's automation system, where by the end your decks are basically all about setting up for big train turns. I'd like to do something that hits the same niche without being mechanically the same, without the weakness of "you are best off building for one combo and ignoring the others" 2) aesthetically I've wanted to have a game that plays with perception where the player can see themselves change; other games have done this like shroom & gloom but it's still in discreet steps and therefore noticeable. I want to do something where you start as a schlubby loser and turn into something else but the steps are more continuous. Occasionally you get gear from one of your battles & can equip it (head/torso/pants/feet/gloves, but that's more to distract you that your actual body is changing. [...] over time they make the cool ones more and the loser ones less.
>
> anyhow, this is going to be a whole new game with a whole new harness tek so once again it is time to split it into workstreams and ramp that claude.

The same day, when he had heard the story:

> Bryce can be the first boss, but he's not lying in a hammock. He's a good-looking nepo baby but he, like, wakes up early every morning to work out. If I had to describe of enemy-who-becomes-your-cards-and-tools in one word it would be strivers. Maybe you should look up internet discourse around this. In later acts you go to larger cities, eventually ending in either New York or San Francisco.
>
> The ending is a reference to the 4chan pic with the guy angry in bed while his boomer neighbor mows the lawn. Instead he's happy, watching reels in bed with his girlfriend, and the strivers are mowing his lawn.

2026-12-29, after playing it:

> okay I like make them work. [...] "Make them work" seems pretty good so far. I'd like the option to spend energy to relocate people.

**Its one tension, in a sentence a player would say:** "They can't say no to more work, and I can't stand them for much longer."

**What only this game does:** Whoever is beaten works for him from then on, and all of them are on his lawn by name on the last page. The map
is the calendar of whoever waits at the end of the act, laid on the streets of a real city. He himself turns from the one into the other with
every stop, by unequal steps, and nothing in the game says so.

**What it leaves to others:** a train and what is coupled to it (Last Train), the ground one stands on, health that is somebody's death.

**The fight that was picked,** in two lines, and by whom: "the row", of four toys (main, 2026-12-27). Whoever is handed so much work that their
week is full sits down in his row and does for him, at once, what they did to him; END TURN lets each work once, OVERTIME again for every can.

**What of it is decided** (`fight/`). `rules.ts` is the whole fight as plain JSON and one `step`; `people.ts` holds everybody and every building,
`cards.ts` the cards as verbs with numbers. What the page promises is `step` played ahead (`read.ts`), never a second reckoning.
- A fight is won when the week of the boss is full, in an office as in the last building. Hours that are too much for one go on to the next.
- **It ends on the evening that decided it** (`certain` in `fight/rules.ts`, 30 December 2026). Where END TURN alone would win tomorrow, whatever comes until then, the boss signs tonight: "wins a day early" on the button, SIGNS A DAY EARLY at the windows. His
  room has had its evening by then, and what it cost is paid. Not where something falls by lot until then, nor where a week of his is still to come, nor on an evening on which one has begun or he has come back (`begun`), for then he has not said his piece ("it felt like being let off"). The day after the great turn had been played
  for nothing in 11 of 13 fights. Whether OVERTIME alone would win tomorrow ends nothing: the great night is the game's best moment.
- **Whoever is highest is one person,** for every card (`foremost`): the first from the left, Doug only when nobody else is there. Where that one goes up a step and is on step 5 already, the next one does, and the card's note names both (`highestSays` in `fight/held.ts`).
- **The boss is met, and not only filled** (30 December 2026). Whoever sits at the top does his job from upstairs, from the first day on, as the last in the room, and what it
  comes to stands on his door (`isAtIt`). From act 2 on he begins on step 1 and goes up one every morning, as Bryce has always done (`climbs`), but for those who have a clock of
  their own: a loan, a second week, another shift, whoever takes from the row. One whose job only helps the others hands him 2, 3 or 4 hours a step besides, by act (`besides`).
- **A night is as long as the most cans of anybody who works in it, when it begins.** What is handed out in it is for the next one. Before that a Chief Efficiency Officer and one card, or none,
  made twelve rounds of the first day, and a quarter of the fights of acts 3 and 4 were won on it.
- From act 2 on three are in the room on the first morning and more come each day, so that what it asks grows with the days and does not fall on the first.
- From day 10 on everybody in the room goes up a step each morning, past the highest too, and whoever only helped the others hands him an hour a
  step besides, so that no fight stands still for ever. Being slow is never charged for (the owner).
- What stays on the table is an owner's card; what makes somebody else work, an executive's.
- Thirty of the cards count what another kind has made (`reads` of their verbs), so that a deck of several kinds beats one of a single kind.
- **A card does a starter's worth on the day it is drawn, alone, and more with what its way has made** (30 December 2026). A fight lasts three to four days, so a card comes up once, on day 1 or 2, beside four others and for 3 energy: what does nothing on that day
  is never played. Seventeen cards of the two ways round emails and round outdoing did nothing even in lists built on them, for each only counted what was not there yet (`players/notes/ways.md`).
- **One card grows over the run:** The Long Thread, by how often it was played (`own.thread`, `longer` in `fight/rules.ts`). It says its true length wherever it stands.
- His people are cards of his list (the owner, 29 and 30 December). After a fight one of those who signed goes onto it, or nobody; of the owners only Bryce does, until acts 2 and 3 have theirs. As a fight begins he
  sets two of them down for nothing, chosen among all who do not have the day off; the others go back, and one more comes up every morning. His row has 6 seats in the first act and one more in each after it; they are his people's and theirs, the empty ones are seen,
  whoever signs and finds none works once and goes home, and anybody of his can be sent home for nothing (`fight/joins.ts`).
- **Nobody carries every fight** (31 December 2026, `players/notes/crew.md`). Whoever started the last fight has the day off, and on Hard from act 3 on whoever worked in it. Where that would leave too few to start, only as many have it as can be spared, whoever did the most
  hours first: of three people the best one rests and the two others start, of two one starts while the other rests; and then nobody has it twice in a row. Until then nobody of three ever rested; half of the players on Hard turned everybody down for it, and one person did 80 to 99 of 100 hours. Three people are still a way
  to play, with a second one among them who can do hours. Who will rest is said by name as somebody is offered, on the list, and on the card as somebody is set down.
- Anybody can be relocated: picked up by hand and set down on another place in their own row, for 1 energy however far (`MOVING`, `seat`; `fight/seat.tsx`).
  It goes for his row, him included, and for the room, where only whoever sits at the top stays where he is. While somebody is held every number is that of
  the turn with them there. With Relocation Package out it is free, and whoever is relocated outdoes whoever sits before them (30 December 2026: at an energy a move it had been used once in 312 acts); Job Swap, Hot Desk and the Work Gloves make something of it too.
- **What lies on the table is seen, and not read** (30 December 2026, `fight/lying.ts`, `fight/floor.tsx`). A call is a phone on the floor, an email a letter, and they lie beside whoever will use them, each with what it is worth to
  that one: whose they are is said by where they are. What comes only this turn is pale, and a line on the floor leads from whoever puts it down. Where nobody picks up a phone is grey and its plug is out; where whoever picks up has
  worked by then it says "tomorrow". While a turn plays each phone is picked up by itself, and with each the number comes once more (`picks` and `plus` in the log of `rules.ts`, which change nothing). Under a number stands what it is
  made of: what they do anyway, and what a phone, the paper, a shrug or a push adds. One line in a player's whole life says it in words (`client/taught.ts`). Seven readers who had never seen the game got five pictures and no
  word: all seven said what the phones or the letters are for, who uses them, what becomes of it if those two change places, and the right number of hours for five calls and for fifteen letters.
- One word for one thing: somebody **makes** calls, they **ring**, somebody **picks up**; somebody **writes** emails, they **lie there**, somebody **reads** them.
- Whoever upstairs is pressed goes first, and after them the others from left to right. No press before that counts.
- The night is the game's great moment and is played so that each round can be followed: each begins slower than the last one ended (`fight/pace.ts`).
- Regular and Hard differ in his patience, 130 and 60, in the weeks of the first act, which are three tenths shorter on Hard, and from the third act on in what `TUNE.hard` (`fight/joins.ts`) adds on Hard: one more of them on the first morning, longer weeks, a boss a step higher, and the day off for whoever worked in the last fight. A Hard run begun with 45 gets the 15 more (`asHard` in `client/engine.ts`), and a fight begun by the rules
  of before is fought to its end by them (`bites`: `on` in its rules is 1, and 2 in a new one).
- A run begun before 30 December goes on with three chairs: whoever sits on one costs him patience once as each fight begins, 2, and 4 for whoever is higher up, and a chair may stay empty.
- Whoever sits at the top of an office comes down by day 2 in acts 3 and 4.
- The Biohacker counts every second shrug (`SHRUGS`), for the same shrugs keep him from being hit: before, he alone did two thirds of all the hours of a run built on him.
- What a card on the table does every morning it does at once too, as it is played (`DAILY` in `fight/rules.ts`): in a fight of four days the first morning is late.
- **From act 3 on the room does something to the row, and not only to him** (31 December 2026, `players/notes/rooms.md`). Whoever read what an evening would do lost most in act 1 and next to nothing after it: a room handed hours over, and a strong row shrugged them off. Now the people of each place
  take somebody away for a day, turn the row round, copy the best one, or cost him by how he plays: overwork is fined, work that was refused comes back. Three things hold for all of it: it is seen before and has an answer; it takes nobody for good; and it asks more of a row that one person carries
  than of a weak one. In his own row the same people do what they always did. A larger hit is no such thing: it only finishes whoever is weak already.
- **What one person does in one day is what a room of acts 3 and 4 asks about** (31 December 2026, `players/notes/late.md`). Two of three who read won one room after another by one person, on the first day or in the night of the second, and no evening of a room ever came. A Press Secretary puts off until tomorrow evening whatever any
  one person of his hands over past half of the boss's week (`most` in `fight/jobs.ts`, `mark` in `fight/rules.ts`). Nothing is lost, there is no cap on a great turn, and a row in which two or three do the work is not held up; it only lets the room have its evening first. She is the last to come down, and on Hard she does it from upstairs (`afar`):
  in the first group a strong row had her sign before she had put off anything. She stands in Washington, in the apartments and the rooms of act 3 that stand in all four cities, and in the five that every place of act 4 has. What cards hand over she does not count.
- **Exit Interview pays for evenings.** Whoever goes home works three times first for each evening they have been through with him, underlined five times, and not at all on the day they came. It had been five times for anybody at once, also for who had come that morning, and carried three of six whole runs.
- **Nobody makes new calls because of a call** (`called` in `fight/rules.ts`), by whatever way: not whoever a call sends to work, nor whoever joins in with them, nor whom they have work. Else calls feed themselves.
- **By day a Chief of Staff has the whole row work once,** however many cards put him to work, as a Chief Efficiency Officer hands out his cans once a day; in the evening and in each round of a night it is every time. The Podcast Host's episodes grow by an hour each in his own row, and by two up there.
- **The buttons say nothing of tomorrow until those who start have sat down** (`opening` in `fight/ends.ts`): "tomorrow: you give in" stood on every first morning, and by the second fight nobody believed the number any more.
- Nothing waits for a later act: every rare, a card with its plus, all five executives and every piece of clothing can be met in the first. What a strong
  find costs is how rare it is, that there is one of it, and what it asks (a place in the row, a chair of three, energy, patience, a deck round it).
- Some pieces are simply good for anybody and change what a row wants, and their one sentence names no kind: that they work together is found out and not
  told (the owner, 28 December). So far the set of the settled sheet, one for each place: Deep Pockets keep energy, the Green Coat cards, the Laced Boots
  shrugs, the Flat Cap lets the first who works each day work twice, the Fingerless Gloves draw into an empty hand; and the card Referral Bonus, energy in
  the morning for whoever signed the day before (most sign in the evening, and what he got then was gone by the morning). Pockets and gloves can lie in his room before the first stop. No page says what goes with what.

How often whoever knows it wins, and what decides that, stands in `next.md`, "Fights that bite".

| | Here, and why in this world |
|---|---|
| What a strip, a hand, a reward page and a lost page are | a strip with his patience, his petty cash and what he wears; a hand of cards; the hand is drawn from a list; the reward is a line of somebody else's list, one of three or none; a lost run is five in the morning, a smoothie, and "Fine. I'll download the app." |
| What the ground is, and how much of it is in sight | the room of that building above and his own row below, all of both |
| How you keep from being hit | a shrug, whoever shrugs in his row, or a room in which fewer are left |
| What you know before the turn ends | what each of them will cost him, and the patience he is left with |
| What a won fight gives | one line of three from the list somebody holds out of a window, petty cash, and after some fights a piece of clothing |
| What you spend, and where it comes from | petty cash, from the offices that were raided |
| What is for sale, and how much of it | five cards, at a closing-down sale |
| How you get rid of a card | crossed off his list for good, paid at the sale, dearer each time; it stays on the paper, struck through |
| How an artifact comes | as clothing: head, torso, pants, feet, gloves, one in each place, dragged onto him before the mirror. What he takes off goes in his bag and can be put on again before any stop. Three to choose from in his room at the start, then one from every luxury apartment and from three offices in ten, some from an elevator |
| What a hard fight has that nothing else does | always a piece of clothing (a luxury apartment) |
| What makes a card better | underlined on his list, from a bed, in place of sleeping in it |
| What you can lose, and what is lost for good | patience, one bar |
| How you get it back | lying down, 35%; the night bus between two cities |
| What the opening promises, and what the last page says of it, won and lost | the first: Saturday at seven, he is awake and furious, and one of them mows. Won: Saturday, 11:40, the same picture again; he beams, Tess has a reel for him, and the last boss mows his lawn where Bryce mowed (the owner, 29 December). Lost: the same room at five |
| What the road lets you choose | where the calendar is double-booked; every appointment is seen ahead with its hour and who is there. Tess and her bus stand outside one fight of each act, and the way there is chosen for it |

**How far he is** (`content/far.ts`) is one number from 0 to 1. It grows with every stop come to, by a stride between 0.4 and 1.6 of an even
one, and is exactly 1 at the last building. It is in the save (`own.far`). No page, word or tooltip names it: a page gives it to `Him` with what
he wears and gets a picture. Whoever draws him replaces `client/figure/drawn/` and nothing else, and what is drawn beside it uses `client/figure/pen.ts`; `client/figure/index.tsx` names what pages ask for.

**The deck is a list** (`client/list.tsx`): THIS WEEKEND, which hung on his fridge (the owner's story, 2026-12-27). A line for each card; a new one is
written under the others in another pen, a better one is underlined, one he got rid of stays, crossed out (`own.crossed`, written by the run's hook
`parted`). A card's name is therefore a thing somebody has put off. The two pictures of it, the fridge and the neighbour's window, are drawn in
`client/figure/home.ts`.

**A card too narrow for its sentence says it in signs** (`fight/signs.ts`, one line for each verb; the owner, of every game: "an icon with numbers is all you need"). His people bring a hand to six or
eight cards nearly every morning. Two signs at the most, those that stand over people's heads: `5×` and somebody is five for each, `+1/2` and an email is one more for every two, `›` is "and then".
A card that no signs say has its picture and its name alone. The sentence comes when a finger rests on the card.

**The town is grey** (letter 700, 2026-12-27), and only three things in it have colour: he, whoever has signed, and what they have done. A lawn that
was mown is green from then on: in the street after a fight, one plot for everybody who has signed in this city, and on the map round every stop
where they did. What is drawn, on the figure's own grid: a street, a shop, an office, an apartment, a terrace, a lawn on a roof, a closet and a bed
for each of the twenty cities (`client/figure/places.ts`), the horizon and the one true thing of each (`client/figure/cities.ts`), who is in the
elevator, and the map's ground (`client/figure/plan.ts`). Which page and which fight stands where is in `client/town.ts`. A painting takes the
place of any of them by its name in `client/figure/index.tsx` `PAINTED`.

**The noise that ends.** Each fight is about a noise (`audio/where.ts` says which, and how the town wakes). It comes closer as the fight goes badly and
goes away as it goes well; as the last of them signs it stops, for almost a second there is nothing, and then that town's bird sings. None of these is a
file: `audio/noises/` holds the code that draws one, 0.2 to 1 s of reckoning and some 18 MB each. A worker draws them (`audio/drawn.ts`), and the
fights one can go to from here are drawn while one is on the pages before. `client/sound.ts` tells `audio/` what it has to know of the run;
the fight's page tells it of each event as it is shown (`follows`), and `client/cues.ts` lays the sounds of a turn.

**The songs** (2 January 2027) are files, one for each act and one for every boss (`audio/where.ts` `ACTS`, `BOSS`; made by `audio/songs.ts` from their wavs). An act's goes on
from page to page and is taken up where it was left. The tune he whistles has the title, the night bus and the last page to itself: it is in G, and none of the songs is.
How a song and a noise share a fight is in `audio/song.ts`, with what was measured: no level leaves both clear, so the noise is alone at first, the song is under it only
while the fight goes well, and it is gone while it goes badly. Under a noise that plays a tune itself (`TUNES`) there is none. After a win nothing, the bird, and then the song.
The boss's comes in two and a half seconds after his noise, with its strongest bars, and stays.

**Who goes on his list** is asked after every won fight at which somebody signed (`fight/joins-page.tsx`). In a run with chairs it is asked as long as one is free, and with all three taken only those ask
whom he has not passed over (`own.passed`): two players by hand had pressed NOBODY five times running.

**After a won fight** (`client/pages.tsx` `OfferPage`) it gets dark, and whoever has just signed comes along the street with a mower (`client/figure/mow.js`,
made of the parts of `client/figure/drawn/`) onto the lawns that are green now. A page's name stands on a board of the town's own (`paintBoard`).

**Its wiki** is the kit's, filled by the game's build (`wiki/build.ts`): `wiki/book.ts` reads the cards, clothes, people, bosses, cities and stories out of
the game, `wiki/stills.ts` draws their pictures with the game's own figures, and `client/skin-wiki.tsx` gives it the colours. A new card, person or city
is therefore in it by itself. Written by hand are the rules (`pages.ts`), the plain sentence of each word (`plain.ts`), the hints (`hints.ts`, each
with the player or the count it comes from) and the small questions (`questions.ts`); their numbers are read from the rules, and `test/wiki.test.ts`
plays what they claim. The same pages stand by themselves at `wiki/` beside the game (`client/wiki-page.tsx`). What a boss does beyond his one line is in `moreOf` (`pages.ts`), read from his own
note where he has one. Where Hard has other numbers (`TUNE.hard`), both stand there: a page of its own has no difficulty to go by.

- **Held back** are the people, cities and stories of acts 2 and 3 until that act, those that stand in one place of the last act alone until one has been
  there (`heldAt`, `heldOf` in `wiki/pages.ts`), and the page on chairs, which only a run from before 30 December 2026 sees.
- **Never said in it:** that Doug changes, that the title does after a win, which clothes go with what, and what the last act is about.
- A gamble says that luck decides, and not what can come of it.

**After a win** the title shows the last picture of that run, whoever mowed in it (`client/lawn.ts`), and no word anywhere says so. There is no third step of difficulty.

**What he says** (`content/says.ts`) shortens with the same number: "Sorry. Hi. Are you, um. Is that noise you?" on the first day, "Morning." on
the last, and what lies between them as he drops words. A fight tells the page five numbers (`client/talk.tsx` `Heard`) and he speaks in it,
whichever fight it is.

**A stop on the map** is known by its shape before its word: a square ground where somebody is raided, a round one where nobody is, and a sign
and a colour of its own for each of the seven kinds (`client/city.tsx` `GROUNDS`).

**Random encounters** (the owner, 29 December 2026: the title "Elevator Pitch", "Or ride the bus", "Random Encounter" under it, and "events do event things"). On the
map such a stop says its name and that it is one, and nothing else. Two kinds, each with its sign and its own stories (`content/events.ts`), so that one learns what to expect:
- **Elevator Pitch**: somebody has something to say about his list or his money. A line written twice, crossed off, changed for another one, two of them better by lot; bets; money
  that is invested; a free trial that takes $8 after each of four fights.
- **Ride the Bus**: people, clothes and streets. Somebody signs on the spot, somebody of his gets a better offer, a swap of clothes, a fight now, another street.
- A choice shows all it takes and gives, and a gamble both ways with their odds. What came of it stands there until he goes on. Going on without any of them costs nothing.
- **Being moved is the player's choice** (the owner, the same day: "Moving the player should be an optional thing"). The Wrong Bus comes only where another street has more on it than
  one stop. Whoever stays on it may go to any stop of the next hour, his own too: nothing is passed over, and the button shows those streets before it is pressed.
- What was drawn by lot stands, on Regular too: UNDO goes back over no wager (`stands` in `client/engine.ts`). What was only chosen can be taken back until he moves on.
- Whoever would let him rest has something else for him when he lacks less than 8 patience (`full` in `content/events.ts`): money, a line crossed off, the cake. Two stories do not come then.
- The Wrong Bus is the one the owner asked for by name, and it comes eight times as readily as another one wherever it can.
- **Every city of acts 2 and 3 has three of its own** (30 December 2026, `content/local.ts`): what is true of the city, and something only that story does. The first of a kind in a city is one
  of them, unless it is The Wrong Bus. New in them: the next fight begins differently (`own.soon`, bent in `content/index.ts` for that one fight), somebody is away for two fights and comes back better
  (`own.away`), an office on the way stays shut and is a bed, a share one can stay in or get out with. Whoever lives in one city only (`city` of the buildings) is met by chance only there.
- In the last act a story stays away that could no longer pay what it promises: too few fights left for what comes after them, or no sale left for money (`lasts` in `content/events.ts`).
- None comes twice in a run, and what no run has met yet comes first: the shell keeps `met` in the profile, and the run has it in `own.met`.
- Money agreed on for later (`own.later`) stands in the bar over every page, and the page after a fight says what of it came or went.

**Names** are not settled. The people's are in `content/who.ts`, everyone else's in `fight/people.ts`, the words of the game in
`content/words.ts`, and no other file says one.
