# X5, the client shell, grown beside the first game's client

2026-12-08. This changes unit X5 of `BUILD.md`. Paths are under `yard/`. The study it builds on is
`yard/notes/x5-shell-plan.md` and `yard/notes/x5-shell.notes.md`. The interface is `packages/shell/src/game.ts` and
`packages/shell/src/page.ts`. The file list is `packages/shell/COPY.json`.

## 1. The decision

The shell is a new package, `packages/shell`, grown beside the first game's client. Its files are copies of the shell
and mixed files of `packages/client`, with the first game cut out of the copies behind the interface the study
designed. `packages/client` is not touched. It keeps its own copies, stays on its pictures, and is ported onto the
shell later, if ever, when a third game has shown what the shell must be.

**Why.** The owner wants to play the second game next, and of the first: "just tune it a bit" (BRIEF 5.19). The first
game is to be finished and hosted, not grown. The study's plan cut the shell out of the first game's client: 52 to 77
builder-hours, two high-risk steps, each proven only by the first game's pictures staying byte-equal, and the move had
to wait for three runs that are changing `packages/client` now. Grown beside, nothing the shell does can break the
first game, nothing waits on those runs, and the shell takes its shape from a second game instead of the first.

**The cost: two copies.** The shell starts from 104 copied files of 19,238 lines (source 62 files, 13,741 lines;
tests 31, 4,241; the frames runner 10, 1,243). About 1,600 lines of the copied mixed files name the first game and
are cut as they are copied (the census's count), with whole features beside them, so the shell ends smaller. Until
the first game is ported, a fix to the press path, the replay, the save, the stage or the facts walker is made in two
places or in one only. This is accepted.

**What proves it.** Not the first game's pictures. A stub game drawn and played end to end on the shell (section 4),
the harness's screen checks reading that game, and the first game's loops green with its client's files unchanged.

## 2. The interface in a page

A game's client is one module that default-exports `defineGame<Shape>({ ... })`. The shell's build reaches it as
`virtual:yard-game`, resolved from the game's manifest. Nothing in the shell names a game.

| Member | What it is | The stub fills it with |
|---|---|---|
| `id`, `ns` | The manifest's id; the storage namespace | `stub`, `stub` |
| `engine` | The rules as the browser sees them: `newRun`, `observe`, `legal`, `step(state, key)`, `present`, `fold`, `differ`, `shown`, `name`, `narrate`, `own`, `undoable`, `ended`, `closesChunk`, `profiles` (no recorder: the shell records every run, X5b) | core's functions over the scaffold's pack |
| `slice` | The game's part of the store: `init`, a pure `model`, `update` for local messages, `onStep`, `onCue`, `onSettle`, `kept` | the stub's pick of a card and its target |
| `views` | `run` and `layer` (the run layer's state as its view reads it, X5b), `fight`, `reward`, `rest`, `services`, `ending`, `drawers`, `route`, `over`, `stage`, `keys`; `title` and `newRun` are the shell's unless given | plain pages, a fight on a row |
| `cues` | `beats(cue)`: what each cue of the game's log means on the screen, in the shell's words; `panels(step)` | core's events to beats |
| `stage` | Per art key: poses and how it takes a hit and falls; the backdrop, a picture or a drawing made in code; the light under whoever acts | a backdrop drawn in code |
| `skin`, `glyphs`, `art`, `words` | Shell tokens and the game's own; glyphs as SVG bodies; pictures, figures and drawn stand-ins; the title, hook, drawer names and keywords | one neutral skin, stand-ins for every key |
| `gestures`, `frames`, `facts` | How each legal action is made, as page selectors; scripted frames; budgets, truth, reach and the pending choice | scripted frames from core's examples |
| `audio`, `hooks` | Sounds and beds; the game's own `window.__yard.game` hooks | null, null |

The shell holds the press path, the replay, skip, undo, the save, settings, drawers, the status line, the live region,
tooltips, the design box and resizing, the card frame, plates with health bars, intent and status chips, drag, the
stage with figures that idle, react when hit and move when they attack at three motion levels, the run's record, and
the test hooks. Every press is one `Input`; `act` sends a legal action's key, and a press during a replay the player
did not start skips instead.

**Choices the study left open, decided:**

- **The stage and the replay read beats, never a game's events.** A beat is the shell's word for what a moment means
  on screen: `turn`, `attack`, `hit`, `guard`, `heal`, `status`, `arrive`, `defeat`, `pose`, `card`, `cut`, `hold`.
  The game's cue table maps each cue of its log to beats. The replay times beats by weight and motion level, the
  stage moves them, and the effects overlay flies cards and pops numbers from them. The study typed the cue tables
  over the engine's event kinds, which ties the shell to one engine's events; the second game's fight is its own
  mechanic (X4), so the shell must not know its events. Beats also make "figures with idle, hit and attack motion for
  any figure" one contract instead of one per game.
- **The shell draws the stage; a game describes it.** `views.stage(model, box)` returns a `StageScene` (figures with
  their art, feet, height, weight and facing; a backdrop key; who stands in the light), and the shell renders the
  stage behind the fight view. A game never touches Pixi, and the stage's props are the one contract between the
  shell's core and its stage. A backdrop drawn in code is SVG markup for a box, so the stage and the no-WebGL
  fallback draw the same thing.
- **Time belongs with motion.** The clock, the replay and the beat timings are the stage builder's, because how long a
  heavy blow holds is the same number the stage moves by. The store drives the replay through `Replayer<G>`.
- **One judge on a page.** The first game's client checks a page twice: live checks in the page and the facts walker's
  verdicts, held equal by a loop. The shell takes only the walker and its verdicts. A page says what it is through
  `page.ts`: `body[data-page-kind]`, `[data-card-uid][data-card-zone]`, `[data-value-of]`, `[data-intent-of]`,
  `[data-status-of]`, and `window.__yard.facts()` for the budget, the reach zones and the engine's numbers.
- **The manifest's `client` stays one string; its form says what draws the game.** A folder is a client with its own
  build (the first game's, `yard/packages/client`, whose manifest does not change). A `.ts` or `.tsx` module is drawn
  by the shell. core's `clientOf(manifest)` reads it and says where the built page is: the first game's
  `packages/client/dist`, a shell game's `packages/shell/dist/<id>`. The build, the loops and the screen checks all
  read that one function.
- **One type parameter.** A game's types travel as one `GameShape` (state, observation, action, event, presented
  view, profile, model, local state, message), so shell code is generic over one name. `step` takes the action's key,
  read again against the state, as the first game's session does.
- **Storage.** Every key is `yard.<ns>.<name>`. The save envelope is version 2 and names its game; a save of another
  game, schema or content is stale and keeps its profile (`openEnvelope`). Settings are per game. The anonymous player
  id is the game's too, `yard.<ns>.player` (site2, 2026-12-08: it was one key for the site, `yard.player`, which every
  shell game shared). A build publishes `storage`, the prefix of every key it keeps, in its `save-format.json`, and the
  site's build refuses two games with one prefix.
- **Frames come from the page.** The frames runner asks the page for the game's scripted frames
  (`__yard.frames()`), so no game module runs in Node. A frame with a null save is the title as the page opens.
  Recorded frames wait for a player of the game (X4's `frameTags`).
- **The title and new-run pages are the shell's** unless a game gives its own: the title and hook, CONTINUE, NEW RUN,
  SETTINGS; Regular or Hard, and a variant for a game with named tunings.
- **Day one plays no sound.** `audio` is null; sounds by beat and beds by page kind come later.
- **The run's record is the shell's** (X5b, 2026-12-08). The engine is deterministic, so the shell records any game's
  run as @yard/protocol's run log, format 1: a header naming the game by its manifest id with the setup and the profile
  `newRun` read, then each action's key with its time, undos and looks, in chunks of lines no undo can take back.
  `pnpm sim:runlog` and `pnpm yard owner-runs` replay a shell game's run through its engine (`packages/shell/node`),
  and so does `pnpm yard runs`, which tables each fight from the engine's optional `marks` (@yard/protocol `RunMark`:
  a fight begun, a card played, a fight ended; site2, 2026-12-08) and, for the fight a run begins in, which no step
  opens, from its optional `opening`. RECORD RUNS off ends a run's record where it stands.
- **The stage tells the page who stands in its place** (X5b, `StageProps.onPresent`): a figure's plate, intent and
  statuses wait for it, so nothing pops in at a fight's start, where each fighter walks in. The backdrop is drawn in the
  page from the first frame, and at motion off every figure too.

**Grown at the second game's T7 (HG, 2026-12-09):**

- **The cue table sees the step's first observation.** `CueTable.beats(cue, at)` reads `at.before`, the step's
  `Committed.before`, beside the newest observation, which the replay carries (`Replay.before`); null for a replay no
  step made. A foe the step felled is in it, so its weight is its own.
- **The template's cue table winds up.** An attack is set on the start of the block it is made in (the play, the
  enemy's act), before its hits, so the replay holds the cue until the first hit lands; a hit pops what reached health
  and is `blocked` when Block and a module took all of it; a felled foe's weight is read from `at.before`. The bench
  fixture's `test/bench/template-beats.test.ts` holds each.
- **A hidden intent is a chip.** The unread stamp carries `data-chip-glyph="unread"` and no number, and draws the game's
  `unread` glyph where its glyph set has one, so the facts read it as a chip on any game.
- **The shield takes the game's word.** `GameWords.block` (`{ word, line }`) words the plate's shield and its tooltip;
  absent, Block.
- **A card title holds its ink.** The title's box (`ui/card/name.ts`) has a line box of 1.15 em and 0.15 em of room
  above and below its lines inside the box that clips it: the browser rounds a slab face's ascent down and floors the
  half-leading, so its capitals stood above the line box and lost their tops. The facts walker reads each run's ink past
  a clipping box (`TextRun.inkCut`, from the font's outlines) and `screen.clipping` fails it.
- **A game states its figures for the screen's truth.** `FactsTable.figures(obs)` gives each figure on a fight as the
  observation holds it (page.ts `FigureFacts`: its statuses by glyph id, its intent's chips, or unread), and
  `__yard.facts()` carries it; `screen.truth` holds what the page draws to it. The template states them; a game that
  states none has its figures counted as not compared.
- **A control's words are a player's.** The template's `engine.name` is @yard/protocol `spokenName`: a card by its
  label, a target by the name the screen gives it, no id or arrow. The text game keeps `actionNames`.
- **A glyph and the text touching it are one run** a line does not break inside (`keywords.ts glyphGroups`).
- **The title and new-run pages.** No CONTINUE for a run that has ended; each difficulty has its tooltip; the new-run
  page says when a new run gives up a saved one. The run bar's settings button has its tooltip.

**Grown at the third game's style (HP-B, 2026-12-10): the frame and its dress** (ask T6-video-bar; the third game's
screen is dressed as a video its hero hosts).

Which part is whose, by one rule a later game applies: **what a screen check must read is the shell's part, or is
declared to the shell; pure dress is the skin's and the client's.** A check reads numbers, words at rest, controls, lines
said over the fight and the window a stage or a scene stands in, so those are drawn by the shell's parts from what the
game declares. A picture, a colour, a shape, a ruled line and a control's own drawing carry none of these, so the skin
and the client draw them as they like, in the shell's slots.

| What the third game's frame shows | Whose | How |
|---|---|---|
| The host's face at the bar's left | the shell's slot, the game's picture | `BarDress.face`, an art key (a stand-in until painted), ringed in the frame's mark |
| Dress items: a glyph, a number, one short word | the shell's | `BarDress.items` (`DressItem`): each its own block of words, counted at rest, no tooltip, no focus, nothing to press; a number that counts the run's state names its engine field (`field`), held to `FactsTable.truth` |
| The act as the video's chapter | the game's | `RunBar.middle`, any node |
| The Route line of three parts | the shell's | `BarDress.progress` (`ProgressLine`): one word and its parts, each filled by its share of the run; it fires nothing |
| The stage in a rounded window on a page | the shell's, declared by the game | `GameClient.frame` (`Frame`: the window's rect at each box, its radius): the shell draws the page and the window's line in the skin's frame inks and clips the stage to it; the game lays its pages out inside it |
| A scene's picture and lines in that window | the shell's | `SceneWindow` (ui/Frame.tsx): the picture over its lines as captions; the run's introduction is drawn in it when the game has a frame, and a game's own panel (an act's close) may use it |
| A caption over the stage | the shell's | `Captions` (ui/Caption.tsx, game.ts `Caption`): who says it, then the line, a line of words (`data-words="line"`, as the first game's line bubble), at most `CAPTION_WORDS` |
| End turn as the game's own drawing, with the plain words End turn | the drawing is the skin's, the words the control's | the control stays an `ActionButton` whose words a player reads; the template draws `Dress.endTurn` over its words |
| The frame's inks | the skin's | `ShellTokens.frame` (optional): the page, the window's line, the mark, the progress trough, the caption's fill and text |

What the checks read of it (`screen.dress`, row L61-dress, at T7, G2, G4, J1, F1 and F6): every dress part carries
`data-dress` (`face`, `item`, `progress`) and every caption `data-caption`; the facts walker reads each part's words, the
kinds the counter files them under and each way it would pass for a control (it is one or holds one, the pointer is a
hand over it, it is drawn in a control's own fill and frame), each caption's words and what of the fight it covers, and
each control's own words. The check fails a dress part that passes for a control, a dress word the words at rest do not
count, a caption over an intent, a status, a plate, a card or a control or longer than twelve words, and an enabled
control that moves a fight on with no words of its own. A dress word counts toward the fight's words at rest like any
screen word; the progress line is no control, so nothing fires from it.

How far a skin may go before a check stops it: any picture in the face's slot, any glyphs and jokes in the dress items,
any inks, any radius and gutter of the window, captions anywhere clear of the fight's parts, and the end-turn control
drawn as anything with its words on it. Stopped: a dress item drawn or made as a button (`screen.dress-pressable`), its
word filed where the counter skips it (`screen.dress-uncounted`), a caption on an intent or a card or past twelve words
(`screen.caption-over`, `screen.caption-long`), the end turn's words hidden behind its drawing
(`screen.unsaid-control`). Both are shown on the frame's fixture game, `games/stub-frame`, dressed loudly and, with
`?dress=over`, one step past the line (`packages/shell/gfx/input/dress.spec.ts`).

A game without a frame or dress is drawn as before, markup for markup: the template reads `harness/scaffold/client/dress.tsx`
(`DRESS = null`), and `viewsOf(dress)` gives a game's pages dressed. A control drawn outside the dress that takes no
action is not caught by these checks: the dress is what a game declares.

**Grown for the third game's map and hand (HR-B, 2026-12-10).** Each part is the shell's or the template's, and each is
shown on a fixture: `games/stub-plan` is the map fixture's settled plan (`games/stub-map/content/plan.ts`: scenes by
row, a prize stop, hard fights that leave a flag the last fight reads) drawn by the client template itself.

| What | Whose | How |
|---|---|---|
| A scene the run plays as it comes to a row of its map | the template, with the shell's `ScenePanel` (ui/Frame.tsx) | `Views.over` while the observation holds `run.map.scenes`: one picture at a time in the frame's window (or the page under the bar), its lines by who says them, CONTINUE; the slice counts the pictures gone on from and every step starts again; the page under any panel is inert. `FactsTable.scenes` states them (page.ts `SceneFacts`); `screen.scene-shown` (row B5.14-scene-shown) fails a stated scene not drawn and a game whose content declares scenes and records no page that plays one |
| What a route left behind | the shell's `RunMap`, the template's `behind.ts` | `MapStopFacts.left` on a stop walked past whose case set a flag a fight reads, `.waits` (a count) on the act's last fight, from the map's `been`, the case's name and the run's flags; drawn beside the stop (`data-stop-mark`, `data-mark-of`, `data-mark-n`) in the game's glyphs (`RunMap.marks`), never faded with it; the count stands in the run bar (`left-behind`). `screen.map-shows-ahead` reads the marks, and the game's content against the declared map |
| A relic offered and held | the shell's `ThingOffer`, `ThingHeld` (ui/Offer.tsx) | its picture (`relic/<id>`), its name and what it does, the button that takes it, LEAVE beside; held relics stand in both run bars |
| A hand larger than a row of whole cards | the shell's hand (ui/hand/, `layHand`) | past what stands side by side at a width its rules are read at, each card shows its cost, its picture, its name at 14 px or more and two or three marks of what it gives; past that they overlap, each with its name's room in sight; the whole face large over the row while pointed at, focused, picked or slid over by a finger. A game not yet on it lays its row by `handRow` (ui/hand.ts), with Card `spine`. The gesture driver presses a control where it is seen (gfx/drive.ts `seenPoint`) |
| A stage too small to read | the walker, `screen.figure-size` | the walker records the stage's figures' drawn heights (`PageRead.stage`); the tallest on a fight stands at least half the art check's figure band (rows 430 to 880 of 1080), 20.8% of the screen (row L57-figure-size) |
| A filled dress | the template's `clientWith(dress)` | a game that fills `DRESS` gets its pages dressed and its window handed to the shell (`GameClient.frame`) |
| The input loop on a new game's slice | the shell's specs | `dress.spec` reads any framed game's own dress (the frame fixture's exact dress and its `?dress=over` only where the game says it plants them, `__yard.game.dressPlants`); a scene may follow the introduction; no spec acts on a page under a panel (it goes on from it, or picks another frame) |

