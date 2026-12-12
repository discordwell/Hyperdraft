# Harness unit HU: a stop you can play and read by eye, content held before its screens, the shell mended once

You said you want to one-shot these games, and that you play first and read second. Against the seven gaps your second
game hit, the harness now:

1. Builds a game at the end of the stage before a stop and keeps it, so the stop page gives one command and one address
   that work from the trunk whatever art it holds. A game that imports something its lane lacks is named before the stop.
2. Opens a stop page on how to play, six pictures, what changed, the five worst things in plain words and what is yours
   to decide, in under 300 words, the rest folded. Your second game's stop reads 262 words.
3. Says a file that shrank with no reason the moment it is committed, with the one line that explains it; a stage that
   wants only that line waits for it instead of opening a round.
4. Checks what a harder fight pays and a day with only one way on at the probes stage, before any screen is built, and
   a screen's fault says when the content is the cause. A game can say a day with one way just goes on.
5. Holds your golden rule on a board of leads too: a run page with a choice of ways must show the act's boss and fixed
   days by name, and a game that travels can no longer pass on "nothing read". New games draw it from the start.
6. Remakes a record other code made. Your third game's failed regate was not a stale record: frames caught mid-blow
   were judged as if the blow had finished. That is mended.
7. Answers 38 of your games' asks to the harness; 43 are not, most filed while this ran.

Also: every control has a tooltip and a page without one fails; a card's name never breaks inside a word; a click
closes its tooltip; a big hand shrinks before it fans.

Still not done: the text game says nothing of what lies ahead; a few lines (the map's money and trophy words, a status's
count) still read one game's way; a question on a stop page is not put in plain words; your third game's endless fight
in Cell Nine is now caught but not mended.

---

## For the maintainer

Branch `yard-hu-a`: builder A's commits, builder B's (merged `3110890dc`), builder C's (`55ea6539f`), the checker's
changes, and `origin/yard-trunk` (merged at `4a88c0fd2` and at the end, PENDING). The independent check, each reading
with its theory: `yard/notes/harness-HU-check.md` (log `hu-check.notes.md`). The builders' reports: `harness-HU-a.md`,
`harness-HU-b.md`, `harness-HU-c.md`.

### What was built, with its commits

