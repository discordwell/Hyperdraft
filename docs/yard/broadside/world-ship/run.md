# The run she sails

One run of *Slow Ahead*, for any of the three fights (`fullside`, `sixsides`, `shadow`). Decided 2026-12-22. Every number stands in
[`run/table.mjs`](../../../../yard/design/broadside/run/table.mjs) and is only told again here (`node --test run/test.mjs` compares them). `chart.mjs` beside it draws a run, `walk.mjs` sails some hundred. The world is [`bible.md`](bible.md); twelve stops in full words are [`first-stops.md`](first-stops.md). In the table a card is an `order`, a rare one `seldom`, and a part a `machine`.

## In five sentences

1. **Each thing has one kind of stop where it grows, so the way she goes is what she becomes.** Cards from those she beats, parts from hard fights, small ships from whoever hails her, old cards from wrecks, drilling in quiet water, ways to move in the Works, districts and engines at the walls.
2. **The chart is known, and the wheel answers one stop late on it too.** She is always under way to the next stop; what you order now is where she goes after that.
3. **Her districts are what she is paid in.** A won fight brings one goodwill for every district still at work. So a district lost costs again after every fight until it is back.
4. Nobody can be nimble, so nothing in a run arrives at once: no potion, no rescue, and a new card comes in the first hand of the *next* fight.
5. When her last district is out she is brought home. The people aboard are kept, and one card.

## The three roads

| | The Harbor | The Cracks | The Last Mile |
|---|---|---|---|
| What it is | The way out through a town that lived on her | Nine hundred years of ice that nobody has kept open | The one length that never shut: the seven sweep it every morning |
| Abreast, and rows before the wall | 3, 9 | 4, 9 | 2, 6 |
| What is its own | Everybody knows her, so everything on the chart is certain | Some marks are only a flag. Two in three were planted by somebody who hails her, one in three was planted for her, and there they go first | They keep a timetable: the shortest road, no wrecks, no flags. Every card learned here is already drilled |
| Her districts on Hard (Regular) | 12 (16) | 16 (20) | 20 (24) |
| Engines, and places for parts | 1, three places | 4, five | 8, seven |
| At its end | The Harbormaster at the chain | The Press, two floes and four hundred tugs | The Prompt, who was on time |
| And then | The first wall. The lane is open in both directions | The second. Nine days' way through is a straight line | The last. Twelve engines, 24 districts, and the harbor from behind |

The three are one lane, once round the planet: out at the front of the harbor and in again at its back. They are not the same length, because the last is a mile. A run is 30 stops, about 15 of them fights, and takes about 70 minutes.
**Regular** is Hard with 4 districts more, 2 districts mended after a fight and not 1, all her districts back at a wall and not half, and a tenth less from every foe. It is never set by itself.

## The chart

- **Lanes.** Straight on is always open. Between two lanes there is mostly a crack wide enough for her to cross over by, one way or the other, and never both. An order with one answer is a click and no order: no way has two of them running, and none more than three (`ALONE`). In the Harbor two of the eight orders after her quay are such for whoever goes blindly, and none for whoever looks ahead. So a way can be read with the eye from the first stop to the wall. Where she has been, the chart shows it black.
- **What it holds is dealt, not rolled:** each road has the same number of every kind of stop in every run, and only their places change. "How many hard fights are there?" has one answer.

| On the chart | Harbor | Cracks | Last Mile | Marked with |
|---|---|---|---|---|
| Fight | 3 (the first row) + 8 | 11 | 4 | The trade of the people in it |
| Hard fight | 3 | 4 | 3 | Its name, and the part on its deck |
| Hail (in the Cracks: a flag) | 5 | 9 | 2 | The small ship that lies there; in the Cracks nothing |
| Wreck | 1 | 3 | 0 | |
| Quiet water | 2 + 2 before the wall | 2 + 4 before the wall | 1 + 1 before the wall | |
| The Works | 2 + 1 before the wall | 3 | 1 before the wall | The page of the Order Book that lies open |

