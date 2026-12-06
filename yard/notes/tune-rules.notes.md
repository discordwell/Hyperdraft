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
  engine text. Forms met: see the baseline and the ruling 18 section at the end.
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
- perCases, the expert by its 12-run table on dev[0..300) (measured, `r22-perCases.txt`): won 288 (96%), act damage
  59.3 [56.4, 62.2]; days off on 3 (Study 74%, Rest 25%), 6 (Study 61%, Rest 23%) and 9 (Study 56%, Rest 21%), leads or
  elites on the rest; upgrades at the 1st, 3rd and 6th lead 0.00, 1.52, 4.16; Study 2.18, Rest 0.81, Fence 0.00 a run
  (2.99 days off: the 4th is never earned in time, as read off the rule); elite fights 1.99 a run, 11 deaths.
- Before (rule 109 as it stood, the shipped table, with rulings 16, 18, 20, 23 to 27; `r22-any.txt`): Study on days 2,
  3 and 4 (79%) or 5, the Fence on 4 or 5, leads on 6 to 11; upgrades at the 1st, 3rd and 6th lead 5.99, 6.00, 6.00;
  won 300, act damage 14.9; elites 0.03 a run; boss forms Ledger Cage 57%, Vault 37%, Roofs 6% (ruling 18 raised the
  Roofs from 11 to 18 of 300).