| Gap | What | Commits |
|---|---|---|
| 1 | A stop's play copy, built in the stage's lane at its end, kept outside the tracked files, recorded in `stops/<n>/copy.json`; `yard play` serves it from any checkout, builds only with `--build`, refuses a checkout that lacks an import with the `git sparse-checkout add` line; the play server imports no client code | A `35640fcc4`, `2716cb1fa` |
| 2 | The stop page's first screen (`harness/stop/first.ts`, the plain rule `PLAIN`) and its folds; gate `stop.page` (T8, J2, F8; row `B5.4-stop-page`); a workshop number folded | A `35640fcc4`, `ff5274617`; check `51e8cf2ba` |
| 3 | A checkpoint says an unstated shrink with its line; results' `shrinks`; an end refused for that alone holds its gate (`STATED_HOLD`) | A `42908e24f` |
| 4 | `fights.harder-pays` at T5; `content.board-ways` (T4, T5, A1, A4, F1, F6; rows `B5.21-one-way-board`, `B5.24-harder-offered`); `content.card-words` (band, `cards.words` 40); `content.act-seams`; the screen checks name the content's check | B `40c195467`, `f332d9583`, `0a4601119`, `1173473b8`; check `d2f2511ad` |
| 4 | Core `Content.oneWay` "on": a day with one way goes straight on; the text game says so | B `26af19550`; check `2601bfecf` |
| 4 | The scaffold's pack passes `content.board-ways`, so a new game's T4 does not fail first | check `83f528156` |
| 5 | Core `AheadView` on the board; `screen.map-shows-ahead` reads it on a lead board and fails "examined 0" on a game that travels; the shell carries it (`GamePageFacts.ahead`, `RunLayer.ahead`) and the template draws it; the template's way says the elite's word and each way's pay | B `1173473b8`; check `490fdaaaa`, `d5e66a8d2` |
| 5 | `screen.scene-shown` reads act seams; a bare seam named as the content's, never failed on a screen stage | B `1173473b8`; check `6be978629` |
| 6 | Records stamped by the code that made them, made again when other code did; the moment frames read at their step's end in `screen.truth` | A `27522b446`; check `00eeb5a23` (the trunk's `5a5714a0c` is the same mend, kept) |
| 7 | Long fights read from people's and lookers' runs (`fights.every-fight-ends`); `FightOut.cut` | B `c1db5a838`, `d0996362b` |
| 7 | The census and growth untrusted where nobody wins (`measure.least-wins` 5); `players.wins-through`, `players.growth-use` | B `bb9e3f371` |
| 7 | Core `HERO`, `JunkCardDef.says` (said by the text), `EndTurnPayloads.name` and `run.carried` given the fight, a map's cold open, the leaf's room waves, the contract's probe through the risk module | B `c17cf3b7d`, `9717a1862`, `d0996362b`, `77520239f`, `dd2901e32`, `bb31c419c`; check `2601bfecf` |
| 7 | The shell: tooltips on every control and the gate `screen.tip-every-control` (row `B5.4-tip-every-control`); a press closes a tooltip; names never break inside a word; the hand's rule; the page rests once figures stand; scenes go on by a press; the attack pose held; a disabled control faded; an offer's words; the sweep on scripted frames | C `95550ffeb`, `7c7175c60`, `2c39c258b`, `2b602e8fd`, `91df39c42`, `b8dd9b862`, `d02a54b38`, `f57ea44b3`, `53b29fb98`, `b5613a4bb`, `26302bb86`, `b9e326019`, `c42714875`, `48c33a433`, `e64d1ab42`, `ae3766b70` |
| 7 | Words a game gives (`heldParts`, `goal`, `hardJunk`, the relic and money words on the reward and the map's pay); the art floor on the kept cast, for the gate and for `yard art check` | C `ca10a9c3b`, `f2e642ed0`, `f94bb05b0`; check `6c4e7b70b` |
| 7 | Free ports for the graphics loops; the browser slot (`withBrowser`, and `launch()` through `openInSlot`); the cold read's long speech from spoken lines | A `8221a45d7`; C `8dedae6e2`; check `e041216a8` |
| | The template scripts each day off once (a run with days off on two kinds of row stopped every graphics loop) | check `6818dc30c` |
| | DESIGN.md 1.3 and 2.4, WORDS.md's long speech | check `e0f14fac2` |

### Each ask, answered by id (the words each answer carries are in the commands below)

The second game (`--game delve`), 18: T8-play-sparse, T7-shrink-early, T7-input-port, T7-browser-slot,
T7-cold-read-seat-2, T7-pay-order, T7-forced-day, T7-map-gate-zero, T7-card-words-budget, T3-wave-leaf,
T7-tip-every-control, T7-tip-shell-more, T7-tip-press, T7-plate-tip, T7-names-width, T7-names-fit-room, T7-rest-bare,
T5-unless-held.

The third game (`--game beast`), 20: T4-hero-speaker, T4-owed-line, T4-door-heads, T4-probe-dares, T7-cold-open-plan,
T7-junk-words, T7-kind-tip, T7-fan-names, T7-name-break, T7-hand-wells, T7-scene-click, T7-scene-steady,
T7-attack-hold, T7-undo-look, T7-offer-words, T7-sweep-press, T4-relic-words, T5-clear-line, T7-style-screens-scenes,
T7-batch-floor.

Not answered, every one the harness's (none asks for a game's own content or tuning):

