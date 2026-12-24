# Our own lessons, as cause and effect

What happened in play in six of our games. "He" is the owner. Tags name sources, listed below. Every "With ships" line is my inference, untried.

**Liked at once:** Delve's row of tools ("fun actually" [5.30]), Only Skating's tricks ("I like the tricks" [5.53]), Pelagic's lanes ("B is definitely the best!" [5.91]).

## What to take

1. **End the turn on two priced buttons.** The Beast's door reads "Hold door, -4" or "End turn, 2 get out, hits for 18" [look]. Only Skating first punished overreaching with a lost line. The screen showed it coming, so "there's no reason other than poor play that you'll end up bailing" [5.53]. He made it a price: ride on, and extra damage runs 2, 4, 8, 16 [5.59]. *With ships:* hold the run or break off, both results exact, staying dearer each turn.
2. **Any card can be spent another way.** In Harrow you play a card or pitch it for its symbol, a question that "never gets old" [look]. Keep the kinds few: with five symbols, a five-card hand pays two of one kind 25% of the time, and two from either of two kinds 69% [dual]. *With ships:* any card is helm, in two kinds at most (turn, thrust).
3. **Foes attack the plan, not only the health.** Last Train's Hangman steals the rearmost car, so you put bait there [look]. *With ships:* one foe wants your stern, one your speed, one the rock you hide behind.
4. **Synergy nobody announces.** He praised a two-space tool fired twice by a one-space card: "There's no explicit mechanic that says, 'Hey this is a synergy.'" [5.38] *With ships:* a shove and a drifting mine need no keyword.
5. **A place kept is a price.** Cairn lifts your other cards, "but you have one fewer slot. It kind of compensates because of that." Temper lifted every attack a lot, kept no place, and was "just overpowered" [5.31]. *With ships:* a lasting bonus occupies a mount or a heading.
6. **Behaviour teaches.** For Pelagic he asked for a defender's line that follows the attacker you drag, so the choice is seen to be the defender's [5.92]. *With ships:* drag the hull, and arcs, hits and the foe's answer move with it.
7. **Grow hits before health.** Delve's strongest test player fell from 64.5% to 39.5% of Hard runs won when foes hit harder, and the mean fight stayed at 4.1 turns [hard]. *With ships:* late foes punish a bad heading; they do not soak more.
8. **Partial results.** Of Pelagic's blocking he wished "to not have the all-or-nothing dynamic", and wanted piercing to fall off with each body passed [5.94]. *With ships:* the arc's edge and long range weaken a shot before they forbid it.

### Numbers to start from

| Measure | Reference (Slay the Spire) | Ours, and what followed |
|---|---|---|
| Ordinary fight, median turns | 3, then 4 and 4; bosses 8 to 9 [spire] | Beast: 74% over by turn 2 [look] |
| Ordinary fights over in one turn, by act, in runs that go off | 7%, 9%, 15% [spikes] | Delve, Acts 2 and 3: 15 of 29 [look] |
| Winning deck's damage a turn, first boss to last | grows 3.0 to 4.7 times [spikes] | Harrow's foes "don't get that much tougher over time" [5.10] |
| Cards acting on a lone core mechanic | 32% to 40% of 75 [share] | Beast v0.5: bars had no card that paid them off [share]; "need more cards and more depth" [5.33] |
| Chance a run shows a given rare | 44% to 50% [seen] | Skating and Last Train 98%, from four rares each [seen] |

## What went wrong elsewhere

- **A safe place to wait.** In Beast v0.5 a caged thing lost its move, so "I can take my time scaring them properly" [5.33]. Last Train's pure defender won every Act 1 fight, in 12 turns against 5 [train]. *With ships* this is the blind arc, the far corner or the lee of a rock. So no spot stays safe while foes can move.
- **The cure was worse.** Pelagic's Bold punished slow turns on three conditions and needed a second mechanic to soften it. His verdict: "a bit of a failure" [5.84]. One clause replaced it: from turn 20 the hunter grows by 1 a turn. None of the strongest test player's 2,787 fights got that far [pelagic]. *With ships:* one plain clause, set past the longest normal fight.
- **"You just put it at the end."** Delve's Drive Home counted the actions before it. "That's all the strategic decision-making" [5.24]. *With ships* this is "+1 for each hex moved", or one hex that is always best. So a payoff reads something the enemy can spoil: range, facing, what lies between.
- **Paid twice for one play.** Of a Delve wall that also hits: it "turns your defense into offense and you're all still benefiting from the defense" [5.30]. *With ships* this is the classic fault: the stern is both the best shot and out of every gun. So the best firing place is exposed to someone, or costs you the next turn.
- **One answer to every fight.** Beast: bars, noise, calm last, because 28 of 42 things only hit [look]. Skating: spin led the damage in 18 of 24 runs, grind and Hands in none [look]. *With ships* this is "close, turn, fire". So each foe changes which range or side is right, and each build has its own best distance.
- **Strong decks left the design by Act 2.** Delve's 29 late fights cost 2 health in all; a 413-health boss died on turn 1 to Temper and four tools [look]. Last Train: two Berths laid the engine before turn 1, and a simple bot won 72 of 72 late fights [look]. Such cards removed the set-up the game was about. What would have held: harder hits, a start one turn late, foes with rules. *With ships:* let damage explode, but never sell "fires in all directions" or "starts in position" cheaply. A turn-one kill stays "rare but awesome" [5.29].
- **Rules he could not read.** After about twenty Pelagic runs he could not say how foes choose blocks: "sometimes an enemy will act like a blocker even when they don't have the icon" [5.88]. He never learned what the Beast's tallies did; its pot was "basically just bars" [5.33]. *With ships:* heading, speed and arc are drawn on the hull, never as three more numbers.
- **You ramp, they do not.** "Your enemies are broadly starting at their full capacity" [5.94]. *With ships:* momentum makes the player slow to start, so foes also open out of position.
- **Test players were blind.** The search treated two states as one when only a game's own state differed; in the Beast 18 of 148 turns lost lines that way [core]. *With ships,* position is exactly that state. So hex, heading, speed and everything adrift go in the search's key, and it looks two turns ahead, or it will report that moving is worthless.

