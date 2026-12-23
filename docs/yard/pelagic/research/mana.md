# The deck's mana: the published tables and their reasons, the reasoning as formulas, tables for 15 to 40 cards, the tools that answer it, and the button's line

Stage T1 research for `pelagic`, round 1, unit `mana`, read on 2026-12-19. It answers LN2023 and LN2007 (the mana
mathematics, read from the published writing before the button is built) and LN2006 and LN2030 (one button sets how
many sources and of which colours the deck holds, says why in one line, and the player can overrule it)
[read: yard/runs/pelagic/late-notes.md, LN2023, LN2007, LN2006, LN2030]. No research in the repository held this
before; the repository's own mana base picker is read as what the repository already does
[read: src/decks/heuristics/manabase.py, section pick_lands]. The tables come from `mana/table.py`, which computes
them by exact sums and checks itself against every published figure it was built from (`mana/published.json`). It
proposes no card, rule, number or name for Pelagic: its formulas take the design's numbers as arguments, and it ends
in questions [read: the architect's contract for T1, unit 5 and rule 11].

**Tags.** **[read Rn]** means source Rn in this file's References states it; a path names another file.
**[counted: how, over what]** gives the method and the population. **[inferred: from ...]** names what it follows
from. **[judged]** is my opinion. A figure here is a direction for later stages; the reason beside it is what they
take (L80) [judged: this file's convention, after the architect's rules 3 and 6].

## 1. Findings

- **The published method is rebuilt and checked.** `table.py` computes Karsten's coloured-source tables by exact
  sums and reproduces his 2022 40-card table whole (19 of 19), his 60-card tables at 25 and 30 sources whole, his 2018
  40- and 60-card tables whole, and every figure of his 2017 land-drop tables (168 land drops, 21 expected hands, 21
  flood figures). Three figures miss by one source at the margin, where his figures are simulated; his 99-card figures
  use Commander's free mulligan and are not modelled (sections 3.5 and 4) [counted: table.py's checks, 374 figures
  of published.json against tables.json].
- **The consistency the tables aim at is one writer's judgment, and he says so.** Karsten asks 90% for a one-mana
  spell and one point more for each mana above, "based on my deck building experience and on reviews of successful
  tournament decks", and counts only games that drew enough sources, so the colour mix is judged apart from the count
  (section 2.1) [read R1]. No Wizards text read gives a probability; its guides give counts (section 2.3)
  [read R6, R7].
- **The designers read want some screw and flood, and the makers who removed sources from the deck say why.**
  Rosewater lists five upsides of mana screw; Karsten calls screw and flood "good for the game" when infrequent and
  says the rate "shouldn't be 0%, as in Hearthstone"; Duke says the variance "enriches Magic". Garfield "wanted no
  land" in his next game; Hearthstone's makers gave a crystal a turn for speed; Runeterra's named "in-game randomness
  is too high"; Gwent pays costs in deck building (section 2.4) [read R4, R7, R8, R9, R21, R22, R23].
- **A deck of 15 cards can promise less than a deck of 40, though its early draws are a little steadier.** At the
  count for a mean cost of 3, a 15-card deck holds 6 sources: no spell of mana value 7 can be cast on curve, a
  two-pip two-drop asks 5 of the 6 in its colour, and drawing 8 sources is impossible. At an equal 40% share it hits
  three sources by turn three in 93.1% of games against 89.6% at 40 cards, and five by turn five in 49.4% against
  52.4%; rounding the count makes a sawtooth between neighbouring sizes (section 5.1) [counted: table.py's exact
  sums, London mulligan as modelled, on the play, decks of 15 to 40].
- **Two colours fit the count; double pips in both colours, and three colours, do not.** With both colours casting a
  single-pip three-drop on curve, the needs fit inside the count at every size from 15 to 40. With a single-pip
  two-drop in each, they fit at 14 of the 26 sizes. With a two-pip three-drop in each, they fit at none without
  sources that make both colours (2 such sources at 15 cards, 7 at 40). Three colours each with a single-pip
  three-drop fit at no size, and with a single-pip four-drop only at 15 (section 5.4) [counted: the D5s table, on the
  play, decks of 15 to 40].
- **Three tools already add sources for the player, and none says why in a line.** Arena's Suggest Lands adds basics
  by the deck's colours to 24 or 17 and switches itself off when the player edits lands; Magic Online's Add Basic
  Lands suggests basics to the minimum deck size from the deck's mana symbols and asks the player to check an
  off-colour card; Forge's dialog splits basics by the share of coloured symbols and shows each colour's share as a
  percentage (section 6) [read R14, R26, R15, R17; inferred: from the four sources, none shows a reason or a
  probability].
- **Two games smooth the opening hand instead.** Arena's best-of-one draws two hands from two shuffles and leans to the
  one whose spell and land mix is nearer the deck's average, colour aside, "to reduce the variance inherent to the
  game"; Eternal's first hand always holds a power card and a non-power card, and its redraw holds 2, 3 or 4 power
  (section 6) [read R11, R24, R18].
- **The button's line can be computed in a few lines, and it does not say whether its counts meet the aim.** `table.py answer`
  turns a deck's costs into "N sources: a of one colour, b of another, for a curve of c". On a 39-card deck with a
  two-pip three-drop in each colour it prints "16 sources: 8 of one colour, 8 of another", while those two spells are
  cast on curve in 70.2% of games against the 92% aimed at; the line reads the same whether the aim is met or not
  (section 7) [counted: table.py answer on four example decks].
- **Cheap card draw and sources that are not basic are counted by rules of thumb.** Karsten's 2022 count takes 0.28
  of a source off for each cheap card-draw or ramp spell; his coloured-source article counts a dual source fully for
  both colours, a fragile mana creature as half a source, an artifact that makes mana as three quarters, and calls
  these estimates (section 5.2 and 5.3) [read R1, R3].

## 2. The published writing (D5t)

### 2.1 Karsten's coloured sources: three versions

- **2013.** Karsten asked how many sources of one colour a 40-, 60- or 99-card deck with 17, 24 or 40 lands needs to
  cast a spell by a given turn with 90% probability, under the Paris mulligan (a hand of 7 with 0, 1, 6 or 7 lands is
  sent back, a 6 with 0, 1, 5 or 6, a 5 with 0 or 5). He conditions on having drawn as many lands as the spell has
  coloured pips. A 100% guarantee, he notes, would need 54 sources of a colour in 60 cards for a one-mana spell on turn
  one. His tables are images and were not read; his comment on them is: "the classic 9-8 mana base is often not
  sufficient for a two-color deck with double-color requirements in both colors", and he would discourage splashing a
  third colour [read R5].
- **2018.** The same question under the Vancouver mulligan (a free scry after a mulligan, the colour kept on top),
  17, 24 and 40 lands, the spell cast on curve (turn M for mana value M), conditional on at least M lands by turn M,
  at 89 + M per cent [read R2].
- **2022.** The same under the London mulligan, with 17, 25, 35 and 41 lands for 40, 60, 80 and 99 cards, "one
  higher than what I assumed in preceding" articles, closer to his land-count work and to Duke's 2021 article. His
  mulligan model sends back a 7 with 0, 1, 6 or 7 lands, a 6 that holds 0, 1, 5 or 6 after bottoming, a 5 with 0, 1
  or 5, and keeps any 4; it bottoms toward three lands. His figures are simulated in Python. He assumes "the only mana
  sources are lands, and there is no card selection", and says the tables still hold "for decks that are close to
  satisfying this assumption (say, zero to four card draw spells or mana creatures)" [read R1].
- **His reasons, 2022.** "Due to the randomness of your draws, you can never attain 100 percent consistency in
  practice." Ninety per cent on the play is "a good number to aim for", higher at the top of the curve, because a
  one-drop missed on turn one can be played later while a five-drop missed on turn five "can have a massive impact".
  He conditions on drawing enough lands because "I am not interested in mana base failures due to not drawing enough
  lands": the colour mix is a separate question from the count [read R1].
- **Gold spells.** He works out each colour's need apart, then raises every need by one, since a spell that needs two
  colours is cast only when both are there; he calls this "an imprecise hack" that "generally leads to good results"
  [read R1].

### 2.2 How many sources in all: Karsten's two land-count methods

- **2017, land drops.** Exact probabilities of having k lands by turn k, the expected size of the kept hand and the
  chance of flood (at least 8 lands by turn 7 on the draw), for 60 cards with 17 to 28 lands and 40 cards with 12 to
  20, under the Vancouver mulligan with a land kept on top by the scry. He adds a regression over 110 decks
  [read R4].
