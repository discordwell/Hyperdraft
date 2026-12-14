# T5 r1 p1: player-first-timer-b

Seat: a first-timer who has read only the front page. Game `last-train` ("The Last Train Out of Hell"), Hard, dev seeds 5 and 12.

## What I played

- **Front page.** The game has no wiki yet, so the front page is the manual's first part (`pnpm wiki:manual --game last-train`): "Before you start", "Train" (rules 1 to 19) and "Ash" (rules 20 to 23). I did not read Cards, Relics, Act 1 enemies or the Glossary.
- **Run 1 (seed 5), blind.** Lost to the Act 2 boss, the Company Town, on turn 10, with the Town at 96/132. Act 1's boss fell with me at 4 health.
- **Run 2 (seed 12).** Played after reading `bible/forks.json` and the job's numbers. Lost to the Company Town on turn 8, with the Town at 38/132. Act 1's boss fell with me at 11 health.
- **Probes.** I replayed run 1 line for line under two arms (`--arm town:carry`, `--arm car-hit:hold`) and played on from the first line where each arm changed the game. Each probe is paired by seed with run 1.
- **Logs.** The turn log, with every choice and why, is in `run/notes/T5-r1p1-player-first-timer-b.md`. The session folders are in my scratch folder (`run1/`, `run2/`, `run1-town-carry/`, `run1-hold/`).

| Fight | Run 1 turns, health | Run 2 turns, health |
|---|---|---|
| The Yard Gate | 4, 80 to 72 | 4, 80 to 67 |
| Heelers | 3, 75 to 69 | 3, 70 to 63 |
| The Brand Inspector (hard) | 8, 72 to 14 | 7, 66 to 38 |
| Rustlers | 4, 17 to 12 | 4, 41 to 37 |
| The Hangman Express (boss) | 10, 15 to 4 | 9, 40 to 11 |
| The Rail Gang | 5, 72 to 50 | 5, 73 to 56 |
| The Steering Committee | 5, 53 to 37 | 4, 59 to 48 |
| Repossession | 5, 66 to 53 | 5, 51 to 31 |
| The Company Town (boss) | lost, turn 10 | lost, turn 8 |

## Mechanic actions used

| Action | Run 1 (10 fights) | Run 2 (9 fights) |
|---|---|---|
| Lays | 18 | 17 |
| Lays as a decoy or a Drag soak (a car put there to be hit, boarded, hooked or sat out) | 9 | 9 |
| Lays to build the engine | 9 | 8 |
| Highballs | 2 | 2 |
| Berths (Second Berth, automatic) | 6 | 0 |

- Half of all my lays were shields, not engine. A car takes the whole of a hit aimed at it, so a 1-energy lay of the worst card in hand cancels the hit. The Hard curse, Ear Tag, can be laid, and it was my best defensive card: it cancelled hits of 9, 9 and 8.
- Engine, run 1: Mail Car on flatcar 1 and the berthed Double Shift on flatcar 2 made 2 extra draws a turn. Dining Car and Whistle Stop were played by hand. Whistle Stop dealt 12 to 24 a play, and 36 once as a car in a highball.
- Engine, run 2: Coal Shovel, Hot Box and Steam Hammer as cars made 12 a turn by themselves and 2 Block. Semaphore aimed them at the Town.

## Where the game surprised me

