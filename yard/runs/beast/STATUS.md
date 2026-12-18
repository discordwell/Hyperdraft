# beast: waiting

Play now: `pnpm yard play --game beast` serves the copy A2's end built at be1a998f6b93, of 2026-12-17, 114 minutes old; `pnpm yard play --game beast --build` builds the trunk's client as it stands.

Grade so far: complete, untuned (bands open at T5: fights.safe-wait: no change may be made from its reading, carried to A6; bands open at T7: art.screens: 36 out, carried to G1; bands open at G1: art.screens: 36 out, carried to G3; the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 2, expected by 2026-12-19T14:02:21.324Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 90.4 of 250 agent-hours planned; 97 model runs (not planned); most: T7 33.3 of 8.9, T5 15.8 of 8.9, T3 13.9 of 8.9, T1 5.6 of 8.9, G2 4.4 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 131 rows; 121 taken, 10 placed, 0 open, 0 red.
Lanes: gameplay held by A3, graphics held by G2, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |
|---|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |  |
| T1 | done, passed | 3 | again |  |  |  | - 2026-12-12T19:37:31Z report written at run/results/T1/r3/p0/verifier.md; late notes still 77 rows  |
| T2 | done, passed | 5 | following |  |  |  | - Open for later: cold read of Acts 2 and 3; the last boss's fight (A4, T3); its pictures (LN193); t |
| T6 | done, passed | 3 | following |  |  |  |   head's sentence about the tag then); nothing of the last boss is drawn (LN193). |
| T3 | done, passed | 5 | revise |  |  |  | - Report written: run/results/T3/r5/p0/revise.md. Late notes at the last read: LN6 to LN208 (94 rows |
| T4 | done, passed | 2 | following |  |  |  | - Report written: results/T4/r2/p0/verifier.md (16 findings; finding 1 the gate with the say's alter |
| T5 | done, listed | 9 | look-fix |  |  | carried fights.safe-wait to A6, content.pool-seen-census to F3, players.growth-use to A6 | - Lane tree clean at b7bf2483c; no process left running. |
| T7 | done, listed | 11 | premise |  |  | carried screen.glyphs to G2, screen.hand-veiled to G2, screen.installed-card-seen to G2, screen.words-at-rest-fight to G2, art.screens to G1 | - Late notes read at start: LN6..LN44, LN115, LN116, LN119, LN124..LN127, LN151..LN156, LN160, LN161 |
| T8 | done, passed | 1 | first |  |  |  |  |
| A1 | done, passed | 2 | fix |  |  |  | - Report written: run/results/A1/r2/p0/verifier.md. Late notes read last at the end: 130 rows. |
| A2 | done, passed | 1 | first |  |  |  | - Report written: run/results/A2/r1/p1/solo.md. Late notes read last at the end: 131 rows, none new. |
| A3 | running | 1 | first | 1.8 h |  |  | - Lane: only plan.ts, plan.test.ts, scales.test.ts changed. Done; returning the result. |
| A4 | pending | 1 | first |  | needs A3 |  |  |
| A5 | pending | 1 | first |  | needs A4 |  |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |  |
| A7 | pending | 1 | first |  | needs A6 |  |  |
| G1 | done, listed | 2 | band |  |  | carried art.screens to G3 | - Report written: run/results/G1/r2/p0/pilot.md. Late notes read again before finishing: 130 rows, n |
| G2 | running | 1 | first | 4.4 h (over 3 h) |  |  | - Report written: run/results/G2/r1/p0/verifier.md. Late notes at last read: 131 rows (LN6..LN416),  |
| G3 | pending | 1 | first |  | needs A4 |  |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |  |
| G5 | pending | 1 | first |  | lane graphics (G2) |  |  |
| W1 | pending | 1 | first |  | needs A4 |  |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |  |
| J2 | pending | 1 | first |  | needs J1 |  |  |
| F1 | pending | 1 | first |  | needs J2 |  |  |
| F2 | pending | 1 | first |  | needs F1 |  |  |
| F3 | pending | 1 | first |  | needs F2 |  |  |
| F4 | pending | 1 | first |  | needs F3 |  |  |
| F5 | pending | 1 | first |  | needs F3 |  |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |  |
| F7 | pending | 1 | first |  | needs F6 |  |  |
| F8 | pending | 1 | first |  | needs F7 |  |  |

## Measured gates

- T5 measured round 9 changed only (player-cause: 1 made, 0 stood; strength: 53 made, 0 stood; strength-tiers: 53 made, 0 stood; census: 124 made, 0 stood; pool-seen: 1 made, 0 stood; growth: 10 made, 0 stood; boss: 4 made, 0 stood; fight-ends: 1 made, 0 stood)
- A1 measured round 1 in full (fight-ends: 1 made, 0 stood), round 2 changed only (fight-ends: 1 made, 0 stood)
- A2 measured round 1 in full (player-cause: 1 made, 0 stood)

## Carried, open: what a stage passed with, and the step backs the runner did not take

- T5 carried fights.safe-wait (band, round 9) to A6 as late note LN388: 20 Hard runs; the waiter holds back 4 turns; normal fights (82 the plain player won, 10 it lost left out): the plain player loses 9.2 a fight and wins 82; the w
- T5 carried content.pool-seen-census (advisory, round 9) to F3 as late note LN389: # What a run shows of its pool: beast 300 whole runs of 300 on hard (dev seeds from 0) by the ladder's greedy rung (--bot greedy): its route, days off, shops an
- T5 carried players.growth-use (advisory, round 9) to A6 as late note LN390: untrusted: no reading at runs/beast/lab/growth-use.json: pnpm sim:growth --game beast --hard --out runs/beast/lab/growth-use.json (with the measuring player's f
- T7 carried screen.glyphs (gate, round 10) to G2 as late note LN399: the status starstruck of e3 shows no count
- T7 carried screen.hand-veiled (gate, round 10) to G2 as late note LN400: card A Hundred DaysShut the thing i shows 0% of itself on a play turn, under the floor of 30% (under <div in band>, <div in band>, <div in band>)
- T7 carried screen.installed-card-seen (gate, round 10) to G2 as late note LN401: card 1 stands at played and is not drawn on the page
- T7 carried screen.words-at-rest-fight (gate, round 10) to G2 as late note LN402: a block of 5 words: A Prize Nobody Asked For
- T7 carried art.screens (band, round 10) to G1 as late note LN403: figure band 20.2% edges, over the accepted screens' 12.1% at 1024 wide: 12.5 points where the figures stand (rows 430 to 709), 7.6 under their feet (rows 709 to
- G1 carried art.screens (band, round 2) to G3 as late note LN416: figure band 20.0% edges, over the accepted screens' 12.1% at 1024 wide: 12.0 points where the figures stand (rows 430 to 709), 7.9 under their feet (rows 709 to

## Open asks: 59 to the harness, 7 a stage must close, 16 with no stage named, 1 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- G1-busy-line (to owner, about docs/yard/beast/style/references.json): art.screens holds beast's fight screens to the first game's accepted fight screens (docs/yard/beast/style/references.json accepted

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T4-map-act-leads (to harness, about yard/packages/core/src/content.ts): core ActDef requires a midpoint, an elite and a street lead, which a run on a map (content.map) reads none of. beast's probe pac
- T5-card-now (to harness, about yard/packages/core/src/text/render.ts): A card whose number reads a count never shows that number in the hand: The Unboxing reads 'frighten it 3 for each Hype' with Hype
- T5-offer-gloss (to harness, about yard/packages/protocol/src/text.ts): A card offered as a reward names a count no screen has shown yet: Raise the Stakes 'Double the pot.', You Haven't Heard the Prize
- LN152-holder (to harness, about yard/harness/ledger/rows.json): Row LN152 ("A thing frightened past its nerve bursts the pen every turn from then on, its push only growing while the bars start again f
- LN153-holder (to harness, about yard/harness/ledger/rows.json): Row LN153 ("The player always has a way to deal with a thing that is too scared: a means every deck holds from the first fight, shown on
- T7-pen-source (to harness, about yard/packages/core/src/state.ts): The pen's own Fright has no source to name: the scarecrow lowers a thing's nerve through core loseHp with no EffectSource (core state
- T7-step-clump (to harness, about yard/packages/shell/src/stage/director.ts): At lively motion, things that hit in turn walk out to strike at one spot by the hero and overlap there: in beast's boiler r
- LN170-holder (to harness, about yard/harness/ledger/rows.json): Row LN170 ("The third game's mechanics, as its preview builds play, feel janky to the owner.") waits on band check balance.beast-mechani
- LN171-holder (to harness, about yard/harness/ledger/rows.json): Row LN171 ("After playing it, a player can say what the tally on the pen's door (the days) does and why they would want it higher; as bu
- LN173-holder (to harness, about yard/harness/ledger/rows.json): Row LN173 ("The pot asks a decision of its own; as built it plays as a second kind of bars.") waits on advisory check screen.pot-reads-a
- LN176-holder (to harness, about yard/harness/ledger/rows.json): Row LN176 ("The third game's mechanic gets more cards and more depth: more cards that act on the pen, the bars, Fright, Hype and what th
- LN179-holder (to harness, about yard/harness/ledger/rows.json): Row LN179 ("Holding things in the pen with the door unshut is not a safe place to wait: as built, a thing in the pen does not attack, so
- T1-questions-answered (to harness, about docs/yard/beast/research/research.md): LN188 (3) has the research end in questions the mechanic stage answers. beast's research.md section 10.6 lists 58 ids (Q
- T3-refill-line (to harness, about yard/harness/targets.ts): routes.line was set on controls read with every enemy's health times routes.stress (targets.ts routes.line, its fail and pass rows). For a g
- T4-nan-order (to harness, about yard/packages/core/src/run/rewards.ts): Core offers the run's first choice at 'firstFight' among the first fight's own rewards (packages/core/src/run/rewards.ts closeCa
- T4-incoming-hold (to harness, about yard/packages/protocol/src/text.ts): While the end-turn control offers a second payload, the fight's forecast reads the default payload alone: on beast's pack with 
- T5-target-slot (to harness, about yard/packages/protocol/src/names.ts): A target is named two ways in one fight's text (beast T5 r5, player-model-d run3 line 36 and run1): the action list names it by 
- T5-kept-page (to harness, about yard/packages/shell): The shop's page names the cards whose last copy Nan never takes, with the game's why (beast promise 14, 'her page says why'; T5 r5 finding F11). C
- T5-boss-map-pay (to harness, about yard/packages/protocol/src/text.ts): The map's 'Ahead:' line says 'Boss, a card' on the last act's boss, whose door ends the run with 'The run is won.' and no reward
- T5-wait-boss-read (to harness, about yard/harness/checks/fights/safe-wait.check.ts): fights.safe-wait still leaves beast's boss tier unread after HX-b's answer to T5-wait-boss-tier: fought from each a
- T5-trophy-strength (to harness, about yard/harness/checks/bold/far-stronger.check.ts): No check reads a trophy's strength against the others (LN70: 'any one ability that is much more powerful than the
- T5-typed-end-name (to harness, about yard/packages/protocol/src/names.ts): A turn's end typed in the module's words is echoed and logged by its key, not its name (beast T5 r8, looker-screen S6): with 
- T5-shop-text-ends (to harness, about yard/packages/protocol/src/text.ts): In the text game a buy or a removal at the shop can end the visit with no warning (beast T5 r8, looker-screen S8): the action 
- T5-twin-numbers (to harness, about yard/packages/protocol/src/names.ts): Twins are numbered by uid, so a fight shows 'Hall Moth 2' and 'Hall Moth 3' and never a Hall Moth 1 (beast T5 r8, looker-screen
- T5-chassis-words (to harness, about yard/packages/protocol/src/text.ts): Words the chassis prints (beast T5 r8, looker-screen S10): (1) a name that ends in '!' takes a full stop after it, 'Night Guard
- T5-hard-route (to harness, about yard/packages/core/src/run/map.ts): On some maps every route meets a Hard fight (beast T5 r8, looker-first-timer F2): on the first 300 dev seeds on Hard, 18 maps (6%) 
- T5-held-door-search (to harness, about yard/packages/sim/src/turn-search.ts): The forks' reference player (sim makeBot t2 with probes and distinct, the boss searched four turns ahead; beast players/fo
- T5-offers-chassis (to harness, about yard/harness/checks/balance/taking-everything-loses.check.ts): balance.taking-everything-loses and content.players-weigh-an-offer-census (LN323, LN324) read only a
- T5-first-hand-seen (to harness, about yard/packages/discover/src/census.ts): The dud census reads 'No module reordered the draw pile before a first hand' for beast (run/lab/census.md, content c83523d0
- T7-still-body (to harness, about yard/packages/shell/src/game.ts): beast lays the Site's dead staff on a room's floor (LN203 to LN208) as stage figures of kind bystander (games/beast/client/fallen.tsx
- T7-handoff-place-words (to harness, about yard/tools/art/handoff.ts): The art handoff gives a place its words from the art tables' `places` only when the tables plan that place as a picture: tools/art
- T5-text-title (to harness, about yard/packages/protocol/bin/play.ts): The person's text game (pnpm yard play --game beast --text, packages/protocol/bin/play.ts) opens on the pack's internal name: 'HYP
- T5-hand-header (to harness, about yard/packages/protocol/src/text.ts): The text game's hand header carries one card's refusal: 'Hand (it needs a target, and none can be aimed at now):', where 'it' nam
- T7-moment-installed (to harness, about yard/harness/checks/screen/installed-card-seen.check.ts): screen.installed-card-seen reads a frame held at a step's moment (tag moment:<key>) against FactsTable.
- T7-onoff-starstruck (to harness, about yard/harness/checks/screen/glyphs.check.ts): screen.glyphs fails beast's Starstruck chip as 'shows no count' (5 faults, the marks frame, T7 r10): the game's word
- T7-name-slack (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's card and the facts walker disagree on when a card's name is cut. Card's fit steps a name down only while name.sc
- T7-choice-words (to harness, about yard/packages/protocol/src/names.ts): A hand card's control during a choice from the hand is named by protocol's chooseCard name, verb before the card: 'put on top S
- T7-standin-wide (to harness, about yard/packages/shell/src/stage/fallback.tsx): The 2D stage's markup fallback (packages/shell/src/stage/fallback.tsx Figure, the stage a frozen page and a first frame 
- T7-continue-won (to harness, about yard/packages/shell/src/app/Title.tsx): After a won run the cover's main control is CONTINUE ('Go back to your saved run, where you left it'). It replays the act's c
- T7-map-skipped (to harness, about yard/packages/shell/src/app/App.tsx): A stop with one way on goes straight into the next page (core days.ts, LN379 allows the stretch), and nothing says where the run
- T7-lane-behind (to harness, about yard/harness/run/stage.ts): A stage that builds beside another lane works on the trunk as it stood when its round began, and takes the trunk into its lane only at its
- T7-loop-carried (to harness, about yard/loops/gfx.ts): LN385 carries a red gate check that leaves the game playable to the stage that owns it, but the stage's end runs the lane's loop itself and holds
- A1-loops-press (to harness, about yard/packages/sim/src/loops.ts): The loop finder (pnpm sim:loops --game beast) throws 'no way to end the turn' on its first deck and reads nothing: its policy (packag
- A1-map-tries (to harness, about yard/harness/checks/content/map-made.check.ts): The check's header says the core retries a faulty map forty times. Beast's A1 raised the budget to 120 and named it MAP_
- G1-handoff-words (to harness, about yard/tools/art/handoff.ts): The art handoff (tools/art/handoff.ts findKeys) drops words the art tables give, so the 3D redo's agent (LN193) is not told them. (1) Pl
- A1-sample-template (to harness, about yard/harness/scaffold/client/test/sweep-sample.test.tsx): The client template's test/sweep-sample.test.tsx draws the whole sweep and then every case by name, ever
- G1-mask-lean (to harness, about yard/games/delve/art/screens.ts): A game's screens tool (games/delve/art/screens.ts, which beast's was made from, and any later game's copy) draws each figure's mask up
- A1-sweep-reads (to harness, about yard/harness/checks/page/sweep.tsx): No test holds that the sweep draws what it counts. In beast's A1 r2 the verifier broke yard/harness/checks/page/sweep.tsx three w
- G2-seed (to harness, about yard/packages/shell/src/app/NewRun.tsx): The shell's new run has no seed. beast's screen list (yard/games/beast/bible/screens.json, 'Title and character select', changed: 'N
- A2-choice-log (to harness, about yard/harness/jobs/A2.job.ts): The A2 job refuses each mechanic action's uses against the other choices of its turn (CHOICE_LOG_LACK), so beast's seat counted it by han
- G2-rest-fade (to harness, about yard/packages/shell/src/stage/app.ts): The stage reports rest ARRIVE_FADE_MS plus TELL_FRAMES_MS (160 + 34 ms) after it tells the page who stands (packages/shell/src/st
- G2-money-covered (to harness, about yard/harness/checks/screen/money-always-shown.check.ts): screen.money-always-shown holds a page to a money number drawn inside the window, and never asks whether a 
- A3-replay (to harness, about yard/packages/core/src/ops.ts): A core turn flag that makes the next card played this turn run its operations twice: core's own (block, draw, topdeck) and a module's (each
- A3-tier-up (to harness, about yard/packages/core/src/ops.ts): A core operation that puts every card in the hand at its better face for the rest of the fight (Ruth's page for the fight only, the deck u
- A3-give-choice (to harness, about yard/packages/sim/src/turn-search.ts): Two things beast's Giveaway route needs from core and the sim. (1) The turn search answers exhaustFromHand by using up junk and
- A3-used-words (to harness, about yard/packages/core/src/text/grammar.ts): Core words exhaustFromHand in its own nouns on every game: beast's Bargain Bin renders 'Exhaust up to 1 card from your hand' w
- A3-spend-money (to harness, about yard/packages/core/src/mechanic.ts): A port verb that spends the run's prize money inside a fight and tells the module how much was spent, written on the run when the
- A3-nan-draw (to harness, about yard/packages/core/src/content.ts): FirstChoice.draw for relics: the run's first choice offers N of its listed relics drawn by the run's key, as HW-b made it for cards (
- A3-run-trophies (to harness, about yard/packages/core/src/ops.ts): Run-level relic statics beast's trophies need and core's EconomyField does not hold (offerSize, studyUpgrades, leadLifespan, offDutyP

A stage must close (each blocks that stage's end):
- T5-walked-hard (to gameplay, for A4, about yard/games/beast/content/fights.ts): A walked-past Hard room sets a flag that says what was in it 'climbs the stairs ahead of you to the front gate', which t
- T5-gus-early (to gameplay, for A4, about yard/games/beast/bible/story.ts): 'Gus is back in his locker' shows in the Lockers' win line before Gus is met (beast T5 r3, first-timer A[67], C[52]; r2 L15; 
- T2-credit-wiki (to words, for W1, about yard/games/beast/bible/story.ts): The game's wiki owes a credits page (docs/yard/beast/research/licence.md section 5), and it now has one entry to credit there:
- T5-block-job (to gameplay, for A4, about yard/games/beast/mechanics/cage/words.ts): The run line's block ('9 cells, the biggest of four things') has no job a player can find: no card, trophy or screen
- T5-second-route (to gameplay, for A3, about yard/games/beast/mechanics/cage/cards.ts): Synthesis 25, open item 2: 'A3 owes a second route' if the Volume does not clear Act 2 on the trusted player. It 
- A1-optional-steps (to gameplay, for A4, about yard/games/beast/content/fights.ts): The bible names an optional step for most of Act 1's rooms (bible/story.ts `optional`: Stay for tea pays a heal, Go t
- S1-notice-write (to words, for W1, about docs/yard/beast/research/licence.md): The owner chose CC BY-SA 4.0 for beast's SCP-derived text and pictures (stop 1, S1-Q1: '4.0 is fine.'; BRIEF 5.48). Write

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-loss-report (to gameplay, about yard/games/beast/bible/story.ts): The story's loss report (yard/games/beast/bible/story.ts strings 'loss/report': 'Incident closed. The Beast is back in his cell, an
- T7-won-speaker (to gameplay, about yard/games/beast/bible/story.ts): The won ending's speaker, 'The Thing from the Bottom', is not named anywhere before the ending, so a player meets a name cold at th
- T6-smudge-shape (to gameplay, about docs/yard/beast/story/synthesis.md): The story's synthesis gives SCP-3125 'five blunt arms' at the gate and says 'the look is ours' and 'five is the number's own' (
- T7-name-five (to gameplay, about yard/games/beast/mechanics/cage/cards.ts): Two card names are five words: 'Never Seen Anything Like It' and 'A Prize Nobody Asked For' (mechanics/cage/cards.ts). A han
- T7-days-job (to gameplay, about docs/yard/beast/mechanic/synthesis.md): LN171 and LN181: the days on a cell's door are a record with no job (synthesis 5: 'they pay nothing'), so a player can say what 
- T7-first-script (to gameplay, about yard/games/beast/content/index.ts): Synthesis 2.9 says 'The first fight teaches three things by script: a thing's nerve filling, bars over push, and Loud.' Nothing 
- T7-plays-itself (to gameplay, about docs/yard/beast/mechanic/synthesis.md): Data for LN170 and LN176, read by mouse on the slice (T7 r10 p1 looker-rules 11, looker-first-timer 12 and 16): no card cost
- T7-cold-words (to gameplay, about yard/games/beast/content/index.ts): Words a first-timer met cold in a whole act (T7 r10 p1 looker-first-timer 11): 'big noise' (Air Horn) never appears as a count on 
- G2-seam-state (to gameplay, about yard/packages/core/src/run/days.ts): An act's seam is told only as events: core run/days.ts `endDay` emits `actEnded` (the closing's pictures) and `actStarted` (the n
- G2-ruth-flag (to gameplay, about yard/games/beast/content/index.ts): Story 6.4 and the screen list's Rest site line (yard/games/beast/bible/screens.json, changed): 'While she is held in Act 2 he reads
- G2-book-lines (to gameplay, about yard/games/beast/content/things.ts): The screen list's 'Run history and compendium' line (yard/games/beast/bible/screens.json, changed): 'The compendium is the Site's
- G2-boss-trophies (to gameplay, about yard/games/beast/content/relics.ts): The screen list's 'Boss relic choice' line (yard/games/beast/bible/screens.json, ours): 'After each boss, one of three trophie
- G2-act3-unknown (to gameplay, about yard/games/beast/bible/story.ts): The bible's Act 3 has no Unknown room below row 5: its two (a3-radio and a3-watchtower, story 7.3) stand from day 5, while the pla
- G2-cell-act (to gameplay, about yard/games/beast/mechanics/types.ts): A cell records the plan's row it was shut on and not its act (mechanics/types.ts Cell.row; cage/port.ts row), so on a run of three
- G2-gate-crowd (to gameplay, about yard/games/beast/content/fights.ts): Story 6.2 leaves to A4 how many of the Hard rooms walked past come through the front gate at once and how one fight caps them. Me
- G2-gate-row (to gameplay, about yard/games/beast/content/fights.ts): Beside G2-gate-crowd, what the screen holds: a fight's row lays three things at 1024 by 768 with each thing's line at its least rea
