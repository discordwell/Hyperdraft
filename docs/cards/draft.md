# Magic: the draft

Open packs with three others, build a deck out of what you took, and play the three. It ends with a record: 3-0, 2-1, 1-2 or 0-3. No two drafts are alike.

## The rules of a run

**The cube.** 240 real Magic cards, each only once: 36 of every colour, four for every pair of colours, 20 without a colour. A draft deals 168 of them.

**The packs.** Four at the table, three packs each, 14 cards a pack. Everybody takes **two** cards and passes the rest on: to the left, to the right, to the left. The first pack you open comes back to you with six cards left. After 21 picks you have 42 cards.

**The deck.** At least 40 cards, basic lands for nothing. The best 23 of your cards are laid out with 17 lands to begin with; every one is yours to change, before the first match and between matches.

**The run.** You play each of the other three once. They play each other at the same time. After the first round, winners meet winners.

**The spoils.** Whoever wins a match looks through the deck they beat and takes one card out of it. That card starts their next match in their hand, an **eighth card** on top of the seven, face up to the other side; it is none of the forty, a hand sent back for a new one keeps it, and as long as it is in the hand it does not count among the seven that may be kept at the end of a turn. Whoever wins again takes a new one for that place, and the old one is theirs to build with. It is a copy: the loser keeps theirs. After the third match there is nothing left to take.

*Why so.* As a card shuffled into the deck, the spoils changed nothing that could be measured (1.1 points of 100 more matches won, give or take 4), nor did a card that is certain to be among the seven. As an eighth card a cheap strong one is worth about 15 points, the largest creature of the table about 7, and any land or poor card about 6. So it matters, and it matters which.

A run can be left at any point, in the middle of a pack too, and taken up again.

## The rules of a match

Magic's own, one game, 20 life. What the table does for you:

- Mana is paid by itself, the lands your other cards need last.
- You put attackers and blockers forward one at a time and see what the fight comes to before you confirm it.
- You are asked for an answer when they attack, at the end of their turn, once they have blocked your attack or not, and where an answer would do less once the thing has happened: it can be countered, it is aimed at something of yours, a creature is about to outgrow your burn, the blows are about to fall. So you are when something of your own is about to take a creature of yours away: Mulldrifter's evoke, Ragavan at the end of combat. Only if you hold something for that moment. With "Ask me" on, whenever you could answer, before their attack too. (`src/ai/draft/stops.py`)
- The first hand may be sent back for a new one, one card smaller each time.

Ready decks, one for each pair of colours, are there for a match without a draft.

## What a turn asks of you

*In the draft:* these two cards, or the colour they would pull you into? What will still be there when this pack comes back? Is there already a card in my pile that this one was made for?

*In a match:* who can attack without being missed at home, what is worth holding mana for, and what do I give up for the card they just played?

## The ten pairs

Each pair has a plan, four cards of both colours that say so, and commons in both that serve it.

| | Plan | What it does |
|---|---|---|
| White blue | **Blink** | Play creatures that do something when they arrive, then send them away and back so that they do it again. |
| Blue black | **Ninjas** | Attack with small creatures that are hard to block, then swap one that got through for a ninja from your hand. |
| Black red | **Sacrifice** | Your own creatures are the price, and every death hurts them. |
| Red green | **Heavyweights** | Creatures with power 4 or more, and cards that pay for having one. |
| Green white | **Counters** | Play many small creatures and keep putting +1/+1 counters on them, until they are too big to block. |
| White black | **Lifegain** | A little life every turn, and something paid for each drop of it. |
| Blue red | **Spells** | Play a few creatures that get stronger with every spell, then cast several cheap spells in a turn and attack. |
| Black green | **Graveyard** | Fill the graveyard, then use what lies in it. |
| Red white | **All out** | A full table fast, then one card that makes everybody bigger. |
| Green blue | **Evolve** | Play small creatures first and larger ones after them: each larger one makes the small ones grow. |

Removal is cheap where it is narrow (only small ones, only nonblack, only attackers) and dear where it takes anything. Every rarity holds cards to build a deck around.

## What the screen must show

*In the draft*
- **Every card one may choose says in words what it does** (decided by the coordinator, 29 December 2026: "nobody can choose what to give back without knowing what it does"): in the pack, on the page of the prize and in the first hand each card lies there set anew, in the table's own type, no letter under 11 px (`Anew` in `magic/face.tsx`, `magic/anew.css`). On a phone fifteen cannot be read at once: there they are tiles, the one touched last stands large beside them with its words, and one more touch brings the next.
- The pack, large enough to read; which cards are chosen for this pick, taken back with a tap until the pick is confirmed.
- Your cards beside it, by cost and by colour, and the plan they are drifting towards.
- Which pack, which pick, which way the packs go.

*At the deck*
- The 23 and the rest, a tap moving a card between them; the curve; lands by colour with plus and minus; the count against 40.

*Between matches*
- The table of four: wins and losses, who is next and in which colours.
- After a win, the whole beaten deck laid out to take one card from, and beside your deck the place of the card that starts in your hand: the one won last lies in it and gives it up to the one held up. Then, beside the deck, that card.
- At the end, the record and all four decks.

