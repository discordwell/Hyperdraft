# last-train: waiting

Play now: `pnpm yard play --game last-train` serves the copy registered from be02a0de1cded5aa2fac9960b0d1cc4a3671da22 (be02a0de1cde), of 2026-12-15, 12 hours old; the trunk holds no client now.

Grade so far: not done (held at its gate: a stage's end refused by the machine, not the stage: a loop past its budget on a machine loaded from outside at the bench's cap, or short of memory by its system's own report, or past the forgiven wait for the worker lock, or a lane whose packages do not install, or a process in its lane that no stage started; or a stage's gates that examined nothing, for records the gate could not make for its tree at T5)

HELD: The run of last-train holds T5 at its gate and goes on without it: a stage's end refused by the machine, not the stage: a loop past its budget on a machine loaded from outside at the bench's cap, or short of memory by its system's own report, or past the forgiven wait for the worker lock, or a lane whose packages do not install, or a process in its lane that no stage started; or a stage's gates that examined nothing, for records the gate could not make for its tree at T5 round 2. Its gate's measures were not made: its job ended with no result 2 times (its log: yard/runs/last-train/jobs/T5/r2/gate/1b0103571953.log; it ends:   wall budget 12.4 h a start (2 times the estimate here, at least 0.5 h) /   done 3 of 8 chunks at 7918 thread-seconds a chunk, measured; left 5: 11.0 thread-hours, about 2.7 h /   disk: the output left: 31 MB and the floor of 5.0 GiB need 5.0 GiB; this volume has 76.5 GiB free). No check makes them in line, and no fix round is opened, since the gate has read nothing. Still moving: T7. Once the measure is mended, the session starts its job again: `pnpm yard advance --game last-train --regate T5 --why "<what mended the measure>"`.
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-13T20:07:54.124Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 25.9 of 250 agent-hours planned; 124 model runs (not planned); most: T7 9.5 of 8.9, T5 5.4 of 8.9, T1 2.9 of 8.9, T4 2.3 of 8.9, T6 2.3 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 58 rows; 54 taken, 4 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics held by T7, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |
|---|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |  |
| T1 | done, passed | 1 | first |  |  |  | - Filed ask T1-sources-address (harness). Report written: results/T1/r1/p0/verifier.md. Late notes a |
| T2 | done, passed | 1 | first |  |  |  | - Late notes read before finishing: LN209 to LN225, 17 rows, unchanged. |
| T6 | done, passed | 1 | first |  |  |  | - The loop ended by itself: three suites timed out under load, it ran each again alone, all passed;  |
| T3 | done, passed | 1 | first |  |  |  | - No ask filed by this seat. No owner's number moved; no `run/changes.tsv` row. |
| T4 | done, passed | 1 | first |  |  |  | - Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 39 rows (unchanged). |
| T5 | gating | 2 | fix | 15.7 h | its gate's measures failed: their job ended with no result on every start, and no check makes them in line |  | - Report filled in. Late notes at last read: 56 rows, unchanged. |
| T7 | running | 1 | first | 15.7 h (over 3 h) |  |  | - Filed ask T7-tab-commit (harness). Report written: run/results/T7/r1/p1/looker-screen.md. Late not |
| T8 | pending | 1 | first |  | needs T7 |  |  |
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

- discover:census: 126 of 1200 chunks done (111 from the cache); oldest running census 14 (strongest:card:dead_mans_switch, seeds 1000353 to 1000416) for 97 min; STOPPED WITHOUT A WORD: process 58501 is gone, last heard 91 min ago (lab/census.progress.json)
    a chunk is stuck past 44 min (the fence over 15 finished chunks, Q3 15 min), and stopped past 4.8 h