- **2017, his reason for keeping some screw.** "As long as they're relatively infrequent, they're actually good for the
  game. Little bits of variance give weaker players a chance to beat better players, lead to games that play out
  differently every time, add excitement to draw steps, and make for interesting deck building decisions." And: "I'm
  pretty sure it shouldn't be 0%, as in Hearthstone" [read R4].
- **2022, a regression over winning decks.** Every 60-card deck with more match wins than losses in events on MTG
  Melee and Magic Online from 2020-07-01 to 2022-07-01, outliers removed: 95,143 decks. The fit is lands = 19.59 +
  1.90 × mean mana value − 0.28 × cheap card-draw or ramp spells + 0.27 × companion, with R² 0.395 and a root mean
  square error of 2.75 lands ("Not great, not terrible"). At a mean of 3 he advises "25 or 26 lands" and one land fewer
  for every three or four cheap spells. For 80 cards he scales every term but the cheap one by 80/60, saying "larger
  deck sizes are always associated with higher risks of mana screw or mana flood". For 99 cards he gives a formula of
  its own that takes Commander's free mulligan and draw into account [read R3].
- **The 1990s rule.** "A third creatures, a third noncreature spells and a third lands" [read R3]; Duke recalls 20
  lands in 60 as the default then [read R10].

### 2.3 Wizards' land guidance for 40 and 60 cards

- **Sutcliffe, 2016, on booster draft.** "Forty cards, and no more." "Seventeen lands is the industry standard", with
  eighteen or sixteen rarely; "when in doubt, lean toward running more lands". Basic lands are free and need not be
  drafted: the store has a land station. Two colours are often split nine and eight, sometimes ten and seven
  [read R6].
- **Duke, 2014, "The Basics of Mana".** "Traditional knowledge is that lands should make up a touch over 40% of a
  deck": 17 to 18 in 40, 24 to 25 in 60, "a tried-and-true structure". For a colour in the opening hand: at least ten
  sources of it in 40 (eleven or twelve to be safe), fifteen or sixteen in 60 (seventeen or eighteen). Mana creatures
  do not count one for one: they need lands first, die more easily, and a player still wants a land a turn. Three
  colours equally is "possible, but difficult". His reason for the variance: a game lost to mana is "aggravating and
  unfun", but "variance in the number of lands you can draw is actually something that enriches Magic" [read R7].

### 2.4 Why sources sit in the deck: the designers on screw and flood

- **Rosewater, 2006.** Asked of design-intern applicants: "Explain three positive ways 'mana screw' affects Magic."
  His answers: it gives anyone a chance to win ("a little hope goes a long way"); it gives anyone a chance to lose, a
  scapegoat for the ego ("a built-in relief valve"); gameplay variance ("no two games play the same"); more dramatic
  comebacks; and skill in deck construction, since good players build to limit it. He calls himself "one of four guys
  on the planet" who see screw as a net positive [read R8].
- **Garfield, 2001, on his next game.** "I wanted no land – I didn't like that Magic had about 40% boring resource
  cards in the deck" [read R9]. His essay on making Magic gives no reason for lands [read R25].
- **Hearthstone's makers, 2013.** "Having mana crystals as a resource you gained per turn kept the speed up because
  you aren't waiting for resource cards each turn"; games on mobile must end sooner; resource destruction was removed
  so players would not feel "doomed" [read R21]. The Hearthstone Wiki sums the same panel: land cards were "elaborate
  and cumbersome", and a crystal a turn lets a game reach its climax sooner [read R20].
- **Runeterra's makers, 2019.** In their reveal, the design director and the executive producer named four problems of
  card games, one being "in-game randomness is too high"; Runeterra gives one mana a turn to ten, with up to three
  "spell mana" kept from unspent mana. This is read through Deconstructor of Fun's account, not Riot's own words
  [read R22].
- **Gwent's makers, 2022.** Gwent has no mana in the fight: each card costs provisions in deck building (150 and the
  leader's share, at least 25 cards). "The game is at its core an auction", and the provisions system raises
  questions "similar to ones you might ask yourself about your mana curve or your land spread in other games"
  [read R23].

### 2.5 Where other writers differ

- **Duke, 2021, "Add two lands to your deck!"** In best-of-three Standard and Historic, at least 24 lands even for
  mono-coloured aggro, about 27 for "normal decks", 30 or 31 for ramp. His reasons: "we're massively more likely to
  make an error in the direction of playing too few lands"; missing an early land drop usually loses, while flood is
  rarer to lose to now that threats snowball and cards replace themselves; and lands that do things are good [read
  R10].
- **The count moved up over time.** 20 lands in 60 in the 1990s, 24 to 25 in Wizards' 2014 guide, 25 to 26 in
  Karsten's 2022 fit, 24 to 27 and more in Duke's 2021 advice [read R3, R7, R10; inferred: from the four
  dates].
- **Karsten against the 9/8 split.** Wizards' guide calls nine and eight the usual split of 17 [read R6]; Karsten's
  2013 article says it "is often not sufficient" with double pips in both colours [read R5], and section 5.4 counts
  how far short it falls [counted: table.py at 40 cards, 17 sources].

### 2.6 D5t, the published figures

A row a published figure. "Reproduced" counts the figures of published.json that `table.py` gives exactly
[counted: table.py's checks over published.json; read R1, R2, R3, R4, R5, R6, R7, R10].

| Figure | Where: author, site, title, date | The deck it was for: size, format, mulligan rule | The reasoning behind it | Reproduced by table.py: yes, no, or how far | Cite |
|---|---|---|---|---|---|
| Sources of one colour to cast a spell on curve, by cost: in 40 cards 9 for a single-pip two-drop, 12 for a two-pip three-drop, 14 for a two-pip two-drop; in 60 cards 13, 18 and 21 | Karsten, TCGplayer, "How Many Sources Do You Need to Consistently Cast Your Spells? A 2022 Update", 2022-08-02 | 40, 60, 80, 99 cards with 17, 25, 35, 41 lands; 60 cards also at 20 and 30 lands; on the play; London mulligan as he models it; Commander with a free mulligan and a draw on turn one | 89 + M per cent, conditional on M sources by turn M; never 100%; the top of the curve matters more; colour judged apart from count | 40 cards 19 of 19; 60 at 25 and at 30 sources 19 of 19 each; 60 at 20 sources 18 of 19; 80 cards 18 of 19; 99 cards not modelled | [read R1] |
| The same table, earlier | Karsten, ChannelFireball, "How Many Colored Mana Sources Do You Need to Consistently Cast Your Spells? A Guilds of Ravnica Update", 2018-10-10 | 40, 60, 99 cards with 17, 24, 40 lands; Vancouver mulligan, the scry keeping the colour on top | the same aim | 40 and 60 cards 15 of 15 each; 99 cards 14 of 15 | [read R2] |
| 90% by a turn, flat | Karsten, ChannelFireball, "Frank Analysis – How Many Colored Mana Sources Do You Need to Consistently Cast Your Spells?", 2013-12-31 | 40, 60, 99 cards with 17, 24, 40 lands; Paris mulligan | 100% is out of reach; 90% "sufficient"; conditional on enough lands | no: its tables are images, not read | [read R5] |
| P(k lands by turn k) on the play and the draw, the expected kept hand, P(flood); in 40 cards with 17 lands on the play, 91.6% three by three, 77.0% four by four, 59.0% five by five | Karsten, ChannelFireball, "How Many Lands Do You Need to Consistently Hit Your Land Drops?", 2017-05-30 | 60 cards with 17 to 28 lands, 40 with 12 to 20; Vancouver mulligan, a land kept on top by the scry | exact probability; screw and flood good for the game when infrequent | yes: 168 land drops, 21 hands, 21 floods | [read R4] |
| Lands = 19.59 + 1.90 × mean mana value − 0.28 × cheap spells (+ 0.27 for a companion); 25 or 26 at a mean of 3 | Karsten, TCGplayer, "How Many Lands Do You Need in Your Deck? An Updated Analysis", 2022-07-29 | 95,143 winning 60-card decks, 2020 to 2022; 80 cards by scaling; 99 cards by its own formula | the mean of decks that won; R² 0.395, error 2.75 lands | 60 cards at a mean of 3: 25, inside his 25 to 26; 99 cards not modelled | [read R3] |
| 17 lands in 40, often split nine and eight | Sutcliffe, Wizards of the Coast's site, "How to Booster Draft", 2016-04-05 | 40-card booster draft; no mulligan named | "the industry standard"; lean to more lands when in doubt | yes: the 2022 fit gives 17 for 40 cards at a mean of 3 | [read R6] |
| 17 to 18 lands in 40, 24 to 25 in 60; 10 sources of a colour in 40 (11 or 12 to be safe), 15 or 16 in 60 (17 or 18), for that colour in the opening hand | Duke, Wizards of the Coast's site, "The Basics of Mana", 2014-08-18 | 40 and 60 cards; no mulligan named | "a touch over 40%"; tried and true | the counts: yes at a mean of 3; the colour figures are the chance of a source in 7 cards with no mulligan, 89.1%, 91.6% and 93.6% at 10, 11 and 12 of 40, and 88.2% to 93.0% at 15 to 18 of 60 | [read R7] |
| At least 24 lands in 60 even for aggro, about 27 for most decks, 30 or 31 for ramp | Duke, TCGplayer, "Your Land Count is Too Low! - Strategy Highlight", 2021-10-04 | 60-card best-of-three Standard and Historic, land and spell cards counted as lands | too few lands is the likelier error; early misses lose | not a check: above the fit by design | [read R10] |

## 3. The reasoning, in words and as formulas

### 3.1 Drawing sources

A deck is shuffled, so the cards seen by a turn are a random handful drawn without putting any back. The chance of
seeing exactly k sources among n cards from a deck of N that holds K of them counts the handfuls with k sources and
n − k other cards, over all handfuls of n. With two kinds of source (the colour asked, and other sources) and
spells, the same count runs over three kinds [inferred: from the hypergeometric law that R4 and R5 use].

```
C(n, k)    = n! / (k! (n - k)!)                       the ways to choose k of n
P(X = k)   = C(K, k) C(N - K, n - k) / C(N, n)        exactly k of the K sources among n cards of N
P(X >= k)  = sum of P(X = j) for j = k .. min(n, K)
P(c, o)    = C(K, c) C(L - K, o) C(N - L, n - c - o) / C(N, n)
             c sources of the colour, o other sources, n - c - o spells; the deck holds L sources, K of the colour
```

Drawing without putting back corrects itself: each source drawn leaves fewer behind. The spread of the count shrinks
by the factor (N − n) / (N − 1), which is why the deck's size matters (section 5.1) [inferred: from the variance of
the hypergeometric law, n K/N (1 − K/N) (N − n)/(N − 1)].

