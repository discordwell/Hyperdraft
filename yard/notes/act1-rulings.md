# Act 1: the maintainer's rulings (2026-12-04, second version)

These rule on `act1-diagnosis.md` (the merged list; item numbers are its own), with `act1-diagnosis-sim.md` and `act1-diagnosis-content.md` behind it. They are the brief for the Act 1 retuning. The retuning starts only after the bots run (`bots-check.md`) has landed, and measures everything with its presets and tools on the fixed simulator.

The second version follows the owner's three messages of 2026-12-04 (`docs/yard/BRIEF.md` 5.2, quoted there in full). The first version tuned Act 1 to a newcomer's survival and gave every ordinary case a cost band; both were wrong.

The owner's words that bind here (BRIEF 1.4, 5 and 5.2): "Enemies keep coming until the mystery is resolved"; "Elite encounters: defeat the elite and also resolve the symbols"; "about one win in four for a competent first-time player"; "skill must pay off"; cards that were "too samey and not game-changing enough"; "Ordinary cases do not need to cost health. They should always have the potential"; "Ordinary hallway fights should cost health and often can cost a lot of health"; "if you're getting good enough then figure out why the game is easy"; "Are you making a proper build or are you just scraping by"; "you should always be playing as the expert. You should always be baselining it against the most skilled version of yourself."

## The baseline is the expert

Every target below is stated for the expert preset first: the strongest player there is. Today the expert wins Act 1 99.5% of the time, loses half a point of health in an ordinary case, Studies on every free day and never needs to Rest. That is the finding: the game is easy for its best player, and the retuning's first job is to say why and change that, not to move a weaker player's survival.

The weaker presets (mid, newcomer, careless) are read after every change as a check that skill pays (each pays clearly more than the one above it) and that the owner's first-timer rate stays in reach. They are never the dial. If a change makes the expert's act right and leaves the newcomer far outside 70 to 90% survival, report it; do not tune to it.

When a number says the expert has it easy, explain it before changing anything: which cards, which habit, which rule. The diagnosis already names several causes: the starter deck kills the opening enemies on turn 1; three enemies open with no attack; a case's last step closes on two spends with the board empty; eight upgrades by the boss; a heal of 5 after cases that cost nothing.

## Against Slay the Spire's measured fights

The owner asked whether our ordinary fights are far off Slay the Spire's in length. The research already holds the answer from 2.76 million decoded runs (`docs/yard/research/gap-spire-run-data-act-and-fight-loss.md`, Table 2; A0 players / first runs):

| | Turns, median (mean) | No damage taken | Median HP lost | 90th percentile HP lost | Deaths per fight |
|---|---|---|---|---|---|
| Spire, Act 1 hallway | 3 (3.3) / 3 (3.7) | 40% / 16% | 2.5% / 7.5% of max | 16% / 20% | 0.5% |
| Spire, Acts 2 and 3 hallway | 4 to 5 | 16 to 22% / 8 to 13% | 12 to 14% / 17 to 19% | 38 to 41% / 43 to 48% | 3 to 4% |
| Ours, Act 1 ordinary (expert / newcomer) | 2 / 3 | most | 0.7% / 1.3% (means) | about 6% (newcomer) | none in 4,150 |

So in length we are about one turn short for the expert, and four cases close in one turn a quarter to a third of the time, which Spire's fights almost never do. In cost we are far off: Spire's one-in-ten hallway fight takes a sixth to a fifth of a health bar and ours takes a twentieth, and nobody has ever died in one. Spire also shows the owner's shape exactly: 40% of hallway fights are clean, the usual one costs a little, and the tail is long. Its first three Act 1 fights come from an easy pool and the rest from a harder one, and its later acts' hallway fights cost five times Act 1's.

## The expert's Act 1 (the maintainer's numbers; the owner's sentences bind, the numbers move by measurement)

