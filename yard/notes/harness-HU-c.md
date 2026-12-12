# Harness unit HU, builder C: the shell every new game is drawn by, and the words the chassis prints

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." Both live games' lookers
kept finding the same faults in the shell, round after round, and each game's lane mended its own copy or filed an ask.
This builder mended them once in the shell, the client template and the chassis's words, on branch `yard-hu-c` (cut at
HT's merge, `d3255c9a5`; the trunk's later records, brief 5.30 and 5.31 and their rows merged at `45a172477`, and the second game's G1 round 1 at
`6f99eb810`, after which its client typechecks and its changed tests pass against this shell). Progress log:
`yard/notes/harness-HU-c.notes.md`. Scratch: `yard-hu-scratch/c/`.

## What was built, item by item

| Item | What | Commits |
|---|---|---|
| 1 | A press closes the tooltip over the control pressed and cancels a waiting one until the mouse moves; none opens while a replay plays (`Tip.tsx` `pressed`, `quiet`, set from `busy` in `App.tsx`). | `95550ffeb` |
| 1 | Every control the shell draws anchors a tooltip (`TipButton`): the title's CONTINUE, NEW RUN, SETTINGS; the new-run page's tunings, BACK, START; the intro's SKIP and CONTINUE; a scene's CONTINUE; a drawer's and the inspect panel's close; the wiki link; every choice of the settings drawer. An `ActionButton` with no tooltip of the game's says the engine's own name for its action (a disabled one, its reason). A control the page focuses as it is drawn opens its tooltip on a hover alone (`focusOpens`). | `7c7175c60`, `2c39c258b` |
| 1 | `PlateModel.tip`: a plate's tooltip takes the game's line. `GameWords.kinds`: a card's kind tag says what its kind means, or carries no tooltip; never the card's name again. | `2b602e8fd` |
| 1 | `screen.tip-every-control` (gate; T7, G2, G4, J1, F1, F6; row `B5.4-tip-every-control`, the owner's "Then you can hover over and it gives a slight tooltip", BRIEF 5.4): on every recorded page at every size, a control a player can press with no tooltip, or one with no words, fails; plant `screen.tip-missing`. The walker records each control's tooltip (`ControlFact.tip`: on it, round it, or inside it over its middle) and the tooltip's line (`ATTR.tipLine`). | `91df39c42`, `b8dd9b862` |
| 1 | Input spec `gfx/input/tip-press.spec.ts`: a press on the control that moves the fight on, the pointer still, and no tooltip open on any frame of the replay; read red with the mend off (115 frames with End turn's tooltip open), green with it. | `2c39c258b` |
| 2 | A card name never breaks inside a word: the title's last steps (11, 10, 9 px, up to three lines) keep each word whole and break a word wider than the line only at a syllable, with a hyphen (`name.ts` `syllables`); no step breaks anywhere. | `d02a54b38` |
| 2 | The face's fit reads width as well as height, with no slack; past the picture window's last share it gives the words all of the window's room (`ART_STEPS` ends at 0), and a window too short for its glyph draws none. | `d02a54b38` |
| 2 | The hand's rule, stated in `ui/hand.ts` and taken from both lanes: side by side at the cards' size; else side by side smaller, down to `WHOLE_LEAST` (80 px) or a game's `wholeMost`; else a fan whose spines keep their names where the step leaves `NAME_IN_SIGHT` (72 px) in sight (`HandSlot.inSight`, Card `inSight`). The template draws nothing in an empty slot. | `d02a54b38`, `f57ea44b3` |
| 2 | `screen.clipping` reads a card's title (`CardFact.title`: a word a line breaks inside, a box that cuts it) and its words past their box (`CardFact.wordsPast`, read off the drawn words), on the pages drawn with Names on too; plants `screen.v2-name-broken`, `screen.v2-card-words-past`. The Names spec reads drawn words sideways. | `d02a54b38`, `b8dd9b862`, `53b29fb98` |
| 2 | `page.look-alike` reads a sentence a third or more of the kinds open with as the game's form and compares what follows it. | `b5613a4bb` |
| 3 | The page rests only once the page was told every figure stands and the last one's parts have faded in on the page's clock (`stage/app.ts` `placed`); input spec `gfx/input/rest.spec.ts`. | `26302bb86` |
| 3 | An intro or a scene goes on only by a press in its window; the page's bar under it is drawn faded (not live). A scene keeps two caption rows of room on every page, the intro its most lines. | `b9e326019`, `c42714875` |
| 3 | A pictured attack pose is held from the wind-up (or the step out) into the blow; a stand-in keeps its rest pose until contact. | `48c33a433` |
| 3 | A disabled control (one that holds no card) is drawn at 0.45; `screen.text-contrast` leaves an inactive control's words out (`TextRun.off`; WCAG 2.2, 1.4.3). | `c42714875` |
| 3 | A thing offered reads "Name: what it does" (a separator a screen reader and the walker read, never drawn); the hidden intent's tooltip says "Hidden. Its next move is hidden." | `e64d1ab42` |
| 3 | The generated sweep also reads the claims on each scripted frame's page, the frame placed as the graphics loop places it, and holds each to its action's step. | `ae3766b70` |
| 4 | Words a game gives (absent: the first game's text): `heldParts` "stopped" says what lands, then the reason and the part it stops; `goal` "one", one goal line at every tier; `hardJunk`, the hard setting's junk's line. A relic by `Words.relic` on a reward and the run line ("Choose a trophy:", "trophies:"); the map's pay ahead from its data, in `Words.money` and `Words.relic`, with no clause for no money. | `ca10a9c3b` |
| 5 | `record.ts --style-screens` reads a folder of screens alone, never the scenes beside it. The floor of strong colour is read on the kept cast with the batch in it (`ArtCheckInput.kept`; the gate passes the kept finals). | `f2e642ed0`, `f94bb05b0` |
| 6 | The client template: a foe's plate says its health and next move, each card kind's meaning, tests `tips.test.tsx` (every control on every scripted frame at every size of the grid, the shell's own pages, the intro and the drawers; red with two tooltips taken off), `hand.test.tsx` (the largest hand at every size; spines keep their names at 8 cards, not at 15; no wells), `frame-claims.test.tsx` (the sweep on scripted frames). | `f57ea44b3`, `ae3766b70` |
| Also | The contract spec serves on a free port; the server names a port another program holds (ask T7-input-port). | `8dedae6e2` |

Each defect has its test, red before and green after: read red by turning the mend off on the head for the tooltip
press (unit and browser), the attack hold, the template's tooltips; red by construction (the new field, method or
check did not exist) for the rest.

## Readings, and where I was wrong

- **The tooltip gate on the frame fixture.** Theory: the template's hand cards, END TURN and the shell's title would
  fail. After the mends: pass, 170 pages; the walker reads "New run", "Settings", each settings choice, the intro's SKIP
  and CONTINUE as anchored. I did not read the gate on the base build (its facts were taken by a walker that reads no
  tooltip); the plant and the template test hold it.
- **The name check, first run.** It read 95 names broken on the fixture's Fence and Study ("fold" of "Scaffold"). My
  theory, a break inside a word, was wrong: the picture shows SCAF- / FOLD / STRIKE, a syllable break. Chrome reports a
  soft hyphen's drawn hyphen with the letter after it (probe in scratch `probe/rects.mjs`); the walker now reads each
  letter's own box. Second run: clipping passes, 170 pages and the Names-on pages.
- **The attack hold.** I first also held the pose a beat after the blow; it moved the start of the return, which one
  motion test holds on purpose (the first game's art top-up 5: a return cut short jumped its head), and showing the pose
  through the wind-up already makes it read (the test: over 35% of the move, from before the blow). The hold after the
  blow is not built. Three motion and stage tests that held the old rule (rest pose until contact) now hold the new one
  for a pictured figure and the old one for a stand-in.
- **`pnpm gfx` and `pnpm gfx:input` on the frame fixture** (port 4951, one browser): green; 52 of 52 input specs,
  my four new or changed among them; the screen gates tip-every-control, clipping, text-contrast, hand-veiled,
  words-at-rest-fight and dress pass. (Final head: see the suites below.)

## What the checker must merge

- Row `B5.4-tip-every-control`, new, bound to `screen.tip-every-control`; no other row touched.
- `packages/shell/gfx/facts.ts` changed what the walker reads: every game's facts read stale and are drawn again at the
  next `pnpm gfx` (by its own hash, as designed).
- `harness/cmd/art.ts` (not this builder's) calls `artCheck` with no `kept`: `pnpm yard art check <batch> --game <id>`
  reads the floor on the batch alone until it passes `kept: readBatch(<art run>/final/<style>)` when the batch is not the
  finals (the gate, `harness/checks/art/run.ts`, does). One line: `kept: gameArt === undefined || dir === finals ? null : readBatch(finals)`.
- Lines in core files not this builder's, each for an ask answered only in part or not at all:
  - `packages/core/src/run/map.ts` `saysOf`/`doesSays` and `run/leads.ts` `rewardText`: the money and relic words
    (`moneyWord`, `relicWord`), no "0 gold" clause, and "make 1 card better" by the count's plural (T4-money-words'
    rest: the protocol now composes a fight's pay from its data, but the Fence's "spend gold" and the study line are the
    core's words); `MapView.hiddenKinds`, the kinds dealt hidden, for the Ahead line (T7-unknown-ahead).
  - `packages/core/src/run/rewards.ts`: `leaveRelic` for an elite's and a boss's relic offer (T5-trophy-leave); the text
    then says "Take a trophy, or leave them:" as for a prize.
  - `packages/core/src/statuses.ts`/`content.ts`: `StatusDef.onOff`, and a hit bonus shown by what it adds
    (T5-status-count); `CaseDef.told` as a line with its speaker (T5-close-speaker); `Speaker`'s hero as `{ by: "hero" }`
    (T4-hero-speaker); `ActDef`'s leads optional on a map (T4-map-act-leads).
  - `packages/core/src/mechanic.ts`/`observe.ts`: a card's amount now (T5-card-now), a module's terms on an offer
    (T5-offer-gloss), `EndTurnPayloads.name` given the fight (T4-door-heads), `run.carried` given the fight (T4-owed-line),
    the forecast's reason telling a cage from a fall (T4-cage-words' rest), the first row's cold open (T7-cold-open-plan).
  - `packages/lock` and `packages/shell/gfx/browser.ts` `launch()`: a browser pool (T7-browser-slot).

## What is not built

1. The asks above that need lines in core files not this builder's.
2. T7-card-words-budget (a target in `harness/targets.ts`, guarded and not this builder's, and a check over every card a
   game offers), T7-cold-read-seat-2 (`harness/readers`).
3. A pictured attack pose held a beat after the blow (see Readings).
4. `pnpm yard art check` reading the kept cast (the line above).
5. The rest spec was not read red: the fixture's foes did not stand bare at rest on the base either; delve's walk is
   what showed it, and the spec reads 4 frames' Works on the fixture.

## Each ask, answered in one sentence

The second game (`--game delve`):

- T7-tip-every-control: every control the shell draws anchors a tooltip, an action's control says the engine's name for it where the game gives none, and `screen.tip-every-control` fails a recorded page with a control that anchors none (`7c7175c60`, `2c39c258b`, `91df39c42`).
- T7-tip-shell-more: the intro's SKIP and CONTINUE, a drawer's close and every choice of the settings drawer carry a tooltip, and the template's test reads the intro and the drawers (`7c7175c60`, `f57ea44b3`).
- T7-tip-press: a press closes the tooltip and cancels a waiting one until the mouse moves, and none opens while a replay plays, held by `test/tip.test.ts` and `gfx/input/tip-press.spec.ts` (`95550ffeb`, `2c39c258b`).
- T7-plate-tip: `PlateModel.tip` is the plate's tooltip line in the game's words (`2b602e8fd`).
- T7-names-width: the face's fit and the Names spec read width, and `screen.clipping` reads drawn words past a face and the Names-on pages (`d02a54b38`, `53b29fb98`).
- T7-names-fit-room: past its last share the picture window gives the words all its room, and a window too short draws no glyph (`d02a54b38`).
- T7-width-opening: `page.look-alike` reads a sentence a third of the kinds open with as the game's form and compares what follows; the card words' own rewrite is the game's (A1), no longer needed for the check (`b5613a4bb`).
- T7-rest-bare: the page rests only once every figure's plate and intent have faded in on the page's clock (`26302bb86`).
- T5-unless-held: a game that states `Words.heldParts: "stopped"` says what lands, then "The kit holds the bucket, which stops “mends 12”" (`ca10a9c3b`).
- T7-input-port: the contract spec takes a free port, and the server names a port another program holds (`8dedae6e2`).
- T7-browser-slot, T7-card-words-budget, T7-cold-read-seat-2: not built (files not this builder's; lines above).

The third game (`--game beast`):

- T7-kind-tip: the kind tag says what the kind means where `GameWords.kinds` says it, and carries no tooltip where it does not (`2b602e8fd`).
- T7-fan-names: the shell's row lays the hand side by side smaller before it fans, and a spine keeps its name where 72 px of it is in sight (`d02a54b38`).
- T7-name-break: a card's title never breaks inside a word, but at a syllable with a hyphen at its last steps, and `screen.clipping` fails a name broken inside a word (`d02a54b38`, `b8dd9b862`).
- T7-hand-wells: the template draws nothing in an empty slot (`d02a54b38`).
- T7-scene-click: an intro or a scene goes on only by a press in its window, and the bar under it is drawn faded (`b9e326019`, `c42714875`).
- T7-scene-steady: a scene keeps room for two caption rows on every page, so its picture's box stands still (`b9e326019`).
- T7-attack-hold: a pictured attack pose is held from the wind-up into the blow (`48c33a433`).
- T7-undo-look: a disabled control is drawn faded, and the contrast floor leaves an inactive control's words out (`c42714875`).
- T7-offer-words: an offer reads "Name: what it does", and the hidden intent's tooltip says "Its next move is hidden." (`e64d1ab42`).
- T7-sweep-press: the sweep reads and holds the claims on each scripted frame's page as the graphics loop places it (`ae3766b70`).
- T4-relic-words: the relic's own words were built by beast's T5 r3 (`RelicDef.says`, `5393051dc`); the text game now offers and lists relics by `Words.relic` (`ca10a9c3b`).
- T4-money-words: the map's pay ahead is said in `Words.money` and `Words.relic` with no clause for no money (`ca10a9c3b`); the Fence's and the study's words are the core's (line above).
- T4-cage-words: not built past HT's `Words.outFirst` (the forecast's reason is core's).
- T5-clear-line: a game that states `Words.goal: "one"` says one goal line at every tier (`ca10a9c3b`).
- T7-junk-words: a game that states `Words.hardJunk` gives the hard setting's junk that line (`ca10a9c3b`).
- T7-style-screens-scenes: the style's screens' floor is read on its screens alone (`f2e642ed0`).
- T7-batch-floor: the floor of strong colour is read on the kept cast with the batch in it (`f94bb05b0`).
- T5-status-count, T5-trophy-leave, T5-close-speaker, T5-card-now, T5-offer-gloss, T7-unknown-ahead, T4-hero-speaker, T4-map-act-leads, T4-owed-line, T4-door-heads, T7-cold-open-plan: not built, each a line in a core file not this builder's (above).
- The beast fixer's mend 13 (the disc's tooltip over a press): the shell's `quiet` closes every tooltip while a replay plays.

## What each live game must change

- **The second game, at its next stage:** state `heldParts: "stopped"` in its words so the King's intent says the stopped mend apart. Its own copies that can go: `client/test/tips.test.tsx`'s exclusion of the shell's title and new-run pages (they carry tooltips now; the test can read them, or go for the gate); the figure-hover duplication of a foe's moves where it gives the plate `tip`. Its `table.tsx` `handSlots` stays: delve lays every hand side by side however small, which the shell's rule (a fan past 80 px) does not. Its next gate holds `screen.tip-every-control` and reads card names and words on its Names-on pages.
- **The third game, at its next stage:** state `goal: "one"` and `hardJunk` in its words, and its kinds' meanings in its client's `GameWords.kinds`; take out `table.tsx` `handSlots`' side-by-side rule for the shell's `handRow` with `{ wholeLeast: 96, wholeMost: 7 }` (its client lives in its lane only; until it does, its fan branch's `handRow` call lays a hand of eight or more side by side down to 80 px where it fanned, since the shell's row now shrinks before it fans), `pen.tsx` `PlayDisc`'s `quiet` (the shell closes tooltips while a replay plays) and its own wells removal; record its style's screens floor again with `record.ts --style-screens` (it was read on two scenes too). Its next gate holds `screen.tip-every-control`.
- **The first game:** nothing; every word added is absent from its words, so its text reads as before.

## The commands, from `yard/` on the trunk after the merge

- `pnpm yard ask --game delve --answer T7-tip-every-control --by "harness HU-c" --how "harness HU-c (7c7175c60, 2c39c258b, 91df39c42): every control the shell draws anchors a tooltip, an action's control says the engine's name for it where the game gives none, and the gate screen.tip-every-control fails a recorded page with a control that anchors none"`
- `pnpm yard ask --game delve --answer T7-tip-shell-more --by "harness HU-c" --how "harness HU-c (7c7175c60, f57ea44b3): the intro's SKIP and CONTINUE, a drawer's close and every settings choice carry a tooltip; the template's tips test reads the intro and the drawers"`
- `pnpm yard ask --game delve --answer T7-tip-press --by "harness HU-c" --how "harness HU-c (95550ffeb, 2c39c258b): a press closes the tooltip and cancels a waiting one until the mouse moves, and none opens while a replay plays (test/tip.test.ts, gfx/input/tip-press.spec.ts)"`
- `pnpm yard ask --game delve --answer T7-plate-tip --by "harness HU-c" --how "harness HU-c (2b602e8fd): PlateModel.tip is the plate's tooltip line in the game's words"`
- `pnpm yard ask --game delve --answer T7-names-width --by "harness HU-c" --how "harness HU-c (d02a54b38, 53b29fb98): the face's fit and the Names spec read width, and screen.clipping reads drawn words past a face, on the Names-on pages too"`
- `pnpm yard ask --game delve --answer T7-names-fit-room --by "harness HU-c" --how "harness HU-c (d02a54b38): past its last share the picture window gives the words all its room, and a window too short draws no glyph"`
- `pnpm yard ask --game delve --answer T7-width-opening --by "harness HU-c" --how "harness HU-c (b5613a4bb): page.look-alike reads a sentence a third of the kinds open with as the game's form and compares what follows it"`
- `pnpm yard ask --game delve --answer T7-rest-bare --by "harness HU-c" --how "harness HU-c (26302bb86): the page rests only once every figure's plate and intent have faded in on the page's clock"`
- `pnpm yard ask --game delve --answer T5-unless-held --by "harness HU-c" --how "harness HU-c (ca10a9c3b): a game whose words state heldParts 'stopped' says what lands, then the reason and the part it stops"`
- `pnpm yard ask --game delve --answer T7-input-port --by "harness HU-c" --how "harness HU-c (8dedae6e2): the contract spec serves on a free port, and the server names a port another program holds"`
- `pnpm yard ask --game beast --answer T7-kind-tip --by "harness HU-c" --how "harness HU-c (2b602e8fd): the kind tag says what the kind means where GameWords.kinds says it, and carries no tooltip where it does not"`
- `pnpm yard ask --game beast --answer T7-fan-names --by "harness HU-c" --how "harness HU-c (d02a54b38): the shell's row lays a hand side by side smaller before it fans, and a spine keeps its name with 72 px of it in sight"`
- `pnpm yard ask --game beast --answer T7-name-break --by "harness HU-c" --how "harness HU-c (d02a54b38, b8dd9b862): a card's title never breaks inside a word but at a syllable with a hyphen, and screen.clipping fails a name broken inside a word"`
- `pnpm yard ask --game beast --answer T7-hand-wells --by "harness HU-c" --how "harness HU-c (d02a54b38): the template draws nothing in an empty slot"`
- `pnpm yard ask --game beast --answer T7-scene-click --by "harness HU-c" --how "harness HU-c (b9e326019, c42714875): an intro or a scene goes on only by a press in its window, and the bar under it is drawn faded"`
- `pnpm yard ask --game beast --answer T7-scene-steady --by "harness HU-c" --how "harness HU-c (b9e326019): a scene keeps two caption rows of room on every page, so its picture's box stands still"`
- `pnpm yard ask --game beast --answer T7-attack-hold --by "harness HU-c" --how "harness HU-c (48c33a433): a pictured attack pose is held from the wind-up into the blow"`
- `pnpm yard ask --game beast --answer T7-undo-look --by "harness HU-c" --how "harness HU-c (c42714875): a disabled control is drawn faded, and the contrast floor leaves an inactive control's words out"`
- `pnpm yard ask --game beast --answer T7-offer-words --by "harness HU-c" --how "harness HU-c (e64d1ab42): an offer reads 'Name: what it does', and the hidden intent's tooltip says 'Its next move is hidden.'"`
- `pnpm yard ask --game beast --answer T7-sweep-press --by "harness HU-c" --how "harness HU-c (ae3766b70, 7af95b435): the sweep reads and holds the claims on each scripted frame's page as the graphics loop places it"`
- `pnpm yard ask --game beast --answer T4-relic-words --by "harness HU-c" --how "beast T5 r3 (5393051dc) built RelicDef.says; harness HU-c (ca10a9c3b) offers and lists relics in the text game by Words.relic"`
- `pnpm yard ask --game beast --answer T5-clear-line --by "harness HU-c" --how "harness HU-c (ca10a9c3b): a game whose words state goal 'one' says one goal line at every tier"`
- `pnpm yard ask --game beast --answer T7-junk-words --by "harness HU-c" --how "harness HU-c (ca10a9c3b): a game whose words state hardJunk gives the hard setting's junk that line"`
- `pnpm yard ask --game beast --answer T7-style-screens-scenes --by "harness HU-c" --how "harness HU-c (f2e642ed0): the style's screens' floor is read on its screens alone"`
- `pnpm yard ask --game beast --answer T7-batch-floor --by "harness HU-c" --how "harness HU-c (f94bb05b0): the floor of strong colour is read on the kept cast with the batch in it"`
- `pnpm yard note --game delve --by maintainer --placed T7 "The game's words state heldParts 'stopped', so the King's intent says the stopped mend apart (ask T5-unless-held; harness HU-c ca10a9c3b)."`
- `pnpm yard note --game beast --by maintainer --placed T7 "The game's words state goal 'one' and hardJunk, its client's GameWords.kinds says what each kind means, its hand takes the shell's handRow with wholeLeast 96 and wholeMost 7 in place of its own, its PlayDisc drops its own quiet, and its style's screens floor is recorded again with record.ts --style-screens (asks T5-clear-line, T7-junk-words, T7-kind-tip, T7-fan-names, T7-style-screens-scenes; harness HU-c)."`

T4-money-words stays open for its core rest (the Fence's and the study's words); answer it once the line above is merged.

## Suites at the head

At `7af95b435` and later (every later commit is the determinism-lint fix, a stage text, notes and this report), two
workers, a machine shared with two live runs (load 16 to 59):

- `pnpm typecheck`: 37 projects clean (the second and third games' clients compile against the shell as changed).
- The shell's unit tests 57 files, 350 tests; protocol, core text, wiki and lint 440; the client template's 10 (4
  files); the art check's 70 and the art tool's 74.
- `harness/checks/screen/test` (with the readers' and the words checks' tests) 244; `harness/checks/story/test` 53 and 1
  skipped; `harness/test` 493 (the page checks' among them); `harness/brief/test` 91; `harness/test/dryrun` 38 of 38.
- The second game's own client tests against the shell as changed (`games/delve/client`): 371 and 1 expected fail; its
  `tips.test.tsx` among them. The third game has no client on the trunk (its lane holds it).
- `pnpm yard ledger check`: ok.
- `pnpm gfx --game stub-frame` (port 4951): green, 34 frames, 26 of 26 plants shown. `pnpm gfx:input --game stub-frame`:
  52 of 52. Every screen check on those facts passes but `screen.harder-way` (builder B's, the fixture's run page offers
  one way on: the base's, gap (4) of this unit's brief; this builder did not touch the run page).
- `pnpm game --game four-dollars --workers 2`: 37 of 38 steps; the fast tests 5,097 passed (the text digest, the
  behaviour digest and the trace items among them). The one red, `harness/test/bin.test.ts` "prints each check's last
  verdict and whether it is current", read its verdict as one commit behind because this builder committed during the
  run; alone, 10 of 10. An earlier run's intake `bind.test.ts` timed out under load and passed alone.
- The first game's trace gate (`node packages/sim/bin/trace.ts --workers 2 --game four-dollars`, after the trunk's
  merge): 101 items, 0 differ, identical (1,800 s on two workers). Its soak test form timed out at its 600 s under a load
  of 35 to 112, as did the behaviour digest's soak; the bin is the gate's own reading.
