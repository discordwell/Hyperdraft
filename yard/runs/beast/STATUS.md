# beast: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-10T17:01:07.844Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 66.5 of 250 agent-hours planned; 97 model runs (not planned); most: T7 25.6 of 8.9, T3 13.9 of 8.9, T5 11.3 of 8.9, T1 5.6 of 8.9, T2 4.1 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 110 rows; 96 taken, 14 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 3 | again |  |  | - 2026-12-12T19:37:31Z report written at run/results/T1/r3/p0/verifier.md; late notes still 77 rows  |
| T2 | done, passed | 5 | following |  |  | - Open for later: cold read of Acts 2 and 3; the last boss's fight (A4, T3); its pictures (LN193); t |
| T6 | done, passed | 3 | following |  |  |   head's sentence about the tag then); nothing of the last boss is drawn (LN193). |
| T3 | done, passed | 5 | revise |  |  | - Report written: run/results/T3/r5/p0/revise.md. Late notes at the last read: LN6 to LN208 (94 rows |
| T4 | done, passed | 2 | following |  |  | - Report written: results/T4/r2/p0/verifier.md (16 findings; finding 1 the gate with the say's alter |
| T5 | ready | 7 | band |  |  | - 16:30Z gate done (32 min; scratch gate.log, gate-T5.json): every gate check passes; counts-explain |
| T7 | pending | 10 | following |  | needs T5 | - Late notes read at start: LN6..LN44, LN115, LN116, LN119, LN124..LN127, LN151..LN156, LN160, LN161 |
| T8 | pending | 1 | first |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |
| A2 | pending | 1 | first |  | needs A1 |  |
| A3 | pending | 1 | first |  | needs A2 |  |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | pending | 1 | first |  | needs T8 |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |
| G5 | pending | 1 | first |  | needs A1 |  |
| W1 | pending | 1 | first |  | needs A4 |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |
| J2 | pending | 1 | first |  | needs J1 |  |
| F1 | pending | 1 | first |  | needs J2 |  |
| F2 | pending | 1 | first |  | needs F1 |  |
| F3 | pending | 1 | first |  | needs F2 |  |
| F4 | pending | 1 | first |  | needs F3 |  |
| F5 | pending | 1 | first |  | needs F3 |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |
| F7 | pending | 1 | first |  | needs F6 |  |
| F8 | pending | 1 | first |  | needs F7 |  |

## Open asks: 40 to the harness, 12 a stage must close, 8 with no stage named, 1 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-notice (to owner, about docs/yard/beast/research/licence.md): The repository has no licence. beast's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a later version with the sam

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T4-map-act-leads (to harness, about yard/packages/core/src/content.ts): core ActDef requires a midpoint, an elite and a street lead, which a run on a map (content.map) reads none of. beast's probe pac
- T4-probe-held (to harness, about yard/harness/checks/mechanic/contract.check.ts): mechanic.contract's probe never walks a pen with someone held in it on beast's pack: over its five walks it reads 119 
- T4-cage-words (to harness, about yard/packages/protocol/src/text.ts): The text game says a thing the coming press will cage 'will not live to act' (protocol text.ts nothing('falls'); forecast.ts rule 
- T5-trophy-leave (to harness, about yard/packages/protocol/src/text.ts): A Hard fight's relic reward in beast reads 'Choose a relic:' with no way to leave it, where Stores' 'Take it, or leave it:' has 
- T5-card-now (to harness, about yard/packages/core/src/text/render.ts): A card whose number reads a count never shows that number in the hand: The Unboxing reads 'frighten it 3 for each Hype' with Hype
- T5-offer-gloss (to harness, about yard/packages/protocol/src/text.ts): A card offered as a reward names a count no screen has shown yet: Raise the Stakes 'Double the pot.', You Haven't Heard the Prize
- T5-relic-value (to harness, about yard/packages/sim/src/policy.ts): The run policy values a relic by its passives alone (packages/sim/src/policy.ts relicFeatures, read by run-policy.ts scoreRunActions
- T5-search-order (to harness, about yard/packages/sim/src/turn-search.ts): The reference player's turn search (packages/sim/src/turn-search.ts, T2_DEFAULTS beam 10 and 120 nodes) drops the lines that p
- LN152-holder (to harness, about yard/harness/ledger/rows.json): Row LN152 ("A thing frightened past its nerve bursts the pen every turn from then on, its push only growing while the bars start again f
- LN153-holder (to harness, about yard/harness/ledger/rows.json): Row LN153 ("The player always has a way to deal with a thing that is too scared: a means every deck holds from the first fight, shown on
- T7-rest-seen (to harness, about yard/packages/core/src/run/days.ts): A Rest happens off screen: core's map goes straight on from a stop with one way on (core run/days.ts startDay, WORDS.md rule 8), so
- T7-pen-source (to harness, about yard/packages/core/src/state.ts): The pen's own Fright has no source to name: the scarecrow lowers a thing's nerve through core loseHp with no EffectSource (core state
- T7-step-clump (to harness, about yard/packages/shell/src/stage/director.ts): At lively motion, things that hit in turn walk out to strike at one spot by the hero and overlap there: in beast's boiler r
- LN170-holder (to harness, about yard/harness/ledger/rows.json): Row LN170 ("The third game's mechanics, as its preview builds play, feel janky to the owner.") waits on band check balance.beast-mechani
- LN171-holder (to harness, about yard/harness/ledger/rows.json): Row LN171 ("After playing it, a player can say what the tally on the pen's door (the days) does and why they would want it higher; as bu
- LN173-holder (to harness, about yard/harness/ledger/rows.json): Row LN173 ("The pot asks a decision of its own; as built it plays as a second kind of bars.") waits on advisory check screen.pot-reads-a
- LN176-holder (to harness, about yard/harness/ledger/rows.json): Row LN176 ("The third game's mechanic gets more cards and more depth: more cards that act on the pen, the bars, Fright, Hype and what th
- LN179-holder (to harness, about yard/harness/ledger/rows.json): Row LN179 ("Holding things in the pen with the door unshut is not a safe place to wait: as built, a thing in the pen does not attack, so
- T1-questions-answered (to harness, about docs/yard/beast/research/research.md): LN188 (3) has the research end in questions the mechanic stage answers. beast's research.md section 10.6 lists 58 ids (Q
- T3-refill-line (to harness, about yard/harness/targets.ts): routes.line was set on controls read with every enemy's health times routes.stress (targets.ts routes.line, its fail and pass rows). For a g
- T4-hero-lost (to harness, about yard/packages/core/src/text/words.ts): Words.healthLost is read for the hero too (core text/words.ts lostWord: `w.healthLost ?? (hero ? heroHealth : health)`), so a gam
- T4-cleared-stays (to harness, about yard/harness/checks/mechanic/contract.check.ts): mechanic.contract's probe fells a room by setting every enemy's health to 0 and settling (contract.check.ts cleared
- T4-look-alike-fate (to harness, about yard/harness/checks/page/look-alike.check.ts): page.look-alike reads no card's place once its turn has ended on a game whose defining module names its end-turn pa
- T4-zero-pay (to harness, about yard/packages/protocol/src/text.ts): The text game's map line says a fight pays nothing in the game's money word: beast's 'Ahead: Fight, 0 prize money and a card; Hard f
- T4-row-counts (to harness, about yard/packages/protocol/src/text.ts): The text game's enemy row prints a status's stacks as a count whatever Words.statusCounts says: beast's 'The Counting Man: nerve l
- T4-count-same-step (to harness, about yard/packages/sim/src/counts.ts): content.counts-explained reads what a count does by taking it away on a copy before a step it stands on (sim counts.ts readCount
- T4-gated-makers (to harness, about yard/harness/checks/content/counts-read.ts): content.counts-explained reads a count only cards raise again on runs whose deck holds the cards the share probe found m
- T4-held-falls-masked (to harness, about yard/harness/plants/mechanic/held-falls.plant.ts): The plant mechanic.held-falls (harness/plants/mechanic/held-falls.plant.ts) is not caught by mechanic.contrac
- T4-nan-order (to harness, about yard/packages/core/src/run/rewards.ts): Core offers the run's first choice at 'firstFight' among the first fight's own rewards (packages/core/src/run/rewards.ts closeCa
- T4-incoming-hold (to harness, about yard/packages/protocol/src/text.ts): While the end-turn control offers a second payload, the fight's forecast reads the default payload alone: on beast's pack with 
- T5-text-intro (to harness, about yard/packages/players/bin/session.ts): The text game never plays a game's introduction: beast's intro and call (bible/story.ts a1-intro, a1-call: the Beast's cell and 
- T5-target-slot (to harness, about yard/packages/protocol/src/names.ts): A target is named two ways in one fight's text (beast T5 r5, player-model-d run3 line 36 and run1): the action list names it by 
- T5-loss-read-as-lock (to harness, about yard/packages/sim/src/fight-ends-read.ts): fights.every-fight-ends fails beast's T5 gate (lane head 2fee7ea3371f, run by player-model-b r5) on fights the first-
- T5-lock-healthy (to harness, about yard/packages/sim/src/soft-lock.ts): fights.every-fight-ends reads The Gym (beast T5 r5 gate at 2fee7ea3371f: the first-time player's run, seed 1000150, fight 155) a
- T5-end-turn-full-hand (to harness, about yard/packages/sim/src/turn-search.ts): The measuring player (sim:cause, --bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --prob
- T5-kept-page (to harness, about yard/packages/shell): The shop's page names the cards whose last copy Nan never takes, with the game's why (beast promise 14, 'her page says why'; T5 r5 finding F11). C
- T5-count-money (to harness, about yard/packages/sim/src/counts.ts): content.counts-explained reads beast's open dares (dare.dares) as showing what they do in 13 of 53 fights (T5 r5 p1 fixer, lane head
- T5-noise-order (to harness, about yard/harness/checks/content/counts-read.ts): content.counts-explained reads beast's big noise (cage.noise) with the greedy player (G1, one play at a time; harness/che
- T5-leaf-after-end (to harness, about yard/packages/sim/src/turn-search.ts): The turn search values every node at a leaf read after the turn's end and the things' turn (packages/sim/src/turn-search.ts 
- T5-growth-table (to harness, about yard/harness/checks/balance/growth-pays.check.ts): At a gate after any content change, balance.growth-pays makes the growth measure before content.dud-census makes t

A stage must close (each blocks that stage's end):
- T1-credits (to graphics, for G1, about yard/packages/client/src/run/Credits.tsx): The client's Credits drawer lists only the type faces and the music. Each SCP entry the game takes must be credited wi
- T5-walked-hard (to gameplay, for A4, about yard/games/beast/content/fights.ts): A walked-past Hard room sets a flag that says what was in it 'climbs the stairs ahead of you to the front gate', which t
- T5-gus-early (to gameplay, for A4, about yard/games/beast/bible/story.ts): 'Gus is back in his locker' shows in the Lockers' win line before Gus is met (beast T5 r3, first-timer A[67], C[52]; r2 L15; 
- T5-barricade-close (to gameplay, for A4, about yard/games/beast/bible/story.ts): The Barricade's close contradicts the three-head cell the fight makes (beast T5 r2 L15, carried in r3; LN41). The story
- T5-room-story (to gameplay, for A4, about yard/games/beast/content/fights.ts): A room's story names someone its fight does not hold: The Coat Rack is a coat rack in the Beast's line and its hider an O
- T7-tenant-moth (to gameplay, for A1, about yard/games/beast/content/fights.ts): The Unknown room The Tenant (bible/story.ts a1-tenant) says over its fight "This man's been in his cell for eleven years
- T7-close-true (to gameplay, for A1, about yard/games/beast/bible/story.ts): The way out of a fight said over its reward page is the bible's fixed close (bible/story.ts a1-first-guards close: 'That's t
- T7-ruth-cold (to gameplay, for A1, about yard/games/beast/bible/story.ts): Ruth's scene opens on people the player has not been told the names of: 'Ruth! You came back.' and 'She shut the shelter with
- T7-act1-wall (to gameplay, for A2, about yard/games/beast/content/fights.ts): Tuning data for A2 (LN44), read on the slice's build: Act 1 on Regular is flat until a wall. The first-timer's four fights
- T7-cell-nine-line (to gameplay, for A1, about yard/games/beast/bible/story.ts): The class of T7-room-lines: Cell Nine's row scene says 'The Counting Man. Do not hide from it.', but the fight dealt the
- T3-cage-screen (to graphics, for T7, about docs/yard/beast/mechanic/synthesis.md): The fight's screen for beast's new mechanic, the cage (docs/yard/beast/mechanic/synthesis.md sections 2.4 to 2.6, 2.9
- T3-noise-count (to graphics, for T7, about docs/yard/beast/mechanic/synthesis.md): Adds to T3-cage-screen (beast's mechanic, T3 round 5; docs/yard/beast/mechanic/synthesis.md sections 2.2, 2.9 and 13.

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-loss-report (to gameplay, about yard/games/beast/bible/story.ts): The story's loss report (yard/games/beast/bible/story.ts strings 'loss/report': 'Incident closed. The Beast is back in his cell, an
- T7-room-lines (to gameplay, about yard/games/beast/content/fights.ts): Two rooms' lines name what the room does not deal, the class of T7-tenant-moth: 8A's line 'Something in the gym is doing push-ups
- T7-won-speaker (to gameplay, about yard/games/beast/bible/story.ts): The won ending's speaker, 'The Thing from the Bottom', is not named anywhere before the ending, so a player meets a name cold at th
- T2-credit-3125 (to graphics, about yard/games/beast/bible/story.ts): The game now takes one real entry of the SCP Wiki, its last boss (LN196, LN198): SCP-3125, "The Escapee", by qntm, page scp-3125, C
- T2-credit-wiki (to words, about yard/games/beast/bible/story.ts): The game's wiki owes a credits page (docs/yard/beast/research/licence.md section 5), and it now has one entry to credit there: SCP-312
- T6-smudge-shape (to gameplay, about docs/yard/beast/story/synthesis.md): The story's synthesis gives SCP-3125 'five blunt arms' at the gate and says 'the look is ours' and 'five is the number's own' (
- T4-cage-marks (to graphics, about yard/games/beast/mechanics/cage/words.ts): The cage keeps two marks on a thing that are not core statuses, because core's four status behaviours hold none that only m
- T5-chalk-shown (to graphics, about yard/games/beast/client): The Stick of Chalk now readies its Fright for his next card when a door shuts on two or more (beast T5 r6: at the door, a door at the turn'