- **Survival about 90 to 95%, at the risk the expert chooses.** The owner: elites "drop artifacts, the things that you will need to empower your build", so "you want to be playing a more risky Act 1 intentionally". The expert is expected to take the act's elites, sometimes hurt, because the relics are worth it over the run. Measure the safe route against the risky one (no elite, one, every elite offered): the risky route should lose a few points of Act 1 survival and leave with a clearly better build (bench score now, later acts when they exist), and be the right call for a strong player over the run. If the safe route is as good, relics are too weak or elites too cheap to skip: fix that.
- **Ordinary cases, as a spread and never a fixed cost:**
  - Clean is real: 30 to 40% of the expert's ordinary fights cost 0 or 1 HP (Spire: 40%).
  - Costing health is usual: a median near 2 HP and a mean of about 4 (6% of 70).
  - A lot happens: one fight in ten costs 11 HP or more (Spire: 16% of max), and now and then one costs 20. An ordinary case can kill, rarely (Spire: 1 fight in 200).
  - Length: a median of 3 turns and a mean of 3.3 to 3.7 (Spire's), not 2. A case is not cracked in a turn or two before anything has happened.
  - The build against the day decides: ordinary cases get harder through the act. Split runs by how much the deck has grown by that day (rewards taken, upgrades, relics): the top third gets by on about half of what the bottom third pays, in the same cases on the same days.
  - The draw decides: for one deck in one case, the spread across shuffles is wide. A good opening hand gets through clean and a bad one pays. If that spread is near zero the case is a tax or a non-event.
  - The cost comes from the game: enemy intents, arrivals, a clock. Stalling, Heat and the bill stay traces unless the case is built on them. No case closes in one turn more than about 5% of the time, and none is a non-event.
- **Elites:** 5 to 6 turns, 10 to 18 HP for the expert (Spire's players lose a median quarter of a bar and 5% die), and a real chance to die when taken hurt. Taking an elite hurt, resting first, or leaving its lead to go cold is the act's main decision, and the relic is why.
- **The boss:** 8 to 10 turns, 15 to 22 HP for the expert, and the largest share of the act's deaths.
- **Rest is the valve, and it is meant to help** (the owner: "the fact that you can rest when exactly you need to is definitely going to help the player out significantly"). With fights that can hurt, the expert should choose Rest on the day it is needed, on roughly one free day in five or more. If the expert still never Rests, the act is still easy: find out why.
- **Skill pays:** the mid preset's ordinary mean is at least half again the expert's, the newcomer's more, the careless preset's more still; the same order in survival.

## The build that leaves Act 1

An act is not tuned alone (the owner: a build can be "great for Act One" and fail later; "Are you making a proper build or are you just scraping by"). So:

- Act 1 should offer the choice between power now and power later, and a player should be able to see it: cards, upgrades and relics that pay in this act against ones that pay in Acts 2 and 3. It is a judgment and not a rule (the owner, BRIEF 5.3: "You kind of want to be as greedy as you can get away with", but a card taken for later "is often bad because sometimes that combo just never shows up and it's a dead card"). So a card that pays later is a real risk, the greediest picks should lose more often than they win, and the expert should be seen passing on them.
- Every report on Act 1 gives, beside survival, the build each preset leaves with: health, deck size, upgrades, relics, gold, the sources of growth in it (Habits and engines), and its spread of symbols.
- Until Acts 2 and 3 exist, a stand-in bench scores a leaving build: a fixed set of harder fights made from existing cases by overrides (more enemy HP, longer symbol steps, later Heat), marked as a stand-in everywhere it is printed. It answers one question only: does this build grow, or did it scrape by.
- The run policy is fit to labels that look past the act (the bench now, the real later acts when they exist), so the expert drafts for the run and not for the Ragman.
- The final sizes of the heals, of Study and of the Fence, and the first-timer check against one win in four, wait for Acts 2 and 3. What Act 1's retuning fixes now is the shape: fights that can hurt, elites and a boss that ask something, spends that stay alive, cards worth a slot.

## Rulings

| # | Ruling |
|---|---|
| 1 | **Do it.** The Ragman fights after "Read the debts" in the content form (Count It Twice 7 twice, Foreclose becomes Hooked Pole, 140 HP), then resize to the expert's boss above. |
| 2 | **Do it.** The Peacoat at 42 HP, then resize to the expert's elite above. |
| 3 | **Do it**, in the lint-safe form (Big Sal 36 HP, "Past the door" 2 symbols, Shakedown 8). A 12-turn damage race is not a good elite. Its danger comes back through a player who arrives hurt and through what it asks, not through length. Then resize to the expert's elite above. |
| 4 | **Provisional now, final with the whole run.** Size the heal after a case so that health lost in a bad fight is still mostly missing at the next one, and Rest has a job. Then the heal after the boss, so some of a good act carries into Act 2. |
| 5 | **Do it.** The Water Tower asks for kills. |
| 6 | **Do not**, as written. Superseded by the spread above. |
| 7 | **Reopened.** The refuter showed the measured cost was the bots stalling. After the bots run it can be measured. Enemies that keep coming while steps stand unfilled are the owner's design and the first lever. |
| 8 | **Do it.** Rebuild the midpoint (the Jungle under the Viaduct) as the act's set piece: a threat the case cannot be closed before, inside the incoming bands. |
| 9 | **Fix the cause, then measure over the run.** Study is the only sensible day because health is never scarce and the Fence sells little a day is worth. Upgrades are an investment in the whole run, so Study is not judged by Act 1 survival. The Act 1 bar is the valve above: with fights that can hurt, lookahead should send the expert to Rest when hurt and to the Fence when gold buys something. Change Study itself (one upgrade a visit, or a cost) only by a whole-run measurement. |
| 10 | **Doing it** (the bots run). The run policy takes an elite for what its relic is worth over the run against the risk at the health it has, never by a fixed health rule. The expert preset is the strongest player we can build; where a model player playing as an expert does something better than it (a draft, a line), the bot learns it. |
| 11 | **Do it: spends must stay alive in elite and boss fights.** The owner's sentence is "defeat the elite and also resolve the symbols", so the default is that an elite's or boss's Defeat goal stands beside its symbol steps and the case closes when both are done, in either order. Prototype it against the smaller rule (symbols spent while a Defeat step is current are held for the next step), measure the share of turns with no progress, fight length and the play-or-spend split, and keep the one that reads in one sentence and leaves the fewest dead turns. 11b (Defeat step last) is dropped. |
| 12 | **Do it** after the five decks are measured under the new act: the Grifter gets damage through its own idea (statuses that pay in damage), not a plain Attack copied from the Bruiser. |
| 13, 14 | **Do not.** |
| 15 | **Do it, properly.** Every payoff card has a floor on both faces; the upgraded face is never worse at any state than the base. |
| 16, 17 | **Do it, by the whole run.** This is the owner's standing complaint. Merge the same-template pairs and spend the freed slots on cards that change how a turn or a fight is played. A card that is weak in Act 1 and strong later stays in Act 1's rewards, as a risk a player may take: its text must let a player see what it is for, and a combo piece has a floor so it is poor, not blank, when the other half never comes. A card that is strong in Act 1 and fades is welcome too, if nothing forces it. A card that is weak everywhere (by the bench now, by the real acts later) is reworked. Black Coffee gets a new job. A new or reworked card is done only when the bots play it in runs (the fire census) and its picture brief is written for the art top-up. |
| 18 | **Do it.** Also make every Act 1 case reachable: no run starts the Ragman's Cart or the Paddy Wagon today. |
| 19 | **The owner has decided it** (BRIEF 5.3, 2026-12-04): drinking is rebuilt to the third design. Drinks consumed are counted; nothing up to 2; from 3 each Attack has a chance to miss and from 4 each card a chance that its symbols are dead, rising 20 points in turn (3: 20/0, 4: 20/20, 5: 40/20, and so on to 80/80 at 10); at 10 he refuses another drink. Blurred, Reeling and the Reeling knob go. Drink cards are made stronger than other cards of their cost by about what the bill costs; many give energy, not all. Every relic, card and rule that names Blurred or Reeling is reworded to the new costs. (d) stands: one Act 1 enemy pours a drink. |

## The levers for ordinary cases, in the order to try them

1. Enemies keep coming while steps stand unfilled (the owner's design), sized per case.
2. Enemies that act on turns 1 and 2 inside lint 8's bands, with enough HP that the starter deck does not clear the board on turn 1, and with intents that swing (a big hit telegraphed, a hit that grows, two enemies whose turns line up), so the hand a player draws matters.
3. An early pool and a later pool of cases (Spire's first three hallway fights come from an easy pool, the rest from a harder one), or cases that scale with the day, so a deck that has not grown pays.
4. Steps whose symbols cannot be met by one turn's two spends before any enemy has acted.
5. Defeat goals where the story wants a fight.

The incoming lint gains the on-fill reading the bots run adds, and every case passes both. Three to five new Act 1 pool cases may be written where the lead board repeats; each needs its scene written for the art top-up.

## Order of work

1. Rules: item 18, item 11's prototype and choice, the stand-in bench. Then drinking's third design (item 19) and the enemy that pours.
2. Ordinary cases: the spread, the midpoint, the Water Tower, reachability, new cases.
3. Elites and the boss: items 1 to 3, resized to the expert.
4. Economy, provisional: the heals and the valve (items 4 and 9).
5. Cards and relics: items 12, 15, 16, 17, and any relic the census shows never firing (Hair of the Dog).
6. Refit the run policy, then an independent check on the confirm pool with the expert first and every other preset after, the fire census, the lints and the wiki.

After each step the run policy is refit and the numbers are taken on paired seeds; a step does not start until the one before it has its numbers.

Then, outside this retuning: Acts 2 and 3 are built on the retuned Act 1; the whole run is tuned with the expert as the baseline (about three wins in four on Regular) and the first-timer rate as the check; and model players play it as experts.
