# delve: waiting

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-08T16:15:59.438Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 52.8 of 250 agent-hours planned; 105 model runs (not planned); most: T3 15.5 of 8.9, T7 13.4 of 8.9, T5 7 of 8.9, T4 6 of 8.9, T6 5.5 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 71 rows; 65 taken, 6 placed, 0 open, 0 red.
Lanes: gameplay held by T3, graphics not made yet, words not made yet, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Done: 58 breaks, 29 caught, 29 missed. M19-M25 survive (look.md printers, orange-split saturation  |
| T2 | done, passed | 3 | again |  |  | - Report written: run/results/T2/r3/p0/synthesis.md. Late notes at the last read: LN1 to LN56. |
| T6 | done, passed | 5 | amend-packet |  |  | - Done. Open: only the two harness asks (T6-screens-strong, T6-built-skip). |
| T3 | gating | 5 | again | 4.4 h | the session's judgment of its gate (no check is registered) | - DONE. Document: lane docs/yard/delve/mechanic/synthesis.md and synthesis/r5/ (uncommitted). Report |
| T4 | pending | 4 | again |  | needs T3 | - Report written: run/results/T4/r3/p0/verifier.md. Late notes at last read: LN1..LN69. Lane untouch |
| T5 | pending | 8 | again |  | needs T4 | - Report written. Late notes re-read before finishing: LN1..LN70, none new. Done. |
| T7 | pending | 9 | following |  | needs T5 | - report written: results/T7/r7/p0/looker-screen.md. Final late-notes read: LN1..LN43. No browser or |
| T8 | pending | 3 | following |  | needs T7 |  |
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

## Open asks: 8 to the harness, 7 a stage must close, 8 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T5-chassis-words-r6 (to harness, about yard/packages/protocol/src/narrate.ts): Two chassis lines a first-timer met on delve's text screen on Hard (results/T5/r6/p1/player-first-timer-b.md, run seed 10
- LN70-holder (to harness, about yard/harness/ledger/rows.json): Row LN70 ("A harness check finds any one ability that is much more powerful than the game's other abilities, a starter's card included, a
- T5-moves-first-turn (to harness, about yard/packages/protocol/src/text.ts): On a fight's first turn, a foe whose intent is unread and whose moves repeat opens on the first of them (delve rule light.or
- T3-lock-sandbox (to harness, about yard/packages/lock/src/index.ts): Inside a codex exec sandbox (workspace-write) sysctl is not permitted, so the worker lock's machineSlots() falls back to every core
- T3-filler-partners (to harness, about yard/packages/discover/src/routes.ts): The routes measure's filler (packages/discover/src/routes.ts measureScalers: the pool's cards that are not scalers) holds e
- T3-greedy-turn (to harness, about yard/packages/sim/src/task.ts): The sim's greedy bot (makeBot bot 'greedy', packages/sim/src/task.ts: SearchBot with its greedy flag) plays exactly the rows its searc
- T3-rides-by-damage (to harness, about yard/packages/discover/src/routes.ts): bold.one-route counts a deck as riding an arranged route when it holds the route's scaler and one of its partners (packages
- T3-routes-tier (to harness, about yard/packages/discover/src/routes.ts): pnpm discover:routes reads every card at the starter's tier (yard/notes/harness-HJ.md, 'The run's growth'; delve's LN58). Delve

A stage must close (each blocks that stage's end):
- T7-variant-titles (to gameplay, for A1, about yard/games/delve/variants): Delve's variants are titled 'As decided' and 'Ring and a half' (games/delve/variants/), workshop words a player meets on the p
- T7-prop-on-fell (to gameplay, for A1, about yard/games/delve/content/kit.ts): The Ice Cave's way in offered Set a Prop as a reward, and with it the Fell's course became five blocks (results/T7/r2/p0/l
- T7-lamp-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Lampstone's and Light the Room's text promise a lost move with no condition: 'On the Fell, a night thing in t
- T7-spike-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The spike cards' texts are chains of clauses around 'its number', which no card shows as a thing: Struck Lode 'I
- T7-dig-words (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Pick's and the Mattock's text say 'Laid on the seam's face, it digs N ore instead' with no condition; in the S
- T7-lamp-place (to gameplay, for A1, about yard/games/delve/mechanics/course/words.ts): The Lampstone's text names 'the Fell' in the first hand, before any page has shown that name (results/T7/r5/p0/lo
- T7-forge-one-piece (to gameplay, for A1, about yard/games/delve/mechanics/course/forge.ts): The forge raises a second card in the same visit: on Hard after Three Wolves, with 8 bluesilver ore, Dryston

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-wall-mend-words (to gameplay, about yard/games/delve/mechanics/course/words.ts): A wall's card words say it mends once a Work, and it mends at every fire after the one that builds it, in the same W
- T3-moves-order (to graphics, about yard/games/delve/client/facts.tsx): Rule light.order (docs/yard/delve/mechanic/synthesis.md 2.11, promise 27; LN53): the dark hides a foe's next move and never the o
- T3-lamp-beside (to graphics, about yard/games/delve/client/course.tsx): From round 3 a Lampstone keeps its block only for the Work it is laid in every place, then stands beside the course and still li
- T4-drive-op (to graphics, about yard/games/delve/client/table.tsx): Drive Home's course operation is renamed and its rule changed in T4 round 3 (synthesis 2.4, 6.1, promise 25; T3 round 4, LN44, LN62)
- T4-pack-names (to graphics, about yard/games/delve/client/grid.tsx): The probe pack's names are this world's from T4 round 3 (synthesis 16.1 item 1; story section 12; LN48, LN50); keys and ids are unc
- T4-tier-names (to graphics, about yard/games/delve/client/index.tsx): The tiers' names are this world's from T4 round 3 (mechanics/types.ts TIER_NAMES: wood, stone, bluesilver, lake-iron, roots-metal;
- T5-alone-line (to graphics, about yard/games/delve/client/course.tsx): The course's `alone` event now carries in n the count of cards to the card's right, none of which it changes (0 when nothing is t
- T5-ring-half (to graphics, about yard/games/delve/client/course.tsx): Under the open fork's variant ring-and-a-half a spike's ring is one and a half noise (tuning.mech.noise.ring 15, unit 10). The noi
