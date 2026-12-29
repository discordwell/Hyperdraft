# Finance

You and a rival stand on a trading floor full of animals. Every Trader you hire is also a line of credit: you can borrow on it at any moment, and the bill comes at the end of the turn. Take the rival's 40 Capital before your own is gone.

The rules live in `src/engine/finance_core.py`, the cards and decks in `src/cards/finance/floor.py`, the seat at the table in `src/table/games/finance.py`, the bots in `src/ai/finance/`.

## The rules

**Start.** 40 Capital each, five cards, and two more for whoever goes second. Before the first turn you may swap any of your cards, once.

**Your turn.** Your Cash fills up: 2 on your first turn, then 1 more each turn, up to 5. You draw a card. Then play cards, borrow, repay and attack in any order. Cash you do not spend is gone.

**Borrow.** Every Trader has Credit. Put Debt on it, up to that much, from the moment it comes. Each Debt gives you 1 Cash now and is +1 Attack on that Trader for as long as it lies there.

**The Rate.** When you end your turn you pay today's Rate in Capital for every Debt you have. The Rate is 0, 1, 2 or 3. The tape shows today and the next three days, and a day is one turn of each side. So a day of free money can be seen coming, and so can the day that ruins you.

**Repay.** 1 Cash takes 1 Debt off, from the turn after you took it.

**When a Trader dies with Debt on it,** or is sent back to a hand, the Debt falls due at once: 1 Capital for each.

**Attack.** Once a turn. Line up any of your Traders that were here when the turn began. Each attacker is blocked by one Trader or by none, both hit at the same time, and what is not blocked comes off the rival's Capital. An attacker is spent until your next turn and cannot block. Damage is gone when the turn ends.

**An empty library** costs 1 Capital for the first draw, 2 for the next, and so on.

| Kind | What it does |
|---|---|
| Trader | attacks, blocks and borrows; eight fit on a side |
| Order | happens and is gone |
| Face-down order | lies hidden until what it waits for happens in the rival's turn, then springs by itself; three fit |
| Fixture | stays and works all the time; four fit |
| Gear | is worn by one of your Traders, and its numbers become the Trader's |

**Fast**: can attack the turn it comes. **Slips past**: cannot be blocked. **Tramples**: what its blocker cannot take goes on to their Capital. **Insured**: the first time it would die it stays, and its Debt is wiped out.

## What a turn asks

How much to borrow today, on whom, and whether you will be able to stand the bill. Debt makes a Trader hit harder and pays for the next card, but the Trader is then worth killing. A bill at Rate 0 is nothing; the same Debt two days later can cost a third of what you have. Borrowing everything every turn loses to a player who reads the tape. Never borrowing loses to him too.

## The decks

| Deck | Wants |
|---|---|
| **Bull Run** | Debt, as much as it can carry. Its Traders get better with every Debt, a Dove makes the Rate cheaper, gear raises the Credit, and past 8 Debt it is Too Big to Fail and pays nothing at all. |
| **Bear Raid** | Your Debt. It lends you money you did not ask for, raises the Rate, has a card for every Trader that owes, and in a Bear Market takes the Attack from those that do not. |
| **Old Money** | No Debt at all. It saves, draws, gains Capital, digs for the right card, takes rent from whoever attacks, and owns the floor late. |
| **Vulture Fund** | Deaths, its own above all. Every body that falls draws a card, bites the rival or feeds a Vulture, and the Debt of the dead lands on somebody else. |
| **Quick Money** | One attacker and a handful of cheap orders in the same turn: borrow, slip past, get ready again, strike twice. |
| **The Deep End** | You to move first. Its orders lie face down and spring when you attack, borrow or hire, and its Traders grow cheaper and harder to block while they wait. |

## The board

`frontend/src/table/games/finance/`: a parade on Wall Street. Every sign on it is a rule, and none is there for its looks alone.

