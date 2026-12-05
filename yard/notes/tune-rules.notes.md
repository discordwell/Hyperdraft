# tune-rules: rulings 16 to 29 built, and the expert's Act 1 baseline for the retuning

Task (2026-12-04, retuning step 1): build the maintainer's rulings 16 to 29 (`design-v2/rulings.md`) at their causes,
each with its test, its rule sentence (number kept), the wiki regenerated and the observation, forecast and text game
telling the truth; ruling 17's instrument; refit the run policy properly after 16, 22 and 23; the expert's Act 1 on
300 dev seeds as the next steps' baseline. Labels: measured, inferred, guess.

## Progress

- (start, base 750a40dd) Read worker.md, README, BRIEF 5.2 to 5.4, rulings 1 to 29 (copied the main line's newer
  rulings.md over this branch's: it had 1 to 15 only), game2-check.md and game2-players.notes.md to their ends,
  act1-rulings.md, bots-check.md, the bible's rules 1 to 161.
- Heavy jobs run from snapshots in the session scratchpad (`tr/snap.sh NAME [REV]`: a copy of yard/ with node_modules
  linked), so editing never changes what a running pool imports. Pairing of two sim:fights outputs: `tr/scripts/pair.ts`.

## Ruling 16: held symbols only while the open beat has only a Defeat left (built)

- Engine: `place.ts holdsNow` (the beat open as a placement starts has an unfilled step and none takes symbols; steps
  that fill at once are passed over as rule 33 passes them), read once at the start of `spend.ts placePool` and passed to
  every re-plan (`planPlacementDetail(..., hold)`), so a spend that fills a symbol step holds nothing even when rule 33
  carries its rest into a Defeat-only beat ("on a turn when no open step takes any symbol at all", "nothing else").
  On a placement that does not hold, the held stay as they were and the whole rest is lost.
- Rule 28: "Symbols no open step takes are lost, except when the open beat had only a Defeat left before they were
  placed: then they are held for later steps, up to what those still need, and placed when the next beat opens."
  Section 7's lines A, A2 and B rewritten from the engine (A: the lens is lost; A2: both lost and the Floor's wild calms
  her; B: the key is lost); line C, the one taken, and the executable example unchanged.
- Tests changed to the new rule and new ones (each fails on the old engine): place.test (unit cases, the brute-force
  oracle now holds only when the starting beat is Defeat-only), case-track (cellar line A, Defeat-first holding, the
  Floor now filling in where symbols are lost, held still stopping the Floor behind a Defeat), verify/case and cellar.
