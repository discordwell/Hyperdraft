# game2-drink: drinking's third design (BRIEF 5.3), built as the game's rule

Task: rebuild drinking to the owner's third design (BRIEF 5.3, 2026-12-04), replacing 5.1's Blurred and Reeling with
every reader; then the content (relics and cards that named them, drink cards sized above plain cards, an Act 1 enemy
that pours, the simulated players valuing the new costs), measured with the expert first.

Labels: **measured** (run here), **inferred** (read from code or text), **guess**.

## Progress

- 2026-12-04: read worker.md, BRIEF 1.4, 5.1 to 5.4, rulings 1 to 15, act1-rulings item 19, core2-check, ui-v2 D18 and
  section 7 item 6, the mock 6-five-drinks, drunk-verify.md, bible rules 13, 78, 80 to 83, 129, 143, 165 to 174.
- Step 1, the rule (2026-12-04). Built drinking's third design as the game's rule, Blurred and Reeling removed with
  every reader:
  - core: `tuning.drunkCap` 10 and the owner's tables `missByDrunk`, `deadByDrunk` (dated comment quoting him);
    `engine/drunk.ts` (was `bill.ts`): chances by the Drunk read, keyed rolls `rngKeys.miss`/`dead` by encounter, turn
    and place in rule 13's draw, marks on `HandCard.miss`/`dead`, ended with the turn; `turnState.drunkRead`,
    `bothDead`; `effectiveSymbols` reads a dead hand card as no symbols (so spends, pairs, Hunch, Theory follow);
    event `marked`; View folds the marks; SCHEMA 7 -> 8; observation `drinking` (DrinkingView) and hand
    `miss`/`deadSymbols`/`refused`; `drunkStays` and `Economy.drunkCap` deleted.
  - mechanics: refusal at 10 (Hip Flask's free drink too); `endReeling` -> `restoreSymbols` (Hair of the Dog); spend.ts:
    dead cards unspendable unless Rosa's Tab (1 wild); a Both card played dead spends nothing.
  - content: Iron Liver "Attack cards that will miss cost 1 more energy and hit."; Hair of the Dog "Whenever you play a
    Drink card, the leftmost card in your hand with dead symbols gets them back."; Rosa's Tab "Cards with dead symbols
    can be spent, and each shows 1 wild."; Bootlegger's Truck "Whenever an Attack card misses, deal 5 damage to all
    enemies." (each miss now); Gin Mill Drunk 4 -> 5; Rotgut "Gain 2 energy. Drink 2." (its "plus 1 for each Drunk"
    would pay up to 10 at the new cap). Breath Mints, Black Coffee, Hip Flask, Bar Tab, Swizzle Stick, Mean Drunk,
    Dutch Courage kept.
  - protocol: the text game prints the debuff (or "Drunk n"), "This turn's draw was read at Drunk n: x% miss, y% dead
    symbols", each hand card's marks, the refusal and the forecast; narration says each mark as the turn starts, "X
    misses." on the play, and "X gets its symbols back." for Hair.
  - sim: T2's leaf `drunkCost` (deck-aware: Attack damage the misses take, dead cards, each later turn x0.7, relics'
    relief) replaces `drunkOver`; fight log books drinking by Drunk read; Fork 3 retired from sim:forks.
  - wiki: rules regenerated; examples drunk-the-night-after (seed 189), drunk-never-read, drunk-kept-clear (seed 9),
    drunk-mean-drunk, drunk-cap (refused at 10), drinking; the plain-words lede from the tables; glossary.
  - bible part 1 (rules 13, 78, 81-83, 129, 143, 165-174, §1, §3.1, §4, lint 3, §6.3, §8, Fork 3, §11.17) and part 4
    (§7 notes, §8.2, §8.5, §10 V34c/d, V35-37, §11, §12, §13, §17); DESIGN; client README.
  - client: removed every read of a deleted field; plate shows the debuff and next text; miss stamp from `miss`;
    `e2e/bill.spec.ts` deleted, skins shots retargeted; asks appended to core2-client-asks.md.
- The edges, decided (bible §11.17, each tested in content-noir/test/drunk.test.ts and protocol/test/truth/drunk.test.ts):
  old order stays (read, then drop: three drinks read 3); rolled on the draw, never on the play; a miss leaves the rest
  of the text (Cheap Shot's Bleeding, Needle Beer's energy and Drink) and fails "if this defeats"; dead symbols are no
  symbols (no spend, no pair, no kind; wild dies too; Junk never rolled); a Both card played dead spends nothing and
  counts for neither Hunch nor the Floor, one marked to miss still spends; only rule 13's draw is rolled (start-of-turn,
  next-turn, mid-turn draws, added and kept cards clear); the forecast shows the next turn's read and the one after
  (exact now, Breath Mints included, not only above the free line), the debuff the Drunk now with both chances.
