# delve: halted

Play now: `pnpm yard play --game delve --build` builds the trunk's client as it stands; no stage has left a copy yet.

Grade so far: not done (held at its gate: a stage's end refused by the machine, not the stage: a loop past its budget on a machine loaded from outside at the bench's cap, or short of memory by its system's own report, or past the forgiven wait for the worker lock, or a lane whose packages do not install, or a process in its lane that no stage started; or a stage's gates that examined nothing, for records the gate could not make for its tree at A3)

HELD: The run of delve holds A3 at its gate and goes on without it: a stage's end refused by the machine, not the stage: a loop past its budget on a machine loaded from outside at the bench's cap, or short of memory by its system's own report, or past the forgiven wait for the worker lock, or a lane whose packages do not install, or a process in its lane that no stage started; or a stage's gates that examined nothing, for records the gate could not make for its tree at A3 round 1. Its gate's measures stopped on a chunk far past its fellows, so no check reads them: sim:cause: 14 of 16 chunks done; STOPPED (lab.chunk-stuck): chunk cause 12 (cause, seeds 1000213 to 1000241) ran 2.1 h, past the hard bound of 115 min. It plays alone with: node packages/discover/bin/chunks.ts one ../../../yard-trunk/yard/runs/delve/lab/player-cause.chunks/mxql6yat-49t6fi.json No fix round is opened, since the work was not at fault. Once the measure is mended, the session reads the gate again: `pnpm yard advance --game delve --regate A3 --why "<what mended the measure>"`.
Stops: 1, 2, 3. Next: stop 2, expected by 2026-12-14T09:22:42.398Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 104.9 of 250 agent-hours planned; 117 model runs (not planned); most: T7 21.9 of 8.9, T3 17.5 of 8.9, A3 12.6 of 8.9, T5 12.2 of 8.9, G2 11.3 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 192 rows; 145 taken, 47 placed, 0 open, 0 red.
Lanes: gameplay held by A3, graphics free, words not made yet, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |
|---|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  |  | - Done: 58 breaks, 29 caught, 29 missed. M19-M25 survive (look.md printers, orange-split saturation  |
| T2 | done, passed | 3 | again |  |  |  | - Report written: run/results/T2/r3/p0/synthesis.md. Late notes at the last read: LN1 to LN56. |
| T6 | done, passed | 5 | amend-packet |  |  |  | - Done. Open: only the two harness asks (T6-screens-strong, T6-built-skip). |
| T3 | done, passed | 6 | revise |  |  |  |   (every arm), `out/runs`, the routes cache and the batch scripts. |
| T4 | done, passed | 4 | again |  |  |  | - report written: run/results/T4/r4/p0/verifier.md |
| T5 | done, listed | 10 | look-fix |  |  |  | - Final late-notes read: LN1..LN110, nothing new. Lane still c50265e35, clean. Scratch copies left i |
| T7 | done, listed | 11 | look-fix |  |  |  | - 10:55 report written to results/T7/r9/p1/looker-screen.md; server stopped; late notes 114 at last  |
| T8 | done, passed | 3 | following |  |  |  |  |
| A1 | done, passed | 2 | fix |  |  |  | - Report written: results/A1/r2/p0/verifier.md. Late notes at last read: 140 rows, last LN162. |
| A2 | done, passed | 1 | first |  |  |  | - 12:37 done. countsOne shared (forge.ts export, runs.ts import); delve suite 746 pass. Final late-n |
| A3 | gating | 1 | first | 108.7 h | a stuck measure: its gate's measure stopped on a chunk far past its fellows |  | - 16:55 ends check stopped after 31 min unread; no process of mine left; lane clean at 8750004aa. Re |
| A4 | pending | 1 | first |  | needs A3 |  |  |
| A5 | pending | 1 | first |  | needs A4 |  |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |  |
| A7 | pending | 1 | first |  | needs A6 |  |  |
| G1 | done, passed | 1 | first |  |  |  | - Report: run/results/G1/r1/p0/pilot.md. Left: the 20 fights' plates (G3). Asks: G1-story-pictures,  |
| G2 | done, listed | 2 | look-fix |  |  |  |   none new since the start. |
| G3 | pending | 1 | first |  | needs A4 |  |  |
| G4 | pending | 1 | first |  | needs G3 |  |  |
| G5 | done, passed | 1 | first |  |  |  | - Report written: results/G5/r1/p0/solo.md. Late notes at last read: 146 rows (LN1..LN191), none pla |
| W1 | pending | 1 | first |  | needs A4 |  |  |
| J1 | pending | 1 | first |  | needs A7, G4, W1 |  |  |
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

- discover:census: 128 of 3920 chunks done; oldest running census 126 (strongest:card:delve_prop, seeds 1000423 to 1000486) for 43.8 h; STOPPED WITHOUT A WORD: process 34178 is gone, last heard 43.3 h ago (lab/census.progress.json)
    a chunk is stuck past 9 min (the fence over 128 finished chunks, Q3 3 min), and stopped past 118 min
    STUCK: chunk census 126 (strongest:card:delve_prop, seeds 1000423 to 1000486) running 43.8 h; it plays alone with: node packages/discover/bin/chunks.ts one ../../../yard-trunk/yard/runs/delve/lab/census.chunks/mxobi3g6-72ixel.json
    STUCK: chunk census 128 (strongest:card:delve_prop, seeds 1000563 to 1000626) running 43.6 h; it plays alone with: node packages/discover/bin/chunks.ts one ../../../yard-trunk/yard/runs/delve/lab/census.chunks/mxobw0kl-037ufj.json
- sim:cause: 14 of 16 chunks done; STOPPED (lab.chunk-stuck): chunk cause 12 (cause, seeds 1000213 to 1000241) ran 2.1 h, past the hard bound of 115 min. It plays alone with: node packages/discover/bin/chunks.ts one ../../../yard-trunk/yard/runs/delve/lab/player-cause.chunks/mxql6yat-49t6fi.json (lab/player-cause.progress.json)

## Open asks: 22 to the harness, 3 a stage must close, 11 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T5-census-smith (to harness): For LN79's dud census (ask LN79-holder; harness unit HS): on delve the smith cannot be read either way (results/T5/r9/p0/looker-rules.md R5). Its plan with two worked edg
- LN136-holder (to harness, about yard/harness/ledger/rows.json): Row LN136 ("Stacking Cairns is too one-dimensional, most of all near the end of a run: the Cairn route is given more than one thing to d
- LN137-holder (to harness, about yard/harness/ledger/rows.json): Row LN137 ("A route that wins by doing one thing again and again is a problem even when it is strong enough: each route gives the player
- LN138-holder (to harness, about yard/harness/ledger/rows.json): Row LN138 ("Temper is far too strong: it makes the Picks and Mattocks the run starts with into win conditions and asks nothing given up,
- LN139-holder (to harness, about yard/harness/ledger/rows.json): Row LN139 ("A card that makes what the starting deck already holds into a win condition asks no sacrifice and is too strong for that rea
- LN140-holder (to harness, about yard/harness/ledger/rows.json): Row LN140 ("Raise the Fold looks very strong to the owner, unplayed, because it makes walls hit while they still defend: its strength is
- LN141-holder (to harness, about yard/harness/ledger/rows.json): Row LN141 ("A card that turns defense into offense while the defense still protects pays twice for one play, and is measured as carefull
- LN146-holder (to harness, about yard/harness/ledger/rows.json): Row LN146 ("Temper's idea is kept: a one-time power-up for the attack cards the run starts with, which the player cannot remove, fits th
- LN147-holder (to harness, about yard/harness/ledger/rows.json): Row LN147 ("Temper and Cairn are priced against each other with the Cairn's place counted: a Cairn's lift is paid for by the place it ke
- G2-seed (to harness, about yard/packages/shell/src/app/NewRun.tsx): The shell's new run has no seed (screens.json: 'Title and character select', changed: 'New run, continue, Regular or Hard (L50), and
- G2-run-history (to harness, about yard/packages/shell/src/app/Title.tsx): No page shows past runs (screens.json: 'Run history and compendium', ours: 'Every run is recorded (B 5.13) and can be replayed
- A3-offer-lean (to harness, about yard/packages/core/src/run/economy.ts): An economy field that makes one card of each fight's offer come from the archetype of the run's first-choice card (B10: a road'
- A3-run-keepsakes (to harness, about yard/packages/core/src/run/economy.ts): Run-level relic hooks that delve's keepsakes need and core's economy does not hold: the first card offer after a harder figh
- A3-fit-partner (to harness, about yard/packages/sim/src/run-policy.ts): The run policy's fit (pnpm sim:fit) weighs each card alone, so a card worth its partner reads as nothing and is never taken (LN1
- A3-bench-keepsakes (to harness, about yard/packages/core/src/run/rewards.ts): A relic hook on a prize stop's cards (core run/rewards.ts prizeCards, map StopDoes prize `cards`), which delve's Keld's be
- G2-names-art (to harness, about yard/packages/shell/src/ui/card/Card.tsx): With Names on at 1024 by 768 and 1280 by 720 the shell's Card fit squeezes a card's picture to a strip a few pixels high to m
- LN237-holder (to harness, about yard/harness/ledger/rows.json): Row LN237 ("A card is added to a pool for how it works with the cards already there, and the harness's players measure that it does.") w
- LN238-holder (to harness, about yard/harness/ledger/rows.json): Row LN238 ("Many of a pool's synergies are left for the player to find, with no keyword or card text that names them.") waits on advisor
- LN295-holder (to harness, about yard/harness/ledger/rows.json): Row LN295 ("Temper, as the three-act game has it, is overpowered, and more so than in the slice he first complained of.") waits on band 
- LN297-holder (to harness, about yard/harness/ledger/rows.json): Row LN297 ("A scaler does not pay for what a deck starts with or would take anyway, such as the starter's attacks and their upgrades: wh
- LN298-holder (to harness, about yard/harness/ledger/rows.json): Row LN298 ("Set a Prop is close to required to win, which he reads as a fault of how the deck scales against the course's width and not 
- A3-scaler-as-run-plays (to harness, about yard/packages/discover/src/routes.ts): The lab reads a scaler in fights whose deck holds none of the run's growth between fights. delve's Temper counts worked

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
