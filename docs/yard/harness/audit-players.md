# Audit: how well the harness plays its own game, and how it gets better

2026-12-06. Scope: the simulated and model players of the first game (Four
Dollars), what they missed that the owner found in two runs on Hard, and what
the harness needs so that it finds such things itself on a game nobody has
played.

Read for this: `yard/packages/sim` and `yard/packages/players` on `yard-core2`
(head 2562539f) and `yard-bots`; the notes named in each section; the research
briefs `llm-players.md`, `gap-strategy-notes-lift.md`, `gap-search-bot-cost.md`
and `auto-balance.md`; BRIEF 1.5, 5, 5.2, 5.10 to 5.12 and 6.

Every number is labelled. **Measured here** means a run made for this audit on
a scratch copy of the build the owner played (`yard-hub` 17a6f39b, three acts);
the appendix gives the commands. **Notes** means a number another step measured
and wrote down; the file is named. **Inferred** and **estimate** mean what they
say.

## The answer in one page

1. **The expert is one player with two weak halves.** In a fight it searches
   one turn and values what is left with fixed weights. Between fights it adds
   up per-card numbers with no term for how cards work together. Nothing
   stronger was ever used for tuning.
2. **It is far below the owner.** On the build the owner played, the expert
   wins 2 of 120 runs on Hard and reaches Act 3 in 16 (measured here). The
   owner's second Hard run lost at the final boss. On Regular over three acts
   the expert wins 6% (notes).
3. **The tuning never saw this.** Five tuning steps measured Act 1 on Regular,
   where the expert survives 99.7% while taking no elite. None of their notes
   holds one measurement on Hard.
4. **Every owner finding was reachable in minutes.** A deck lab written for
   this audit (fixed decks into fixed elite and boss fights on Hard) found in
   about ten thread-minutes that three copies of Spit on Your Hands are worth
   15 wins in 100 fights, that all of it comes from spending the card, and that
   the expert plays the card when it should never play it. In forty
   thread-minutes it also found that upgrades are worth more than any package
   (16 wins of 42 without them, 35 with), and that the best deck it tried is
   the owner's: Grit by spending, multi-hits, Block and free draws.
5. **Deeper search in a fight is not the lever.** Twice and five times the
   search budget won no more fights (measured here; the mid check found the
   same on Act 1). What a fight is worth past the next enemy turn is the lever.
6. **Whole-run forced arms cannot see a build.** The owner's cards forced in
   with `--prefer` moved nothing over 120 paired Hard runs. The same cards in
   the lab moved wins by 15 points each. The instrument, not the game, hid it.
7. **What to build:** a deck lab, mode and upgrade values by leave-one-out, a
   build search on top of the lab, a leaf and a drafter that take what the lab
   finds, model players whose hypotheses the lab tests, and seven acceptance
   tests that say "good at the game" without a human. Tuning then reads the
   strongest line on Hard first.

## 1. The players

### 1.1 How each decides

