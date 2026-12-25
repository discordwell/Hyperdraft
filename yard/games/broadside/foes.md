# The foes and the three ends: a first set

Each foe asks one question, and its shape answers "what does it do" before a word is read. **Size** is what must reach it in one turn. They aim, you see it, and what they aimed at is hit when the turn ends; the first thing in the line takes it, and that may be a small ship of yours or one of theirs. Every large hit is told two turns before. They hurt small ships too: a game where only she is shot at has no reason to bring a ship home.

| Foe | Size | Goes | What it does | What it asks |
|---|---|---|---|---|
| Flight | 1 | 5 | Goes for the nearest small ship of yours and hits it every turn; if none is out, her bays | Who guards the ones that are out? |
| Launcher | 2 | 4 | Keeps its distance on one side, sends a torpedo every second turn, 4 | Is there something in that lane? |
| Gunship | 5 | 3 | Comes beside her and fires twice every second turn, 2 each. What lies in the bay takes the first, and if it breaks, the second goes in | What lies in that bay, and is it worth it? |
| Chaser | 3 | 3 | Gets behind her, where no bay looks, 3 every second turn | Whom do you send back there? |
| Railgun | 6 | 2 | Seven spaces off, one shot of 6 down a line, told two turns before, every third turn. Whatever stands in the line takes its own hull off the shot, and the rest goes on. When it has fired it goes up to 6, to where she will be | Stand in the way, shove it off its line, or swing? |
| Minelayer | 3 | 3 | Every second turn a mine of 3 where her outline says she will be, and only where a swing still gets her out of the way | Clear the way, or turn? |
| Boarder | 2 | 4 | Goes to a bay, holds it shut and hits it for 2 every turn | How many ships can she send at once? |
| Breaker | 8 | 2 | She cannot crush it, only shove it aside. 4 every turn it lies against her | Can everything arrive at once? |
| Carrier | 8 | 1 | Sends a Flight every second turn, three at most, and keeps eight spaces off | How do you get there? |
| Shield Ship | 4 | 3 | Lies in the line between her and the greatest of them, and takes the shots | Shove it aside first |

**A fight begins with something already happening,** two foes or three, and more of them come, told two turns before. It lasts five to eight turns: after turn eight they break off, and it says so a turn before. Three to four fights of each kind of act 1, so that a second run is another one. From one stop to the next they grow. What they cost, for whoever looks three turns ahead on Hard with the deck of that stop: a plain one 2 of 12, a hard one 4, the end 5 or more.

**The ends, and every hard fight, are captains now: `duel.md`.** The foes of the table above are the short fights between them, and the ships that join a captain.
1. *Act 1:* a captain who never closes and lets flights work. She has to get there.
2. *Act 2:* a captain whose torpedoes all arrive in the same turn.
3. *Act 3, the Other One:* a ship and a deck as good as hers, who rams.
The Fort (it does not move, three batteries with an arc each) is a place one can choose to go to in act 2.

**Rubble** (`rubble` in `road.mjs`, `ground.mjs`): one to three rocks of two by two to a field, unevenly set, the middle open. Each has a reason, written behind it: cover from the first shot, or one of her three ways shut. No walls: in a row they read as paving. On it the short fights of act 1 cost 0.7 to 3.5 (6 seeds each).

**Hard fights** carry one part each, seen on the chart. Two for act 1, three each for 2 and 3.

**What moving them has changed (23 December).** A Gunship of size 4 with one shot of 4 fell to a single Torpedo, and whatever lay in a bay took its shot whole: no fight of act 1 cost the test player anything. With size 5 and two shots of 2 something has to arrive together, and an empty or a thin bay costs hull. A Railgun that a loaded gun could stop was no threat: its shot goes on through now. A Carrier of size 10 that kept sixteen spaces away was not reached in twenty turns.

**What the fights of act 1 cost,** of 12 hull, with the first deck and the test player who looks two turns ahead (9 seeds each; `node play/grid/shadow/count.mjs fights`): the plain ones 0.2 to 2.8, mean 1.2, none lost; the hard ones 1.3 to 2.7; The Carrier 4.9, a third of them lost. Plain ones last 4 to 8 turns, The Carrier 16. Fighter Cover and Minefield were too light (0.2) and are heavier now: 1.0 and 3.1.

