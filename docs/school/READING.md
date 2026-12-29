# Reading for the school

Read on 29 December 2026. "Abstract only" means just that; in the other papers we read the parts we quote.

## What we take from it

1. Test whether a belief is followed as well as whether it is true, by giving the learner the same saved positions with and without its page: poker models described their opponent correctly in 96% of matches, but memory moved them to a best action they would have missed only 37% of the time, against 25% with memory still empty ([Liu](https://arxiv.org/pdf/2611.21710)).
2. Give every way the same deals and shuffle their order between learners, because one memory method gained 1.5% in the usual task order and lost 4.5% in a shuffled one ([Ye](https://arxiv.org/pdf/2608.18066)).
3. Count turns, not matches, and pool several learners per way: if our errors spread like backgammon errors, seeing the loss halved takes about 750 turns per way, and seeing it fall by a fifth about 4,700 (our sum, treating turns as independent, from [these figures](https://lassehjorthmadsen.github.io/bganalyses/analyses/pr-confidence-intervals.html)).
4. Let the review add or strike single beliefs, and keep every match record and old page, because one full rewrite cut a page from 18,282 tokens to 122 and accuracy from 66.7 to 57.1, below the 63.7 without a page ([ACE](https://arxiv.org/pdf/2510.04618)).
5. Have the review judge each choice on what was known then, and allow "nothing to change": after plain bad luck, models holding their own lesson took the worse tool 11.6% of the time, against 3.1% when the instruction was neutral and allowed no change ([Nakayashiki](https://arxiv.org/pdf/2610.33029)).
6. Check each "what decided the match" against the turn that gave most away, because models blamed the final fight in 87 of 157 defeats, and another model reading the same records in only 27 ([SpireBench](https://arxiv.org/pdf/2610.12596)).
7. In practice, replay the costliest turns, play the other line out and write the result into the belief: outside games, checked and stored corrections added 18.5 points, unchecked advice 5.2 ([CounterMem](https://arxiv.org/pdf/2609.31874)).
8. Freeze each final page and give it to fresh learners on new deals, with and without its false beliefs, because erasing one false belief made an agent build taller towers ([Cloos](https://arxiv.org/pdf/2610.07130)).

## How models learned games

- [SpireBench](https://arxiv.org/pdf/2610.12596), Slay the Spire with new names: no reliable gain from memory over ten runs. 17% of final memories were false: 78% of absolute rules, 9% of plain facts.
- [Perudo notebook](https://neurips.cc/virtual/2026/168919) (abstract only): with notes, a model beat itself without them 44 to 6; a dummy notebook of equal size did not help.
- [Zhang](https://arxiv.org/pdf/2605.12978): ten rounds of rewriting took accuracy from 58.5 to 38.5; raw records held up.
- [Reflexion](https://arxiv.org/pdf/2303.11366): 22 points better on household tasks, no gain at web shopping.
- [ExpeL](https://arxiv.org/pdf/2308.10144): 39% with its own insights, 28% without, 29% once self-reflections were mixed in.
- [Voyager](https://arxiv.org/pdf/2305.16291): without its self-check it found 73% fewer items.
- [BALROG](https://arxiv.org/pdf/2411.13543): models die of things they can tell you are deadly; the best got 1.5% through NetHack.
- [ARC-AGI-3](https://arcprize.org/blog/astra): one model scored 62.7% or 98.6% depending on what was kept between moves, so keep that identical for every way.

## How people do

- Backgammon counts equity lost per decision, times 500: [world class 2.5 to 5, beginner 22.5 to 30](https://en.wikipedia.org/wiki/EXtreme_Gammon), or roughly 0.25 to 0.5% and 2 to 3% of wins (our conversion, ignoring gammons). [One long match](https://lassehjorthmadsen.github.io/bganalyses/analyses/pr-confidence-intervals.html), about 230 decisions, is good to ±2.5.
- [Poker](https://arxiv.org/pdf/1612.06915): 80,000 hands barely settled a large gap; scoring by estimated value needs over ten times fewer.
- [Chess](https://englelab.gatech.edu/articles/2019/Burgoyne_et_al_2019_AJP.pdf): study time correlates .58 with peak rating, tournament play .43. Deliberate practice explains 26% of differences in games (cited there).
- [Violin](https://pmc.ncbi.nlm.nih.gov/articles/PMC6731745): Ericsson's 48% came out as 26% when repeated.
- [Chess memory](https://pmc.ncbi.nlm.nih.gov/articles/PMC5323477), after de Groot, Chase and Simon: experts' edge shrinks on shuffled positions (r = .42 for games), so store example positions with beliefs.
- [Debriefs](https://cebma.org/assets/Uploads/Tannenbaum-Cerasoli.pdf): 25% better on average; d = .75 with a facilitator, .25 without (few studies).
- [Judging by result](https://bear.warrington.ufl.edu/brenner/mar7588/Papers/baron-hershey-jpsp1988.pdf): the same decision was rated higher after success in 44% of pairs, lower in 9%.
- [Superstition](https://pmc.ncbi.nlm.nih.gov/articles/PMC1348309): 3 of 20 students built lasting rituals around random points.

## What nobody seems to have done

We found nobody who takes a game with unpublished rules, compares several ways of carrying lessons by loss per turn, and tests every written belief by program. Liu and SpireBench each do part of it. We are fairly sure, not certain: two searches aimed at exactly this, about fifteen around it.