- Traced: drunk-the-night-after in the text game (scratchpad `drink/trace.ts`): turn 1 three drinks to Drunk 5, the
  debuff "Drunk 5: 40% miss, 20% dead symbols", turn 2 "This turn's draw was read at Drunk 5", Needle Beer "Miss. Gain 1
  energy. Drink. [misses this turn]", Case File "[dead symbols: lens, book]" with no symbols, "Needle Beer misses." and
  no hit, Drunk 4 -> 5 after it; each sentence of rules 13, 165-172 matches (measured).
- Gates at step 1: typecheck clean; test 162 files, 2,923 passed, 1 expected fail (as before); lint 20; wiki:check all
  ok (184 rules, 166 covered, 58 examples, manual 11,792 words); client:build ok; `pnpm sim 300 60`: 0 problems.
- Measured after step 1 (expert, dev[0..200), `notes/game2-drink.step1-expert.txt`): act 1 damage 37.1 [35.2, 39.0] (36.8
  before); turns read at 3+: normal 1% (1% of fights), elite 3% (9%), boss 8% (21%); 0 deaths.
- Rule 165's chances against 2,000 keyed rolls at each Drunk (measured; scratchpad `drink/odds.ts`, turn 1 ended at
  that Drunk on 400 run seeds, 5 Jabs drawn each): miss 20.3% at 3 and 4 [18.5, 22.1], 40.1% at 5 and 6 [38.0, 42.2],
  61.0% at 7 and 8 [58.9, 63.1], 80.4% at 9 and 10 [78.7, 82.1]; dead 0.0% at 3, 21.9% at 4 and 5 [20.1, 23.8], 40.4% at
  6 and 7 [38.2, 42.5], 60.4% at 8 and 9 [58.2, 62.5], 80.8% at 10 [79.1, 82.6]. Every stated chance is inside its
  interval. (The same seeds read at each Drunk, so the marks only grow with it, as the keyed roll promises.)
- Item 4, the bots (2026-12-04): T2's leaf `drunkCost` reads only what a player sees (the Drunk, the deck's faces, the
  board, the steps left, the relics); behaviour tests in `sim/test/drunk.test.ts`: at Drunk 8 it drinks once more when
  that kills the last enemy (Haymaker and two Jabs on 27 HP), never for energy that buys nothing (Drunk 2, 5 and 8), at
  Drunk 4 it drinks to 5 for the Block that stops a 30-point hit and not when nothing is coming, and at Drunk 2 one more
  Jab is worth the next turn's 20% miss. A first control, one more Jab on a 60 HP enemy at Drunk 8, drank: by its leaf
  the Jab (6 enemy HP, 3.6) and a Duck's Block (3) beat the step from 8 to 9 (4.95 over the turns it is read), which
  is a fair call, not a defect, so the control became energy with nothing to buy.
- The sober A/B (dev[0..200), `--b` with missScale and deadCard at 40, so it drinks past 2 only on a turn that ends
  the fight), on the step-2 content: act 1 damage +0.3 [-0.5, 1.0] for the sober arm, boss +0.4 [-0.2, 1.0], Big Sal
  +0.4 [-0.0, 0.9]: drinking past 2 freely is no worse and a little better, not significantly (measured).
- Items 2 and 3, the content (2026-12-04). First cut (dev[0..200), expert): Needle Beer "Deal 8 damage. Drink." taken on
  80% of offers; Coffee Royale (unchanged) 2%; Rotgut "Gain 1 energy. If your Drunk is 3 or more, gain 2 energy." 11%;
  Sacramental Wine at Fill 2 24% (3% before). Final cut: Needle Beer 7 (10), Coffee Royale draws 1, Rotgut 2 (3) and 2
  more past the free line; Applejack "Gain 7 Block. Drink." (10); Sacramental Wine Fill 2. Shot of Rye, Bourbon,
  Bathtub Gin, Absinthe kept. Six of nine drinks give energy.
- The pour: the Jungle Buzzard's Swig also adds a temporary Sneaky Pete (rule 144; special rarity, never a reward)
  "Gain 2 energy. Drink 2. Exhaust." (lips) to your hand; every run meets the Jungle (the midpoint, day 4; 200 of 200
  runs). Art line in `notes/art-topup-2.md`; story bible's Buzzard rewritten.
