# Arena brief: mechanics draft for the YARD noir game

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders, proven first on a film noir detective game. You are one of three designers each writing a complete, competing mechanics design for that game. Judges will pick one as the base and graft the best parts of the others into it. The owner wants a game that works and is fun on the first try, and has said the old failure was cards that were samey and not game-changing.

## Read first

In `docs/yard/`: `BRIEF.md` (the owner's asks and answers; items marked "(owner)" are binding). In `docs/yard/research/`: `CONFLICTS.md`, `dual-use-systems.md`, `card-craft.md`, `spire-economy.md`, `leads-and-narrative.md`, `auto-balance.md`, `gap-search-bot-cost.md`, `gap-spire-run-data-act-and-fight-loss.md`, `gap-strategy-notes-lift.md`, `wiki-and-executable-rules.md`, and the "Recommendations" part of `tech-core.md`. Each brief ends with a Verification section; trust the corrected body over anything you remember.

## Fixed

- Everything marked (owner) in BRIEF.md: choose-one dual-use cards with the five symbols, the case track of ordered steps, leads that go cold instead of a map, about four non-encounter actions per act that each cost the time of an encounter, persistent health, full restart on death, drinks as the energy cards with drunkenness as their limit, stacking scry, some hand adjacency, a mechanism that rewards variety, three acts, a 60 to 90 minute winning run.
- Enemies act through telegraphed intents, not decks.
- Difficulty: a newcomer who has read the wiki wins about one run in four on regular.
- Every rule must be statable in one plain sentence on a wiki page, and every ordering or timing rule must be explicit. If you cannot say it plainly, simplify it.
- Card effects will be data: a closed set of typed operations that the engine executes and that card text is generated from. Design cards that such a vocabulary can express, and list the operations you need.
- A search bot must be able to play the game well. Avoid rules whose only effect is to multiply the search tree.

## Open: decide and defend

1. What spending a card for symbols costs. The research suggests free "spend the rest" (unplayed cards are spent, as in pitch systems), which keeps search cheap but may make the choice automatic. Alternatives include a per-turn cap on spends, or spent cards leaving the deck for the rest of the encounter. Choose the rule that keeps "fight or investigate" a real decision most turns.
2. The case track: steps per encounter, symbols per step, what a step accepts, wildcards and substitution, overflow, non-symbol objective steps, how elites and timers change it, and how enemy pressure scales while a case is open.
3. The act structure: days, shifts, how many leads are open, how leads expire, how the four actions share time with leads, encounters per act, and how that produces a 60 to 90 minute run. CONFLICTS.md items 3 and 7 are yours to settle.
4. Economy: energy, draw, hand size, health, starting deck, card rewards, gold, shop, upgrades, relic rate, with numbers.
5. Drunkenness: a rule more interesting than a stacking damage penalty.
6. Scry stacking, adjacency and the variety mechanic: exact rules. The owner worries the game is overcomplex. Say what you cut or merged, and name the hook you would cut first if playtests show overload.
7. Archetypes for one shared pool of about 100 reward cards and 50 to 60 relics, and how each archetype gets synergy from cards that never name it (Twin Strike scales with Strength without mentioning it).
8. Statuses, buffs and debuffs, with the timing rule for each.
9. Regular and hard difficulty.

## Deliver

One Markdown file, 5,000 to 8,000 words:

1. The design in one page: the turn, the encounter, the day, the act, the run.
2. Complete rules, numbered, each written as it would appear in the wiki.
3. The numbers: a table for the economy and a table per act for encounter and enemy budgets.
4. Archetypes, each with its plan, its enablers and payoffs, and its bridges to the others.
5. Content samples with full rules text and numbers: the 10-card starter deck, 25 reward cards across rarities and archetypes, 10 relics, 6 enemies with their intent patterns in plain sentences, and 3 encounters (one investigative, one combat, one elite) with their case tracks.
6. A paper playtest: play the owner's maid-in-the-wine-cellar encounter turn by turn with your starter deck and stated draws, showing each decision and its alternatives. If the rules produce a dull or broken turn, fix the rules and say what you changed.
7. The operation vocabulary your samples need.
8. Risks: the three ways this design most likely fails, and the simulation measurement that would show each.

Mark each number as taken from research (name the brief), derived, or your judgment. Write plain declarative prose. Create only your one output file, edit nothing else, and do not commit.