- **Chosen: afterLead** (rules 109 and 111 reworded; economy.offDutyWhen "afterLead", "any" kept to measure against;
  the perCases code and its record field deleted). It spreads the expert's days off through the act (3, 5, 7, 9), keeps
  all four of them in Act 1 (perCases leaves three), says itself in one sentence ("none before you have followed a lead
  in it and none on the day after another"), and the deadlines hold: day 2 always has three leads to follow (rule 114),
  the midpoint's day 11 and Hard's day-10 elite are follows (rules 120, 132), and a day with no lead open and no day off
  allowed walks the beat (rule 111 now says "may take no off-duty action"). The board says "No day off until you have
  followed a lead this act" or "No day off two days running" (BoardView.offDutyNot), and how many of the days left still
  allow (offDutyUsable, "Leads (3 off-duty actions left; the days left allow 2):"); the players read the usable count in
  their urgency term.
- A defect found by the save-and-load property (tier0.test.ts) when afterLead became the rule: RunState.actLog was
  shared between a state and the next (clone.ts copied the run shallowly), so a search's or a lookahead's follows and
  days off leaked into the state it searched from (the P4 twins disagreed; the players' session replay hashed wrong).
  Fixed in cloneRun; the save-and-load property and the twins now pass. The probe's two 12-run tables were labelled on
  the leaking code (their lookahead's days off could unbar or bar the next real day); their fights' main line was not
  touched (the expert's board choice reads the table, not a lookahead). Inferred: a small effect on two probe tables; the
  final refit runs on the fixed code.
- Tests: calendar.test (afterLead's two bars, walking the beat, the usable count), protocol.test (the board's words),
  the study example (no Study the day after one), board-state tests built as mid-act boards (a lead followed).

## Ruling 21: Sacramental Wine (the card, fixed)

- Forced in by `--prefer` against `--omit` (expert, dev[0..150), the shipped table under afterLead): +0.1 [-0.5, 0.7]
  act damage; but only 22 runs were offered it (+0.4 [-3.4, 4.3] over those): the game2-drink reading (+1.0 [0.1, 2.0])
  cannot be told from noise this way. So each arm put the card in the starting deck (`--card`), dev[0..200), paired
  against no Wine (act damage B - A; boss HP lost a fight):
  - the card as it was (Drink 2): +1.3 [-0.1, 2.8]; boss 9.6 -> 11.3; boss-end HP -1.7 [-2.8, -0.5]; ordinary fights
    shorter (median 3 -> 2 turns, one-turn 2% -> 5%) and no cheaper.
  - its text emptied, held and spent but never worth a play: +2.0 [0.6, 3.3]; boss 10.1. So playing it beats holding it
    over the act; at the boss, playing it costs +1.1 [-0.1, 2.4] against holding it.
  - without its Drink: -0.0 [-1.3, 1.2]; boss 10.3.
  - played by a leaf that prices Drunk twice as heavily (missScale 2, drunkLater 1): against the card as it was, -0.6
    [-1.5, 0.3]; boss 11.0. A better-priced play recovers a fifth of the boss's cost at most.
  - Drink 1: -0.3 [-1.6, 1.0]; boss 9.9; one-turn closes 6%. Fill 3 with Drink 2: -1.7 [-3.1, -0.3], boss 9.7, but
    one-turn closes 12% and a mean of 2.1 turns.
- Verdict (inferred from the arms): the card. Its Drink 2 is paid at the boss, where Fill 2 and an energy do not repay
  it, and no reasonable pricing of Drunk in the play makes it worth carrying. Drink 1 removes the harm without making
  ordinary cases faster than the card already did; Fill 3 pays but feeds the blitz the length targets are against.
  Changed to "Gain 1 energy. Fill 2. Drink. Exhaust." (upgraded 2 energy), with a dated comment; tests and bible part 4.
- The scoring weight for Drunk (`drink`, the run policy's cost a Drunk added) is fitted in the final refit below.

## The run policy refit (measured; `tr/fitfinal`, `tr/fitfinal.txt`)

- `pnpm sim:fit --runs 40,20 --rounds 2 --no-bench --workers 4` on the final rules (16 to 29, Sacramental Wine at Drink
  1, the act record copied), from the shipped table. --no-bench because the fit's bench weight is 0 by game2-players'
  measurement, so the labels' bench part is never read; it saves its G1 bench games (inferred: a fifth of a label job).
  Round 1: 747 decisions from 40 runs in 2 h 56 min (load 8 to 40, other sessions); round 2: 358 from 20 runs played by
  round 1's table in 26 min. 1,105 decisions in all.
- The labels' split-half agreement: 27.6% overall (cards 31.0%, board 26.6%, Fence 21.4%), as in game2-players (27 to
  29%). Every lambda tried reads within one SE of the best on the held-out fifth (6.10 to 6.35 HP +- 0.70), so the fit
  keeps the largest, 1000, in both rounds: a second round of on-policy labels did not lift the agreement or the lambda,
  and a third would not (the agreement is the labels' own noise at 4 samples a decision, not a count of labels).
  Stopped at two rounds for that reason. Held out, the refit loses 6.18 HP a decision against the start table's 8.44
  (random pick 9.47): the start table was fitted to the rule before ruling 22, and the refit learns the new board.
- That first table failed two tests in the full suite, and both were defects of the fit, fixed at their causes
  (commit 2c5754fe): (1) its 40 census runs met no elite (the table it played by skipped them), so the table kept no
  elite fight costs (`rates.loss.elite`) and the board's elite risk read nothing: the refit priced an elite lead by its
  flat `elite` weight alone (1.73 -> -1.32, eliteDay 2.06 -> -6.88) and the expert skipped elites (0.16 a run). Every
  other census job now follows each elite lead (run variant elite=1000). (2) Its `take` of -3.0 skipped Case the Joint,
  a free scry that draws (bots-check D1's test): a card reward's take is now waived for a card that costs 0 and draws a
  card (nine cards: Shot of Rye, Case File, Tip-Off, Crime Scene, Loose Thread, Bourbon, Coffee Royale, Absinthe,
  Night Owl); the never-takes fixture also prices drawing low.
- The shipped table: refit from the same 1,105 labels (labels keep the board, so features are read again), from the
  table of 2026-12-04, with the census redone. Held out 5.76 HP a decision against the start's 6.29 (random 9.47);
  every lambda within one SE again, 1000 kept. What moved: Study 3.54 -> 4.96, elite 1.73 -> 3.80 with eliteDay 2.06
  -> 0.93 (the elite's cost now carried by its risk terms, eliteCost -9.57 and eliteDeath -130), heal 0 -> 63, spend
  0.52 -> 3.52, grit 2.42 -> 4.87, intent 5.44 -> 6.20, restBase 1.71 -> 0.86, the Fence 1.34 -> 0.93, buyCard -4.96
  -> -5.95, cost -2.30 -> -3.12, followHint 1.25 -> 1.89, drink -0.70 -> -1.43.
- Ruling 21's Drunk weight (`drink`, the cost of each Drunk a reward card adds): -1.43 in the joint refit. Fitted alone
  on the same labels with every other weight held at the table's (`tr/scripts/fitdrink.ts`), it goes to 0, its sign's
  bound, from any start; but on the held-out fifth -1.43 reads best (5.37 HP a decision, against 5.49 at 0 and 5.70 at
  -3). Kept at -1.43: the labels price a reward card's Drunk at about one and a half HP of a decision's value.
- The newcomer (`sim:calibrate --skill newcomer --salts 20 --dev 0`, on the final rules; it plays by its own table,
  policy/newcomer.json, fitted 2026-12-04 to pilot-1's 14 runs under the rules before 16 to 29, so a refit on those
  screens would fit choices made under a rule 109 that no longer stands): sum of z squared 203 over the 13 lines. Not calibrated: it loses more in ordinary fights (2.55 HP against the players' 0.95, z 7.3) and
  far more at the Vault (42.5 against 8.0, z 9.6), studies and fences less (z -2.7, -4.1), plays more cards a turn (z
  5.8), drinks less (z -3.3), reaches the boss with 56 HP against 67. It stays a weaker player than the model players,
  not a model of them (as game2-players found); its won line (66% against 86%, z -1.8) is the nearest.

## The expert's Act 1 baseline for the next steps (measured, the shipped table, commit 2c5754fe)

Snapshot `tr/fin3` (HEAD 2c5754fe), `tr/final3.sh`; outputs `tr/f3-*.txt|json`. Expert = `sim:fights --skill expert`,
dev[0..300).

- Won 300 of 300; act damage 21.3 [20.2, 22.4]; HP as the boss starts 69.9, after it 56.3. 8.00 fights a run.
- Day by day (every run the same): 1 cold open, 2 lead, 3 Study, 4 lead, 5 Study, 6 lead, 7 Fence, 8 lead, 9 Study,
  10 lead, 11 lead (1% an elite), 12 the boss. Off duty a run: Study 3.00, Rest 0.00, Fence 1.00; leads 6.00.
- Upgrades at the 1st, 3rd and 6th lead: 0.00, 4.00, 6.00 (cards 11.0, 12.9, 15.7; relics 0, 0, 0.33).
  Before ruling 22 (rule 109 as it stood): 5.99, 6.00, 6.00.
- Elites: 0.01 a run (2 fights in 300, the Peacoat, 14.5 HP over 10 turns). The table prices an elite by its risk
  (eliteCost -9.57, its census costs now kept) and its relic choice, and on act-only labels the relic earns nothing
  the act sees: the expert does not take them. Ruling 23's bar (the expert takes elites most of the time) is not met.
- Boss forms: the Ledger Cage 252 (84%, 13.6 HP, 7 turns), Sorkin's Vault 39 (13%, 14.9 HP, 9 turns), the Roofs 9
  (3%, 8.9 HP, 7 turns). Sorkin's lead seen in 299 runs, followed in 48, passed by fighting in 6. Ruling 18's line
  (each form in at least one run in ten) fails for the Roofs; ruling 29 (the Roofs not the easiest) fails too, on 9.
- Ordinary, 2,098 fights: clean (0-1 HP) 75%; HP lost median 0.0, mean 1.1, P90 4.0; 11+ HP 0%; deaths 0; turns
  median 3.0, mean 3.0; one-turn closes 1%. The rulings' lines: clean 30-40%, median near 2, mean about 4, P90 near
  11, one in ten at 11+, a rare death; median 3 turns, mean 3.3-3.7; one-turn about 5% at most. Growth thirds +1.3 /
  +1.1 / +0.9 (the top should pay about half the bottom). Passed by fighting 3% (55 of 2,098). The Anchor's one-turn
  closes 11% (92 fights); the water tower, the trolley 3%.
- The Jungle: 300 fights, 0.6 HP, P90 2, 3 turns, one-turn 1%, spend lost 22%. Elites as forced
  (`--run elite=1000`): below. Boss: 13.6 HP, P90 23, 7 turns, spend lost 29%.
- Ruling 17: after a turn ended with the last enemy's kill in hand, an ordinary enemy turn cost 0.2 HP (1,299 turns)
  against 0.6 a turn in all; the boss 0.2 against 2.0. By the turn of an enemy's life (HP an act; 1st to 5th, 6th+):
  the Ragman 0.0, 2.6, 2.0, 3.9, 2.1, 1.5; Sewer Rat 0.5, 0.4, 0.3, 0.3, 0.0; Mugger 0.0, 0.7, 0.4; Pickpocket 0.4,
  0.0, 0.1; Ragpicker 1.2, 0.0, 0.4, 0.0; Yard Bull 0.0, 1.6, 0.0, 1.0; Debtor 0.8, 0.3, 0.2, 0.3; Goon 0.4, 0.8, 0.6.
  An ordinary enemy left alive does not grow: its second and later turns cost what its first did or less.
- Ruling 28: spends that earned a Hunch by the deck's home symbol: none 4% (of 2,679), boot 9%, key 7%, lips 13%,
  lens 5%, book 0% (of 3). Closed in two turns or fewer: 42% of 409 fights with a Hunch, 12% of 1,689 without.
- Drinking: ordinary turns read at Drunk 3+ 1%; boss 7% (20% of fights). The drinks' pick rates (offered, taken):
  Sacramental Wine 46, 63%; Needle Beer 123, 46%; Applejack 120, 64%; Coffee Royale 123, 88%; Black Coffee 129, 0%;
  Bathtub Gin 45, 64%; Rotgut 123, 33%; Bourbon 147, 49%; Absinthe 40, 80%.
- Waves: ordinary turn ends with one enemy standing 80%, lethal left standing 36% (ruling 9: look again past 15%).
- The draw's spread (`sim:spread`, dev[0..60), 8 shuffles): ordinary 1.1 HP a shuffle, SD within a fight 1.4, best
  to worst 3.6, between fights 1.0; best and worst 5+ apart 36%.

The presets (dev[0..300), paired against the expert where it says so) and the builds each leaves Act 1 with, on the
STAND-IN bench (`sim:bench`, 40 builds from dev[300..340); value = mean over its fights of minus the HP lost, a death
100 more; higher is better):

| preset | won | act damage | elites a run | Study / Rest / Fence | upgrades at lead 1/3/6 | build: cards, upgraded, relics | bench |
|---|---|---|---|---|---|---|---|
| expert | 300 | 21.3 | 0.01 | 3.00 / 0.00 / 1.00 | 0.00 / 4.00 / 6.00 | 16.8, 6.0, 1.4 | -12.0 [-14.5, -9.4] |
| risky (every elite) | 288 (-4.0 pts [-6.2, -1.8]) | 56.5 (+35.2) | 1.97 | 1.68 / 0.96 / 0.98 | 0.00 / 0.96 / 3.31 | 17.0, 3.3, 3.4 | -14.0 [-17.3, -10.6] |
| safe (no elite) | 300 | 21.3 | 0.01 | 3.00 / 0.00 / 1.00 | 0.00 / 4.00 / 6.00 | 16.8, 6.0, 1.4 | -12.0 [-14.5, -9.4] |
| mid | 296 (-1.3) | 44.4 | 0.01 | 2.97 / 0.03 / 1.00 | 0.00 / 3.97 / 5.95 | 16.8, 6.0, 1.4 | -12.1 [-14.6, -9.5] |
| newcomer | 216 (72%) | 96.0 | 1.79 | 0.47 / 0.86 / 0.30 | 0.00 / 0.23 / 0.66 | 20.8, 0.5, 3.0 | -28.1 [-33.1, -23.1] (26 alive) |
| careless | 103 (34%) | 107.9 | 1.66 | 0.30 / 0.93 / 0.23 | 0.00 / 0.23 / 0.60 | 20.5, 0.9, 2.9 | -25.3 [-30.9, -19.7] (16 alive) |

- Risky: elites 18.7 HP over 5 turns, 12 deaths in 590 fights; its build (3.4 relics, 3.3 upgrades) scores 2 points
  worse on the bench than the expert's (6 upgrades, 1.4 relics), inside the noise: the relics an elite pays do not yet
  make a better build than the Study days they cost. Ruling 23's relic work is the next step's.
- Boss forms by preset: mid 11% / 84% / 5% (Vault / Cage / Roofs); newcomer 39% / 32% / 14% (Sorkin followed 184);
  careless 21% / 21% / 13%; risky 4% / 92% / 0%.
- Fire census on the shipped table (`sim:coverage 3000 300 500 --workers 4`): Sacramental Wine played 242 times in
  whole runs (the expert takes it at 63% of offers); cards never played 4 (Bad Temper, Ahead of the Story, The Fix Is
  In, Night Shift), relics never fired in a whole run 34 (24 on the first refit's table, whose expert took more
  relics), stalemates 0, problems 0.

## Ruling 18: why the Roofs miss one run in ten, and the smallest content change (probed, not built)

- Why (measured): the expert follows Sorkin's lead in 48 of the 299 runs that see it (its steps take book, then lens
  or book, which a boot or key deck rarely holds), and when it does, it stops the runner and closes by symbols (passed
  by fighting in 6). The Roofs need the Ragman warned, so they come only from those 48: 9 runs.
- Probed (expert, dev[0..300), the shipped table, `--content` overrides, paired act damage against the baseline):
  - the runner's meter 3 -> 2 alone: forms Vault 11% / Cage 84% / Roofs 5%; +0.2 [-0.0, 0.4]. Not enough: the case
    is still met in 48 runs.
  - a key taken in both steps (tickets: key or book; the silver buyer: lens or key) with the meter at 2: Vault 49%,
    Roofs 30%, Cage 21%; Sorkin followed in 237 runs; +0.8 [-0.4, 1.9]; one death at the Vault. Every form in more
    than one run in ten.
  - (first refit's table) the key alone: the Roofs 1%; Sorkin's leads warning him when they go cold: the Roofs 83%,
    the Vault 5%.
- Proposed, the smallest that passes: in Sorkin's case, a key accepted beside each step's symbols and the runner's
  meter at 2 (two numbers and two symbols in one case). The key is the owner's to approve as story (the tickets as
  a locked drawer); it is not built here. The Roofs stay the easiest form in every arm (11.5 HP against the Cage's
  12.8 and the Vault's 16.4 in the passing arm): ruling 29 is the retune's.
