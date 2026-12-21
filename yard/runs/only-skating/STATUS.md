# only-skating: launches printed

Play now: `pnpm yard play --game only-skating` serves the copy T4's end built at b970a9691bf5, of 2026-12-20, 27 hours old; `pnpm yard play --game only-skating --build` builds the trunk's client as it stands.

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-14T00:10:40.707Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 89.1 of 250 agent-hours planned; 136 model runs (not planned); most: T7 39.5 of 8.9, T6 16.3 of 8.9, T5 10.5 of 8.9, T4 7.4 of 8.9, T2 7 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 243 rows; 232 taken, 8 placed, 3 open, 0 red.
Lanes: gameplay held by T5, graphics held by T7, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |
|---|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |  |
| T1 | done, passed | 1 | first |  |  |  | - Late notes re-read before finishing: 18 rows, unchanged. |
| T2 | done, listed | 5 | revise |  |  |  | - Report written: `run/results/T2/r5/p0/revise.md`. Open: `story.seams` (advisory) until ask `T2-sea |
| T6 | done, listed | 5 | amend-packet |  |  |  |   new row. |
| T3 | done, listed | 5 | again |  |  |  | - Late notes re-read at the finish: 211 rows, last LN639, unchanged. |
| T4 | done, passed | 4 | again |  |  |  | - Report written: run/results/T4/r4/p0/verifier.md. 9 found (worst 2: the run policy takes no blessi |
| T5 | gating | 9 | fix | 4.9 h | its gate's measures: a job makes them before its checks read them | carried content.count-twice to A6, content.counts-explained to A6 |   LN257..LN750, unchanged. |
| T7 | ready | 7 | premise |  |  | carried screen.phone-fits to G2, art.screens to G1 | - 08:27 Done. Report at run/results/T7/r6/p0/looker-screen.md: 12 found (1-6 worst 2, 7-12 worst 1). |
| T8 | pending | 5 | following |  | needs T7 |  |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |  |
| A2 | pending | 1 | first |  | needs A1 |  |  |
| A3 | pending | 1 | first |  | needs A2 |  |  |
| A4 | pending | 1 | first |  | needs A3 |  |  |
| A5 | pending | 1 | first |  | needs A4 |  |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |  |
| A7 | pending | 1 | first |  | needs A6 |  |  |
| G1 | pending | 1 | first |  | needs T8 |  |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |  |
| G5 | pending | 1 | first |  | needs A1 |  |  |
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

## Measures running

- T5's gate's measures (round 9) (process 61768, since 2026-12-21T16:06:23.889Z; its log jobs/T5/r9/gate/eb9fbbe03231.log)
  job:T5: 4 of 8 chunks done; oldest running pool-seen (pool-seen, seed 0) for 0 s
    no stuck fence yet: a job's chunks are different measures: each tool draws its own fence over its own chunks
    discover:pool-seen: 19 of 30 chunks done; oldest running seen 19 (seen, seeds 1001333 to 1001396) for 0 s
      a chunk is stuck past 19 min (the fence over 19 finished chunks, Q3 6 min), and stopped past 2.2 h

## Measured gates

- T5 measured round 3 changed only (player-cause: 1 made, 0 stood; strength: 31 made, 0 stood; strength-tiers: 31 made, 0 stood; census: 100 made, 0 stood; pool-seen: 1 made, 0 stood; growth: 10 made, 0 stood; boss: 9 made, 0 stood; fight-ends: 1 made, 0 stood), round 4 changed only (player-cause: 1 made, 0 stood; strength: 31 made, 0 stood; strength-tiers: 31 made, 0 stood; census: 107 made, 0 stood; pool-seen: 1 made, 0 stood; growth: 10 made, 0 stood; boss: 9 made, 0 stood; fight-ends: 1 made, 0 stood), round 7 changed only (player-cause: 1 made, 0 stood; strength: 62 made, 0 stood; strength-tiers: 62 made, 0 stood; census: 190 made, 0 stood; pool-seen: 1 made, 0 stood; growth: 10 made, 0 stood; boss: 10 made, 0 stood; fight-ends: 1 made, 0 stood), round 8 changed only (player-cause: 1 made, 0 stood; strength: 62 made, 0 stood; strength-tiers: 62 made, 0 stood; census: 190 made, 0 stood; pool-seen: 1 made, 0 stood; growth: 10 made, 0 stood; boss: 10 made, 0 stood; fight-ends: 1 made, 0 stood)

## Carried, open: what a stage passed with, and the step backs the runner did not take

- T5 carried players.wins-through (gate, round 3) to A3 as late note LN391: the measuring player (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy
- T5 carried content.counts-explained (band, round 3) to A6 as late note LN392: ridden (line.ridden): it stood in 53 fights of 24 runs and showed what it does in 14 (taken away on 261 steps, the step went otherwise in 14 fights): a person p
- T5 carried content.dud-census (band, round 4) to A6 as late note LN396: Ask Them takes a place and pays little or nothing for it: with it in the starter the strongest player's runs come to -3.44 [-3.87, -3.00] fights a run against a
- T5 carried content.pool-seen-census (advisory, round 4) to F3 as late note LN397: # What a run shows of its pool: only-skating 300 whole runs of 300 on hard (dev seeds from 0) by the ladder's greedy rung (--bot greedy): its route, days off, s
- T5 carried players.growth-use (advisory, round 4) to A6 as late note LN398: untrusted: no reading at runs/only-skating/lab/growth-use.json: pnpm sim:growth --game only-skating --hard --out runs/only-skating/lab/growth-use.json (with the
- T5 carried content.count-twice (band, round 8) to A6 as late note LN749: spin (line.spin) does the job of the line (line.line): taken away, spin hurts a foe at turn-end; objective the fight at turn-end; out a foe at turn-end; stops a
- T5 carried content.counts-explained (band, round 8) to A6 as late note LN750: grind (line.grind): "Grinds are my Block. Lead with four and it stays up. Each one lands harder too." it says it saves the hero health or gives Block as a card 
- T7 carried screen.glyphs (gate, round 2) to G2 as late note LN406: the status winded of hero shows no count
- T7 carried art.screens (band, round 2) to G1 as late note LN407: figure band 13.0% edges, over the accepted screens' 12.1% at 1024 wide: 6.4 points where the figures stand (rows 430 to 638), 6.6 under their feet (rows 638 to 
- T7 carried screen.phone-fits (gate, round 6) to G2 as late note LN751: "ON" stands past the window's bottom edge (350,442 to 396,486 in 932 by 430); it is in a scroller, but nothing on the page shows the scroller ending inside the 
- T7 carried art.screens (band, round 6) to G1 as late note LN752: figure band 13.2% edges, over the accepted screens' 12.1% at 1024 wide: 6.6 points where the figures stand (rows 430 to 622), 6.6 under their feet (rows 622 to 
- T8 carried stop.page (gate, round 2) to J2 as late note LN410: the first screen holds 395 words, over the 300 its screen holds

## Open asks: 110 to the harness, 0 a stage must close, 28 with no stage named, 1 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-session-clock (to owner, about docs/yard/only-skating/research/what-binds.md): The skating kind's founder times each session: two minutes in Tony Hawk's Pro Skater 1 + 2, a timer its makers removed

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T2-party-mark (to harness, about yard/packages/core/src/run/map.ts): Two marks on a fight stop of the map, shown before the stop is chosen: the party whose fight it is (its face) and the shape of the 
- T2-tip (to harness, about yard/packages/core/src/content.ts): An optional step's pay that is a tip: it marks a hard fight on the next row of the map, which pays more if it is taken next and is gone if
- T2-ending-by-fact (to harness, about yard/packages/shell): The ending cutscene shows one of two pictures by a fact of the run that a module holds: whether a landed 720 let the skater off a debt to the
- T3-hub-at-stop (to harness, about yard/packages/core/src/mechanic.ts): only-skating's risk module (the dark gods, T3 draft-2 section 5.1) makes its offer through `hub`, but only at a Rest stop of the 
- T3-line-goal (to harness, about yard/packages/core/src/content.ts): Each fight's optional trick in only-skating (bible `optional`: 'Clear the whole stair in one', 'Jump the gap', 'Get high enough to h
- T3-cans (to harness, about yard/packages/core/src/wiki.ts): A carried one-use thing, the reference's potion: only-skating's story sells cans at the Shop, pays one as a fight's reward and counts them o
- T4-pick-shown (to harness, about yard/games/only-skating/mechanics/line/cardop.ts): A pick of the player's own among cards a module shows: only-skating's Scout the Spot reads 'Look at the top 3 of you
- T4-follow-marks (to harness, about yard/packages/core/src/run/map.ts): A follow-up (`MapRules.follows`) stands only on a kind dealt as the player enters (core run/map.ts `mapFaults`), so the map canno
- T5-boss-elites (to harness, about yard/packages/sim/src/case-bench.ts): The boss reading never harvests a map game's hard fight. harvestBoards (packages/sim/src/case-bench.ts) keeps a case's board onl
- T5-card-worth-check (to harness, about yard/harness/checks/mechanic/contract.check.ts): No check holds beast's ask T5-run-blind for the next game: a game whose cards act through module operations and 
- T5-target-names (to harness, about yard/packages/protocol/src/names.ts): A card played at a foe names the foe by its kind and board number in the action list and its refusals ('play Carve #9 -> Sergea
- T5-intent-words (to harness, about yard/packages/protocol/src/text.ts): Three lines core's and protocol's text says on only-skating's fight screen that the game cannot word itself (T5 r3 looker-screen
- T7-hard-junk (to harness, about yard/harness/scaffold/client/hard.ts): The client template's HARD line (yard/harness/scaffold/client/hard.ts hardLine) reads only the healing: it says 'Harder fights.' 
- T7-frame-twice (to harness, about yard/harness/scaffold/client/facts.tsx): The client template's frames (yard/harness/scaffold/client/facts.tsx scripted, the board branch) push a frame `run-map-<act>-
- T7-onoff-count (to harness, about yard/harness/checks/screen/glyphs.check.ts): screen.glyphs fails every status chip the shell draws by its glyph alone as 'shows no count'. Harness HV-c (a34a022bf, as
- T7-faces (to harness, about yard/packages/shell/src/ui/fonts.ts): Only Skating's style packet sets its cut letters in League Gothic and its typed lines in Courier Prime (packet section 4), faces the y
- T7-cost-slot (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The packet draws a card's cost in a rose ring (section 4). A game's own cost mark is the skin's CardSlots.cost(face), which i
- T7-map-face (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The kept style draws the run's map as the zine's page (packet section 5; B5.27-run-page): each fight its party's face in an inked
- T7-sample-from (to harness, about yard/packages/shell/bin/stage-sample.ts): stage-sample.ts starts from the first scripted fight frame only. Only Skating's first fight (three troopers) has no foe whos
- T7-name-fit-scale (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's Card steps a name down while scrollWidth > clientWidth + 1 (CSS px, packages/shell/src/ui/card/Card.tsx), bu
- T7-stage-warmup (to harness, about yard/packages/shell/gfx/input/stage-contract.spec.ts): gfx:input's stage-contract spec ('a replay draws the same twice') fails on Only Skating at frame 0 every run. 
- T7-tip-cut (to harness, about yard/harness/readers/stage.ts): words.cold-read-list asks to cut what row B5.4-tip-every-control requires, and to plain what row B5.22-period-talk keeps. (1) 96 of its 18
- T5-ridden-resets (to harness, about yard/packages/sim/src/fight-ends-read.ts): fights.every-fight-ends's stall reading (count-resets in stallWhy) reads a foe status the player's own landing empties by
- T7-map-drawer (to harness, about yard/packages/shell/src/ui/Drawer.tsx): The shell's Drawer is a column at most 384 wide (packages/shell/src/ui/Drawer.tsx), so a game's map drawn in it runs top to bot
- T7-clip-in-tile (to harness, about yard/harness/checks/screen/clipping.check.ts): screen.clipping passed the Shop frame where a part's name was cut inside its tile ('PATCHWORK DECK' read 'PATCHWOR' at
- T7-button-face (to harness, about yard/packages/shell/src/theme/css.ts): One card in two type faces: a card drawn as a control (the hand, the Shop, a reward, the fix) sets its rules in the display fac
- T7-front-pages (to harness, about yard/packages/shell/src/app/Title.tsx): The title and new-run pages are the shell's (packages/shell/src/app/Title.tsx, NewRun.tsx) and draw nothing of a game: small b
- T7-seam-facts (to harness, about yard/harness/checks/screen/scene-shown.check.ts): screen.scene-shown cannot read a seam between acts. Core plays an act's closing and the next act's opening as events 
- LN494-holder (to harness, about yard/harness/ledger/rows.json): Row LN494 ("Only Skating's lines that stack clauses with 'and' and end on a made-up saying read as machine-written, and each is rewritte
- LN496-holder (to harness, about yard/harness/ledger/rows.json): Row LN496 ("Every rule word and every thing on screen that has a meaning shows a tooltip on hover (a tap or hold on a phone) and opens i
- LN498-holder (to harness, about yard/harness/ledger/rows.json): Row LN498 ("Landing a line that holds four tricks of one kind lets a debt to the gods go, as a landed 720 does, so every kind of trick h
- LN500-holder (to harness, about yard/harness/ledger/rows.json): Row LN500 ("The bail as built is no decision, because the foes' hits are shown before she ends her turn, so she lands whenever a hit wou
- LN501-holder (to harness, about yard/harness/ledger/rows.json): Row LN501 ("Riding on never loses the line: she keeps her tricks and takes the damage, so each turn of a ride is a choice to continue, p
- LN503-holder (to harness, about yard/harness/ledger/rows.json): Row LN503 ("A card that takes a foe, as Pressure Flip does, is played by the gesture a person tries, and the screen shows where it can g
- LN509-holder (to harness, about yard/harness/ledger/rows.json): Row LN509 ("A line that lands four tricks of one kind is an Ultimate, a named thing with its own word on screen and in the wiki, and lan
- LN512-holder (to harness, about yard/harness/ledger/rows.json): Row LN512 ("The 540 carries a run by itself in the build of 2026-12-16, which breaks the rule that no one card wins a run alone, so it i
- LN513-holder (to harness, about yard/harness/ledger/rows.json): Row LN513 ("Every kind of trick pays a benefit a player can see and build on, so that spin is one strong line among several and not the 
- LN520-holder (to harness, about yard/harness/ledger/rows.json): Row LN520 ("What a figure holds reads at a glance as what it is, so a weapon looks like a weapon of its kind and never like a household 
- LN523-holder (to harness, about yard/harness/ledger/rows.json): Row LN523 ("An example in the owner's description names one member of a class, and the design builds the whole class and never the examp
- LN528-holder (to harness, about yard/harness/ledger/rows.json): Row LN528 ("Wherever a card is offered or chosen, a right click on it (a hold on a phone) shows the card's upgrades, each as the card it
- LN529-holder (to harness, about yard/harness/ledger/rows.json): Row LN529 ("Only Skating's upgrades are weak and dull in the build of 2026-12-16, and each upgrade is made one a player wants, a change 
- LN530-holder (to harness, about yard/harness/ledger/rows.json): Row LN530 ("An upgrade is worth choosing over a new card at the point it is offered, which is measured, and a pool whose upgrades are sm
- LN534-holder (to harness, about yard/harness/ledger/rows.json): Row LN534 ("A game's description does not fit everything in: it says one thing a person would say, and a sentence that lists every party
- LN535-holder (to harness, about yard/harness/ledger/rows.json): Row LN535 ("Only Skating's description, on its title, its page and the shelf, is exactly "In the grim darkness of the far future, there 
- LN536-holder (to harness, about yard/harness/ledger/rows.json): Row LN536 ("Every explanation is given on demand: hovering a thing shows its explanation, and a right click while that explanation shows
- LN537-holder (to harness, about yard/harness/ledger/rows.json): Row LN537 ("Inside a held explanation, hovering a rule word opens that word's explanation beside it, nested to a small fixed depth and n
- LN539-holder (to harness, about yard/harness/ledger/rows.json): Row LN539 ("A shop's card removal shows the deck only when it is clicked, and the player can back out of it without removing a card or p
- LN542-holder (to harness, about yard/harness/ledger/rows.json): Row LN542 ("Only Skating has too few cards, which is its main weakness, and its pool is made much larger, with many cards for every kind
- T2-lane-art (to harness, about yard/loops/steps.ts): The gameplay loop runs a game's client tests (loops/steps.ts clientSteps), and only-skating's read its art run from disk: games/only-skating/client
- T2-close-picture (to harness, about yard/packages/core/src/content.ts): A case holds a closing line (CaseDef.told, said in the log) and no closing picture. only-skating's story gives 35 of its 44 figh
- LN545-holder (to harness, about yard/harness/ledger/rows.json): Row LN545 ("Only Skating's first selection of a run offers three artifacts drawn at random, and the player picks one.") waits on gate ch
- T2-client-follows (to harness, about yard/harness/graph.ts): A story stage sent round after the game has a client cannot end. T2 (gameplay lane, no clientFollows in harness/graph.ts) rewrote the bible
- LN558-holder (to harness, about yard/harness/ledger/rows.json): Row LN558 ("Only Skating has too few cards and one mechanic, spin, clearly dominates it, as Her Mark's first pool did.") waits on adviso
- LN560-holder (to harness, about yard/harness/ledger/rows.json): Row LN560 ("A gift as built is solved before it is offered: for a deck that lands a 720 at will it is pure upside to take early, and for
- LN561-holder (to harness, about yard/harness/ledger/rows.json): Row LN561 ("A debt as built never comes due before the boss, because its only earlier trigger, a bail, is always avoidable.") waits on a
- LN562-holder (to harness, about yard/harness/ledger/rows.json): Row LN562 ("A debt cannot be cleared by dragging out a fight against an easy enemy, burning a little health to stack a line until the fe
- LN565-holder (to harness, about yard/harness/ledger/rows.json): Row LN565 ("A gift's power is worth its price to a deck that will have to pay the debt, and a gift is more than the fuel for clearing th
- LN566-holder (to harness, about yard/harness/ledger/rows.json): Row LN566 ("Beating the Bailiff does not simply take the gift away, since that leaves only two sorts of player, the one who clears every
- LN572-holder (to harness, about yard/harness/ledger/rows.json): Row LN572 ("A run does not come down to the one question of whether the deck lands a 720 at will, so a run without it has other ways to 
- LN573-holder (to harness, about yard/harness/ledger/rows.json): Row LN573 ("The gifts are near enough in worth that each is taken by some deck, and none is plainly better than the rest.") waits on adv
- LN574-holder (to harness, about yard/harness/ledger/rows.json): Row LN574 ("The feat that lets a debt go is not also the strongest damage in the game, so a deck that can clear its debts has not thereb
- LN575-holder (to harness, about yard/harness/ledger/rows.json): Row LN575 ("The measuring players find the strong deck a person finds in his first runs, and a game whose players miss it is tuned to th
- LN578-holder (to harness, about yard/harness/ledger/rows.json): Row LN578 ("The intro and the story are liked and stand, and the story is made to hang together where it does not.") waits on advisory c
- T6-look-near (to harness, about yard/tools/art/check/check.ts): LN526 (5) holds a treatment out when its look is nearer another yard game's look than delve's voxel look is to the Beast's. No tool meas
- T6-sandbox-render (to harness, about yard/games/only-skating/look/draft-1/render.ts): LN526 (3, 4) has a Codex agent write a treatment in three.js and a script render it in headless Chromium with soft
- T6-cinema-colours (to harness, about yard/packages/shell/src/cinema/scene.tsx): The shell's 3D stage (packages/shell/src/cinema/scene.tsx, `actor` and `world`) draws parts in colours no style can set:
- LN593-holder (to harness, about yard/harness/ledger/rows.json): Row LN593 ("A control the game counts as offered is one a person can see on the page, and a reading of his play names a choice by the wo
- LN594-holder (to harness, about yard/harness/ledger/rows.json): Row LN594 ("The gods' offer has no Walk on button: an offer not taken is gone once she moves on to the next place, and moving on is how 
- T6-cinema-pose (to harness, about yard/packages/shell/src/cinema/stage.tsx): The shell's 3D stage never tells a game's cast which pose a figure is in. `makeStage` (yard/packages/shell/src/cinema/stage
- T6-cinema-pass (to harness, about yard/packages/shell/src/cinema/scene.tsx): A pass over the frame that a look may give the shell's 3D stage. `world.draw` (yard/packages/shell/src/cinema/scene.tsx) dr
- LN603-holder (to harness, about yard/harness/ledger/rows.json): Row LN603 ("Relics and the gods' gifts are stronger than they are, held against other games' relics, with the Dark God's Wheels and the 
- LN612-holder (to harness, about yard/harness/ledger/rows.json): Row LN612 ("A run can take up to eight blessings of the dark gods, two an act across four acts.") waits on gate check content.owner-numb
- LN617-holder (to harness, about yard/harness/ledger/rows.json): Row LN617 ("A skate area's symbol is the same symbol as its kind of trick, and each kind has one clear symbol everywhere it is shown.") 
- T6-look-paths (to harness, about yard/harness/run/lanes.ts): LN526 (1) says a treatment's code lives under yard/games/only-skating/look/<treatment>/ and is committed, but no lane's paths hold that fol
- T2-fourth-act (to harness, about yard/packages/core/src/content.ts): The story's fourth act (T2 round 4; the owner's LN613, LN614, LN620 to LN622) needs four things of core that it lacks. (1) A fourth
- T2-names-strings (to harness, about yard/harness/checks/research/run.ts): research.names-searched (T2's gate) reads only the `name` and `title` strings of the bible's `story` export (storyNames and na
- T2-seams-safe (to harness, about yard/harness/checks/story/run.ts): story.seams (advisory) reads a pack's seams with no safe place, whatever the pack shows before an act's first fight. yard/packages/l
- T6-kept-result (to harness, about yard/harness/shapes/several.js): A seat of a kept stage cannot hand its reasons to the round's checkpoint. A shape's result carries `shrinks` (yard/harness/shapes/sev
- T3-judge-line (to harness, about yard/packages/core/src/mechanic.ts): only-skating's mechanic (docs/yard/only-skating/mechanic/draft-1.md, the switch's codex arm) meets a new debt in a Bailiff's line 
- T3-arm-read (to harness, about yard/harness/checks/types.ts): only-skating builds two attempts at its mechanic behind one fork, `bargain` (LN636), and the owner keeps both (LN559). A fork's arm sets v
- T3-rest-service (to harness, about yard/packages/core/src/mechanic.ts): The codex arm of only-skating's fork `bargain` (synthesis section 3; promise 49) prices a blessing taken at a Rest in Acts 1 to 
- T3-reward-first (to harness, about yard/packages/core/src/run/rewards.ts): The codex arm of only-skating's fork `bargain` (synthesis section 3) lets her pick a kind of trick each act, and the first ca
- T4-leave-worth-run (to harness, about yard/packages/core/src/mechanic.ts): core HubActs.leave.worth(game, payload) is given no run, so only-skating's dark gods cannot price a blessing for the run poli
- T7-held-tips (to harness, about yard/packages/shell/src/ui/Tip.tsx): LN536 and LN537 (the owner, for every game): a tooltip opened by hovering a thing is held open by a right click until a click outsi
- T7-upgrade-peek (to harness, about yard/packages/shell/src/ui/card/Card.tsx): LN528 (the owner, for every game): wherever a card is offered or chosen, a right click on it (a hold on a phone) shows the
- T7-removal-back (to harness, about yard/packages/core/src/run/fence.ts): LN539 (the owner, for every game): a shop's card removal shows the deck only when it is clicked, and the player can back out of
- T7-terms-names (to harness, about yard/harness/checks/wiki/rule-word.check.ts): wiki.rule-word (harness/checks/wiki/rule-word.check.ts) reads a game's names by packages/wiki/src/said.ts namesOf alone 
- T7-rise-in-place (to harness, about yard/packages/shell/src/game.ts): The shell's arrive beat (packages/shell/src/game.ts Beat 'arrive') brings a figure in only from the left or the right edge. Only S
- T7-covered-words (to harness, about yard/packages/shell/gfx/facts.ts): pnpm gfx counts the words of a page hidden under an opaque scene panel as words at rest, so a scene played over a full run page f
- T7-rarity-phone (to harness, about yard/packages/shell/src/ui/card/rarity.tsx): On a phone the shell's rarity corner on a card (packages/shell/src/ui/card/rarity.tsx RarityCorner, drawn by Card.tsx wh
- T7-drag-refit-thing (to harness, about yard/packages/shell/src/ui/drag.ts): The shell's drag follows a window resize only for a card: ui/drag.ts `resized` re-reads the size of the thing in its place b
- T7-explain-walk-time (to harness, about yard/packages/shell/gfx/input/explain.spec.ts): gfx:input's explain.spec.ts 'every word, thing and card on a fight keeps the rules' runs under Playwright's defa
- T5-land-unnumbered (to harness, about yard/packages/protocol/src/names.ts): The session driver refuses a landing typed by its action's own name when the foe has no board number: with one foe left, 'La
- T5-mend-words (to harness, about yard/packages/core/src/ops/mend.ts): Core's mend text (packages/core/src/ops/mend.ts text) writes an enemy's mend of every foe of a type as 'mends <type name> <amount 
- T5-count-twice-multiplier (to harness, about yard/harness/checks/content/count-twice.check.ts): content.count-twice reads a count that multiplies another as doing that count's job: only-skating's spin
- T7-phone-font-scale (to harness, about yard/packages/shell/gfx/phone.ts): The phone walker reads a word's drawn size as its computed font size times getBoundingClientRect().width / offsetWidth of the 
- T7-phone-scrolled-pictures (to harness, about yard/harness/checks/screen/phone-fits.check.ts): screen.phone-fits reads a picture inside a box that scrolls down (Only Skating's Shop, region:fence, over
- T7-title-settings-phone (to harness, about yard/packages/shell/src/app/Title.tsx): The shell's title settings drawer (frame title-settings) at 932x430 on a phone: its ON and OFF toggles stand past the
- T7-scene-phone (to harness, about yard/packages/shell/src/ui/Frame.tsx): The shell's ScenePanel on a phone at 800x360 and 750x340: a scene's two lines stand in a narrow column beside the picture at th
- T7-story-terms (to harness, about yard/packages/shell/src/ui/Caption.tsx): A scene's spoken lines are drawn with the game's terms marked (packages/shell/src/ui/Caption.tsx draws every line through Wor
- T7-plate-chip-phone (to harness, about yard/packages/shell/src/ui/plate/Plate.tsx): On a phone the shell's Plate pads each status chip to a tap's press area with a negative margin (packages/shell/src/
- T7-scroller-end (to harness, about yard/harness/checks/screen/clipping.check.ts): screen.phone-fits (clipping.check.ts, scrollEdge) counts a box that scrolls as ending inside the window only where som
- T7-intent-page (to harness, about yard/packages/shell/src/ui/plate/IntentChips.tsx): LN496 (every thing on screen with a meaning opens its wiki page on a click): a foe's intent chip opens nothing on a
- T7-blocked-pop (to harness, about yard/packages/shell/src/stage/fx/fx.ts): A hit Block took whole floats '-0' over Scuff (T7 r5 p1 first-timer 15). The shell's fx draws a hit's pop with n = blocked ? 
- T5-lock-race (to harness, about yard/packages/sim/src/soft-lock.ts): fights.every-fight-ends fails only-skating's T5 gate (run/verdicts/T5.json, 2026-12-21, at 6f310b006) on a lost damage race read as
- T5-g1-blind (to harness, about yard/packages/sim/src/task.ts): The greedy player (G1) and the first-time player, whose choices between fights are G1's, draft by the sim's default run table (packages/s
- T5-deck-commit (to harness, about yard/packages/sim/src/run-policy.ts): The measuring player prices a card offer by the card alone, whatever its deck already leads with and however far the run has gon
- T7-pages-at-start (to harness, about yard/packages/shell/src/wiki/pages.ts): LN496: a click on a thing whose page is a foe's, a part's or a card's (e:, r:, c:) opens nothing until the player has held 
- T7-phone-tap-face (to harness, about yard/packages/shell/src/ui/hand.ts): LN4012, L74: on a phone a tap plays a hand card at once, and its face shows only its name and its kind's glyph (its words do n
- T7-aside-timeout (to harness, about yard/packages/shell/gfx/input/phone-play.touch.spec.ts): The phone run's 'a step aside from the map to a page between fights comes back where the run was, by touch 

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T6-belongs-giant (to words, about docs/yard/only-skating/research/belongs/xenos.json): A row in the research's belongs lists for the comic-book green giant: a huge green muscle man with a mop of black
- T7-story-ids (to gameplay, about yard/games/only-skating/mechanics/debt/observe.ts): LN282 (T2 referee finding 8): the identifiers that carry a cast name or a word of the hook and reach past the bible
- T7-cook-name (to words, about docs/yard/only-skating/words/VOICE.md): The voice page names Act 2's boss by his old name: 'Gristle the Cook and the Greedyguts talk about food' (section 'The people'). T
- T7-cold-words (to gameplay, about yard/games/only-skating/mechanics/line/foes.ts): The slice's cold read (words.cold-read-list, run/results/T7/r1/p0/fixer.md) lists words the pack and the bible write,
- T6-belongs-horned (to words, about docs/yard/only-skating/research/belongs/look.json): A row in the research's belongs lists for the animated film's horned dark fairy: a tall thin woman in black, two 
- T4-game-terms (to words, about yard/games/only-skating/wiki/terms.ts): LN496 asks every rule word and every thing on screen with a meaning to show its explanation on hover and open its wiki page on a 
- T4-wiki-gold (to words, about yard/packages/wiki/src/cases.ts): The wiki says one sum of gold for each fight (yard/packages/wiki/src/cases.ts: eco.gold[tier]), but a pack may now draw a fight's gold f
- T7-page-adds (to gameplay, about yard/games/only-skating/bible/story.ts): T3 took two hard fights and a sixteenth party from the story (ask T3-page-adds; mechanic synthesis 2.12), and the slice cannot
- T5-card-ollie-180 (to graphics, about yard/games/only-skating/mechanics/line/cards.ts): A new starter card (LN661, built at T5 r7): Ollie 180, the starter's spin, an Ollie that spins half a turn in th
- T5-card-ollie-flip (to graphics, about yard/games/only-skating/mechanics/line/cards.ts): A new starter card (LN661, built at T5 r7): Ollie Flip, the starter's flip, an Ollie where the board flips once
- T5-card-five-o (to graphics, about yard/games/only-skating/mechanics/line/cards.ts): A new starter card (LN661, built at T5 r7): Five-O, the starter's grind, the back truck alone on the rail (1 energy
- T5-card-nose-grab (to graphics, about yard/games/only-skating/mechanics/line/cards.ts): A new starter card (LN661, built at T5 r7): Nose Grab, the starter's Hands, a hand on the board's nose in the ai
- T5-landing-words (to graphics, about yard/games/only-skating/client/index.tsx): The client's own landing line (client/index.tsx: 'Spin multiplies the points of tricks; plain points add after.') says s
- T5-client-starter (to graphics, about yard/games/only-skating/client/test/beats.test.tsx): Since T5 r7 (LN661, built as LN669 asks) the starter is three Ollies, two Braces, a Boneless and one weak tri
- T5-client-walk (to graphics, about yard/games/only-skating/client/facts.tsx): Since T5 r7 each act's foes are levelled (content/level.ts: health x1.4, x3 and x5.5 by act, hits x1.1, x1.6 and x2, bosse
- T5-story-seams (to graphics, about yard/games/only-skating/bible/story.ts): Three lines the text game played at T5 r7 that answer nothing the player was shown (run/results/T5/r7/p1/triage.md finding 1
- T7-hit-counted (to gameplay, about yard/games/only-skating/mechanics/debt/observe.ts): The Carver's Bailiff's manner is said after a number that already counts it (T7 r5 p1 first-timer 6; B5.29-page-s
- T7-price-words (to gameplay, about yard/games/only-skating/mechanics/line/observe.ts): Three of the line's priced words the T7 r5 p1 lookers held to what the step did (mechanics/line/observe.ts): (1) 
- T7-pack-words (to gameplay, about yard/games/only-skating/content/act1.ts): Words the T7 r5 p1 lookers read cold as no one would say them (B5.21-words), all the pack's or core's: (1) the Pay Wagon's t
- T7-one-way-seen (to gameplay, about yard/packages/core/src/run/days.ts): After the Shop the run walked into a Stash with no map between (T7 r5 p1 first-timer 10): Leave at the Shop opened a 'STASH' pa
- T7-people-pages (to words, about yard/packages/wiki/src/registry.ts): LN496: Velvet and Wheels, drawn at the stash and in the scenes, open no page on a click (T7 r5 p1 looker-rules 1): the wiki's ask.
- T7-foe-pages (to words, about yard/games/only-skating/wiki): LN496: every foe's plate and figure now open its page on a click (client/table.tsx foePage, e:<foe id>; T7 r5 p1), but the built wiki (ask.
- T7-mend-price (to gameplay, about yard/packages/core/src/parts.ts): B5.29-page-says, L74: a mend is priced at the state before her end, so a Wright at full health shows 'Mend 0' and 'Bless the Wheels:
- T7-trooper-trait (to gameplay, about yard/games/only-skating/content/act1.ts): B5.29-page-says: the Trooper's trait reads 'Its hits are 1 more for each other Trooper standing', while its hit counts th
- T7-close-in-zero (to gameplay, about yard/games/only-skating/mechanics/line/observe.ts): B5.21-words: in the Last Park the End turn price says 'End turn: they close in for 0.' and 'they close in for 0
- T7-scene-before-fight (to gameplay, about yard/games/only-skating/content/map.ts): LN578 (the story made to hang together): a row's scene plays as the run comes to that row, after the stop is chosen a
- T7-pack-words-r6 (to gameplay, about yard/games/only-skating/mechanics/line/observe.ts): B5.21-words, words of the pack's a first-timer tripped on (T7 r6 p0 first-timer 14): (1) the Trooper's 'whateve
- T7-rules-order (to words, about yard/packages/wiki/src/registry.ts): The Rules list (the wiki panel's WordsIndex) opens on its narrowest words: Dues and Strongbox come before Spin, Line and Land, beca
