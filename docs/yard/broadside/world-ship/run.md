# The run she sails

One run of the Lamplighter, for any of the three fights (`fullside`, `sixsides`, `shadow`). Decided 2026-12-22. Every number stands in
[`run/table.mjs`](../../../../yard/design/broadside/run/table.mjs) and is only told again here (`node --test run/test.mjs` compares them). `chart.mjs` beside it draws a run, `walk.mjs` sails some hundred.
The world is [`bible.md`](bible.md); twelve stops in full words are [`first-stops.md`](first-stops.md).

## In five sentences

1. **Each thing has one kind of stop where it grows, so the way she goes is what she becomes.** Orders from those she beats, machines from hard fights, small ships from whoever hails her, old orders from wrecks, drilling in quiet water, ways to move in the Works, lights at the lamps.
2. **The chart is known, and the wheel answers one stop late on it too.** She is always under way to the next stop; what you order now is where she goes after that.
3. **Her lights are what she is paid in.** A won fight brings one goodwill for every light still lit. So a light lost costs again after every fight until it is mended.
4. Nobody can be nimble, so nothing in a run arrives at once: no potion, no rescue, and a new order comes in the first hand of the *next* fight.
5. When her lights are out she is brought home. The people aboard are kept, and one order.

## The three roads

| | The Harbor | The Cracks | The Last Mile |
|---|---|---|---|
| What it is | The way out through a country that lived on her | Nine hundred years without a lamp | Water the escort has swept every morning since |
| Abreast, and rows before the wall | 3, 9 | 4, 9 | 2, 6 |
| What is its own | Everybody knows her, so everything on the chart is certain | Some marks say only "a light". Two in three are somebody who hails her, one in three is false and a fight in which they go first | They keep a timetable: the shortest road, no wrecks, no lights in doubt. Every order learned here is already drilled |
| Her districts on Hard (Regular) | 12 (16) | 16 (20) | 20 (24) |
| Fires, and places for machines | 1, three places | 4, five | 8, seven |
| At its end | The Harbormaster at the chain | The Decoy, a sun of mirrors | The Prompt, who was on time |
| And then | The first lamp | The second, seen by people who trade in false ones | The last. Twelve fires, 24 lights, the road stands |

The three are not the same length, because the last is a mile. A run is 30 stops, about 15 of them fights, and takes about 70 minutes.
**Regular** is Hard with 4 lights more, 2 lights mended after a fight and not 1, all her lights back at a lamp and not half, and a tenth less from every foe. It is never set by itself.

## The chart

- **Lanes.** Straight on is always open. Between two lanes there is sometimes water to cross over by, one way or the other, and never both. So a way can be read with the eye from the first stop to the lamp.
- **What it holds is dealt, not rolled:** each road has the same number of every kind of stop in every run, and only their places change. "How many hard fights are there?" has one answer.

| On the chart | Harbor | Dark | Last Mile | Marked with |
|---|---|---|---|---|
| Fight | 3 (the first row) + 8 | 11 | 4 | The trade of the people in it |
| Hard fight | 3 | 4 | 3 | Its name, and the machine on its deck |
| Hail (in the Dark: a light) | 5 | 9 | 2 | The small ship that lies there; in the Dark nothing |
| Wreck | 1 | 3 | 0 | |
| Quiet water | 2 + 2 before the lamp | 2 + 4 before the lamp | 1 + 1 before the lamp | |
| The Works | 2 + 1 before the lamp | 3 | 1 before the lamp | The page of the Order Book that lies open |

- **Seen from the first stop of a road:** all of the above, and the name and the outline at its end. **Seen from one stop off:** whether a light is true. **Seen only when there:** what the Works has besides its page, what is in a wreck, what a hail asks. The next road's chart is not seen, but the wiki says what it holds.
- **A hard fight is never the only way on**, never beside another and never next after one. In the Harbor none stands before the fourth row. No Works, wreck or quiet water comes twice running, and no more than three fights do.
- **The late wheel.** At the first stop of a road she lies still, and you order two stops. After that, one at each stop, for the one after next. So a hard fight is chosen before you know what the fight before it will cost, and a light in the Dark shows its face when she is already under way to it. It asks for a plan and takes little from whoever has one: the planning stand-in brought 34 of 100 runs home with it and 37 with a wheel that answers at once, 600 runs each, 3 off either way.
- **What a way can be chosen for,** in a whole run, by the best way for it (and by any way, taken blindly): 13 fights (9), 6 hard fights (3), 8 true hails (5), 3 wrecks (1), 7 quiet waters (4), 5 times the Works (2). `node chart.mjs passes 200` counts it.
- **An order can be taken back.** Forty million people have already leaned to port for you, and one of them writes: a petition comes into the deck.

## What each kind of stop gives