- **Seen from the first stop of a road:** all of the above, and the name and the outline at its end. **Seen from one stop off:** whether a flag is true. **Seen only when there:** what the Works has besides its page, what is in a wreck, what a hail asks. The next road's chart is not seen, but the wiki says what it holds.
- **A hard fight is never the only way on**, never beside another and never next after one. In the Harbor none stands before the fourth row. No Works, wreck or quiet water comes twice running, and no more than three fights do.
- **The trades are dealt like cards from a pile** with as many of each. Fights that stand abreast are of different trades, so the first row has one of each, and the deal is the one that mixes them best along every way.
- **The last card before a wall is for the wall.** What the Harbormaster's advice gives is a card of the trade he has taken most of, drilled, and in the first hand of that fight.
- **The late wheel.** At the first stop of a road she lies still, and you order two stops. After that, one at each stop, for the one after next. So a hard fight is chosen before you know what the fight before it will cost, and a flag shows what it is when she is already under way to it. It asks for a plan and takes little from whoever has one: the planning stand-in brought 37 of 100 runs home with it and 37 with a wheel that answers at once, 3000 runs each. **An order can be taken back.** Forty million people have already leaned to port for you, and two of them write: two petitions come into the deck. (It was one until 23 December. Quiet water answered it with a watch that was left over, and the first fresh player called the price almost nothing; two take the watches a card would be drilled in.)
- **What a way can be chosen for,** in a whole run, by the best way for it (and by any way, taken blindly): 13 fights (9), 6 hard fights (2), 8 true hails (5), 3 wrecks (1), 7 quiet waters (4), 6 times the Works (2). `node chart.mjs passes 200` counts it.

## What each kind of stop gives

| Stop | He | What | Why, in the world |
|---|---|---|---|
| **The first stop of a road** | is told, and answers | On the Harbor the offer before the first fight (below). On the other two what was promised on the road before is kept first | A road begins with somebody on a quay |
| **Fight** | **chooses** one card of three | Two of the three come from the trade of those she beat, one from another trade. Goodwill: 1 for each district still at work. One district is mended (Regular: 2) | They are picked up and move in, and they teach what they know |
| **Hard fight** | **is given** | The part on its deck, and the one card its captain knows best, of the trade he has taken most of since the desk: rare (70 in 100) or old. Goodwill: 2 for each district | The part is hers and was carried off long ago. It stood there in plain sight. The captain comes with it |
| **Hail** | **answers** | Somebody asks. Up to four answers, prices and gains written out, one of them payable with nothing. In one of them the small ship on the chart comes along. Some promise something, and a later stop keeps it | Whoever hails her sits in a boat. A trade can be learned; a boat makes up its own mind |
| **Wreck** | **finds** | One thing, unseen: an old card 45 in 100, a part 25, spares 30 (3 districts). To look further in costs districts: 2 for a second thing, 3 for a third | She is frozen in. What lies by the door is easy, and further in it takes hands |
| **Quiet water** | **spends** three watches | Mend 2 districts: one watch. Answer a petition: one. Drill a card: two. Let them out on the ice: one, for 6 goodwill, as often as he likes, so that no watch is ever worth nothing | Nothing is ever free at once, but a day is long |
| **The Works** | **buys** | Three parts (40 or 60 goodwill), the page that lies open (30), a card struck out of the book (20, and 10 more each time). No cards for sale | It is aboard. Somebody lives in every machine, and goodwill is what they will still let you do |
| **Wall** | **is given**, then **chooses** | Given: half of the districts that are out come back, 4 more that had been cold for centuries, two more places for parts, goodwill as for a hard fight. Then one of three halls, each with a price | The kick of all her guns turns cold engines over. There is heat for streets again, and for one hall |