- Final content, expert, dev[0..200) (measured, scratchpad `drink/runs2/`): act 1 damage 37.1 [35.0, 39.2]; turns read
  at 3+: normal 1% (3% of fights), elite 6% (15% of fights), boss 8% (27% of fights); won with Drunk above 2 (never
  read): 16 normal, 26 elite, 20 boss fights; 0 deaths. HP lost in fights with a turn read at 3+ against the others:
  elite 13.9 (P90 28) against 13.1 (P90 26); boss 11.9 (P90 20) against 16.7 (P90 29). A turn read at 6 in an elite
  fight lost 3.3 enemy HP to misses; at 8 to 10 it carried 3 to 4.5 dead cards. Picks: Needle Beer 72%, Rotgut 62%,
  Bathtub Gin 58%, Bourbon 49%, Absinthe 44%, Applejack 43%, Mean Drunk 41%, Sacramental Wine 24%, Dutch Courage 17%,
  Coffee Royale 14%, Black Coffee 0%. Sneaky Pete played about 97 times in 200 Jungle fights.
- Re-recorded the hand run (seed 18 still meets every check) after the content moved the deals.

## Measures on the final content (2026-12-04)

All measured, T2 presets of `packages/sim/src/cli.ts`, `--workers 4`, at load 15 to 35. Raw tables:
`notes/game2-drink.final-expert-fights.txt` (dev[0..200)) and `notes/game2-drink.final-expert-confirm-fights.txt`
(confirm[0..200)).

**How often each preset starts a turn at Drunk 3 or more** (turns read at 3+, and the share of fights with such a turn):

| Preset | Normal | Elite | Boss | Deaths on a turn read at 3+ |
|---|---|---|---|---|
| expert, dev | 1% (3% of fights) | 6% (15%) | 8% (27%) | 0 (it never dies) |
| expert, confirm | 2% (4%) | 2% (9%) | 7% (21%) | 0 |
| mid, dev | 6% (10%) | 9% (19%) | 10% (32%) | 3 of 10 elite deaths, 3 of 22 boss |
| newcomer, dev | 3% (6%) | 5% (17%) | 10% (25%) | 3 of 15 elite, 1 of 17 boss |
| careless, dev | 3% (6%) | 5% (16%) | 10% (27%) | 6 of 55 elite, 3 of 32 boss |

Before this run (bill, BRIEF 5.1) the expert started 1 to 3% of turns at a bill (drunk verify, game2-rules).

**The count's spread** (expert, dev, Drunk read as each turn started): normal 0: 77%, 1: 16%, 2: 6%, 3: 1%; elite 0: 58%,
1: 27%, 2: 9%, 3: 3%, 4: 1%, a few at 5 to 10; boss 0: 50%, 1: 26%, 2: 15%, 3: 6%, 4: 1%, 5: 1%, up to 8.

**What a turn at each count costs** (expert, dev; per turn read at that Drunk; enemy HP the misses cost is the same play
on a copy whose card is not marked): at 3 a turn misses 0.1 Attack cards and loses 0.4 to 0.8 enemy HP and no symbols;
at 4 about 1 card a turn has dead symbols (1.1 to 1.8 symbols); at 5, 0.1 to 0.2 misses (0.5 to 1.0 enemy HP) and 0.7
to 0.8 dead cards; at 6, 0.3 misses losing 3.3 enemy HP (elite) and 2 to 2.3 dead cards; at 8 to 10, 3 to 4.5 dead
cards. Placed symbols fall from 1.1 to 1.8 a turn at 0 to 2 to 0 to 0.4 at 4 to 10 on elite turns, where the
expert drinks for the kill. Mid's turns at 6 to 8 miss 1 Attack a turn and lose 1 to 6 enemy HP to it.

**The stated chances against 2,000 keyed rolls**: above (every Drunk 3 to 10 inside its interval).

**Each drink card's pick and play rate** (expert, dev, `sim:runs`): Needle Beer 72% taken of 85 offers, played on 76% of
draws; Rotgut 62% (38%); Bathtub Gin 58% (38%); Bourbon 49% (44%); Absinthe 44% (66%); Applejack 43% (47%); Mean Drunk
41%; Sacramental Wine 24% (78%); Dutch Courage 17%; Coffee Royale 14% (86%); Black Coffee 0%; Shot of Rye (starter) 46%
of draws; Sneaky Pete played about 97 times in 200 Jungle fights.