### 3.2 One colour on curve

Karsten's question for a spell of mana value M with P pips of one colour: on turn M, among the games that have drawn at
least M sources, in what share have P or more of them been of that colour? The sources the colour needs are the
fewest that reach the aim, 90% for one mana and one point more for each mana above [read R1, R2].

```
seen(M)        = h + d (M - 1)      on the play        h: the opening hand (7); d: cards drawn a turn (1)
seen(M)        = h + d M            on the draw
consistency(K) = P(c >= P and c + o >= M) / P(c + o >= M)        over the cards seen by turn M
needed         = the least K with consistency(K) >= a + s (M - 1)   a = 0.90, s = 0.01 (R1)
```

A gold spell raises each colour's need by one (section 2.1). Taplands do not count on turn one; from turn two all
sources count [read R1].

### 3.3 The opening hand and the mulligan

The kept hand changes the counts, so every table names its mulligan. `table.py` holds Karsten's rules as each article
states them: none; London, 2022 (draw 7 each time, bottom one card for each mulligan, send back a 7 with 0, 1, 6 or 7
sources, a 6 with 0, 1, 5 or 6 left, a 5 with 0, 1 or 5, keep any 4; bottom spells or sources to come close to three
sources, an off-colour source before one of the colour); Vancouver, 2018 (draw one fewer each time, then a scry that
keeps a source of the colour on top); and Vancouver, 2017 (the scry keeps any source on top). The bottomed cards are
not drawn again in the turns tabled [read R1, R2, R4; read: docs/yard/pelagic/research/mana/table.py, section
levels].

Karsten's text for the six-card London hand says to bottom a spell "if we drew three or more spells", and a source
otherwise; `table.py` follows it word for word [read R1; read: docs/yard/pelagic/research/mana/table.py, section
_london_bottom]. Read as "four or more" instead, which keeps a hand of four sources and three spells nearer the three
of each he aims at, the R1 checks come out the same, but the land drops fall (four by turn four in 75.6% of games
against 76.2% at 6 sources of 15 cards, 71.6% against 72.3% at 16 of 40) and three cells of the 15- to 39-card tables
on the draw ask one source fewer (3CCC at 30 cards, 1CCCC at 32, 5CC at 39) [counted: table.py run both ways over the
R1 checks, the land drops and the D5s tables].

### 3.4 How many sources in all

Karsten's 2022 fit gives the sources of a 60-card deck from its mean mana value and its cheap card-draw or ramp
spells; for other sizes `table.py` scales every term but the cheap one by N/60, as he does for 80 cards [read R3].
The coloured table needs a count to condition on: `table.py` uses the fit at a mean of 3, which gives 17 at 40 cards
and 25 at 60, the counts R1 assumes [counted: table.py lands(N) at 40 and 60; read R1].

```
sources(N, m, d) = N/60 × (19.59 + 1.90 m) − 0.28 d        m: mean mana value of the spells; d: cheap draw or ramp
lands(N)         = round half up of N/60 × (19.59 + 1.90 × 3.0)
```

The fit explains 0.395 of the spread between decks and misses by 2.75 lands on average at 60 cards, so it is a
centre, not a rule [read R3].

### 3.5 How table.py checks itself

`table.py build` writes `tables.json` from the parameters it records; `again` rebuilds it and exits 1 on any
difference; `md` prints section 4; `answer` prints the button's line (section 7). Its test,
`python3 -B -m unittest discover -s docs/yard/pelagic/research/mana -p test_table.py`, holds the exact sums against
brute force (every hand and every set of draws from a 12-card deck, under each mulligan rule, the London bottoming
written apart from `table.py`, sentence by sentence from R1's text), every published figure (reproduced, or listed
with why), the order of the tables (more pips never ask fewer sources, a later turn at the same pips never asks more,
the play never asks fewer than the draw), the counts against the fit, section 4 against what `md` prints, `again` on
the committed file and on a copy with one value changed, and `answer`'s numbers: section 7.2's outputs as printed
there, its count against R3's fit, a second pip and a gold spell each asking more, and the largest colour named
first. The 24 tests pass [counted: the unittest run of 2026-12-19, 24 tests].