- **A Trader is a balloon, and its Debt is the air in it.** It swells with each Debt. Under it stand a black pin (Attack; the point is up when it may attack, sideways when it is spent, down on their side), its Credit as dashed slips, red where there is a Debt, and a white patch (Health).
- **Red is money owed, black is an attack, gold is Cash.** Nothing else on the board has these colours. The small dashed coin behind yours is the Cash your next turn begins with.
- **The Rate is the weather**, and the four flags over the street are the days, today first. The red slips under a flag are the bills of both sides on that day (gold edge yours, blue edge theirs), with a skull where one would ruin them. The day's street is one of four pictures. Where a card has moved the Rate for everybody who has yet to pay, the flag shows what is paid, with the day's own struck out beside it; where one side alone pays another Rate, its slip says so.
- **Capital is a hanging banner.** What the attack lined up now and the coming bill would take is torn off below it, black and red, and the number over the tear is what is left, never less than 0. Where cards bring more than the bill takes, that much is pinned on as a light strip (+1): the number and its strips always add up. Both banners do it all the time, theirs too. A blow or a bill says large how much it took, all of it, also a last blow of 21 at 4 (`tells` in `Blows.tsx`): one number at a time, the one before is gone, and it begins by the clock of whoever strikes. While blows fall nothing of what was foreseen is left on anybody: a banner says what is. For the last blow the banner it goes for comes along its line to the middle of the street, all else goes dark, and it falls from there (`comesToTheMiddle`).
- **Every move is a place**: a Trader laid on the pump borrows one Debt, and one more for each pull down on the handle (`pull.ts`; time alone borrows nothing), on the coin it pays back the same way (a small red slip hangs on the coin while somebody can), up the street it attacks, back to your side it is called back, onto an attacker it blocks (`PLACE` in `src/ai/finance/port.py`). The slips and the pin under a Trader do the same with one click at a desk: a red slip pays back one, an open place takes as much as fills it (not on a phone held sideways: 15 px are too few for a finger). A slip with a lock on it was taken this turn and cannot be paid back yet; touched, it says so. What a Trader in the hand may not do, the coin, the pump and the street say when it is held over them.
- **Every blow is seen** (`Blows.tsx`): a Trader goes to what it hits and strikes in the way of its kind, one of seven, also when he takes something by his own text (Loan Shark, Hyena, Magpie). A balloon that dies bursts into scraps. An order or gear flies as its own picture to each thing it is for, and while a card of theirs is read a sight stands on whoever it is for. Numbers stand on the body they belong to; no word stands on the street.
- **One sign for death,** the frame's skull, at a Trader, a banner, a flag and the bell. The orange star is only the burst.
- **Every animal has a voice** (`calls.ts`), when it comes and when it strikes for 4 or more; a new Trader needs a line in `OF` there. What bursts sounds the deeper the larger it is.
- **All you have is about to be taken** (by this evening's bill, or by an attack as it is blocked now): a great bell and a heart once, and the edges of the street beat red as long as it is so (`peril` in `Board.tsx`).
- **The turn goes over** as a pennant with the great bell, gold down to you, blue up to them (`Turn.tsx`), in the gap between their numbers and the heads of yours.
- **The music** (`music.ts`) is a small street band: tuba, banjo or an old piano, brushes, a clarinet with the tune. Its tune is the pump, a low C and a note above it that climbs a half step with each stroke, and lets go. The Rate and the Debt make it hurry: with bills of 6 tonight (half of all Debt counts too) it goes over from 108 to 126 bar by bar and a typewriter joins. At 12 Capital and less on your side the band has left, and a tuba is alone with a drum that is a heart; on theirs it is the whole parade. There is no bell in it and no drum with sticks: both tell something here.
- **Three sizes** (`layoutOf`): a desk, an upright phone, and a phone held sideways (`side`, windows of 500 px and lower; the same bounds stand in `finance.css`). That one is as wide as a desk and half as high: its numbers are larger than the drawing would have them, and a balloon of the hand has its price at its shoulder and its name under it (from eight cards on none: they ran into each other). Debt and Credit stand there as numbers, as large as Attack and Health, the Debt below: a touch on it pays back, one on the balloon takes it up.
- **Nothing moves while you hold a card**, and at rest little does: the balloons sway in steps and the rain falls fifteen times a second, so that a computer without a graphics card draws the fullest street, eight against seven, some 39 times a second.
- A preview is of what happens when no face-down order springs, and it says it is not sure (`sure` is false) where one lies that might.

The balloons are pictures in `frontend/src/table/games/finance/art/`, drawn by `scripts/art/finance/make.py` from the models beside it, a Trader at four fillings. A new card needs a drawing there under its name (`draw`, "loan-shark"). The wiki (`src/wiki/finance.py`) shows the same files through `/api/pic/finance/`.

## For whoever builds on

- **What new players ran into** on 28 December 2026 stands in `docs/cards/hands/finance.md`, what their six matches say about the decks in `finance.balance.md` beside it. Nothing of the balance was changed for it.
- **Counted in whole matches (28 December 2026, [count.md](count.md)):** the six decks are even on the whole (45 to 55 of 100), but Old Money wins only 26 ±17 between two Hard players, 23 matches; its Golden Goose is played in 36 ±8 of 100 times it comes to a hand. No trick rules it; the Vulture Fund's Zombie Company comes nearest (28 great turns in 100 matches of the deck, 33 would).
- **The bot's judge is older than the rules it judges.** `src/ai/finance/judge.json` was learned with 1 Cash on the first turn (`FIRST_CASH` is 2). A card that is not in the file looks worthless to the bot, in the hand and on the floor: after a new card run `scripts/table/learn.py play finance` and `fit finance`, and let the new judge play the old one.
- **Regular blocks by a simple rule on purpose.** This is its weakness against Hard, chosen because it costs all six decks about the same. When it tried every block as Hard does, the decks that attack fell behind, Quick Money to 42 of 100. Hard wins 75 against it.
- **A change to a deck has to be counted on both levels,** which play the same lists as two different games: a swap that made Hard's table more even put Bear Raid at 61 on Regular. The lists in `DECKS` were picked for both at once.
- **Hard with 60 tries stands in for the site's Hard when decks are counted:** `python scripts/yardstick.py finance hard:tries=60`. Fewer tries are good for a first look only.
- **A Trader's Credit is at most one below its cost, and tokens have none.** With more a Trader pays for itself and a hand is empty on the second turn. The four exceptions are meant: Day Trader, Bull Calf, Unicorn, Zombie Company.
- **The pump and the coin are the only places with `meant`** (`Till.tsx`, `Place` in `kit/things.tsx`). A finger reaches 34 px round itself, so a Trader the coin would not have went to the pump beside it, and borrowed instead of paying back. `meant` says: what is pointed at is meant, also when it refuses.
- **The files in `assets/card_art/finance/fina/` are coloured squares that hold a place.** Every card that is served is drawn by `scripts/art/finance/make.py`.

**Tried, and did not work**

- Foreclose in Vulture Fund for its two Crash: 80 of 100 against Old Money, 77 against Bear Raid. No Crash at all is wrong too: 30 against the Deep End.
- Monopoly with a rent of 2, two copies, to lift Old Money: 62 over all, 76 against Bear Raid. One copy was never counted.
- A second Compound Interest in Bear Raid: it helps on Hard, and on Regular Bear Raid then wins 69 against Old Money.
- Choosing a list by 45 matches a pairing: three that looked mended fell back by 10 to 25 points on fresh deals. Take 100, and prove the pick on deals it was not picked by.
- A mood for Regular, its weights a little off in each match: the table no more even over 9,000 matches, and Regular weaker.
- For a finger that wanders on the second Trader of a Merger: to see at the end of the press where it ended. That end never comes when a press lasts over half a second, because the browser takes it for its own (`pointercancel`). A press on what is asked for counts as still for 18 px instead (`WANDERS` in `play.tsx`).
- More care before a face-down order on Hard: sending the cheapest Trader first is worth 6.7 points of chance less than what it does.
