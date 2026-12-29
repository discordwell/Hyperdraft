# Harrow, 1931: the fights

The design the game is built from: every fight, lead and event, what the engine needs for them, and who builds what. It is made from two designers' lists, five measured runs, and fights played by hand on Hard in all three acts. Everything here is for the live pack, `yard/packages/content-noir` (`content-anchor` is an old frozen copy).

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Openings (kept + new) | 3 + 1 | 1 + 2 | 1 + 2 |
| Midpoints | 1 + 1 | 1 + 1 | 1 + 1 |
| Day 11 | | 1 + 1 | |
| Bosses | 1 + 1 | 1 + 2 | 1 + 2 |
| Elites | 3 + 4 | 3 + 4 | 3 + 5 |
| Ordinary cases | 17 + 17 | 9 + 15 | 5 + 15 |
| **Fights** | **49** | **41** | **36** |
| On the board as leads, of ten kinds | 43 | 36 | 33 |
| Events | 8 | 8 | 8 |

126 fights, where today there are 63: 74 new, 52 kept, 11 cut because they were the same scene in another act's clothes.

---

## 1. What playing it showed

Measured on Hard over five whole runs of a quick test player, 471 turns. Each cell is a poor turn, a middling one, a good one.

| A turn is worth | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Damage, ordinary case | 0 / 6 / 15 | 0 / 24 / 52 | 24 / 55 / 87 |
| Damage, elite | 10 / 22 / 35 | 14 / 32 / 60 | 31 / 68 / 135 |
| **Symbols placed** | **1 / 2 / 3** | **1 / 2 / 3** | **1 / 2 / 3** |
| Block at the end of it | 0 / 4 / 5 | 0 / 7 / 12 | 6 / 9 / 14 |
| Biggest single hit | 0 / 4 / 7 | 0 / 10 / 16 | 9 / 13 / 21 |
| Cards left in hand after pitching | 1 / 2 / 3 | 1 / 2 / 4 | 0 / 2 / 3 |

**Damage grows nine times over a run. Symbols do not grow at all.** That is the whole fault. Each act asks more symbols and sends more health, so by Act 3 the steps are the slow way and the fists the quick one: 27 of 34 ordinary cases in Acts 2 and 3 were closed by beating everybody, for about 4 health each. By hand, on day 10 of Act 2, I closed The Steward's Report on turn 2 without being touched: six people, 163 damage, and not a word of the case read.

So **the asks stay the same size in every act** (about 6 to 9 in an ordinary case, 4 to 11 for an elite, 9 to 14 for a boss), and what grows is what stands in the way of them. It grows by rules more than by health: in Act 3 one 1-energy card drops a man of 41.

## 2. Rules for every fight, old and new

