# last-train: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-13T20:07:54.124Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 11.1 of 250 agent-hours planned; 117 model runs (not planned); most: T1 2.9 of 8.9, T4 2.3 of 8.9, T6 2.3 of 8.9, T3 2 of 8.9, T2 1.5 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 39 rows; 23 taken, 16 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 1 | first |  |  | - Filed ask T1-sources-address (harness). Report written: results/T1/r1/p0/verifier.md. Late notes a |
| T2 | done, passed | 1 | first |  |  | - Late notes read before finishing: LN209 to LN225, 17 rows, unchanged. |
| T6 | done, passed | 1 | first |  |  | - The loop ended by itself: three suites timed out under load, it ran each again alone, all passed;  |
| T3 | done, passed | 1 | first |  |  | - No ask filed by this seat. No owner's number moved; no `run/changes.tsv` row. |
| T4 | done, passed | 1 | first |  |  | - Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 39 rows (unchanged). |
| T5 | ready | 1 | first |  |  |  |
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

## Open asks: 49 to the harness, 0 a stage must close, 1 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN209-holder (to harness, about yard/harness/ledger/rows.json): Row LN209 ("This session builds the whole game, its pictures and screens included.") waits on advisory check content.session-builds-it-c
- LN210-holder (to harness, about yard/harness/ledger/rows.json): Row LN210 ("The hero is a cow who died in a slaughterhouse, went to Cow Hell, stole a train there and is escaping Cow Hell on it.") wait
- LN211-holder (to harness, about yard/harness/ledger/rows.json): Row LN211 ("The game's names and lines are full of cow puns.") waits on advisory check content.cow-puns-census, which no check holds yet
- LN212-holder (to harness, about yard/harness/ledger/rows.json): Row LN212 ("This game's balance gets more care than a game's usual share, as cards that fire by themselves every turn are hard to balanc
- LN214-holder (to harness, about yard/harness/ledger/rows.json): Row LN214 ("A card in hand is either played as a card or installed in a free carriage of the train, where it stays for the rest of the c
- LN215-holder (to harness, about yard/harness/ledger/rows.json): Row LN215 ("Every installed card activates by itself each turn, in carriage order from the locomotive to the caboose.") waits on gate ch
- LN218-holder (to harness, about yard/harness/ledger/rows.json): Row LN218 ("An installed card no longer comes round in the draw for that combat, so installing builds the engine and thins the deck at o
- LN219-holder (to harness, about yard/harness/ledger/rows.json): Row LN219 ("Enemies act on the train itself: they board it, attack particular carriages, damage the track ahead or race alongside.") wai
- LN220-holder (to harness, about yard/harness/ledger/rows.json): Row LN220 ("The three bosses are a rival train that steals the rearmost carriage, a moving factory city that makes ever more dangerous e
- LN221-holder (to harness, about yard/harness/ledger/rows.json): Row LN221 ("The look is supernatural Western meeting industrial Gothic, with the whole train drawn side-on and moving through the underw
- LN222-holder (to harness, about yard/harness/ledger/rows.json): Row LN222 ("Each installed card is seen on the drawn train, in its carriage.") waits on gate check screen.installed-card-seen, which no 
- LN223-holder (to harness, about yard/harness/ledger/rows.json): Row LN223 ("Now and then a run builds a train so strong that the fight nearly plays itself, and reaching that is what is hard.") waits o
- LN224-holder (to harness, about yard/harness/ledger/rows.json): Row LN224 ("With the engine running the player still has something to decide each turn: cards worth playing by hand, a battlefield that 
- LN225-holder (to harness, about yard/harness/ledger/rows.json): Row LN225 ("The idea is rated 9.7 of 10 before anything is built.") waits on band check balance.pitch-rating, which no check holds yet. 
- T1-refs-tool (to harness, about docs/yard/beast/research/references/measure_refs.py): The research stage's reference script is copied per game: delve's references/measure_refs.py, then beast's (634 li
- T1-refs-batch (to harness, about docs/yard/last-train/research/references/measure_refs.py): When the harness holds one reference script (T1-refs-tool), take three changes last-train's copy needed: Com
- T1-tags-no-map (to harness, about yard/tools/research/readers.py): tags.py lists no unknown reader in a research folder that has no research.md: a citation such as "[counted: `wc -l` of R19's `work.ts
- T1-rendered-route (to harness, about docs/yard/last-train/research/look.md): LN221 asks for "a fully rendered side-on locomotive", which reads as painted to a finish or rendered from models (look.md s
- T1-train-growth-reading (to harness, about docs/yard/last-train/research/engine-costs.md): Under LN214 and LN215 any card can be installed and fire every turn for the rest of the combat, so its act gr
- T1-loop-w1-ln238 (to harness, about yard/harness/intake/test/apply.test.ts): The words lane's loop fails at the lane's base (97191afda) and at T1's join (282e1a91b), which changes only docs/yard/last-
- T1-sources-address (to harness, about yard/tools/research/tags.py): research.tags (T1's gate) and tags.py read only a research folder's Markdown, so a visual reference named by an address in reference
- T1-lint-common-word (to harness, about yard/tools/research/belongs.py): belongs.py lint accepts a common word alone as a match string, against the research contract's rule 7 ("never a common word alon
- T1-refs-seal (to harness, about docs/yard/last-train/research/references/measure_refs.py): A hand-edited value in references/references.json passed the reference script's tests and research.tags (the 
- T2-scene-stop (to harness, about yard/packages/core/src/content.ts): A kind of stop that is a scene with one optional step: a picture, a line or two, and a step taken or left that pays at once (scrip,
- T2-herd-count (to harness, about yard/packages/core/src/mechanic.ts): A count across the run that a stop can raise outside a fight, shown on the top bar: last-train's herd aboard (LN213, "pick up damn
- T2-trouble-mark (to harness, about yard/packages/core/src/run/map.ts): A second mark on a fight stop of the map, shown before the stop is chosen: where the fight's trouble comes from (Ahead, Alongside
- T2-names-parity-row (to harness, about yard/harness/checks/research/names-list.check.ts): research.names-list lists `marks[1].screen` of every game's bible/screens.json, "Neow (run start)", against th
- T2-away-span (to harness, about yard/packages/lint/src/story/runs.ts): story.pieces-read-as-intended passes a bible in which a person speaks while the story has them away, or before the scene that bri
- T6-train-figure (to harness, about yard/packages/shell/src/stage/actors.ts): The shell stands one player figure with one plate. last-train's player is a train (LN214, LN215, LN219, LN222): the engine 
- T6-screen-readings (to harness, about yard/harness/cmd/art.ts): `pnpm yard art check <screens folder>` prints no reading for a composed screen while the game has no accepted line (before a style is pi
- T6-moving-ground (to harness, about yard/packages/shell/src/stage/backdrop.ts): The shell's backdrop is one still picture, cover-cropped, and a figure is one picture a pose. last-train's train never s
- T6-train-stage (to harness, about yard/packages/shell/src/stage/director.ts): What the kept style asks of the fight stage, narrowing T6-train-figure (each car as its own figure works today, so no comp
- T6-foe-ahead-facing (to harness, about yard/tools/art/check/game.ts): The art check's coverage gives every enemy of content the facing left (tools/art/check/game.ts wantedFromContent), and consistency
- T6-car-coverage (to harness, about yard/tools/art/check/game.ts): Nothing asks each card of last-train for its car: the art check's coverage wants a card's picture (card.<id>) only, and LN222's own ch
- T6-stale-anchors (to harness, about yard/tools/art/check/references/four-dollars.json): The first game's accepted screens and scenes in yard/tools/art/check/references/four-dollars.json were measured 
- T3-run-after-draw (to harness, about yard/packages/core/src/engine/turn.ts): A defining-module member called after rule 13's energy and the turn's draw (a turn point between the draw and the first pla
- T3-drawn-this-turn (to harness, about yard/packages/core/src/mechanic.ts): A member called as a card is drawn (cardDrawn, left out of A.2), with the count of cards drawn this turn after its opening dr
- T3-lose-for-run (to harness, about yard/packages/core/src/run/fence.ts): A verb a module calls in a fight that takes one deck card out of the run's deck (logged as cardRemoved), beside the shop's remo
- T4-after-draw (to harness, about docs/yard/harness/X4-contract.md): last-train's T4 built ask T3-run-after-draw in core, in the gameplay lane's paths: Mechanic.hooks.afterDraw (core mechanic.ts, run b
- T4-forks-lift (to harness, about yard/harness/jobs/T5.job.ts): harness/jobs/T5.job.ts lists the game's own chunks (last-train's 27 fork arms) before the census chunk that writes <runs>/<game>/lab/lift
- LN304-holder (to harness, about yard/harness/ledger/rows.json): Row LN304 ("The game is referred to as CowTrain, and CowTrans is the name beside it, the pair a send-up of Caltrain and Caltrans.") wait
- LN305-holder (to harness, about yard/harness/ledger/rows.json): Row LN305 ("The game's logo is a cow-themed send-up of Caltrain's, and CowTrans's of Caltrans's: its own lettering and its own mark in t
- T4-counts-reading (to harness, about yard/harness/checks/content/counts-explained.check.ts): last-train's train declares counts that content.counts-explained cannot read as they stand (T4 r1 unit valu
- LN308-holder (to harness, about yard/harness/ledger/rows.json): Row LN308 ("The game's title is The Last Train Out of Hell, and the game holds references to Caltrain and Caltrans: the railway is CowTr
- LN309-holder (to harness, about yard/harness/ledger/rows.json): Row LN309 ("A name the owner calls a game by in passing is not its title: the title changes only when he says the title changes.") waits
- LN311-holder (to harness, about yard/harness/ledger/rows.json): Row LN311 ("The game's official title, and the title it shows, is Last Train.") waits on advisory check content.title-is-last-train-cens
- LN312-holder (to harness, about yard/harness/ledger/rows.json): Row LN312 ("The title is drawn as a logo that looks like Caltrain's and Caltrans's: a transit agency's wordmark and mark, in its own let
- T4-fell-to-win (to harness, about yard/packages/core/src/mechanic.ts): last-train's T4 fixer added a member to core: Mechanic.fellToWin(es, s) (packages/core/src/mechanic.ts, read by mechFellToWin), t
- T4-l62-probe-heat (to harness, about yard/harness/checks/mechanic): mechanic.contract's L62 probe plays decks whose defining-module state stays at its start (last-train: decks that make no Heat), so a

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T3-act3-marks (to words, about yard/games/last-train/bible/story.ts): Act 3's pool holds one plain fight of each trouble mark outside the cold opens (LN277, T2 referee finding 8), so a train built aga
