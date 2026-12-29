# Balance

Page one is for whoever designs a game, page two for whoever tests one. Neither needs the other's.

**What it is for.** "It's fun to hit big combos and chunk through enemies but you have to earn it" (BRIEF 5.231). Breaking a game is meant to be possible, and takes a few
things all going right. A run in which they do not is still a run.

## 1. For the designer

**Twelve things.** The numbers behind them were counted from 3,139 public runs of Slay the Spire 2, or from ours.

1. **The foes ask first.** Three energy stay three energy; what a winner's turn deals grows from 11 to 60. That gap is what a deck is for. Write down
   what each act asks a turn, then the cards.
2. **Say what a turn of this game is short of:** energy, cards, quiet, a place. What gives it back is worth more than any number ([HOW.md](HOW.md), 2); what gives it back for nothing is this game's Pot of
   Greed. In Slay the Spire one card in thirty does, nearly always used up or asking something; energy and the card back at once is one in eighty, always rare ([how often taken](https://spire-codex.com/stats/cards?bracket=solo)).
   A card spent is no price where the hand fills again.
3. **Drawing feeds itself, and it tips.** Cards that draw *m* for nothing and are a share *f* of the deck show 5 / (1 - m·f) cards a turn: gentle, until half the deck
   draws two or a third draws three; then the deck comes whole every turn. Count the free ones; one that costs energy stops itself.
4. **Begin far from the deck a combination wants:** getting small is its price. Two cards are together in hand by turn 3 in 7% of fights with 30 cards, 16% with 20, 57% with 10; with three
   cards that draw two, 11, 34, 100. A hand that holds the whole starting deck gives the price away. Where cards are taken off you for nothing, set the last act by a deck of ten.
5. **Count only the pieces one has to find:** a starting card is none, a common half a one. Two named uncommons are both laid out by the end of Act 2 in 3 of 100 runs of Harrow, 5 or 6 of Delve!, Last Train, Only Skating and Pelagic, 9 or 10 of Santa Claude
   and the Beast, 15 of Moult, 22 of Mothlight; any of three for each of two places in 19 to 72. So **nothing that needs two particular finds is too cheap,** and what is too rare ever to be a plan wants a way to look for it: asking for a kind, a reward that
   leans, a shop that keeps one thing. In Cobalt Core starting cards were pieces, and one player won 20 of 21 runs ([launch week](https://steamcommunity.com/app/2179850/discussions/0/3960413951795917025/)).
   **Nothing is kept for later acts to curb it** (BRIEF 5.236): a great find in Act 1 is what a run is built around. Its price is how rare it is, that there is one of it, and what it asks.
6. **Too cheap? Dearer by one piece, not forbidden.** Make the card only this trick wants rarer, or used up; leave alone the one every deck takes. [Slay the Spire's makers](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
   want loops possible and "really rare". One hard foe in an act may answer it, seen ahead, never the last boss: he adds junk, or takes a piece away. `playsPerTurn` is for a
   program that would never end its turn, no rule of a game: set it where no person gets to.
7. **A run costs a health bar an act,** and an act gives it back. What one fight takes is what the next choice is about.
8. **Who goes for one trick wins about as often as who takes what is good:** he pays while a piece is missing. Who never pops off meets the same last act with half
   the deck. What helps only him: health back between acts, one certain offer before each boss, more places a combination can begin. Harder blows and thicker foes hit both.
9. **One thing that is attack and defence at once,** or a card good in both, beats two cards. Price it as both.
10. **The deck matters, or the cards are decoration.** Before a pool is widened: does a chosen deck go further than the one a run starts with, and does it matter which card one takes?
11. **A card for later** has to be made, or what is good later is good now. It costs something at once, or it pays for its kind: from the second of that kind on, climbing
    fast, and by the deck where a fight is too short to count in. The first offer shows what a deck can be about (`offers.first`), and the later ones lean that way (`offers.leans`).
12. **The last fight is one step above the act before it, and not the place where a whole run is set.** It takes about as long as any boss. Every way to win moves
    one bar, no rule caps a great turn, and the pool has several ways to grow damage for it. In its second half he does more, not only last longer.

**To begin with.** Not a target: the tester sets the final ones.

| | Begin with |
|---|---|
| Energy, hand; starting deck, health | 3, 5; 10 cards, 70 |
| 1 energy buys | a basic 6 damage or 5 block; a common 8 or 6; an upgrade a third more, or what it multiplies |
| A foe's health, Act 1 / 2 / 3 | plain 60 to 80 / 130 / 150, hard 80 / 145 / 275, boss 235 / 380 / 510; the first fights a third less |
| What it takes, of full health | plain 5 to 10%, hard 20%, boss 30% |
| Turns | plain 4, hard 5, boss 8, the last one too |
| An act | 5 plain, 2 hard, 1 boss, 3 rests (30%), 1 shop, 3 events |
| Getting rid of a card | a quarter of an act's money, then a third dearer each time |
| A trick, for a player who goes for it | three places to fill, not all by commons, each by two or three cards. How lucky must one be? About one run of ten has it by the end of Act 1, a third to a half by the last act: to look at, no limit |
| Cards shown and taken in a run | 90 and 15; 30 in the last deck, 12 of them made better |
| Passing an offer | 13% in Act 1, 40% in Act 3. Where it is never right to pass, a middling card costs the deck nothing |

## 2. For the tester

You are given a game and one question, and you give back a few lines. `pnpm yard count` answers most of them. Its player starts as a newcomer that sees health and nothing
else, plays the game and finds out for itself how to fight and what each card saves: nobody writes it a price list, and it learns any game on core or behind a
fight door ([`packages/count`](../../yard/packages/count/README.md)).

| The question | The command (`--game X`) | What is wrong |
|---|---|---|
| Does it get to know the game? | `pnpm yard count learn` | A game it does not come to play better has nothing in it to learn, or hides it |
| **How does the last fight go?** Asked before how often it is won | the won ones, one by one: turns, what moved his bar, the best two turns of each (`games/viviston/players/last.ts` prints it for that game; a new game writes its own) | Over twelve turns; one way in nine wins of ten; most wins by wearing him down; no built deck ends him early |
| **Does the deck matter?** | `pnpm yard count decks` | The starting deck, any card and chosen cards fare alike: the fights are over too soon for a deck to show, or ask nothing of it |
| When is this card better than that one? And in a deck of one kind? | `pnpm yard count cards --card a,b`, with `--beside c,d` | One is better everywhere (raise the other's own idea), or neither ever tells |
| Does it matter which card one takes? | `pnpm yard count cards`, its first line | Cards that differ by less than 4 of 100: they are near-copies, or the player cannot use them |
| What is always right, what never? | `pnpm yard count cards` | The top of the table in every column; the bottom in every column |
| What becomes of a run in which nothing came together? | `pnpm yard count decks`, its last two numbers | The unluckiest quarter of chosen decks pays in Act 3 as much as the starting deck does |
| Whom does a change hurt? | `pnpm yard count levers` | It takes more from the starting deck than from the chosen one |
| How soon do two cards meet? | `pnpm yard count draws --cards 20 --draws 3` | |
| How often does a run show a given card, thing, foe or event, and does a card come again? | `pnpm yard pools` ([all games](balance/pools.md)) | A rare oftener than a common; a given uncommon or rare in more than two of three runs; four or five offers in Act 1, where the Spire has nine; under ten cards of one kind of deck a run; the same foes in every run |
| **Which tricks break it, and are they earned?** | `pnpm yard count tricks` | Nearly everybody who goes for it has it; it then goes off nearly every fight; who goes for it alone wins clearly more than who takes what is good; no great turn at all. Early by luck is no fault |
| What is taken for nothing? | the same, its automatic takes | One with "no price" that is taken nearly always; more than about one card in thirty |
| Is there a turn without end? | `pnpm sim:loops` | It needs only starting cards and commons. A loop is no fault by itself |

**Aims, for the player that knows the game, on Hard.**
- **The last fight first:** about eight turns and hardly ever over twelve, won in more than one way, costing one step more than the boss before him. Then how often a run is won.
- **When too many or too few runs are won, his health is the last thing to turn,** and never alone: it moves that number every time, and what one feels is a slog. The last ship
  of HOLD FAST went from 195 to about 1,100 that way within half a day, and how its battles were won was counted only after the owner had called one a slog (27 December).
  Turn the way of building that wins too much, or the whole last act; then a little of his blows, his growth and his health together (BRIEF 5.199).
- Of five runs a chosen deck wins four where cards by chance win two and the starting deck one at most; a fight of the last act costs the chosen deck half of what it costs the starting one.
- Of the runs that leave Act 1, the fifth that left it worst wins two thirds as often as the fifth that left it best.
- One win in twenty at most is a walk through the last act. A deck in which all came together: one run in five to ten.
- A trick, once together, goes off in about seven fights of ten. A beginning: nobody publishes such figures.

**Four rules for reading.**
- A number has a ±. Two that overlap are the same.
- A count is worth no more than its player, and is taken with two before it is believed: by the same rules one that weighs 6 turns won 73, 56 and 23 of 100 with chosen cards, any and
  the first ten, one that weighs 16 won 95, 79 and 51. A card it plays badly looks bad, and a trick it does not see is reported as none; play the odd ones once by hand.
  And where every run of a player ends at one fight, in its first turn, look at the player before the fight.
- Strength is what a card saves in a deck, an act and a fight, on the same shuffles with it and without. There is no list from best to worst.
- A change made after the count is a new game: count again.

**What goes back:** one line for each answer: what, how sure, and one thing to try. Numbers are the tester's to set; what a card does is the designer's. Nothing here holds a build.
