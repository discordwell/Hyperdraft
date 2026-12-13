# delve: waiting

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 2, expected by 2026-12-14T09:22:42.398Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 93.8 of 250 agent-hours planned; 107 model runs (not planned); most: T7 21.9 of 8.9, T3 17.5 of 8.9, T5 12.2 of 8.9, G2 11.3 of 8.9, T4 8.4 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 146 rows; 143 taken, 3 placed, 0 open, 0 red.
Lanes: gameplay held by A3, graphics free, words not made yet, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Done: 58 breaks, 29 caught, 29 missed. M19-M25 survive (look.md printers, orange-split saturation  |
| T2 | done, passed | 3 | again |  |  | - Report written: run/results/T2/r3/p0/synthesis.md. Late notes at the last read: LN1 to LN56. |
| T6 | done, passed | 5 | amend-packet |  |  | - Done. Open: only the two harness asks (T6-screens-strong, T6-built-skip). |
| T3 | done, passed | 6 | revise |  |  |   (every arm), `out/runs`, the routes cache and the batch scripts. |
| T4 | done, passed | 4 | again |  |  | - report written: run/results/T4/r4/p0/verifier.md |
| T5 | done, listed | 10 | look-fix |  |  | - Final late-notes read: LN1..LN110, nothing new. Lane still c50265e35, clean. Scratch copies left i |
| T7 | done, listed | 11 | look-fix |  |  | - 10:55 report written to results/T7/r9/p1/looker-screen.md; server stopped; late notes 114 at last  |
| T8 | done, passed | 3 | following |  |  |  |
| A1 | done, passed | 2 | fix |  |  | - Report written: results/A1/r2/p0/verifier.md. Late notes at last read: 140 rows, last LN162. |
| A2 | done, passed | 1 | first |  |  | - 12:37 done. countsOne shared (forge.ts export, runs.ts import); delve suite 746 pass. Final late-n |
| A3 | running | 1 | first | 11.4 h (over 3 h) |  | - 16:55 ends check stopped after 31 min unread; no process of mine left; lane clean at 8750004aa. Re |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | done, passed | 1 | first |  |  | - Report: run/results/G1/r1/p0/pilot.md. Left: the 20 fights' plates (G3). Asks: G1-story-pictures,  |
| G2 | done, listed | 2 | look-fix |  |  |   none new since the start. |
| G3 | pending | 1 | first |  | needs A4 |  |
| G4 | pending | 1 | first |  | needs G3 |  |
| G5 | done, passed | 1 | first |  |  | - Report written: results/G5/r1/p0/solo.md. Late notes at last read: 146 rows (LN1..LN191), none pla |
| W1 | pending | 1 | first |  | needs A4 |  |
| J1 | pending | 1 | first |  | needs A7, G4, W1 |  |
| J2 | pending | 1 | first |  | needs J1 |  |
| F1 | pending | 1 | first |  | needs J2 |  |
| F2 | pending | 1 | first |  | needs F1 |  |
| F3 | pending | 1 | first |  | needs F2 |  |
| F4 | pending | 1 | first |  | needs F3 |  |
| F5 | pending | 1 | first |  | needs F3 |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |
| F7 | pending | 1 | first |  | needs F6 |  |
| F8 | pending | 1 | first |  | needs F7 |  |

## Open asks: 57 to the harness, 3 a stage must close, 11 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T3-routes-tier (to harness, about yard/packages/discover/src/routes.ts): pnpm discover:routes reads every card at the starter's tier (yard/notes/harness-HJ.md, 'The run's growth'; delve's LN58). Delve
- T5-census-smith (to harness): For LN79's dud census (ask LN79-holder; harness unit HS): on delve the smith cannot be read either way (results/T5/r9/p0/looker-rules.md R5). Its plan with two worked edg
- LN135-holder (to harness, about yard/harness/ledger/rows.json): Row LN135 ("The block world is fun to play as its slice stands, and what makes it so is kept through tuning.") waits on band check balan
- LN136-holder (to harness, about yard/harness/ledger/rows.json): Row LN136 ("Stacking Cairns is too one-dimensional, most of all near the end of a run: the Cairn route is given more than one thing to d
- LN137-holder (to harness, about yard/harness/ledger/rows.json): Row LN137 ("A route that wins by doing one thing again and again is a problem even when it is strong enough: each route gives the player
- LN138-holder (to harness, about yard/harness/ledger/rows.json): Row LN138 ("Temper is far too strong: it makes the Picks and Mattocks the run starts with into win conditions and asks nothing given up,
- LN139-holder (to harness, about yard/harness/ledger/rows.json): Row LN139 ("A card that makes what the starting deck already holds into a win condition asks no sacrifice and is too strong for that rea
- LN140-holder (to harness, about yard/harness/ledger/rows.json): Row LN140 ("Raise the Fold looks very strong to the owner, unplayed, because it makes walls hit while they still defend: its strength is
- LN141-holder (to harness, about yard/harness/ledger/rows.json): Row LN141 ("A card that turns defense into offense while the defense still protects pays twice for one play, and is measured as carefull
- LN146-holder (to harness, about yard/harness/ledger/rows.json): Row LN146 ("Temper's idea is kept: a one-time power-up for the attack cards the run starts with, which the player cannot remove, fits th
- LN147-holder (to harness, about yard/harness/ledger/rows.json): Row LN147 ("Temper and Cairn are priced against each other with the Cairn's place counted: a Cairn's lift is paid for by the place it ke
- A1-loops-blind (to harness, about yard/packages/sim/src/loops.ts): pnpm sim:loops cannot read a game whose turn is one end payload. packages/sim/src/loops.ts counts only `play` actions toward rule 160
- A1-map-module-pay (to harness, about yard/harness/checks/screen/harder-way.check.ts): On a run travelled on a map, screen.harder-way reads a stop's pay from the page's MapStopFacts.pays (a LeadPay) an
- A1-foe-hit-words (to harness, about yard/packages/protocol/src/narrate.ts): Under Words.hits 'reached' (LN120, which delve now states) a hit on a foe that nothing stops is told twice over: packages/pr
- A1-forecast-words (to harness, about yard/packages/players/src/forecast.ts): The text game's forecast ends on ' After it: HP 52/70; foes Starving Wolf 1 16/16.' (packages/players/src/forecast.ts line 
- A1-story-command (to harness, about yard/packages/players/bin/session.ts): The text game's `story` command (packages/players/bin/session.ts cmdStory) reprints only a told story's passages (a pack's to
- A1-text-intro (to harness, about yard/packages/protocol/bin/play.ts): The text game prints no intro: a new run opens on 'Act 1, day 1 (hard). Health 70/70, ...' and then the run's first choice, titled
- A1-forecast-bounds (to harness, about yard/harness/checks/mechanic/contract.check.ts): mechanic.contract's forecast clause (harness/checks/mechanic/contract.check.ts, the `odd` fire test) refuses two 
- A1-route-carry (to harness, about yard/packages/sim/src/policy.ts): On a map run the sim's route policy scores a fight stop by its HP cost and an elite's relic only (packages/sim/src/policy.ts doesFea
- A1-scene-narration (to harness, about yard/packages/protocol/src/text.ts): The text game says a map scene's narration as the hero's speech: packages/protocol/src/text.ts sceneLine names a line marked 
- A1-doc-forge-prop (to harness, about docs/yard/delve/mechanic/synthesis.md): Two sentences of delve's mechanic document no longer say what the game does, and no lane after the theme phase may write do
- A1-fence-one-choice (to harness, about yard/packages/core/src/run/fence.ts): After a buy or a removal that leaves nothing the player can still pay for, core's Fence keeps its page open with one action
- A1-client-follows (to harness, about yard/harness/graph.ts): A gameplay stage that changes what a game's own client reads cannot end: pnpm game at the merged head runs the client's unit tests (ask T5-
- A1-map-marks (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The shell's RunMap (packages/shell/src/ui/RunMap.tsx) draws a stop by its kind's glyph alone, so a game cannot hang its own mark
- A1-says-unclaimed (to harness, about yard/harness/checks/page/says-true.check.ts): page.says-true holds only the claims a page declares, so a page whose controls cost gold or take a card out and decla
- G2-seed (to harness, about yard/packages/shell/src/app/NewRun.tsx): The shell's new run has no seed (screens.json: 'Title and character select', changed: 'New run, continue, Regular or Hard (L50), and
- G2-run-history (to harness, about yard/packages/shell/src/app/Title.tsx): No page shows past runs (screens.json: 'Run history and compendium', ours: 'Every run is recorded (B 5.13) and can be replayed
- G2-device-flags (to harness, about yard/packages/shell/src/game.ts): A game cannot keep anything across runs on a device (screens.json: 'First-time hints', ours: 'Each goes when done and never shows a
- G2-keepsake-leave (to harness, about yard/packages/core/src/run/rewards.ts): A boss's relic choice and a harder fight's cannot be left: the core offers leaveRelic only on a prize's relics (packages/co
- G2-map-key (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The shell's RunMap (packages/shell/src/ui/RunMap.tsx) always draws its key of the kinds under the map (`map-key`, a glyph and a wo
- G2-map-down (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The shell's RunMap lays a map out as a climb: its first row at the foot and its last (the boss) at the top (packages/shell/src/ui
- A3-block-strip (to harness, about yard/packages/core/src/engine/damage.ts): A core verb that takes Guard (Block) off a unit: a foe's (Break Guard: the front foe loses its Guard, then takes M) and Wren
- A3-move-foe (to harness, about yard/packages/core/src/engine/lookup.ts): A core verb that moves a foe in the line: the farthest foe comes to the front (Hook, a one-block answer to a caller at the back
- A3-seeds (to harness, about yard/packages/core/src/content.ts): The run's first choice offers three cards drawn by the run's key from a longer list (delve: three of its six scalers, Drive Home, Raise 
- A3-offer-lean (to harness, about yard/packages/core/src/run/economy.ts): An economy field that makes one card of each fight's offer come from the archetype of the run's first-choice card (B10: a road'
- A3-run-keepsakes (to harness, about yard/packages/core/src/run/economy.ts): Run-level relic hooks that delve's keepsakes need and core's economy does not hold: the first card offer after a harder figh
- A3-relic-words (to harness, about yard/packages/core/src/text/render.ts): A keepsake's words rendered from typed data, as a card's are: a module keepsake (read by its id at a module's point) carries i
- A3-tick-credit (to harness, about yard/packages/core/src/engine/statuses.ts): A damage-over-time tick names its source: core's overTime tick calls loseHp with no `by`, so the routes and strength measu
- A3-fit-partner (to harness, about yard/packages/sim/src/run-policy.ts): The run policy's fit (pnpm sim:fit) weighs each card alone, so a card worth its partner reads as nothing and is never taken (LN1
- G2-narrated-line (to harness, about yard/packages/core/src/content.ts): A fight's opening line cannot be narration. Core content.ts `Line` is a speaker and its words, `Speaker` has no narrator, and St
- A3-bench-keepsakes (to harness, about yard/packages/core/src/run/rewards.ts): A relic hook on a prize stop's cards (core run/rewards.ts prizeCards, map StopDoes prize `cards`), which delve's Keld's be
- A3-guard-stays (to harness, about yard/packages/core/src/engine/turn.ts): A module may keep the player's Block through the next turn's start. Core startPlayerTurn (rule 13) drops Block before any modu
- G2-drawer-inert (to harness, about yard/packages/shell/src/app/App.tsx): The fight stays live under an open drawer: with the deck drawer open, a hand card dragged onto a block is laid and a press on W
- G2-plot-tip (to harness, about yard/packages/shell/src/ui/RunMap.tsx): A press on a stop ahead on the act's map marks it and draws the plotted course between marked stops (RunMap `Stop`), and its tool
- G2-map-key-order (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The map's key changes its order from page to page within one run: 'Fight Bench Trader Hard fight Rest Boss' on day 2, then '
- G2-scene-narrated (to harness, about yard/packages/core/src/content.ts): A line the hero speaks in a row scene is drawn as narration: core marks every hero's line on a scene's panel `narrated` (events
- G2-after-raise (to harness, about yard/packages/core/src/run/days.ts): A run page or the rest's page can become a page with one choice (WORDS.md rule 8; B5.24-harder-shown): arriving at a rest or a ru
- G2-names-art (to harness, about yard/packages/shell/src/ui/card/Card.tsx): With Names on at 1024 by 768 and 1280 by 720 the shell's Card fit squeezes a card's picture to a strip a few pixels high to m
- G2-fence-one-way (to harness, about yard/packages/core/src/run/fence.ts): After the trader's removal, with too little gold for any card she sells, her page offers Leave alone (core run/fence.ts keeps 
- G2-won-reload (to harness, about yard/packages/shell/src/app/store.ts): A reload during a won run's ending loses the ending (G2 r2 looker-first-timer F2): the title then offers New run and Settings an
- G2-tip-escape (to harness, about yard/packages/shell/src/ui/Tip.tsx): After Escape closes the settings drawer, focus goes back to the Settings button, its tooltip opens on that focus and stays after t
- G2-fence-buy (to harness, about yard/packages/core/src/run/fence.ts): After a purchase that leaves the gold short of every other card she sells, with her removal used or out of reach, the trader's pag
- A3-kept-verdict (to harness, about yard/harness/checks/bold/spike-proved.check.ts): bold.spike-proved (bold.self-starting) and bold.far-stronger (bold.does-the-work) fail Struck Lode: a growing spike 
- G5-shell-plays (to harness, about yard/packages/shell/src/game.ts): The shell plays no sound. game.ts declares AudioTable and delve's client fills its `audio` member (games/delve/client/index.tsx: `so
- G5-shell-audio-shape (to harness, about yard/packages/shell/src/game.ts): The shell's AudioTable cannot say what delve's sound needs. (1) `beds` is one bed per kind of page, so a run's pages cannot pl
- G5-shell-credits (to harness, about yard/packages/shell/src/app/Title.tsx): No page of the shell draws credits, so delve's audio credits have nowhere a player reads them. They are made from its beds, 
- G5-bed-build (to harness, about yard/harness/checks/audio/report.check.ts): audio.report measures a game's beds only in a checkout where a seat built them. Delve's are built by `node games/delve/audio

A stage must close (each blocks that stage's end):
- T5-king-idles (to gameplay, for A4): The King still idles (results/T5/r9/p0/looker-rules.md R4; LN74, LN45, LN54): in 100 Hard runs a road for the strong player, Wren loses no health at all in 96 of 9
- A1-bread (to gameplay, for A4, about yard/games/delve/content/map.ts): LN28 asks for food and ore carried between fights; ore is carried (the course's run state), and food is not: the bunk mends healt
- A3-arrivals-long (to gameplay, for A4, about yard/games/delve/mechanics/noise/index.ts): LN30 (LN167: 'LN30's arrivals go to A4 by an ask'): arrivals outgrow long fights once the act's count passes ab

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-temper-counts (to gameplay, about yard/games/delve/mechanics/course/work.ts): The fight page marks which Temper the Work counts (client Scale.counts; 'If two stand, only one counts') and shows the 
- G1-story-pictures (to gameplay, about yard/games/delve/bible/story.ts): The story's picture table is empty ('Rule 9's table waits for G1'). G1 made a picture for every person and kind: Wren char/playe
- G2-house (to gameplay, about yard/games/delve/content/map.ts): The pack has no house to build on (screens.json: 'Rest site', changed: 'Once an act, one thing is built on the house (6.2)'; story synthe
- G2-keepsakes (to gameplay, about yard/games/delve/content/index.ts): The pack holds no keepsakes (content/index.ts relics: {}, eliteRelicOffer 0), while screens.json promises them on four screens: the
- G2-dug-count (to gameplay, about yard/games/delve/mechanics/course/forge.ts): The run's statistics (screens.json: 'Pause and statistics', ours: 'blocks dug, fights, nights held, keepers beaten, the de
- G2-neow-words (to gameplay, about yard/games/delve/bible/screens.json): bible/screens.json's line 'Neow (run start)' says the first morning's choice 'comes after the first night's fight, not before it
- G2-run-counts (to gameplay, about yard/packages/core/src/observe.ts): The observation does not hold the fights won over the run (core observe.ts RunView has no `closed`, while RunState.closed lists ev
- G2-piece-lines (to gameplay, about yard/games/delve/bible/story.ts): The screen list's Event is a pool piece's fight under its opening line (run/results/G2/r1/p0/architect.md decision 4), and a fight'
- G2-piece-narrated (to gameplay, about yard/games/delve/content/told.ts): Once the core can say a line is narration (ask G2-narrated-line), delve's content keeps the story's narration apart from Wren's
- G2-after-scene (to gameplay, about yard/games/delve/content/map.ts): The scene after each act's middle fight draws the scene before it: content/map.ts SCENES builds it with scene(`${mid.key}.after`, a
- G2-opening-colon (to gameplay, about yard/games/delve/content/words.ts): The run's opening title is 'Take one before they reach your door:' (content/words.ts `opening`, held by test/words.test.ts). It
