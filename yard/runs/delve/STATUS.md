# delve: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 2, expected by 2026-12-14T09:22:42.398Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 70.9 of 250 agent-hours planned; 105 model runs (not planned); most: T7 21.9 of 8.9, T3 17.5 of 8.9, T5 12.2 of 8.9, T4 8.4 of 8.9, T6 5.5 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 131 rows; 110 taken, 20 placed, 1 open, 0 red.
Lanes: gameplay held by A1, graphics held by G1, words not made yet, harness not made yet.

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
| A1 | running | 1 | first |  |  |  |
| A2 | pending | 1 | first |  | needs A1 |  |
| A3 | pending | 1 | first |  | needs A2 |  |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | ready | 1 | first |  |  |  |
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

## Open asks: 27 to the harness, 18 a stage must close, 2 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T3-routes-tier (to harness, about yard/packages/discover/src/routes.ts): pnpm discover:routes reads every card at the starter's tier (yard/notes/harness-HJ.md, 'The run's growth'; delve's LN58). Delve
- T3-wave-leaf (to harness, about yard/packages/sim/src/eval.ts): The searching player's leaf (packages/sim/src/eval.ts: enemyHp and enemyAlive on the foes in the room) makes felling the last foe a loss
- T5-unless-held (to harness, about yard/packages/core/src/text/render.ts): A move one held piece only partly stops still prints its whole condition clause, so it reads as if the piece stops the whole m
- T5-census-smith (to harness): For LN79's dud census (ask LN79-holder; harness unit HS): on delve the smith cannot be read either way (results/T5/r9/p0/looker-rules.md R5). Its plan with two worked edg
- T7-browser-slot (to harness, about yard/packages/lock/src/index.ts): slots.browsers (harness/targets.ts, 1 browser job at a time, 'held by the slot file') has no holder in code: packages/lock pools si
- T7-cold-read-seat-2 (to harness, about yard/harness/readers/words.ts): The cold read seats one reader on delve again, so it asks no line (node harness/readers/stage.ts --game delve --question words at
- T7-tip-every-control (to harness, about yard/harness/checks/screen/): No screen check reads whether a control anchors a tooltip, though the slice's text asks for 'a tooltip on everything' (T7 r9 verif
- T7-tip-press (to harness, about yard/packages/shell/src/ui/Tip.tsx): The shell's tooltip stays open through a Work's whole replay when the player presses Work and does not move the mouse (results/T7/r
- T7-rest-bare (to harness, about yard/packages/shell/src/ui/presence.ts): Foes that walk to new places stand bare at rest for about 0.2 s (results/T7/r9/p1/looker-screen.md finding 5; B5.13-resize; ask
- T7-tip-shell-more (to harness, about yard/packages/shell/src/app/Intro.tsx): More shell controls with no tooltip, beyond the title's and the new-run page's that ask T7-tip-every-control names (results
- T7-card-words-budget (to harness, about yard/harness/targets.ts): No target holds a card's words to a budget (results/T7/r9/p1/looker-first-timer.md F5): delve's long cards grew from 50 to 60 words to
- T7-plate-tip (to harness, about yard/packages/shell/src/ui/plate/Plate.tsx): The shell's Plate fixes its tooltip's line to 'Health N of M.' (packages/shell/src/ui/plate/Plate.tsx), so a game cannot sa
- T7-names-width (to harness, about yard/packages/shell/src/ui/card/Card.tsx): With Names on, a card face's words that run past its edge pass as fitting (results/T7/r9/p1/looker-screen.md finding 4; L14
- T7-input-port (to harness, about yard/packages/shell/gfx/input/contract.spec.ts): The input loop fails a spec when another program holds one of its fixed ports (T7 r9 p1 fixer, pnpm gfx:input --game d
- T7-forced-day (to harness, about yard/packages/core/src/run/days.ts): The core's board lists one way on and nothing else on a day it forces (packages/core/src/run/days.ts dayActions: mustFollow return
- T7-pay-order (to harness, about yard/harness/checks/screen/harder-way.check.ts): T7's gate reads a property of the content that no stage before T7 is held to: screen.harder-way (stages T7, G2, G4, J1,
- T7-map-gate-zero (to harness, about yard/harness/checks/screen/map-shows-ahead.check.ts): screen.map-shows-ahead and screen.scene-shown pass on 'examined 0' for a game whose run page offers ways on a 
- T7-names-fit-room (to harness, about yard/packages/shell/src/ui/card/Card.tsx): With Names on, a card face whose marks' names need more lines than its text box holds does not fit at 1024 by 768 and 12
- T7-shrink-early (to harness, about yard/harness/run/guard.ts): The shrink rule (guard.ts diff.shrink, P11) is read only at a stage's end, after every other gate check passes, and no brief tells a unit
- T8-play-sparse (to harness, about yard/harness/cmd/play.ts): The theme page's play command (`pnpm yard play --game delve`) cannot run from the trunk's checkout: the checkout's cones hold no art run, d
- LN135-holder (to harness, about yard/harness/ledger/rows.json): Row LN135 ("The block world is fun to play as its slice stands, and what makes it so is kept through tuning.") waits on band check balan
- LN136-holder (to harness, about yard/harness/ledger/rows.json): Row LN136 ("Stacking Cairns is too one-dimensional, most of all near the end of a run: the Cairn route is given more than one thing to d
- LN137-holder (to harness, about yard/harness/ledger/rows.json): Row LN137 ("A route that wins by doing one thing again and again is a problem even when it is strong enough: each route gives the player
- LN138-holder (to harness, about yard/harness/ledger/rows.json): Row LN138 ("Temper is far too strong: it makes the Picks and Mattocks the run starts with into win conditions and asks nothing given up,
- LN139-holder (to harness, about yard/harness/ledger/rows.json): Row LN139 ("A card that makes what the starting deck already holds into a win condition asks no sacrifice and is too strong for that rea
- LN140-holder (to harness, about yard/harness/ledger/rows.json): Row LN140 ("Raise the Fold looks very strong to the owner, unplayed, because it makes walls hit while they still defend: its strength is
- LN141-holder (to harness, about yard/harness/ledger/rows.json): Row LN141 ("A card that turns defense into offense while the defense still protects pays twice for one play, and is measured as carefull

A stage must close (each blocks that stage's end):
- T7-variant-titles (to gameplay, for A1, about yard/games/delve/variants): Delve's variants are titled 'As decided' and 'Ring and a half' (games/delve/variants/), workshop words a player meets on the p
- T7-prop-on-fell (to gameplay, for A1, about yard/games/delve/content/kit.ts): The Ice Cave's way in offered Set a Prop as a reward, and with it the Fell's course became five blocks (results/T7/r2/p0/l
- T7-lamp-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Lampstone's and Light the Room's text promise a lost move with no condition: 'On the Fell, a night thing in t
- T7-dig-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Pick's and the Mattock's text say 'Laid on the seam's face, it digs N ore instead' with no condition; in the S
- T7-lamp-place (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Lampstone's text names 'the Fell' in the first hand, before any page has shown that name (results/T7/r5/p0/lo
- T7-forge-one-piece (to gameplay, for A1, about yard/games/delve/mechanics/course/forge.ts): The forge raises a second card in the same visit: on Hard after Three Wolves, with 8 bluesilver ore, Dryston
- T5-king-idles (to gameplay, for A4): The King still idles (results/T5/r9/p0/looker-rules.md R4; LN74, LN45, LN54): in 100 Hard runs a road for the strong player, Wren loses no health at all in 96 of 9
- T5-pool-copies (to gameplay, for A3, about yard/games/delve/mechanics/course/kinds.ts): A third of the reward offers are copies of LN109's plain starter (results/T5/r9/p0/looker-first-timer.md F4): ov
- T5-first-minute (to gameplay, for A3, about yard/games/delve/test/helpers/first-minute.ts): LN110: the first minute's two lines (LN30, LN65; fork fell-turn's runner, as decided, the reference player) 
- T5-smith-forge (to gameplay, for A2, about yard/games/delve/mechanics/course/tuning.ts): LN110: promise 34 fails for the smith, which wins more Hard runs with no card taken than with any. On the lane 
- T5-lightroom-want (to gameplay, for A3, about yard/games/delve/mechanics/course/kinds.ts): LN110: Light the Room's reading, for the pool's tuning (LN78, LN83, LN102). On the lane at T5 r9 (results/T5/
- T5-p34-kind (to gameplay, for A3, about yard/games/delve/bible/plan.ts): T5 r10 looker-rules R2 (results/T5/r10/p0/looker-rules.md; LN84, LN110, LN75, LN77, LN93): promise 34's words, 'a deck that tak
- T5-forge-fold (to gameplay, for A2, about yard/games/delve/players/forks.ts): T5 r10 (LN111; looker-rules R1): the forks' run player raises a Fold that does not count. FORGE_MASON puts 'fold' first an
- T7-act-seam (to gameplay, for A1, about yard/games/delve/content/index.ts): The act seam is played by the engine and drawn by nobody (results/T7/r9/p1/looker-rules.md finding 3; LN47, B5.14-scene-show
- T7-boss-opening (to gameplay, for A1, about yard/games/delve/content/fights.ts): A boss fight opens with no line of its own (results/T7/r9/p1/looker-rules.md finding 4; LN46: 'the boss's day goes stra
- T7-map-ahead (to gameplay, for A1, about yard/games/delve/content/index.ts): The run page shows only the row being dug, so no route through an act can be planned (results/T7/r9/p1/looker-first-timer.m
- T7-refusal-fit (to gameplay, for A1, about yard/games/delve/mechanics/course/data.ts): A refused lay advises a lay that does not fit (results/T7/r9/p1/looker-rules.md finding 7; B5.21-words, LN31 (3))
- T7-card-words-long (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The long cards' words are paragraphs a newcomer must judge in one look (results/T7/r9/p1/looker-first-timer.

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-temper-counts (to gameplay, about yard/games/delve/mechanics/course/work.ts): The fight page marks which Temper the Work counts (client Scale.counts; 'If two stand, only one counts') and shows the 
- T7-width-opening (to gameplay, about yard/games/delve/mechanics/course/words.ts): page.look-alike (advisory at T7 since harness unit HS) reads 187 look-alike pairs on delve: every card's words open 'W