1. You can lay only one card a turn, and the lay ends the turn ("End turn: lay X on flatcar N"). Rule 2 ("Each card in your hand can be played, or laid") reads as any number.
2. A turn ends with a lay or a highball, never both (run 2, L93). Rules 9 and 10 both say "when you end your turn".
3. The curse can be laid. "Ear Tag couples on flatcar 1. Ear Tag is knocked loose ... Heeler hits for 9: 4 taken before Block, 5 into Block, and you take nothing." (run 1, L21).
4. "4 taken before Block" means the car took 4. It reads as if I took 4.
5. The Hook Car's hook gives the boss +3 Strength. "The Hangman's hook takes Brace from flatcar 3. Hook Car: The Hangman Express has Strength +4." (run 1, L74, from +1). Its intent said only "hooks your rear car".
6. "“Hook the Back Car: hooks your rear car” does nothing now: it would change nothing" (run 2, L68). This shows when no car is coupled. In run 1 the hook took the car I laid that same end of turn.
7. Rule 18 says the train is a flatcar short once the hook takes a car. The header still said "train: 3 flatcars" and flatcar 3 showed "free" (run 1, L74).
8. A hit aimed at "your rear car" landed on me after an earlier hit had knocked the rear car loose, though another car stood. "Model 7 hits for 7 and you take 7" (run 1, L198 and L206; the carry copy, L203; run 2, L166 and L174).
9. "Brand the Car: 18 damage (on the car it stands on)" and "Tag the Car" hit me when the foe stood on no car (run 1, L43 and L161). A decoy laid then did not draw the hit (run 2, L46).
10. "Serve Papers: boards your third car" boarded car 2 (run 1, L151).
11. "New lead: lead_a1_heelers", and `lead_a1_rustlers`, `lead_a2_committee`, `lead_a2_repo`: internal ids on screen.
12. The shop is the day's stop. I shopped on day 3 and went straight to the forced hard fight, the forced Rustlers and the boss. I met the Act 1 boss at 15/80 (run 1, L27). "Leads (2 stops left)" did not mean two stops that day.
13. "Incoming: 30, 22 after Block" with my Block at 0 (run 1, Town). The second number is not after Block.
14. "Standing: 2" in the piles line counts coupled cars. The line above says "Beat the 1 standing" for foes.
15. One hit gets two lines: "Yard Bull is hit for 2 and it takes 2." then "Car 1 fires: 2 damage." Another gets two numbers: "Model 5 is hit for 24 ... Car 3 fires: 22 damage."
16. "The Company Town: Model arrives (health 16). The Company Town builds another model." Only one model came.
17. Pressure Gauge pays "if your cars come in three paints". No screen I read says what a card's paint is.
18. The act seam is one line: "ACT TWO: THE STEERWORKS." The run goes straight into a fight with no scene.
19. The same rares came back. Steer Into It, Stoker's Pride, Runaway Boiler and Dead Man's Switch made up 5 rare offers across the 2 runs.

## Turns with one plain choice

- **Yard Gate, both runs, turns 2 to 4.** The Bull's Drag shut every car. I played Headbutts and Braced to cover.
- **Heelers, turn 1 (run 1).** 3 Headbutts kill a Heeler exactly.
- **Turns with a car-hit foe and a card in hand to spare.** Lay the cheapest card where the hit lands. This was plain on 9 turns of each run.
- **Hangman, run 2, turn 9.** A Headbutt and a highball killed him from 17.
- **The reward before the Town (run 2, L114).** Semaphore was the plain pick once I had seen the Town.
- **The Company Town, from turn 6 in both runs.** No line held. One option was to kill a model, and the next one came 6 health bigger. The other was to leave two models standing and take the shell plus two hits (30).

## Rules I read twice, and where the first-timer was lost

- **Rule 6 ("at most once a run") and rule 7 ("sit out each run").** "Run" means one pass of the train, the same word as the whole run. Cards say it too ("Repeat fires this run", "Last run it dealt 12").
- **Rules 8 and 13.** Where a foe is (aboard, ahead or alongside) decides where my cars hit and what the foe does. The screen never says it. I found out where my cars hit from the log (the models before the Town).
- **Rule 14.** A car takes the whole hit, and my Block was spent into it as well (run 1, L21). I learned what knocks a car loose from the log, not the rule.
- **Rule 18.** It did not match the screen (surprise 7).
- **Heat.** The front page never says what makes Heat. In run 2 it piled to 19 with nothing to spend it on.
- **Where I was lost.** The day structure: what a stop costs, how many days the act has, and that a hard lead is forced on a set day.

## The forks

The job's numbers are from `run/jobs/T5/r1/p0/` (reference player, dev seeds 0 to 39). Its players win 0 runs (census: "the starter wins 0 of 200"; plays-itself: runsWon 0/40), so every reading below is taken where the measuring player loses.

**car-hit** (my play favours `loose`; measured and inferred)
- **Job.** Under loose, cars laid again a fight: 0.18 (Act 1) and 1.18 (Act 2); strict share 11% and 28.6%. Under hold: 0.06 and 0.86; strict 7.5% and 39%.
- **My play.** 9 of 18 and 9 of 17 lays were shields. Under loose each shield works once (run 1, L21, L35, L63, L133; run 2, L21, L39, L118, L125).
- **Probe B (hold).** The Heeler's 9 on the Ear Tag car held it (L21), and so did the Rustler's 9 (L63). Ear Tag stayed coupled and out of the draw for the fight. The Brand Inspector's 16 still knocked a car loose (L35). Act 1 ended at the same health under both arms.
- **Verdict.** Hold turns a dead card into a lasting shield. Loose is already strong.