## The four questions

1. **Always.** One small helm step every turn, plus any card spent as helm. It must break a losing loop: one frightened moth burst the Beast's cage faster than any hand could rebuild it, "essentially just soft-locked" [5.32]. Keep it weak: he suspected the calm on the Beast's starter card was too strong [5.73].
2. **Cost.** Pay for helm and guns from one hand. The Beast's cards are free, so draw became its strongest line [5.73]. Drift is free, changing it costs, and each further change in a turn costs more. Watch both failures in Pelagic: the Bite was "almost always correct", and ink "costs HP and your draw to save you some HP" [5.85].
3. **Invest.** Make position a multiplier. His best Harrow deck was draw, strength, multi-hits and big blocks, "multiple systems combining" [5.10, 5.11]. So range, raking and speed multiply shots, about a third of the pool acts on helm, and upgrades change an arc, a reach or a count. In the Beast 76 of 126 upgrades only raise a flat number [look].
4. **Read.** Show each foe's path, arc and target now. If it will answer your move, show the answer while you drag. Hidden intent was "really annoying" [5.23]. Beyond next turn show the kind of move, not the hex. Fights must reach the foe's third move, or there is nothing to plan.

## One idea nobody has built

None of our games has it; I did not search others. **Nothing stops when the last foe falls.** In Delve a won fight cancels whatever the noise woke, so danger arrived in 5 of 29 late fights [look]. Here your speed, the torpedoes still running and the hunters still coming carry into the next fight. Two buttons: *Break off*, or *Run on* for richer salvage. Where you end a fight becomes something to play for.

## Sources

- [5.x]: the owner's words, `docs/yard/BRIEF.md`, by section.
- [look], [core]: team reviews of the games, shared code and test players, 2026-12-21, not in the repository. Small samples; some faults may be fixed since.
- [dual], [share], [spikes], [spire]: `dual-use-systems.md`, `reference-mechanic-share.md`, `reference-spikes.md`, `gap-spire-run-data-act-and-fight-loss.md`, in `docs/yard/research/`.
- [seen]: `yard/runs/<game>/lab/pool-seen.md`.
- [train]: `docs/yard/last-train/mechanic/synthesis.md`, 13.3 (simulated, before the full game).
- [hard]: `yard/games/delve/content/hard.ts` (200 paired runs).
- [pelagic]: `docs/yard/pelagic/mechanic/synthesis.md`, 3.4, on the branch `play/pelagic-2`.

## Ten questions to ask of a toy after five minutes

1. Can I win by sitting still or running away? (Beast v0.5's held cage; Last Train's defender.)
2. Is the best shot also the safest spot? (Delve's wall, paid twice.)
3. Does the strongest card need anything except to be played last? (Drive Home.)
4. Was this turn's best play the same as last turn's? (Beast: bars, noise, calm.)
5. With the words covered, can I say where each foe goes, whom it hits, and what every count is for? (Pelagic's blockers; the Beast's tallies and pot.)
6. Would a strong player ever take the risk the screen shows? (Skating's bail, which never happened.)
7. Was I hurt, or was something of mine spent, before I had a choice? (Skating: 21 damage on turn 1, at most 14 blockable. Pelagic's forced ink.)
8. Did ending the turn cost exactly what the screen said, all sources counted? (Last Train said 7 and took 15.)
9. Does the first fight reward the game's own idea? (Last Train: coupling no cars cost 11 health, coupling two cost 14.)
10. Double my damage: is there still a decision on turn 3? (Delve: 27 of 29 late fights over by turn 2.)
