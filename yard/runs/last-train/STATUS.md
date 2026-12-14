# last-train: waiting

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-13T20:07:54.124Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 13.2 of 250 agent-hours planned; 124 model runs (not planned); most: T1 2.9 of 8.9, T4 2.3 of 8.9, T6 2.3 of 8.9, T5 2.1 of 8.9, T3 2 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 49 rows; 26 taken, 23 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 1 | first |  |  | - Filed ask T1-sources-address (harness). Report written: results/T1/r1/p0/verifier.md. Late notes a |
| T2 | done, passed | 1 | first |  |  | - Late notes read before finishing: LN209 to LN225, 17 rows, unchanged. |
| T6 | done, passed | 1 | first |  |  | - The loop ended by itself: three suites timed out under load, it ran each again alone, all passed;  |
| T3 | done, passed | 1 | first |  |  | - No ask filed by this seat. No owner's number moved; no `run/changes.tsv` row. |
| T4 | done, passed | 1 | first |  |  | - Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 39 rows (unchanged). |
| T5 | gating | 1 | first | 14.1 h | its gate's measures: a job makes them before its checks read them | - 2026-12-14T06:54:18Z Ran the six checks that read no lab file: content.act-seams fails (gate), cou |
| T7 | pending | 1 | first |  | needs T5 |  |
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

## Measures running

- T5's gate's measures (round 1) (process 62045, since 2026-12-14T07:59:12.016Z; its log jobs/T5/r1/gate/b35525f6450d.log)
  no progress file yet

## Open asks: 28 to the harness, 0 a stage must close, 1 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN212-holder (to harness, about yard/harness/ledger/rows.json): Row LN212 ("This game's balance gets more care than a game's usual share, as cards that fire by themselves every turn are hard to balanc
- LN214-holder (to harness, about yard/harness/ledger/rows.json): Row LN214 ("A card in hand is either played as a card or installed in a free carriage of the train, where it stays for the rest of the c
- LN215-holder (to harness, about yard/harness/ledger/rows.json): Row LN215 ("Every installed card activates by itself each turn, in carriage order from the locomotive to the caboose.") waits on gate ch
- LN218-holder (to harness, about yard/harness/ledger/rows.json): Row LN218 ("An installed card no longer comes round in the draw for that combat, so installing builds the engine and thins the deck at o
- LN223-holder (to harness, about yard/harness/ledger/rows.json): Row LN223 ("Now and then a run builds a train so strong that the fight nearly plays itself, and reaching that is what is hard.") waits o
- LN224-holder (to harness, about yard/harness/ledger/rows.json): Row LN224 ("With the engine running the player still has something to decide each turn: cards worth playing by hand, a battlefield that 
- T1-rendered-route (to harness, about docs/yard/last-train/research/look.md): LN221 asks for "a fully rendered side-on locomotive", which reads as painted to a finish or rendered from models (look.md s
- T1-train-growth-reading (to harness, about docs/yard/last-train/research/engine-costs.md): Under LN214 and LN215 any card can be installed and fire every turn for the rest of the combat, so its act gr
- T2-scene-stop (to harness, about yard/packages/core/src/content.ts): A kind of stop that is a scene with one optional step: a picture, a line or two, and a step taken or left that pays at once (scrip,
- T2-herd-count (to harness, about yard/packages/core/src/mechanic.ts): A count across the run that a stop can raise outside a fight, shown on the top bar: last-train's herd aboard (LN213, "pick up damn
- T2-trouble-mark (to harness, about yard/packages/core/src/run/map.ts): A second mark on a fight stop of the map, shown before the stop is chosen: where the fight's trouble comes from (Ahead, Alongside
- T2-away-span (to harness, about yard/packages/lint/src/story/runs.ts): story.pieces-read-as-intended passes a bible in which a person speaks while the story has them away, or before the scene that bri
- T6-train-figure (to harness, about yard/packages/shell/src/stage/actors.ts): The shell stands one player figure with one plate. last-train's player is a train (LN214, LN215, LN219, LN222): the engine 
- T6-moving-ground (to harness, about yard/packages/shell/src/stage/backdrop.ts): The shell's backdrop is one still picture, cover-cropped, and a figure is one picture a pose. last-train's train never s
- T6-train-stage (to harness, about yard/packages/shell/src/stage/director.ts): What the kept style asks of the fight stage, narrowing T6-train-figure (each car as its own figure works today, so no comp
- T3-drawn-this-turn (to harness, about yard/packages/core/src/mechanic.ts): A member called as a card is drawn (cardDrawn, left out of A.2), with the count of cards drawn this turn after its opening dr
- T4-forks-lift (to harness, about yard/harness/jobs/T5.job.ts): harness/jobs/T5.job.ts lists the game's own chunks (last-train's 27 fork arms) before the census chunk that writes <runs>/<game>/lab/lift
- T4-counts-reading (to harness, about yard/harness/checks/content/counts-explained.check.ts): last-train's train declares counts that content.counts-explained cannot read as they stand (T4 r1 unit valu
- T4-fell-to-win (to harness, about yard/packages/core/src/mechanic.ts): last-train's T4 fixer added a member to core: Mechanic.fellToWin(es, s) (packages/core/src/mechanic.ts, read by mechFellToWin), t
- T4-l62-probe-heat (to harness, about yard/harness/checks/mechanic): mechanic.contract's L62 probe plays decks whose defining-module state stays at its start (last-train: decks that make no Heat), so a
- T5-lead-id (to harness, about yard/packages/protocol/src/narrate.ts): The session's narration names a lead by its internal id when the day goes straight to that lead: "New lead: lead_a1_heelers, open 
- T5-standing-word (to harness, about yard/packages/protocol/src/text.ts): The fight screen's piles line says "Standing: N" for cards laid in cars, while the line above says "Beat the 1 standing to win 
- T5-nothing-now-lay (to harness, about yard/packages/protocol/src/text.ts): An intent the session marks as doing nothing now ("“Hook the Back Car: hooks your rear car” does nothing now: it would change
- T5-typed-whistle-name (to harness, about yard/packages/players/src/session.ts): A whistle the player types that is not one of the menu's single lays (two lays, or a lay and a highball) is logged and p
- T5-car-took-words (to harness, about yard/packages/core/src/text/words.ts): When a foe's hit names a car and the car takes what passes Block (last-train's beforeBlock answer), core's hit line reads "T
- T5-cinder-name (to harness, about yard/packages/protocol/src/narrate.ts): The session's narration names a card by its number when the card arrives and leaves inside one step: Cinders a highball threw 
- T5-cause-run-policy (to harness, about yard/harness/checks/content/player-cause.check.ts): content.player-cause reads last-train's measuring player as "trusted" (lab/player-cause.json) because a beam 
- T5-census-partners (to harness, about yard/packages/discover/src/census.ts): The dud census adds each offered card to the bare starter (packages/discover census), so a card meant for a pairing pays as

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T3-act3-marks (to words, about yard/games/last-train/bible/story.ts): Act 3's pool holds one plain fight of each trouble mark outside the cold opens (LN277, T2 referee finding 8), so a train built aga