**town** (neither arm; measured)
- **Job.** The reference wins 0/40 with the Act 2 deck under both arms, and 7 to 10/40 with dining or firebox. Train-only wins 0/40.
- **Probe A (carry).** The overflow went to the next model (L192: "Model 6 is hit for 2"; L195: 10 onto Model 7), never to the Town. Same loss, same turn, Town at 96 both ways.
- **Run 2.** With Semaphore the Town fell to 38, and it still won.

**hook** (my play favours `for-fight`; measured)
- **Job.** 80% of hooked cards are starters. The boss is won in 17.5%.
- **My play.** In run 1 the hook took a starter Brace I laid as bait, and the boss gained +3 Strength until I killed the Hook Car (L74, L75). Bait has a price, so the fork's direction is met.
- **Run 2.** I laid nothing while the Hook Car stood, and the hook took nothing (L69 to L77). That line is free once known, because the Hook Car has 28 health.

**highball** (`two-and-cinders` as decided; measured)
- **Job.** Highballs a fight: 0.53 and 0.82. Non-ending share of turns: 0.1% and 2%.
- **My play.** 4 highballs in 19 fights, about 4% of my turns. 3 did not end the fight (run 1, L192 and L195; run 2, L95). Each was taken only with a damage car on the train.
- **One-energy.** It would be taken on every turn I had a Whistle Stop or Steam Hammer car: 12 or more damage for 1 energy, against Headbutt's 6. That is "most turns".

**first-fire** (my play favours `at-coupling`; inferred)
- **What the couple fire did.** Steam Hammer paid 12 the turn it was laid (run 2, L93, L104, L158). Brace and Hot Box's couple Block let a decoy hold the first of two hits (run 1, L133; run 2, L118).
- **Under next-run.** A lay would be a blank turn, so the cost of installing would grow.

**dining-car** (no evidence between arms; inferred)
- **Job.** The drafter took Dining Car 0 of 11 times.
- **My play.** I took it at first sight. By hand it is a free "draw 2" (8 plays in run 1). I never coupled it.
- **As worded.** Coupled, it gives 1 energy every turn, since my hand draw alone is 5 cards. I read that as a fault of the drafter (LN323).

**stacking** (my play favours `with-payoff`; measured in play)
- **My play.** Each extra draw source raised Whistle Stop by 6: 12 with Mail Car, 24 with Dining Car, 36 on a highball.
- **Job.** The second Mail Car saves +0.23 with Whistle Stop, against -0.48 without it.

**plays-itself** (no arm separable)
- **My play.** In 19 fights the train never reached the state where ending turns with nothing played wins. My best Act 1 train (run 2, Steam Hammer + Coal Shovel + Hot Box: 12 a turn) still needed hand play every turn against the Hangman.

**chain, flying-switch, hopper, armour-plate.** Not met in play. Flying Switch costs 250 in the shop. I never highballed into a Cinder deck. I was offered Armour Plate twice and did not take it.

## Findings for the fixer (each with a theory to test)

1. **The Company Town is a wall.** Both runs lost there. The job's reference wins 0/40 with the Act 2 deck.
   - Theory: each model comes 6 health bigger, and one is built every turn fewer than two stand. The train's hits land on models first, and carry spills only to models.
   - Test: the Town fight with models of flat health (16 to 22), or with the train's overflow reaching the Town.
2. **The decoy lay.** Half of all my lays were shields, and a 1-energy lay of any card cancels a car hit of any size (rule 14).
   - Theory: the hit goes whole into the car, so the cheapest card (often the curse) blanks the largest car-aimed hit. The Inspector's Brand the Car 16 and the Rustler's 9 to 11 cost me nothing.
   - Test: health a fight with decoys allowed, against a player who never lays to be hit.