## 3. What T7 of a game does

The recipe a game's graphics stage follows once X5 has landed:

1. Copy the template: `cp -R yard/harness/scaffold/client yard/games/<id>/client`. The template imports only by paths
   from `yard/` at the same depth and its pack as `../content/index.ts`, so the copy draws the game's own pack with no
   edit.
2. Name it in the manifest (the graphics lane owns `game.json`): `"client": "yard/games/<id>/client/index.tsx"`.
3. Build and draw it as it stands: `pnpm client:build --game <id>`, then `pnpm gfx --game <id>`. The template's plain
   pages and its fight on a row draw the game's pack with stand-ins.
4. Fill the views, one at a time, each drawn by `pnpm gfx --game <id>`: the fight's table (its own layout, from the
   shell's cards, plates, chips and drag), the run layer, the stage scene, the beats of the game's own events, the
   skin and glyphs, the facts table (budgets, truth, reach), and the scripted frames that open each page. A game whose
   screen is dressed (a video, a stage play) fills `DRESS` in its copy of `dress.tsx` and gives its skin the frame's
   inks; `games/stub-frame/client/index.tsx` is the worked example.
5. Gate on the six screen checks: `pnpm gfx:input --game <id>` writes the resize record, then
   `pnpm yard check --stage T7 --game <id>`.