**Forcing each drink in and out** (expert, dev[0..150), `--prefer` against `--omit`, act 1 damage B minus A with 95%
intervals): Coffee Royale -2.9 [-4.5, -1.3]; Applejack -2.6 [-3.8, -1.3]; Rotgut -1.1 [-2.5, 0.2]; Bathtub Gin -0.7
[-1.5, 0.1]; Absinthe -0.4 [-1.2, 0.5]; Bourbon -0.2 [-1.2, 0.8]; Needle Beer -0.1 [-1.5, 1.3]; Sacramental Wine +1.0
[0.1, 2.0] (worse with it).

**Does drinking past 2 pay when it is chosen?** Expert against the same expert whose leaf prices Drunk at 40 times
(so it drinks past 2 only on a turn that ends the fight): dev act 1 damage +0.3 [-0.5, 1.0] for the sober arm; confirm
+0.7 [-0.0, 1.4], and HP as the boss fight ends -0.6 [-1.2, -0.0] for the sober arm. Fights with a turn read at 3+
against the others (expert): boss 11.9 against 16.7 HP lost (dev), 13.6 against 15.8 (confirm); elite 13.9 against
13.1 (dev, P90 28 against 26), 12.6 against 13.3 (confirm). Won with Drunk above 2, so never read: 16 normal, 26
elite, 20 boss fights (dev).

**Fire gate** (expert holding the relic from the run's start, 60 dev runs each, scratchpad `drink/firegate.ts`): Iron
Liver paid for 9 hits; Hair of the Dog gave symbols back 5 times; Rosa's Tab spent 1 dead card; Bootlegger's Truck fired
22 times (22 misses, against 12 with no relic: the expert drinks deeper with it). Every redesigned relic does what its
words say when its turn comes; the expert seldom reaches Drunk 4, where dead symbols start, so Hair of the Dog and
Rosa's Tab are seldom reached.

## Against the bar

- **A real share of the expert's fights:** 15% of elite and 27% of boss fights (dev), 9% and 21% (confirm); 3 to 4% of
  ordinary fights, which the expert wins losing 0.8 HP and has no need to burst (act1-rulings: the game is easy for
  its best player; that is the retuning's). Turns: 1 to 8% (it was 1 to 3%). Measured.
- **Pays when chosen:** a little and in one direction on both pools: the boss fights it drinks in cost 2 to 5 HP less,
  and forbidding it costs 0.3 to 0.7 HP an act (confirm's boss-end HP -0.6 [-1.2, -0.0]); not significant on dev.
  Measured; the causal reading is inferred.
- **Sometimes ends badly:** the weaker presets die on turns read at 3+ (mid 6, newcomer 4, careless 9 of their
  deaths), and the expert's elite fights with a turn at 3+ have a heavier tail (P90 28 against 26, dev). Measured.

## Open, for the maintainer and the players' step

- **The run policy has not been refit** (`pnpm sim:fit`, 2 to 3 hours under today's load): Applejack and Coffee Royale
  help the expert most when held (-2.6 and -2.9 HP an act) yet are taken on 43% and 14% of offers. A refit should take
  them more, and may push Applejack toward an auto-pick; re-measure its pick rate after the refit (guess).
- **Sacramental Wine hurts the expert when forced in** (+1.0 [0.1, 2.0] HP an act) while it is played on 78% of draws:
  either Fill 2 at Drink 2 is a bad card or T2 plays it at bad moments (a Fill that completes a step can bring a wave
  or open a Defeat beat early). Not investigated; named for the players' step (inferred).
- **T2's leaf weights** `missScale` 1, `deadCard` 2, `drunkLater` 0.7, `deadWild` 2.5, `drunkEnergy` 3 are guesses read
  from the rules, not fitted; the behaviour tests hold the calls that matter, and the sober A/B says they do no harm.
- **Hair of the Dog's trigger fires on every drink**, and the text game says "Hair of the Dog triggers." though most
  drinks find no dead card (682 triggers, 5 cures in 60 runs). A condition "if a card in your hand has dead symbols"
  would need a new count; nit.
- **Black Coffee is never taken** (0 of 83 offers): its reset matters only to a player who drinks deep, which the
  expert seldom does. Kept as a niche card; watch after the refit.
- The Buzzard's wiki sentence reads "Alternates Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand and
  Bottle 5", whose two "and"s are the wiki sentence builder's.
- `e2e/bill.spec.ts` was deleted and the browser suite was not run here (the redraw's).