| Stop | He | What | Why, in the world |
|---|---|---|---|
| **The first stop of a road** | is told, and answers | On the Harbor the offer before the first fight (below). On the other two what was promised on the road before is kept first | A road begins with somebody on a quay |
| **Fight** | **chooses** one order of three, or none | Two of the three come from the trade of those she beat, one from another trade. Goodwill: 1 for each light still lit. One light is mended (Regular: 2) | They are picked up and move in, and they teach what they know |
| **Hard fight** | **is given** | The machine on its deck, and the one order its captain knows best: seldom (70 in 100) or old, to take or to leave. Goodwill: 2 for each light | The machine is hers and was carried off long ago. It stood there in plain sight. The captain comes with it |
| **Hail** | **answers** | Somebody asks. Up to four answers, prices and gains written out, one of them payable with nothing. In one of them the small ship on the chart comes along. Some promise something, and a later stop keeps it | Whoever hails her sits in a boat. An order can be learned; a boat makes up its own mind |
| **Wreck** | **finds** | One thing, unseen: an old order 45 in 100, a machine 25, spares 30 (3 districts). Keep it or leave it. To look further in she sends lights over: 2 for a second thing, 3 for a third | A wreck gives what it had, and it is dark in there |
| **Quiet water** | **spends** three watches | Mend 2 districts: one watch. Answer a petition: one. Drill an order: two | Nothing is ever free at once, but a day is long |
| **The Works** | **buys** | Three machines (40 or 60 goodwill), the page that lies open (30), an order struck out of the book (20, and 10 more each time). No orders for sale | It is aboard. Somebody lives in every machine, and goodwill is what they will still let you do |
| **Lamp** | **is given**, then **chooses** | Given: half of her dark lights come back, 4 lights more than she ever had, two more places for machines, goodwill as for a hard fight. Then one of three halls, each with a price | Morning mends. There is fire for one hall tonight |

- **Rarity.** Orders are plain, seldom or old: 62, 33 and 5 in 100, and an old one comes likelier by 1 with each that was not, until it comes. In the Dark one in four comes drilled, on the Last Mile all.
- **The pool, once it is whole:** 36 orders (15 plain, 12 seldom, 9 old: twelve for each of the three trades), 6 small ships, 30 machines, 10 pages, 6 halls. A plain or a seldom order is shown about once a run, an old one in every second. An order may come again after it was taken, never twice in one offer. A machine never comes twice.
- **For the three fights.** The trades are the toy's three plans. Full Side: One Great Side, The Boats, Give It Back. Six Sides: All on One Side, The Crowd, Give It Back. Her Shadow: A Full Side, Small Ships, Under Her. The small ships are Tug, Fighters and Bombers in Full Side and Her Shadow, Tug, Fighters and Beacon in Six Sides.

### Before the first fight

Three orders lie on the desk, one of each trade, all drilled. He takes one or none, and it is in his first hand. Beside them stands who waits at the first stop. She has 20 goodwill and the picked fight's own first deck.
After a lost run there is a fourth: the last order the last captain learned, drilled if it was.

### The six halls

Nothing here touches the fight's own rules, so they hold for any of the three; the second needs only that a turn has orders.

| Hall | Gives | Takes |
|---|---|---|
| The Winter Kitchens | Quiet water has a fourth watch | The Works asks 10 more for everything |
| The Choir Loft | One order more each turn | No light is mended after a fight |
| The Signal Room | On the chart the wheel answers at once | In every fight they go first |
| The Reading Room | An offer after a fight shows five orders | One has to be taken |
| The Long Stores | Two more places, and machines at half price | Quiet water has one watch less |
| The Night Nurseries | Four lights more | Every fight that costs a light brings a petition |

## What grows, and what each costs

| | Where | Costs |
|---|---|---|
| **Orders** | Every fight she wins; old ones from wrecks | A place in every hand to come. She gives few orders a turn, so a middling one is drawn instead of a good one. None may be taken, and that pays nothing |
| **Drilled orders** | Quiet water; the last two roads | Two watches of three, so four lights she does not mend. What is drilled changes what multiplies (a count, a reach, a condition gone), never only a number |
| **Machines** | Hard fights, the Works, a wreck | A place on her, and each takes something away in the fight. When the places are full a new one goes where an old one stood, and that one is gone |
| **Small ships** | Hails | What the hail asks, always in kind: a harder start to the next fight, a petition, a light. Lost in a fight, they are back for the next |
| **Ways to move** | The page in the Works; four belong to the Harbor, four to the Dark, two to the Last Mile | 30 goodwill, and in the fight what the Order Book says, each of another kind: her speed, a card, a side, what is loaded, a district. She keeps two at most; for a third one goes back into the book |
| **Lights** | Four with each lamp | The lamp |
| **People aboard** | Every fight, by the size of those she beat | Nothing, and it buys nothing. It only goes up, through every run |

**Pages on the first day.** Full Side has the Anchor and the Second Engine (Set Her Over), Six Sides has Set Her Over and the Long Swing, Her Shadow has the Bow Tugs (About) and the Telegraph. The other pages wait until these are liked.

## What a lost light costs after the fight