The commands and what each proves, as built: `yard/notes/harness-X5.md`.

## 4. The proof: the stub, and the bench

`games/stub/game.json` names the scaffold's pack (`harness/scaffold/content/index.ts`) and the client template
(`harness/scaffold/client/index.tsx`). It stays what `yard new` and the recipe above make, and proves the shell the way
the rehearsal proves the engine. No run's folder is written. `games/bench/game.json` (X5b) is the second proof, in the
second game's shape: its client (`packages/shell/test/bench/`) is the template with its own engine and fight, a row of
three slots and no pool to spend, whose place and lift undo each other.

The check of this unit:

- `pnpm gfx --game stub` is green: the shell's typecheck and tests, its build, every scripted frame drawn with drawn
  stand-ins and photographed, the facts walked.
- The six screen checks on the stub (`screen.glyphs`, `screen.clipping`, `screen.pending-choice`,
  `screen.words-at-rest`, `screen.words-at-rest-fight`, `screen.resize-sweep`) examine its pages and pass, or list
  their faults.
- The first game's loops are green (`pnpm game`, `pnpm gfx`, `pnpm gfx:input`), and `git diff <base> --
  yard/packages/client` is empty.

## 5. The three builders

Paths are disjoint by `COPY.json`'s ordered owner rules, which `packages/shell/test/copy.test.ts` holds every entry
to. `src/game.ts`, `src/page.ts`, `src/virtual.d.ts`, `package.json` and `COPY.json` are the architect's: a builder
who needs one changed writes the change in their notes and works against it as it stands.

| Builder | Paths | Delivers | Its own check |
|---|---|---|---|
| **A**, the loops and checks per game (the study's X5.1) | `loops/**`, `harness/checks/screen/**`, `harness/plants/screen/**`, `harness/readers/**`, `packages/shell/gfx/**` | Frames, facts and the resize record per game under `loops/.cache/<id>/`. `needClient` takes any game `clientOf` reads; `pnpm gfx` and `gfx:input` run the shell's pass for a shell game and the first game's unchanged. The shell's frames runner, facts walker (facts version 2) and resize sweep. The checks read version 1 and 2 facts through one adapter and are blind with "no frame facts for <id>: run pnpm gfx --game <id>". | The checks' tests and plants pass, with a v2 plant for each; on the first game each check examines the same pages with the same faults as before (recorded); the walker's tests on a page built on the page contract |
| **B**, the shell's core | `packages/shell/**` but `src/stage/**`, `test/stage/**`, `gfx/**`; `harness/scaffold/client/**`; `games/stub/**` | Boot, the store over `GameClient` (press path, replay driving, skip, undo, inert, `ShellState`, the slice), the session over `game.engine`, save and settings by namespace, the run's record and its outbox, input and keys, tooltips, buttons, drawers, the live region, the design box and resizing, the card frame, plates and chips, drag, the title and new-run pages, the test hooks (`ShellHooks`), the colour lint over every client folder. The template and the stub. | `tsc -p packages/shell` and the shell's tests; the template copied into a scratch folder typechecks; the stub builds (`pnpm client:build --game stub`) and plays a fight to a reward by its hooks |
| **C**, the shell's stage | `packages/shell/src/stage/**`, `packages/shell/test/stage/**` | The clock, the replay (`createReplayer`), beat timings by weight and level, motion channels and levels, the rig, the director, actors with drawn stand-ins, effects (hit and defeat looks), the effects overlay, labels, the backdrop (a picture or a drawing), the no-WebGL fallback, `Stage(props: StageProps)` and its probe. Idle, hit and attack motion for any figure. | The stage's tests on stand-in figures of each weight: idle breath at rest, a hit's knock and flash, an attack's wind-up and lunge, at off, light and lively; a skip carries the stage; the fold check at the replay's end |

Each starts at once against the interface. B's tests use a fake replayer and stage until C lands; C's tests drive its
replayer with a stub log and its beats; A's tests use planted fact files. After all three, one integration runs the
proof of section 4 on the merged head.

**The integrator's lines** (BUILD.md's rule 2): in `yard/package.json`, `client:build` becomes
`node packages/shell/bin/build.ts` (with no `--game` it runs the first game's own build, as now), `typecheck` adds
`tsc -p packages/shell`, and a script `shell:test` runs `vitest run --config packages/shell/vitest.config.ts`;
`pnpm game`'s step list adds `tsc packages/shell` beside the client's contract step. Already in this unit's first
commit, because the package could not exist without them: the lockfile's importer for `packages/shell` (installed
offline: no new package was fetched) and `tsconfig.test.json`'s exclude of `packages/shell/**`, as for the first
game's client.

## 6. Left for later

- Audio: sounds by beat, beds by page kind.
- The first game's port onto the shell, and with it skins A and B, its symbols and glyphs, and one player id.
- The peek (any card's upgraded face, L118), the preview (the result before taking), patterns on hover (B 5.15).
- The wiki per game, and the site building each game into `/roguelike/<id>/` with its own `save-format.json`.
- Recorded frames, the gesture table filled and the input tests generated from it, and `pnpm full`'s lockstep e2e on
  a shell game: X4's.
- The drawn galleries (every card at every size, the rarity sheet), weather on the stage, the idle-cost probe.
- `yard new` copying the client template: a game gets its client at T7, by the recipe.