| Player | In a fight | Between fights | Used for |
|---|---|---|---|
| R0 random (`bots.ts`) | A random kind of action, then a random action of that kind. | The same. | Fuzzing, the fire census. |
| G1 greedy | One play at a time: the play whose "end the turn here" value is best. Same leaf as T2. | The expert's run policy. | The old newcomer; the stand-in bench inside labels. |
| **T2, the `expert` preset** (`turn-search.ts`, `eval.ts`) | Searches one turn: beam 10, 120 nodes. Each node is valued by ending the turn there: the best spend of the cards left, the enemy turn run on one sample of the hidden cards, then the leaf. A play that draws is valued on 3 re-drawn samples, less one standard error. Scry is placed one card at a time. A separate depth-first pass looks for a kill that ends the fight. | The run policy (`policy.ts`, `run-policy.ts`): each option's score is a weighted sum of features read from the card's data (damage, Block, draw, Grit, cost, symbols against the deck's symbols). Weights are fitted by ridge regression to lookahead labels: each option played to the end of Act 1 by T2, valued at minus the HP lost and minus 100 for a death (`fit.ts`). | Every tuning number. |
| `mid`, `newcomer`, `careless` (`cli.ts` SKILLS) | T2 that picks at random among plans within 10, 7 or 14 HP-equivalents of its best. The last two also rush the named enemy. | `mid`: the expert's table. The others: a table fitted to 14 model-player runs, sampled at temperature 4. | Weaker players, read after the expert. The newcomer has been uncalibrated since 2026-12-04. |
| C3 (`encounter-search.ts`) | Takes T2's four best plans that start differently, plays each forward 12 turns on 8 samples with a small T2, keeps the best mean. | The expert's run policy. | No tuning number. "An audit bot no fork uses" (fixes-triage notes). |
| P4 (`lookahead.ts`) | T2. | For the best 4 options: 3 sampled futures, one day ahead, then the boss as a probe. | Not used since 2026-12-03: the fitted table took most of its edge (146 against 143 wins of 150, balance-bots notes). |
| Forced variants | T2. | `--archetype SYMBOL` (+5 a home symbol, -6 for none), `--prefer` and `--omit` (cards, relics, leads), `--card` and `--relic` from the start, `--run name=N`. | Card arms, the elite routes. |
| Benches (`bench.ts`, `case-bench.ts`, `build-value.ts`) | A build into ten Act 1 cases made harder (the stand-in for Acts 2 and 3), played by G1 or T2. Or one case replayed from the boards a preset met it on. Or a linear model of the bench. | None. | What a build is worth after Act 1. |
| Model players (`packages/players`) | A model reads the manual and plays the text game through the session driver. | The same. | One pilot: 15 newcomers, Act 1, Regular, 2026-12-03. Since then only the checking agent's own one or two runs a step. |

### 1.2 What each cannot see or value

| Part | Blind to | Evidence |
|---|---|---|
| T2's leaf | Anything after the next enemy turn, except through fixed weights. A point of the player's Grit is worth 2 HP on turn 1 of a ten-turn boss and on the last turn of a three-turn fight (`EVAL_WEIGHTS.playerStatus.grit`). There is no count of the hits the deck will make, and no model of when a card comes back round. | `eval.ts` lines 109 to 110 and 724. |
| T2's leaf | Lines that take several turns: stalling to stack a status, holding a card, sobering up. | The drinking lock (tune-midcheck B2). The Habit probe and the wave term were each added after a trace showed the gap (bots-leaf, game2-players). |
| T2's search | Set-up plays whose own leaf looks poor. | A three-card kill on Big Sal dropped at beam 10 (tune-midcheck B1, fixed with a special case). |
| T2's draws | A draw's upside. A plan that draws is marked down by one standard error of three samples (`chanceShrink`), a setting fitted on Act 1 Regular. | bots-leaf notes; confirm pool -0.74 HP of act damage. |
| Run policy | How cards work together. A card's score moves with the deck only through symbol shares and deck size. With two Spit on Your Hands, a Knuckle Up and a Flurry already in the deck, Iron Jaw (Block that grows with Grit) moves from 60th to 59th of 100. | Measured here, appendix A4. |
| Run policy | How a card is used. A Spent: text counts at a flat half (`SPENT_SHARE`). An upgrade is the difference of two feature sums, so upgrading Spit on Your Hands scores +2.8 although the upgrade does nothing to its spend. | `policy.ts` line 81; appendix A4. |
| Run policy | Acts 2 and 3, and Hard. Its labels end with Act 1 and were all made on Regular. One table plays both difficulties. | `fit.ts` header; tune-fit notes. |
| Labels | Small differences. One option's result over shuffles has an SD of 12.8 HP; the true spread between a card reward's options is 3.6. Two halves of a label agree on the best option 34 to 38% of the time. On 85% of decisions the top two options cannot be told apart at any count a round can afford. | tune-fit notes, sections 1 and 4. |
| Stand-in bench | The real later acts. It is Act 1's cases with bigger numbers, and inside labels G1 plays it. G1 "dies often in the bench's elite fights", and its reading of a build agreed with T2's at r = 0.12. | game2-players notes. |
| Model players | Nothing by design, but they played only Act 1 on Regular, as newcomers, once, on an older build. No model has played Hard. No model expert (notes, helper code) was built, though BRIEF 5 and 6 plan one. | tier2-pilot-1; `packages/players/briefs` holds `newcomer.md` only. |

### 1.3 Measured strength

| Player | Act 1, Regular (content of 12-06, 300 confirm seeds, tune-midcheck) | Three acts, Regular (200 confirm seeds, acts-check) | Three acts, Hard |
|---|---|---|---|
| expert | 99.7% survive, 0.03 elites a run. Made to take every elite: 98.7%. | 6% win. 70% reach Act 3, 28% its boss. | Notes (100 confirm seeds): 0 win, 70 reach Act 2, 17 its boss, 4 Act 3. **Measured here** (dev[0..120)): 2 win, 85 reach Act 2, 16 reach Act 3. 29% die in Act 1. |
| mid | 85% | 0.5% | 6 of 100 reach Act 2 (notes). |
| newcomer | 47% | 1% | Not run. |
| careless | 16% | 0 | Not run. |
| G1 | 96% on the easier Act 1 of 12-03, level with T2 (balance-bots). | Not run. | In the lab, 16 of 28 elite and boss fights against T2's 24 with the same deck (measured here). |
| C3, 4 rollouts | Not run in whole runs. | Not run. | In the lab, 23 of 28 against T2's 24, at 5 times the engine steps (measured here). |
| Checking agents, text game | One run, both elites, won (tune-midcheck). Two earlier runs took 47 and 77 HP of damage on seeds where the expert took 2 and 23 (game2-players). | 0 of 2: died at the Act 2 boss, and in Act 3 on day 7 (acts-check). | Never played. |
| The owner | | | Second run: lost at the final boss, "and it was close". |

The owner said on the first day: "I'm just guessing that my expert beats the
model's expert significantly." It does, by most of a run.

## 2. The misses

### 2.1 Each owner finding, and why no player or tool found it

| The owner found | What the harness had | Why it stayed hidden | Evidence |
|---|---|---|---|
| Spending Spit on Your Hands for Grit is "incredibly powerful". | The pilot does spend it: in the plain expert's Hard runs it is spent 83% of the times it is still in hand as a turn ends, and played 40% of the times it is drawn. The drafter ranks it 25th of 100 for the starter deck. A forced-in arm on Act 1 Regular read -4.0 ± 3.1 HP of act damage over 40 seeds, one of six cards filed as "rarely taken but good". | **Wrong difficulty and horizon:** Act 1 Regular fights last a median 3 turns, so a 17-card deck draws the card about once a fight. **Mis-scored:** Grit at a flat 2 in the leaf and a flat half-share in the drafter. **Never tried:** the value of one mode against the other. | Appendix A5; act1-diagnosis-sim section 6; section 2.2; appendix A4. |
| What an upgrade is worth. | Found on day 5, as an average on the stand-in bench: two upgrades are worth +2.6 [0.7, 4.6] a bench fight, more than an elite's relic (1.4 mean, 2.4 for the better of two) and more than a Rest at any HP the expert held. | **Found late and misread.** The reading was "Rest has no job", against a target of one Rest in five days off, and Study was cut to one upgrade. The owner reversed it (BRIEF 5.11: Study is the usual pick, Rest is for when you must). **Never tried:** which card's upgrade matters. | tune-fights "The build model, fitted"; tune-economy "Study at one upgrade". |
| The winning deck: draw, Grit, multi-hits, big Block. | The bible's own table lists Grit sources and payoffs. Forced builds existed only by symbol (boot, lens, lips, key, book). | **Never tried:** no tool builds or scores a deck by what its cards do together. **Outside the horizon:** labels end with Act 1, where scaling does not pay; an Act-1-only refit "drafts defence and turtles the boss". **Too noisy** to learn from picks one at a time. | bible part 4 section 12, "Hook support"; tune-fit open item 1. |
| The same deck: the one time a tool pointed at it. | One refit that added eight stand-in bench fights to each label moved Grit 4.9 to 12.8, draw 2.0 to 5.1 and Block 1.0 to 2.9: three of the owner's four ingredients. | **Tried and thrown away.** It was judged on Act 1 damage and on the stand-in bench, read as "drafts defence again", and not shipped. | `policy/elite-bench.json`; tune-fights "The refit with the bench in its labels" and open item 4. |
| The game is built conservatively; nothing pops off. | A lint that fails any relic or Habit that grows the player without a cap (lint 22), from the maintainer's ruling 13. | **The tools enforced the opposite.** No measure of a spike existed. | game2-rules notes; `cards/bruiser.ts` (Mean Drunk "at most 3"). |
| Hard is about right as played. Tune on Hard. | Hard measured twice in five days: Act 1 on 12-03 (94%, when Act 1 was easy) and the three-act check on 12-06. | **Wrong difficulty.** The five tuning steps (attrition, fit, fights, economy, arrivals) hold no measurement on Hard. | Their notes: five lines name Hard, none is a result. |
| A strong player takes elites (BRIEF 5.2, 12-04). | Known and measured for two days: the expert takes 0.00 to 0.03 elites a run. | **Labels.** They see Act 1 only, where a relic cannot pay back. It was still true on 12-06. | tune-fit, tune-fights, tune-midcheck. |
| The expert was read as optimal. | "The strongest bot", "the expert is the baseline". | Its win rate was at the ceiling where it was measured (Act 1 Regular: 100%), so nothing could show it was weak. "At 95.5% base wins a 200-pair arm cannot see a card" (balance-bots, 12-03). The check that would have shown it (a stronger player, or Hard) was not a gate. | bots-calibrate baselines; section 1.3. |

### 2.2 What a deck lab finds in under an hour (measured here)

The lab plays a fixed deck into fixed fights. No draft, no route, no run. Seven
elite and boss fights from the three acts on Hard, 6 shuffles each, the same
shuffles for every deck: 42 paired fights a deck. Decks are the 10 starter
cards plus four packages of 3 cards, each either in or replaced by filler, all
cards upgraded, 70 HP, no relics, piloted by the expert's T2. Appendix A1 has
the lists.

**Packages (16 decks, 672 fights, 9 thread-minutes under load).**

| Package, in place of filler | Wins, of 100 fights | HP left a fight (a death counts -30) |
|---|---|---|
| Grit by spending: 3 Spit on Your Hands for 3 Jab | **+15.5 ± 3.7** | +15.3 ± 2.8 |
| Multi-hit: 2 Flurry and a Sucker Punch for 3 Jab | **+16.1 ± 3.7** | +15.1 ± 2.5 |
| Block: 2 Walk It Off and an Iron Jaw for 3 Duck | +4.8 ± 1.9 | +4.9 ± 1.3 |
| Draw: 2 Cross-Reference and a Lateral Thinking for 3 Gumshoe | -11.9 ± 2.9 | -9.5 ± 1.8 |
| Any two packages together, beyond their sum | within 2 SE of 0 | largest: Grit with Block +1.8 ± 0.9 |

- Filler only wins 23 of 42. Grit and multi-hit together win 36.
- The Act 2 boss (Sluice Gate Nine) kills the expert more than any other fight
  on Regular: 47 of 200 runs (acts-check). In the lab it goes from 0 of 6 with
  filler to 5 of 6 with the three Spits alone, and 6 of 6 with multi-hit added.
- No deck of the 16 beats the final boss (0 of 96).

**Modes: the same full deck, Spit on Your Hands three ways.**

| Spit on Your Hands | Wins of 42 | Spent / played a fight | Paired |
|---|---|---|---|
| As printed | 35 | 3.8 / 2.1 | |
| No Spent: text (play only) | 27 | none / 3.2 | the Spent: text is worth **+19.0 ± 6.1** wins of 100 |
| Cannot be played (spend only) | 37 | 5.0 / none | +4.8 ± 3.3 over as printed |

Everything the card adds is its spend, and the expert would lose nothing by
never playing it. That is the owner's sentence: tossing it "can be done without
spending it and you simply have to draw".

**The leaf's price for Grit.** At 0 the full deck wins 33 of 42; at the shipped
2, 35; at 4 and 6, 35; at 9, 37; at 14, 38 (+7.1 ± 4.0 points, HP +7.1 ± 3.1).
At 14 it stalls to stack Grit: fights last 11.3 turns against 6.4. So the flat
price is wrong, and a larger flat price is the wrong fix. The term has to know
the turns left and the hits to come.

**Search depth.** Same deck, 28 fights:

| Pilot | Wins of 28 | Engine steps a fight |
|---|---|---|
| G1 greedy | 16 | 1,800 |
| T2 as shipped | 24 | 154,000 |
| T2, beam 20, 400 nodes, 6 chance samples | 24 | 332,000 |
| C3, 4 rollouts | 23 | 759,000 |

One turn of search is worth 29 points over greedy. More of the same search is
worth nothing.

**The owner's line forced into whole runs.** Eight cards always taken
(`--prefer`), expert, Hard, dev[0..120), paired with the plain expert:

| | Plain expert | Owner's cards preferred | Paired |
|---|---|---|---|
| Won | 2 | 0 | |
| Reached Act 2 | 85 | 81 | -3.3 ± 5.1 points |
| Reached Act 3 | 16 | 17 | +0.8 ± 3.8 points |

Nothing moved. The plain expert already takes Spit 53% of the time and Flurry
72%, `--prefer` takes every copy and buys more, and a third of runs die in
Act 1 for other reasons. A whole-run arm reads a card through all of that.

**Upgrades.** The full deck with no card upgraded wins 16 of 42; with all 22
upgraded, 35 (+45 ± 8 wins of 100, +37.5 ± 5.3 HP a fight). That is three
times the best package. Card by card (the upgrade of one card taken away,
appendix A3) most differences sit inside two standard errors at 42 fights, with
one clear reading: upgrading Spit on Your Hands is worth nothing or less
(-3.5 ± 2.3 HP), because the upgrade only raises the damage of the mode the
expert should not use, and the expert then plays it more. The run policy scores
that upgrade +2.8, level with Flurry's.

**Draw.** The first draw package (two Cross-Reference and a Lateral Thinking,
1 energy each) read as a loss against three upgraded Gumshoes, and as nothing
against an empty slot (-0.8 ± 3.6 HP). Draw that costs nothing reads better:
against the empty slot, three upgraded Case Files +6.0 ± 3.7 HP (34 to 37
wins), two Tip-Offs and a Pick the Lock +4.6 ± 2.9. On the full deck, taking
the draw mark-down out of the pilot moved the first package from -3.9 ± 2.4 to
+1.0 ± 3.2 against the Gumshoes. Each difference is inside two standard errors.
Together they point one way: free draw is good, and the pilot marks draw down.

**The best deck of the 19 card lists tried** is Grit by spending, multi-hits,
Block and three free draws: 37 of 42. That is the deck the owner described.

**What the lab did not find.** Grit with multi-hit reads as a sum, not a
product: in the 18 fights every deck won, each shortens the fight by
1.5 ± 0.2 turns and together by their sum. Wins saturate (four fights are won
by almost every deck, the final boss by none), and every reading is "as T2
pilots it". A lab is only as good as its pilot and its gauntlet, which is why
section 3 pairs it with model players and section 4 tests the whole loop on
planted content.

## 3. Ways to find strategy for a game nobody has played

Costs are for this machine (16 cores, shared with other runs; plan on 8
workers). Measured here under load 30 to 200: an elite or boss fight by T2
0.3 to 1.4 s a thread; a Hard run by the expert 2 to 5 s a thread (most die in
Act 2); a lab deck on 42 fights about 35 thread-seconds.

| Method | What it finds | Cost here | Needs from the engine | How to know it worked |
|---|---|---|---|---|
| **A. Deck lab.** Any deck, relics and HP into a fixed gauntlet of real fights, same shuffles for every deck. | What a card, package or relic is worth in the fights that kill, with no draft noise. It is the instrument every row below uses. | 35 thread-seconds a deck. | A fight from a setup: exists (`encounterState`). Missing: the act number in the setup (Hard's act rules), and a gauntlet chosen per act from where the reference player dies. | Planted cards recovered (test 1). Lab value of the builds that leave Act 1 predicts who wins the run (rank correlation reported). |
| **B. Values by forced in and out.** In the lab: each card in for a filler, and each card out of a strong deck. In whole runs on Hard: each action always or never taken (Study, Rest, the Fence, an elite), as tune-economy's `--run` arms did on Regular. | A value for every card, in a weak deck and in a strong one. A card worth much more in the strong deck is a build-around. A value for each day off and each elite. | 100 cards x 2 decks x 35 s = 2 thread-hours; 15 minutes at 8 workers. | Content as data, with overrides by path: exists. A stated filler per card type. | Agrees in sign with whole-run arms where those can see anything; disagreements are listed (test 5). |
| **C. Usage modes.** Each card with one mode switched off: play only, spend only; for a relic, on and off. | Cards whose second mode is the card (the Spit shape); cards the pilot uses the wrong way. | 3 arms a card with two modes: about 1 thread-hour for a pool. | A mode mask on a card face (here: an override that removes `spent`, or sets the cost out of reach). The log already counts plays and spends by card. | The mode table names the planted mode card (test 1) and Spit on Four Dollars (test 2). |
| **D. Upgrade values.** A strong deck with one card's upgrade removed, for each card. | Which upgrades matter; what a Study is worth in fights, against a relic and against HP. | One arm a distinct card: minutes. | Nothing new. | Study, relic and Rest are ranked in one unit before any economy step; the planted upgrade is found (test 1). |
| **E. Pairs and triples.** Every pair in a neutral shell, then triples among the top 30 cards, by successive halving: 12 fights each, the best tenth replayed on 42. | Synergy: a pair worth more than its two singles. | 4,950 pairs x 10 s = 14 thread-hours; under 2 hours at 8 workers. Triples of 30 cards (4,060) the same again. | An unsaturated measure (damage dealt and taken a turn, turns to win), since wins hit a ceiling. | The planted pair and triple are in the top 10 (test 1). Section 2.2 shows the risk: on 42 fights the pair terms sat inside the noise. |
| **F. Forced archetypes by mechanic.** Tags read from card data (scaling source, multi-hit, draw, Block, status, energy), not from theme symbols. A drafter told to take one or two tags. | Which mechanic packages carry a whole run on Hard. | 200 Hard runs an arm = 15 thread-minutes; 15 tags and their pairs (120 arms) = 4 hours at 8 workers. | Tags from the op vocabulary: `policy.ts` already reads the ops. A drafter that takes "enough" of a tag, not every copy (the fault of `--prefer` in section 2.2). | The best arm beats the plain expert on confirm seeds (test 3). |
| **G. Build search.** A bandit or an evolutionary search over 20 to 25-card decks in the lab: mutate, keep the best by successive halving. Seeded from B, C and E. | The strongest decks the pool allows, and how far above the usual deck they are (the spike the owner asked for). | 64 decks x 20 generations x 42 fights: 13 thread-hours; under 2 hours at 8 workers. | Legality: rarity counts a run can reach, so the search does not return a deck no run could draft. | Its best deck beats every hand-built archetype in the lab on held-out shuffles. The gap from median to best deck is reported as the game's ceiling. |
| **H. A leaf that takes the findings.** Status worth as stacks x hits still to come x turns left; a card's return time from the deck's size and draw; rollouts to the end of the fight at elite and boss decisions. | Multi-turn lines: stacking, holding, sobering, stalling when it pays. | Rollouts to the end cost about 5x T2 (C3 above). Use them at elites and bosses only. | Pace and turns-left estimates exist (`paceOf`, `caseTurnsLeft`). A rule hook, so a line ("never play this card") is tested without editing the bot. | Regret against a much deeper search falls (test 4). The mode table stops showing cards used the wrong way. |
| **I. Deeper search with the same leaf.** Wider beam, more samples, C3 as built. | Tactical set-ups (the dropped kill). No strategy. | 2x to 5x T2. | Nothing. | It did not: 0 of 28 fights gained here, -1.4 HP a run on Act 1 (tune-midcheck). Keep it as the judge in test 4, not as the player. |
| **J. A drafter that takes the findings.** Card values from B, pair terms from E, mode shares from C, upgrade values from D, as features and priors. Labels that end in the lab's gauntlet for the next act, made on Hard. | Run decisions that build toward a deck: which reward, which upgrade, when an elite pays. | A label is 30 to 120 worker-seconds; 550 labels took 65 minutes here under load (tune-fights). A round with its confirm runs: 2 to 3 hours. | A run started at Act N from a given build: missing (the bench is a stand-in). | Held-out label loss falls, and the fitted player beats the one before on Hard confirm seeds by a paired interval above 0. A refit is never judged on Act 1 damage alone. |
| **K. Self-play policy improvement.** Rounds of: play, label by lookahead from the states reached, refit, confirm. | Slow gains in the drafter once J's features exist. | As J, per round. | As J. | Each round's player beats the last, or the loop stops. Label noise sets the limit: with today's features the last three tuning steps each refit the table and shipped none (tune-fit, tune-fights, tune-economy). |
| **L. Model players that write hypotheses.** A model reads the rules and the card pool, plays the text game on Hard, and files claims in a fixed form: a deck or package, a rule for playing it, the fights it should win. The lab tests each claim; a claim that holds on held-out shuffles is kept, with its helper rule, in the strategy file. | What search does not propose: a way to play a card, a plan for a boss, a build nobody enumerated. In section 2.2 the lab could not say why draw read badly; a player can. | A three-act run is about 800 actions (the won run in acts-check: 824), about 150 turn plans and 60 run decisions. Estimate: an agent-hour a run. Testing a claim: 35 thread-seconds. | The text game and the session driver: exist. A claim format and the rule hook of H: missing. | The research's bar: notes alone lift 0 to 10 points and 17% are false, tested helper code lifts much. So only tested claims count, and the count of claims kept against claims filed is reported. Blind recovery (test 2). |
| **M. A ladder of players.** Random, greedy, T2 as shipped, T2 with H and J, that with rollouts at elites and bosses, the model player with the strategy file. | How deep the game is (the spread between rungs), and which rung is the strongest: the reference player. | A search rung: 300 Hard confirm runs, 25 thread-minutes. The model rung: 30 runs, about 30 agent-hours (estimate). | Nothing new. | Each rung beats the one below with a paired interval above 0. Today's rungs above the expert do not exist; the rungs below it are the expert made to err. |

**The order.** A, then B, C and D (an hour), then E and G overnight, then L on
what they found and what they could not explain, then H and J take the kept
findings, then M and the acceptance tests. Only after the tests pass does a
tuning step run. Each pass writes one strategy file: card values by mode,
package and pair values, upgrade values, kept claims with their rules. The
drafter, the leaf, the model expert and the wiki's balance pages all read that
file.

**The owner asked for this on the first day:** "the benefit that you have over
a human is that you could even take the time, for a given encounter, to run a
set of decks against it and develop an encounter-specific strategy." The lab is
that sentence.

## 4. Acceptance tests for "good at the game"

None needs a human. Bands are starting values; each run reports the number
beside the band.

| # | Test | How | Pass |
|---|---|---|---|
| 1 | **Planted content.** | A generator writes a small content package from the engine's own ops, with answers it keeps to itself: a card whose spend is far better than its play; a pair that multiplies (a scaling source and a multi-hit that does not name it); a three-card engine (draw, scaling, payoff); a decoy with big printed numbers and a hidden cost; one upgrade that doubles a card and one that does nothing; a relic good in one build only. A second package where every card is a renamed equal. The discovery loop of section 3 runs on both, blind. | At least 5 of the 6 plants in its top findings; the decoy ranked below the median card; no finding above noise in the equal package. The plants are drawn anew each time, so nothing can be written to the test. |
| 2 | **The owner's findings, blind, on Four Dollars.** | The loop runs on build 17a6f39b with card names and ids scrambled, in a tree that holds no BRIEF, notes or this file. | It reports: the spend of the Spit card among the top five mode values; Study above a relic above Rest in fight value, and the upgrades that matter by name; a best build holding at least three of draw, Grit, multi-hit and big Block; and that the best deck's damage a turn does not grow through a fight the way the owner asked ("nothing pops off"). Section 2.2 shows the first and third, and the size of upgrades, within reach of the lab alone. |
| 3 | **The strongest line beats the shipped expert.** | The reference player against the `expert` preset, Hard, three acts, 300 confirm seeds the loop never saw, paired. | Win rate or reach-the-final-boss rate up by 15 points or more, interval above 0. (This repository's rule: winrate deltas under about 15 points are noise.) The crude version failed here: `--prefer` moved nothing. |
| 4 | **Regret of the fight pilot.** | 300 turn-start positions from Hard elite and boss fights, a third of them with a scaling card in hand. The pilot's plan and the plan of a search with at least 16 times its budget and rollouts to the end are each played out 32 times. Also a puzzle set: small positions solved by exhaustive search. | Mean regret under 1 HP a turn; no class of position (scaling in hand, lethal available, drunk) over 3; 95% of puzzles solved. |
| 5 | **Independent methods agree.** | The top 10 cards and top 5 packages from the lab (B, E), from whole-run arms on Hard (F), and from kept model claims (L). | At least 6 of 10 shared between any two lists. Each disagreement is listed with a third measurement that settles it. The disagreement in section 2.2 (lab +15 points, whole runs 0) is the kind this catches. |
| 6 | **The ladder is a ladder.** | Section 3 M on Hard confirm seeds. | Every rung beats the one below, interval above 0; random wins nothing; the top rung beats Hard "at a healthy rate" (BRIEF 5.11): start at the owner's first number for the model expert on Hard, about one win in four. Today: 2 of 120. |
| 7 | **Nothing is dead to the players.** | The census, played by the reference player on Hard. | Every card is played or spent, every relic fires, every elite is taken in some share of runs. Today 12 cards are never played and 38 relics never fire in the expert's whole runs (tune-midcheck). |

Tests 1 and 4 can be built before the next game has any content. Test 1 is
the gate on the discovery loop itself; the others are gates on each game.

## 5. What tuning is measured on

### 5.1 The reference player, on Hard, first

- **Reference player:** the top rung of the ladder that passes tests 3, 4
  and 6 for the current content. It is named in every table, with its version.
- **Order of measurement:** the reference player on Hard over three acts; then
  Regular, derived from Hard by a small step; then the lower rungs, read after
  and never the dial.
- **Every number carries five things:** player and version, difficulty, acts
  played, seed pool and range, content commit. A table without them is not a
  result. The five tuning steps' tables carried neither difficulty nor acts,
  which is how Act 1 on Regular was read as the game.
- **Players before tuning.** A tuning step does not start while test 3 or 6
  fails for the content it tunes. When content changes a mechanic, the lab
  passes (section 3, A to D) run again first; they take about an hour.
- **A ceiling is a stop.** A player that survives over 95% of the thing
  measured cannot show a change there. The step moves the measurement to where
  the player loses (Hard, later acts, the lab's gauntlet) before it reads
  anything.
- **Targets come from the owner's words, not from a share the bot should
  show.** "Rest one day off in five" was a target for the bot, and it cost a
  Study. The owner's rule is that Study is the usual pick and Rest is for when
  you must.

### 5.2 Snowball and luck (BRIEF 5.11)

The owner: snowballing is the genre; what to avoid is "a scenario where Only
the luckiest runs get through or only a run where you're initially lucky and
you can just pure greed it will get through". Four measures, all by the reference player on
Hard. The engine already keys every roll by what it decides (rule 129) and can
force a roll, so each is an intervention, not a guess from the logs.

| Measure | How | Held |
|---|---|---|
| **Win rate after a poor start.** | The first three card rewards and the first relic are forced to the bottom third by lab value; the same seeds with the top third; the same seeds as rolled. | Poor-start wins are at least half of as-rolled wins, and never under one in ten on Hard. |
| **Luck's share.** | Each seed replayed 8 times with only the offer rolls changed, and 8 times with only the shuffles changed. The share of the variance in winning that each explains, beside the share between ladder rungs. | Reported every tuning step. Skill (the spread across rungs) explains more than offers do. |
| **Greed is a risk.** | A greedy line (every elite, no Rest) against the reference player's own choices, on rich starts and on poor ones. | On rich starts greed wins at most as often as the player's own line plus 10 points, and it dies before the Act 2 boss in at least 15% of runs. On poor starts greed is clearly worse. At most 60% of all wins come from the top third of starts. |
| **Snowball, as a shape.** | Lab value of the build at the end of each act against elites taken in the next act and against winning. | Reported, not capped: stronger builds take more risk and win more. Held: the bottom third of builds at the end of Act 1 still wins at least 1 run in 20. |

**Swing, for the loose and extra loose builds.** Three numbers from the lab
and the ladder: the best deck's value over the median deck's (section 3 G);
damage a turn on turn 6 over turn 2 for the best deck (the spike); and the
share of the reference player's wins in which that ratio passed 3. Loose and
extra loose are two settings of these, and each is reported with the luck
measures above so that swing is not bought with luck.

## Appendix: the runs behind sections 1.3 and 2.2

Scratch copy: `git archive 17a6f39b` of `yard/packages` (core, mechanics,
content-noir, protocol, sim, players) from `yard-hub`, outside every worktree.
Nothing was written in a worktree. Load on the machine was 30 to 260
throughout, so times are upper bounds.

### A1. The lab

- Fights (Hard, `encounterState`, HP 70, no relics, no flags): The Ledger
  Cage, Twelve Dollars and a Watch, The Deacon's Furnace, Pour Night, Sluice
  Gate Nine, Ashworth's Mirrors, Under Crown Hill (the Long Stair). Seeds
  71,000,000 + 1000 x shuffle + fight index, shuffles 0 to 5.
- Starter: Jab x2, Duck x2, Rough Up, Snoop, Sweet Talk, Shot of Rye, Case
  File, Gumshoe. Packages and fillers as in section 2.2. Every card upgraded.
- Pilot: `makeBot(game, { bot: "t2" })`, that is the `expert` preset's fight
  half. Arms change one thing: the deck, a card face, one leaf weight, or the
  bot.
- The whole lab is one loop over arms, fights and shuffles, about 90 lines on
  `@yard/sim`'s exports:

  ```ts
  let state = encounterState(game, { caseId, difficulty: "hard", soured: false,
    deck, relics: [], flags: [], hp: 70 }, seed);
  bot.reset();
  while (state.screen.screen === "encounter") {
    const obs = observe(game, state);
    const key = bot.decide(obs, publicModel(game, state)).key;
    state = step(game, state, obs.legal.find((l) => l.key === key).action, { events: false }).state;
  }
  const won = state.run.lastEncounter?.result === "victory";
  ```
- A fight's value: HP left if won, -30 if lost. Effects are contrasts over the
  16 decks, taken fight by fight, with the standard error over the 42 fights.
- Limits: the setup has no act number, so Hard's extra symbol on the largest
  step in Acts 2 and 3 is not applied; no relics; one pilot. Four of the seven
  fights are won by nearly every deck and one by none, so wins saturate; in
  the 18 fights every deck won, Grit and multi-hit each shorten the fight by
  1.5 ± 0.2 turns and together by their sum.

### A2. Wins by fight, of 6

| Deck | Ledger Cage | Twelve Dollars | Deacon's Furnace | Pour Night | Sluice Gate Nine | Ashworth's Mirrors | Long Stair |
|---|---|---|---|---|---|---|---|
| filler only | 6 | 6 | 5 | 5 | 0 | 1 | 0 |
| Grit | 6 | 6 | 6 | 6 | 5 | 2 | 0 |
| multi-hit | 6 | 6 | 6 | 6 | 3 | 5 | 0 |
| Grit, multi-hit | 6 | 6 | 6 | 6 | 6 | 6 | 0 |
| Grit, multi-hit, Block | 6 | 6 | 6 | 6 | 6 | 6 | 0 |
| draw | 6 | 6 | 2 | 5 | 0 | 0 | 0 |
| Grit, draw | 6 | 6 | 5 | 6 | 0 | 0 | 0 |
| all four | 6 | 6 | 6 | 6 | 6 | 5 | 0 |

### A3. Draw, and upgrades

Draw, on the deck with Grit, multi-hit and Block, the fourth slot varied (42
fights unless marked):

| Fourth slot | Wins of 42 | HP left a fight | Against the empty slot |
|---|---|---|---|
| nothing (19 cards) | 34 | 39.2 | |
| 3 Gumshoe (filler) | 36 | 42.3 | +3.1 ± 2.8 |
| 2 Cross-Reference, Lateral Thinking | 35 | 38.4 | -0.8 ± 3.6 |
| 2 Tip-Off, Pick the Lock | 36 | 43.9 | +4.6 ± 2.9 |
| 3 Case File (upgraded: 0 energy, draw 2) | 37 | 45.2 | +6.0 ± 3.7 |

The first draw package against the Gumshoe filler, by pilot (28 fights except
the first row): T2 as shipped -3.9 ± 2.4 HP; T2 with `chanceShrink` 0,
+1.0 ± 3.2; T2 wide, -0.3 ± 1.9; C3 with 4 rollouts, -6.8 ± 3.7.

Upgrades, on the full deck (42 fights, paired; HP left a fight gained by the
upgrade named, all other cards upgraded):

| Upgrade of | HP a fight | Upgrade of | HP a fight |
|---|---|---|---|
| all 22 cards (against none) | **+37.5 ± 5.3** | Case File | +1.6 ± 3.1 |
| Gumshoe | +5.0 ± 2.2 | Cross-Reference x2 | +0.8 ± 1.1 |
| Flurry x2 | +3.8 ± 3.9 | Duck x2 | -0.2 ± 1.2 |
| Jab x2 | +3.7 ± 2.2 | Walk It Off x2 | -1.2 ± 2.6 |
| Shot of Rye | +2.8 ± 2.7 | Snoop | -1.6 ± 2.4 |
| Rough Up | +2.5 ± 2.0 | Sweet Talk | -2.8 ± 2.8 |
| Sucker Punch | +2.5 ± 1.9 | Spit on Your Hands x3 | -3.5 ± 2.3 |
| Lateral Thinking | +2.0 ± 1.5 | | |
| Iron Jaw | +1.9 ± 1.1 | | |

The single upgrades sum to about +20, the whole set is worth +37.5: upgrades
compound, or 42 fights is too few to rank them one by one. A per-card ranking
needs about 200 fights an arm.

All lab arms together: 2,114 fights, 41 thread-minutes under load.

### A4. The run policy's ranking (shipped table, 100 reward cards)

| Card | Rank, starter deck | Score | Rank with 2 Spit, Knuckle Up and Flurry in the deck | Score of its upgrade |
|---|---|---|---|---|
| Haymaker | 1 | 8.3 | 1 | +4.6 |
| Flurry | 10 | 6.6 | 7 | +2.8 |
| Knuckle Up | 12 | 6.3 | 11 | +4.9 |
| Sucker Punch | 17 | 5.9 | 17 | +2.1 |
| Spit on Your Hands | 25 | 5.3 | 21 | +2.8 |
| Walk It Off | 29 | 5.0 | 29 | +2.9 |
| Lateral Thinking | 51 | 2.7 | 52 | +2.0 |
| Cross-Reference | 52 | 2.6 | 55 | +2.0 |
| Iron Jaw | 60 | 2.1 | 59 | +2.3 |

In the plain expert's 120 Hard runs it took Haymaker at 97% of offers, Flurry
72%, Knuckle Up 67%, Sucker Punch 62%, Spit on Your Hands 53%, Walk It Off 43%,
Lateral Thinking 24%, Cross-Reference 4% and Iron Jaw at none of 29.

### A5. Whole runs

`sim-runs.ts --skill expert --hard --runs 120` on dev[0..120), and the same
with `--prefer` for Spit on Your Hands, Flurry, Knuckle Up, Iron Jaw, Sucker
Punch, Cross-Reference, Lateral Thinking and Walk It Off. Plain: 2 won; ended
in Act 1, 2, 3: 35, 69, 16. Preferred: 0 won; 39, 64, 17. Most of the plain
expert's deaths: the Deacon's Furnace 17 of 49 fights, Crates off the Molly B.
17 of 80, Sorkin's Vault 10 of 24, the Ledger Cage 10 of 74, Union Hall 10 of
59, Sluice Gate Nine 8 of 24. Time a run a thread: 4.6 s at load 30 to 60
(plain), 9.9 s at load 200 (preferred).