- **Everything can be refused.** Whatever has a drawback can be left where it is, wherever it comes from: a card, also a captain's; a part from a hard fight, a wreck or an answer; a ship that wants to come aboard, also one that was promised; a hall at a wall. "None" stands beside it as one more choice and says what stays as it is (`LEFT`). It costs nothing and pays nothing, and whatever else belongs to the same answer or promise is given all the same.
- **Everything lies on one page.** Where there is more than one thing to say, all of it is seen before the first is chosen: the part beside the captain's card, what a wall gives beside its three halls, three watches beside all they could be spent on.
- **Rarity.** Cards are plain, rare or old (`plain`, `seldom`, `old` in the table; the page says uncommon for a rare one and rare for an old one, as the toys' lists do): 62, 33 and 5 in 100, and an old one comes likelier by 1 with each that was not, until it comes. In the Cracks one in four comes drilled, on the Last Mile all.
- **The pool, once it is whole:** 36 cards (15 plain, 12 rare, 9 old: twelve for each of the three trades), 6 small ships, 30 parts, 10 pages, 6 halls. A plain or a rare card is shown about once a run, an old one in every second. A card may come again after it was taken, never twice in one offer. A part never comes twice.
- **For the three fights.** The trades are the toy's three plans. Full Side: One Great Side, The Boats, Give It Back. Six Sides: All on One Side, The Crowd, Give It Back. Her Shadow: A Full Side, Small Ships, Under Her. The small ships are Tug, Fighters and Bombers in Full Side and Her Shadow, Tug, Fighters and Decoy in Six Sides.

### Before the first fight

Three cards lie on the desk, one of each trade, all drilled. He takes one or none, and it is in his first hand. Beside them stands who waits at the first stop. She has 20 goodwill and the picked fight's own first deck.
After a lost run there is a fourth: the last card the last captain learned, drilled if it was.

### The six halls

Nothing here touches the fight's own rules, so they hold for any of the three; the second needs only that a turn has orders.

| Hall | Gives | Takes |
|---|---|---|
| The Winter Kitchens | Quiet water has a fourth watch | The Works asks 10 more for everything |
| The Bellows Loft | One order more each turn | No district is mended after a fight |
| The Signal Room | On the chart the wheel answers at once | In every fight they go first |
| The Reading Room | An offer after a fight shows five cards | Taking none of them brings a petition |
| The Long Stores | Two more places, and parts at half price | Quiet water has one watch less |
| The Night Nurseries | Four districts more | Every fight that costs a district brings a petition |

## What grows, and what each costs

| | Where | Costs |
|---|---|---|
| **Cards** | Every fight she wins; old ones from wrecks | A place in every hand to come. She gives few orders a turn, so a middling card is drawn instead of a good one. Taking none pays nothing |
| **Drilled cards** | Quiet water; the last two roads | Two watches of three, so four districts she does not mend. What is drilled changes what multiplies (a count, a reach, a condition gone), never only a number |
| **Parts** | Hard fights, the Works, a wreck | A place on her, and each takes something away in the fight. When the places are full a new one goes where an old one stood, and that one is gone |
| **Small ships** | Hails | What the hail asks, always in kind: a harder start to the next fight, a petition, a district. Lost in a fight, they are back for the next |
| **Ways to move** | The page in the Works; four belong to the Harbor, four to the Cracks, two to the Last Mile | 30 goodwill, and in the fight what the Order Book says, each of another kind: her speed, a card, a side, what is loaded, a district. She keeps two at most; for a third one goes back into the book |
| **Districts** | Four with each wall | The wall |
| **People aboard** | Every fight, by the size of those she beat | Nothing, and it buys nothing. It only goes up, through every run |

**Pages on the first day.** Full Side has the Anchor and the Second Engine (Set Her Over), Six Sides has Set Her Over and the Long Swing, Her Shadow has the Bow Tugs (About) and the Telegraph. The other pages wait until these are liked.

## What a lost district costs after the fight

1. **One goodwill, after this fight and every one until it is back**, two after a hard one. Five districts lost early on a road and never mended have cost a page of the Order Book by the wall.
2. **Half a watch.** What is mended in quiet water is not drilled there.
3. **A petition**, each time a fight ends with half her districts or fewer: those who had to move up the hill write. A petition does nothing but lie in a hand. Not after a wall; everybody is out on the roofs, looking.
4. **At a wall half of what is out stays out** (Hard). So the last fight of a road is not free either.

It never costs a rule of the fight, a part or a card: she is weaker for it in what comes next and never in what she can do.

## How a run ends

- **Lost.** Her last district is out and she stops, in the only way through. Those who fought her bring her home; it takes all of them. A portrait goes up with the name of the place, and there is an eighty-second captain.
- **What is left:** the people aboard, the letters of her name that Kit has read, the portrait, and one card in the desk. Nothing is unlocked: the wiki shows the whole pool from the first day, so that a run can be planned with it.
- **Won.** Three walls, 24 districts, and a lane all the way round. "Next week, then."

## The numbers

3000 runs in each of three manners on Hard, `node walk.mjs 3000`, with a stand-in for the fight; means over those who came to the last wall. What it pays follows from the table and from how these three choose. How often it is won proves nothing yet: how much a card or a part cheapens a fight, and how much each road asks, are guesses, set so that the planner wins a good third.

| In a run | Careful | Planning | Greedy | Spire |
|---|---|---|---|---|
| Fights, hard fights, last fights | 10, 0, 3 | 9, 3.4, 3 | 7, 4, 3 | 22, 3 to 5, 3 |
| Quiet water, the Works, hails, wrecks | 5, 2.4, 3, 1 | 5, 2, 2, 1.7 | 3.7, 2, 2.7, 1.6 | 7 rests, 2 to 3 shops, 9 events, 3 chests |
| Goodwill earned; on entering the Works, spent there | 160; 54, 46 | 214; 64, 52 | 165; 61, 47 | about 720 gold |
| Cards shown, and taken | 31, 9 | 31, 10 | 28, 13 | 84 shown |
| Deck at the end, and drilled of it | 22, 7 | 24, 7 | 28, 8 | 24 to 25, a third to a half |
| Parts, pages, small ships | 2, 0.6, 1 | 5.5, 0.7, 2 | 5.9, 0.9, 2.7 | 12 to 16 relics |
| Districts lost in fights, mended in quiet water, petitions come | 42, 11, 2.6 | 44, 15, 2.5 | 33, 3, 3.8 | |
| Of 100 runs, past the first, second, third wall | 76, 46, 14 | 78, 60, 37 | 47, 24, 12 | 9 win, whoever plays |

- **What the picked fight has to be set to, on Hard, for whoever looks three turns ahead:** a fight costs 2 of 12 districts, a hard one 4, a last one 7, and in proportion on the later roads. Counted on the three toys' own voyages (96 of Full Side, 96 of Six Sides, 128 of Her Shadow): their first fights cost 1.7, their second and third 7. So those are last fights. Hard ones, between the two, are still to be made.
- **What to aim at,** and what those guesses were set to show: whoever takes no hard fight comes past the first road as often as the planner and fails on the last two; whoever takes them all fails on the first.
- **Far from Spire on purpose:** half the fights and half the offers, as a fight here takes four minutes. Goodwill buys one thing at each visit to the Works, seldom two. Half as many parts, since each has a place on her and takes something away.

## For whoever builds it

1. **First the Harbor alone**, with the picked toy's cards, parts and line-ups: the desk, the chart with the late wheel, fight, hard fight, quiet water, the Works, the chain, the first wall. Then hails and wrecks. Then the Cracks, then the Last Mile.
2. **To be written, on top of the toy:** its 9 to 13 cards become 36 and 6 small ships, its 4 to 7 parts 30; nine fights a road (three a trade), 4, 5 and 6 hard ones, three last ones, 24 hails, of which six are told.
3. **The wiki's plan.** `fight@<trade>` holds an offer of two draws from that trade and one from the others; `hard` two offers `given`; `works` is `buy`; the wall is a `boss` that lets him `choose`; hails and what is in a wreck go under `hidden`. The rows' chances come from dealing some thousand charts.
4. **A chart is saved with the run and never dealt again from its seed**, for the table will change under a run that is under way.
5. **Only the picked fight can say** what the harder starts of `NEXT` are on its board. In Full Side, where she does not travel, "stopped" and "under way" are both the wheel's: a turn late, and already over.

## Thrown away

- **A card to buy.** Then goodwill mends the deck that her way should have made, and every way is the same. What goodwill buys after a fight is three others of the same trades (10, and 10 more each further time at that stop), and what lay there does not come back at the next two offers. What is left at the wall lights stoves ashore, one for each, the page keeps the most a road has left, and the one whose stove went out at the first stop says what came of it. (Until 23 December goodwill had no use for eight stops.)
- **Small ships that are lost for good.** A second thing to keep alive beside the districts splits the one thread.
- **People aboard as money, or as a score with rewards.** The one number that only goes up must not be spent.
- **A hard fight that offers three parts.** He would plan for "a hard fight"; now he plans for *that* one.
- **A part that is out while its district is.** One more thing to look up in every fight.
- **Beaten escorts who stand down in the last fight.** It makes hard fights a duty.
- **Marks in the Harbor that hide something.** The first chart has to teach that the chart can be believed.