## Open asks: 23 to the harness, 0 a stage must close, 10 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN223-holder (to harness, about yard/harness/ledger/rows.json): Row LN223 ("Now and then a run builds a train so strong that the fight nearly plays itself, and reaching that is what is hard.") waits o
- LN224-holder (to harness, about yard/harness/ledger/rows.json): Row LN224 ("With the engine running the player still has something to decide each turn: cards worth playing by hand, a battlefield that 
- T1-rendered-route (to harness, about docs/yard/last-train/research/look.md): LN221 asks for "a fully rendered side-on locomotive", which reads as painted to a finish or rendered from models (look.md s
- T1-train-growth-reading (to harness, about docs/yard/last-train/research/engine-costs.md): Under LN214 and LN215 any card can be installed and fire every turn for the rest of the combat, so its act gr
- T2-scene-stop (to harness, about yard/packages/core/src/content.ts): A kind of stop that is a scene with one optional step: a picture, a line or two, and a step taken or left that pays at once (scrip,
- T2-herd-count (to harness, about yard/packages/core/src/mechanic.ts): A count across the run that a stop can raise outside a fight, shown on the top bar: last-train's herd aboard (LN213, "pick up damn
- T2-trouble-mark (to harness, about yard/packages/core/src/run/map.ts): A second mark on a fight stop of the map, shown before the stop is chosen: where the fight's trouble comes from (Ahead, Alongside
- T6-moving-ground (to harness, about yard/packages/shell/src/stage/backdrop.ts): The shell's backdrop is one still picture, cover-cropped, and a figure is one picture a pose. last-train's train never s
- T6-train-stage (to harness, about yard/packages/shell/src/stage/director.ts): What the kept style asks of the fight stage, narrowing T6-train-figure (each car as its own figure works today, so no comp
- LN382-holder (to harness, about yard/harness/ledger/rows.json): Row LN382 ("A game reaches a playable build quickly and is improved from there by fix rounds on the playable game; rounds of gating and 
- T7-early-shut-words (to harness, about yard/packages/core/src/observe.ts): The board's reason the stops are shut today (core observe.ts offDutyNotText, BoardView.offDutyNot) is a fixed English sentenc
- T7-early-hero-entry (to harness, about yard/packages/shell/gfx/input/start.spec.ts): The input spec start.spec.ts holds 'the hero comes in from the left' at light and lively motion. The shell's direct
- T7-early-chip-text (to harness, about yard/packages/shell/gfx/input/wide-card.spec.ts): The input spec wide-card.spec.ts reads `.card-text` of every element with data-card-uid and throws (null.getBoun
- T7-early-ahead-days (to harness, about yard/packages/core/src/observe.ts): On the lead board the chart can draw only the days whose fight the rules fix (core observe.ts `aheadView`: midpoint, harder, 
- T7-early-intro-money (to harness, about yard/packages/shell/src/app/Intro.tsx): The run's introduction is drawn over the whole page (packages/shell/src/app/Intro.tsx, a game with no frame: inset 0 on 
- T7-early-lead-name (to harness, about yard/packages/protocol/src/narrate.ts): The run's narration said 'New lead: lead_a1_rustlers, open until day 5.' on the step that left the engine shed on day 3 of
- T7-early-seam-key (to harness, about yard/packages/protocol/src/narrate.ts): At an act seam the run's narration says the panel's key to the screen reader: '[scene/a1-close] The Devil Himself: ...' and
- T7-sample-reach (to harness, about yard/packages/shell/node/stage-sample.ts): `node packages/shell/bin/stage-sample.ts --game last-train` tries only the first fight's actions (node/stage-sample.ts), a
- T7-name-slack (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's Card and the facts walker disagree on when a hand card's name is cut, as beast's open ask T7-name-slack says. Me
- T7-handoff-card-words (to harness, about yard/tools/art/handoff.ts): pnpm art:handoff reads a card's words only from art/subjects/cards.json, and lists 'Its words changed' by a key's subject alone. la
- T7-case-plates (to harness, about art-runs/yard-last-train/style/night-line/compose/plates.py): The art tool does not put a place's horizon on a given row nor draw its roadbed and rail (T6 referee fin
- T7-play-named (to harness, about yard/harness/cmd/advance.ts): Row LN386 asks that a game's last playable build is kept, served and named as how to play it until a newer one replaces it. last-train's 
- T7-tab-commit (to harness, about yard/packages/shell/src/app/variant.ts): The browser tab of a shell game reads its build's commit: Last Train's served build shows 'Last Train · a7c251fd-dirty' (T7 r1

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T3-act3-marks (to words, about yard/games/last-train/bible/story.ts): Act 3's pool holds one plain fight of each trouble mark outside the cold opens (LN277, T2 referee finding 8), so a train built aga
- T7-early-named (to gameplay, about yard/games/last-train/mechanics/train/words.ts): The packet brackets in lemon each car a foe's intent names, and the observation does not say which they are (`turn.n
- T7-early-highball-words (to gameplay, about yard/games/last-train/mechanics/train/words.ts): Open Her Up's Play face says 'Highball now: the whole train runs again and clears the Drag', but its highba
- T7-early-rod-ends (to gameplay, about yard/games/last-train/mechanics/train/cards.ts): Coupling Rod's Coupled face is the owner's words, 'Swap two carriages. Activate both.' (promise 14), and its rule
- T7-car-words (to gameplay, about yard/games/last-train/mechanics/train/words.ts): The early slice (branch last-train-early-slice, commit 8134389e3, LN387) mended a car's words where it stands in the t
- T7-ear-tag-words (to gameplay, about yard/games/last-train/content/index.ts): The early slice (commit 8134389e3, LN387) worded Hard's junk card in the pack, which the slice's lane may not write: conte
- T7-voice-names (to words, about docs/yard/last-train/words/VOICE.md): The voice page's examples name two words the slice's story unit changed in bible/story.ts (LN276, T2 referee findings 4 and 7): th
- T7-scene-days (to gameplay, about yard/games/last-train/content/index.ts): The story's scenes between fights never reach the screen (T7 r1 verifier finding 1): the content declares no scene the run pl
- T7-cold-words (to gameplay, about yard/games/last-train/mechanics/train/payload.ts): The slice's cold read (words.cold-read-list, run at T7 r1) found lines that do not read cold in words the train mod
- T7-expert-loses (to gameplay, about yard/games/last-train/content/index.ts): Tuning data for T5 (T7 r1 verifier finding 8): on the trunk's T4 rules the sim's expert on Regular, seeds 1 to 20 (play.spe