The contract asked that sources "never fall as pips or turn rise". R1's own table falls as the turn rises at the same
pips (14, 13, 12, 10, 9 and 9 sources for one pip on turns 1 to 6 in 60 cards), since more cards are seen by a later
turn; the test holds the direction the table reads [read R1; read: the architect's contract for T1, shape K].

The three figures not reproduced are each one source off at the margin of the aim: R1's 60-card table at 20 lands
for a three-pip seven-drop (95.80% at his 12, under the 96% asked), R1's 80-card table for a single-pip five-drop
(94.34% at 13, over the 94% asked, where he prints 14), and R2's 99-card table for a two-pip five-drop (93.88% at his
23, under 94%). His figures are simulated and these are exact sums [counted: table.py's checks; read R1].

## 4. The tables (D5s, D5l)

As `python3 -B docs/yard/pelagic/research/mana/table.py md docs/yard/pelagic/research/mana/tables.json` prints them.
A cost is written "2CC": two mana of any colour and two of one colour. The aim is 89 + M per cent on curve, with the
London mulligan as R1 models it [counted: table.py md over tables.json of 2026-12-19; read R1].

D5s, on the play, decks of 15 to 27 cards: sources of one colour a spell needs on curve (n/a: the deck holds fewer sources than the spell's mana value) [counted: exact hypergeometric sums by table.py, with the London mulligan and the aim as R1 models them, over each deck and cost in tables.json].

| cost | turn | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sources in the deck |  | 6 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 11 | 11 | 11 |
| C | 1 | 3 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 6 | 6 | 6 | 6 |
| 1C | 2 | 3 | 3 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 6 | 6 | 6 |
| CC | 2 | 5 | 6 | 6 | 6 | 7 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 9 |
| 2C | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |
| 1CC | 3 | 4 | 5 | 5 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 8 | 8 | 8 |
| CCC | 3 | 6 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 10 | 10 | 11 |
| 3C | 4 | 2 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 2CC | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 7 | 7 | 7 |
| 1CCC | 4 | 5 | 6 | 6 | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 9 | 9 | 9 |
| CCCC | 4 | 6 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 11 | 11 | 11 |
| 4C | 5 | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 4 |
| 3CC | 5 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 6 | 6 | 6 | 6 | 6 |
| 2CCC | 5 | 4 | 5 | 5 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 8 | 8 | 8 |
| 1CCCC | 5 | 5 | 6 | 6 | 7 | 7 | 7 | 8 | 8 | 9 | 9 | 10 | 10 | 10 |
| 5C | 6 | 1 | 2 | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| 4CC | 6 | 2 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 |
| 3CCC | 6 | 3 | 4 | 4 | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 7 | 7 | 7 |
| 5CC | 7 | n/a | 2 | 2 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 5 | 5 | 5 |
| 4CCC | 7 | n/a | 3 | 3 | 4 | 4 | 4 | 5 | 5 | 6 | 6 | 6 | 6 | 6 |

D5s, on the play, decks of 28 to 40 cards: sources of one colour a spell needs on curve (n/a: the deck holds fewer sources than the spell's mana value) [counted: exact hypergeometric sums by table.py, with the London mulligan and the aim as R1 models them, over each deck and cost in tables.json].

| cost | turn | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sources in the deck |  | 12 | 12 | 13 | 13 | 13 | 14 | 14 | 15 | 15 | 16 | 16 | 16 | 17 |
| C | 1 | 7 | 7 | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 9 | 9 | 9 | 9 |
| 1C | 2 | 6 | 6 | 7 | 7 | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 8 | 9 |
| CC | 2 | 10 | 10 | 11 | 11 | 11 | 12 | 12 | 12 | 13 | 13 | 13 | 13 | 14 |
| 2C | 3 | 5 | 6 | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 7 | 7 | 8 |
| 1CC | 3 | 9 | 9 | 9 | 10 | 10 | 10 | 10 | 11 | 11 | 12 | 12 | 12 | 12 |
| CCC | 3 | 11 | 11 | 12 | 12 | 12 | 13 | 13 | 14 | 14 | 15 | 15 | 15 | 16 |
| 3C | 4 | 5 | 5 | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 7 |
| 2CC | 4 | 8 | 8 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 10 | 10 | 10 | 11 |
| 1CCC | 4 | 10 | 10 | 11 | 11 | 11 | 12 | 12 | 12 | 13 | 13 | 13 | 13 | 14 |
| CCCC | 4 | 12 | 12 | 13 | 13 | 13 | 14 | 14 | 15 | 15 | 16 | 16 | 16 | 17 |
| 4C | 5 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 6 |
| 3CC | 5 | 7 | 7 | 7 | 7 | 7 | 8 | 8 | 9 | 9 | 9 | 9 | 9 | 10 |
| 2CCC | 5 | 9 | 9 | 10 | 10 | 10 | 10 | 10 | 11 | 11 | 12 | 12 | 12 | 13 |
| 1CCCC | 5 | 11 | 11 | 12 | 12 | 12 | 12 | 12 | 13 | 13 | 14 | 14 | 14 | 15 |
| 5C | 6 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 6 |
| 4CC | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 8 | 9 |
| 3CCC | 6 | 8 | 8 | 9 | 9 | 9 | 9 | 9 | 10 | 10 | 11 | 11 | 11 | 11 |
| 5CC | 7 | 5 | 5 | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 8 | 8 | 8 | 8 |
| 4CCC | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 10 | 10 |

D5s, on the draw, decks of 15 to 27 cards: sources of one colour a spell needs on curve (n/a: the deck holds fewer sources than the spell's mana value) [counted: exact hypergeometric sums by table.py, with the London mulligan and the aim as R1 models them, over each deck and cost in tables.json].

| cost | turn | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sources in the deck |  | 6 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 11 | 11 | 11 |
| C | 1 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 6 |
| 1C | 2 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 |
| CC | 2 | 5 | 5 | 5 | 6 | 6 | 6 | 7 | 7 | 8 | 8 | 8 | 8 | 9 |
| 2C | 3 | 2 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 5 | 5 | 5 |
| 1CC | 3 | 4 | 5 | 5 | 5 | 5 | 6 | 6 | 6 | 7 | 7 | 7 | 8 | 8 |
| CCC | 3 | 6 | 6 | 7 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 10 |
| 3C | 4 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 |
| 2CC | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 6 | 6 | 6 | 7 | 7 | 7 |
| 1CCC | 4 | 5 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 8 | 8 | 9 | 9 | 9 |
| CCCC | 4 | 6 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 11 | 11 | 11 |
| 4C | 5 | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 | 4 | 4 |
| 3CC | 5 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 6 | 6 | 6 |
| 2CCC | 5 | 4 | 5 | 5 | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 8 | 8 | 8 |
| 1CCCC | 5 | 5 | 6 | 6 | 7 | 7 | 7 | 8 | 8 | 9 | 9 | 10 | 10 | 10 |
| 5C | 6 | 1 | 2 | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| 4CC | 6 | 2 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 |
| 3CCC | 6 | 3 | 4 | 4 | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 7 | 7 | 7 |
| 5CC | 7 | n/a | 2 | 2 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 5 | 5 | 5 |
| 4CCC | 7 | n/a | 3 | 3 | 4 | 4 | 4 | 5 | 5 | 6 | 6 | 6 | 6 | 6 |

D5s, on the draw, decks of 28 to 40 cards: sources of one colour a spell needs on curve (n/a: the deck holds fewer sources than the spell's mana value) [counted: exact hypergeometric sums by table.py, with the London mulligan and the aim as R1 models them, over each deck and cost in tables.json].

| cost | turn | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sources in the deck |  | 12 | 12 | 13 | 13 | 13 | 14 | 14 | 15 | 15 | 16 | 16 | 16 | 17 |
| C | 1 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 8 | 9 |
| 1C | 2 | 6 | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 8 | 8 | 8 | 8 |
| CC | 2 | 9 | 9 | 10 | 10 | 10 | 11 | 11 | 11 | 12 | 12 | 12 | 12 | 13 |
| 2C | 3 | 5 | 5 | 6 | 6 | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 7 |
| 1CC | 3 | 8 | 8 | 9 | 9 | 9 | 10 | 10 | 10 | 11 | 11 | 11 | 11 | 12 |
| CCC | 3 | 11 | 11 | 12 | 12 | 12 | 13 | 13 | 14 | 14 | 14 | 15 | 15 | 15 |
| 3C | 4 | 5 | 5 | 5 | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 6 | 6 | 7 |
| 2CC | 4 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 9 | 9 | 10 | 10 | 10 | 11 |
| 1CCC | 4 | 10 | 10 | 11 | 11 | 11 | 11 | 11 | 12 | 12 | 13 | 13 | 13 | 14 |
| CCCC | 4 | 12 | 12 | 13 | 13 | 13 | 14 | 14 | 15 | 15 | 16 | 16 | 16 | 17 |
| 4C | 5 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 6 | 6 | 6 | 6 |
| 3CC | 5 | 7 | 7 | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 9 | 9 | 9 | 10 |
| 2CCC | 5 | 9 | 9 | 9 | 9 | 10 | 10 | 10 | 11 | 11 | 12 | 12 | 12 | 12 |
| 1CCCC | 5 | 11 | 11 | 11 | 11 | 12 | 12 | 12 | 13 | 13 | 14 | 14 | 14 | 15 |
| 5C | 6 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 6 |
| 4CC | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 8 | 9 |
| 3CCC | 6 | 8 | 8 | 9 | 9 | 9 | 9 | 9 | 10 | 10 | 11 | 11 | 11 | 11 |
| 5CC | 7 | 5 | 5 | 6 | 6 | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 8 | 8 |
| 4CCC | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 8 | 9 | 9 | 10 | 10 | 10 | 10 |

D5l: sources a deck needs by its mean cost, no cheap card draw (the exact regression value in brackets) [counted: R3's regression scaled by the deck's size over 60 and rounded half up by table.py, over the decks of tables.json].

| deck | mean 1.5 | mean 2 | mean 2.5 | mean 3 | mean 3.5 | mean 4 |
|---|---|---|---|---|---|---|
| 15 | 6 (5.6) | 6 (5.8) | 6 (6.1) | 6 (6.3) | 7 (6.6) | 7 (6.8) |
| 16 | 6 (6.0) | 6 (6.2) | 6 (6.5) | 7 (6.7) | 7 (7.0) | 7 (7.3) |
| 17 | 6 (6.4) | 7 (6.6) | 7 (6.9) | 7 (7.2) | 7 (7.4) | 8 (7.7) |
| 18 | 7 (6.7) | 7 (7.0) | 7 (7.3) | 8 (7.6) | 8 (7.9) | 8 (8.2) |
| 19 | 7 (7.1) | 7 (7.4) | 8 (7.7) | 8 (8.0) | 8 (8.3) | 9 (8.6) |
| 20 | 7 (7.5) | 8 (7.8) | 8 (8.1) | 8 (8.4) | 9 (8.7) | 9 (9.1) |
| 21 | 8 (7.9) | 8 (8.2) | 9 (8.5) | 9 (8.9) | 9 (9.2) | 10 (9.5) |
| 22 | 8 (8.2) | 9 (8.6) | 9 (8.9) | 9 (9.3) | 10 (9.6) | 10 (10.0) |
| 23 | 9 (8.6) | 9 (9.0) | 9 (9.3) | 10 (9.7) | 10 (10.1) | 10 (10.4) |
| 24 | 9 (9.0) | 9 (9.4) | 10 (9.7) | 10 (10.1) | 10 (10.5) | 11 (10.9) |
| 25 | 9 (9.3) | 10 (9.7) | 10 (10.1) | 11 (10.5) | 11 (10.9) | 11 (11.3) |
| 26 | 10 (9.7) | 10 (10.1) | 11 (10.5) | 11 (11.0) | 11 (11.4) | 12 (11.8) |
| 27 | 10 (10.1) | 11 (10.5) | 11 (11.0) | 11 (11.4) | 12 (11.8) | 12 (12.2) |
| 28 | 10 (10.5) | 11 (10.9) | 11 (11.4) | 12 (11.8) | 12 (12.2) | 13 (12.7) |
| 29 | 11 (10.8) | 11 (11.3) | 12 (11.8) | 12 (12.2) | 13 (12.7) | 13 (13.1) |
| 30 | 11 (11.2) | 12 (11.7) | 12 (12.2) | 13 (12.6) | 13 (13.1) | 14 (13.6) |
| 31 | 12 (11.6) | 12 (12.1) | 13 (12.6) | 13 (13.1) | 14 (13.6) | 14 (14.0) |
| 32 | 12 (12.0) | 12 (12.5) | 13 (13.0) | 13 (13.5) | 14 (14.0) | 15 (14.5) |
| 33 | 12 (12.3) | 13 (12.9) | 13 (13.4) | 14 (13.9) | 14 (14.4) | 15 (15.0) |
| 34 | 13 (12.7) | 13 (13.3) | 14 (13.8) | 14 (14.3) | 15 (14.9) | 15 (15.4) |
| 35 | 13 (13.1) | 14 (13.6) | 14 (14.2) | 15 (14.8) | 15 (15.3) | 16 (15.9) |
| 36 | 13 (13.5) | 14 (14.0) | 15 (14.6) | 15 (15.2) | 16 (15.7) | 16 (16.3) |
| 37 | 14 (13.8) | 14 (14.4) | 15 (15.0) | 16 (15.6) | 16 (16.2) | 17 (16.8) |
| 38 | 14 (14.2) | 15 (14.8) | 15 (15.4) | 16 (16.0) | 17 (16.6) | 17 (17.2) |
| 39 | 15 (14.6) | 15 (15.2) | 16 (15.8) | 16 (16.4) | 17 (17.1) | 18 (17.7) |
| 40 | 15 (15.0) | 16 (15.6) | 16 (16.2) | 17 (16.9) | 17 (17.5) | 18 (18.1) |

Each cheap card draw or ramp spell takes 0.28 of a source off, at every deck size [read R3; inferred: from R3 keeping the term unscaled for 80 cards, carried to 15 to 40].

D5l, land drops on the play at the count for a mean cost of 3: P(at least t sources by turn t) [counted: exact sums by table.py with the London mulligan as R1 models it, over the decks of tables.json].

| deck | sources | turn 2 | turn 3 | turn 4 | turn 5 |
|---|---|---|---|---|---|
| 15 | 6 | 100.0% | 93.1% | 76.2% | 49.4% |
| 16 | 7 | 100.0% | 95.9% | 85.1% | 66.1% |
| 17 | 7 | 100.0% | 93.4% | 78.2% | 55.2% |
| 18 | 8 | 100.0% | 95.7% | 85.1% | 67.6% |
| 19 | 8 | 100.0% | 93.6% | 79.5% | 58.7% |
| 20 | 8 | 100.0% | 91.3% | 73.9% | 50.9% |
| 21 | 9 | 100.0% | 93.8% | 80.5% | 61.2% |
| 22 | 9 | 100.0% | 91.9% | 75.8% | 54.4% |
| 23 | 10 | 100.0% | 93.9% | 81.2% | 63.0% |
| 24 | 10 | 100.0% | 92.3% | 77.1% | 57.1% |
| 25 | 11 | 100.0% | 94.1% | 81.8% | 64.4% |
| 26 | 11 | 100.0% | 92.6% | 78.2% | 59.1% |
| 27 | 11 | 100.0% | 91.1% | 74.6% | 54.1% |
| 28 | 12 | 100.0% | 92.9% | 79.1% | 60.7% |
| 29 | 12 | 100.0% | 91.5% | 75.9% | 56.2% |
| 30 | 13 | 100.0% | 93.1% | 79.8% | 62.1% |
| 31 | 13 | 100.0% | 91.9% | 76.9% | 57.9% |
| 32 | 13 | 100.0% | 90.6% | 74.0% | 54.0% |
| 33 | 14 | 100.0% | 92.2% | 77.7% | 59.3% |
| 34 | 14 | 100.0% | 91.0% | 75.1% | 55.7% |
| 35 | 15 | 100.0% | 92.4% | 78.4% | 60.6% |
| 36 | 15 | 100.0% | 91.3% | 76.0% | 57.1% |
| 37 | 16 | 100.0% | 92.6% | 79.0% | 61.6% |
| 38 | 16 | 100.0% | 91.6% | 76.7% | 58.4% |
| 39 | 16 | 100.0% | 90.6% | 74.5% | 55.3% |
| 40 | 17 | 100.0% | 91.9% | 77.4% | 59.5% |

Checks: the published figures table.py reproduces (published.json) [counted: table.py against published.json, each figure as R1, R2, R3, R4, R6 and R7 print it].

| cite | kind | mulligan | deck | figures | reproduced | listed as not reproduced | off |
|---|---|---|---|---|---|---|---|
| mana.md R1 | sources | london-karsten-2022 | 60 | 57 | 56 | 1 | none |
| mana.md R1 | sources | london-karsten-2022 | 80 | 19 | 18 | 1 | none |
| mana.md R1 | sources | london-karsten-2022 | 99 | 19 | 0 | 19 | none |
| mana.md R1 | sources | london-karsten-2022 | 40 | 19 | 19 | 0 | none |
| mana.md R2 | sources | vancouver-karsten-2018 | 60 | 15 | 15 | 0 | none |
| mana.md R2 | sources | vancouver-karsten-2018 | 40 | 15 | 15 | 0 | none |
| mana.md R2 | sources | vancouver-karsten-2018 | 99 | 15 | 14 | 1 | none |
| mana.md R4 | landdrop | vancouver-karsten-2017 | 60 | 96 | 96 | 0 | none |
| mana.md R4 | hand | vancouver-karsten-2017 | 60 | 12 | 12 | 0 | none |
| mana.md R4 | flood | vancouver-karsten-2017 | 60 | 12 | 12 | 0 | none |
| mana.md R4 | landdrop | vancouver-karsten-2017 | 40 | 72 | 72 | 0 | none |
| mana.md R4 | hand | vancouver-karsten-2017 | 40 | 9 | 9 | 0 | none |
| mana.md R4 | flood | vancouver-karsten-2017 | 40 | 9 | 9 | 0 | none |
| mana.md R6 | lands |  | 40 | 1 | 1 | 0 | none |
| mana.md R7 | lands |  | 40 | 1 | 1 | 0 | none |
| mana.md R7 | lands |  | 60 | 1 | 1 | 0 | none |
| mana.md R3 | lands |  | 60 | 1 | 1 | 0 | none |
| mana.md R3 | lands |  | 99 | 1 | 0 | 1 | none |

## 5. What changes

### 5.1 With deck size, from 15 to 40

- **The needs fall with the deck, but not in step with the count.** A single-pip two-drop asks 3 of 6 sources at 15
  cards and 9 of 17 at 40; across the 26 sizes its share of the sources runs from 0.43 to 0.57, moving with the
  rounding of the count [counted: the D5s table on the play and lands(N), decks of 15 to 40].

**At the same share, a small deck's early draws are steadier and its late ones less so.** With 40% of the deck
sources and the London mulligan, on the play [counted: table.py's exact sums, at 6 of 15, 8 of 20 and 16 of 40]:

| Deck | Sources | 3 by turn 3 | 4 by turn 4 | 5 by turn 5 |
|---|---|---|---|---|
| 15 | 6 | 93.1% | 76.2% | 49.4% |
| 20 | 8 | 91.3% | 73.9% | 50.9% |
| 40 | 16 | 89.6% | 72.3% | 52.4% |

With no mulligan the gap is wider early: two by turn two in 96.5% of games at 15 cards against 91.8% at 40. The
spread shrinks when a deck is small (section 3.1): when the turn asks fewer sources than the draws give on average,
less spread helps, and when it asks more, less spread hurts [counted: table.py, no mulligan, 6 of 15 and 16 of 40;
inferred: from the variance factor, 0.43 at 9 cards seen of 15 and 0.79 of 40].

- **Rounding makes a sawtooth.** At a mean of 3, 16 cards hold 7 sources and 17 cards also 7: three by turn three falls
  from 95.9% to 93.4% between them, and rises again at 18 with 8 sources (the D5l land-drop table) [counted: the D5l
  table, on the play].
- **What a 15-card deck cannot do.** With 6 sources it cannot cast a seven-mana spell on curve (the tables print n/a),
  a two-pip two-drop asks 5 of the 6, a four-pip four-drop asks all 6, and it can never draw 8 sources, the flood
  Karsten counts [counted: the D5s table at 15 cards; read R4 for the flood measure]. With a hand of 7 and one draw a
  turn, its last card is drawn on turn 9 on the play and turn 8 on the draw [inferred: from 15 = 7 + 8 draws].
- **The mulligan costs less in a small deck.** The kept hand averages 6.907 cards at 6 of 15 against 6.862 at 17 of 40,
  and the first 7 is kept in 91.5% of games against 87.8% [counted: table.py's expected hand, London mulligan].
- **The mulligan is a rule of seven cards.** Karsten's mulligan rules are stated for a hand of 7; for another hand
  `table.py` runs with no mulligan and says so [read: docs/yard/pelagic/research/mana/table.py, section levels].

### 5.2 With cheap card draw

- **The count.** Each cheap card-draw or ramp spell takes 0.28 of a source off the fit, one land for every three or
  four such spells, at every deck size; Karsten keeps the term unscaled for 80 cards [read R3]. In `answer`, where the
  spells are fixed and the sources solved for, 4 cheap spells take a 14-spell deck from 11 sources to 9, since the
  deck shrinks as it loses sources [counted: table.py answer, the 25-card example of section 7.2, with and without
  4 cheap draws].
- **The colour.** Karsten counts a cantrip the deck can already cast as the deck's share of that colour's sources,
  rounded down loosely (a quarter of a source in a 60-card deck with 18 of the colour) [read R1]. His tables assume
  none, and stay "reasonable" for zero to four such cards [read R1].
- **What is not modelled.** The land-drop columns of `tables.json` count sources alone; card draw that digs for a
  source is not drawn in them [read: docs/yard/pelagic/research/mana/table.py, section METHOD].

### 5.3 With sources that are not basic

Karsten's counts of sources that are not basic lands, all his estimates [read R1]:

- a source of two colours: a full source of each;
- a source that fetches either of two colours: full in two colours; two thirds of a source of each colour it can
  produce in a deck of three or more colours with heavy needs, "sometimes science is more art than science";
- a land that enters tapped: no source on turn one, a full source after;
- a double-faced card with a land on one side: 0.8 of a source of its colour, or a full source for the rarer ones;
- a fragile creature that makes mana: half a source of each colour it makes, for spells of mana value 2 or more,
  since it may not survive;
- an artifact that makes mana: three quarters of a source for spells of mana value 3 or more;
- a Treasure from a two-mana spell: a quarter of a source of any colour.

- **Duke's reasons for counting mana creatures less than lands.** They need lands first, they die more easily, and a
  player still wants a land a turn [read R7].

**What a dual source buys, counted.** For two colours whose needs exceed the count, the sources that make both
colours must cover the gap: needs a + b against S sources asks a + b − S of them [counted: the D5s table, on the
play, the count lands(N)]:

| Deck | Sources | Each colour a single-pip two-drop | Each a two-pip three-drop | Each a two-pip four-drop | One a two-pip two-drop, one a single-pip three-drop |
|---|---|---|---|---|---|
| 15 | 6 | 0 | 2 | 2 | 2 |
| 20 | 8 | 0 | 4 | 2 | 3 |
| 25 | 11 | 1 | 5 | 3 | 3 |
| 30 | 13 | 1 | 5 | 3 | 4 |
| 40 | 17 | 1 | 7 | 5 | 5 |

- **What the tools count.** Arena's Suggest Lands counts lands already in the deck as sources of their colours: a 2024
  fix stopped a land that fetches from counting as a colour's only source [read R12; inferred: from the fix's
  wording]. Forge counts only the coloured symbols of the spells, a hybrid symbol as half and only where a full symbol
  of that colour is also found [read R17]. The repository's picker gives a two-colour deck about a third of its lands
  as typed duals, at most 8, and splits the rest by pip weight [read: src/decks/heuristics/manabase.py, section
  pick_lands].

### 5.4 Two colours against three

**Where the needs fit inside the count.** Over the 26 sizes from 15 to 40, on the play, at lands(N) [counted: the
D5s table, a pair or trio of needs fitting when their sum is at most the count]:

| Each colour casts on curve | Two colours fit at | Three colours fit at |
|---|---|---|
| a single-pip two-drop | 14 sizes (15, 16, 18 to 20, 23, 24, 28, 29, 33, 34, 37 to 39) | none |
| a single-pip three-drop | all 26 | none |
| a single-pip four-drop | all 26 | 15 only |
| a single-pip five-drop | all 26 | 10 sizes |
| a two-pip three-drop | none | none |
| a two-pip four-drop | none | none |
| a two-pip five-drop | 4 sizes (15, 18, 19, 20) | none |

- **The 9/8 split of 17 in 40.** At 8 and at 9 sources of 17, on the play: a single-pip two-drop is cast on curve in
  89.8% and 93.0% of games (aim 91%), a two-pip two-drop in 55.6% and 64.0% (aim 91%), a two-pip three-drop in 66.9%
  and 75.2% (aim 92%), a two-pip four-drop in 78.1% and 85.5% (aim 93%). Single pips are met; double pips are not
  [counted: table.py's consistency at 40 cards, 17 sources, London mulligan].
- **The writers agree.** Karsten 2013 discourages a third colour [read R5]; Duke calls three equal colours "possible,
  but difficult" and advises centring on one or two with a few sources of a third [read R7].
- **Three colours in `answer`.** A 19-card deck with a two-pip three-drop, a two-pip four-drop and a two-pip five-drop
  in three colours gets "8 sources: 3 of one colour, 3 of another, 2 of a third", and those spells are cast on curve in
  50.8%, 64.3% and 43.8% of games against aims of 92% to 94% (section 7.2) [counted: table.py answer].

## 6. The tools that already answer it (D5k)

A row a tool or rule that sets or smooths a deck's mana [read R11, R12, R14, R15, R16, R17, R18, R19, R20, R21, R22,
R23, R24, R26; read: src/decks/heuristics/manabase.py, section pick_lands].

| Game or tool | What it answers | How it decides (read) | What the player sees and can overrule | The makers' reason | Cite |
|---|---|---|---|---|---|
| Arena's Suggest Lands, in the deck builder | how many basics, of which colours | adds basics only, by the deck's colour make-up, to 24 lands in Constructed and 17 in Limited; counts the deck's other lands as sources (fixed in 2024 for lands that fetch) | on by default; switches off when the player changes the lands; the button turns it on again | not found | [read R14, R12] |
| Arena's best-of-one opening hand | the opening hand's mix of spells and lands | a hand from each of two separately shuffled copies of the deck, leaning to the one whose mix is closest to the deck's average, colour aside; the exact rule is not public | nothing; the mulligan as usual; best-of-three has no smoothing | "to reduce the variance inherent to the game, which is exacerbated by the best-of-one format" | [read R11, R24] |
| Magic Online's Add Basic Lands, in Limited deck building | how many basics, of which colours | suggests "an amount of lands to get to the minimum deck size", considering "all mana symbols in your main deck" | the set's basics or the player's own; "double-check" a deck over 40 cards or one with an off-colour card | not found | [read R26] |
| Forge's Add Basic Lands dialog | how many basics of each colour | guesses the deck's size from its spells (under 30: 40 cards; over 60: 100; else 60), fills to it, splits by the share of coloured symbols, at least one for a colour with any symbol | each colour's count, symbols and share as a percentage; a double-click on the summary fills the suggestion; every count can be changed | none in the code | [read R15, R17] |
| Forge's computer opponent building a Limited deck | lands in the computer's draft deck | 22 spells and 18 lands; one more spell and one land fewer when the spells' mean mana value is under 4 | not shown | none in the code | [read R16] |
| Eternal's opening hand and deck rule | the opening hand's power cards; the deck's share | the first 7 always holds at least one power card and one non-power card; one redraw of 7 holds 2, 3 or 4 power, each equally likely; against people a second redraw of 6, also 2 to 4; a deck is at least a third power and a third non-power, with its basic power cards unlimited | whether to redraw | not found | [read R18, R19] |
| Hearthstone | removes sources from the deck | one mana crystal a turn, to ten | nothing to set | speed ("you aren't waiting for resource cards each turn"), shorter games on mobile, accessibility | [read R20, R21] |
| Legends of Runeterra | removes sources from the deck | one mana a turn to ten, and up to 3 spell mana kept from mana unspent | nothing to set | "in-game randomness is too high" (as Deconstructor of Fun reports the reveal) | [read R22] |
| Gwent | removes mana from the fight | provisions: each card's cost is paid in deck building, within 150 and the leader's share | the provision total in the deck builder | "at its core an auction"; more design space | [read R23] |
| The repository's heuristic deckbuilder | lands for its 60-card decks | one colour: all basics; two: about a third typed duals, at most 8, the rest basics by pip weight, any leftover to the colours in order; three or more: every multi-colour land found, up to the count less four a colour, then basics; the count comes from the archetype (20 for aggro to 26 for control and ramp) | not a player tool | none stated | [read: src/decks/heuristics/manabase.py, section pick_lands; read: src/decks/heuristics/archetypes.py, section land_count] |

None of the tools read tells the player a probability or the spell that set a count; the closest is Forge's share of
coloured symbols [inferred: from the D5k rows].

## 7. The button's line (LN2030)

### 7.1 The formula

The line LN2030 asks for is "N sources: a of one colour, b of another, for a curve of c"
[read: yard/runs/pelagic/late-notes.md, LN2030]. `table.py answer` computes it from a deck's spells, written in letters
only: a digit for mana of any colour, a letter a pip of that colour, `*k` for k copies ("2aa*3" is three spells costing
two of any colour and two of colour a). The curve c is the spells' mean mana value, the quantity R3 fits on
[read: docs/yard/pelagic/research/mana/table.py, section cmd_answer; read R3].

```
n          = the spells; m = their mean mana value; d = cheap card-draw or ramp spells among them
share      = (19.59 + 1.90 m) / 60                                   R3's share of sources at mean m
S          = round half up of (n × share − 0.28 d) / (1 − share)     so that S = (n + S) × share − 0.28 d
need(x)    = the most any spell of colour x asks: needed(n + S, S, M, P), plus 1 for a gold spell (R1)
if the needs sum to S or less: each colour gets its need, and the rest is split by pips, largest remainder first
otherwise:                     S is split in proportion to the needs, largest remainder first
line       = "S sources: <a> of one colour, <b> of another, for a curve of <m to one decimal>"
```

With `--deck N` the deck's size is fixed and S is the fit at N, and the output notes when spells and sources do not
make N [read: docs/yard/pelagic/research/mana/table.py, section cmd_answer].

### 7.2 Three example decks, and a fourth in three colours

Each is run as `python3 -B docs/yard/pelagic/research/mana/table.py answer docs/yard/pelagic/research/mana/tables.json
--demand "<spells>"`, on the play, with the London mulligan [counted: table.py answer, 2026-12-19, four decks].

A 15-card deck, two colours, low curve: `--demand "1a*3 2a*2 3a 1b*2 2b"`. Both colours meet the aim, and more so on
the draw (96.9%) [counted: table.py answer, on the play and with --play second]:

```
6 sources: 3 of one colour, 3 of another, for a curve of 2.6
  deck: 15 cards = 9 spells + 6 sources; mean cost 2.56; cheap draws 0; on the play; mulligan london-karsten-2022
  colour a: 3 sources (its hardest spell, 1a, asks 3); that spell on curve 94.6% of the games with 2 sources by turn 2 (aim 91%)
  colour b: 3 sources (its hardest spell, 1b, asks 3); that spell on curve 94.6% of the games with 2 sources by turn 2 (aim 91%)
```

A 25-card deck, two colours, single pips: `--demand "1a*2 2a*3 3a*2 4a 2b*3 3b*2 4b"`. Both meet the aim. With
`--cheap-draws 4` it prints "9 sources: 5 of one colour, 4 of another, for a curve of 3.4" in 23 cards; with
`--deck 30` it prints 13 sources and notes that 14 spells and 13 sources make 27 cards, not 30 [counted: table.py
answer, three runs]:

```
11 sources: 6 of one colour, 5 of another, for a curve of 3.4
  deck: 25 cards = 14 spells + 11 sources; mean cost 3.43; cheap draws 0; on the play; mulligan london-karsten-2022
  colour a: 6 sources (its hardest spell, 1a, asks 6); that spell on curve 95.1% of the games with 2 sources by turn 2 (aim 91%)
  colour b: 5 sources (its hardest spell, 2b, asks 5); that spell on curve 94.8% of the games with 3 sources by turn 3 (aim 92%)
```

A 39-card deck shaped like a Limited deck (23 spells, a mean near 3), with one two-pip three-drop in each colour:
`--demand "a 1a*3 2a*3 3a*2 1aa 1b*4 2b*3 3b*2 4b 1bb 1ab*2"`. The needs (12 and 12) exceed the 16 sources, so the
line splits them evenly and neither two-pip spell meets the aim. With `--cheap-draws 3` it prints 15 sources, 8 and 7
[counted: table.py answer, two runs]:

```
16 sources: 8 of one colour, 8 of another, for a curve of 2.9
  deck: 39 cards = 23 spells + 16 sources; mean cost 2.87; cheap draws 0; on the play; mulligan london-karsten-2022
  colour a: 8 sources (its hardest spell, 1aa, asks 12); that spell on curve 70.2% of the games with 3 sources by turn 3 (aim 92%)
  colour b: 8 sources (its hardest spell, 1bb, asks 12); that spell on curve 70.2% of the games with 3 sources by turn 3 (aim 92%)
```

A 19-card deck in three colours: `--demand "1a*2 2a*2 2b*2 3c*2 1aa 2bb 3cc"` prints "8 sources: 3 of one colour, 3
of another, 2 of a third, for a curve of 3.3", and its two-pip spells are cast on curve in 50.8%, 64.3% and 43.8% of
games against aims of 92%, 93% and 94% [counted: table.py answer].

### 7.3 What the line leaves out

What a player might ask that "N sources: a of one colour, b of another, for a curve of c" does not say
[inferred: from the outputs of section 7.2 and the conditions of sections 2 and 3]:

- whether the counts meet the aim: the 39-card and the three-colour decks print lines of the same form as the decks
  that meet it;
- the aim itself, and whose it is (Karsten's 90% and one point a mana, section 2.1);
- which spell sets each colour's count;
- the conditions the counts assume: on the play or the draw, the hand of 7, one draw a turn, the mulligan rule;
- how sources that are not basic, gold spells and cheap draw were counted (sections 5.2 and 5.3); `answer` adds one to
  each colour of a gold spell but does not check R1's need for sources of either colour;
- that the count is the centre of a wide fit: R3's error is 2.75 lands at 60 cards;
- that "curve" here is the mean mana value, not the turn the deck's spells top out;
- what changed when the player overrules it: Arena's button silently switches off once the player edits lands
  [read R14], and Magic Online's step asks the player to "double-check" [read R26].

## 8. Questions for later stages

- **Q-mana-1** (LN2006, LN2030; T3): What consistency does the button aim at, and whose reason does it take? The only
  published aim read is Karsten's 90% plus one point a mana, from his own experience; Rosewater, Karsten and Duke all
  want some screw left in. [inferred: from sections 2.1 and 2.4]
- **Q-mana-2** (LN2003, LN2023; T3): What are Pelagic's opening hand, its draws a turn, who draws on turn one, and its
  mulligan? Every table moves with them, and Karsten's mulligan is a rule for a hand of 7. [inferred: from sections
  3.3 and 5.1]
- **Q-mana-3** (LN2006, LN2030; T3): How does the button count a source that is not basic, if Pelagic has any? Karsten
  counts them by fractions he calls estimates, Arena counts the deck's other lands, and Forge counts spells only.
  [inferred: from sections 5.3 and 6]
- **Q-mana-4** (LN2023, LN2030; T3): Does the button count cheap card draw, and how? R3 takes 0.28 of a source off for
  each, and R1 counts a cantrip as a share of a source. [inferred: from section 5.2]
- **Q-mana-5** (LN2030; T3, T4): What does the line say when the player overrules it, and does it say when its own
  counts fall short of the aim? Arena's button switches itself off without a word, and a line of the same form hides a
  shortfall. [inferred: from sections 6 and 7.3]
- **Q-mana-6** (LN2023, LN2030; T3): What can the button promise a deck of 15 cards that it cannot promise a deck of
  40? A small deck has 6 sources at a mean of 3, cannot cast a seven-drop on curve, and its count jumps with rounding.
  [inferred: from section 5.1]
- **Q-mana-7** (LN2003, LN2030; T3): Does Pelagic smooth the opening hand, as Arena's best-of-one and Eternal do, or
  leave the shuffle as a Magic player knows it? The two smoothing rules are each one game's (belongs rows mana-2 and
  mana-5). [inferred: from section 6]
- **Q-mana-8** (LN2008, LN2030; T3): How many colours can a deck hold before the button's line cannot meet its own
  aim? Three colours never fit at a single-pip two- or three-drop from 15 to 40 cards without sources that make two
  colours. [inferred: from section 5.4]
- **Q-mana-9** (LN2030; T3, T4): What does "curve" mean on screen? `answer` prints the mean mana value, the quantity
  R3 fits on, which a player may read as the turn the deck tops out. [inferred: from sections 7.1 and 7.3]

## Not reached

- Magic Online's Limited guide by its page: two tries returned no answer and a fetch tool timed out; the Wayback
  Machine's copy of 2026-09-16 was read (R26).
- Wizards' own description of Arena's Suggest Lands rule: the support site's search found only patch notes (R12,
  R13); MTG Arena Zone's guide was read instead (R14), through the browser, after its page and its WordPress API gave
  403; the site's terms bar robots, so no second page was fetched there.
- Wizards' forum thread "Best-of-One Starting Hand and Mulligan Rules": the forum has moved, and the Wayback Machine's
  copy is a script page with no text; it is read through the MTG Wiki's and English Wikipedia's quotes (R11, R24).
- The MTG Wiki's own site (not its Fandom copy) gave a bot check; the Fandom copy was read by its API.
- The makers' reason for Eternal's opening hand rule: the Eternal Wiki's pages give the rule only, and a web search
  found no designer's word.
- Riot's own words on randomness: the reveal is a video; Deconstructor of Fun's account was read (R22).
- Karsten's 2013 tables are images and were not read; his method and comments were (R5). His 2022 simulation code is
  not read: `table.py` rebuilds the tables from his text.
- Garfield on why Magic has lands: his essay on making Magic gives no reason (R25); a podcast interview is audio and
  was not heard.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | TCGplayer | Frank Karsten, "How Many Sources Do You Need to Consistently Cast Your Spells? A 2022 Update" (2022-08-02) | 2026-12-19, the site's article API (the page draws by script) | the 2022 coloured-source tables, aim, mulligan model and counting rules; the checks |
| R2 | ChannelFireball (the Wayback Machine's copy) | Frank Karsten, "How Many Colored Mana Sources Do You Need to Consistently Cast Your Spells? A Guilds of Ravnica Update" (2018-10-10) | 2026-12-19, Wayback Machine | the 2018 tables and Vancouver model; the checks |
| R3 | TCGplayer | Frank Karsten, "How Many Lands Do You Need in Your Deck? An Updated Analysis" (2022-07-29) | 2026-12-19, the site's article API | the land-count fit, its population and scaling |
| R4 | ChannelFireball (the Wayback Machine's copy) | Frank Karsten, "How Many Lands Do You Need to Consistently Hit Your Land Drops?" (2017-05-30) | 2026-12-19, Wayback Machine | land drops, kept hand, flood; screw and flood good for the game; the checks |
| R5 | ChannelFireball (the Wayback Machine's copy) | Frank Karsten, "Frank Analysis – How Many Colored Mana Sources Do You Need to Consistently Cast Your Spells?" (2013-12-31) | 2026-12-19, Wayback Machine | the 2013 method; the 9-8 split |
| R6 | Wizards of the Coast's site | Marshall Sutcliffe, "How to Booster Draft" (2016-04-05) | 2026-12-19, page | 40 cards, 17 lands, the 9/8 split, free basics |
| R7 | Wizards of the Coast's site | Reid Duke, "The Basics of Mana" (2014-08-18) | 2026-12-19, page | lands a touch over 40%; sources for the opening hand; mana creatures; three colours; variance enriches |
| R8 | Wizards of the Coast's site (the Wayback Machine's copy) | Mark Rosewater, "Tests of Endurance", Making Magic (2006-10-09) | 2026-12-19, Wayback Machine | five upsides of mana screw |
| R9 | VTES One | "VTES History: Richard Garfield Interview" (an interview of 2001, posted 2015-09-11) | 2026-12-19, page | "I wanted no land" |
| R10 | TCGplayer | Reid Duke, "Your Land Count is Too Low! - Strategy Highlight" (2021-10-04) | 2026-12-19, the site's article API | add two lands; the 1990s default; his reasons |
| R11 | the MTG Wiki (Fandom) | "Magic: The Gathering Arena", quoting Wizards' "Best-of-One Starting Hand and Mulligan Rules" | 2026-12-19, API (parse, wikitext) | Arena's best-of-one hand |
| R12 | MTG Arena's support site (Wizards of the Coast) | "Patch Notes - 2024.38.10" (2024-06-18) | 2026-12-19, the support site's search API | Suggest Lands counts the deck's other lands |
| R13 | MTG Arena's support site (Wizards of the Coast) | "Patch Notes - 2026.58.10" (2026-04-21) | 2026-12-19, the support site's search API | Suggest Lands in sealed deck building |
| R14 | MTG Arena Zone | "Using Arena: Interface and Add-ons" (published 2021-08-30, changed 2022-08-25) | 2026-12-19, browser (the page and its API gave 403) | Suggest Lands: basics only, 24 or 17, on by default, off on an edit |
| R15 | GitHub, Forge's repository | DeckgenUtil.java, suggestBasicLandCount (main branch, commit a12e69c30e of 2026-12-18) | 2026-12-19, GitHub's API and the raw file | Forge's suggested basics |
| R16 | GitHub, Forge's repository | LimitedDeckBuilder.java (same commit) | 2026-12-19, the raw file | Forge's computer Limited deck: 22 spells, 18 lands |
| R17 | GitHub, Forge's repository | AddBasicLandsDialog.java (same commit) | 2026-12-19, the raw file | Forge's add-basics dialog and what it shows |
| R18 | the Eternal Wiki (Fandom) | Basic Gameplay | 2026-12-19, API (parse, wikitext) | Eternal's opening hand |
| R19 | the Eternal Wiki (Fandom) | Power | 2026-12-19, API (parse, wikitext) | the deck's third of power; Sigils |
| R20 | the Hearthstone Wiki (Fandom) | Design and development of Hearthstone | 2026-12-19, API (parse, wikitext) | land cards "elaborate and cumbersome" |
| R21 | HearthPwn (the Wayback Machine's copy) | "Fireside Chat - BlizzCon Panel" (2013-11-08) | 2026-12-19, Wayback Machine | the makers' reasons for a crystal a turn |
| R22 | Deconstructor of Fun | Michail Katkoff, "Riot's Runeterra Declares War Against Blizzard's Hearthstone" (2019-10-27) | 2026-12-19, page | Runeterra's mana and its makers' four problems |
| R23 | GWENT: The Witcher Card Game's site | "GWENT'S DESIGN 01: PROVISION" (2022-02-04) | 2026-12-19, page | provisions; "an auction" |
| R24 | English Wikipedia | "Magic: The Gathering Arena" | 2026-12-19, API (parse, wikitext) | hand smoothing's reason; the rule not public |
| R25 | Wizards of the Coast's site | Richard Garfield, "The Creation of Magic: The Gathering" (1994, posted 2013-03-12) | 2026-12-19, page | no reason for lands found |
| R26 | Magic: The Gathering Online's site (the Wayback Machine's copy of 2026-09-16) | "Play Sealed Deck, Draft & Cube" (Getting Started) | 2026-12-19, Wayback Machine (the page did not answer) | Add Basic Lands in Limited |
