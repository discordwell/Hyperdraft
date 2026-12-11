# delve: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-08T16:15:59.438Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 62.4 of 250 agent-hours planned; 105 model runs (not planned); most: T3 17.5 of 8.9, T7 13.4 of 8.9, T5 12.2 of 8.9, T4 8.4 of 8.9, T6 5.5 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 111 rows; 102 taken, 9 placed, 0 open, 0 red.
Lanes: gameplay free, graphics held by T7, words not made yet, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Done: 58 breaks, 29 caught, 29 missed. M19-M25 survive (look.md printers, orange-split saturation  |
| T2 | done, passed | 3 | again |  |  | - Report written: run/results/T2/r3/p0/synthesis.md. Late notes at the last read: LN1 to LN56. |
| T6 | done, passed | 5 | amend-packet |  |  | - Done. Open: only the two harness asks (T6-screens-strong, T6-built-skip). |
| T3 | done, passed | 6 | revise |  |  |   (every arm), `out/runs`, the routes cache and the batch scripts. |
| T4 | done, passed | 4 | again |  |  | - report written: run/results/T4/r4/p0/verifier.md |
| T5 | done, listed | 10 | look-fix |  |  | - Final late-notes read: LN1..LN110, nothing new. Lane still c50265e35, clean. Scratch copies left i |
| T7 | ready | 9 | following |  |  | - report written: results/T7/r7/p0/looker-screen.md. Final late-notes read: LN1..LN43. No browser or |
| T8 | pending | 3 | following |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8 |  |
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

## Open asks: 30 to the harness, 13 a stage must close, 14 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T3-greedy-turn (to harness, about yard/packages/sim/src/task.ts): The sim's greedy bot (makeBot bot 'greedy', packages/sim/src/task.ts: SearchBot with its greedy flag) plays exactly the rows its searc
- T3-rides-by-damage (to harness, about yard/packages/discover/src/routes.ts): bold.one-route counts a deck as riding an arranged route when it holds the route's scaler and one of its partners (packages
- T3-routes-tier (to harness, about yard/packages/discover/src/routes.ts): pnpm discover:routes reads every card at the starter's tier (yard/notes/harness-HJ.md, 'The run's growth'; delve's LN58). Delve
- T3-wave-leaf (to harness, about yard/packages/sim/src/eval.ts): The searching player's leaf (packages/sim/src/eval.ts: enemyHp and enemyAlive on the foes in the room) makes felling the last foe a loss
- LN73-holder (to harness, about yard/harness/ledger/rows.json): Row LN73 ("The mason's and the smith's routes winning beside Drive Home's answer the ask for more than one way to break the game: rival r
- LN74-holder (to harness, about yard/harness/ledger/rows.json): Row LN74 ("A boss that must act is a boss that threatens the player on his own turns (he starts at once, or gives a short time to set up 
- LN75-holder (to harness, about yard/harness/ledger/rows.json): Row LN75 ("A small deck being stronger than a large one, and a second copy of a card adding less than the first, is how a deckbuilder pla
- LN76-holder (to harness, about yard/harness/ledger/rows.json): Row LN76 ("The research on the reference games reads how they make a growing deck worth building against a thin deck's consistency.") wai
- LN77-holder (to harness, about yard/harness/ledger/rows.json): Row LN77 ("Growing a deck is made worth it by design: the starter's cards are weak basic attacks and blocks that any deck could hold, so 
- LN78-holder (to harness, about yard/harness/ledger/rows.json): Row LN78 ("Light the Room is too weak to be worth taking and is made a card a deck wants.") waits on advisory check content.light-the-roo
- LN79-holder (to harness, about yard/harness/ledger/rows.json): Row LN79 ("No card offered to the player is a dud: a measure adds each offered card to the decks it is meant for and fails the build when
- LN80-holder (to harness, about yard/harness/ledger/rows.json): Row LN80 ("Struck Lode stays as it is: weak in a fight and sound as a source of ore, a card to play when ahead so that cards can be raise
- LN81-holder (to harness, about yard/harness/ledger/rows.json): Row LN81 ("A card that is weak in a fight is sound when it gives the run a resource and is a play for a player who is ahead: a measure of
- LN85-holder (to harness, about yard/harness/ledger/rows.json): Row LN85 ("A card found weak in play or by a measure is data: the card is retuned and the cause of its weakness is found, and the round t
- LN86-holder (to harness, about yard/harness/ledger/rows.json): Row LN86 ("The harness's players play smart, and a finding that a card or a route is weak or strong comes with a theory of why (what it c
- LN87-holder (to harness, about yard/harness/ledger/rows.json): Row LN87 ("Light the Room sometimes did not go away when it should have, which is found and held by a test, and when it works it still do
- LN88-holder (to harness, about yard/harness/ledger/rows.json): Row LN88 ("A card that takes up a place (a slot of the row, the hand or the board) is weighed against what else that place would have hel
- LN89-holder (to harness, about yard/harness/ledger/rows.json): Row LN89 ("The harness's players lay a Cairn in the first place of the row.") waits on advisory check content.cairn-first-census, which n
- LN90-holder (to harness, about yard/harness/ledger/rows.json): Row LN90 ("The harness's players make the play a person sees at once (a card that lifts everything after it goes first), and a measure ta
- T4-routes-copies (to harness, about yard/packages/discover/src/routes.ts): Since d6967fb5f (HP's check) the routes measure takes each partner card once (packages/discover/src/routes.ts measureScalers:
- T5-unless-held (to harness, about yard/packages/core/src/text/render.ts): A move one held piece only partly stops still prints its whole condition clause, so it reads as if the piece stops the whole m
- T5-take-partial (to harness, about yard/packages/protocol/src/narrate.ts): A hit that walls or Guard partly stop opens with the whole hit as if it were taken: delve on Hard, the Great Tor's Batter (ru
- T5-strength-tier (to harness, about yard/packages/discover/bin/strength.ts): bold.far-stronger reads every card at the starter's tier (pnpm discover:strength: 'in the starter as dealt and in random dr
- T5-first-morning (to harness, about yard/packages/core/src/run/rewards.ts): Delve's played game has no first morning (results/T5/r9/p0/looker-first-timer.md F1): the chassis offers no choice before a 
- T5-client-loop (to harness, about yard/loops/game.ts): The gameplay loop never compiles or tests a game's own client (results/T5/r9/p0/looker-screen.md V2): loops/game.ts typechecks packages/client, p
- T5-frames-reload (to harness, about yard/packages/shell/gfx/run.ts): The frames pass blames good frames for one crash (results/T5/r9/p0/looker-screen.md V5): node packages/shell/gfx/run.ts --game delv
- T5-offscreen-marks (to harness, about yard/packages/shell/gfx/facts.ts): The off-window check reads only controls (results/T5/r9/p0/looker-screen.md V6): offScreenProblems walks button, [control] and 
- T5-status-zero (to harness, about yard/packages/protocol/src/narrate.ts): When a status falls to 0 the chassis says 'Lake Eel 1 has no Ravenous.' (results/T5/r9/p0/looker-first-timer.md F9; delve on H
- T5-census-smith (to harness): For LN79's dud census (ask LN79-holder; harness unit HS): on delve the smith cannot be read either way (results/T5/r9/p0/looker-rules.md R5). Its plan with two worked edg
- T5-hidden-incoming (to harness, about yard/packages/protocol/src/text.ts): T5 r10 looker-first-timer F6 (results/T5/r10/p0/looker-first-timer.md, R1[11] to [12]): a foe whose intent is hidden while it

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

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T3-moves-order (to graphics, about yard/games/delve/client/facts.tsx): Rule light.order (docs/yard/delve/mechanic/synthesis.md 2.11, promise 27; LN53): the dark hides a foe's next move and never the o
- T3-lamp-beside (to graphics, about yard/games/delve/client/course.tsx): From round 3 a Lampstone keeps its block only for the Work it is laid in every place, then stands beside the course and still li
- T4-drive-op (to graphics, about yard/games/delve/client/table.tsx): Drive Home's course operation is renamed and its rule changed in T4 round 3 (synthesis 2.4, 6.1, promise 25; T3 round 4, LN44, LN62)
- T4-pack-names (to graphics, about yard/games/delve/client/grid.tsx): The probe pack's names are this world's from T4 round 3 (synthesis 16.1 item 1; story section 12; LN48, LN50); keys and ids are unc
- T4-tier-names (to graphics, about yard/games/delve/client/index.tsx): The tiers' names are this world's from T4 round 3 (mechanics/types.ts TIER_NAMES: wood, stone, bluesilver, lake-iron, roots-metal;
- T5-alone-line (to graphics, about yard/games/delve/client/course.tsx): The course's `alone` event now carries in n the count of cards to the card's right, none of which it changes (0 when nothing is t
- T5-ring-half (to graphics, about yard/games/delve/client/course.tsx): Under the open fork's variant ring-and-a-half a spike's ring is one and a half noise (tuning.mech.noise.ring 15, unit 10). The noi
- T4-road-ops (to graphics, about yard/games/delve/client/table.tsx): The three roads' scalers change shape in T4 round 4 (synthesis 6.1, round 5 and 6 tables; mechanics/types.ts CourseOp): Drive Home's
- T4-beside (to graphics, about yard/games/delve/client/course.tsx): From T4 round 4 Temper and Light the Room, like the Lampstone, keep their block only for the Work they are set and then stand beside 
- T5-lightroom-leaves (to graphics, about yard/games/delve/client/course.tsx): Since T5 r8 (results/T5/r8/p1/fixer.md, finding F2; LN88, LN102) Light the Room holds its block only for the Work it is set
- T5-frames-starter (to graphics, about yard/games/delve/client/facts.tsx): The client's frame script and tests pin T5 r2's starter (results/T5/r9/p0/looker-screen.md V1): since LN109 (T5 r8) the starte
- T5-beside-marks (to graphics, about yard/games/delve/client/table.tsx): Things beside the course are drawn as one card firing three times, off the window (results/T5/r9/p0/looker-screen.md V4; ask T4-
- T5-loosed-beat (to graphics, about yard/games/delve/client/beats.tsx): The course's event 'loosed' (T5 r8 F4: Struck Lode shakes n ore loose as it fires, before its ring; mechanics/types.ts COURSE_EVE
- T5-fold-chip (to graphics, about yard/games/delve/client/course.tsx): T5 r10 looker-screen S1 (results/T5/r10/p0/looker-screen.md; LN111): on the fight page a standing Raise the Fold wears a spike chi
