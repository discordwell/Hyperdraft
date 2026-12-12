# Harness unit HU, builder B: the content a screen reads, held where it can be mended

The goal: a game the harness builds must reach its screen stage with what the screens read of its content and rules
already right, so the slice never fails on work no lane of it can do (the second game's T7 took eleven rounds, two of
them on a harder fight's pay and a forced day's one way). Branch `yard-hu-b`, from the trunk at HT's merge. The
progress log, each theory beside its run: `yard/notes/harness-HU-b.notes.md`. Scratch: `yard-hu-scratch/b/tools/`.

## What was built, item by item

| Item | What | Commits |
|---|---|---|
| 1 | `fights.harder-pays` held at T5 as well as A4 and F1. `content.board-ways` (gate: T4, T5, A1, A4, F1, F6): whole runs walked through the engine with no page; a board day with one way and nothing else fails, and a harder fight no board offers beside a plain one fails. `content.card-words` (band, target `cards.words`, 40 words). `content.map-made` fails a map kind with no word. `content.act-seams` (gate: T5, A4, F1, F6). `screen.harder-way`, `screen.map-shows-ahead` and `screen.scene-shown` name the content's check where the content is the cause | `40c195467`, `f332d9583`, `0a4601119`, `1173473b8` |
| 2 | A day with one way goes straight on: content `oneWay: "on"` (absent: the page, the first game's play); `leadGone.straightOn` says it | `26af19550`, `f332d9583` |
| 3 | The lead board's view of the act ahead (core `AheadView`, `BoardView.ahead`; `LeadView.harder`); `screen.map-shows-ahead` reads it on a lead board's run page, and "examined 0" on a game that travels fails; `screen.scene-shown` reads the seams between acts | `1173473b8` |
| 4 | `fights.every-fight-ends` reads the runs people and lookers played (run logs, walks a looker names), each long fight judged as the measuring player's; `FightOut.cut`, counted apart from a loss | `c1db5a838` |
| 5 | A measure read where its player wins under `measure.least-wins` is untrusted and says why (the census, the growth measure); `players.wins-through` (gate: T5, A3, A6, F3); `sim:growth` reads a person's runs of the same build alone, and `players.growth-use` (advisory) lists it | `bb9e3f371` |
| 6 | Asks in the core: `HERO`, `JunkCardDef.says`, `EndTurnPayloads.name(…, fight)`, `run.carried(…, fight)`, a map run dealt its own cold open | `c17cf3b7d`, `9717a1862` |

(The rest of this report is filled in below at the unit's end.)