1. **One goodwill, after this fight and every one until it is mended**, two after a hard one. Five lights lost early on a road and never mended have cost a page of the Order Book by the lamp.
2. **Half a watch.** What is mended in quiet water is not drilled there.
3. **A petition**, each time a fight ends with half her lights or fewer: the dark districts write. A petition does nothing but lie in a hand. Not after a lamp; everybody is looking at the morning.
4. **At a lamp half of what is dark stays dark** (Hard). So the last fight of a road is not free either.

It never costs a rule of the fight, a machine or an order: she is weaker for it in what comes next and never in what she can do.

## How a run ends

- **Lost.** Her last light goes out and she stops. Those who fought her bring her home; it takes all of them. A portrait goes up with the name of the place, and there is an eighty-second captain.
- **What is left:** the people aboard, the letters of her name that Kit has read, the portrait, and one order in the desk. Nothing is unlocked: the wiki shows the whole pool from the first day, so that a run can be planned with it.
- **Won.** Three lamps, 24 lights, and the way home lit.

## The numbers

600 runs in each of three manners on Hard, `node walk.mjs 600`, with a stand-in for the fight; means over those who came to the last lamp. What it pays follows from the table and from how these three choose. How often it is won proves nothing yet: how much a card or a machine cheapens a fight, and how much each road asks, are guesses, set so that the planner wins a third.

| In a run | Careful | Planning | Greedy | Spire |
|---|---|---|---|---|
| Fights, hard fights, last fights | 10, 0, 3 | 9, 3.4, 3 | 7.4, 4, 3 | 22, 3 to 5, 3 |
| Quiet water, the Works, hails, wrecks | 5, 2.4, 3, 1 | 5, 2, 2, 1.7 | 3.7, 2, 2.6, 1.7 | 7 rests, 2 to 3 shops, 9 events, 3 chests |
| Goodwill earned; on entering the Works, spent there | 163; 55, 47 | 206; 61, 51 | 165; 62, 47 | about 720 gold |
| Orders shown, and taken | 32, 9 | 32, 10 | 28, 13 | 84 shown |
| Deck at the end, and drilled of it | 22, 7 | 24, 7 | 28, 8 | 24 to 25, a third to a half |
| Machines, pages, small ships | 2, 0.7, 1 | 5.3, 0.7, 2 | 5.8, 0.9, 2.6 | 12 to 16 relics |
| Lights lost in fights, mended in quiet water, petitions come | 42, 11, 2.5 | 45, 15, 2.6 | 33, 3, 3.7 | |
| Of 100 runs, past the first, second, third lamp | 80, 47, 15 | 79, 59, 33 | 48, 23, 12 | 9 win, whoever plays |

- **What the picked fight has to be set to, on Hard, for whoever looks three turns ahead:** a fight costs 2 of 12 lights, a hard one 4, a last one 7, and in proportion on the later roads. Counted on the three toys' own voyages (96 of Full Side, 96 of Six Sides, 128 of Her Shadow): their first fights cost 1.7, their second and third 7. So those are last fights. Hard ones, between the two, are still to be made.
- **What to aim at,** and what those guesses were set to show: whoever takes no hard fight comes past the first road as often as the planner and fails on the last two; whoever takes them all fails on the first.
- **Far from Spire on purpose:** half the fights and half the offers, as a fight here takes four minutes. Goodwill buys one thing at each visit to the Works, seldom two. Half as many machines, since each has a place on her and takes something away.

## For whoever builds it

1. **First the Harbor alone**, with the picked toy's cards, parts and line-ups: the desk, the chart with the late wheel, fight, hard fight, quiet water, the Works, the chain, the first lamp. Then hails and wrecks. Then the Dark, then the Last Mile.
2. **To be written, on top of the toy:** its 9 to 13 cards become 36 and 6 small ships, its 4 to 7 parts 30 machines; nine fights a road (three a trade), 4, 5 and 6 hard ones, three last ones, 24 hails, of which six are told.
3. **The wiki's plan.** `fight@<trade>` holds an offer of two draws from that trade and one from the others; `hard` two offers `given`; `works` is `buy`; the lamp is a `boss` that lets him `choose`; hails and what is in a wreck go under `hidden`. The rows' chances come from dealing some thousand charts.
4. **A chart is saved with the run and never dealt again from its seed**, for the table will change under a run that is under way.
5. **Only the picked fight can say** what the harder starts of `NEXT` are on its board. In Full Side, where she does not travel, "stopped" and "under way" are both the wheel's: a turn late, and already over.

## Thrown away

- **An order to buy.** Then goodwill mends the deck that her way should have made, and every way is the same.
- **A potion.** It is an order that arrives at once, and nothing aboard her does.
- **Small ships that are lost for good.** A second thing to keep alive beside the lights splits the one thread.
- **People aboard as money, or as a score with rewards.** The one number that only goes up must not be spent.
- **A hard fight that offers three machines.** He would plan for "a hard fight"; now he plans for *that* one.
- **A machine that goes dark with its district.** One more thing to look up in every fight.
- **Beaten escorts who stand down in the last fight.** It makes hard fights a duty.
- **Marks in the Harbor that hide something.** The first chart has to teach that the chart can be believed.