*In a match*
- Everything any Magic board shows: life, hands, libraries, graveyards, lands and what they can still make, the stack from the top, each creature's power and toughness as they are now with counters, damage and words.
- In combat, what each lane comes to (who dies, what gets through) and both life totals after it.

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** playing well pays little with the ten ready decks: Regular beats Hard in 39 ±5 of 100, with All out in 51 ±15. The decks are even (45 to 55), and who begins wins 56 ±4.
- **The draft has a rules core of its own, `src/engine/draft_core.py`, and does not run on Magic's engine,** on which one match of Hard against Hard took 196 s. A rule or a card mended in one of them is not mended in the other. Only the page is shared, `frontend/src/table/magic/`.
- **The levels differ at the draft as much as at the table.** A drafter with better ratings won 61.6 of 100 against the same player with the old ones (800 matches), while a Hard that saw the other hand won no more than one that did not. To make a level stronger or weaker begin with `EYES` in `src/ai/draft/drafter.py`.
- **The ratings are fitted on how the decks lay before the first move** (`order` in the lines of `scripts/cube/play.py`). What a side has drawn by the end lets out who won, since the winner drew last.
- **Hard's attack with everything from a losing position is meant.** Played on 60 times each way, 72 such attacks won 55 of 100 and holding back 51.
- **A new moment in the core's `STOPS` changes the computer's play too,** since the core asks both sides there. What only a person should be asked, or not be asked, belongs in `src/ai/draft/stops.py`.
- **A player's match from before a change of the rules stands up only with the rules of that day.** A match under way goes on (the server keeps the position), but `scripts/table/hands/stand.py` plays its moves over again: a question that is new it passes, but another way to pay stops it. Then `git archive` the commit before the change and serve that beside the new page.
- **The eighth card is meant, and three of three new players took it for a fault.** The card taken from a beaten deck begins the next match in the hand; who draws on the first turn and cannot play discards. Since 29 December 2026 it does not count among the seven a hand keeps (`keeps` in the core): whoever went second threw a card away by turn 4 in 49 of 100 matches, now in none. Counted in 1,415 drafts, the same deals (`scripts/cube/prize.py`), wins of 100 with no card won, with one under the old rule and under this one: going first 73, 85, 85; going second 64, 71, 73.
- **One picture of anything:** `scripts/cube/stills.sh "NAME SIZE LAID DO..."` opens a match, a page of a draft (`run:pick:3`) or a set-up position (`scene:scripts/cube/scenes.txt:5`), presses, points, holds or drags, and takes the picture.
- **To see it:** `scripts/cube/run_films.sh "spoils2 desk"` films the draft's own pages at any stage (`lay.py` lays a draft down there), `scripts/cube/scene_films.sh` a set-up position of the table, for what is rare: a blade on a creature that cannot be destroyed, a crowd on a phone. Only cards of the cube can stand in it.
- **Every card wears one dress** (`Anew`), in the pack, in the hand, on its way and held up; the printed card is shown nowhere in the draft. It is laid out by the width that is free of it (container queries in `anew.css`): whole from 135 px on, below that a name plate over the picture with price and strength, below 66 px on a phone held upright the name along the edge. In a hand a card is as wide as the next one leaves it (`--t-step`), so nothing of it is ever under another. Words that would run over the edge are set smaller until they fit (`useFits`).
- **A table in a fight is seen and not read** (decided by the coordinator, 29 December 2026): signs and numbers. What a creature will come to is a mark at its corner, sized by the card, and attackers, marks and whoever may block are three lines of the field, so that lands and piles stay in sight.
- **On a small card** (a phone on its side, a full table) the name stands above, the signs and the numbers at the foot, and the counters and the damage as balls over the numbers. Whatever else is to stand on it takes none of these places: four points of one player came from two things on one corner (29 December 2026).
- **Whoever draws and has to discard for it is asked first** (Smuggler's Copter); a plain "you may draw" is simply done while more than ten cards lie in the library. Three players in two rounds called the other way a fault, and twice it was answered "meant so".
- **The music (`games/draft/music.ts`) is written round the sounds that were there:** your turn is D and A, theirs G, a win D major, a loss D minor. So it stands in B flat major and in the tunnel in G minor. Whoever gives one of those sounds another pitch looks at both ends of the piece and at its tunnel. The joints in the room `rails` are soft because the band has wheels of its own, and those keep time.
- **What the rules leave out:** X cannot be 0, and the order of own abilities that trigger together and of cards put on the bottom is not asked.

**Tried, and did not work**

- Playing matches on at random to choose between Hard's best lines: 50 of 100, and silly moves when it was trusted much. A deeper search, six guessed hands and eight replies against two and five: 49.6 (238 matches).
- New weights for the worth of a position: one fit named the winner 70 times of 100 where the old one named 64, and won 54.6 (238 matches); a later one won 48.1 (1,222).
- Another number of spells in a deck: 24 won 48.8, 22 won 48.6; twice the bonus for its plan 44.8 (1,040 matches each).
- The same deal numbers for every pairing of the ready decks: a deck then has the same first hand against all nine others, and a number about opening hands rests on a ninth of the matches (one fell from 69 to 48).