3. **Ear Tag can be laid.** This undoes the Hard curse: it thins out of the draw and is the best decoy. Test: a Hard run's health with Ear Tag layable and unlayable.
4. **The second rear-car hit lands on Daisy** after the named rear car is knocked loose, though another car stands (surprise 8). Either the rule or the code is wrong, and the front page is silent.
5. **The hook's Strength is hidden.** The +3 Strength appears nowhere before it happens (surprise 5).
6. **The day structure costs a first-timer a heal.** The shop takes the day's stop with no warning, "2 stops left" means one, and Act 2's day order was the same in both runs. Act 2 offered no fight on any board in either run (B5.24-harder-offered); Act 1 run 2 did offer the Inspector beside Heelers (L14).
7. **Words.**
   - "taken before Block".
   - "after Block".
   - Two log lines for one hit.
   - "builds another model".
   - "(on the car it stands on)" hitting Daisy.
   - "your third car" boarding car 2.
   - "run" for a pass of the train.
   - "1 stops left".
   - "paints" never shown.
8. **The act seam is one line.** No scene plays between Acts 1 and 2 in the text game (B5.14-seam-shown).
9. **Rares repeat.** 4 rares make up 5 rare offers across 2 runs (LN332, LN363).
10. **The measuring players lose every run (LN90, LN288).**
    - The census strongest wins 0 of 200, and the growth drafters beat the Act 2 boss 0 to 0.5% of the time. I beat the Act 1 boss in both runs and reached the Town twice.
    - The census calls Mail Car, Double Shift and (by the expert) Whistle Stop duds. Together they were my engine in run 1.
    - Theory: the census adds one card to the starter, and a draw card with no payoff, or a payoff with no draw, is a blank. Test: the pair, not the single card.
    - Also test whether its players lay decoys or hold off laying while the Hook Car stands.

## What felt strong, what felt flat

- **Strong.**
  - The Ear Tag decoy.
  - Mail Car, the berthed Double Shift, Dining Car and Whistle Stop for 36 to kill the Hangman from 35 (run 1, L108 to L111).
  - Steam Hammer as a car with Coal Shovel ahead of it.
  - Semaphore against the Town.
  - Killing the Hook Car before laying anything.
- **Flat.**
  - The Company Town.
  - Heat that piles with nothing to spend it on.
  - Drag fights (the Yard Gate, the Rail Gang), where the train is shut by turn 2.
  - Seven-card hands on 3 energy before I had Dining Car.

## The lines this stage carries

- **LN212.** Balance got care through two paired probes and theories for each finding.
- **LN214, LN215, LN218.** Play or lay works as worded. The order runs from locomotive to caboose. Laying thins the draw: Ear Tag under hold stayed out of the draw for the whole fight. The front page does not say one lay a turn, or lay or highball (surprises 1 and 2).
- **LN223, LN224 and LN287.** The train never played itself in 19 fights. Every turn still had a decision. In my play, reaching a self-running train is rare and was not reached; the job's 11% strict in Act 1 is not what a person meets.
- **LN288.** See finding 10.
- **LN289.**
  - Holding Heat costs nothing: it piled to 19.
  - Decoys make waiting cheap against car-aimed foes.
  - Dining Car as worded is 1 energy a turn when coupled. I infer this; I never coupled it.
  - Stacking: each extra draw source lifted Whistle Stop.
  - I played no confirm seeds.
- **LN139, LN141, LN297.** None of the cards I met lifts the starter's cards. Steer Into It turns Block into damage and loses the Block, so it does not pay twice.
- **LN296.** Nothing cruised. Both runs got harder after Act 1, and the Town stopped them.
- **LN319, LN321, LN323, LN324.** I skipped 4 offers in 2 runs, all for a reason (no Heat payoff, or a second Double Shift behind the first). The fittings were a two-way choice I weighed each time.
- **LN332, LN333, LN340.** See finding 9. I saw 2 fittings offers and 2 shops of relics, too few to judge the relic pool.

## Done and open

- **Done.**
  - 2 whole runs on Hard, both lost at the Act 2 boss.
  - 2 paired arm probes (town:carry, car-hit:hold).
  - Forks read against my play.
  - 1 ask filed: `T5-nothing-now-lay` to the harness, for surprise 6.
  - The lead ids and "Standing" are already in asks `T5-lead-id` and `T5-standing-word`, filed by another seat.
- **Open.**
  - Findings 1 to 10 above.
  - Act 3 was never reached.
  - No confirm seeds.
  - These arms were not played: one-energy, cinders-stay, berth-a-boss, past-hand, the flying-switch arms, hopper every, armour-plate cowcatcher, chain loop, hook for-run and with-flatcar.