1. **Nobody swings on turn 1**, unless you did something that turn to earn it, and the fight says so. The first people in the room count as just in, the way arrivals do. The old cases lose a turn of damage by this, out of three or four. Give it back as a quarter more on their people's hits.
2. **The odd rule is said at the start, whole, with its number,** and stands for as long as nobody has done anything. The first press folds it into a sign on the case file: a small thing of the place and the number that counts. Pointing at the sign, or a finger held on it, says the rule again. The words are written here under **Says**. A fight with no Says line has no odd rule.
3. **Beating everybody still closes an ordinary case, and pays its gold and its card.** What somebody gives you because you helped (a favor, an exhibit, an upgrade, a relic, a removal) comes only by the steps.
4. **A case ends with its man.** When the elite or the boss whose defeat stands in the last scene goes down for good, the others run, what the scene still asked is over, and the case closes. So the other steps of that scene are help and never homework: each does something to him or his people while he stands (his men leave, his worst move becomes Hesitate, he is Exposed), and its line says what. The scenes before the last still have to be done. A case that is about something else goes on without him and says why on its page (`goesOn`): Ma Mulcahy's Table (two more brothers), Coyle's Furnace (the fire), the Ashworth House (the way back through the glass). (The lead, 2026-12-22, from a player who beat Royce and was then asked to read him his testimony.) **With seven people, any symbol goes on them too** once every other step is full, each worth 6 health in Acts 1 and 2 and 12 in Act 3: Captain Royce, the Ragman in his three cases, the Professor, Victor and Soldier Dace, and in Act 3 the County Recorder (Every Death in Harrow) and Matron Pruce. What you hit and what you lay add up, and he goes down the moment they reach his health, in the middle of your turn too. Nothing between him and a blow (his Block, a boy in front of him) has a say in what is laid. So the last turns still ask of every card what the first ones did, does it hit or does it go on the case, and a hand without a fist closes a case as well as one with. (Rules 28, 194 and 197 of the rulebook; `defeatOrLay` in the case's file.) Counted 2026-12-24, twelve boards each on Hard with the careful player, the health a fight costs before the rule and with it: Victor 4.1 and 5.9, the Professor 10.7 and 9.6 (at 100 health; at the 90 he had, 6.5), the Loft 11.0 and 11.3, Captain Royce 7.3 and 10.5, Soldier Dace 12.6 and 13.8.
5. **In Act 3 the League's people get up.** Ushers, Lamplighters, Masked and Faceless Guests, Choristers, Dead Men, and the new ones marked *gets up*. Beaten, one lies where he fell. He is still for your next two turns, then stands again with half his health. Everybody down at once, with nobody left to come, closes the case. A room where all are down stays quiet until the next people's own turn: in Act 3, beating a room brings nobody early. So a beating buys two quiet turns to pitch in, and closing an Act 3 case on fists alone is a feat.
6. **An elite or a boss who gets up gets up once,** and not at all when the other steps of his scene are done.
7. **"Asks more" goes.** The people who make a step ask for more (Butler, Bouncer, Bookkeeper, Usher) trouble the thinker and never the fighter. Each gets a swing you can answer instead (section 6).
8. **The calendar adds health, not people.** In a new fight of Act 1 everybody has a quarter more from day 7. In Acts 2 and 3 how much more is one table for the whole act, old cases and new: `packages/content-noir/src/level.ts`, `GROWS`. An extra man would break the counts below.
9. **On Hard an ordinary case costs the strongest player about 5 health in Act 1 and 9 in Acts 2 and 3,** a hard case about 9, 7 and 11, and a boss 10, 10 and 21, or one thing that lasts. That is the mean of whole runs: about half of the ordinary cases cost a grown deck nothing, and a few cost a third of its health. A boss of Acts 2 and 3 may end one run in four. What each costs today is in [level.md](level.md). Act 1 stays the gentle act: what it charges, it charges for things you chose to reach for.
10. **The next run is dealt what the last one did not meet.** Openings, midpoints, bosses, elites, ordinary cases and events are each a pile, and what you met goes to the bottom of it. This is worth more than any ten fights.
11. **The map shows the act's midpoint and boss from its first day,** by name and face, so you can draft toward them.
12. **No fight is forced after a boss.** The game already opens Acts 2 and 3 on the board. Two of the three leads that day are openings, joined by a line: follow one and the other is gone.

13. **A hard case gets ready while you leave it.** The four that Act 1 deals have 30% of their health up to day 3 (Victor 50%) and all of it from day 9, and the men they send for come only from day 9. The lead says how many are in there today, how hard their first turn hits, and what its man has today and will have tomorrow. So early is a small man for a small deck, and late is a whole one for a grown deck, and which is a choice you read off the board. Before it, on Hard, days 2 and 3 cost a person's habits 65 health and nine runs in ten at three of the four. After it (20 fights a cell, the four averaged): days 2 and 3 cost him 23, days 4 to 7 23, days 8 to 11 18; careful play 10, 10 and 9. A case says it with `grows: { days: [from, to], healthBps: [least, most] }`.

**How to read an entry.** Every number of Act 1 is what a player on Hard reads. Write its data so that Hard comes out as printed: an elite's or boss's health divided by 1.1; a wave with a turn one turn later (never before turn 2). In Acts 2 and 3 an entry's health, hits and symbols are where the fight starts: on Hard the act's table raises all three (`packages/content-noir/src/level.ts`), and a number that a rule says in its line is the rule's own, with Hard's beside it in the fight's file (`saysOnHard`, `onHard`). On Hard the man of a hard case also hits with a move that only gets him ready (`MEANWHILE`), so nobody has a free turn there. *T3* means in the room on your turn 3, and swinging as it ends. *9 twice* is two hits of 9. *Answer: lips* beside a swing means: pitch a lips at that man and not at the case, and he does not do it. *Just in* is how arrivals come: they do nothing on the turn they appear. *Lens or book 4* is a step that asks four symbols, each a lens or a book; a pitched card gives every symbol it shows. People already in the game (Goon, Mugger, Torpedo and the rest) fight as they do now unless a number is given. *Cost* is what I expect a strong player to lose. *Comes as* names the kinds of lead it suits (section 7). *Needs* names parts from section 11; "own rule" is a rule only that fight has.

**Where the fists get their night.** A strong hand is fun and has to stay fun: Ring the Bell, Five on the Stairs, Taken for a Ride, The Powder Shed, The Breakwater Light, Grudge Night, Around the Block, and the second half of The Wrong Husband.

---

## 3. Act 1: On Account

A strong turn is about 15 damage or 10 Block, and 2 symbols. Everybody's swings together come to 8 to 12 a turn from T2.

### Opening

#### 1. Box Forty-One
Potter's field, under the rail bridge, six in the morning · a room of its own, `case/box_forty_one`

*The county is burying Dot Pruitt, and the two men with shovels are paid by the box.*

- **Says:** "They only dig, till you hit one. 6 shovelfuls and the lid asks 2 more."
- **Who:** Dominic and Cap, gravediggers, 24 each. From T2 each throws a shovelful a turn: *Earth on the Lid*, 6 boxes. Hit one, and that turn he puts the shovel to you for 9 instead of digging. A Ragpicker comes for the boots as T1 ends, another as T3 does.
- **Asks:** *Down in the hole*, boot or key 3, and *What the list says*, lens or book 2. Then *Get the lid up*, key or boot 4.
- **Pays:** 12 to 18 gold, a card, and with the list read the burial slip, an exhibit for Act 3. Inside the box: a pair of boots. Somebody signed her into the ground the day before she ran.
- **Teaches:** look at what a man is doing before you hit him. A shovel is not a fist.
- **Best:** leave the diggers alone, pitch the keys, hit the Ragpicker. A digger you hit on T1 has nothing to say about it: he has only just looked up. **Wrong:** knock a digger down to stop the dirt. It costs 9 a turn, and the other one keeps digging.
- **Cost** 3 · Built
- **Built** 2026-12-22. On Hard with the deck you start with (30 a row): 4 played blind, 3 played carefully, in four to five turns, all closed by the steps. (Night Court: 4 and 3. Fulton Street: 7 and 4.) Eight shovelfuls never came to anything, so it is six. A player who has seen the first three opens on it next.

### Midpoint

#### 2. The Eleventh Day of the Dance
The Starlight Ballroom, upstairs on Lantern Row · a room of its own, `case/the_eleventh_day_of_the_dance`

*Hold a card for the next tune, and the man with the ruler makes you pay for holding it.*

Dot hid here nine days as Number Thirty-One. Her partner is still dancing, with her coat over his arm.

- **Says:** "The band calls a symbol, and it counts twice this turn. Cards you don't use stay in your hand, and he hits you 3 harder for each one."
- **Who:** Major Farrell, floor judge, 60. T1 he reads the rules. From T2 the ruler: 8, and 3 more for each card you are still holding (Junk is no use to anybody, and does not count). A Mugger comes down from the balcony on T3, a Pickpocket on T5, and two if the fire on Tar Street was left to burn. The tune goes through all five symbols in a dealt order before any comes round again, and the next two are always shown.
- **Asks:** together *Number Thirty-One's locker*, key or lens 5, and *Wake Eddie without stopping him*, lips or boot 5. Then *Off the floor*, boot or key 4. Optional *Let him sit down*, lips 1: heals 6.
- **Pays:** gold and a card. The same beat as the Jungle: Eddie has her coat, and what the Ragman told her: lucky ones learn pockets, the rest go up the Hill.
- **Breaks:** pitching whatever is left over.
- **Best:** holding is free on T1, so keep the two cards the next tune wants and play the rest. **Wrong:** sit on the big hit for later, at 3 a turn.
- **Cost** 10 · Built
- **Built** 2026-12-22. On Hard, days 2 to 11 (40 a row): 8 played blind, 3 with a person's habits, 3 to 4 played carefully, in four to five turns; one blind player in forty lost. (The Jungle with the same decks: 5 and 1.) A ruler that only counted cards cost nothing to anybody who could pitch two, so it starts at 8. The balcony sends nobody who leaves you Exposed: the ruler hit for half as much again, and the line on the screen says 3.

### Boss

#### 3. Captain Royce
The Fourth Precinct, two in the morning · a room of its own, `case/captain_royce`

*Every other turn he offers you a pen or a beating.*

Royce is the captain Augie testified against three years ago, and he walked, out of this same room. Tonight he has shot Fenn, put the Ragman's book in his own drawer, and he has Dot at the rail until the Hill sends a car.

- **Says:** on turn 1 "On top of his drawer lies the Press Card: Sign It now and it's yours, but the paper stays in your deck.", with the name of the relic that lies there and its picture on the sign. From turn 2 "Every other turn he hands you Sign It: he holds back one blow, but the paper stays in your deck.", and pointed at, "Each paper makes the last boss ask 1 more."
- **On his drawer,** T1 only: an uncommon or rare relic you do not have, seen and named, and **Sign It** in your hand. Signed, it is yours for one Signed Statement, and he holds back nothing. As T2 begins it is back in the drawer. In a run with no relics (Judge Birdsall's) nothing lies there. It stands in the place of a first turn in which he only talked; a strong deck was through with him before his first paper. A paper costs a strong deck 6 to 8 health a case for the rest of the run, so the two are close to even.
- **Who:** Captain Royce, 187. T1 "Sit down, Augie. You signed for me every Friday." T2 the blackjack, 8. T3 *Sign or Bleed*, 20. Then the two in turn, and 2 Grit a turn from T6. On the turns he shows *Sign or Bleed* you hold **Sign It** (0: he holds back one blow this turn, and a Signed Statement goes into your deck; or pitch it unsigned, a book). A Patrolman, 24, stands by from the start: 8 a turn.
- **Signed Statement:** Junk. It stays until the run ends or the shop takes it out. Each one still in your deck at the last boss makes his biggest step ask 1 more.
- **Asks:** together *The captain's drawer*, lens or book 3: the Patrolman sees the Ragman's book, and goes home; and *The keys to the cells*, key or boot 3. Then *Read him his testimony*, book or lips 3 (he has 3 Exposed, and from his next move on he shows *Sign or Bleed* every turn, 14 twice, with a paper each time), and beat Royce: once the testimony is read any symbol goes on him too (rule 4), and he is a race. Signed, 14 lands once.
- **Pays:** the boss's prize, then the closing scene the act has: the book, the lighter, the gray gloves. The close carries the same facts as Fenn's: "He'd shot the Ragman at supper and put his book in with the lost property. 'The Hill staked him,' he said. 'Her paper went back up.' Dot walked out on her own feet. I took the book."
- **Breaks:** calling a junk card free.
- **Best:** the drawer first, and sign once, on the turn 20 would land with nothing in front of it. **Wrong:** sign every time, because it costs nothing tonight.
- **Cost** 10 health, or a paper that follows you · **Needs** a card that puts junk in your deck for the run (small); statements read at the last boss
- **Built** 2026-12-22. On Hard, day 12's decks (30 a row): 14 health and 1.2 papers played blind, 13 and 2.2 with a person's habits, 6 and 0.7 played carefully, in six to eight turns; one blind player in ten was lost, and nobody else. (The Ledger Cage with the same decks: 25 blind, 8 careful.) The blackjack's Exposed went: 24 that reads 36 on the turn you are asked to weigh it said the wrong price. Since Sign It is used up as it is played a paper no longer stops the blackjack too, and he cost 29 played carefully and 23 with a person's habits (5 each); at 8, 20 and 187 health it is 11 and 10 (10 each).

### Elites

#### 4. Ma Mulcahy's Table
A boarding house, suppertime · a room of its own, `case/ma_mulcahys_table`

*Nobody fights at Ma's table, and Ma says when it's supper.*

- **Says:** "Every other turn is supper: hit one then, and all three get up with 2 Grit." Pointed at: "Only an attack gets them up. Left alone at supper they mend 8." On Hard: "They're at supper: hit one, and all three get up with 2 Grit." and "Only an attack gets them up; left alone they mend 8. Every other turn they sit down again."
- **On Hard** they are at supper as you walk in, on T1, each 8 short of his health. Left alone they have it back; hit one, and none of them ever does. So a deck that turns the table over on T1 pays 2 Grit for it and has 24 less to beat. Damage from a relic, a Habit or a Skill spoils no supper: a hit is an attack's, there and in every fight.
- **Who:** her three boys, from the left: Francis, 26: 4 and 2 Exposed. Little Pat, 42: 5 twice. Big Pat, 52: 10. They swing on T2, sit down on T3, and so on; hit one at supper and nobody mends. Francis goes first, so his brothers hit half as hard again: 32 on T2, or 20 with Francis on the floor. A hard case's boys, all three: half ready on day 5, all of them by day 9. Ma stands by the sideboard with her hands folded. Nobody hits Ma.
- **Asks:** *Ask Ma about the girl*, lips or lens 6, or put Little Pat on the floor: either way she sends the two younger boys to bed. Beat Big Pat.
- **Pays:** an elite's prize and 4 max health. You ate.
- **Breaks:** swinging every turn.
- **Best:** put Francis down before he trips you, pitch and Block at supper, hit on the even turns. Or spoil one supper on purpose, when three of them have 8 to mend. **Wrong:** a small hit every supper: at 6 Grit Little Pat is 22 a swing.
- **Cost** 12 · Built
- **Built** 2026-12-22. On Hard, days 2 to 11 (45 a row): 14 played blind, 7 played carefully (5, 7 and 8 by days 2 to 3, 4 to 7 and 8 to 11), in four to five turns; nobody lost. A person's habits printed the careful row again. The spread is the supper: whoever pitches through it pays half. Nobody comes in late here, so with only the asking to do after a brawl the room stood empty: Little Pat on the floor does it too.
- **Built** 2026-12-24, at supper from T1 on Hard. The same boards before and after, the quick player: sixteen strong decks lost 4.1 in 3.4 turns and one fell, now 1.1 in 3.1 and none; twelve of a person's habits lost 1.6 in 3.7, now 3.4 in 3.4, none fell.

#### 5. Fingers Farrow Wants Your Best
The trolley barn · a room of its own, `case/fingers_farrow`

*He lifts the dearest card you leave lying about.*

- **Says:** "He shook your hand, and has your dearest card. Each turn he takes another and then hits, 2 harder for each."
- **Who:** Ned Farrow, "Fingers", 82. T1 he shakes your hand, and the dearest card of your first hand is gone before you play one; he takes another as each of your turns ends. From T2 he hits for 5 twice, 2 more a hit for each card he holds; the card he will take is marked in your hand, and his number already counts it. T1 says what is sure of T2's, with a plus: the card he takes as T2 ends is not in it. T4 his nephew, a Pickpocket. Junk is beneath him.
- **Asks:** *Which car he sleeps in*, boot or key 3. Then *Turn out his pockets*, lens or key 4: every card he holds comes to your hand, free, and stays there until you use it, and he has 2 Exposed. Beat him.
- **Pays:** an elite's prize. His pockets turned out, one of the five cards offered is already upgraded: it was somebody else's. Knock him down first and there is none.
- **Breaks:** leaving the big card for later.
- **Best:** leave him a Duck. Or feed him three big ones, empty his pockets, and play all three for nothing. **Wrong:** stop one energy short of the two-cost card.
- **Cost** 12 · Built
- **Built** 2026-12-22. On Hard (15 a cell), days 2 to 3, 4 to 7 and 8 to 11: 9, 12 and 21 played blind, 3, 8 and 11 played carefully, in three to six turns; nobody lost. At 6 a blow and 1 more a card it cost a careless player no more than a careful one early. Gone: the last card dropped for 15 damage, one rule too many on one man. The cards that come back could not be "free this turn": the pockets are turned out as the turn ends. Before the handshake took a card, a strong deck had him down on turn 2 with one card gone and nothing lost, paid in full.

#### 6. The Dolan Brothers
The cutting floor, Harrow Packing House · a room of its own, `case/the_dolan_brothers`

*Hit one, and the other gets mad.*

- **Says:** "Hit one and not the other, and the other gets mad: 3 Grit. The last one standing swings twice."
- **Who:** Ray and Roy, 46 each. T1 they roll up their sleeves. From T2 each hits for 9. The Grit comes the moment you land the blow, so his number grows as you look at it, and it goes again if you hit him too before the turn is out.
- **Asks:** in any order, *Tell Ray what Roy said*, lips or book 6, and *Tell Roy what Ray did*, lips or lens 6. Whoever you have told swings at his brother, Grit and all, and never at you. A man you have beaten needs no telling. With each of them told or beaten it is over: walk out and leave them to it.
- **Pays:** an elite's prize.
- **Breaks:** one man at a time.
- **Best:** two good lines, and the second is the one to tell people about. Bring them down level and drop both on one turn. Or hit Ray alone on purpose, let Roy work himself up, and then turn him loose on his brother. **Wrong:** Roy down on T2, and Ray at 6 Grit: 15, twice a turn.
- **Cost** 14 · Built
- **Built** 2026-12-22. On Hard (45 a row), by days 2 to 3, 4 to 7 and 8 to 11: 20, 14 and 7 played blind, 18, 12 and 5 played carefully, in three to four turns; nobody lost. A person's habits printed the careful row again. With no way to close it by beating them a careful player paid 13, 10 and 7 and took two turns more, and a brawler ended in an empty room. At 6 a swing it cost 4.

#### 7. Three Minutes with Victor
The carnival's winter quarters · a room of its own, `case/three_minutes_with_victor`

*He is a bear, and he squeezes whatever pushes back.*

- **Says:** "Block his paw, not his hug: the hug hits 2 harder for each Block."
- **Who:** Victor, 127. T1 he stands up, and you both think it over. Then in turn: a paw, 14; a hug, 6 and twice your Block, after which he has 2 Exposed. From T6 the paw lands twice, 9 each. Colonel Bixby, his trainer, is asleep on a bale.
- **Asks:** beat Victor (he sits down; nobody hurts the bear, and while his straw is unread he gets up again in two turns with half his health), and *What's under his straw*, lens or key 4: with that done any symbol goes on him too (rule 4). Optional *The honey cake*, lips or key 3: he stops what he was about to do this turn, paw or hug, and there is a third relic to choose from. He was sleeping on it.
- **Pays:** an elite's prize.
- **Breaks:** all the Block you can get, every turn.
- **Best:** Block the paw, drop your guard for the hug, hit him while he is open. **Wrong:** 30 Block into a hug. It comes for 66, and 36 gets through.
- **Cost** 14 · Built
- **Built** 2026-12-22. On Hard, days 2 to 11 (20 fights a cell): 8 to 13 played carefully, 15 to 24 with a person's habits, one of his sixty lost, in about five turns. Beaten with his straw unread he gets up again, or the last turns were an empty room and a hand of symbols.

### Ordinary cases

#### 8. Nobody Touches Him
The Kessler yards, gray light · plate `case/chalk_on_the_water_tower`

*A dog won't let anyone near a dead man, and she's right.*

- **Says:** "She bites whoever reaches for him: 9. This turn that's the bull; from the next, you, if you pitch."
- **Who:** Duchess, a brindle mastiff, 40. The night watchman, dead. A Gate Bull, 26, and another at the end of T3. In turn a bull reaches for the body, and Duchess bites him for 9 (with her gone he gains 8 Block instead), then swings his club: 12, and 1 Shaken. Duchess only guards. Pitch at either step and she bites you for 9 that turn: it stands small beside what she is doing now.
- **Asks:** *His coat pocket*, lens or key 4. Then *Carry him home*, boot or key 5. Optional *Talk to her*, lips 3: she lets you near for good. She never lets them.
- **Pays:** 12 to 16 gold and a card. Carry him home with Duchess still on her feet and she comes too. **Duchess**, a relic: whenever an enemy comes in, she deals 6 to him.
- **Breaks:** a little on the case every turn.
- **Best:** pitch on T1, which is free. Then talk to her, or save it up and pitch big on a turn you can Block, and leave the bulls to her while they reach. **Wrong:** pitch one card a turn at 9 a time. Or put the dog down: she was doing half your work.
- **Cost** 5 · Built
- **Built** 2026-12-22. On Hard, days 2 to 11 (40 a row): 6 played blind, 3 with a person's habits, 3 played carefully, in four to five turns; nobody lost, and two in three closed it by the steps. With one step of 6 it cost nothing at all: one good T1 and one bite did it.

#### 9. The Back Room at Dunphy's
Behind a cigar store on Lantern Row · plate `case/rosa_hears_things`, mirrored

*What you don't use is your poker hand.*

- **Says:** "End a turn with cards left in your hand that together cost his number or more, and you clean him out. His number drops by 1 every turn." On the sign, all the while, what you hold against it: 4/7, and a tick once it is enough.
- **Who:** Silk Dunphy, dealer, 45, never swings. His number is 7 on T1, then 6, 5, 4, and 3 from T5 on. Two Goons on the door, both here when you walk in.
- **Asks:** *Clean him out*: one hand won, or lens or key 8. Put Silk down and the table is over: *Open his cash drawer*, lens or key 5.
- **Pays:** what any case of the act pays, 12 to 20 gold and a card, however it is closed. A hand that falls short costs nothing.
- **Breaks:** play the good cards, throw the scraps at the case. Here the dear cards you hold back are the play.
- **Best:** hold the dear cards, Block with the cheap ones, and be out on T3 or T4. **Wrong:** hit Silk.
- **Cost** 6 · Built (rule `his_number`)
- **Built** 2026-12-22. On Hard, health lost on days 2-3 / 4-7 / 8-11 (10 a cell): blind 18/8/4, a person's decks and health 9/4/1, careful 6/3/3; nobody lost, in about four turns; the careful one came out 2 to 9 gold down, since the test players put no price on a pot. His numbers were 2, 3, 3, 4, 3: any hand of five beat them, so nobody had to choose.

#### 10. He Can't Talk With His Jaw Broke
The boiler room, Harrow Steam Laundry · plate `case/the_deacons_furnace`

*Bring him down to 8 health without dropping him.*

- **Says:** "He talks at 8 health or less, with no pal of his there to hear it. He can't talk at none."
- **Who:** Skeets Marsh, getaway driver, 40. In turn 6 Block, then a knife, 9. A Goon on T2, a Mugger on T5 or as the room is down to him.
- **Asks:** Skeets alone, at 1 to 8 health, as your turn ends, or *Get him talking*, lips or book 8. Drop him and he has to be carried: *Carry him out of there*, boot or key 5.
- **Pays:** 12 to 20 gold and a card. At exactly 1 health, 20 gold more. Out cold, 12 to 20 gold and no card. The three stand in a list under the case.
- **Breaks:** the biggest number wins.
- **Best:** Haymaker, then Rough Up and a Jab, and stop: he is on 7, and his pal is in the doorway. The pal next, with nothing that hits them both. **Wrong:** one more hit, or Haymaker with 3 Grit.
- **Cost** 6 · Comes as Walk-in, Crook's Errand · Built
- **Built** 2026-12-22. On Hard, health lost on days 2-3 / 4-7 / 8-11 (10 a cell): blind 16/3/3, careful 5/1/1; a person's habits, with the Mugger a turn sooner than he comes now, 8/6/2. Nobody lost, in three to five turns, always by its steps. With his pal there to hear it (the 40 boards of the table in section 6): 7.8 blind, 3.6 careful, 2.8 the owner's cards; it was 5.5, 2.6 and 0.4, and five in eight were over on turn 2.

#### 11. Four Pieces of a Letter
The ash cans behind the Bellweather Hotel · plate `district/lantern_row`

*The letter is torn in four, and the pieces are in your deck.*

- **Says:** "Four Torn Pages are in your deck, 2 books each. Every turn he burns the card on top of your draw pile."
- **Who:** four **Torn Pages** shuffled into your draw pile: 2 books each, they can't be played, and one you don't spend is gone at the turn's end. Pops Wetzel, janitor, 20, never swings: from T2 he burns the top card of your draw pile for the rest of the case, and that card lies face up all along under *He burns this next*. Gil Haskett, house detective, 36: 9 on T2 and T3, 12 from T4.
- **Asks:** *Put it together*, book or lens 10.
- **Pays:** 10 to 14 gold, and you upgrade a card.
- **Rewards:** draw. A page on top of the pile is a page you can still save: draw it before he gets it.
- **Best:** two pages in one hand, 4 in a turn, and a draw card kept for the turn a page lies on top. **Wrong:** go for Haskett and watch the letter burn.
- **Cost** 4 · Comes as Lesson, Evidence · Built (rule `burns`, `CaseDef.shuffledIn`, `faceUp`)
- **Built** 2026-12-22. He burned the top of your discard pile at first, and nobody could see it coming or do anything about it. Off the draw pile, face up, he is a man with your letter in his hand. On Hard, days 2 to 11 (42 a row): blind 6.2, careful 3.7, a person's habits 3.3, by its steps in 95, 67 and 79 of 100.

#### 12. Mrs. Toth's Furniture
An eviction on Tar Street · her own flat, `case/mrs_toths_furniture`

*Six things in the flat, two movers, and whatever is still inside is your pay.*

- **Says:** "Each cousin carries a thing out a turn. What's still inside when you close is your pay." Short: "Next out: radio", with the six things and what each is worth to you in a list under it.
- **Who:** the Nowak cousins, 26 each. From T2 each carries one thing out a turn. Hit one, and that turn he puts it down and swings for 10 instead. Marshal Odom, 30: from T2, 8 and 1 Shaken.
- **The things,** in the order they go: a radio (8 gold), a stove (10 gold), a trunk (a card), a mattress (12 gold sewn in it), her husband's overcoat (4 max health), the sewing machine (upgrade a card).
- **Asks:** *Read the marshal his own order*, book or lips 7. It ends the case. 20 gold is a symbol here: it is rent. Optional, as often as you like: *Carry one back in*, boot or key 2, and 1 more each time after.
- **Pays:** 4 to 8 gold, and the things. If the flat empties, the movers go home.
- **Breaks:** dealing first with the man who has a number over his head. The two without one are taking your pay.
- **Best:** a small hit on each cousin, two 10s into your Block, everything saved. **Wrong:** beat the movers. They were never against you, and the marshal gets free swings.
- **Cost** 2 to 5, as you choose · Comes as Neighbor's Trouble · Built (rule `the_movers`, an answer that is a hit, pay that counts)
- **Built** 2026-12-22. At 15 gold a symbol the owner's hands paid their way out on T2 with everything in the flat, so it is 20. On Hard, days 2 to 11: blind 4.7 (42), out with 11 gold and what was left; careful 0.4 (9), more than half by the order; a person's habits 0.7 (25), who still buys his way out on T2, 30 gold down, for a card, 4 max health and an upgrade: a fair price, and his to pay.

#### 13. Five on the Stairs
The iron stairs of the Cable Street El · plate `case/twelve_dollars_and_a_watch`, turned round

*Only the top man can reach you, and only he can be reached.*

- **Says:** "Only the front man can be hit, and only he hits: 4, and 2 more for each man behind him."
- **Who:** in a line, a Cable Street Tough (16), a Heavy (20), Tiny Roarke (40), a Tough, a Heavy. From T2 the front man swings: 12 with all five up. When a man drops, what is left of that hit lands on the man behind.
- **Asks:** *The gate behind you*, key or lens 5, then *Over the tracks*, boot or key 3.
- **Pays:** 12 to 20 gold and a card.
- **Breaks:** picking off the weak one. Rewards one huge hit.
- **Best:** the big hit on a man with 5 health left, and two go down the stairs together. **Wrong:** a turn of small hits at a man who only gets replaced.
- **Cost** 5 · Comes as Walk-in, Cash Up Front, Rush Job · Built (rule `the_stairs`; `afterFoeHit` hands on what is left of a hit)
- **Built** 2026-12-22. On Hard, days 2 to 11 (42 a row): blind 5.5, careful 5.0, a person's habits 4.6, four turns, nearly always by its steps, nobody lost.

#### 14. Ring the Bell
Lakeside Park, the last week of the season · plate `case/coffee_in_the_jungle_act1`

*One blow of 18 rings the bell.*

- **Says:** "One blow of 18 rings the bell."
- **Who:** the Great Magnus, strongman, 90. T1 he flexes; then 7, 7, 11, and round again. A Goon on T4 and another on T6.
- **Asks:** one blow of 18 on Magnus, or *Ring the bell*, key or boot 7.
- **Pays:** 20 to 30 gold and a card, whichever way the bell is rung.
- **Rewards:** Grit and Exposed behind one card. A fighter can solve this one with his fists.
- **Best:** the big blow as soon as it is in the hand. **Wrong:** seven symbols while it lies there.
- **Cost** 8 to 16 · its own pay · Built
- **Built** 2026-12-22. On Hard, health lost on days 2-3 / 4-7 / 8-11 (10 a cell): blind 19/9/2, a person's decks and health 9/4/1, careful 8/3/0; nobody lost, in three to five turns. With 9 symbols to ask, 9, 9 and 14 for his swings and the Goons a turn sooner it was 46/25/10 blind and 35/14/6 careful. He laughed off any hit under 18 at first; then half the cards in the hand read "Deal 0 damage", and it went. The small hits still count against his 90.

#### 15. Down in the Third
The ring at Kessler's Gym · a room of its own, `case/soldier_dace` (Soldier Dace's ring)

*Kid Donnelly has been paid to lie down in the third round. Not the second. Not the fourth.*

- **Says:** "He falls in round 3 or it's no good. Round 3 is your turn 3."
- **Who:** Kid Donnelly, 40. Round 1 he touches gloves. Round 2 he hits for 7 twice, then drops his hands: 2 Exposed on him. Round 3 he stands there and waits for it, and climbs out as it ends. Down early, or up after the third, and Mr. Laszlo's two men come over the ropes, a Mugger and a Goon.
- **Asks** any one: put him down in round 3; or *Tell him to win it*, lips or book 7. Once he is out of the ring, both are gone, and it is *Out through the lockers*, boot or key 6, or beat Laszlo's men.
- **Pays:** down in the third, 32 to 42 gold. He wins: no gold, and Kid Donnelly owes you one. Laszlo's men: 10 to 14 gold. The three stand in a list under the case.
- **Rewards:** knowing what your hand is worth, to the point.
- **Best:** leave him one good turn's work. He is Exposed in round 3, so that turn hits half as hard again. **Wrong:** your best hand in round 2.
- **Cost** 4 · its own pay · Built
- **Built** 2026-12-22. On Hard, health lost on days 2-3 / 4-7 / 8-11 (10 a cell): blind 5/6/3, a person's decks and health 4/3/3, careful 8/6/1, who came out with 24 to 30 gold; nobody lost, in three to four turns.

#### 16. Two Undertakers
The back door of the morgue · plate `case/a_clean_pair_of_hands`

*Two undertakers, one body, and each is paid by the head.*

- **Says:** "The one left standing pays you. Plumb, left: a card. Osgood, right: 30 to 40 gold."
- **Who:** Mr. Plumb, 28, buries the Flats on credit. Mr. Osgood, 36, has the county contract. Each turn from T2 one of them hits the other for 8 and the other one hits you for 10: you are touching the customer. Then they change about. The last one standing has only you.
- **Asks:** together *Who he was*, lens or book 4, and *Sign for him*, lips or key 4.
- **Pays** by who is standing when it closes. Plumb alone: 12 to 20 gold and a card, and (when favors are in) he owes you one in place of the gold. Osgood alone: 30 to 40 gold, and the body is ashes by noon. Both: 12 to 20 gold. Neither: 10 gold.
- **Rewards:** Shaken and Exposed, aimed. Each is a vote: Exposed on Osgood and Plumb's cane does the work.
- **Best:** pick your man on turn 1 and let the other one do half the work. **Wrong:** hit them both.
- **Cost** 5 · its own pay · Works today, less the favor
- **Built** 2026-12-22. As first written both argued on T1 and quarrelled on T2, and it closed before either touched you: it cost nothing. Now it costs 2.0 played carefully, 3.3 with a person's habits and 4.4 blind; a fifth of the time by fists.

#### 17. Visiting Hours
St. Brendan's, Ward C, two in the morning · plate `case/a_clean_pair_of_hands`, mirrored

*Two men with flowers have come to finish a patient, and they need the ward asleep.*

- **Says:** "Play more cards in a turn than there are of them, and they stand still." The sign at its head counts these down: "2 more cards, and they stop". Pointed at: "Every card you play puts 1 on Wake the ward." too.
- **Who:** two visitors, 24 each, and a third on T3. On a noisy turn each stands still with 6 Block; on a quiet one, 7 each and 1 Grit.
- **Asks:** *Wake the ward*, lips or boot 14, and every card played is 1 on it, whatever it is and wherever his symbols are marked to go first. Optional *What Frankie saw*, lens or book 3: a hot tip.
- **Pays:** 14 to 20 gold and a card.
- **Rewards:** many small cards. Noise is your shield and your way out, and pitching makes none.
- **Best:** put one of them down early, so three cards are enough, and keep the free drink for the turn that needs it. **Wrong:** one big hit a turn.
- **Cost** 5 · Comes as Walk-in, Quiet Job · Built
- **Built** 2026-12-22. On Hard, health lost on days 2-3 / 4-7 / 8-11 (10 a cell): blind 12/5/4, a person's decks and health 2/2/3, careful 2/3/1; nobody lost, in three to four turns. "Three cards" was the rule at first, whoever was there: any hand made three, and it cost nothing. Counting them gives a reason to hit somebody.
- **Built** 2026-12-24, every card 1 on the step. The same boards before and after, the quick player on Hard: sixteen strong decks lost 2.5 in 3.4 turns, now 0.6 in 2.9; twelve of a person's habits lost 0.6 in 3.2, now none at all, up 0.4, in 2.8. Nobody fell.

#### 18. The Man on the Flagpole
The flagpole on Lindauer's roof · plate `case/the_roofs`, with the pole drawn on the stage, leaning as far as the Sway

*A man has sat on a flagpole for twenty days on a bet, and every swing you take shakes the pole.*

The man who would have to pay has sent two fellows with a saw.

- **Says:** "Each Attack you play is 1 Sway, and so is each man on the saw. At 10 he comes down, and nobody pays."
- **Who:** Sparrow Quinn, up the pole. Two sawyers, 20 each: from T2 each adds 1 Sway a turn. Lefty, a Goon.
- **Asks:** *Take the saw*, key or boot 3; the sawyers swing instead, 5 each. *The man holding the bet*, lips or book 4.
- **Pays:** 40 gold, less 4 for each Sway, and no card. At 3 Sway or less, Sparrow owes you one. At 10 he lands in the awning, alive and broke, and there is no gold.
- **Rewards:** Block, Shaken and pitching. A case for a deck that needn't hit.
- **Best:** take the saw first, and don't swing at all. **Wrong:** beat the sawyers. Forty health of Jabs is seven Sway.
- **Cost** 6 · its own pay · Built (rule `sway`, `PayWay.counts`)
- **Built** 2026-12-22. On Hard, days 2 to 11: 2.3 played carefully (16), 2.3 on a person's decks (18), 5.4 blind (42), three turns, three in four by its steps, 28 to 32 gold; nobody died. Cheap in health, because what it costs is the bet.

#### 19. The Pot
A dice game behind the fish market · plate `act/2`

*All of it lies there as you walk in. The question is how much of it is left at the corner.*

- **Says:** "There's 40 gold in the pot. Every blow that hurts you knocks 10 out of it."
- **Who:** Nickels, 22, who hits for 5, and the Butcher, 30, who hits for 7, on both settings. From T2 both swing. A blow your Block stops whole takes nothing, and nothing puts anything back.
- **Asks:** *Take the pot and go*, boot or key 6, whenever you like.
- **Pays:** the pot, and no card. What it holds stands beside END TURN.
- **Rewards:** being quick, and Block while you are not.
- **Best:** all your cards on the way out, and Block for one of the two. **Wrong:** a fight to the end over an empty pot.
- **Cost** as much as you like · its own pay · Built (rule `the_pot`, `PayWay.counts`)
- **Built** 2026-12-22. At 3 to leave, and hits of 2, everybody was out on turn 2 with 32 gold and not a scratch, so leaving asks 6 now. On Hard, days 2 to 11: 2.4 played carefully (16), 3.3 on a person's decks (18), 3.3 blind (42), out on turn 3 with 28 to 34 gold. Made to stay until turn 5 or 6, careful hands come out with 51 gold and 15.6 health down.

#### 20. Mrs. Abernathy Goes In
A blind pig behind the Anchor · plate `case/closing_time_at_the_anchor`, turned round

*A sixty-year-old woman with a hatchet goes for whoever is holding the drink.*

- **Says:** "The hatchet: 14, to whoever holds the glass. Give a man any card, and it's his."
- **Who:** Mrs. Abernathy of the Temperance League, 45: from T2, 14 a turn. The Doorman, 34, puts the glass back in your hand as each of your turns starts. Stumpy Regan, 26, swings for 8, glass or no glass. With both men down, she goes home.
- **Asks:** *Past the doorman* (put him down) and *The ledger behind the bar*, book or lens 3, together. Then *The count room*, key or boot 3.
- **Pays:** 14 to 20 gold and a card. If you never hit her, she owes you one.
- **Breaks:** every card you spend goes at the case. Here one a turn is worth more as somebody else's trouble.
- **Best:** hand the glass to the doorman twice: she puts him down for you. **Wrong:** hit the old lady. She comes at you whoever has the glass, and that is 22 a turn with Regan's.
- **Cost** 3 · Comes as Walk-in, Crook's Errand · Built (rule `the_glass`, an answer any card can be)
- **Built** 2026-12-22. With only the two asks, passing the glass was free and the fight cost half a point: so the doorman is in the way now, and a man with a glass in his hand still swings. On Hard, days 2 to 11: blind 4.9 (42, 1 lost), careful 3.4 (42), a person's habits 2.0 (23), 39, 48 and 35 of 100 by the steps, three to four turns.

#### 21. The Ice House
Front Street, among the blocks · a room of its own, `case/the_ice_house`

*Nothing melts in here: Block stays, yours and theirs.*

A man is frozen in block nineteen. His watch says ten past three.

- **Says:** "Block stays from turn to turn. Theirs too."
- **Who:** Arne Skog, foreman, 34. Even turns, from T2, he stacks: 5 Block on everybody in there, himself too. Odd turns the tongs, 9. A Goon now, another on T2.
- **Asks:** *Which block he's in*, lens or book 4. *Get the tongs under it*, boot or key 4.
- **Pays:** 12 to 20 gold and a card.
- **Breaks:** keeping Block for the turn they swing. Here a Duck on turn 1 is still there on turn 4.
- **Best:** two turns of Block, then everything you have at the case from behind your wall. **Wrong:** fists on T4, through three coats of ice.
- **Cost** 4 · Comes as Evidence, Quiet Job, Old File · Built (rule `block_stays`)
- **Built** 2026-12-22. On Hard, days 2 to 11 (40 fights a row): 5.1 played carefully, 6.3 with a person's habits, 8.9 blind; nobody died, about three and a half turns, four in five by its steps. Skog's ice goes on himself too.

#### 22. Taken for a Ride
The back seat of a Packard · plate `district/narrows`, with the open car drawn on the stage before everybody in it

*Grab the wheel, and everybody in the car gets hurt, you too.*

- **Says:** "Grab the wheel: 18 to everyone in the car. That's you as well. Your Block counts."
- **Who:** Stitch and Deaf Lou, 28 each: 5 each from T2. Lester, the driver, 24, never swings. A Mugger and then a Goon are waiting at Pier Six, T6 and T7, or as soon as the car is empty.
- **Asks:** *Talk the driver round*, lips or book 5: he lets you out at the streetcar stop. *Grab the wheel*, boot or key 3, ends nothing: it does the 18, then opens again asking 1 more. Put Lester down and nobody is driving: 18 to everyone as each of your turns ends, and the way out is *Get to the brake*, boot or key 4.
- **Pays:** as the kind of lead does.
- **Breaks:** thinking Block is only for their swings.
- **Best:** Block first, then the wheel: two men left on 10, and little on you. **Wrong:** the wheel with 20 health and no Block.
- **Cost** 7 · Comes as Walk-in, Cash Up Front, Crook's Errand · Built (rule `the_wheel`)
- **Built** 2026-12-22. On Hard, days 2 to 11: 5.7 played carefully (16), 8.2 on a person's decks (18), 8.4 blind (42), under three turns; nobody died. No hot tip: a tip is an optional step's pay, and this one's is the crash.

#### 23. Cuffed to the Witness
The back stairs of the county jail, going down · a room of its own, `case/cuffed_to_the_witness`

*Every card you play drags the next one along.*

- **Says:** "You're cuffed. Play a card, and the card on its right is pitched with it. You can't pitch any other way."
- **Who:** Sid Pomeroy, bookkeeper, on the other end of the cuffs. Two Goons, a Mugger on T2.
- **Asks:** *Sid's testimony* (he signs at the bottom of the stairs), boot or key 4. *Where he threw the key*, lens or lips 3: the cuffs come off, and you pitch as you always do.
- **Pays:** 12 to 18 gold and a card. Get him down the stairs and he signs what he knows: an exhibit.
- **Breaks:** playing the hand in any old order. A one-card turn pitches one card, and the last card in the row drags nothing.
- **Best:** look along the row first, and play the card to the left of the one you want to throw. **Wrong:** play the good hit and drag your Block away with it.
- **Cost** 5 · Comes as Evidence, Rush Job · Built (rule `cuffed`)
- **Built** 2026-12-22. On Hard, days 2 to 11 (40 fights a row): 3.3 played carefully, 6.6 with a person's habits (one of his forty lost), 8.4 blind, in under three turns, nearly always by its steps. The cards are linked in the hand, and the one that goes along lights up while you hold the one before it.

#### 24. The Tin Derby
A stall at Lakeside Park · plate `case/ninth_street_shakedown`

*Five tin horses, one for each symbol, and yours runs on what you pitch.*

- **Says:** "Every symbol you pitch moves its horse one length. The first one home pays its odds."
- **Who:** Pick Hanratty, who runs the stall, 30: from T2 he cranks the favorite one length a turn. A Goon on T2, a Mugger on T4.
- **The horses:** which symbol is long and which is short is dealt each time. 6 lengths pays 8 gold, 7 pays 20, 8 pays 30, 9 pays 42, 10 pays 60, and the price hangs under each. A wild moves any horse. Left alone, the favorite gets home on the crank.
- **Asks:** any one horse home closes it.
- **Pays:** the odds, and a card. Hanratty saw who Dot got into the car with, and he only talks to winners.
- **Rewards:** a deck that lives on one symbol. (The Wire Chief is waiting for that deck in Act 2.)
- **Best:** count your symbols on turn 1 and back the longest horse your deck can bring home. Knock Hanratty down and the favorite stops, so fists buy time. **Wrong:** a length each for three horses.
- **Cost** 6 · its own pay · Built
- **Built** 2026-12-22. On Hard, health lost on days 2-3 / 4-7 / 8-11 (10 a cell): blind 17/5/0, a person's decks and health 3/2/1, careful 6/2/1; nobody lost, seven to nine in ten closed it by a horse, the rest with their fists. It was 4 to 8 lengths first, and closed in two turns before anybody had swung.

### Act 1's new people

| Who | Look | Voice |
|---|---|---|
| Dominic and Cap | One tall, one wide, burlap over their shoulders, one lantern between them | "Forty-one. Forty-two's by the fence." |
| Major Dix Farrell | White dinner jacket, megaphone, an eighteen-inch ruler; no major | "Only the weak sit down, folks!" |
| Eddie Kane | A dancer asleep on his feet, a number on his back, a girl's coat over his arm | "She said she'd be right back." |
| Captain Royce | Dress blues at two in the morning, reading glasses, a good pen | "You signed for me every Friday." |
| Ma Mulcahy and her boys | Housekeeper's black, hands folded; three sizes of the same man | "You'll wash your hands." |
| Fingers Farrow | A coat with too many pockets, bare wrists | "You weren't using it." |
| Ray and Roy Dolan | Twin butchers, one apron clean, one not | "That's my brother." "That's MY brother." |
| Victor | A brown bear, moth-eaten ruff, a wrestler's belt | (breathing) |
| Colonel Bixby | Ringmaster's coat over long johns, asleep on a bale | "He likes you." |
| Duchess | Brindle mastiff, gray muzzle, a lantern strap for a collar | (a low growl; a tail) |
| Silk Dunphy | White cuffs, green eyeshade, a pianist's hands | "Cards don't care who's asking, Mr. Sloane." |
| Skeets Marsh | A small man in a big driving coat, goggles on his forehead | "Not the face. I drive with my face." |
| Pops Wetzel | A bent janitor, ash to the elbows, a shovel | "Trash is trash, mister. It all goes in." |
| Gil Haskett | House detective, brown derby, toothpick | "Guests use the front, pal." |
| Mrs. Toth | Hat on, sitting on her own trunk | "Thirty-one years I pay. One month I don't." |
| The Nowak cousins | Leather aprons, one rope for the two of them | "Lady, it's a dollar a room." |
| Marshal Odom | Long coat, the order in one hand, his watch in the other | "I read it. I don't write it." |
| Tiny Roarke | Fills the stairs, bowler on the back of his head | "One at a time, boys. Plenty of him." |
| Cable Street Toughs and Heavies | Caps and chains, one behind the other, all the way down | (feet on iron) |
| The Great Magnus | Leopard skin over long johns, waxed moustache, cold | "Is good! Now with the arm." |
| Kid Donnelly | Green trunks, thick ears, a very clean robe | "Hit me where it shows, all right?" |
| Mr. Laszlo | Camel coat over his shoulders, ringside, peanuts | "Third round. I bought a hat on it." |
| Mr. Plumb | A tall hat gone green, patched gloves | "I had his father." |
| Mr. Osgood | Striped trousers, a new hearse, a receipt book | "The county pays by the box." |
| The visitors | Good suits, lilies held in front | "Family." |
| Sparrow Quinn | Blanket, goggles, a bucket on a string | (up the pole; the sawyers do the talking) |
| The sawyers | Two men, one saw | "Hold still up there, Mr. Quinn. Nearly through." |
| Nickels and the Butcher | A fur coat and no shirt; an apron and sleeve garters | "Again." |
| Mrs. Abernathy | Black bonnet, white ribbon, a small bright hatchet | "Who has the glass?" |
| The Doorman and Stumpy Regan | A tray hand and a sash; a man who has had enough and is having more | "Same again, Mr. Sloane." |
| Arne Skog | Leather shoulder pad, tongs, frost in his eyebrows | "Nineteen's sold." |
| Stitch, Deaf Lou, Lester | Two big men with their knees up; a driver who won't use the mirror | "Nice night for it." "I just drive." |
| Sid Pomeroy | One cuff, one sleeve garter, a crushed hat | "I'm left-handed. I told them I'm left-handed." |
| Pick Hanratty | A straw hat in the wrong season, five strings of pennants | "They're only tin, brother." |

---

## 4. Act 2: Black Water

A strong turn is about 50 damage or 20 Block, and still 2 or 3 symbols. Everybody's swings together come to 14 to 20 a turn from T2.

What the built ones cost, measured 2026-12-22 on Hard, on decks a careful player brought here (17 to 31 fights a cell): health lost, played carefully, with a person's habits, and blind. The people's health rose to 175% by day 9 then; it is twice now (rule 8), because days 8 to 11 cost a careful player 1.5 a case. They cost him 7 since (28 fights).

| Fight | Careful | His habits | Blind | Closed by its steps (careful) |
|---|---|---|---|---|
| On the Book | 7, and 36 gold | 9 | 14 | 67% |
| The Powder Shed | 6 | 7 | 11 | 38% |
| Going Up | 5 | 7 | 7 | 79% |
| One of Each | 6 | 7 | 10 | 61% |
| The Other Detective | 2, and 21 gold | 4 | 5 | 100% |
| Nobody Move | 8, one in thirty died | 14, one in twelve died | 19 | 97% |
| Benny's Envelope | 4 | 12 | 17 | 100% |
| Pour Night | 8 | 14 | 13 | 100% |
| Coyle's Furnace | 19 | 27 | 34, one in eight died | 100% |
| The Mayor's Special | 19, one in five died | 28, one in five died | 34, one in five died | 82% |

The next eight, the same afternoon, on decks of days 1 to 10 (26 to 91 fights a cell; Election Night on days 9 to 11, 27 to 30). His habits here is the careful player on decks and health that his habits brought (8 to 15 fights). The first five stand as they were before the table of level (`content-noir/src/level.ts`); the last three were set with it in.

| Fight | Careful | His habits | Blind | Closed by its steps (careful) |
|---|---|---|---|---|
| Election Night | 17, one in nine died | 42 with the level on it, one in four died | 30, one in three died | 89% |
| Soldier Dace | 9 | 7 | 16 | 100% |
| Yes or No, Mr. Sloane | 6 | 4 | 16 | 100% |
| The Wire Chief | 7 | 4 | 13 | 98% |
| The Breakwater Light | 8 | 5 | 12 | 73% |
| The Women at the Gate | 14 | 3 before the level | 18 | 70% |
| Knock Three Times | 9 | 6 before the level | 13 | 85% |
| The Old Man's Last Box | 10 | 7 before the level | 15 | 97% |

The ten new ones, measured again the same night, when Act 2's ordinary people hit half as hard again and their steps ask a third more on Hard (level.ts), with what each asks today (24 fights a cell, 12 to 22 for his habits). His habits is the careful player again, on decks and health that his habits brought.

| Fight | Careful | His habits | Blind | Turns | Closed by its steps (careful) |
|---|---|---|---|---|---|
| The Night Exchange | 6 | 5 | 7 | 5 | 100% |
| Both Sides of the Street | 6 | 5 | 9, one in twelve died | 3 | 100% |
| Everybody Sit Down | 12 | 8 | 13, one in 24 died | 3 | 75% |
| The Roxy | 9 | 12 with the picture at 5 a turn | 17, one in 24 died | 3 | 67% |
| Air | 9 | 7 | 14, one in twelve died | 4 | 100% |
| The Judge's Private Bottle | 5, one in five unsigned | 5 | 7 | 4 | 80% |
| Bread over the Wall | 7 | 7 | 12, one in 24 died | 3 | 96% |
| Too Heavy | 9 | 5 | 10, one in twelve died | 3 | 100% |
| Dutch Albrecht's Funeral | 7 | 12, one in 18 died | 8 | 3 | 42% |
| The Long Drift | 8, one in twelve died | 12 | 12, one in five died | 4 | 79% |
| The Women at the Gate | 7 (16 fights) | | 11 with one symbol less on the car, one in twelve died | 4 | 100% |

The old cases that changed, the evening before that level (12 fights a cell, 10 for his habits):

| Fight | Careful | His habits | Blind | Turns | Closed by its steps (careful) |
|---|---|---|---|---|---|
| The Numbers Man | 8 | 4 | 13, one in twelve died | 4 | 33% |
| The Bag Man | 9 | 2 | 11, one in twelve died | 4 | 33% |
| Coffee on the Picket Line | 4 back at six cups | 2 back | 0 | 4 | 48% |
| The Steward's Report | 3, one in twenty died | 1 | 4 | 4 | 52% |
| The Hill Account | 5 | 0 | 13, one in twelve died | 3 | 8% |
| Last Call at the Gilded Bell | 8 | 5 | 8 | 3 | 33% |
| Coyle's Furnace, its pages burning | 18, one in twelve died | 16 | 28, one in three died | 6 | 92% |

Coyle was too dear beside the other hard cases: his shot went from 18 to 16 after that, and he grows less than they do. Before Act 2's people grew the ordinary ones cost a careful player 2 to 5.

### Openings (with Section Four; two of the three are on the board on day 1)

#### 25. On the Book
The company store, payday · a room of its own, `case/on_the_book`

*The first two are free. The third calls in all three.*

- **Says:** "Company Credit: 2 energy, and you owe 1. Owe 3 and he collects, 8 for each."
- **Who:** Mr. Pope, storekeeper, 60. As each of your turns starts he puts one **Company Credit** in your hand (0: gain 2 energy, owe 1; pitched unsigned, it is a book; left in your hand, it is gone). What you owe is three boxes beside the steps. With three full, as his turn comes he hits you for 24 and starts a new page. Otherwise he smiles. A Clerk with an axe handle, 34: 12 a turn from T2. A Torpedo. Another Clerk on T3.
- **Asks:** *Mrs. Sabo's flour*, key, boot or lips 4, and here **money is a symbol**: 15 gold puts 1 on it, once a turn. *The big book*, book or lens 5: the page is torn out, and he never collects again, though he goes on handing you credit.
- **Pays:** 14 to 24 gold and a card. (It was to be 6 gold less for each you still owe: one more thing to keep in mind for a sum nobody would play around.) Nell, after: "They still had Tom Pruitt's card. An act of God, 1921, and they've billed his widow ever since." The Ashworth Trust's stamp on every card waits for Act 3, where the Trust is first named.
- **Rewards:** a hand full of dear cards. It asks how much you dare to owe.
- **Best:** take two, stop, and take the rest on the turn the book is read. **Wrong:** take it because it is free.
- **Cost** 7 and 36 gold · **Needs** dealt cards; money; own rule (what you owe)

#### 26. The Night Exchange
Fulton Exchange, the night board · a room of its own, `case/the_night_exchange`

*Five turns at the switchboard. Every call you catch pays, and you can't catch them all.*

- **Says:** "Three lines light each turn. Fill one to take the call. From turn 2, each one you leave ringing hits you for 8." On Hard: 12.
- **Who:** Opal Finch, night operator, has gone for a smoke and left you the headset. The board itself is what hurts: 8 for each line of the turn left ringing, on Hard 12, from T2 to the end of T5, and Block stops it.
- **Lines:** three a turn for five turns, each a step that lasts one turn and pays there and then: 12 gold from Rosa, 2 max health from Nell, a card out of your deck, an upgrade, a favor, 1 of 3 rare cards for the line that was cut off in 1921. Most ask 2 symbols, the small ones 1, the one from 1921 3. **Crown Hill** rings on T2 and T4: let it ring, and there is one more man at the act's midpoint, then one beside its boss.
- **Asks:** nothing has to be filled. It closes as T5 ends.
- **Pays:** what you caught, and a card.
- **Breaks:** taking the easy symbol now. Draw, and a third card spent, are worth more here than anywhere.
- **Best:** two cards that show four symbols between them: their Hunch answers the third line. A Block for whatever still rings. **Wrong:** Rosa's gold every time, while Crown Hill rings, and nothing held up against the bells.
- **Cost** what you missed, and 8 for each of them you did not block: 6 played carefully, 7 blind · Built (rule `lines`)
- **Built** 2026-12-22. At one symbol a line, and nothing for one left ringing, it left everybody 4 health better off and asked nothing. Played by hand with the mouse, on a deck of day 1: 13 of the 15 and 9 health, against 39 health and one more man at the act's boss for the wrong line.
- **Built** 2026-12-25, 12 a line on Hard. The same boards before and after, the quick player: sixteen strong decks lost 0.4, now 1.8; thirteen middling ones lost 2.5, now 17.9, and one fell. At 10 a line it is 0.6 and 11.1, and none falls. The careful player on six strong decks: 4.3, now 8.8. About 5 of what middling decks pay is the last turn (eight boards counted with it and without): on Hard the room used to close before its bells, and now they ring there as on every turn.

### Midpoint

#### 27. The Women at the Gate
The ore track at Number Nine, shift change · a room of its own, `case/the_women_at_the_gate`

*Each man on the ore car stops for one voice, and his wife is standing in front of him.*

- **Says:** "You can't hit a man while his wife stands there. Every 2 names, one of them stops pushing."
- **Who:** three of the Deep Shift push the car, 1 each a turn, 9 boxes to the gate. Three wives. A Precinct Dick from T1, a Torpedo on T4, another Dick on T6, and one more man on T8, T10 and T12, or as soon as the room is empty. The wives stand beside their men and nobody aims at either.
- **Asks:** together *Call them by name*, lips or book 6 (every 2, a man sits down in the cinders), and *Stop the car*, boot or key 4. Then *Break a crate*, key, boot or lens 3; if the car got through, 2 more. Optional *Say Walt's name again*, lips 1: Walt Pacek comes home.
- **Pays:** 18 to 26 gold and a card. The same beat as Down Number Nine: men who don't know their wives, black glass, and crates stenciled C.I.L., for Mr. Ashworth's League.
- **Breaks:** hitting first and asking later.
- **Best:** call one man early to slow the car, then the rest in any order. **Wrong:** look for somebody to hit.
- **Cost** 8 · Built (part 10)
- **Built** 2026-12-22. With 3 for the car, 2 for a crate and the Torpedoes later it cost 2. Two in three were closed by beating whoever came by train, and nobody saw the crates: now there is always another one, and a card whose man is down no longer goes on to the husbands. 14 played carefully and 18 blind, in under five turns. On Hard at the new level two Torpedoes were in at once by T3, and it cost 15: they come one at a time now, two turns apart, and it is 7.

### Day 11 (with The Last Rally)

**The Last Rally on Hard** (2026-12-25, rule `the_floor`): the hall hears out three cards a turn, and each one after that gets a chair thrown at you for 7, once it is done. Block stops it. Cards you spend and favors don't count. So play the three that do most, spend the rest, and have your Block up before a fourth. The day strip on the map says it from the first day of the act.

#### 28. Both Sides of the Street
Fulton Street, the picket and the police · plate `case/fulton_street_at_dawn`

*They are fighting each other until you hit one.*

- **Says:** "A Special you hit comes for you. Until you stop the truck it hits you and the strikers, 5 harder each turn."
- **Who:** two Specials (60) face two strikers (52), and each man hits the one across from him every turn, 10 each. A third Special on T3, with nobody across from him. T5 Captain Horace Strake on his horse, 60: always you, 13. A Special who comes for you hits for 10. **The truck** comes on by itself, at you and the strikers both: 10 on T2, 15 on T3, until it is stopped.
- **Asks:** together *Read Walt's report out loud*, lips or book 4, and *Stop the truck*, boot or key 4. Then *Get Gorski's name on it*, book or lips 3.
- **Pays:** by the strikers still standing, and a card. Dunne's line closes it, as at the Rally: "Sit down in Number Nine, then. Gate Nine's mine to open."
- **Rewards:** the talker. An Exposed Special takes half again from the strikers too.
- **Best:** stop the truck first, then Expose and Shake the Specials, and let the strikers do the hitting. **Wrong:** read the report first and hit a Special: 40 coming on T2.
- **Cost** the pay of a striker, and 6 played carefully, 9 blind · Built (rule `two_sides`)
- **Built** 2026-12-22. A Habit in play that hurts a Special provokes nobody: a hit is an attack's, in every fight. So a deck of Habits paid nothing here until there was a truck, which is provoked by nobody.

### Bosses (with Sluice Gate Nine)

#### 29. The Mayor's Special
A campaign train on the lake trestle, election eve · a room of its own, `case/the_mayors_special`

*He is worth as much as the people clapping for him, and so are they to you.*

- **Says:** "Read them the paymaster's book, and everyone clapping turns on him: 40 each." On Hard, 50. Then, where its sign is pointed at: "Until then each of them mends him 8 and puts 7 on his speech. Once it's read, no more of them get on." On Hard, 9. The sign counts who is clapping. With nobody clapping, the sign under the file is struck out.
- **Who:** Mayor Hale, 273 (301 on Hard). From T2, in turn: a speech, 5, and 7 more for each one clapping (11 and 9 on Hard); he strikes it from the record, 20, and 3 off the book (*answer: book*), or with the book read waves the engineer on, 20, and 3 off *Stop the train* (*answer: key*; with the train stopped too, 24); and he cuts the ribbon, 18 twice. A bandsman and a committee lady, 30 each, clap, mending him 8 each a turn, and do nothing else. A Torpedo from the gun car, who puts nothing on the speech. Every turn the train slows at a halt and a well-wisher (30) gets on, never more than two of them.
- **Asks:** *Through the gun car*, boot or key 3. Then together *The paymaster's book, into his own microphone*, book or lens 4 (5 on Hard): everyone clapping turns on him, one after another, hits him and is off the train, and nobody else gets on; and *Stop the train*, key or boot 4, on the trestle. Beat Hale.
- **Pays:** the boss's prize, and the close the story has: the book is stamped ASHWORTH TRUST, and he steps off the platform into the lake like a man going home.
- **Asks you:** whom you leave alive, and for how long. The people who make him strong have done nothing, and they are worth 150 or 200 to you by the time the book is read. Each turn you wait costs 8 mended and a longer speech for each of them.
- **Best:** leave the crowd be, keep your blows for the Torpedo and Hale, block the speech, and have the book ready. **Wrong:** play the card that hits everybody. It throws away what the crowd is worth.
- **Built** 2026-12-25 (rule `clapped`).

#### 30. Election Night
The rotunda, City Hall · a room of its own, `case/election_night`

*Three Hales, one after another, and each has learned how you beat the last one.*

- **Says:** "Beat a Hale with your hands, and the next takes half from hits. Fill his step instead, and the next one's step asks 4 more."
- **Who:** the portraits are of 1889, 1909 and 1929. With the count going against him, he steps out of the frames. Each has 110 health and a step of 8, and all three steps are open from the start. Beat him either way, and the next steps down and does not swing that turn. One whose step is already full is gone as he steps down.
  - *1889, the mine owner:* T1 he draws off his gloves; then a cane, 26; then the cane, 20, and a Special comes in (31, swing 12); round again.
  - *1909, the reformer:* the gavel, 16 twice; then 20 and 14 Block; round again.
  - *1929, the one on the radio:* 38; then 20 twice; then 24 and he mends 15; round again.
- **Asks:** *Recount the First Ward*, lens or book 8. *The Third*, lips or boot 8. *The Cut*, book or key 8.
- **Pays:** the boss's prize. The last one dries to river silt on the marble, with the paymaster's book in his chair, so Act 3 finds him gone as it does today.
- **Breaks:** one good trick. A deck that can only hit faces 110, then 220, then 220.
- **Best:** hit the first while you pitch for the second, then hit the third. **Wrong:** keep using the fists because they are working.
- **Cost** 25 to 35 · Built (rule `learns`)
- **Built** 2026-12-22. At its first numbers it cost a strong deck 4. With 8 a step: 17 played carefully (one in nine lost), 30 blind (one in three), in about six turns. The way through is one of each: a player who uses his fists to the end meets half his hits on the second and the third.

### Elites

#### 31. Soldier Dace
Kessler's Gym, the same ring · a room of its own, `case/soldier_dace`

*Only the first blow each turn hurts him.*

- **Says:** "After your first hit on him in a turn, every other hit does 1."
- **Who:** Soldier Dace, heavyweight, 80 (105 on Hard by day 2, 210 from day 9, like the other hard cases). T1 he touches gloves. T2 8 twice. T3 the right hand, 22. T4 he ties you up: 12 Block and 3 Grit. Round again. Bleeding still bites him. Sweets Malloy, his manager, 27: sponges him for 8 a turn from T2.
- **Asks:** *What's in the water bottle*, lens or book 3, then *Tell him so*, lips or boot 4: from then on he feels every hit, and any symbol goes on him too (rule 4). Beat him.
- **Pays:** an elite's prize.
- **On Hard** your Block counts half against him: 10 Block stops 5. It says so on him from T1, and after he has been told too.
- **Breaks:** many small hits.
- **Best:** one Exposed Haymaker a turn, the rest into Block and talk, and Flurry once he can feel it. **Wrong:** Flurry on T1. Four hits for the price of one.
- **Cost** 18 · Built (rule `one_blow`)
- **Built** 2026-12-22. 9 played carefully, 16 blind (7 in 100 lost), in five to six turns, and always by the bottle: nobody waits for one hit a turn to do it.

#### 32. Nobody Move
The Savings Bank, Lantern Row · plate `case/the_hill_account`

*He keeps the clerk in front of him for as long as he's calm.*

- **Says:** "Until he's Shaken, your hit on him lands on Agnes, and shakes him."
- **Who:** Lonnie Pike, 132 (172 on Hard by day 2, 344 from day 9). Agnes Bloor, bank clerk, 20. T2 22, *answer: lips*. T3 he shoots the ceiling for 18, and his driver comes in, a Torpedo. T4 28, *answer: lips*. Round again. A card of three blows puts one on her and two on him. A card that hits everybody hits her twice, once for him, and then he is Shaken. What a relic, a Habit or a Skill does is no hit he can hide from: she takes hers and he takes his.
- **Asks:** together *Her way out*, key or boot 4 (she runs, and nobody stands in front of him), *Get him talking*, lips or book 4 (2 Shaken on him), and beat Pike. Pike down does all three. Hard asks 5 and 5.
- **Pays:** an elite's prize. If Agnes goes down, the gold and no relic.
- **Breaks:** hitting everybody at once.
- **Best:** a card that shakes him, or your smallest hit, before the rest. **Wrong:** the big card first, which is the big card on her. Dragnet, for the driver.
- **Cost** 16 · Built (`EnemyDef.behind`; rule `in_front`, for its sign)
- **Built** 2026-12-22, `flinch` 2026-12-24. Until then no hit reached him before he was Shaken or she was out, two or three turns with one spend a turn, and a hand of hits had no use on turn 1. The counts are in `level.md`.

#### 33. Yes or No, Mr. Sloane
The coroner's inquest, County Building · plate `case/night_court`

*A plain card is worth two here, and a clever one gets you shouted at.*

- **Says:** "Rooke hits for 6 for each different symbol you spend." On Hard: "Rooke hits for 10 for each different symbol you spend, on the first turn too." Pointed at: "Silence counts as one", on Hard "From turn 2, silence counts as one. He asks before the case closes." The cards show their one symbol twice.
- **Who:** Counselor Alden Rooke, for the company, 80 (88 on Hard by day 2, 176 from day 9). He hits for the different symbols you pitch and for nothing else: 6 each, 10 on Hard. On Regular he swears you in on T1. On Hard he asks on T1 too, where silence is free, and once more as the last step fills if he still stands. From T2 silence counts as one kind. Two deputies (27), one on T3, one on T5: 10 each.
- **Asks:** *What did you see*, lens or book 7, then *Who told you to say that*, lips or boot 6. Beat Rooke.
- **Pays:** an elite's prize.
- **Breaks:** fishing for a Hunch with wide cards.
- **Best:** pitch two Jabs and play the clever cards. The starting deck is good again. **Wrong:** all five kinds, and a swing of 50.
- **Cost** 15 · Built (rule `yes_or_no`)
- **Built** 2026-12-22. The card shows its symbol twice while you are in the box, and his swing moves as you lay cards out. 6 played carefully, 16 blind, in about four turns, always by the answers. On Hard a long answer on T1 and out was free until 2026-12-25; now he asks from the start, and what he hits for is your answer alone.

#### 34. The Wire Chief
The cable vault under the exchange · a room of its own, `case/the_wire_chief`

*He has heard everything, and he hangs up when you repeat yourself.*

- **Says:** "A symbol you spent last turn is dead this turn."
- **Who:** Cyril Voss, 80 (88 on Hard by day 2, 176 from day 9), never swings. A Precinct Dick and a Torpedo have come already. He rings somebody each turn, one man a call, until four stand beside him: a Flatfoot, a Torpedo, a Precinct Dick, and round again. On T3 and every third turn after it he has your plug out as he rings: 3 off *Your own line* (*answer: key*, and one you spent last turn is dead). From T3 everybody gains 1 Grit a turn.
- **Asks:** together *Your own line*, lens or key 6, and *Tell him something new*, lips, book or boot 7. Beating Voss does both.
- **Pays:** an elite's prize, and, with Voss still on the line, **the call you overheard**: the board shows three leads that are to come, and you pick the one that comes next. Beat him and they hang up. His mark says so before you swing.
- **Breaks:** living on one symbol.
- **Best:** two kinds one turn, the other three the next. **Wrong:** your best symbol twice on T1, and nothing to say on T2.
- **Cost** 5 · Built (part 12)
- **Built** 2026-12-22. A dead symbol stays on its card, struck out, and stands beside the short line. One of each kind for the second step was a second rule nobody could see. 7 played carefully, 13 blind, in four to five turns, nearly always by the line. With two of them at his side it cost nothing. 

### Ordinary cases

#### 35. The Powder Shed
Behind the Cut · plate `case/pour_night`

*They throw lit sticks into your hand. Throw them back.*

- **Says:** "Lit Stick: 1 energy, 18 to one man. In your hand when the turn ends, it's 18 to you."
- **Who:** Halfhand Rusk, powder man, 50: puts a **Lit Stick** in your hand on T1 and every turn after, two a turn from T3. He does nothing else, and with him down there are no more. Pitched, a stick is a boot. A Miner and a Torpedo now, and another Miner on T3.
- **Asks:** *The back wall*, boot or lens 5, then *The company's seal*, key or book 4.
- **Pays:** 14 to 24 gold and a card.
- **Breaks:** junk in the hand is something to get rid of. This junk is the best attack in the act.
- **Best:** throw it or pitch it, every turn; from T3, one of each. **Wrong:** 3 energy on your own cards, and 18 to the face just this once.
- **Cost** 6 · Comes as Walk-in, Cash Up Front, Rush Job · **Needs** dealt cards

#### 36. The Old Man's Last Box
The bank that failed, two in the morning · plate `case/sorkins_vault`

*The safe opens in one turn or not at all.*

- **Says:** "The box opens all in one turn. Fall short and the pins drop, but Jimmy holds one more each time."
- **Who:** Jimmy Zelenko, 74, who opened half the safes in Harrow and wants to do one more. Perley Hoyt, watchman, looks in on T3; the turn after he swings 20, *answer: lips*, and goes on his rounds. He is seventy-one, and not yours to hit. As T3 ends somebody has seen the light, and from then on two Precinct Dicks come every turn, four at once at the most, and they all gain 2 Grit.
- **Asks:** *The box*, key or lens 6, all in one turn. A try that falls short is lost, all but one pin, and that one stays up.
- **Pays** one of three, and you pick: 50 gold, a relic, or a bundle of letters, which is an exhibit and Jimmy owes you one. No card.
- **Breaks:** two symbols a turn and the odd wild at the end. Rewards Gumshoe and Palm a Card, which show both, Deduce, and a third pitch.
- **Best:** one poor key a turn at the box, the good ones held for the turn that opens it. **Wrong:** wait with nothing on it, or throw three keys at it on T1.
- **Cost** one 30 on Hard, or a card with lips on it · its own pay · Built (rule `pins`)
- **Built** 2026-12-22. Blowing it and a watchman to knock down were a second and a third fight in one. *Let Jimmy listen* as a step beside the box had to be switched on by hand, and a deck that could not pitch four at once stood there for good: now every try leaves one pin up, and any deck opens it in the end. With only the watchman coming a careful player told him the same thing for twelve turns, so the police come, and there is no end to them. 10 played carefully, 15 blind, in five turns.

#### 37. The Judge's Private Bottle
Chambers, County Building · plate `case/ashworth_study`

*The drunker you are, the less he makes you ask.*

- **Says:** "He asks 16, less 1 for each Drunk you are. When the bottle's empty, he goes home."
- **Who:** Judge Thaddeus Birdsall, not yours to hit, pours. As each of your turns starts he puts a **Good Scotch** in your hand (0: gain 1 energy, draw 1, Drink 2). His nephews Clyde and Orrin (36) stand at your elbows from the start: 8 each, and 2 more for each Drunk. One you put down lies still for one turn, and stands again with half his health. **The bottle** holds five glasses and stands beside the step as Miss Toole's boxes do; one is gone at the end of each turn from T2. When it's empty he goes home, and it pays nothing.
- **Asks:** *Get it signed*, lips or book, 16 less your Drunk as you stand.
- **Pays:** 10 to 14 gold, and the judge owes you one. No card.
- **Breaks:** drinking only on the last turn. Rewards the drinkers' deck.
- **Best:** a nephew down while you are sober, then be at 5 or 6 by T3 and ask for the rest. **Wrong:** drink all of it at once with both of them on their feet, or stay sober and watch the bottle.
- **Cost** 5 played carefully, and one in five goes home unsigned · its own pay · Built (rule `by_the_drunk`)
- **Built** 2026-12-22. A head tomorrow was a second rule that the screen could not say in this fight, and is gone. With one nephew late and no end to the bottle it could be waited out: both down, he sat and poured for ever.

#### 38. The Other Detective
Room 512, the Bellweather Hotel · plate `case/somebodys_been_in_her_room`

*She's quicker than you are, and she can be bought.*

- **Says:** "Four boxes, and the case is hers. 10 gold and she sits a turn out, 5 more each time."
- **Who:** Miss Vera Toole, of the Toole Agency, not yours to hit. Her boxes: 2 a turn from T2, so she is done as T3 ends. *Answer: 10 gold*, then 15, then 20. A Torpedo is there from the start, and another comes in on T2.
- **Asks:** together *The bellhop's story*, lips or lens 4, *The register*, book or lens 3, and *The connecting door*, key or boot 3.
- **Pays:** double gold and a card. If she fills hers first, you go home with your health and nothing else.
- **Rewards:** gold spent in a fight, and Beat Him to It.
- **Best:** pay her once, on the turn you would be one short. **Wrong:** pay her every turn, and win nothing.
- **Later:** pay her twice in all and she remembers. She turns up at the last boss with a box of papers, and one step there starts 2 full.
- **Cost** 21 gold, 2 health · its own pay · **Needs** answer (with gold)

#### 39. Everybody Sit Down
The Voorhees drawing room, Crown Hill · plate `case/the_civic_improvement_ball`

*When you name him, he shoots. The last turn isn't free.*

- **Says:** "Name him, and he fires before it's over: 16, and 5 more for each turn you've talked. On turn 5 dinner is served, and they all get up."
- **Who:** Julian Voorhees, his mother, two cousins and the family doctor, 30 each, in chairs. Nobody swings while you talk. On a turn you hit any one of them all five are on their feet, 6 each, and they sit down again after it. From T5, when dinner is served, they are on their feet for good.
- **Asks:** *The glass*, lens or key 3, and *The alibi*, lips or book 3. Then *It was you, Julian*, any 2: he fires as it fills.
- **Pays:** 16 to 24 gold, and a card one tier better.
- **Breaks:** closing the case before anybody acts. Everywhere else the closing turn is free.
- **Best:** fill the six fast, then name him in the turn you can Shake him and hold something up. **Wrong:** name him because you can, or wait so long that dinner comes.
- **Cost** 12 played carefully · Comes as Walk-in, Quiet Job, Lesson · Built (rule `last_word`)
- **Built** 2026-12-22. Standing for good once one was hit cost a careful player 34 and one in three his life, most of them to a Habit he could not stop: a Habit or a relic wakes nobody now, and they stand for one turn. With nothing to end it a careful player waited for the perfect hand and paid nothing: so there is dinner.

#### 40. The Breakwater Light
The end of the Narrows · a room of its own, `case/the_breakwater_light`

*Whoever is in the light can't see to hit, and it's on you first.*

- **Says:** "Only the man in the light can be hit, and he can't swing. It's on you first, and again when you've hit one: no hitting, and spend 1 card fewer. A lens on the lamp holds it." Beside End Turn, where it goes next: "The light turns on you next".
- **Who:** in a row, a Bootlegger (26), a Torpedo (30), Captain Nye, the keeper (44), a Bootlegger (26). T1 they are still unloading. From T2 each man in the dark swings: 4, 3 twice, 6, 4. A hit on everybody hits the one in the light. Bleeding goes on in the dark.
- **The light:** T1 it is in your eyes. From T2 Nye turns it down the row, one man a turn. Hit anybody, and as your turn ends it swings round on you: nobody to hit, every one of them swings, and you spend a card fewer. The turn after it goes on to the next man. With Nye down nobody turns it: it stays on a man until he falls.
- **Asks:** *The boat's name*, lens or book 4, then *The lamp room door*, key or boot 5. Optional *Hold the lamp*, lens 1: open again each turn, and it keeps the light off you too.
- **Pays:** 14 to 24 gold and a card.
- **Rewards:** looking three turns ahead, one big hit, and Bleeding.
- **Best:** let the light go by, and hit once, hard, with it on Nye. **Wrong:** a small hit on whoever happens to be lit.
- **Cost** 10 · Comes as Walk-in, Cash Up Front, Crook's Errand · Built (part 10, rule `beam`)
- **Built** 2026-12-22. On you first, and back on you for a hit, since 2026-12-23: before, a strong hand hit whoever was lit and was out on T2 without having looked at the lamp. The hits came down as it went on you. On Hard: 12 played carefully, 7 by the habits player, in two to three turns.

#### 41. The Long Drift
A mile in, Number Nine · plate `case/section_four`, mirrored

*They're three turns away, and you can hear them coming.*

- **Says:** "Nobody until turn 4. Then five men at once."
- **Who:** nobody. Then, on T4 on both settings, three Miners (30) and two of the Deep Shift (32). A Miner and one of the Deep Shift swing on T5 and not on T4: he props the roof, he hums. By END TURN the screen counts them in: "They're 3 turns away".
- **Asks:** together *Shore it*, boot or key 4, *Find the seam*, lens or lips 4, *Copy the marks*, book or lens 3.
- **Pays:** 14 to 24 gold and a card; out before they come, a second card, one tier better.
- **Breaks:** leaving one harmless man up to buy time. Here the time is given to you, and the question is what for.
- **Best:** decide on turn 1. Every symbol before they come, or every Habit you own and a fight. **Wrong:** half of each.
- **Cost** nothing, or a life: 8 played carefully, 12 blind · its own pay · Built (rule `far_off`; core `WaveDef.onItsTurn`)
- **Built** 2026-12-22. At 4, 3 and 3 a careful player was out as they came in and it cost 1. A Quiet Week keeps all five away: then it is still to be done, with nobody coming.

#### 42. Knock Three Times
A blind pig called the Owl, the alley door · plate `case/two_drunks_swinging_act1`

*The door wants three knocks and won't say which. A wrong one is crossed off.*

- **Says:** "One knock a turn, and the door won't say which. Each symbol you pitch is a try. A wrong one is crossed off, and he hits 2 harder."
- **Who:** a Bouncer on the step (34): T1 he folds his arms; from T2 4, and 2 more for each wrong knock so far. Put him down, and his head knocks for you: the knock that is open is done, and the next Bouncer opens to see who it is. So fists open the door too, one man a knock.
- **Asks:** the three, one after another, one a turn; the same symbol may come twice. A wild opens one when none of your symbols did, and a card that fills opens one, as the turn's knock.
- **Pays:** 14 to 24 gold and a card, and a drink inside: heal 6.
- **Rewards:** wide cards, and remembering.
- **Best:** the three-symbol cards first, the wild with what has been crossed off. **Wrong:** the wild on T1.
- **Cost** 5 · Comes as Walk-in, Lesson, Crook's Errand · Built (part 13, rule `knocks`)
- **Built** 2026-12-22. Three slots to choose from and any number of knocks a turn made it one lucky hand. What the door wants is on no screen: the health tag says "6+ ?" before you knock. 9 played carefully, 13 blind, in four to five turns, one in seven of them by putting him down.

#### 43. Going Up
The City Hall elevator · a room of its own, `case/going_up`

*There's room for three, so the best man to have in the elevator is one who is no trouble.*

- **Says:** "The car holds three. Drop a man, and the doors open for the next one."
- **Who:** Cleo runs the car, and is not in it. Aboard: a tax clerk (14) who steps on your foot for 5; Alderman Fitch (30) and his cigar, 1 Shaken one turn and 12 of hot ash the next; and a Bouncer (15, *answer: key*). Then, one for each empty place, as the turn ends: a Precinct Dick, then four Torpedoes.
- **Asks:** together *Eleventh floor*, key or boot 5, and *What Fitch is carrying*, lens or lips 6: it's in his coat, and with him on the floor it asks 2 less.
- **Pays:** 16 to 24 gold, and a card one tier better.
- **Rewards:** leaving people alone.
- **Best:** a key for the Bouncer, and ride with the clerk. **Wrong:** clear the car, and go up with a Dick and two Torpedoes.
- **Cost** 5 · Comes as Walk-in, Quiet Job · Built (rule `coat`)
- **Built** 2026-12-22. Fitch's coat is the one reason in the car to drop a man: it is 2 less to ask, and a Precinct Dick more to ride with.

#### 44. Bread over the Wall
The fence at Number Nine, during the sit-down · plate `case/chalk_on_the_water_tower`

*Your coat is full of bread, so your hand is too.*

- **Says:** "You draw up to five, bread included. 3 loaves over and you may go."
- **Who:** a Gate Guard (24): 10 a turn, *answer: lips*, and each time he swings he takes a loaf out of your hand; beat him and you have it back. A second guard on T3, a Torpedo on T4.
- **Asks:** six **Loaves** start in your hand beside your first cards. They can't be played, they stay, and spent they go over the wall: *Over the wall*, 3, then *Every loaf*, 3. Once the first three are over, *Walk away*, any 1, closes it, and only if you put a card there yourself.
- **Pays:** 10 to 16 gold and a card. Every loaf, and Local 12 owes you one.
- **Rewards:** throwing before you are comfortable, and a third card spent.
- **Best:** two loaves on T1, while the hand is free. **Wrong:** deal with the guard first, with five loaves and nothing else to hold.
- **Cost** 6 · its own pay · Built (rule `bread`)
- **Built** 2026-12-22. Five loaves and one guard cost nothing, seven and two guards from the start 27 and two lives in twelve. Six, with the second guard on T3, cost 7 careful and 8 blind; one in three stays for every loaf.

#### 45. Too Heavy
The last ferry out of the Cut · plate `district/cut`, the dock going away behind

*The boat is sinking, and the only way across is to throw things over.*

- **Says:** "From turn 2 the river hits you for what the boat weighs. Every card you exhaust is 2 less."
- **Who:** Captain Peg Toomey at the wheel. The boat weighs 24, by END TURN and over the river. Two Bootleggers (24) sit on a crate that weighs 4 and hurt nobody till you hit them; it goes over when both are down. **Over the Side** comes back to your hand every turn (0: exhaust up to 2 cards).
- **Asks:** *Hold her straight*, key or boot 5. *Talk the families aft*, lips or book 3: 3 less. Beating the two on the crate does not get you across.
- **Pays:** 10 to 16 gold, and a card out of your deck for good.
- **Rewards:** Exhaust. The only place in Harrow where a Hangover is worth something, though it still comes home with you.
- **Best:** throw two of your worst every turn. **Wrong:** keep everything, and block 20 a turn.
- **Cost** 9 played carefully, 10 blind · its own pay · Built (rule `weight`)
- **Built** 2026-12-22. At 14 it cost 2, at 20 it cost 5. At 24 the wrong line pays 24 a turn from T3.

#### 46. Dutch Albrecht's Funeral
A chapel on Lantern Row · plate `case/the_athenaeum_choir`

*Every gun in Harrow is here in black, and nobody is allowed to go first.*

- **Says:** "Hit a mourner, or let Otto blame you 3 times, and they all come. Drop one with one card, and the gangs go for each other." (On each mourner: 3 Shaken or Exposed does it too.)
- **Who:** two of Dutch's Torpedoes (24) and two Narrows men (28), sitting turn about. Nobody swings, and each gains 1 Grit a turn. On a turn you hit one, all four come for you: 2 three times, or 6. Once the two gangs are at it they swing at each other for good. Cousin Otto (34) is there from the start, drunk, and doesn't know the rules: 8 a turn, and nobody minds if you hit him. As each of your turns ends he tells everybody it was you, and the third time all four come for you, hit or not. On the floor he says nothing. **One card that drops a mourner** who was not hurt before it, and nobody saw whose it was: each gang blames the other.
- **Asks,** in order: *Pay your respects*, lips or book 3; *Look in the coffin*, lens or key 3; *Walk out slow*, boot or key 3.
- **Pays:** 18 to 26 gold, and a card one tier better out of the coffin.
- **Rewards:** slow Habits, and the talker. Statuses start wars here.
- **Best:** two turns of setting up, then a Shaken and an Exposed on one man, and walk out between them. Or one shot, the big one, from the last pew. **Wrong:** swing at four men on T1, or let Otto finish.
- **Cost** 5 played carefully · its own pay · Built (rule `blame`)
- **Built** 2026-12-22. One who sat still and talked paid nothing, and a deck of Habits always sat still: so Otto came early, and the service got an end. (Since the evening of 2026-12-22 Otto is that end: a man who can be stopped, in place of a count of turns.) A deck of day 11 with Bar Brawl can still take the whole chapel in two turns.

#### 47. Air
A diving suit under Pier Six · plate `case/a_truck_off_pier_nine_act1`, green, from below

*Ten energy for the whole dive, and none of it comes back.*

- **On the lead,** before the first card, two routes: *To the trunk*, the dive below, or *To the strongroom*, one deck further, where every turn takes 3 energy. Two cases, `air` and `air_to_the_strongroom`, made by one function (`room-turns.md`, sheet 5).
- **Says:** To the trunk: "You have 10 energy for the whole dive, and it doesn't refill." Pointed at: "From turn 8, every turn takes some too. Going up takes a turn." To the strongroom: "You have 10 energy for the whole dive, and below the trunk every turn takes 3 of it." Pointed at: "Short of the strongroom there's no relic. Going up takes a turn."
- **Who:** one of Hale's Divers (42), after the same trunk: 8, then 5 and 8 Block. Another on T3, a third on T5.
- **Look:** Augie in a brass helmet with his face at the front glass and a hose up out of the picture. His bubbles thin out as the ten go down; at the last two the glass fogs.
- **Asks:** *The first deck*, any 2. Then *The hold*, key or boot 4. Then *What the divers came for*, lens or key 3 (4 on Hard). To the strongroom, one more: *The strongroom*, key or boot 6 (8 on Hard), and every turn takes 3 energy from the one after the trunk is done; where there is not that much left he is hauled up with what he has. After the first you may come up whenever you like: *Blow the tanks*, any 1, and only if you put a card there yourself. You are up as the next turn ends.
- **Pays** by how deep you went. The first deck: gold. The hold: a card as well. The trunk: a slab of black glass, which is an exhibit, and a relic as well. To the strongroom, the trunk pays the slab and no relic; the strongroom pays 35 to 45 gold, the card, the slab and two relics, both common ones: they are handed over, so neither may ask anything of him.
- **Rewards:** heavy cards early and spending late. Anything that gives energy is air.
- **Best:** put the big energy on the first diver, then go down on spent cards. **Wrong:** 3 a turn as always, and T4 with none.
- **Cost** 9 played carefully, 14 blind · Comes as its own pay · Built (rule `tank`)
- **Built** 2026-12-22. While going up was free, whoever took the first deck and left paid nothing. Played by hand to the hold: 11 with the air kept for Block, 45 with it spent on the first diver. A dive takes six turns; from the eighth on the turn itself takes air (1, then 2, then 3), and where there is not that much left he is hauled up with what he has: with everybody down there, a player with energy to spare stood in the wreck without end.
- **The two routes, counted** 2026-12-25 on Hard, on boards of Act 2, by a player who looks one turn on: the trunk costs 12 health and is reached 26 times of 29; the strongroom costs 18 and is reached 7 times of 32. It was reached by 7 of the 13 who had 6 energy or more left on the turn the trunk came up (turn 2 or 3, mostly), and by none of the 19 who had less. For one relic, as the sheet had it, the trunk was the better bet for every one of these decks, so the strongroom pays two.

#### 48. One of Each
Registration day, the school in the Ninth Ward · a room of its own, `case/one_of_each`

*Five people have to get through the door, and no two of them are the same.*

- **Says:** "Every Repeater votes a dead man every turn. If more of the living have voted, a card leaves your deck." Beside End Turn, the count: "The living 3, the dead 2".
- **Who:** Honest Abe Zucker, ward heeler, 48, who is registering the graveyard. Two Repeaters (22, 12) are at the desk already. In turn he stands you a drink (1 Drunk) and, when no Repeater is left, votes one: the same man in a new hat. A Flatfoot on T3. **As each of your turns ends every Repeater on his feet votes,** and a Repeater put down has never voted, not once. Each of the five through the door is a vote for the living.
- **Asks:** *Five voters*, one each of boot, lens, lips, key and book. Then together *Strike the dead from the list*, book or lens 3, and *Walk them out past Zucker*, boot or lips 3.
- **Pays:** 14 to 20 gold and a card. When more of the living have voted, you strike a name of your own: remove a card. When the dead have it, nothing more.
- **Rewards:** mixed hands, and Hunch.
- **Best:** two cards that show four symbols between them make a Hunch, and its wild is the fifth. All five through the door early, and one Repeater on the floor with his whole count. **Wrong:** the steps alone: two dead men a turn outvote five people by the third.
- **Cost** 6 · Comes as Neighbor's Trouble, Lesson · **Needs** new pay. The rest works today

#### 49. The Roxy
The picture house on Lantern Row, the late show · plate `case/union_hall_thursday_night`, mirrored, the screen over the portraits

*The picture is your draw pile, and the shorter it gets the more of them can see you.*

- **Says:** "Your draw pile is the picture, and 4 more cards of it run by each turn. Once it's down to a man's number, he can see you. When it's out, they all can."
- **Who:** two Precinct Dicks and two Torpedoes (34 each), walking the aisles with flashlights. The first sees you at 15 cards or fewer, the second at 10, the third at 5, the fourth at 2, and each has his number over him until then. A Dick hits for 7, a Torpedo for 3 twice. A man you hit learns nothing by it. When the pile is empty the lights come up for good, and they all see you, however many cards are shuffled in after.
- **Asks:** *Which row*, lens or lips 4, and *What he's got under his coat*, key or boot 3. Then *The fire door*, boot or book 2.
- **Pays:** 14 to 24 gold and a card.
- **Breaks:** drawing every card you can, and being proud of a thin deck. The one case in Harrow that a fat deck loves.
- **Best:** put down the man who can see you, or the next who will, and draw nothing you don't need. **Wrong:** Case File, for two more cards and one more pair of eyes.
- **Cost** 9 played carefully, 17 blind · Comes as Walk-in, Quiet Job, Old File · Built (rule `reel`)
- **Built** 2026-12-22. At first only a man you hit could see you, until the pile was out. Played by hand it asked nothing: the pile outlasted the case, and a Habit wakes nobody. Now the picture runs whatever you do. At 5 a turn three men saw you on the first turn anybody swings, and it was the dearest fight of the act: at 4, and from 15 cards down, it is two of them, and all four the turn after.

### Act 2's new people

| Who | Look | Voice |
|---|---|---|
| Mr. Pope | Sleeve protectors, a pencil on a chain | "I'll put it on the book." |
| Opal Finch | Night operator, headset, cardigan, bored to the bone | "Number, please. No, the other kind of number." |
| The wives at the gate | Nell Pacek with a lunch pail; Mrs. Sabo; a girl who is out of breath | "He answers to Walter. He hates Walter." |
| A Special | Street clothes, a new badge, an axe handle the city bought | "Deputized at noon." |
| Captain Horace Strake | Mounted, caped, on a horse that bites | "Clear the street. I shan't say please." |
| Bandsmen and committee ladies | Red coats; sashes, white gloves, real tears | "Isn't he wonderful?" |
| Hale of 1889, Hale of 1909 | The mayor's face over a mine owner's whiskers; over a stiff collar | "My father told me about you." |
| Soldier Dace | A heavyweight in an army robe, both eyebrows scarred | "One at a time. That's the rules." |
| Sweets Malloy | A tiny manager, a huge cigar, a towel round his neck | "He's fine! Look at him! He's fine!" |
| Lonnie Pike | Good-looking, sweating, a new hat with the tag on | "I'm calm. Do I look calm? I'm calm." |
| Agnes Bloor | Bank clerk, pince-nez, ink on her cuff, furious | "He hasn't even filled in a slip." |
| Counselor Alden Rooke | Gray silk, half-glasses, never looks up from the page | "Yes or no, Mr. Sloane." |
| Cyril Voss | Headset, slippers, one hand always on a plug | "You said that yesterday." |
| Halfhand Rusk | Powder man, three fingers on one hand, sticks in his belt | "Catch." |
| Jimmy Zelenko | Ear trumpet, sandpapered fingertips | "Don't tell me. Let me hear it." |
| Perley Hoyt | An old watchman, lantern, carpet slippers | "Anybody there? Say no if there ain't." |
| Judge Thaddeus Birdsall | A robe over pajamas, a very good bottle | "The court finds your glass empty." |
| Vera Toole | Cloche, camel coat, a notebook, already writing | "I'd have had it by lunch. Ten dollars, and I'll have lunch." |
| Julian Voorhees | Dinner jacket, white scarf, one hand in his pocket | "How clever. Do go on." |
| Captain Nye | Lighthouse keeper in oilskins, eyes white from the lamp | "Stand still in the light. They all do." |
| Cleo | Pillbox hat, one white glove, never looks round | "Step in or step off." |
| Alderman Fitch | Fills the car, a cigar, a sash he forgot to take off | "Which floor am I?" |
| Captain Peg Toomey | Oilskins, a cork leg, a whistle | "Overboard or under. Choose." |
| Cousin Otto | A black suit two sizes small, a carnation in his teeth | "Dutch would've laughed." |
| Honest Abe Zucker | Checked vest, pockets full of pencils | "He's voted here since he died." |
| The Repeater | One man with a stack of hats | "Name's Smith. This time." |

---

## 5. Act 3: The Long Night

A strong turn is about 90 damage or 28 Block, and still 2 or 3 symbols. Everybody's swings together come to 20 to 28 a turn from T2. *Gets up* is rule 5. The people in these fights get up again, or are the one you came to save, or are tied to you, or are not what is hurting you.

### Openings (with the Civic Improvement Ball; a run is dealt one of the three, the one you have not met first)

All three carry the same beat: Ashworth is served, and steps back into a mirror.

#### 50. The Wake for Augie Sloane
Doyle and Sons, Cable Street · a room of its own, `case/the_wake_for_augie_sloane`

*Five mourners hold your five best cards, and you choose who to ask first.*

The Ledger had your obituary this morning. The League has paid for the flowers and hired the mourners, and Ashworth has come to pay his respects. You sit up and hand him the papers. He takes the cloth off the mirror and goes.

- **Says:** "Give a mourner his symbol. He gives your card back." (that the next one takes it from a man beaten is seen, not told) Beside End Turn: "The next one stands up every turn".
- **Who:** five Hired Mourners, 90 each, *get up*, each with one of your five dearest cards face up under his hat, the best with the last of the row, and one symbol over his head (*answer*, a different one each). They weep. From T2 the next in the row stands up every turn and hits for 13. One who has lost his card stands at once. Beat one who still has a card, and the next along the row picks it up; the last man down gives you everything he holds.
- **Asks:** *Sign your own book*, book or lens 6 (7 on Hard), then *Serve the papers*, boot or lips 6 (7); each exhibit you carry fills 1, up to 3, as at the Ball.
- **Pays:** 22 to 30 gold and a card.
- **Breaks:** a deck that waits for its one card. Tonight you have all five, in the order you choose.
- **Best:** answer the one who will stand next anyway, and throw his card at him free. **Wrong:** all five back by T2, and five men on their feet.
- **Cost** 8 · **Needs** takes a card; answer; gets up
- **Built** 2026-12-22. At 40 health, 3 and 5 symbols and everybody standing on T4 it was over in two turns for nothing, whoever played. At these numbers, on the evening's lighter level table: 17 blind (6 fights, one in three by beating everybody, four or five turns). The two boards played carefully lost 0 and 3: they beat all five in two or three turns, and at 76 health they did it for nothing. Whoever hits everybody hard has an easy night here; look again with more boards.

#### 51. Five Chairs
The barber shop at the Harrow Club · a room of its own, `case/five_chairs`

*Five men under hot towels, and one of them is Ashworth.*

- **Says:** "One of these is Ashworth. Every turn the next man gets up. Any card you spend on a towel lifts it." Beside End Turn: "A card on a towel lifts it". (Until 2026-12-24 it said "Any card you spend lifts a towel", but one spent on the case lifts none.)
- **Who:** five chairs, dealt in any order, and the shoes that stick out say who is in each: buckled shoes, hobnailed boots, crocodile with the price still on, red sandals, gray spats. Nobody says so. The man nearest you gets up at the end of every turn, his face over his chair the turn before. Judge Amory: 11 a turn, and your lips are dead while he is up. Commissioner Haig whistles in a Flatfoot, one at a time. Mr. Lindauer, of the store: he sizes you up, 2 Shaken on you, and the turn after his valet hits for 10. Bishop Carrow is nobody's to hit, and forgives you: while he is up, every blow at you is 5 less, so wake him first. The Barber, 95, *gets up*, stands at the first chair with his razor: 10, and 5 more for each friend of his on his feet, the judge, the commissioner and Lindauer. Beat one and it takes 5 less.
- **Asks:** *Whose gloves are on the tray*, lens 3, or lift his own towel, or wait till he gets up. Then *Serve the papers*, boot or lips 8, exhibits filling it: he goes into the mirrors with lather on his face. Then *Past the striped pole*, boot or key 3. The others go on getting up.
- **Pays:** 22 to 30 gold and a card.
- **Breaks:** guessing when you could look. The room tells you everything, and says none of it.
- **Best:** the bishop and the gray spats on the first turn, two cards. **Wrong:** wait for him while the judge, the commissioner and the store get out of their chairs.
- **Cost** 12 · **Needs** places dealt; silences; gets up; a picture under a towel for each
- **Built** 2026-12-22, twice. First the chairs were a guess and the rest went home once you had him: any card found him on T1, and on Hard it cost a careful player 1. Now the shoes tell the truth (the lead's wish) and the others keep getting up: 6 played carefully or one turn ahead (4 fights, the razor 2 lighter than it is) and 6 blind (6, the razor as it is), in four or five turns, always by the steps. Every chair shows its own man's picture; Ashworth's is the judge's chair in other cloth, with spats on it, until his is painted.
- **Built again** 2026-12-24. On Hard it cost the strongest player 20 in ten meetings and ended two healthy runs, while four of the ten cost nothing: a cliff. Lindauer's look left you 2 Exposed, so the turn after it razor, gavel and valet all hit half harder: a room nobody has touched went from 25 to 96 between two turns. And the razor grew by 5 every turn, whatever you did. Now his look shakes you, and the razor counts his friends on their feet. The same room, over every order of the chairs, swings for 16, 26, 36 and 46 on turns 2 to 5 (it was 23, 40, 55 and 73), and at worst for 54 on T3 and 76 on T4 (88 and 121).
- **On Hard** (2026-12-25, `hard-round-2.md`, 1) the razor takes 14, and 7 more for each friend. The bishop heals nobody, on either setting: he healed 5 a turn on Regular till that day, and one sat there for it (`staying.md`).

### Midpoint (with The Reading Room)

#### 52. Lot Thirty-One
An auction on Crown Hill · plate `case/lot_thirty_one`, a rostrum and forty gilt chairs

*The lots are people's notes, and lot thirty-one is Dot.*

The Trust is selling its books before a court can read them. Dot stands on the block: "That's me he's selling. Put your hand up, mister."

- **Says:** "A card you spend pays what it costs, and 15 gold pays 1. They go 1 higher, 3 times between them." Beside End Turn, the bids they have left. A paddle that is up goes higher before your cards are counted; gold is topped the moment you put it down.
- **Who:** Mr. Pryce, auctioneer, not yours to hit. Mrs. Van Alst and Mr. Thorne, 90 each, *get up*. The lot starts at 3. By turns one of them raises you 1 and the other swings for 14. **The raise comes before your cards are counted,** so what stood at 3 as you looked at it goes for 4; money is topped the moment you put it down, by one of them and then the other, until they have no bid left. They have 3 bids between them, and then they both swing. A bidder who is down bids nothing. When it is sold they both swing, and an Usher comes to close the doors every turn, two at most.
- **Asks:** *Lot thirty-one*, 3 and rising to 6 at most, paid in what your cards cost; what you pay over the price is gone. Then together *The first page of the roll*, book or lens 3, and *Out with the books*, boot or key 3. Optional *Lot twelve, Toomey's boat*, any 3: Captain Toomey owes you one. With both bidders on the floor she is still for sale.
- **Pays:** 20 to 30 gold and a card. The same beat as the Reading Room: Dot on the roll, unpaid, Augie's name beside hers, how the door opens, and the book in the kit.
- **Breaks:** spending the scraps. Your best cards are the money.
- **Best:** spend the two dearest cards you hold, and drop whoever bids next with the rest. **Wrong:** spend the free ones, and watch the price go up.
- **Cost** 8, or 90 gold · **Needs** own rule (a card counts what it costs); money; favors; gets up
- **Built** 2026-12-22. A gentleman on the telephone, whom nobody could hit, raised it every turn and nobody swung while the lot was open: a poor hand never caught up, and one fight ran 235 turns with nobody hurt. On Hard: 14 played carefully (2 fights only), 13 blind (10), in four turns, always by the steps.

### Last bosses (with The Ashworth House)

#### 53. Pruitt Against the Ashworth Trust
Night session, Courtroom One · a room of its own, `case/pruitt_against_the_ashworth_trust`

*Five windows are lit behind the bench, and he lives on them. Every witness puts one out.*

- **Says:** "Each lit window mends him 10 a turn. Swear a witness, and one goes dark."
- **Who:** Corwin Ashworth, 311, *gets up* until everybody has spoken. In turn: *Cross-Examines*, 17 twice; *Objects*, 28, *answer: book* ("Overruled"). From his third swing he gains 3 Grit with each. Each time a witness swears, a Masked Guest (46, 12, *gets up*) comes for him, never more than two up. With all five lit he mends 50.
- **Asks:** five witnesses, in any order, 3 symbols apiece: Nell Pacek boot, Doc Hennessy lens, Rosa Quill lips, Abe Sorkin key, Ida Pruitt book. Each says what they saw, and the window over their place in the row goes dark. A witness this run has not met is called by what he is: a miner's wife, a doctor, a barkeeper, a pawnbroker. The kit piece of their symbol starts one at 1, and so does a paper of theirs you kept. Then *Swear yourself*, lips or book 5, and beat Ashworth.
- **Pays:** the ending the story has: the notes void, Ida at the table, dust and gloves.
- **Asks you:** what did you do for people? Whoever owes you one can be thrown tonight or spent on a witness (section 8). With nobody behind you he mends 50 a turn and you are doing it all yourself.
- **Breaks:** racing.
- **Best:** all act long, keep the favors whose symbols your deck lacks; witnesses first, then him. **Wrong:** race him with five windows lit.
- **Cost** most of what you have · **Needs** favors; answer; exhibits and lit windows
- **Built** 2026-12-22. 11 played carefully with two favors in hand (7 fights), 25 by the middle player and 25 blind (11 and 8), in five to seven turns, always by the witnesses; nobody died. The careful one spends the favors on the witnesses its deck cannot swear.

#### 54. The Midnight Incline
Inside the last cable car up Crown Hill · a room of its own, `case/the_midnight_incline`

*He has as many lives as he has sleepers, and it comes out of them.*

Served with papers, Ashworth waits for the last car home. Five people he has collected are asleep on their feet along the wall. One this run has not met is called by what he is and not by his name.

- **Says:** "The first 350 you deal him comes out of the sleepers, 70 each. Name one, and he loses that 70 instead."
- **Who:**
  - Ashworth: 450 health, 100 of it his own and 70 for each sleeper, theirs first. In turn: 28; 15 twice; 20 Block. Every 70 you deal him, the next sleeper along the wall gets up as his (60, 14, *gets up*), and there is no naming that one any more.
  - The Conductor, 80, *gets up*: 20 on T2 and every third turn after, *answer: key* ("Tickets, please"); 14 on the others.
  - The cable: a car comes up on T3 and every second turn after. An Usher gets out of it, if none is up here, and everybody of his gains 2 Grit.
- **Asks:** a name each, in any order, 3 of that one's own symbol: Nell Pacek boot, Doc Hennessy lens, Rosa Quill lips, Old Tuesday key, Ida Pruitt book. The kit piece of their symbol starts one at 1, and a favor of it fills one. The next he will spend has what is left of him on a red tab. When nobody is left to name, *Defeat Corwin Ashworth*: beat him, or book or lips 5.
- **Pays:** the ending. The last line counts who walked back down, and it is as many as you saved.
- **Breaks:** the biggest number at the biggest man. Fists still win this one, and you will see what they cost.
- **Best:** hit the Conductor, name the one he will spend next, and save every big hit for his last 100. **Wrong:** 130 damage on T2, and two dead men on their feet.
- **Cost** most of what you have · **Needs** own rule (lives); gets up; answer; exhibits and lit windows
- **Built** 2026-12-22. A car with a floor going downhill had no room for eleven people, so it is the station. At 50 a sleeper and 50 of his own a late deck had him down in two or three turns for nothing. At these numbers it costs 32 blind (18 fights, three of them lost) and 22 to 42 played carefully (the first fights in), in about four turns, with four or five of the five walking down.

### Elites

#### 55. The Undertaker
Crale and Sons, the back room · a room of its own, `case/the_undertaker`

*Every man you beat goes to work for him.*

- **Says:** "He hits for 10, and 6 more for every man you've beaten here."
- **Who:** Amos Crale, 150. T1 he is nailing the box: 2 more (*answer: key*), and again on T4. On T2, T3 and round again he swings, and what you have added stays added. Beaten, he gets up once two turns are out, with half his health, until the other two steps are done. Two Pallbearers (48) from the start, one more each turn while fewer than three are up: 8 each from T2. They stay down. They have been counted.
- **Asks:** *The register*, book or lens 3, and *The one that's nailed shut*, key or boot 5. Beat Crale.
- **Pays:** an elite's prize.
- **Breaks:** clearing the room.
- **Best:** Shake the pallbearers, leave them up, and hit Crale or ask. **Wrong:** Back Alley Rules and Mop the Floor, and a man who hits for 46.
- **Cost** 20 · **Needs** own rule (men beaten); gets up (his)
- **On Hard** nothing is free here: each card you play that costs nothing gets his bill thrown at you, 10, once it is done, one that is free only this turn too. Block stops it, and spending is not playing (2026-12-25, rule `boxed`). He hits for 22, and 12 more for every man you've beaten. On T1 he nails up the best card you begin the turn with, and the 2 more (*answer: key*, for both). It is marked in your hand. Play it and it does its work and goes in the box; leave it or spend it, and it goes in as the turn ends. A key put on him before that keeps it yours. It comes back free when *The one that's nailed shut* is open. Beaten while a Pallbearer stands, he is on his feet again as your next turn starts, with half his health; with none of them standing he lies there for two turns. The arrow by him has the number, 1 or 3, before you beat him, and over him once he lies there. What stops it: the register, which sends them home, and a son sent home is no man beaten there, so he hits no harder for it (on Regular he still does, 6 for each); the sons down first, and he hits for 12 more each, and another comes in every turn; or his two other steps done, and he stays down.
- **Built** 2026-12-22. 15 played carefully (18 fights), 21 by the middle player and 22 blind (14 each), in about four turns; nobody died of it. The careful one leaves the pallbearers standing.

#### 56. The Quiet House
The League's rest home on Crown Hill, after lights out · a room of its own, `case/the_quiet_house`

*Everyone's asleep, and every card you play after the third wakes one of them.*

- **Says:** "Three cards a turn are quiet. Each one after that wakes a sleeper, and so does hitting one." Beside END TURN: the quiet cards you have left, as dots.
- **Who:** four sleepers, 55 each, standing in their gowns. One who is woken hits for 7 (8 on Hard) as this turn ends, once, then sleeps again. Matron Edda Pruce, 130 (260 to 364 on Hard, by the day), *gets up*, walks the ward: from T2 18 and 16 in turn, *answer: key* on the 18.
- **Asks:** *The linen room*, key or boot 4, and *The charts*, lens or book 4. Beat the Matron: with both done any symbol goes on her too, each worth 12 (rule 4).
- **Pays:** an elite's prize.
- **On Hard** she locks the linen room on T1, *answer: boot*. Down, she is up with your next turn once no sleeper lives.
- **Breaks:** playing every card you can. It is the one reason not to take the card that costs 1, draws 2 and gives 1 back.
- **Best:** three good plays, two good pitches, and a fourth card only when it is worth 7. **Wrong:** a free card. "It costs nothing."
- **Cost** 15 · **Needs** own rule (cards played); answer; gets up
- **Built** 2026-12-22. Six beds did not fit beside her, so four. A sleeper who hit for 18 twice cost a careful player 53 and killed most who did not count, so it is 7, once. At that: 14 played carefully (5 fights), 12 one turn ahead (3), 21 blind (14), in about four turns; nobody died of it. On Hard 11 a sleeper was for a while the dearest thing in the game, 26 a fight and all of it theirs, so they hit for 8.

#### 57. The Croupier
The members' room, the Athenaeum Club · a room of its own, `case/the_croupier`

*He turns over your next card. On red you pay what it costs, on black he does.*

- **Says:** "On red, what your next card costs hits you, 18 an energy. On black, it's yours." On Hard: "On red, you pay 20, and 20 more for each energy your next card costs. On black, it's yours." He has the rake in his hand there, too: black hits for 18 with what it pays, so a wheel looked into is a better deal and no truce. The sign shows what the color he has on the wheel does: a fist on red, energy on black.
- **Who:** Valentine Orr, 165, *gets up*. The top card of your draw pile lies face up on the table all fight, and what counts is the one lying there as your turn ends. T2 is red, T3 black, turn about: red hits you for 18 an energy, black gives you that much energy next turn. An Usher on T2, another on T4: he was alone for two turns, and a strong deck needed no more.
- **Asks:** *The house book*, book or lips 4 (6 on Hard). Beat Orr. On the side: *The wheel*, lens or key 3 (4 on Hard), makes his next red a black. Once it has turned it is open again, for the red after that.
- **Pays:** an elite's prize.
- **On Hard** he raises the stake on T1, *answer: lips*: you have 2 more energy next turn, and every red to come costs you 14 more. A deck that can look into the wheel for each red takes the energy. One that can't pays for it on T2, T4 and T6.
- **Breaks:** scrying only to throw junk away. A Hangover on top costs nothing, so on red it is the best card you own. Rewards Tip-Off, Palm a Card, Stack the Deck.
- **Best:** a free card on red, a two-cost on black, turn about: drawing one card changes what lies there. **Wrong:** end a red turn with Haymaker on the table, for 36.
- **Cost** little for a deck that looks, 18 to 36 a time for one that doesn't · **Needs** own rule (what the top card costs); gets up
- **Built** 2026-12-22, without the 25 gold for closing it on black. At 13 an energy and 130 health it cost 4. At these numbers: 9 played carefully (18 fights), 10 one turn ahead and 14 blind (8 each), in about four turns; nobody died. The careful ones close it in three or four turns and pay for one red. The wheel was a step like the others until 2026-12-24: filled once, it was black for good, and from turn 4 no symbol mattered while about 180 health were left to beat down. So it opens again for each red, and since a step that empties itself can't be one the case closes on, it stands on the side.

#### 58. The Other Mr. Sloane
Your own office, turned about · a room of its own, `case/the_other_mr_sloane`

*He fights with your deck.*

- **Says:** "Your Block covers him, not you, until it's settled which of you signed. He plays your next cards at you, without your Grit, and any that neither hits nor covers he throws: 10." (5 on Regular). Folded: "Your Block covers him".
- **Who:** the one from the mirror, 165, *gets up*. Big Sal says he paid you an hour ago. From T2 he plays the top cards of your draw pile every turn as it ends, two, three on Hard: a card that hits does to you what is printed on it, for he has your cards and not your Grit; its Block goes to him; anything else he throws at you for 5, 10 on Hard. They go to your discard pile. They lie face up all your turn, just those he will play if it ends now: draw, or put one on top, and others lie there. On each stands what it does in his hands, and over his head what they add up to. Nothing in the case stops his hand, but a card of yours that makes him Hesitate does, and a card of yours that counts who is about to attack counts him.
- **Your Block** goes to him while *Which of us signed it* is open, a relic's and a Habit's too: a shield flies over and stands on his plate, and yours stays empty. As the step fills, what he still has of this turn's comes back before he acts.
- **Asks:** *Which of us signed it*, book or lips 4 (5 on Hard): your Block covers you again. *The open drawer*, boot or key 4 (5 on Hard): he has 3 Exposed. Then *Throw him out*: beat him, or 10 of any symbol.
- **Pays:** an elite's prize.
- **Breaks:** a deck of nothing but big attacks, and one that hides behind Block.
- **Best:** put the first hand into the signature; draw the big one out from under his hand, or scry and leave him two Ducks; keep the card that makes him Hesitate for T2; Grit is yours alone, so raise it. **Wrong:** raise Block on T2 with the signature open and nobody holding him: it stands in front of him.
- **Cost** 9 · **Needs** own rule (`covers`, Walk Tuesday Home's; he plays your cards)
- **Built** 2026-12-22, and again on 2026-12-24. Until then he took the best cover in your deck as T1 ended and went for the steps two turns of three, and a strong deck paid nothing, for he never got to act: in seven of its fights he moved once. A full drawer made him Hesitate and a boot stopped him, and speed buys both. With the Block staying his, 14 played carefully and 22 one turn ahead (Hard, 12 boards each, nobody lost). With what is left of it coming back as the signature fills, as it stands, 8 played carefully: 100 health over 12 boards, five of them nothing, the dearest 36, four turns, nobody lost. Thirteen decks of other runs met that form: 13 a fight in 4 turns, five of them nothing and three 25, 48 and 73, for one turn of his took 46. What makes such a turn is your Grit, which stood in every hit of your cards: over random hands of the 12 boards nine turns of ten come to 36 at most with no Grit, and to 51 with 4. Your improvements hardly count (35). So he has your cards and not your Grit, since the same day. On the same shuffles the turn of 46 is one of 30, and the two next largest, 31 each, are 29 and 31; four shuffles more showed none above 31. He can still end a run that comes in with 60, in two such turns one after the other, both told. One turn ahead he then takes 11 on the 12 boards, five of them nothing, the dearest 30, nobody lost.

#### 59. The Bailiff Calls
The stairs of your own office · a room of its own, `case/the_bailiff_calls`

*He has a writ, he is very polite, and he takes the newest thing first.*

- **Says:** "As each turn ends, the first one too, he tags your newest relic, and it's off for this fight. Six tags, and he leaves with the last one."
- **Who:** Ezra Lott, 143, *gets up*. As T1 ends he ties the first tag, and does nothing else. Beside End Turn all of T1: which relic it goes on. Each turn from T2 he ties the next, newest first, and hits for 14 and 4 more for each tag on your things. From T2 30 gold stops him for the turn, tag and all, and 15 more each time you pay. Two Movers (46, 11), one on T2, one on T4. With nothing left to tag he only hits. At six he tips his hat and goes: the case pays nothing, and the last relic he tagged is his.
- **Asks:** *Read the writ*, book or lens 5: every tag comes off, and he has no more. *Whose name is on it*, lips or key 4. Beat Lott.
- **Pays:** an elite's prize.
- **On Hard** your Block counts half against Lott, and whole against the Movers. He hits for 20 and 8 more a tag, 25 with nothing in writing. Each Mover's first turn is *Carries One Out*: 21, and your newest Habit is his until he's down, *answer: boot*.
- **Breaks:** leaning on your relics.
- **Best:** the writ first, while he is still on the ones you don't need. **Wrong:** set up behind a relic he is about to tag.
- **Cost** 14 · **Needs** own rule (relics off); money
- **Built** 2026-12-22. At 12 and 3 a tag, with 15 gold to stop him, it cost 3. At these numbers: 8 and some 20 gold played carefully (18 fights), 7 one turn ahead (11), 12 blind (18), in about four turns; nobody died and he never got to five. Most of what lands comes off the Movers while Lott is paid or stopped by the writ. With the first tag on T1 (2026-12-23, Hard, 8 boards each): 4 played carefully, 8 one turn ahead, in about five turns, nobody lost. Hitting him and nothing else lost the one fight played so.

### Ordinary cases

#### 60. Forty Men at the Pay Window
The old colliery office · a room of its own, `case/forty_men_at_the_pay_window`

*The drowned of 1889 want their last week's wages, and they get up until they are paid.*

- **Says:** "2 symbols pay a man, or 1 if he's down. 15 gold is 1, once a turn. As you draw, each man on his feet wets a card: no symbols on it this turn." Beside End Turn, how many cards get wet next turn.
- **Wet hands:** they come up out of the lake with a hand out, and the ink runs. T1 three of your five cards show nothing. They can still be played, so the cards that can't pay a man are the ones that put him down, and a man on the floor touches nothing.
- **Who:** three drowned miners at the window, 44 each, and each swings for 10 from T2. Three more in line behind them: one steps up as one is paid. Put one down, and he is up two turns later, whole.
- **Asks:** *Pay six men*, book or key 2 each, or 1 while he is down. A paid man tips his cap and walks into the lake.
- **Pays:** 10 gold, a card, the pay book of 1889, which is an exhibit, and the last man leaves his lamp: a candle for the kit. With all of them on the floor nobody is paid, and neither are you.
- **Breaks:** trying to clear the room. Fists and symbols do half each, and each makes the other cheaper.
- **Best:** put one down with the wet cards, sign him at half price with a dry one, next man. **Wrong:** try to finish them.
- **Cost** 10 · Comes as Evidence · **Needs** gets up; money; own rule (half price)
- **Built** 2026-12-22; the money since the evening, two for a man standing and one for a man on his back like any other symbol. On Hard, with the money: 11 played carefully (5 fights) and 11 by the middle player (3), 19 blind (8), in four to five turns, one of the sixteen with everybody on the floor and nobody paid. Wet hands, and money once a turn, since 2026-12-23: before, 75 to 90 gold paid the whole line on T1.

#### 61. The Wrong Husband
Supper at the Sabos' · a room of its own, `case/the_wrong_husband`

*Two Janos Sabos at one table, and whatever you do to one happens to the other.*

- **Says:** "What lands on one lands on both. Drop them both, and Mrs. Sabo is a widow."
- **Who:** two of Janos, 100 each (at 70 one good turn made the widow by accident, and a strong hand never had to talk). T1 both say grace. Then 11 each. Mrs. Sabo, by the stove, holding the bread knife.
- **Asks:** *Ask what only he would know*, lips or lens 4. *Look at the window behind him*, book or lens 3. Then the wrong one stands up alone: 90 health, 22 a turn, nothing shared. Beat him.
- **Pays:** 20 to 28 gold and a card, and Mrs. Sabo owes you one. Beat them both, and it pays nothing, and the wrong one gets up all the same: a strong deck put both down in a turn or two and was out of the fight unhurt.
- **Breaks:** swinging first. It is the case where a strong hand is the danger, until the last turn, when it is the answer.
- **Best:** Block 22, talk for three turns, and keep your big turn for after. **Wrong:** swing.
- **Cost** 10 · Comes as Neighbor's Trouble · **Needs** own rule (shared damage); favors
- **Built** 2026-12-22. Act 3 has a Joe already, so he is Janos. 8 played carefully (16 fights), 13 by the middle player, 9 blind, in under five turns. The careful one makes a widow one time in sixteen, the blind one nearly one in three.

#### 62. The Midnight Reading
Station WHRW, on the Ledger's roof · plate `case/the_roofs`

*The announcer is crying, and he can't stop reading out your cards.*

- **Says:** "As you draw your hand, he reads its dearest card out on the air: you can't play it this turn. You can still spend it." Beside End Turn: "Spend what he reads".
- **Who:** Guy Merrill, announcer, 75, never swings. Each turn he reads out the dearest card in your hand. Beat him, and the voice goes on without him, two cards a turn, because it no longer stops for breath. An Usher now, and a Lamplighter on T4 who has come for the name on the air: 12 a turn, *answer: lips*. On Hard he stands there from the start and nobody comes after him: 33 a turn from T2, so each turn the lips the first step asks for are a part of the case or a turn without him. There the Usher and Merrill have half as much health again, so one full hand fells neither and somebody still stands on T3.
- **Asks:** *Read them something else*, book or lips 5, and *Cut the tower*, key or boot 4. On Hard 6 and 4, and then *Take the list from him*, book or lips 3; there each opens the turn after the one before it is done and nothing goes on it before, so the case takes three turns at least.
- **Pays:** 16 to 24 gold, a card, and the hymn, a chant for the kit.
- **Rewards:** decks whose good cards are worth spending.
- **Best:** spend what he reads, on the step or on the Lamplighter. **Wrong:** hit the man at the microphone.
- **Cost** 10 · Comes as Evidence, Quiet Job · **Needs** silences; gets up
- **Built** 2026-12-22. On Hard: at 5 and 5 it cost 5 whoever played, at 6 and 6 it was 10 played carefully (2 fights) and 44 blind (2); it stands between them, not measured there. With the Lamplighter there from the start on Hard (2026-12-24) it cost the strongest 7, where it cost 5, on the same twelve boards; with the third step and each a turn after the other, 8, in 3.5 turns. Strong decks still felled everybody by turn 3 and paid 2 for it, so on Hard the Usher and Merrill have half as much health again since: played quickly, strong decks pay 12 to 17 where they paid 2 to 5, and middling ones no more than before (level.md). Then the Lamplighter's blow went from 22 to 33, not counted yet.

#### 63. After Hours at Lindauer's
The department store, the street windows · plate `district/lantern_row`

*The mannequins only move when you're not looking.*

- **Says:** "They step nearer every turn. Each lens you spend holds one still; a scry holds all, the doorway too."
- **Who:** three mannequins in evening clothes, 80 each, *get up*. One stands in the doorway on T2, and every other turn after it: 12, and the open step asks 2 more (*answer: lens*); between that he hits for 5. The other two are two steps off; two more come out of the window on T3. As your turn ends each one you are not looking at takes a step, and at arm's length hits for 16, a blow he shows in grey the turn before, as he takes the last step. A lens you pitch holds one, the nearest first; a scry holds the lot. The feet under each say how many steps off he is, and the whole row stands nearer as they come.
- **Asks:** *The night gate*, key or boot 6, then *Through Housewares*, boot or lips 6. No lens: a lens only holds them.
- **Pays:** 16 to 28 gold and a card.
- **Rewards:** scry. And a man on the floor is not walking.
- **Best:** two turns at the gate while they walk, then a lens for each one who has reached you. **Wrong:** a lens on T1, when nobody is near.
- **Cost** 8 · Comes as Walk-in, Old File, Cash Up Front · **Needs** own rule; gets up
- **Built** 2026-12-22. Hard, days 9 to 11: 9 health played carefully (23 fights), 12 one turn ahead (15), 13 blind (16, two lost), in four and a half turns, a little over half with fists. One lens holding all three cost nothing at all, whatever their health.

#### 64. Strand at My Door
The landing on Cable Street · a room of its own, `case/the_bailiff_calls` (the Bailiff's stairs, a tall mirror by the coat rack)

*He can't see what is coming up behind him, so he thinks you're swinging at nothing.*

Lieutenant Strand has a warrant, and he hates it. He wants you in a cell until morning, because a cell has no mirror.

- **Says:** "Attack, or tell him nothing, and he closes a cuff. Two, and you sleep in a cell."
- **Who:** Strand, 260, never swings. T1 he takes his hat off. After that, on any turn you play an Attack or put nothing on *Tell him*, he closes a cuff. With one on, you pitch one card a turn. The second ends the case: you wake up in the cell, 20 health better and a day later. A Masked Guest comes out of the mirror behind him every turn (46, 12 each), until three stand there. He never turns round.
- **Asks:** *Tell him*, lips or book 15. Each exhibit you carry fills 1, up to 9: with fourteen of them to find, he would else turn round before you spoke. When it fills, he turns round.
- **Pays:** Strand owes you one, and his is the best favor in the game. No gold.
- **If you put him down:** it says so on the lead. A Flatfoot joins every ordinary case for the rest of the act.
- **Asks you:** is a day and 20 health really losing?
- **Best:** one symbol to him every turn, and Block for the rest. **Wrong:** hit the thing behind him.
- **Cost** 12, or a day · its own pay · **Needs** own rule (cuffs, a lost day); favors; exhibits
- **Built** 2026-12-22. 14 played carefully (17 fights), 14 by the middle player, 12 blind. At 90 health, and at 200, a strong hand put him down for nothing in most fights, so he has 260: now five in seventeen do, and the Flatfoots come. A guest a turn is what makes seven symbols too few: he asks fifteen on Hard.

#### 65. The Client Wants to Go
A penthouse on Lantern Row · plate `case/the_civic_improvement_ball`, dark, one suitcase

*The man who hired you is the one in your way.*

Caspar Lund sold his years in 1911, and enjoyed them. They come for him tonight. He is paying you to see that nobody makes a fuss.

- **Says:** "They only want him. Do nothing, and they take him, and you're paid. Hit one, and that one turns on you." Pointed at: "He swings at you that turn, and walks on the next. On your first turn nobody moves, so nobody turns on you." Beside End Turn: "Do nothing, and he goes".
- **Who:** two tall men in gray gloves, 90 each, *get up*. From T2 each comes a step nearer Lund, 6 steps between them, so they have him as T4 ends. One you hit swings at you that turn instead, for 17. Lund, 40, not yours to hit: he puts a very good drink in your hand every turn (0: 1 energy, Drink 1), and in a turn you hit anybody he shields them both, 12 Block each.
- **Asks:** nothing. Or *Read him what he signed*, book or lips 9, and he changes his mind; then *Down in the elevator*, boot or key 4, with both of them after you.
- **Pays:** they take him, 75 to 95 gold, and he stands with Ashworth at the last boss. He stays, a card, and Lund owes you one.
- **Breaks:** doing what the lead says without reading it.
- **Best:** whichever you are short of. **Wrong:** fight the two while he shields them.
- **Cost** what you decide · its own pay · **Needs** a second move; favors; exhibits and lit windows
- **Built** 2026-12-22. On Hard, days 5 to 11: 10 played carefully (3 fights), 25 looking one turn ahead (1), 12 blind (10), in six turns when he is saved.

#### 66. The Toll on Hill Road
The gates on the Hill Road, nobody to fight · plate `district/crown_hill`

*At every gate he asks for something, and you pick what.*

- **Says:** "Every gate has a toll. Take the hit, pay the gold, or give him your dearest card, and he keeps it. Spending opens one gate a turn. Fill opens more." Beside End Turn: "Spending opens one gate a turn". On Hard: "Every gate has a toll. Take the hit, pay the money, or give him your best card, and he keeps it." Pointed at: "He wants the best one you begin the turn with: play it, and he takes no other. Spending opens one gate a turn, and Fill opens more."
- **Who:** a man behind the bars with a lantern, not yours to hit. T1 is for nothing. T2 25, and 5 more every turn. Instead you may pay him 12 gold, 6 more each time you do, or the dearest card in your hand, which is his for good.
- **On Hard** he has his eye on one card a turn: the best of the hand you begin it with (the rarest, then the better made, then the dearer, never a favor), marked in your hand from the moment it is drawn. With it played only money stops him. Before that whoever played the good card first paid him with a cheap one, and the last gates cost nothing.
- **Asks:** five gates, any 2 each. What you spend opens one a turn; a Fill opens the next ones too.
- **Pays:** 40 to 50 gold, and 1 of 3 cards already upgraded.
- **Breaks:** thinking health is the only thing you spend.
- **Best:** Block while his blow is small, and money on the turn you need the card he wants; on Regular play the dear card first, and pay with what is left. **Wrong:** gold every time, for a case that pays gold.
- **Cost** three payments, and you choose · Comes as Cash Up Front, Crook's Errand · **Needs** answer (with gold or a card); takes a card
- **Built** 2026-12-22. Four gates and a card back at the end of the act were two rules more than anybody would read, so there are five gates and he keeps it. On Hard: 8 played carefully (7 fights) and a payment or two; blind 11 (8 of 10 fights: in the other two that player gave him a card every turn until he had none).
- **Built** 2026-12-25, his eye on one card on Hard. The same boards before and after, the quick player: twelve strong decks lost 4.8, now 6.8; eleven middling ones lost 2.5, now 3.5; nobody fell. Twenty of the 23 boards came out the same, two paid 25 and 30 more, one 18 less: it is felt where the best card is worth more played than kept, and seldom.

#### 67. Grudge Night
The Anchor, closing time · plate `case/closing_time_at_the_anchor`

*Everyone you ever beat up to close a case has sent somebody.*

- **Says:** "One man for every case you closed with fists. Each has a kid brother. Each takes 1 drink: 10 gold pays 1." Beside End Turn, how many brothers are still to come.
- **Who:** somebody's brother, somebody's cousin, somebody's friend: one man for each ordinary case this run that ended with everybody on the floor, at least 2, at most 8. 40 health, 11 a swing from T2, and they stay down. Five are there at once. **Put one down and his kid brother walks in** where he stood, with half his health and all of his swing. The kids have none.
- **Asks:** *Buy the house a round*, lips or key 10. Each man takes 1 drink: 10 gold pays 1.
- **Pays:** 9 gold a man, and a card.
- **Breaks:** every easy win by fists, all run long. From Act 1 on, a case closed that way says so on its receipt, "Closed with your fists", with the count.
- **Best:** for a thinker, a quiet drink. For a brawler it is the best night of the year, with the bill attached. **Wrong:** take this lead on day 10 at 30 health, with eight on the list.
- **Cost** what you owe · its own pay · **Needs** own rule (a count kept all run); money; pay that counts
- **Built** 2026-12-22. Two a turn until they were all there was the same as nobody: a room cleared as they came in closed the case (1 to 2). With six on the list, on Hard: 11 played carefully (7 fights), 20 looking one turn ahead (4), 10 blind (10), in two or three turns, a third of them by beating everybody.

#### 68. Dead Letter Office
The Main Post Office, sub-basement · plate `case/sorkin_writes_everything_down`

*Whatever you Exhaust comes back to your hand next turn.*

- **Says:** "What you Exhaust comes back to your hand next turn. Each one makes Loom hit 3 harder."
- **Who:** Dedrick Loom, postmaster, 150, *gets up*, 20 from T2 and 3 more for every card that has come back. A Sorter (55, *gets up*), 11 a turn, and another on T4. There is a letter waiting for you, Burn the Letter, so a deck that Exhausts nothing meets the rule too.
- **Asks:** together *Return to sender*, lips or book 6, and *The pigeonhole with your name on it*, key or lens 6.
- **Pays:** 16 to 28 gold and a card.
- **Breaks:** keeping the one-shot card for the last wave. Play it tonight, and tomorrow, and the day after.
- **Best:** Everybody Freeze every other turn, Deduce every single one. **Wrong:** hold it, as always.
- **Cost** 10 · Comes as Walk-in, Lesson, Old File · **Needs** own rule; gets up
- **Built** 2026-12-22. Hard, days 9 to 11, at 20 to 22 and 3 to 4 a card: 16 health played carefully (14 fights), 16 one turn ahead (6), 14 blind (16), in three to four turns, a third to a half with fists. Half the fights cost under 7. One board of the bench, a deck that Exhausts most of what it holds and got it all thrown back at 3 each, died in every row. At 110 health, 10 and 3, it was over in three turns for 2.

#### 69. Five at Table
Madame Zofia's, over the laundry on Cable Street · plate `case/somebodys_been_in_her_room`

*Three of the five are dead, and the dead do the same thing every turn.*

- **Says:** "Three of these five are dead, and the dead do the same thing every turn. Spend any card on one to say so. Wrong costs 15 gold." Beside End Turn: "The dead repeat".
- **Who:** Madame Zofia, a fake whose table has started talking, not yours to hit. A colonel, a widow, a typist, a banker and a priest, 58 each. T1 the lamp is out. From T2 each does one thing: raps the table (9 to you), kicks you under it (5), stares (nothing), weeps (Block to everyone). A dead one does the same every turn. A living one changes, though each may repeat himself once. A man who has shown two things is alive, and stands marked so.
- **Asks:** name the three dead, any card at each. Right, and he is gone for good. Wrong, and an insulted guest walks out with 15 gold, and everybody raps. Hit a dead one and he gets up; hit a living one, and that is a wrong guess.
- **Pays:** 50 gold and a card. Insult nobody, and Zofia owes you one.
- **Rewards:** looking. It is the one fight that is a case.
- **Best:** name a rapper on T4, when the living have given themselves away. **Wrong:** trust the quiet one who has stared twice.
- **Cost** 15 for certainty, less for nerve · its own pay · **Needs** hidden things; answer (a pitch at a person); gets up; favors
- **Built** 2026-12-22. Two lens or lips at a man made it the fight of one deck, so any card will do. On Hard: 16 played carefully (6 fights), 21 one turn ahead (3), 7 blind (10), in four turns, more than half with fists.

#### 70. The League's Free Clinic
A whitewashed cellar in the Narrows · plate `case/wine_cellar`

*They'll sell you an answer for 5 health, three times.*

- **Says:** "She takes 3 pints of you, no more: 5 health puts 1 on a step, then 8, then 11."
- **Who:** Nurse Ivy Marrow at the desk, not yours to hit. Two Orderlies (55, *get up*), 12 each from T2. Two more on T4. The pint and its price stand among the symbols of every open step.
- **Asks:** together *The donors' list*, book or lens 4, *The cold room*, lens or key 4, and *Out the back*, key or boot 4.
- **Pays:** 16 to 28 gold and a card.
- **Breaks:** never paying in health when there is a slower way.
- **Best:** pitch for three turns, then buy the last three for 24 while 48 is on its way. **Wrong:** three pints on T1, before you know how many you need.
- **Cost** 8 to 32, by your own hand · Comes as Rush Job, Evidence · **Needs** own rule; gets up
- **Built** 2026-12-22. Hard, days 9 to 11: with no pint given 9 played carefully (18 fights), 8 one turn ahead, 20 blind (8 each), in three and a half turns. With pints, 25, 24 and 19: the test players always give all three to be out a turn sooner. With no end to the pints, every strong test player bled himself out of the door for 40 to 50 on the second turn, at any price, so she stops at three.

#### 71. Around the Block
Cable Street, ten past three · plate `case/the_paddy_wagon_act1`

*The street starts over every fourth turn, and only the case remembers.*

- **Says:** "You leave with the health you came with. Every third turn the street starts over, all but the case, and every lead is a day older."
- **Who:** four men in gray, 60 each, *get up*. A lap is three turns: on the first they only walk, on the second 5 each, on the third 8 each. Then the street is as it was when you came in: their health, yours, your Habits, your Drunk, every pile, the same five cards in your hand. Each new lap they have 2 more Grit, and every lead on your board is a day older. Three dots count the lap by END TURN.
- **Asks:** together *Which window*, lens or lips 5, *Which door*, boot or key 5, and *What's the number*, book or lens 5. Or all four on the floor at once.
- **Pays:** 32 to 56 gold and a card.
- **Breaks:** looking after your health, and setting up. Neither lasts here.
- **Best:** Block only what would kill you, take the rest on the chin, and dig for symbols: however little is left of you, every card goes on the door, for the health comes back with the case closed as with the lap, and they don't go away. On Hard their last blows land first, so keep enough for those. **Wrong:** play your Habits on the first turn of every lap.
- **Cost** days, not health · Comes as Walk-in, Old File · **Needs** own rule (put the room back)
- **Built** 2026-12-22. Hard, days 9 to 11: 3 health played carefully (14 fights), 2 one turn ahead, 3 blind (8 each), in about four turns, so one lap and a day off every lead. Four in ten closed with fists by the careful one, one in eight blind.

#### 72. Walk Tuesday Home
Under the Kessler Viaduct to the mission door · plate `case/the_jungle_under_the_viaduct`

*They're after Tuesday, and your Block covers him.*

- **Says:** "They only swing at Tuesday, and your Block covers him, not you. Hit one of them, and he swings at you." Beside End Turn: "Your Block covers Tuesday".
- **Who:** Old Tuesday, 40, beside you, his health over his head. A Lamplighter, 58, *gets up*, swings for 13 from T2. One more of them on T3, and one more on T6.
- **Asks:** *Keep walking*, boot or lips 6, then *The mission door*, key or boot 6.
- **Pays:** 10 to 14 gold, a card, and Tuesday owes you one. If he falls you live, there is no pay, and he is gone from the rest of the run and from the last picture.
- **On Hard** whoever shows a swing at Tuesday as the last step fills still lands it, then the case closes.
- **Breaks:** "I can take 10 and close a turn sooner." It isn't you who takes it.
- **Best:** tap each of them, and take it yourself when Block runs short. **Wrong:** race the last two symbols with 30 coming at an old man on 20.
- **Cost** as much of his as you take on yourself · Comes as Neighbor's Trouble · **Needs** a second move; own rule (your Block covers him); gets up
- **Built** 2026-12-22. On Hard: 8 played carefully (2 fights), 11 blind (10), in five turns, always by the steps; nobody died.

#### 73. Ten Cards
A box · its own plate, drawn in code: boards, a crack of light, dirt coming through it

*You wake up in a box with ten cards, and that's all there is.*

- **Says:** "10 cards, no more to draw. In the dark each counts 1 on the lid, and so does 2 energy. He takes a card every turn." Beside End Turn: "A card is 1, and he takes 1".
- **Who:** a man sits on the lid (70). As each of your turns ends he reaches in and takes the card at the right of your hand. Knock him off, and all of them fall back in, free. The top ten cards of your deck are in your hand on T1; what you do not use stays there. The air goes from T2: 8, and 5 more every turn.
- **Asks:** together *The nails* 4, *Get an arm loose* 4 and *Which way is up* 3, of anything: it is too dark to read a card, so each counts 1, whatever it shows. Eleven pushes, ten cards, and he takes one a turn. Only the steps open the lid.
- **Pays:** gold and a card, and of the cards still in your hand when the lid opens, one made better.
- **Breaks:** two symbols on a card, counting on next turn's hand, and leaving energy lying about.
- **Best:** count: two pushed a turn and one bought with what energy is left, and he is knocked off with the cards you can spare. **Wrong:** play it like a hand of five.
- **Cost** 4 · its own pay · **Needs** own rule (no draw, no discard); new pay
- **Built** 2026-12-22. Hard, days 9 to 11: 9 health played carefully (18 fights), 9 one turn ahead, 14 blind (8 each, one lost), in three and a half turns. Before energy counted, a hand played out by T2 left you lying there until the air was gone: one careful player in three died, and one blind one in two. Dark since 2026-12-23: a deck with two symbols on every card had the lid open on T2 or T3 for 3 health. In the dark, on Hard: 7 played carefully, 12 by the habits player, in three turns, and nobody lost.

#### 74. The Funhouse
The House of Mirrors, Lakeside Park, shut for the winter · plate `case/under_crown_hill`, mirrors all round

*As your first turn ends you and he change places: your health for his.*

- **Says:** "As your first turn ends, you change places with him: his health is yours, and yours is his."
- **Who:** the man in the glass, 80, with your face pulled long. T1 he turns the glass round: *Which one is the door* takes the symbols it did not (*answer: lens*). T2 12, T3 16, and round again. A Faceless Guest on T4. As turn 1 ends you trade, once: your health for his. What is over your full health is lost. One lying beaten is worth the health he would stand up with, and stands. All through that turn a chip over the street and one at your own bar show the health you would have. Closed on turn 1, the case gives it as it closes, if it is more than yours.
- **Asks:** together *Which one is the door*, lens or key 6, and *Break the rest*, boot or key 6.
- **Pays:** 16 to 28 gold and a card.
- **Breaks:** hitting a man because he is there. Every point you take off him before the trade is a point you will be missing after it.
- **Best:** go in nearly dead. Keep your hands in your pockets for one turn, trade, and then take him apart with 70 health while he has your 20. **Wrong:** a great first turn. You trade your 65 for his 15.
- **Cost** the only case in Harrow that can cost less than nothing · Comes as Walk-in, Cash Up Front, Old File · **Needs** own rule (the trade); gets up
- **Built** 2026-12-22. Hard, days 9 to 11, from the health the boards had: 11 played carefully (18 fights), 9 one turn ahead, 10 blind (8 each). Gone into at 45: 2, 3, and the blind one came out 5 better. Three in four end with fists, which is the point of him. Since 2026-12-25 they trade once, not every third turn, so nobody stays in a won case for the next one (`staying.md`).

### Act 3's new people

| Who | Look | Voice |
|---|---|---|
| The Hired Mourners | Black crepe, faces a little too smooth, dry handkerchiefs | "So young. So sudden. So prepaid." |
| Judge Amory, Commissioner Haig, Mr. Lindauer, Bishop Carrow | A sheet to the chin, steam, one telling shoe each | "This is a private club." |
| Mr. Pryce | White tie, ivory gavel, very tall and thin | "Do I hear a year?" |
| Mrs. Van Alst and Mr. Thorne | A paddle and a lorgnette; a paddle and an ear plug | "I had one from the Flats before. It didn't last." |
| The Conductor | Brass buttons, no eyes under the cap, a ticket punch | "Tickets, please. Yours is a single." |
| Amos Crale and the Pallbearers | A tape measure round his neck, kindly; men all one height, each with his head pushed over by a box that isn't there | "Forty-two long. Thank you, Mr. Sloane." |
| Matron Edda Pruce | Starched, enormous, one squeaking shoe | "Shh." |
| Valentine Orr | Croupier in white gloves, hair parted with a ruler | "The house thanks the gentleman." |
| The Other Mr. Sloane | Augie, buttoned the other way, smiling | "I'd have read it first." |
| Ezra Lott | Bowler, a string of tags round his neck | "Sign here, and I'm sorry about the stairs." |
| The men of 1889 | A dead lamp on the cap, one empty hand held out, water running over the lip and out of the sleeves | "Is it Friday?" |
| The Sabos | Her in an apron with the bread knife; him, twice | "Joe takes sugar." |
| Guy Merrill | Dinner jacket, wet face, both hands on the stand | "And this one goes out to Mr. Harold Beck." |
| The mannequins | Evening clothes with price tags, shut painted mouths, somebody's real shoes, stopped in the middle of a step | (nothing; one of them is nearer) |
| Lt. Strand (he has a face; he needs a body) | Hat in one hand, cuffs in the other | "Make it easy on both of us, Augie." |
| Caspar Lund | Evening clothes, very sunburned, one suitcase, empty | "I had a lovely time." |
| The two in gray gloves | Tall, patient, the same coat | (they wait for him to finish his drink) |
| The Tollman | A lantern and a hand between iron bars | "Something, sir. It needn't be much." |
| The grudges | Somebody's brother, eight of him | "You remember my brother." |
| Dedrick Loom and the Sorters | Sleeve garters, stamps on his fingertips | "Insufficient." |
| Madame Zofia | A bathrobe under the shawl, the wire still tied to her toe | "I don't do that voice." |
| The five at table | Colonel, widow, typist, banker, priest; five cups, three cold | "Do join hands. Whoever you are." |
| Nurse Ivy Marrow | White cap, red cross, a tray of cookies | "Just a pinch. There. Another?" |
| The men in gray | Four hats, four overcoats, one walk | "Evening." (the same way each time) |
| The man in the glass | Augie, pulled seven feet tall, then exactly Augie | "Your turn." |

---

## 6. The old fights

52 stay. Most of them are plain rooms, and a run needs plain rooms, where a deck can show what it is. What was wrong with them was one shape and one price.

**All of them** play by rules 1 to 8, and:

- **The asks come down.** In Act 2 an ordinary case asks 9 at most, all steps together, as Hard shows it, and no step more than 5. An opening, a midpoint or an elite asks 11 at most. In Act 3 an ordinary case asks 11 at most too, and no step more than 6; Stop the Presses, the last car, the Dead Cart, Two Drunks, the Paddy Wagon and Coffee in the Jungle ask 9. (They asked 11 to 15. Played at 9, every one was closed in about two turns by careful and careless players alike, before anybody they put down could stand up again, for 6 health where 10 was hoped. At 11 it is three turns.)
- **They stop arriving on the same turns.** 41 of 46 ordinary cases send their people on the same turns today.
  - *Somebody comes late,* on T4 or T5, as now: Closing Time at the Anchor, Ninth Street Shakedown, Sorkin Writes Everything Down, The Ragman's Cart, Crates Off the Molly B., Rosa Hears Things, Glass Plates, The New Lamp, The Dead Cart. In the last two the masked gentleman rings for a Lamplighter of his own, so nobody else comes in on T2.
  - *Everybody is here when you walk in,* the biggest of the late ones with them, and nobody comes later: Down in the Wine Cellar, The Shell Game, The Paddy Wagon, Coffee in the Jungle, Dips on the Trolley, The Hill Account, The Numbers Man, The Man in the Rain, The Last Car Up the Hill. In Act 3 that is three people and no more: with four in the room from T1 the Man in the Rain cost 42 played carefully, and with three 6 (and 22 one turn ahead, 11 blind).
  - *Your own step brings them,* one man as each step fills: The Ashworth Study, Chalk on the Water Tower, The Packard on Pier Nine, No Name on the Tag, The Steward's Report, Last Call at the Gilded Bell, The Bag Man, Coffee on the Picket Line, and until 2026-12-23 Stop the Presses. On Hard the Steward's gang boss and his Torpedo come together, as the men walk out, so the survey is read with two of them there.
  - *What you do is in the paper:* Stop the Presses. Two of the League's men are there. As each turn ends an edition comes off the press. Hit anybody, and it says SLOANE RUNS WILD: one more of them comes in, two in all. Hit nobody, and it says NOTHING TO SEE: an open step asks 1 more. *Read the type backwards* (lens or book 3) comes first, then *Ask the foreman* (lips 2) and *Pull the column* (lens or key 3) together. The foreman asked, nothing more is printed. (Built, rule `headline`)
- **"Asks more" goes.** These four trouble the fighter now, and give the thinker something to do:

| Who | Was | Is |
|---|---|---|
| Usher, *Hush* | a step asks 1 more | 14, *answer: lips* |
| Bouncer, *Bar the Door* | a step asks 1 more | 12, *answer: key* |
| Bookkeeper, *Cook the Books* | a step asks 1 more, or beat him | 8, *answer: book* |
| Butler, *Turn Down the Lamps* | a step asks 1 more | he reaches for the bell, *answer: key*, or a Goon comes, one at a time |

- **A man who goes for the case and not for you** (built 2026-12-23). A deck that wins by the steps had nobody to mind. Now, in some rooms of Acts 2 and 3, one man has a move that is about the steps, every third turn, and a card with his symbol pitched at him stops it. So a pitch is wanted in two places. Three rules for the next one: what he does is what that room is about; the symbol he takes is one the open step wants too, or one you would rather play; and if he hits the rest of the time, either his move is a blow as well (12 with it and less between, so that a card stops both and is worth it on a step with little on it), or it comes on turn 1, where nobody swings (`atIt`). And it is seen a turn ahead (`onTheCase`): his next move small and grey behind this turn's, a grey tag on the step, and on both the symbol that stops him. A card with that symbol, aimed at nobody, stops him wherever it is let go on him; a blow let go on him is a blow, and stops him in his slot alone. The gray slot takes the card in the turn he shows the move (core `answer`, `ahead`): it costs the same pitch, the move is struck out there and then, and he Hesitates when its turn comes. So every such move asks something as it is told: a symbol of this hand for him, or for the case, trusting the next hand to hold one. The hand is thrown away each turn, so before this nobody could keep a card for him (nine cases played on Hard, one card kept). Counted 2026-12-24 on Hard with the quick player, six boards of a case, early against the better of waiting for the next hand and letting him: it is worth most at Glass Plates with nothing on the steps yet (+7, +6, +4, +2 health, and -1), and the symbol was better on the case once the step had something on it (-8 there, -5 to -9 at the Raid Wagon, -17 and -27 at the Mayor's Special, where the pitch would have filled a step). So it costs one pitch and no more.

| Room | Who | What he does | His symbol |
|---|---|---|---|
| Crates Off the Molly B. | the Dock Boss, from turn 1 | stacks crates on it: the open step asks 2 more, and he has 8 Block behind them | boot |
| The Raid Wagon | the Dry Squad Sergeant | strikes 2 out of Rosa's story; with that settled he cuffs her to the wagon, 2 more | lips; key |
| Glass Plates | the Man at the Switch | puts the light on: 12, and all that stood on the plate is gone; then on the bearings. Between those he shoves for 4 | boot |
| Benny's Envelope | Benny | pours you a good drink the first time and pays you 25 gold every time after, to go slow: next turn 1 less energy and only 1 card to spend, and he has 5 Grit more for good (3 on Regular). Nearly done with him, take it; behind, tell him no. On Hard his people know your tricks: a card with a symbol you have played this turn already gets a glass thrown at you for 3 as it is done, a wild never (2026-12-25, rule `bought`) | lips |
| The Wire Chief | Cyril Voss | pulls your plug as he rings: 3 off *Your own line* | key |
| The Mayor's Special | Mayor Hale | strikes it from the record: 20, and 3 off the book; with that read he waves the engineer on: 20, and 3 off *Stop the train* | book; key |
| Coffee in the Jungle | the New Man, from turn 1 | answers for Tuesday: 2 more | lips |
| After Hours at Lindauer's | the One in the Doorway | stands in the doorway: 12, and 2 more on the open step; every other turn an arm out, 5 | lens |
| The Funhouse | the Man in the Glass, from turn 1 | turns the glass round: the door takes the symbols it did not | lens |
| The Undertaker | Amos Crale, from turn 1 | nails the box shut: 2 more | key |
| The Ashworth House | Ashworth | shuts a window: 10, and 3 off *Open the windows* | lips |

**Cut, 11.** Each was an Act 1 scene with a later act's people in it. Act 2: Rye Under the Bread, Rye on the Trolley, The Wake at the Anchor, The Raid Wagon, The Pit Mouth. Act 3: The Shell Game, Rats in the Coal Cellar, A Truck Off Pier Nine, Two Drunks Swinging, The Paddy Wagon, Coffee in the Jungle. The Act 1 originals stay, and no story flag hangs on any of the 11. Act 3's six are out of the deal (2026-12-22): they are what you walk into on the beat with the board empty, and at no other time. The Dead Cart and The Last Car Up the Hill came into the act's pool in their place.

**A line of its own.** Fourteen that shared a question get one change each.

| Fight | Its line | The change |
|---|---|---|
| Night Court | *The desk sergeant is watching.* | You can't lay a hand on the Nightbird until *June's story* fills. Before, she went down on T1, and the case was over. (Built, rule `under_his_eye`. She was to sit up in the gallery, and the courtroom has none) |
| Down in the Wine Cellar | *The rats are eating your candle.* | Three rats, the drain's 1 or 2 a turn as he wrote them, and a Goon. The candle is 6: each rat standing as your turn ends eats 1. With it gone, every rat bites twice. (Built, rule `the_candle`, in place of a candle that went out as T4 started: that was a clock, and nothing you did moved it) |
| The Ashworth Study | *The butler only wants the bell.* | He never swings. Every second turn, the first of them turn 2, he reaches for it, *answer: key*, or a Goon comes, two at most. *Search the study* asks 5 and brings the driver, the cabinet asks 3. (Built) |
| The Packard on Pier Nine | *The tide's coming in.* | It empties 1 circle of *The crates* at the end of any turn you spend nothing on it. The padlock brings the driver, the crates one more. (Built, rule `the_tide`) |
| No Name on the Tag | *What they took off him is in their sacks.* | Each Ragpicker you beat fills 1 on the open step. *Who he was* asks 5. All of them on the floor and no name to him pays 3 to 7 gold and no card, and he is buried as Number Eleven. (Built, rule `the_sacks`) |
| Dips on the Trolley | *They're after your wallet.* | What you don't block costs 2 gold a point, and health only when the gold is gone. The number at your heart is then in gold. (Built, rule `the_wallet`. At 1 gold a point it cost a player 6 gold, and nobody would have looked up) |
| The Shell Game | *His take is your pay.* | 36 gold when you sit down, 6 less each turn, and a card. The beat cop is there from the start. (Built, rule `the_take`) |
| The Paddy Wagon | *Two bulls with their hands out.* | Each bull's swing takes 8 gold as an answer. The wagon cop starts with his club up, so that one of the two swings every turn. (Built: the Bull on the Take and the Wagon Cop) |
| Rats in the Coal Cellar | *They bite for as many as they are.* | A rat bites for as many rats as there are: four of them for 16 a turn, two for 4. One more comes up the chute every turn until you block it, four at most, and a squatter has the warm corner from the start. (Built, rule `the_pack`. At 3 a bite the rats could be left alone and the squatter put down first, and nothing in it was told) |
| A Truck Off Pier Nine | *There was rye under the bread.* | The water costs 8 on turn 2, 12, 16, on up, and Block stops it. Each symbol no step takes fishes a bottle out: 3 gold, eight in all. So on the turn you could be up the ladder you can stay in for more. (Built, rule `the_bottles`. The water alone, at 6, 9, 12, was a sum: nobody would have told it) |
| Smoke Over Tar Street | *The smoke is on your draw until you let it out.* | You draw 4, then 3, then 2, until *The jammed door* goes; from then on all you ever did. The fire hits for 4, and 8 from the moment the door is open. The door asks 2. Her door is the case: nobody's fall closes it, and no kind of lead brings a man into it. She calls from behind the door as he comes up the stairs. (Built 2026-12-22, rule `the_smoke`. At 6 and 10 on the old draw it was a sum: Block, or don't) |
| Coffee in the Jungle | *Pour a man a cup and he sits down.* | Three men and the new one, who has the coffee and won't share it. A lips card spent on a man you haven't hit sits him down for good, and the new man gains 3 Grit for each. One you have hit takes none, and swings 4 harder. *Ask Tuesday about him* asks 5. All three sitting, nobody stands by him, and he comes clean. He passes you his bottle on turn 1, and a Sneaky Pete is a lips. (Built, rule `the_coffee`) |
| Chalk on the Water Tower | *He remembers better with a drink in him.* | 6 gold, once a turn, is 1 on *The chalk mark*, which asks 5; and he sings on it, and a yard man comes running, three standing at most. (Built, rule `he_sings`. At 1 Grit a song nobody minded; with a mark of 6 it cost 9) |
| The Numbers Man | *He's full of nickels.* | He has 90 health and does you little harm: 4 gold falls out of him for each 10 damage, up to 40, and he is out of the door as T4 ends. His muscle, the lookout and the beat cop are what hurts. (Built, rule `nickels`) |
| The Bag Man | *Three men, three bags, and one has the money.* | Drop the wrong man, and the right one shows himself and leaves at the end of next turn. *Find the right bag* shows you which, and brings a Bouncer. With the money it pays 34 to 44 gold, without it 6 to 10. (Built, rule `bags`) |
| Coffee on the Picket Line | *Five cups in the pot.* | One a turn, and it stays in your hand until you use it: drink it (1 energy), or spend it (5 Block). A turn that hurts you spills one. Three left at the close is a hot tip. (Built, rule `pot`. While a cup healed 3, everybody left better off than he came) |
| The Dead Cart | *The League pays by the body.* | While the driver is up, whoever you put down goes on his cart: gone for good, and 10 gold to you. Putting the driver down is a step done, and the end of the money. **They get off again:** while he is up, one of the dead climbs down at the end of every turn, a Passenger (30), four aboard, and you are paid for putting him back. (Built 2026-12-22, rule `cart`, in place of a cart that reached the gate on T6: that was a clock, and it punished whoever was slow) |
| Crates Off the Molly B. | *The crane never stops.* | A crate comes off the hook as each of your turns ends, 12 to whoever it is over: the nearest of them first, then along the row, then you, and round again. Each step you fill swings it one further, so you choose who is under it. Beat whoever it is over, and it is over the nearest of the rest. (Built 2026-12-23, rule `crane`) |
| Rosa Hears Things | *The drinks are on you.* | As each of your turns ends every man on his feet has a drink on you: 2 gold, and 1 on the case, for a man with a drink in him talks. No gold, no drink; and one on the floor doesn't drink. The steps ask 4, 5 and 5. (Built 2026-12-22, rule `rounds`) |
| Down Number Nine | *They're Nell's men.* | Each step you fill brings one more of the deep shift out of the dark, three in all, and the cage asks 1 for each man on his feet. Each of them on his feet when it goes up is 2 more max health. The one you put down stays there. A turn in which you fill none brings one as it ends. Whoever comes with a wave is nobody of Nell's. (Built 2026-12-22, rule `cage`; a man for each step, and the last wave's two nobody of hers, 2026-12-25) |
| The Last Car Up the Hill | *The marked man's hat.* | Every turn he pushes the Chalked Hat into your hand. Put it on somebody (2 energy), and the others are on him that moment, on turn 1 as well, and have no swing left for you. Spend it, and it fills nothing. Keep it, and they are all the angrier: 2 Grit each, and you are Shaken. The hymn-singer, an Usher and a Lamplighter are on the car when you get on. (Built 2026-12-22, rule `hat`) |
| The Civic Improvement Ball | *The mirror is a turn late.* | The first card you play each turn stands in the glass, and at the end of the next one it is played at you: its hits land on you, and its Block covers them. So play something small first. It stops once you have backed away from the mirror. (Built 2026-12-22, rule `mirror`) |
| The Reading Room | *They've come to burn the books.* | While a Lamplighter is up the cheapest card you keep burns at the end of every turn, and is back when the case is closed. Keep none, and one of Dot's three books burns, 10 gold each. A Hangover won't take. It pays a card out of your deck too. On Hard one card is all it wants: every other you keep costs you 8 as your turn ends, and Block takes it. (Built 2026-12-22, rule `fire`; the 8 since 2026-12-24. Since then too, on Hard, whoever comes in later only comes in, and those who came on turn 2 come on turn 3) |

**What Act 1's old cases cost now** (built 2026-12-22; Hard, days 2 to 11, 12 to 14 fights a row, 8 where a hard case; health lost, with the old number in brackets where it was measured). Most close in three to four turns, by their steps two times in three or more.

| Case | Blind | Careful | The owner's cards, played carefully |
|---|---|---|---|
| Down in the Wine Cellar | 2.9 (4.1) | 3.4 (2.1) | 5.5 (4.8) |
| The Ashworth Study | 3.1 (2.7) | 2.0 | 5.1 (0.7) |
| Chalk on the Water Tower | 5.9 (6.5) | 3.7 (3.2) | 3.5 (3.0) |
| The Packard on Pier Nine | 7.5 (2.1) | 3.3 | 6.3 |
| No Name on the Tag | 5.1 (5.8) | 1.9 | 3.3 |
| Night Court | 4.3 (2.3) | 2.2 | 0.9 |
| The Shell Game | 4.6 (3.7) | 3.5 (2.8) | 2.9 (2.1) |
| Rats in the Coal Cellar | 6.2 (6.4) | 3.7 (1.2) | 2.7 (1.4) |
| A Truck Off Pier Nine | 5.5 (3.4) | 5.7 (2.6) | 5.9 |
| The Paddy Wagon | 8.8 and 7 gold (1.6) | 3.1 and 12 gold (1.1) | 2.5 and 11 gold (2.6) |
| Coffee in the Jungle | 9.6 (7.2) | 1.2 (2.5) | 3.3 (2.7) |
| Dips on the Trolley | 3.9 and 15 gold (12.2) | 0.1 and 10 gold | 0.1 and 9 gold (5.4) |
| Smoke Over Tar Street | 5.0 (5.0) | 4.0 (4.5) | 4.3 (4.0) |
| Big Sal | 14.0 | 4.4 | 5.6 |
| The Peacoat | 13.6 | 10.6 | 4.2 |
| The Professor | 16.0, one in fourteen lost | 9.9 | 6.8 |

The three elites were counted again, 14 fights a row, once a case ended with its man. The Water Tower, Coffee, the Truck and Tar Street are 40 fights a row on boards of days 2 to 11, before their new rules and after (Coffee costs its 5 careful and 9 blind on days 2 to 5, and a strong deck nothing); so is He Can't Talk (section 5).

Glass Plates, cracked, also pays a favor (Emil Ostrow, section 8; built). Act 2's five cut cases are out of the deal too (2026-12-22): the beat with the board empty, and no other time. The three that stayed are in the act's pool. The Man in the Rain is the best fight in Act 3 today: touch nothing but the numbers above. Hale at Sluice Gate Nine keeps his fight, and so does the Ragman, with two things more: any symbol goes on him once the rest of his case is full (rule 4), so he has 264 health on Hard; and his interest grows. In the Loft and on the Roofs it is 2 Grit on T4, 3 on T5, 4 on T6, and in the Vault, where he comes later, 2 on T6 and on up. *From turn 4 he charges interest: 2 Grit, and 1 more every turn.* A deck that has him down by T5 pays next to nothing of it.

**The Ashworth House hits back.** *The house hits you every turn, 4 harder each time* (7 on Hard, since 2026-12-23): 8 on turn 2, 12 on turn 3, on up, before the glass and behind it, in place of the 7 and 4 Bleeding every other turn. It was the cheapest of the three last cases (0 to 4 health for a careful deck, 20 blind), and with everybody beaten nothing in it hurt, so the last step could wait for ever. Now, on Hard, days 9 to 11: 14 played carefully (9 fights), 23 by the middle player (14), 38 blind (14, three of them lost), in five to seven turns.

**The old elites.** Every elite breaks one habit, and no two the same one. The lead says it in a line ("Leave him alone and he counts your money").

| Elite | The habit | The change |
|---|---|---|
| Big Sal | Stalling | He counts your money only on a turn you didn't hit him: 10 Block and 4 Grit. Hit, he swings for 13. (Built, with the second move) |
| The Peacoat | Letting the small hits through | Each hit of his that draws blood gives him 1 Grit. He no longer gains it by laughing. (Built, rule `draws_blood`) |
| The Professor | Going straight for the big man | He takes half while one of his boys is standing. (Built, rule `behind_his_boys`) With Stanley talked out he calls no more boys and raps your knuckles instead, and any symbol goes on him, boy or no boy (rule 4), so he has 100 health, 110 on Hard |
| Leland Coyle | Fists first, reading later | On any turn you put nothing on *The pages*, one more burns: it asks 1 more, up to 3. Not on the turn they come into reach. (Built, rule `burning`) |
| Gus the Bricklayer | Ignoring what isn't aimed at you | None: the pour does it |
| Benny Lusk | Taking what is free | None: the Bourbon does it |
| Graves | Beating whoever comes out, and never breaking the mirror | None beyond rule 6 |
| Honoria Vail | Leaving the small voices for last | None: they give everybody Grit |
| The County Recorder | Living off the next draw | Block the book: a Chalked Palm goes on top of it only if that blow gets through |

With the 13 new ones: swinging every turn (Ma Mulcahy), leaving the big card for later (Farrow), one man at a time (the Dolans), all the Block you can get (Victor), many small hits (Dace), hitting everybody (Pike), wide cards for a Hunch (Rooke), one symbol (Voss), clearing the room (Crale), playing every card (the Quiet House), scrying only to throw away (Orr), nothing but big attacks (the Other Mr. Sloane), leaning on relics (Lott). 22 elites, 22 habits.

---

## 7. Leads

Every lead to an ordinary case is one of ten kinds, and the kind is a stamp on its picture and one line under what was said. It prints what it pays, what it risks and what it changes before you take it, and the kind's name stands under its pin on the map. **The board shows no two of a kind while a lead has another to come as.** Each case lists the kinds it can come as, and is dealt one of them as it reaches the board, so the same case can be a Quiet Job in one run and an Old File in the next.

A case's own **Pays** line is what it pays as a Walk-in. Another kind puts its own gold and cards in place of those. Anything else a case gives (an exhibit, a favor, an upgrade) comes whatever the kind. A case marked *its own pay* is printed with that pay, and counts as a kind of its own.

**Built** 2026-12-22 (content-noir/src/jobs.ts, and act1/jobs.ts to act3/jobs.ts for what each case comes as; core run/jobs.ts deals them). The act's own story leads (the opening, the midpoint, a lead with two ways to go) carry no stamp. On Hard an Old File is gone a day sooner, as every lead is.

| Gold | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Ordinary case | 12 to 20 | 14 to 24 | 16 to 28 |
| Elite | 28 to 40 | 30 to 44 | 34 to 50 |
| Boss | 90 to 110 | 90 to 110 | |
| Optional step | 5 to 10 | 6 to 12 | 8 to 14 |

#### Walk-in
*Somebody climbs the stairs with a story.*
- **Pays:** the gold above and 1 of 3 cards. **Risks:** nothing. **Changes:** nothing. Goes cold by itself.
- **Best:** for a deck still short of its card. **Wrong:** with a deck that is full, out of habit.

#### Cash Up Front
*The money is on the desk before he has sat down.*
- **Pays:** 26 to 38 gold in Act 1, 32 to 46, 38 to 56, the moment you take it. No card. **Risks:** the client lied. One more man than the lead shows, in the last arrival. **Changes:** nothing.
- **Best:** the day before the Fence, with something in its window. **Wrong:** at 20 health, because it is a lot of money.

#### Quiet Job
*A client who can't have a scene.*
- **Pays:** twice the gold and two picks of 3 cards, if nobody is beaten down. If anybody is, nothing. **Risks:** the whole fee. **Changes:** nothing.
- **Best:** for a deck that asks, Shakes and blocks. **Wrong:** for a brawler who means to behave.

#### Rush Job
*She has a train at midnight.*
- **Pays:** the gold and two picks if you close by the end of T3 (T4 in Acts 2 and 3, whose cases ask more). Else 10 gold. **Risks:** the hits you would have blocked. **Changes:** nothing.
- **Best:** for a deck that starts fast. **Wrong:** 20 health spent to save a second pick.

#### Neighbor's Trouble
*Somebody who has no money, and says so first.*
- **Pays:** 5 to 8 gold, no card, and one thing in kind, printed on the lead: a bed (a Rest, no day used), mending (upgrade a card) or Sunday dinner (4 max health). **Risks:** one more person on the other side. **Changes:** who stands behind you at the end.
- **Best:** when the gold you have can wait. **Wrong:** walking past all of them, and finding out in Courtroom One.

#### Evidence
*Doc, Dot, Old Tuesday, or a dead man's pocket.*
- **Pays:** 5 to 10 gold and an exhibit, named on the lead: Doc's copies, Old Tuesday's chalk map or a dead man's receipt, each once a run. No card. **Risks:** you are no stronger tomorrow than tonight. **Changes:** the last boss.
- **Best:** two or three a run, one of them early. **Wrong:** never taking one, because it pays nothing today.

#### Crook's Errand
*Big Sal, Benny, Laszlo, Lund. "It's only a parcel, Augie."*
- **Pays:** 45 to 60 gold in Act 1, 55 to 70, 65 to 85. No card. **Risks:** nothing tonight. **Changes:** one of his men stands in this act's boss fight from the start (a Mugger, a Torpedo, an Usher). One an act.
- **Best:** early in the act, for a thing you have already picked out at the Fence. **Wrong:** the day before the boss, with nowhere left to spend it.

#### Old File
*It has been in the drawer, and it gets better and worse in there.*
- **Pays:** a card, 10 gold, and 10 more for each day it has waited. **Risks:** one more man for every two days. **Changes:** nothing. On the fifth day it is gone.
- **Best:** on its third or fourth day. **Wrong:** one more day than it had.

#### A Lesson
*Somebody better than you wants to see it done properly.*
- **Pays:** 8 to 12 gold, no new card, and one card of yours upgraded for good, the one you pick. **Risks:** none of its own. **Changes:** that card.
- **Best:** with one card your deck lives on. **Wrong:** when the deck wants a new card more.

#### A Grudge
*He wants you, and the lead says what about you he can't stand.*
- **Pays:** 1 of 2 relics, 1 of 5 cards, and an elite's gold. **Risks:** the hardest case of its week, aimed at one habit. **Changes:** your deck. Left alone it sours, as now.
- **Best:** the one whose line isn't about you. **Wrong:** the one whose line is, two days early, for the relic.

**Three ways to sit on the board.** Any kind can come with one of these.
- **Tonight only.** One day, and half again the gold.
- **Two at once.** Two leads joined by a line. Follow one, and the other goes cold tonight, and both cards say so. An act's two openings come this way (built); an ordinary pair is not made yet.
- **A chain.** Three links, each open one day. The first two pay gold and nothing else. The third pays a relic too. The Water Tower's chain becomes a decision.

**What each case comes as.** A case not here has its own pay, or comes unstamped.

| Kind | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Walk-in | Closing Time at the Anchor, Ninth Street Shakedown, Sorkin Writes Everything Down, The Ragman's Cart, Dips on the Trolley, Two Drunks Swinging, Visiting Hours | Glass Plates, Last Call at the Gilded Bell, The Powder Shed, The Breakwater Light, Knock Three Times, Going Up | The New Lamp, Two Drunks Swinging, After Hours at Lindauer's, Dead Letter Office, Around the Block, The Funhouse |
| Cash Up Front | Closing Time at the Anchor, The Packard on Pier Nine, A Truck Off Pier Nine | Crates Off the Molly B., The Bag Man, Rye on the Trolley, The Powder Shed, The Breakwater Light | Stop the Presses, A Truck Off Pier Nine, After Hours at Lindauer's, The Funhouse |
| Quiet Job | Two Drunks Swinging, The Ashworth Study, The Paddy Wagon, The Ice House, Visiting Hours | The Steward's Report, Rosa Hears Things, The Hill Account, The Raid Wagon, Going Up | The Last Car Up the Hill, Two Drunks Swinging, The Paddy Wagon |
| Rush Job | The Packard on Pier Nine, A Truck Off Pier Nine, Down in the Wine Cellar, Cuffed to the Witness | Crates Off the Molly B., The Raid Wagon, Rye Under the Bread, The Powder Shed | Stop the Presses, A Truck Off Pier Nine, The League's Free Clinic |
| Neighbor's Trouble | Ninth Street Shakedown | Coffee on the Picket Line, Glass Plates, Rye Under the Bread, The Wake at the Anchor, One of Each | The New Lamp, The Dead Cart, Rats in the Coal Cellar |
| Evidence | The Ashworth Study, Chalk on the Water Tower, Coffee in the Jungle, The Ice House, Cuffed to the Witness | The Steward's Report, The Hill Account | Coffee in the Jungle, The League's Free Clinic |
| Crook's Errand | Sorkin Writes Everything Down, The Packard on Pier Nine | The Bag Man, Rosa Hears Things, The Breakwater Light, Knock Three Times | The Last Car Up the Hill, The Paddy Wagon |
| Old File | The Ragman's Cart, Chalk on the Water Tower, The Ice House, Nobody Touches Him | Coffee on the Picket Line, The Pit Mouth | The Dead Cart, The Man in the Rain, After Hours at Lindauer's, Dead Letter Office, Around the Block, The Funhouse |
| A Lesson | Dips on the Trolley, Rats in the Coal Cellar, Coffee in the Jungle, Nobody Touches Him | Last Call at the Gilded Bell, The Wake at the Anchor, The Pit Mouth, Rye on the Trolley, Knock Three Times, One of Each | The Man in the Rain, Rats in the Coal Cellar, Coffee in the Jungle, Dead Letter Office |
| A Grudge | every hard case | every hard case | every hard case |

**On the board:** 43 cases in Act 1, 36 in Act 2, 33 in Act 3.

---

## 8. Favors, exhibits and lit windows

What you did for people, what you can prove, and what you let him have. All three are counted at the last boss.

**Favors.** Somebody owes you one. You carry three. A fourth pushes one out, and you pick which. *Tonight* is once, at any time on your turn, for no energy. A click only looks at it, as with a card: you throw it to use it. *Spent* is the symbol a case gets of them three times over, when they go in with the turn's cards in place of one.

| Who | Earned at | Tonight | Spent |
|---|---|---|---|
| Kid Donnelly | Down in the Third | Hits one person for 30 in Act 1, 45, 60. He never misses | boot |
| Mr. Plumb | Two Undertakers | Takes away one person, no elite and no boss, with 20 health or less in Act 1, 30, 40; or anyone lying down, for good | lens |
| Sparrow Quinn | The Man on the Flagpole | Scry 8, then draw 2 | lens |
| Mrs. Abernathy | Mrs. Abernathy Goes In | 12 to everybody, 24 if you are Drunk 1 or more | book |
| Jimmy Zelenko | The Old Man's Last Box | Fills 3 on any step | key |
| Captain Toomey | Lot Thirty-One, Dot's files | Gets you out. The fight ends and pays nothing. Not at a boss | key |
| Local 12 | Bread over the Wall | 20 Block, and 20 more at the start of your next turn | boot |
| Emil Ostrow | Glass Plates | Flash powder: nobody acts this turn | lens |
| Judge Birdsall | The Judge's Private Bottle | A step takes any symbol for the rest of the fight: the one you put first, else the one that asks the most | book |
| Mrs. Sabo | The Wrong Husband | Heals 20 | lips |
| Madame Zofia | Five at Table | Any card from your discard pile, or an Exhausted one, to your hand, free | lips |
| Caspar Lund | The Client Wants to Go | Pays for one thing at the Fence, any price | book |
| Lt. Strand | Strand at My Door | Arrests one person who is no elite and no boss | any |
| Big Sal | Big Sal on the Landing | 50 Block | boot |

- **On the screen** they are calling cards in the left margin of the fight, named, with OWE YOU ONE over them. A press raises the man's card with what he does; a drag, or a press on somebody, throws it. Between fights they lie on the run's bar. The first two still to be made are Madame Zofia's (a pick out of a pile) and Caspar Lund's (the Fence).
- **On any case** a favor can be spent like a card: it takes one of the turn's places, puts in three of its symbol, and is gone. So it swears a whole witness in the Courtroom, says a whole name on the Incline and fills most of a rite at the Ashworth House, with no rule of its own for any of them.
- **What it asks you:** Emil's flash in Act 2, when you are at 11 health, or a window dark in Act 3.

**Exhibits.** The burial slip, Sid's testimony, the letters, the black glass, the pay book, and the ones the game already has. Each fills 1 of *Serve the papers* at any Act 3 opening (up to 3), 1 of *Tell him* on your landing, and 1 of their own witness in the Courtroom. **Kit pieces** do what they do now, and fill 1 of the witness of their symbol.

**Signed Statements.** Each one still in your deck makes the last boss's biggest step ask 1 more.

**Lit windows.** Whoever you gave him stands with him at the last case, whichever it is, so you can see what you did. Tell the lamp about Sal and Big Sal is there in a mask (built 2026-12-22: 60 health, he hits for 12, and he comes in as the others do). Let them take Caspar Lund and he is there the same way. Drinking the tonic is still to be made.

A run that only ever took the money arrives with a full purse, every window lit, and nobody at the door.

---

## 9. Events

An event is a caller, not a day. On the mornings of days 3 and 8, before you pick a lead, somebody is in the chair. The morning after a boss is always the same caller, and opens the act. A run sees 8 of the 24, dealt from the ones the last run did not see. No event uses a day unless it says so. Every one of them has at least two answers I would sit and think about.

**Built** 2026-12-22 (core run/callers.ts; an act's own in `actN/callers.ts`, listed in the pack as `callers`). He stands in your office with his three answers, each with what it costs, what it brings and what comes of it another day; one you can't pay for stands there shut. What an answer brings back is a caller too: `on` gives his act and day, and `answered` the answer that sends him. A caller with `on` and no `answered` comes on that day whatever you did, as the morning after a boss does. Prices and gifts are a short list (core `CallerPrice`, `CallerGift`): add to it only what a second caller will use.

How often each is worth it is for play to say. Act 1 on Hard with the callers in, health a case costs:

| Player | Runs | Through Act 1 | Ordinary | Hard case | Boss |
|---|---|---|---|---|---|
| Blind | 100 | 53 (53 without callers) | 6.6 (7.7 without) | 21.2 | 23.0 |
| Careful hands on a person's habits | 1 whole, 38 fights | 1 | 3.9 | 5.1 | 9 (1 fight) |
| Careful | 6 | 6 | 3.7 | 3.9 | 6.7 |

The last two rows are short: too few fights to set a number by. Of four blind runs that borrowed 120 from Big Sal and reached day 6 of Act 2, none had the 170.

### At the door

**Built** 2026-12-22 (core run/door.ts; who comes, content-noir `door.ts`). Money used to meet a player only on a day off, and there the desk is the better place, so a run ended with 400 to 600 gold nobody had missed. Now, on a morning no caller sits in the chair, somebody stands at the office door with one thing under his coat, today only, at half as much again as the shop asks (the Stevedore at three quarters of it: his fell off the boat). He stands in the door's pane, and on a tag under him is the thing itself, small, with its price. A press opens what he has, a second buys it. He costs no day and waits for no answer. Nobody comes twice in an act, and nobody comes with a thing you have no use for (no doctor for a healthy man, no upgrade for a finished deck).

| Who | What | Gold |
|---|---|---|
| Sid Pomeroy | A card of the kind most of your deck is, upgraded | 75, 112 or 225 by rarity |
| The Stevedore | A relic | 112, 187 or 225 by rarity |
| Madame Zofia | One of three rare cards, upgraded | 240 |
| Kid Donnelly | Every Jab and every Duck upgraded | 180 |
| Emil Ostrow (Acts 1 and 3) | A second copy of a card you hold | 100 |
| The Super | Takes a card out of your deck | 112, and more after each |
| Local 12 | Owes you one | 100 |
| The Landlady | 10 max health | 90 |
| The Doc | All your health back, when you are at 60% or less | 100 |
| The Night Man | Upgrades a card | 90 |
| The telegram boy | Every lead waits a day longer | 60 |

**The shop's own shelf:** the Fence keeps one boss relic under the counter, at 350. Bosses leave them, and a few can come sooner ([pairs.md](pairs.md), "Where the halves are met"). That is the thing worth a day off when the pocket is full.

**Measured** on Hard, 10 whole runs each on the same seeds, without the door and the counter and with them:

| Player | Won | Reached Act 3 | Bought at the door, Acts 1, 2, 3 | Gold left at the end |
|---|---|---|---|---|
| Careful | 3, then 5 | 3, then 6 | 0.6, 0.9, 1.2 | 198, then 102 |
| His habits | 5, then 5 | 8, then 7 | 0.8, 1.1, 0.9 | 110, then 110 |

Two more won in 20 is inside chance. These two earn 180 to 330 an act and take their money to the shop on one or two days off, so there is less left for the door. A player who never shops buys 1.5, 2.4 and 3.3 things there and ends with 120 (30 runs whose fights were won at once, for the money alone). A relic at 375 and the one under the counter at 350 were each bought once in these 20 runs: they are for somebody who earns 450 and saves.

**The prices, again** (2026-12-22, from the players' 31 whole runs on 03dfd675b): the money was there on one morning in four or five, and then it was spent more often than not (77 of 135). Three were hardly ever within reach: the Stevedore on one morning of 55, Ostrow on 2 of 35, the Landlady on 6 of 68. So the Stevedore asks half of what he did (225, 375 or 450), Ostrow 100 for 130, the Landlady 90 for 120.

### Act 1

#### The Sealed Letter
A boy from Western Union. *"Not to be opened before the Long Night. That's all it says, mister."*
- **Keep it shut:** a dead card in your deck. On Act 3's first morning it opens: 1 of 3 rare cards, upgraded, and the letter is gone. Throw it out before then and it never does.
- **Open it now:** 1 of 3 cards, upgraded.
- **Sell it at the pawnshop:** 45 gold.
- **The doubt:** a dead card through two bosses. **Wrong:** selling it on day 3 to buy a common you will throw out later.

#### Sorkin's Window
He slides the glass up. *"I never heard of anybody. What have you got?"* He comes only if you own a relic, and it is the last one you got that he wants.
- **Pawn it:** 90 gold.
- **Leave it on a ticket:** no money, and no relic. On Act 3's first morning the ticket is worth 1 of 3 boss relics.
- **Just look in the window:** 10 gold you find on the sill.
- **The doubt:** two acts without it. **Wrong:** 90 gold for the relic your deck is built on.

#### The Barber on Ninth
Carmine, a razor he talks with. *"Little off the top? Trust me. Nobody trusts me."*
- **A trim, and you say where, 40 gold:** remove a card you pick.
- **"Whatever you think":** free. The oldest card in your deck goes, and the newest; he names them.
- **Just a shave:** heal 6.
- **The doubt:** the oldest is a card you want rid of and the newest is one you chose. **Wrong:** letting him, the morning after the best card you have found. (Two cards at random, seen when the chair turned round, were a coin to toss and nothing to think about.)

#### Rosa Wants a Partner
The Gilded Bell needs a roof. *"You'd own a piece of the noise, honey."*
- **Go in with her, 60 gold:** in Act 2 she gives you 30 back. In Act 3 the place pays 140 gold and 1 of 2 relics.
- **Lend her a little, 20 gold:** 45 back in Act 2.
- **"Another time":** heal 6.
- **The doubt:** 60 gold is a card, today. **Wrong:** the 60 when that card was the one you needed.

#### Friday Money
The desk sergeant has kept an envelope since your captain's trial. It has your name on it. *"Every Friday, Augie. I never knew what to do with yours."*
- **Take the envelope:** 80 gold, and a Signed Statement in your deck.
- **Give it back to a family that paid it:** a stranger owes you one, a favor at random.
- **Burn it on his desk:** upgrade a card.
- **The doubt:** it is the most anybody will give you in Act 1. **Wrong:** this and the Captain's pen in the same act. That is two papers with your name on them at the last boss.

#### Irma Krantz, Tattoos
*"Hold still. This one's forever."*
- **A matching pair, 5 max health:** a second copy of a card.
- **Cover up an old one, 3 max health:** remove a card.
- **Just the anchor, 25 gold:** 4 more max health.
- **"I faint at needles":** heal 6.
- **The doubt:** which card you will still want two of on day 36. **Wrong:** the best one in the deck today. (A card that is always in your first hand, and one that blocks 5 more, each wanted a rule of its own that nothing on the screen would have said again.)

#### Feld's Shelf
The cobbler has forty pairs that nobody came back for. *"Take. They only look at me."*
- **Take a pair, 6 max health:** 1 of 2 relics.
- **Pay for three pairs and hear the names, 40 gold:** heal 6, and an exhibit for the Ball.
- **Stay for tea:** heal 8.
- **The doubt:** the relic is there today, and so is every fight you go into with 6 less. **Wrong:** the pair, at the bottom of your health.

#### Big Sal's Terms
*"I like you, Sloane. I like everybody who pays."* He comes only if you have not beaten him this run.
- **The thick envelope:** 120 gold. On day 6 of Act 2 he wants 170; without it, one of his men (a Torpedo) is in that act's boss fight.
- **The thin one:** 50 gold, and he wants 65.
- **"No, sir":** heal 6.
- **The doubt:** 120 gold on day 3 is a different run. **Wrong:** 120 with nothing at the Fence worth buying.

### Act 2

Built 2026-12-22 (`content-noir/src/act2/callers.ts`). What an answer leaves with you for a case or two is a thing on the run's bar that says what it does and goes by itself; one for your next hard case or boss waits for that one, and is not used up before it.

#### Dot at Your Desk (day 1)
Dot at his desk behind a pile of papers, rain on the window.
- **Sleep till noon:** heal fully.
- **Let Dot go through the files:** one of five people owes you one; the answer says who, and what he does.
- **Answer the telephone:** your next case pays twice the gold, and has one more man in it, a cop on the take.
- **The doubt:** you have never had a morning off. **Wrong:** answering at half health because it is ringing.

#### Doc's Table
The morgue, a clean sheet. *"Sit. Not there."* He comes when you are under half health.
- **"Sew it up properly":** heal 30, and a day is gone.
- **"Something for the pain":** heal 30 now, and a second Hangover in your deck for good.
- **"Tell me about the drowned men":** nothing for you. In Act 3 the Reading Room starts with *Find the missing men* 2 full, and Lot Thirty-One, which half the runs have in its place, with *The first page of the roll* 2 full.
- **The doubt:** you are at 25 health, and he is telling you something. **Wrong:** the needle, for a deck that already draws badly.

#### Somebody Else's Coat
The girl at the Gilded Bell. *"One of these is yours, honey. I'm only going to turn around once."*
- **The left pocket:** pick a relic of two. Its owner, a Torpedo, is at your next case.
- **The right pocket:** 45 gold.
- **Hang it up:** pick a card.
- **The doubt:** you can feel which one is heavy. **Wrong:** the relic, the day before a hard case.

#### The Strike Fund
The shift boss's hat goes round, and stops in front of you. *"Whatever you can stand, Sloane. The hat's been round twice."*
- **Put in fifty:** at your next two bosses, this act's and the last, everybody there loses 25 health as the case starts.
- **Put in a day on the line:** Local 12 owes you one, and heal 10. A day is gone.
- **Keep your lunch money:** heal 6.
- **The doubt:** fifty buys you nothing you can use today. **Wrong:** lunch, for that reason.

#### Miss Toole Proposes a Trade
She has your deck fanned out on your own desk. *"That one, Sloane. You don't know how to use it."* She means your best.
- **Give it to her:** pick a relic of three.
- **"Cut you for it":** one of your cards at random, for a rarer one of three.
- **"No deal":** 15 gold. She pays for the drink.
- **The doubt:** she is right about half the time. **Wrong:** cutting with a deck you have already trimmed.

#### Ostrow's Studio
Trays, red light, one good chair. *"I can print anything twice. Even you."*
- **Pay him for a print, 45 gold:** copy a card.
- **Sit for a portrait:** upgrade two cards. A day is gone.
- **Hold his lamp for an hour:** heal 8.
- **The doubt:** the card worth copying is the one you already draw every time.

#### The Company Doctor's Tonic
A small brown bottle. It is cold, and a little salt. *"All the men take it. Sign here, and here."*
- **Drink it, and sign:** heal fully, 8 max health, and a Signed Statement in your deck: it does nothing there, and the last case asks for 1 more symbol.
- **Show the bottle to another doctor:** an exhibit. It counts on Ashworth.
- **Pour it out in front of him:** remove a card. Your next hard case has a Torpedo more.
- **The doubt:** you feel wonderful. **Wrong:** signing twice, once here and once for Royce.

#### The Headline
June Lacey, the Ledger, pencil out. *"Give me a name, Sloane, or I'll give you one."*
- **"Name and picture":** your next three cases pay twice the gold, and everybody in them has 1 Grit as you walk in.
- **"Keep me out of it":** in your next case, nobody else comes in but the man you're after.
- **"Print what the mayor charges," 30 gold:** you start your next boss with 3 filled.
- **The doubt:** being known pays, and costs. **Wrong:** the picture, for a deck that cannot stop three small swings.

### Act 3

**Built** 2026-12-22 (content-noir/src/act3/callers.ts). What an answer leaves you with is a relic on your shelf, so you can point at it and read it: *in your next case*, *in your next 2 cases*, or for good. One that is for a case or two goes from the shelf when it has been through them (core `RelicDef.fights`). A dead card is a Chalked Palm.

#### Old Tuesday on Crown Hill (day 1)
*"There's somebody in every mirror up here, Sloane."* Old Tuesday.
- **Cover the mirrors:** in every case, you get one more turn before anybody else comes in.
- **Pawn the good coat:** 90 gold. 6 max health gone.
- **"Show me the marks":** Tuesday's chalk for the kit, and a dead card in your deck.
- **The doubt:** all three help you at different ends of the act. **Wrong:** the coat, when the Fence has nothing left for you.

#### The Rent
*"You are behind, Mr. Sloane. I have it here in front of me."* Ezra Lott on the telephone. He only calls people who have something.
- **Pay him in days:** 2 days gone. All your health back.
- **"Ask somebody who owes me":** the friend who has owed you longest is gone. Take 1 of 3 boss relics.
- **Leave it off the hook:** your next case has an Usher more in it, and pays twice the gold.
- **Hang up:** heal 6.
- **The doubt:** it is a very good relic, and the friend is Kid Donnelly. **Wrong:** two days, with the hard cases still to do.

#### Your Obituary
The Ledger's night desk. *"It's set in type already, Mr. Sloane. We only want to know what to call you."* It is true for the rest of the run.
- **"A hard man":** every case starts with 3 Grit. You spend 1 card fewer on turn 1.
- **"A careful man":** every case starts with 3 symbols filled. You draw 1 card fewer on turn 1.
- **"A drinking man":** every case starts with 2 more energy, and 2 Drunk.
- **"Call back when I'm dead":** heal 8.
- **The doubt:** none of them is bad. It asks what you think you are. **Wrong:** the one you would like to be.

#### Sorkin Shuts Up Shop
*"Everything on this counter you walked past, Sloane. I kept it."*
- **"I should have taken that":** 1 of the best cards you left behind this run, upgraded.
- **"And I'll swap you":** 1 of the relics you left behind, for one of yours. He says which he wants.
- **Sell him one of yours:** a card out of your deck, and 40 gold.
- **The doubt:** you know now which one you should have taken. **Wrong:** buying it back out of regret.

#### Big Sal on the Landing
He is standing very straight, and he is frightened. *"There's a man in my window with a lamp, Sloane. I live on the fourth floor."*
- **Let him in:** he owes you one (50 Block, tonight), and a Lamplighter is in your next case.
- **20 gold and your other coat:** the bell off his door, for the kit.
- **Tell the lamp where he is:** 110 gold. He stands with Ashworth at the last case, in a mask: 60 health, and he hits for 12.
- **"Buy a curtain, Sal":** heal 6.
- **The doubt:** he would have told them about you. **Wrong:** the money, with a last case you only just have the hands for.

#### The Lit Window
Somebody is sitting in it with your hat on. *"Don't get up. I only want to see how you do it."*
- **Watch him back:** take two cards out of your deck. 8 max health.
- **Put your light out:** in your next case nobody else comes in but the one you came for, and you can't see what anybody means to do.
- **Go over there:** you fight the Other Mr. Sloane now. No day used, and the full prize.
- **Pull down the blind:** heal 8.
- **The doubt:** you feel him counting. **Wrong:** going over there with a deck of thirty-damage hits.

#### The Mirror in the Hall
It has been polished, and not by you.
- **Look in it:** a second copy of a card you own, and a dead card with it.
- **Break it:** 10 health. In your next 2 cases, whoever goes down stays down.
- **Turn it to the wall:** heal 8.
- **The doubt:** the case after this one is the hard one you have been saving a good hand for. **Wrong:** breaking it before two cases with nobody in them.

#### Dot Wants to Come Along
She has her hat on already. *"I know that house, mister. You don't."*
- **Let her come:** your next 2 cases start with 5 symbols filled, and you draw 1 card fewer each turn of them.
- **"Show me how you do a lock":** in your next 2 cases each key on your cards counts twice.
- **"No":** she goes anyway. A candle off Ashworth's stairs, for the kit.
- **The doubt:** she is right. **Wrong:** letting her, with a deck that lives on drawing cards.

New faces: the Western Union boy, Carmine the barber, Irma Krantz, Mr. Feld (a cobbler's apron, tacks in his mouth), the company doctor (a white coat, dry hands, wet shoes). The others are people the game has.

---

## 10. Early risk that pays by Act 3

A run that takes none of these should reach the last boss a little too weak. One that takes three of them well should have about a boss relic, two half-filled steps and 150 gold more. Each has a real price on the day.

| Act 1 or 2 | The price then | What Act 3 gets |
|---|---|---|
| Reaching past Duchess (8) | A bite of 9 in the first week | A dog who deals 6 to everybody who comes in late, all run |
| Letting Kid Donnelly win (15) | The whole purse, 32 to 42 gold | A witness, whole: 10 less mending every turn |
| Not signing for Royce (3) | 24, twice, in a boss fight | The last boss asks what he should, and no more |
| The Sealed Letter | A dead card for two acts | An upgraded rare, 1 of 3 |
| A relic on Sorkin's ticket | Two acts without it | A pick of three boss relics |
| Rosa's partnership | 60 gold, when 60 is a card | 140 gold and a relic |
| Paying Miss Toole twice (38) | 25 gold in one fight | A step 2 full at the last boss |
| Five loaves over the wall (44) | Two turns with half a hand | Two fewer at Sluice Gate Nine, and Local 12 behind you |
| The Strike Fund | 50 gold | Two arrivals fewer at the last boss |
| The burial slip, Sid's testimony, the letters, the black glass | A weaker reward that night | The papers half served before you open your mouth |
| Cases cracked and not beaten | Health and turns | A quiet Grudge Night (67), and Quiet Jobs you can trust yourself with |

---

## 11. What the engine needs

Each part once, with the fights that use it. The case module (`mechanics/src/case/module.ts`) keeps no state in a fight today, but the module contract (`core/src/mechanic.ts`) already lets it: hooks for the turn's start and end, a card drawn, whether a card may be played, what it costs, a hit before Block, who can be aimed at, whether Block stays, whether a cleared room is over. Most of what follows is that contract used, and a few new places in core where it is asked. I read all of this. I built none of it.

**Works today, content only:** Two Undertakers (less the favor), Three Minutes with Victor (less the third relic), The Mayor's Special, Going Up, One of Each (less the removal), and the Courtroom's mending.

### Shared parts

| | Part | What it is | Used by | Whose |
|---|---|---|---|---|
| 1 | **Room rules** | The frame for everything a single fight does its own way. A case names a rule; the rule is one file, with its own numbers kept in the fight. It hears: turn start, card drawn, card played, card pitched, person hit, person beaten, step filled, turn end. It may say: whether a card can be played or pitched, what a pitched card counts for on a step, what a step asks now, what a swing is worth now, who can be aimed at, whether the room is over, what the case pays. It also carries the case's **Says** line: on the screen before the first card, and short beside End Turn for the whole fight | 38 fights, listed below | Act 1 |
| 2 | **Nobody swings on turn 1** | The first people in the room come in as arrivals do, just in | Every fight | Act 1 |
| 3 | **A second move** (done: `until` and `also` in `content-noir/src/dsl.ts`) | A person shows a second, smaller intent beside the first: what he does instead this turn once you hit him, hit anybody, or pitch at a step he guards. People can also swing at each other, and be shown doing it | 1, 4, 6, 8, 12, 28, 39, 46, 65, 72 | Act 1 |
| 4 | **Takes a card** (done: `core/src/engine/taken.ts`) | A card of yours sits with a person, face up, until he is beaten or answered, or the act ends | 5, 50, 66 | Act 1 |
| 5 | **Deeds, and any one closes** (done: `deed` and `anyOf` in `content-noir/src/dsl.ts`) | A step filled by something done (a blow of 18, a man left at 8 health, a man down in round 3), and a beat of which any one step is enough | 9, 10, 14, 15, 24, 30, 36, 47 | Act 1 |
| 6 | **Pay that counts** (done: a case's `pays`) | What a case pays is reckoned as it closes: from a pot, from what is left in a flat, from who is standing. Gold is a range everywhere, not 15 | 9, 12, 14, 18, 19, 24, 28, 67; the Shell Game, the Numbers Man | Act 1 |
| 7 | **The desk** (done: the ten kinds, `core/src/run/jobs.ts` and `content-noir/src/jobs.ts`; two at once for an act's openings; who calls of a morning and what comes back of it, `core/src/run/callers.ts`) | The ten kinds of lead, their stamps and what they change; one of a kind on the board; tonight only, two at once, chains; events on the mornings of days 3 and 8 and after a boss; things that come true later (day 6 of Act 2, the first morning of Act 3). An act's `opensOn` is a list: two of it are dealt and joined by a line | Sections 7 and 9; 25, 26, 50, 51 | Act 1 |
| 8 | **Answer** | A swing that shows a symbol, a price in gold, or a card. Pitch that at him and not at the case, and he does not do it. A card can also be pitched at a person or at a thing (the glass, the lamp, a man at a séance) | 20, 32, 36, 38, 40, 50, 53, 54, 56, 66, 69; the four who made steps ask more; the Paddy Wagon | Act 2 |
| 9 | **Money is a symbol** | In a case that says so, 15 gold fills 1, as often as you like, on every step or on the ones it names. A coin and its price stand among the symbols the step takes; a press pays | 12, 25, 52, 59, 60, 67 | Act 2 |
| 10 | **Out of reach** | Somebody you can't aim at just now, and why; somebody who stands in front of somebody | 13, 27, 32, 40; Night Court | Act 2 |
| 11 | **Dealt cards** | A case's own cards, put in your hand or your draw pile, gone when it ends. Somebody deals them, one as each of your turns starts, while he stands; or they are shuffled in with yours. Some hurt you if you still hold them, and the heart tag counts it | 11, 25, 35, 37, 44, 45 | Act 2 |
| 12 | **Silences** | A symbol that is dead this turn, or a card you can pitch and can't play, shown on the card | 34, 51, 62 | Act 2 |
| 13 | **Hidden things** | Who or what is under the towel, dealt from the seed, shown when you pay for it, and never leaked to the test players | 42, 51, 69; the Bag Man | Act 2 |
| 14 | **The deal** | Every pile (openings, midpoints, bosses, elites, cases, day 11, events) is dealt with what the last run met at the bottom, and the list is written into the run, so a seed replays. Lists of openings, midpoints, bosses and late cases where there is one of each today. The map names the act's midpoint and boss, with their faces | Rules 10 and 11 | Act 2 |
| 15 | **Gets up** | Rules 5 and 6. A person can lie down, be still for two turns, and stand up with half his health; and an empty room can stay empty until the next arrivals' own turn | All of Act 3; 41 | Act 3 |
| 16 | **New pay** | Upgrade, remove, copy, max health, a named relic, a third relic to choose from, two picks, an exhibit or a kit piece, the choice of the next lead. A reward is gold, a card or a relic today | 4, 7, 11, 12, 26, 34, 36, 45, 47, 48, 73; sections 7 and 9 | Act 3 |
| 17 | **Favors** | Section 8: a rack of three, thrown like a card, kept across the run | 15, 16, 18, 20, 36, 37, 44, 45, 52, 53, 54, 61, 64, 65, 69; Glass Plates | Act 3 |
| 18 | **What stands up at the end** | Witnesses, exhibits, statements and lit windows, read by the three last bosses and by *Serve the papers* | 3, 50, 51, 53, 54, 64, 65; the Ashworth House | Act 3 |

Whoever builds a part builds its piece of the screen, its line in the text game, and what the test players need to use it. A part they can't use measures as a fight they lose.

### Rules one fight owns

Each is one file on part 1. An asterisk marks the ones that need a small new place in core as well.

- **Act 1:** the Dance (cards stay in hand*, the tune's symbol counts twice, a swing that counts your hand) · Dunphy's (what your unused cards cost) · Five on the Stairs (what is left of a hit goes on to the next man*) · The Man on the Flagpole (Sway) · the Ice House (everybody's Block stays) · Taken for a Ride (a step that does something, then opens again) · Cuffed to the Witness (the next card along is pitched as you play*).
- **Act 2:** On the Book (what you owe) · the Night Exchange (steps that last one turn) · Election Night (half from hits; a step that asks 4 more) · Soldier Dace (every hit after the first does 1) · Yes or No (a plain card counts twice; a swing that reads your pitch) · the Last Box (a step that empties) · the Judge (a step that asks less for each Drunk) · Everybody Sit Down (a last word before the case closes*) · Knock Three Times (crossed off) · Bread over the Wall (you draw up to five*) · the Funeral (blame) · Air (energy doesn't refill*) · the Roxy (in the dark only a man you hit can swing) · Rosa's (rounds) · One of Each (votes) · the Breakwater Light (who is in the light, you among them) · Down Number Nine (who comes home).
- **Act 3:** the Ball (your own cards, a turn late*) · the Reading Room (what the fire takes) · the last car (who wears the hat*) · the Dead Cart (who gets off) · the Wake (who picks your card up*) · Lot Thirty-One (a card counts what it costs) · the Incline (his lives are other people) · the Undertaker (men beaten) · the Quiet House (cards played) · the Croupier (what the top card costs) · the Other Mr. Sloane (he plays your cards*) · the Bailiff (relics off*) · the Pay Window (half price while he is down; wet hands) · Stop the Presses (what the paper prints) · the Wrong Husband (shared damage*) · Lindauer's (steps nearer) · Strand (cuffs; a day lost*) · Grudge Night (a count kept all run) · Dead Letter Office (an Exhausted card comes back*) · the Clinic (health for a symbol) · Around the Block (the room put back*) · Walk Tuesday Home (your Block covers him) · Ten Cards (no draw, no discard*, and a card is a push) · the Funhouse (health changes hands).

---

## 12. Who builds what

Three builders, one an act. Nobody edits another's files, and each shared part has one owner.

### The seam: where each act's things go

The game is split by act, so three can build at once. An act's builder adds a fight inside these files and nowhere else (N is the act):

| What | Where |
|---|---|
| People to fight, cases, leads, flags, the cards and relics only this act gives | `content-noir/src/actN/`. Split it into as many files as you like; `actN/index.ts` lists what the act puts in the game, and the pack's own `index.ts` joins the three |
| The act itself: its openings, midpoint, boss, elites, pool, street, calendar and cutscenes | `actN/act.ts` |
| Who only stands by or speaks | `actN/people.ts` |
| A lead's line, who says it, its picture | `actN/hooks.ts` |
| Where a case stands on the map, and the face on a lead's pin | `actN/city.ts` |
| What is said when a case closes | `content-noir/src/story/actN.ts` |
| A rule one fight has | `mechanics/src/case/rooms/actN/`, one file a rule, listed in that folder's `index.ts`. Part 1 gives the rules what they hear and may say |
| A shared part of section 11 | `mechanics/src/case/parts/`, one file a part, named as there, its owner's act on the first line. The first part makes the folder |
| The room a case is played in, the names it gives people, whose paintings a new man borrows, whose face a new speaker shows | `client/src/assets/acts/actN.ts` |
| The body a new man fights in: whose figure, and his own cloth, build, hat and stoop | `client/src/stage/noir-cast-actN.ts` |
| Tests | `content-noir/test/actN-fights.test.ts` |

Two files belong to all three, and git keeps both sides' lines in them without asking (`.gitattributes`):

- `content-noir/src/retired.ts`, which needs no line any more: a run of any earlier build goes on where the content can still show it (`anyBuild`).
- `client/src/shared/assets/catalog.gen.ts`, which is generated. After a merge, `node packages/client/scripts/sync-art.ts` writes it again.

Some lints state the old design (1, 8, 14, 16 to 21, 25). They are advice: when a fight here breaks one, change what it says or drop it.

Every fight lands whole: its people with bodies, its room, its words, its Says line and its wiki page. A person who has no body of his own yet borrows one (a Goon's, a Flatfoot's, an Usher's) and lands anyway.

### Part one: Act 1, and the shared parts 1 to 7

1. The seam (done).
2. Nobody swings on turn 1, gold in ranges, a quarter more on the old hits. **Two Undertakers** and **Three Minutes with Victor**, which need nothing else (done).
3. Room rules, with the two smallest that show what they are for: **The Ice House**, then **Cuffed to the Witness** (done: `mechanics/src/case/rooms/rule.ts`).
4. **Captain Royce**, and **The Eleventh Day of the Dance** (done). With these two, two runs of Act 1 in a row can share no landmark.
5. The second move, with **Nobody Touches Him**, **Box Forty-One** and **Ma Mulcahy's Table**; and **The Dolan Brothers**, who turned out to need a room rule and no second move (done).
6. Takes a card, with **Fingers Farrow** (done).
7. Deeds and any one closes, with **Down in the Third**, **Ring the Bell**, **He Can't Talk**, **Visiting Hours**, **The Tin Derby** and **Dunphy's** (done).
8. The desk: the ten kinds (done), openings as a list (done), the two mornings with Act 1's events (done; `actN/callers.ts` for Acts 2 and 3).
9. **The Pot**, **The Man on the Flagpole**, **Taken for a Ride** (done; pay that counts is `PayWay.counts`).
10. **Mrs. Abernathy**, **Mrs. Toth**, **Four Pieces of a Letter**, **Five on the Stairs**, and what Donnelly, Plumb and Quinn owe you (done).
11. The old Act 1 cases, from section 6 (done).

### Part two: Act 2, and the shared parts 8 to 14

1. **The Mayor's Special**, **Going Up**, **One of Each** (done).
2. The deal, with the map's names. From here on two runs differ, whatever else is late (done).
3. Answer, with **The Other Detective** and **Nobody Move**, and the Bouncer and the Bookkeeper changed (done).
4. Money, and dealt cards, with **The Powder Shed** and **On the Book** (done).
5. **Election Night** (done).
6. Out of reach, with **The Women at the Gate** and **The Breakwater Light** (done).
7. Silences and hidden things, with **The Wire Chief** and **Knock Three Times** (done).
8. **Soldier Dace**, **Yes or No**, **The Old Man's Last Box** (done).
9. **The Roxy**, **The Night Exchange**, **Both Sides of the Street**, **Everybody Sit Down**, **Air** (done).
10. **The Judge's Private Bottle**, **Bread over the Wall**, **Too Heavy**, **Dutch Albrecht's Funeral**, **The Long Drift** (done).
11. Act 2's events, and the old Act 2 cases (done).

### Part three: Act 3, and the shared parts 15 to 18

1. Gets up, over every Act 3 fight there is, at once, with the asks brought down. It is the one change that makes symbols matter again, and it can be judged before a single new fight is in.
2. New pay, and favors. Both other acts are waiting for them.
3. **The Undertaker**, **Forty Men at the Pay Window**, **Strand at My Door**, **The Wrong Husband**. Items 1 to 3 landed 2026-12-22. Left of part 16: a pick of the next lead.
4. **Pruitt Against the Ashworth Trust**, with what stands up at the end.
5. **The Midnight Incline**.
6. **The Quiet House**, **The Croupier**, **The Other Mr. Sloane**, **The Bailiff Calls**.
7. **The Funhouse**, **Ten Cards**, **After Hours at Lindauer's**, **Dead Letter Office**, **The Free Clinic**, **Around the Block**.
8. **The Wake for Augie Sloane**, **Lot Thirty-One**, **Five Chairs**.
9. **The Midnight Reading**, **The Client**, **The Toll**, **Grudge Night**, **Walk Tuesday Home**, **Five at Table**.
10. Act 3's events, and the old Act 3 cases. Items 4 to 9 and the events landed 2026-12-22.

---

## 13. How to tell it worked

Over a hundred runs on Hard by the strong test player:

- two runs in a row share under 15% of their fights (75% today);
- an ordinary case costs about 5 health in Act 1, 8 in Act 2, 10 in Act 3, or one thing that lasts;
- under a quarter of Act 3's ordinary cases are closed by beating everybody, and the ones that are, are Grudge Night and its like;
- each kind of lead is taken between 8 and 20% of the time;
- no elite costs less than 10 health on average, and none is beaten the same way as another;
- somebody spends a favor before the last boss, and somebody else saves one.

**What I am least sure of.**

- **Two turns down.** If beating a man in Act 3 feels like a tax, make it three before he gets up, not less health.
- **Favors kept for ever.** If nobody spends one early, make *tonight* stronger, not the witness weaker.
- **Three that need the picture to explain them:** Five Chairs, Five at Table, Knock Three Times. If the screen can't, cut them.
- **Two that must be read at a glance:** Around the Block and the Funhouse. Show both numbers changing places before it happens.
- **Clocks.** The owner does not want a timer. The Roxy's draw pile, Vera Toole's boxes, the Dead Cart and the Rush Job come closest. Each is a number you can move, and each should go in front of him early.
- **A deck that can only hit.** Act 3 now asks something of it. If brawlers starve, give them more nights of their own (section 2's list), not a way round the rule.
- **The Funhouse** can be farmed by coming in at 5 health. That is the joke, but if it is always the right lead, send the Faceless Guest on T2.

**Last to build, if something has to wait:** hidden things (part 13) and its three fights, which nothing but the Bag Man shares, then the chains of leads.
