# Looking ahead and trying a card

**What this is for.** For whoever builds test players for roguelike deckbuilders: programs that play hundreds of runs, and language models that play a few. It describes two tools such a player thinks with. `look` tells what a way to play this turn comes to. `weigh` tells what a card, a relic or a removal does to the deck. It says how they work, which mistakes we made, what each player may know, and how to prove any of it. The numbers come from our own games in December 2026.

**Not proven yet**

- That either tool wins anybody more runs, a program or a language model. No run has been played with them.
- That this look plays better than an older one that looked one turn ahead. An early version was as good on 45 real turns, in a quarter of the time. On none of those turns could anybody die.
- The price of a death (2.1). It is shown on made-up fights and on twelve small positions only.
- Any verdict of `weigh` outside the first act of one game.

## 1. The pieces

| Piece | What it does |
|---|---|
| **The door to a fight** | One small interface for every game: `might(s, n)` lays all that the page hides anew, by `n`. `legal`, `play`, `over` and `health` do the rest. The tools never look into a position, so one look serves every engine |
| **The quick player** | Plays a line on to the end of the fight. It is a very small turn search |
| **The look** | Takes the lines you name, or finds the best few itself: every first act there is, and the best turns of a bigger search |
| **Weighing** | Every answer on a screen fights the same fights with the same luck; whoever is plainly behind stops |

**Test the quick player before you trust the look.** Our first one ended the turn after each card it tried, so a drawn card was worth nothing to it. In one game it won 7 of 24 hard fights where our stronger trial player won all. The one we use now searches the turn again after each draw. In hard fights of the first act it kept as much health as the trial player, or more, in all eight games tried. We ask for this in every game: within a tenth of a health bar over 24 hard fights.

## 2. The look

All lines are played on the same deals. After the line the quick player plays on, and deals the hidden things again before each thought, so it never knows the next card or a hidden move.

**2.1 The price of a death.** Our first version counted a lost fight as 0 health. So dying was almost free, and all lost lines looked alike.

- With 70 health at most, a safe line kept 20, a risky one kept 30 but died 1 time in 10. The risky one came first in 97 of 100 questions.
- A stall that never won and kept 30 came before a win with 20, always.
- Against a foe who grew, every line lost in all 16 deals, and the look said "no clear difference" between hitting and guarding.

Instead: **a lost fight costs two full bars of health, and on top as much of a bar as the foes still have of theirs. A fight not over after 30 turns costs one bar. In a run's last fight only winning counts.** With this the twelve positions of section 7 went from 10.6 right to 11.7.

Why two bars: in real runs of a game of this kind a full bar of health went with 10 more wins in 100 in the first act and 30 in the second, and a death costs the 28 or 45 one still had. That is 1.5 to 3 bars. A link and no cause, so begin with two.

**2.2 How many deals.** A death of 1 in 10 stays unseen in 73 of 100 looks with 3 deals, in 43 with 8, in 19 with 16 and in 3 with 32.

- A program: 8 deals at least. 32 if a deal was lost, or if health fell below a fifth in one.
- A language model: 16, and 64 while a death is still possible.

A look that stops after three turns never sees what pays later. Look to the end of the fight.

**2.3 The whole turn.** Do not say "this act, and the rest by the quick player". Nobody can play that. Print every act up to the first thing that shows something new.

**2.4 Each foe by himself.** Say who is down and by when. Follow a foe by his number, not his name: many fights have two of a kind, and one version of ours said both were down when one was.