- Measured, the expert (the same sim, base 750a40dd snapshot against this change), dev[0..300) paired:
  - act damage 14.7 -> 15.0, +0.3 [-0.5, 1.1]; won 300/300 both.
  - ordinary (2,091 fights): HP 0.6 -> 0.6 (paired per run -0.0 [-0.3, 0.2]); clean 85% -> 84%; mean turns 2.8 -> 2.9
    (per case +0.0 to +0.3, e.g. the wine cellar +0.3 [0.3, 0.4], Her Room and Fulton +0.2); one-turn 2% -> 2%;
    turns that lose a spend 23% -> 30%.
  - the Jungle: 0.3 -> 0.3 HP, turns +0.2 [0.1, 0.2]; its spend-lost share 20% -> 28%.
  - boss: 10.2 -> 10.4 HP (+0.2 [-0.5, 1.0]), 9 turns; turns losing a spend 22% -> 36% (the vault 28% -> 42%).
  - elites (the same expert made to take every elite, `--run elite=1000`, dev[0..200)): 18.4 -> 17.8 HP (-1.1 [-3.0,
    0.8] a run), deaths 6 -> 5 of ~396; Big Sal 20.9 -> 20.7, Twelve Dollars 15.9 -> 14.9; spend lost 15% -> 17%.
  - Reading (inferred): at the expert ruling 16 moves almost nothing. The pre-load the check traced by hand (Tar Street,
    the Jungle, Big Sal's ledger) is not where the expert's ease comes from; its cases close in 3 turns whether or not it
    holds. The ruling removes a line, not the expert's margin. The cost shows as lost spends, mostly at the boss.
- The sim's held-symbol value (heldProgress 0.1, fitted under the old rule) re-probed under the new: running.

## Ruling 20: a trigger that changes nothing is not said (built)

- Census before (`tr/scripts/trig-census.ts`, 3,000 random encounters, two relics forced in each): 18 trigger kinds
  fired with nothing after them, worst Marked Deck 547 of 552, Fountain Pen 260/276, Hair of the Dog 180/192, Telephone
  Slug 178/197, Ward Boss's Card 126/141, Index Box 111/139, Master Plan 407/4,339, Union Card 80/1,156, Breath Mints
  50/649, Rainy Day Fund 46/1,380, Old Partner 40/489 and seven more.
- Engine (interpreter.ts): a trigger's `triggered` event and the state as it fired are kept beside its frame; when the
  frame finishes with the state unchanged, the event is taken back (`EventLog.retract`, implemented by the log that keeps
  the record and the truth tests' instrumented log). State, not events, is the test: Marked Deck, Fountain Pen, Telephone
  Slug and Train of Thought store a draw or energy for next turn (`delay` emits nothing), Old Partner's Fill waits in
  the spend's pool, Index Box sets the next play's Both: each changes something and is still said.
- Census after: no trigger kind fires with nothing changed; the six that fire with no event after them are those
  silent state changes. Hair of the Dog, Breath Mints at Drunk 0, Swizzle Stick with no enemy, Ward Boss's Card with no
  meter and the rest are no longer said.
- Tests: relics-a "ruling 20" (Hair of the Dog with and without a dead card, Breath Mints at 0 and 2, Swizzle Stick on an
  empty board, Fountain Pen's stored draw); protocol truth waves-said "Hair of the Dog ... says nothing of the relic".
- heldProgress re-probed under ruling 16 (the expert, dev[0..300), paired against 0.1): 0 gives act damage +0.3
  [-0.1, 0.6], all of it the boss (+0.3 [-0.1, 0.6]); 0.25 gives -0.1 [-0.4, 0.2]. Ordinary fights are the same
  to the HP at all three (holding now happens only behind a Defeat). Kept at 0.1 (measured: no better value).

## Ruling 23: an elite's relic is a choice of two (built)

- Engine (run/rewards.ts): an elite case's close queues an `eliteRelic` choice before the card, drawn on rule 100's
  own stream (rngKeys.relic) from the same pool, `economy.eliteRelicOffer` (2) of them, so its first option is the relic
  rule 100 drew before; takeRelic takes either. The boss's choice of three is unchanged. Rule 100 reworded ("your choice
  of 2 relics drawn evenly ..."). The observation's reward screen shows `eliteRelic` with the relics' names and text; the
  text game prints it as it prints the boss's ("Choose a relic:"); narration says "Relic: X." as taken.
- The players: the reward screen scores a relic by the weights that score every relic (one code path for both
  choices); an elite lead is priced at the relic the policy would take of the choice, in expectation over the draw
  (policy.ts eliteRelicFeatures: each relic ranked by the weights, the i-th of n taken with chance C(n-i, k-1)/C(n, k)).
- Tests: rewards.test (the choice, either option taken, the first is rule 100's draw), pool-draws-129 R42 (an owned
  relic moves the choice only where it was drawn), protocol (the text screen), run-policy (the choice follows the relic
  weights; an elite lead is worth more as the choice grows from 1 to 2 to 3).

## Rulings 18, 24 to 27 (built; tests named in each)

- 18: Sorkin's onClose sets ragman_warned when the case was passed by fighting (a `passed` condition read on closing:
  a step left unfilled); the flag's meaning, the story bible's two lines and the case's comment rewritten, dated, marked
  as the maintainer's choice for the owner. act1-b2 "beating everyone ... the brawl warns the Ragman"; act1-leads
  engine text. Forms met: measured with the final baseline.
- 24: a wave's roster is fixed as its tell first shows (WaveState.brings, SCHEMA 9; waves.ts fixTold after the coins in
  showIntents; bringIn, the waiting figures, ifCleared and a call's preview read it). The tell shows rule 55's cap with
  the count where it can cut them (TellView.upTo: the forecast brings fewer, or the board as it stands would pass it).
  Rule 179 reworded. protocol/test/truth/tell-fixed.test.ts: the coal cellar (3 told up to 6; blocking the chute brings
  3, not blocking 2), Cable Street (2 told up to 3; Talk Stanley out lets 1 in), a flag set by a fill after the tell
  changes only the next wave.
- 25: lints.test lint 25 (ordinary cases, every flag version; last wave HP >= the first's, or more incoming alone over 3
  turns). Fails on the six game2-check named and a seventh it missed, the Shell Game (beat cop 16 HP, 2.7 a turn,
  against 40 HP and 5.3): all seven on LINT_25_WAITING for the next step; a case off the list fails.
- 26: DrinkingView.tip ("Each Attack card you draw as your turn starts has a 40% chance to miss, and each card a 20%
  chance that its symbols are dead. Cards you draw later in the turn come clean."), the text game's draw line ends
  "cards drawn later this turn come clean (rule 169)", the manual's Drinking section opens with it.
- 27: WaveDef.onIn (a wave's own effect the first time it comes in, as the case's); the trolley's car barn Rewrite moved
  from the Scene's turn 3 to the motorman's friend's wave; its tell and ifCleared say it ("1 Goon comes in; then Rewrite
  step 2 to 5 of key or book"), the wiki's wave sentence too. act1-b3 (turn 3 moves nothing; the step grows as he
  boards, on his turn or at once when the dips are down).

## Ruling 19: the docks route (the Anchor)

- The 0% was game2-rules' reading (before batch B2 restaged the case and before the players' refit 0104d348). At this
  run's base (750a40dd, the refit table) the expert already takes it: of 300 dev runs, 218 see Her Employer's Letter;
  84 take the docks route (the Anchor), 117 the house route (the Ashworth Study), 17 neither (measured,
  `r16-before-expert.json`). In the forced-elite runs 25 of 111 (fewer free days). So the cause was the run policy's old
  table, and the refit removed it (inferred from the two readings; the old table on today's content cannot be read
  fairly: its features changed).
- Traced boards (`tr/scripts/anchor.ts`, 15 dev runs played by G1, the shipped table): on the 11 boards with the letter
  open the policy took the docks 4 times, the house 5; the two routes score 6.04 and 5.94 on average, the docks' hint
  (boot) matching more of the deck (followHint 1.41 against 1.28) and its enemies' HP a little higher (caseHp 6.6
  against 5.8, weight -0.08). Nothing in its cost or reward keeps a strong player away (both pay the same follow-up and
  flag; each costs the expert 0.3 HP).