- The second game, 22: T3-routes-tier (the routes measure over raises), T5-census-smith (a census inside a road's
  range), and twenty filed while this unit ran: LN135-holder to LN141-holder, LN146-holder, LN147-holder (rows waiting
  on a holder: binding them is the ledger's owner's), A1-page-art (page checks in a lane with no art), A1-loops-blind
  (`sim:loops` on a game whose turn is one payload), A1-map-module-pay (a module's pay at a map stop in
  `screen.harder-way`), A1-foe-hit-words, A1-forecast-words, A1-story-command, A1-text-intro, A1-forecast-bounds,
  A1-route-carry, A1-scene-narration, A1-doc-forge-prop.
- The third game, 21: T4-money-words (answered in part: the map's pay and the reward's relic speak the game's words;
  the Fence's and the study's lines are the core's), T4-map-act-leads, T4-probe-held, T4-cage-words, T5-status-count,
  T5-trophy-leave, T5-close-speaker, T5-card-now, T5-offer-gloss (each a core line C named and did not build),
  T5-relic-value, T5-search-order, T7-unknown-ahead, and nine filed while this unit ran: T7-dress-tips, T7-lost-cells,
  T7-last-blow-hold, T7-rarity-pin, T7-health-forms, LN152-holder, LN153-holder, LN154-holder, T7-abandoned-run.

### What is not built

The check's "Not held" (`harness-HU-check.md`) is the list: a client that imports outside its lane's cones gets no
copy; P11 reads source files only; a stop page's question is not made plain; the text game's `ahead` and harder mark;
a game's seam scenes in the template; C's core lines; page checks in a lane with no art; class E (a gate that cannot
read still fails); B's routes over raises, census inside a range and `least-wins` on the boss and tier readings; the
first game's own board against the lead-board rule; the asks above.

### What each live game's next stages meet, and must change

- **The second game** (A1 running, round 1; G1 done; A2, G2, G5 next). A1's gate adds `content.board-ways` (its lane's
  content, now on a map, passes: 385 boards, none with one way) and the recorded runs of `fights.every-fight-ends`. G2's
  adds `screen.tip-every-control` and the clipping faults; its client anchors a tooltip on every control and draws its
  map (note below). A3 meets `content.card-words` (20 faces over 40 words) and `players.wins-through`. Its words state
  `heldParts` for the King's held mend (note below). Nothing in its files changes at the merge.
- **The third game** (T7 running, round 3). Its next gate adds `screen.tip-every-control` and the clipping faults, and
  no longer fails its moment frames; T7's end builds stop 1's copy from its lane; T8 holds `stop.page` (285 words of
  300 today). Its client takes the shell's tooltips, hand row and quiet (note below). At A1 it states its words `goal`
  and `hardJunk`, says the Beast through `HERO`, gives Dead Air its `says`, and mends Cell Nine's loop, which
  `fights.every-fight-ends` now fails from the looker's walk (note below).
- **The first game.** Nothing changes: its trace at the merge reads 101 items, 0 differ; PENDING the text digest.

### The commands, from `yard/` on the trunk after the merge, in order

This branch holds the trunk as it stood at the end (PENDING); it merges onto the trunk as it stands. Then:

- `node_modules/.bin/vitest run --config harness/test/vitest.config.ts --maxWorkers=2`
- `node_modules/.bin/vitest run --config harness/test/dryrun/vitest.config.ts --maxWorkers=2`
- `pnpm typecheck`
- `pnpm yard ledger check`
- `pnpm game --game four-dollars --workers 2`
- `pnpm yard ask --game delve --answer T8-play-sparse --by "harness HU" --how "harness HU-a (35640fcc4, 2716cb1fa): the stage before a stop builds its play copy in its lane at its end, kept outside the tracked files and recorded in stops/<n>/copy.json; pnpm yard play --game <id> serves it from any checkout and builds only with --build, refusing a checkout that lacks an import with the git sparse-checkout add line; the play server reads a game's name from its manifest and its variants from its pack or the copy; the stop page names the command and http://127.0.0.1:4840/"`
- `pnpm yard ask --game delve --answer T7-shrink-early --by "harness HU" --how "harness HU-a (42908e24f): a checkpoint says an unstated shrink as it commits, with the line that states it; a round's result states its shrinks; the fixer's, integrator's, builder's and tuner's duties name it; an end refused for an unstated shrink alone holds its gate and prints the line, and opens no round"`
- `pnpm yard ask --game delve --answer T7-input-port --by "harness HU" --how "harness HU-a (8221a45d7, loops/ports.ts) and HU-c (8dedae6e2): pnpm gfx and gfx:input take a span of eight free ports when YARD_GFX_PORT is unset, and with it set say which port of its span is held and by what; the contract spec serves on a free port"`
- `pnpm yard ask --game delve --answer T7-browser-slot --by "harness HU" --how "harness HU-a (8221a45d7) and the HU check (e041216a8): packages/lock withBrowser holds the machine's browser slot for pnpm gfx, gfx:input, pnpm full and a gate's records, covering what they start, and the shell's launch() opens every browser in that slot until it disconnects, so a browser tool run alone waits its turn too"`
- `pnpm yard ask --game delve --answer T7-cold-read-seat-2 --by "harness HU" --how "harness HU-a (8221a45d7): the long speech is made of lines a person says; a story told rather than spoken lays it on the reference's lines, which claude-opus, codex and claude-sonnet each failed"`
- `pnpm yard ask --game delve --answer T7-pay-order --by "harness HU" --how "harness HU-b (40c195467, f332d9583): fights.harder-pays is held at T5 as well as A4 and F1, and content.board-ways (T4, T5, A1, A4, F1, F6) reads the run's own board through the engine, failing a day with one way and a harder fight never offered beside a plain one; screen.harder-way's faults name those checks where the content is the cause"`
- `pnpm yard ask --game delve --answer T7-forced-day --by "harness HU" --how "harness HU-b (26af19550, f332d9583) and the HU check (2601bfecf, 83f528156): a day of the lead board with one way and nothing else goes straight on where the content states oneWay 'on', as a boss's day does, and the text game says why; absent, the page stays, the first game's play; the scaffold's pack states it"`
- `pnpm yard ask --game delve --answer T7-map-gate-zero --by "harness HU" --how "harness HU-b (1173473b8) and the HU check (490fdaaaa, d5e66a8d2, 6be978629): the board's view carries the act ahead (core AheadView), the shell carries it (GamePageFacts.ahead, RunLayer.ahead) and the client template draws it; screen.map-shows-ahead fails a lead board's run page offering two ways that declares or draws none of it, and a game that travels whose pages offer no choice; screen.scene-shown reads the seams between acts, a bare seam named as the content's (content.act-seams)"`
- `pnpm yard ask --game delve --answer T7-card-words-budget --by "harness HU" --how "harness HU-b (0a4601119) and the HU check (d2f2511ad): targets.ts cards.words (40 words, between the first game's longest card, 21, and the second game's shortest a looker found too long, 75) and content.card-words (T4, T5, T7, A3, F1) read every card at every tier as a player reads it; screen.words-at-rest-fight names content.card-words where the cards are the cause"`
- `pnpm yard ask --game delve --answer T3-wave-leaf --by "harness HU" --how "harness HU-b (d0996362b): where a game's tuning states roomWaves true, the searching players' leaf prices a wave a cleared room brings as foes already in the room (sim eval.ts wavesToCome), so felling the last foe is never a loss; absent, the first game's leaf is unchanged"`
- `pnpm yard ask --game delve --answer T7-tip-every-control --by "harness HU" --how "harness HU-c (7c7175c60, 2c39c258b, 91df39c42): every control the shell draws anchors a tooltip, an action's control says the engine's name for it where the game gives none, and the gate screen.tip-every-control fails a recorded page with a control that anchors none"`
- `pnpm yard ask --game delve --answer T7-tip-shell-more --by "harness HU" --how "harness HU-c (7c7175c60, f57ea44b3): the intro's SKIP and CONTINUE, a drawer's close and every settings choice carry a tooltip; the template's tips test reads the intro and the drawers"`
- `pnpm yard ask --game delve --answer T7-tip-press --by "harness HU" --how "harness HU-c (95550ffeb, 2c39c258b): a press closes the tooltip and cancels a waiting one until the mouse moves, and none opens while a replay plays (test/tip.test.ts, gfx/input/tip-press.spec.ts)"`
- `pnpm yard ask --game delve --answer T7-plate-tip --by "harness HU" --how "harness HU-c (2b602e8fd): PlateModel.tip is the plate's tooltip line in the game's words"`
- `pnpm yard ask --game delve --answer T7-names-width --by "harness HU" --how "harness HU-c (d02a54b38, 53b29fb98): the face's fit and the Names spec read width, and screen.clipping reads drawn words past a face, on the Names-on pages too"`
- `pnpm yard ask --game delve --answer T7-names-fit-room --by "harness HU" --how "harness HU-c (d02a54b38): past its last share the picture window gives the words all its room, and a window too short draws no glyph"`
- `pnpm yard ask --game delve --answer T7-rest-bare --by "harness HU" --how "harness HU-c (26302bb86): the page rests only once every figure's plate and intent have faded in on the page's clock"`
- `pnpm yard ask --game delve --answer T5-unless-held --by "harness HU" --how "harness HU-c (ca10a9c3b): a game whose words state heldParts 'stopped' says what lands, then the reason and the part it stops"`
- `pnpm yard ask --game beast --answer T4-hero-speaker --by "harness HU" --how "harness HU-b (c17cf3b7d): core content.ts exports HERO, the hero's speaker a pack imports, so no pack spells another game's hero"`
- `pnpm yard ask --game beast --answer T4-owed-line --by "harness HU" --how "harness HU-b (9717a1862): Mechanic.run.carried is told the fight under way and the module's state in it on a fight's screen"`
- `pnpm yard ask --game beast --answer T4-door-heads --by "harness HU" --how "harness HU-b (c17cf3b7d): EndTurnPayloads.name is handed the fight under way, so a module names a payload by what it would do now"`
- `pnpm yard ask --game beast --answer T4-probe-dares --by "harness HU" --how "harness HU-b (dd2901e32): mechanic.contract's probe walks twice with every card the risk module reads in the deck (greedy, and the empty payload each turn), and a throw planted in the dare's card fails the gate"`
- `pnpm yard ask --game beast --answer T7-cold-open-plan --by "harness HU" --how "harness HU-b (c17cf3b7d): a map kind whose pool is the act's cold opens deals run.coldOpen first, so a run opens on the cold open its profile and replay name"`
- `pnpm yard ask --game beast --answer T7-junk-words --by "harness HU" --how "harness HU-b (c17cf3b7d), HU-c (ca10a9c3b) and the HU check (2601bfecf): JunkCardDef.says carries what the card is for and the card's text says it after its rule; a game that states Words.hardJunk gives the hard setting's junk that line"`
- `pnpm yard ask --game beast --answer T7-kind-tip --by "harness HU" --how "harness HU-c (2b602e8fd): the kind tag says what the kind means where GameWords.kinds says it, and carries no tooltip where it does not"`
- `pnpm yard ask --game beast --answer T7-fan-names --by "harness HU" --how "harness HU-c (d02a54b38): the shell's row lays a hand side by side smaller before it fans, and a spine keeps its name with 72 px of it in sight"`
- `pnpm yard ask --game beast --answer T7-name-break --by "harness HU" --how "harness HU-c (d02a54b38, b8dd9b862): a card's title never breaks inside a word but at a syllable with a hyphen, and screen.clipping fails a name broken inside a word"`
- `pnpm yard ask --game beast --answer T7-hand-wells --by "harness HU" --how "harness HU-c (d02a54b38): the template draws nothing in an empty slot"`
- `pnpm yard ask --game beast --answer T7-scene-click --by "harness HU" --how "harness HU-c (b9e326019, c42714875): an intro or a scene goes on only by a press in its window, and the bar under it is drawn faded"`
- `pnpm yard ask --game beast --answer T7-scene-steady --by "harness HU" --how "harness HU-c (b9e326019): a scene keeps two caption rows of room on every page, so its picture's box stands still"`
- `pnpm yard ask --game beast --answer T7-attack-hold --by "harness HU" --how "harness HU-c (48c33a433): a pictured attack pose is held from the wind-up into the blow"`
- `pnpm yard ask --game beast --answer T7-undo-look --by "harness HU" --how "harness HU-c (c42714875): a disabled control is drawn faded, and the contrast floor leaves an inactive control's words out"`
- `pnpm yard ask --game beast --answer T7-offer-words --by "harness HU" --how "harness HU-c (e64d1ab42): an offer reads 'Name: what it does', and the hidden intent's tooltip says 'Its next move is hidden.'"`
- `pnpm yard ask --game beast --answer T7-sweep-press --by "harness HU" --how "harness HU-c (ae3766b70): the sweep reads and holds the claims on each scripted frame's page as the graphics loop places it"`
- `pnpm yard ask --game beast --answer T4-relic-words --by "harness HU" --how "beast T5 r3 (5393051dc) built RelicDef.says; harness HU-c (ca10a9c3b) offers and lists relics in the text game by Words.relic"`
- `pnpm yard ask --game beast --answer T5-clear-line --by "harness HU" --how "harness HU-c (ca10a9c3b): a game whose words state goal 'one' says one goal line at every tier"`
- `pnpm yard ask --game beast --answer T7-style-screens-scenes --by "harness HU" --how "harness HU-c (f2e642ed0): the style's screens' floor is read on its screens alone"`
- `pnpm yard ask --game beast --answer T7-batch-floor --by "harness HU" --how "harness HU-c (f94bb05b0) and the HU check (6c4e7b70b): the floor of strong colour is read on the kept cast with the batch in it, at the gate and by pnpm yard art check"`
- `pnpm yard note --game delve --by maintainer --placed A4 "The game's words state heldParts 'stopped', so the King's intent says what lands and then the part a held piece stops, as its ask T5-unless-held asked (harness HU-c ca10a9c3b)."`
- `pnpm yard note --game delve --by maintainer --placed G2 "The client anchors a tooltip on every control it draws, which screen.tip-every-control now gates, gives its plates' lines through PlateModel.tip in place of its figure-hover copy, and lets its tips test read the shell's title and new-run pages, which carry tooltips now (harness HU-c 7c7175c60, 2b602e8fd, 91df39c42)."`
- `pnpm yard note --game delve --by maintainer --placed A3 "content.card-words reads 20 card faces over the 40 words a card holds (Raise the Fold 79, Temper 78 and Light the Room 67 at tier 1): each says its numbers and its one rule, and a rule every card of its kind follows goes to the rules and the keyword's tooltip (harness HU-b 0a4601119)."`
- `pnpm yard note --game beast --by maintainer --placed T7 "The client gives each kind its meaning in GameWords.kinds, takes the shell's handRow with wholeLeast 96 and wholeMost 7 in place of its own row, drops its PlayDisc's own quiet and its own wells removal (the shell does both now), records its style's screens floor again with record.ts --style-screens, and anchors a tooltip on every control it draws, which screen.tip-every-control now gates (asks T7-kind-tip, T7-fan-names, T7-hand-wells, T7-style-screens-scenes; harness HU-c). This adds to the round's work; every other finding of the round is still the round's."`
- `pnpm yard note --game beast --by maintainer --placed A1 "The game's words state goal 'one' and hardJunk, its lines say the Beast through core's HERO, Dead Air states its says, and Cell Nine's loop is mended in its rules so that what repeats costs more, which fights.every-fight-ends now fails from the looker's walk on run seed 1001515 (asks T5-clear-line, T7-junk-words, T4-hero-speaker; harness HU-b, HU-c)."`