**2.5 When to ask.** When two lines are close or somebody may die. A strong program for a game of this kind looks ahead only in its hardest fights, and only where its first choice is less than 90 in 100 sure ([AlphaDefect](https://arxiv.org/html/2611.31076v2)).

**2.6 What a run has few of.** By the health of one fight a thing that lasts a whole run always pays: our look opened all four of Santa Claude's presents on the first foe of the first night. Close such a button to the quick player and to the search, but in the last fight and where he would die without. Say in the answer that it is kept, and let a line that names it do it.

**No more work on** the rule for choosing or on depth. From 8 deals on take the highest mean: on 87 recorded turns it hardly mattered whether the search's first line was left at once, at one error or at two. And that program gained nothing from 128 or 256 tries over 32.

## 3. Weighing

1. **One copy.** Take the option by the engine's own step. We once put in three copies to see more of a card, and that hid a good card wholly, twice.
2. **Always name the one that is ahead.** Someone must pick anyway. In a sum with four options, leaving one's own choice only beyond two errors gave away 0.022 of a health bar at each reward, taking the highest mean 0.008. A program counts its own guess as ten trial fights: (fights x measured gain + 10 x guessed gain) / (fights + 10).
3. **Three answers.** "Clearly better": ahead by two errors and a tenth of a bar. "Clearly worse". "Ahead, but too close for fights to tell". After 40 fights the error is still about 3 health of 70. On eight real rewards the best two lay 0.006 to 0.32 of a bar apart, and four of them would have needed 446 to 8,258 fights.
4. **Spend on the best two.** After 24 fights only these go on.
5. **Money, and what pays outside fights.** Say what an answer costs and what it pays outside fights, both in health. Rank a shop by gain for its price. At the last shop money counts 0. Where something pays only outside fights, say "fights cannot price this".
6. **Health.** Fights before the next healing start at the health the run has now. Print the health a fight started with.
7. **Fights that can go either way.** In one game two fights in five were lost with every card and told nothing.
8. **Partners.** A card that wants what the deck lacks is tried again beside its partner. One often drawn and seldom played gets no verdict: "my player cannot use it".

**An answer may be a whole deck.** Lay decks from recorded runs side by side as they stood after the first act, and let each fight the second. That shows whose decks are ready for it.

**Kinds of game that need something else**

| Kind of game | What to do |
|---|---|
| The deck is packed anew between fights | Weigh with the deck packed anew for each fight |
| The foe chooses while you choose | His choice is no luck to be averaged. Set each plan against each of his, and work out the odds |
| Rules put moves in that no list of the foe has | Test there first that nothing hidden leaks (4) |
| Fights with later waves, foes who change their round | The same |

## 4. Who knows what

One switch, set when a run begins: `page` or `all`. The tools have no flag for it.

| | `page`: the beginner who knows the genre | `all`: the gold standard |
|---|---|---|
| Reads first | Part 1 of GENRE.md | and the decks this game is known for |
| A foe's later moves | The order, where the page tells it. Else the moves he has shown in this run, and any of them while his round is not known | the wiki |
| His marks, switches, reactions | What he has met | the wiki |
| Fights to weigh by | Foes met, made bigger: hard 1.3 times the health, boss 3, next act 2.2. The answer says so | the real ones that can still come |
| A partner | a card seen going by that feeds it | the pairs our counts found |
| Too close to tell | the deck in mind | what the card did in whole runs |
| Slips | overlooks a thing in one turn of five | none |

**The beginner has not opened the wiki's pages on foes.** If a program and a language model are to be the same person, they must be told the same.

**Keep the seed and the order of the pile out of the player's reach,** out of what it prints and out of any folder a language model may read.

**The leak test.** Change everything the page does not show: seed, pile, later moves, marks, switches, reactions, later waves. The answer must stay the same to the letter.

## 5. How it is asked

The best comes first, for a reader trusts a number too soon. Refuse a line that cannot be played, with the reason; never play it in part. Tell this turn and the next in full. Tell the end as a comparison, for it is what a hasty player keeps and not what the reader would, and the risk as a bound.

A real turn of one of our games, as its page shows it: 70 of 70 health, three foes. One is a Bomb that goes off for 21 next turn. The names are changed. The numbers are measured on 16 deals; the words are a proposal.

```
A is best: about 10 health more than B when a hasty player finishes both.
A  take hold of Bomb; take hold of Raider; throw Raider at Bomb; end
   now -9, Bomb and Raider down; next turn 0; the turn after 0; won in 4 to 5 turns
B  take hold of Raider; throw Raider at Gunner; take hold of the wreck; end
   now 0, Raider down, Gunner at 11; next turn -19; won in 2 turns
Neither died in 16 deals: up to 1 in 6 is still possible.
A gives up 9 health now, against B.
```

## 6. Budgets

Bound the work by deals and fights, never by the clock, so that a question has the same answer on every machine. Processor time of one thread:

| | |
|---|---|
| Quick player, one hard fight | 0.06 to 0.75 s in seven games, 5 s in the eighth |
| Look, 16 deals, lines found by itself | 1 to 6 s |
| Weigh, four answers, up to 72 fights each | 24 s |

A program weighs only where its own first two choices are close, and keeps the answers for fights that come up again.

## 7. Twelve small positions

Six pairs. Each is one hand twice with one fact changed, so nobody passes by habit. One energy a turn. The numbers are the health lost to the end of the fight: by the best turn, against the best turn that does the other thing with the card. A solver checked them over every draw.

| | Play this card? | a: yes | b: no |
|---|---|---|---|
| 1 | **Bleed 5 to grab him,** or toss for 9 | He has 27 health and strikes for 14 before he is down: 5 against 14 | He has 18 and is down first: 0 against 5 |
| 2 | **3 more on every hit from now on,** or hit for 6 | He has 36 and strikes 8 a turn: 32 against 40 | He has 12: 8 against 16 |
| 3 | **Stop his move, once a fight** | The blow of 20 comes now: 5 against 20 | It comes next turn: 5 against 20 |
| 4 | **Guard 8,** or hit 6 | He burns down by himself: 2 against 10 | He grows by 6 a turn: 22 against 34 |
| 5 | **6 to both,** or 10 to one | They have 12 and 12: 12 against 18 | 10 and 20: 12 against 18 |
| 6 | **Draw a card,** 2 of 5 win at once, or guard | 6 health, no guard saves you: you live in 40 of 100 against 0 | 10 health, a guard lives and wins next turn: 100 against 40. A winning card lies on top |

They name a fault: who peeks at the pile fails 6b; who has seen only this one move of the foe fails 1a and 3b, and must. **They are no proof:** one energy, mostly two cards, and an earlier tool was mended until they passed. Beside them belong positions with more cards and energy, written by somebody who has not seen the code, and asked once.

## 8. How to prove it

1. **A hundred turns that matter:** bosses, hard fights, later acts, and only turns where some line dies in the judge's fights. The judge is the strongest player with 40 fights a line. His own line goes on the list, and we count how often the best line was missing from ours. The look is better only if it dies less there.
2. **The same fights:** 300 fights of recorded runs, begun anew at the same deck, health and shuffles, with the tool and without. This shows about 1 health a fight.
3. **Whole runs:** the same seeds with the look, with weighing, with both and with neither. 120 pairs show 14 wins in 100 and hardly less. Weighing is judged by this alone.
4. **Does it foretell truly?** Each run writes down what the look said and what came. The bad case has to come about one time in ten.
5. **The language model:** the same 20 fights with the tools and without, health kept. Six runs each way are for reading, not for counting.

## 9. Where it can fail

- **A steady player with a wrong habit** is the dangerous kind to play lines out with ([An Analysis of Monte Carlo Tree Search](https://doi.org/10.1609/aaai.v31i1.11028)). Ours goes on guarding against a foe who grows, and dies of it. The price of a death hides that and does not cure it.
- **Knowing hidden things flatters.** One public program, spire-mentor, won 81 of 100 runs with the true order of the pile and 56 without; AlphaDefect only 3 more. So measure your own, by the leak test.
- **Stand-in foes cost half the gain or more** (15 rewards of one game). The beginner's weighing will be weak, and should be.
- **In a deck of 25 one card is seldom drawn.** All our trials had 11 to 13 cards. More answers will be too close to tell.
- **No game should be made easier or harder** on these players' word before the 300 fights are played for it.