- What is wrong with it is the content's, named for the next step: the expert closes the Anchor in one turn in 15% of
  its fights (Haller alone, a 14-HP Goon: put him down and ask his friends in the same spend), against the target of
  about 5% at most.

## Rulings 17 and 28: the instruments (built)

- Fight log (`fight-log.ts`): each fight row books `lingering` (ruling 17): the enemy turns that followed a turn ended
  with the last enemy's kill in hand (the same test as ruling 9's lethal-left), the HP lost in them and the part that
  enemy took; and per enemy type, its acts and the HP they cost by the turn of its life (1st to 5th, 6th and later).
  And `hunches` (ruling 28): turns whose spend earned a Hunch.
- Fight table (`sim:fights`): "Ruling 17: enemy turns after a turn ended with the last enemy's kill in hand ..." per
  kind and case, against the HP an enemy turn costs in all; "Ruling 17: HP an enemy's act cost by the turn of its
  life"; in the ordinary lines, "Hunch (ruling 28): spends that earned one, by the deck's home symbol" and "closed in
  two turns or fewer: with a Hunch ... without one".
- Tests (fight-log.test.ts): on three dev runs of T2, the after-lethal turns and HP equal those read independently off
  each end-of-turn step's events up to the next turn start; the HP booked by turn of life equals the HP the enemies'
  acts cost in the damage table, and acts never grow with the turn of life; Hunches equal the `hunch` events; the
  ruling lines' Hunch shares and two-turn closes from fixtures.
- Six expert runs, as a check of the printing: after a kill was left, 0.3 HP a turn against 0.3 in all (ordinary);
  Hunches on 19% of boot decks' spends against 5% of key decks'; two-turn closes 63% with a Hunch against 15% without.

## Ruling 22: the probe (running notes)

- Both candidates built behind `economy.offDutyWhen` (core run/days.ts offDutyBar, offDutyUsable; RunState.actLog;
  BoardView.offDutyNot and offDutyUsable; the text game's board line; the players' urgency reads the usable count).
- Refits: the machine's load (20 to 117, other sessions) made a 40-run round take about 6 hours; the 40-run afterLead
  fit was stopped after its first six label jobs and each candidate refit on 12 runs (one round), the afterLead one from
  those six jobs (same seeds, same game). perCases read off the rule: from day 2, closing a case on every day it cannot go
  off duty, it earns its days on 3, 6 and 9 and never a fourth in Act 1 (day 11's earned day has no day left), so it
  keeps the owner's cap of 4 only on paper.
- afterLead, the expert by its 12-run table on dev[0..300) (measured, `r22-afterLead.txt`): won 294 (98%), act damage
  51.9 [49.8, 54.1]; days: 2 lead 64% / elite 36%; 3 Study 76% / Rest 23%; 4 lead or elite; 5 Study 86%; 6 lead or
  elite; 7 Study 72%; 8 elite 50%; 9 Study 52%; 10 lead 61%; 11 lead 98%. Upgrades at the 1st, 3rd and 6th lead 0.00,
  3.26, 6.61; Study 3.25, Rest 0.69, Fence 0.00 a run; elite fights 1.99 a run (deaths 6: Big Sal 3, Twelve Dollars 3);
  ordinary 73% clean, mean 1.2, P90 4; elites 15.3 HP over 4 turns; boss 15.8 HP over 7 turns. The refit (lambda 30)
  learned elites (elite 1.73 -> 2.45, eliteDay 2.06 -> -1.60) and dropped the Fence (1.34 -> 0.51).