**Acts 2 and 3** have seven short fights, and each asks one thing that no captain asks (23 December). There were nine; six of them cost the test player nothing, because all of them were Gunships to be shot as they came. Struck: a pack of Flights (The Carrier asks that), a lane of mines (Mine Belt asks that). The act's ground is part of each answer.

| Fight | What comes | What it asks |
|---|---|---|
| Small Craft, act 2 | Seven Boarders from every side, one Gunship | How many ships can she send at once, and what lies in the bay they reach first? |
| Escorts, act 2 | A Breaker, and Chasers behind her | Can eight reach it in one turn? If not, is she gone before it lies beside her? |
| Escorts, act 2 | Five Gunships, all in turn 3, their places told in turn 1 | What does she lay before anybody is there? |
| Ordnance, act 2 | Two Railguns, one line told in turn 1 and one in turn 2 | Where is she when they fire? The rubble goes along at half her pace and stops them |
| Small Craft, act 3 | Boarders at four bays, a Breaker behind them | Which first? With the bays shut, nothing of eight comes together |
| Escorts, act 3 | A second Breaker two turns behind the first | Toward the mass she swings at once and is away from both |
| Ordnance, act 3 | Two Railguns, a Shield Ship, the mass in her way | Which way round? |

What they cost of 12 with a deck from the middle of the act, 8 seeds each. *One turn* is a player who sees only the turn he is in: about what the first hand of a person paid. The other columns are the strongest player with one of his answers taken away.

| | strongest | one turn | never swings | ships stay beside her | no guns |
|---|---|---|---|---|---|
| Boarders | 1.0 | 4.0 | 1.0 | 1.8 | 0.8 |
| Breaker and Chasers | 0.0 | 3.3 | 4.9 | 3.0 | 1.1 |
| Five at once | 0.0 | 3.0 | 0.3 | 1.8 | 0.8 |
| Two Railguns | 0.0 | 11.9 | 10.6 | 0.6 | 0.8 |
| Boarders and a Breaker | 1.9 | 1.6 | 3.6 | 2.1 | 0.5 |
| Two Breakers | 0.8 | 4.0 | 1.5 | 2.9 | 0.4 |
| Railguns and the mass | 0.4 | 3.4 | 2.3 | 0.5 | 0.3 |

The one-turn player pays 11.9 against Railguns because he does not look at a line that falls in two turns; the page shows it. A Boarder only held its bay at first, and six of them cost nothing. Deck Guard makes Boarders harmless; that is what it is for.

**On Hard they come in a form of their own** (24 December; `hard` beside the fight's own foes in `road.mjs`). As above they cost the strongest player nothing in nine fights of ten: with a deck of Act 2 or 3 she breaks six to ten of size a turn, whatever comes needs two turns to bite, and it is told two turns before, so it was gone before it did anything. More of them, or in other places, changed nothing. So some of them have a **shell**: closed, twice their size breaks them, and they are open only in the turn in which they strike. What breaks them has to be there in that turn, and what opens in the same turn cannot all be broken. She crushes, shoves, holds and boards them as ever.

| Fight | What comes on Hard | What it asks |
|---|---|---|
| Small Craft, act 2 | A Boarder for each bay at once, closed Chasers behind her | Which bays does she give up, to have a blow left for the Chaser when it opens? |
| Escorts, act 2 | A closed Breaker ahead, closed Chasers one after another behind | Bow or stern? What breaks the one is not there for the other |
| Escorts, act 2 | Three closed Gunships down one side, and a turn later three down the other | Three open together. Which of them, and is she still where the others aim? |
| Ordnance, act 2 | Two lines on one side, and on the other two closed Gunships that open while a line falls | Out of the line and into the guns, or stay and break them? |
| Small Craft, act 3 | A closed Breaker on each side, and a Boarder for each bay before they strike | What goes out before the bays are held is all there is when the Breakers open. What goes out first? |
| Escorts, act 3 | A closed Breaker on each side in the same turn, the mass ahead, and two more later | One of the two can be broken. Which way does she turn from the other? |
| Ordnance, act 3 | Two lines across the only way, then a closed Breaker, then a Chaser | Which way round, when somebody is waiting there? |