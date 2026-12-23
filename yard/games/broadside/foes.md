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
| Boarder | 2 | 4 | Reaches a bay and shuts it for as long as it is there | Who takes it off her side? |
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

**Acts 2 and 3** have nine short fights with Boarder and Breaker in them. With the first deck and Bombers, a Frigate, Torpedo (+) and Corvette (+) they cost 1.0 to 3.3 of 12 in act 2 and 2.8 to 3.8 in act 3 (4 seeds each, so only the order of them is sure). The Breaker's hit goes on through what lies in the bay, or one Gun a turn would stop it for ever.
