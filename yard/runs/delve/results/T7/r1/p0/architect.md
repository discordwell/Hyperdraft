# T7 r1 p0: architect

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1. Lane: graphics (`yard-trunk-lanes/graphics`), on
1158de378. My changes are uncommitted. Paths are from the lane's `yard/` folder unless they start with `docs/` or
`art-runs/`.

**In one line.** Delve's client is the shell over the chassis with delve's pack, wrapped the way the bench fixture is
wrapped. In a fight, the row is state of the client's engine. The player lays cards on blocks by drag, can lift them
back, and then presses one Work, which is the pack's `endTurn` with the row's payload. The observation carries the
forecast and every refusal. The work splits into nine units with disjoint paths. Their contract is
`games/delve/client/shape.tsx`.

## What is in the lane now

- **Recipe steps 1 to 4** (`notes/harness-X5.md`, "A game's T7").
  - The template is copied to `games/delve/client/`.
  - `games/delve/game.json` names `"client": "yard/games/delve/client/index.tsx"`.
  - `tsc -p games/delve/client` is clean.
  - `pnpm client:build --game delve` builds `packages/shell/dist/delve/` (the template draws delve's pack with
    stand-ins).
  - I did not run step 5 (`pnpm gfx`). That baseline is the integrator's.
- **The lane's modules.** The lane had no `packages/shell/node_modules`, so no client could typecheck (the template
  failed too: React not found). `pnpm install --frozen-lockfile --offline` linked them. No tracked file changed.
- **`games/delve/client/shape.tsx`**: the contract. It typechecks on its own.
- **`games/delve/client/vitest.config.ts`**: the client's test runner. A probe test showed that a
  `test/*.test.tsx` file is typechecked by the client's `tsc` and run by
  `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts`. No loop runs it yet (ask
  `T7-client-tests`).
- **What the pack does, from probes** (scratchpad `t7arch/probe*.ts`; nothing written to the lane):
  - Every run opens on fight 1, Wolves at the Fold.
  - The pack's fight offers only `endTurn` rows: 21 keys, `""` and every one-card row.
  - The hand's `cost` is null (the game has no energy), so a card's width comes from the course, not from the face.
  - The second wolf's intent is hidden (the Fell's dark).
  - `forecast` and `forecastWork` answer for a two-card row.
  - The step's refusal says "Cairn is already on block 1".
  - Variants: `as-decided` (the default) and `ring-and-a-half`.

## The shape

All of it is in `shape.tsx`. Here is what each part is for.

- **State.** `DelveState = { inner: GameState; row: Laid[] }`. The row is sorted by block. It exists only during a
  fight's player turn, and every step that is not a lay or a lift empties it. The pack's state never holds it. The
  mechanic says the same (synthesis 6.1, `endTurn`: "Laying and lifting are the client's staging, not state").
- **Actions.**
  - `lay(card, at)`, key `lay:<uid>@<at>`.
  - `lift(card)`, key `lift:<uid>`.
  - `work`, key `work`.
  - `inner(action)`, with the pack's key unchanged.
  - In a fight turn the pack's `endTurn` keys are never offered: `work` replaces them.
- **Events.** One event is the client's own: `RowEvent`, in a block named `row`. A lay or a lift logs it. A Work's log
  ends with one that has `card: null` (the row cleared). Every other event is the pack's.
- **Observation.** `DelveObs = { inner, row, ore, turn, legal }`. `turn: CourseTurn | null` exists only while a fight
  waits on the row. It holds:
  - the course's and the noise's views, typed;
  - `spots`: for each hand card and each block, the lay's key or the course's words for why not;
  - `widths`;
  - `fires`: the forecast of the row as laid;
  - `after`: the fight after that Work, with Wren's and each foe's health and Guard, whether it ends the fight, and
    the noise after it ("the rim of the light shows what the noise of this row would wake", 2.3);
  - `work`: its key and its name.
- **Presented view.** `DelveView = { inner, row, fired }`. `fired` counts the course's `fired` events folded so far in
  a Work's replay. The k-th fire is `shown.turn.fires[k-1]`: the Work has no chance in it, so the forecast is what
  happens. `differ` never compares `fired`.
- **During a Work's replay**, the cards on the blocks are `shown.row`'s that are still in the presented hand. A laid
  card that stands is drawn built once `fired` has reached it. Wall health, the seam and built things change when the
  step settles: course events say no block (left, below).
- **Local.** `{ aim, dug }`: a card picked up by a click, and the run layer's dug rows, which a reload keeps.
  `Msg = aim | drop`.
- **Shared names.**
  - Figures: `HERO`, `foeFigure(uid)`, `toldFigure(k)`.
  - Zones: `ZONE.hand`, `draw`, `discard`, `exhausted`, `reward`, `deck`, `beside`, and `block(at)`.
  - Drop targets: `DROP.block(at)`.
  - Controls: `CONTROL.work`, `deck`, `toTitle`.
  - Value fields: `VALUE.*`, beside the shell's `valueField` for figures.
  - Glyphs: `GLYPHS`, a closed list, so a missing glyph is a type error.
  - Frame tags: `COMPOSED` and `composeTag(name)`, for the screens tool.
  - The look's drawings: `Material`, `BlockLook`, `BuiltLook`, `Look`.
- **Exports by file.** A table near the end of `shape.tsx` lists them: `TurnOf`, `SceneOf`, `Keys`, `DugOf`,
  `TopBarProps`, `Forge`. `index.tsx` wires them.

## The units

No two units share a path. Each unit:

- reads `shape.tsx` and the recipe;
- typechecks only its own files: `node_modules/.bin/tsc -p games/delve/client 2>&1 | grep '^games/delve/client/<file>'`;
- runs only its own tests: `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/<file>`;
- never runs `pnpm gfx`, which is the integrator's;
- holds every string a player reads to `docs/yard/harness/WORDS.md` (LN34);
- changes `shape.tsx` only by asking for the change in its report.

`client/` below is `games/delve/client/`.

| Unit | Paths | Delivers | Closes |
|---|---|---|---|
| engine | `client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/test/engine.test.tsx` | `engine`, `turnOf`, `slice` | T4-fold-client |
| fight | `client/table.tsx`, `client/fight.tsx`, `client/course.tsx`, `client/gestures.tsx`, `client/test/fight.test.tsx` | `sceneOf`, `Fight`, `fightKeys`, `gestures` | T5-course-screen-r3 |
| pages | `client/views.tsx`, `client/grid.tsx`, `client/bar.tsx`, `client/test/pages.test.tsx` | `views`, `layerOf`, `dugOf`, `TopBar` | T5-client-forge |
| look | `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/test/look.test.tsx` | `art`, `stage`, `look`, `skins`, `glyphs` | |
| motion | `client/beats.tsx`, `client/test/beats.test.tsx` | `cues` | |
| frames | `client/facts.tsx`, `client/test/facts.test.tsx` | `facts`, `frames` | |
| words | `client/index.tsx`, `client/intro.ts` | the client's wiring, `words`, `INTRO` | |
| screens | `games/delve/art/screens.ts`, `art-runs/yard-delve/final/print/screens/**` | the composed screens and their tool | drafts T3-course-screen and T3-course-screen-r2 |
| packet | `docs/yard/delve/style/packet-print.md`, `art-runs/yard-delve/batches/**`, `art-runs/yard-delve/jobs/**`, `art-runs/yard-delve/final/print/char.delve_wolf.*` | the packet in the one format; the wolf's three poses | |

### engine

- **`engine: Engine<Shape>`**, as `packages/shell/test/bench/engine.tsx` builds the bench's, over `DelveState`:
  - `newRun` returns `{ inner: core newRun(game, …), row: [] }`. Variants and `contentHash` are the template's lines.
    `schema` is `SCHEMA * 100 + 2`.
  - `observe` builds `DelveObs`. `ore` comes from `inner.run.mech.course` (`course/forge.ts` `oreOf`).
  - `legal`:
    - in a fight turn: each spot's lay key, one lift for each laid card, and `work`;
    - elsewhere: each inner legal action as `{ t: "inner" }`, under its own key.
  - `step`:
    - a lay or a lift: the new row and its `RowEvent`;
    - `work`: core `step` with `endTurn` and `payloadOf(row)`, then the clearing `RowEvent`, with the state
      `{ inner, row: [] }`;
    - `inner`: core `step`.
  - `present` returns `{ inner: playerView, row, fired: 0 }`.
  - `fold`:
    - a `RowEvent` sets the row;
    - a course `fired` adds 1 to `fired`;
    - anything else folds into `inner` through `foldEvents(…, statusTableOf(game))`. The template folds without the
      table, so an arrival gets the classic four statuses and not `rise` and `ravenous` (ask T4-fold-client).
  - `differ` compares `inner` and `row`.
  - `shown` keeps the `row` blocks and passes the pack's blocks through `playerEvents`.
  - `name`:
    - lay, lift and Work in the game's words (the Work's name is `turn.work.name`);
    - inner actions by protocol `actionNames`, and the forge's actions by their hub names.
  - `narrate`: protocol `narrate` over the pack's blocks, plus one line for each lay and each lift.
  - `own`: lay and lift. `undoable`: lay and lift. `work` is neither: its replay is skipped, as END TURN's is.
  - `ended`, `closesChunk`, `seedIfOver` and `profiles` are the template's, over `inner`.
  - `marks` (LN25):
    - `coreMarks(game, the pack's blocks, before.inner)`;
    - one `play` mark for each card of `before.row` when the log holds the pack's turn end, set before that fight's
      end mark.
  - `opening`: `coreOpening(first.inner)`.
  - `pack`:
    - `state` is `s.inner`;
    - `route` turns an `endTurn:<payload>` key in a fight into lifts of what is laid, a lay for each pair, and `work`.
      Every other key goes through unchanged.
- **`turnOf: TurnOf`** (`turn.tsx`):
  - A spot is legal when `legalAction(game, inner, "endTurn:" + payload)` holds for the row with that card added and
    sorted.
  - Its reason is `step(...).rejected.why`, which carries the course's words ("Rubble is never laid", "block 4 is
    frozen").
  - `widths` comes from `course/data.ts`.
  - `fires` comes from `forecast`.
  - `after` is `forecastWork(...).after`, observed.
  - `work` carries the key and `rowName` with each card named as the actions name it.
- **`slice`**:
  - `model` passes everything through.
  - `aim` and `drop` set and clear the pick.
  - `onStep` keeps `dug` through `dugOf` from `grid.tsx`.
  - `onSettle` drops the pick when its card left the hand or no turn is open.
  - `cancel` drops the pick. `kept` writes `dug`.
- **Tests** (`test/engine.test.tsx`; each fails without its fix):
  - a foe that comes in keeps delve's status keys after the fold (T4-fold-client);
  - keys recorded from a new run (lays, a lift, Works, a reward) replay to the same final state;
  - every offered lay makes a row the pack takes, and every refused spot has the course's words;
  - `pack.route` of the pack's own row reaches the pack's state;
  - `marks` names each card of a Work.

### fight

- **`sceneOf: SceneOf`** (`table.tsx`):
  - Wren is `art: "hero"`.
  - Each foe in the view gets `look.figureArt(enemy)`. A foe is `dark` when it stands unlit on the Fell
    (`course.foes`).
  - Each told arrival is a `waiting` figure, dark, past the light.
  - The backdrop is `look.backdrop(place)`, and `bandTop` is set.
- **`Fight`, `fightKeys`, `gestures`**:
  - A lay is a drag from `sel.card(uid)` to `sel.drop(DROP.block(at))`. A click on a card, then a click on a block,
    does the same.
  - A lift is a click on the laid card's action key.
  - `work` is a click on `CONTROL.work`. A key also works it, named in its tooltip.
  - An inner action is a click on its action key.
- **The page, from the mechanic** (2.1 to 2.3), the asks and the packet (sections 6 and 7):
  - **The course.** It runs along the floor from Wren's feet toward the foes, 4 to 8 blocks, each block drawn by
    `look.block`. The last block is the seam's face, with the ore left (`VALUE.seam`) and the noise as rings
    (`look.rings`). Rime shows on the frozen blocks.
  - **What stands.**
    - A wall shows its health (`VALUE.wall`). A wall lies flat while flat. A drystone wall at no health leaves for the
      discard pile.
    - A spike shows its number (`VALUE.spike`).
    - A Lampstone shows its rings. On the Fell it stands beside the course, in `ZONE.beside`.
  - **Blocks.** Each block is a drop target and a card zone.
  - **A laid card** shows the tier it fires at and its fire count from `turn.fires` (`VALUE.fireTier`,
    `VALUE.fireTimes`). It is lifted with one click.
  - **The hand** sits under the course. Each card face shows its width as blocks (`turn.widths`) and its tier.
  - **A refused drop** springs back and says the spot's `why` (LN31 (3): "a refused row says why").
  - **Work** sits at the course's far end.
  - **Plates.**
    - Wren's health bar is sea-glass, a foe's is madder rose, and Stowe's is gem violet.
    - Statuses sit under their owner.
    - Intent chips mark a hit's `flags` (reach, batter, rime).
    - A hidden intent is the dashed unread stamp, and on the Fell it also says that its hit passes Guard.
    - The foe's marks show: front, lit or dark, night thing, and snaps with its number.
    - Each plate shows `turn.after` as the health and Guard left after this Work (`VALUE.afterHp`,
      `VALUE.afterBlock`).
  - **The rim of the light** shows the arrivals told and what this row's noise would wake (`turn.after.noise`).
  - **The page leaves out:**
    - energy;
    - a timer or a `data-turn`;
    - anything of the fight before the view holds the fight;
    - a plate or an intent before its figure stands in its place.
  - **Fit and limits.** 8 blocks and 10 cards fit at 1024x768 with nothing clipped (T3-course-screen-r2). The words at
    rest and the smallest text stay within `screen.words-at-rest-fight` and `screen.text-floor` in
    `harness/targets.ts`.
- **Tests** (`test/fight.test.tsx`):
  - the layout holds 8 blocks and 10 cards inside 1024x768 with no overlap;
  - `gestures` gives a drag for every lay and a click for every other action;
  - each block's tier and fire count come from `fires`.

### pages

- **`views`**:
  - `run`; `layer: layerOf`; `fight: Fight`; `reward`.
  - `rest: null` and `services: {}`: the game has no days off, so neither a rest nor the Fence or Study can open.
  - `ending`, and a `deck` drawer that shows each card's width and tier.
  - `route`, `over: () => null` and `stage: sceneOf`.
  - `keys`: `fightKeys` on the fight route.
- **`grid.tsx`**: the template's dig grid in the print's blocks.
  - Each lead is a fight cell (fight or elite), with its foes in its tooltip.
  - `walkBeat` digs on.
  - The forge (`BoardView.hub`) is a control on the page.
  - With `noDaysOff`, no rest cell and no find cell is drawn.
  - The story's own run layer (the house, the tunnels, food) is A1's (LN28). It is absent here, never a dead control.
- **`TopBar`** is on every page and on the fight: health, gold, ore by metal (`VALUE.ore(metal)`) and the deck.
- **The reward page**: the card choice and skip, and the forge (`RewardView.hub`). Each forge offer is a control with
  its price. Its tooltip is `gives`, the card's words a tier up. Taking a raise leaves the card choice open.
- **Every legal inner action** on these pages has a control.
- **Tests** (`test/pages.test.tsx`):
  - one cell for each `follow` and one for `walkBeat`;
  - `dugOf` returns the picked cell;
  - every legal action of a reward page with forge offers has a control key.

### look

- **`art`**:
  - It names the finals in `art-runs/yard-delve/final/print` by file name. `HERO_ART` is `"player"`.
  - The kept finals are named for the content ids:

    | Content id | Final |
    |---|---|
    | `delve_stone` | `risen_stone` |
    | `delve_eel` | `salt_eel` |
    | `delve_hungry` | `heat_hungry` |
    | `delve_stowe` | `villain` |

  - It names only files that exist. The integrator adds the wolf's three poses once the packet unit keeps them.
- **`stage`**:
  - Poses: Wren has idle, attack, contact and hit. Foes have idle, attack and hit. The villain adds contact.
  - Hit looks: a flash, toward pale sky.
  - Defeat looks (packet section 8): `stone` for the risen stones and the Great Tor, `split` for people, `ink` for
    beasts.
  - Backdrops are drawn in code for each place (packet sections 3 and 6: a field of blocks, the room, the dark at the
    sides, lights as rings), or use the kept `bg.<place>.ground` picture.
  - `pool` is `"rings"`.
- **`look`**:
  - block faces by material: slate, salt, white stone, lampstone, bluesilver, salt-iron, gem-rock, roots-metal;
  - built things: a wall of stacked blocks, a flat wall, a Lampstone with its rings, a spike;
  - noise rings, the figure art and each card's art key.
- **`skins`**: the packet's inks (section 2), with no orange or near-black lead. Card rarity reads by shape (packet
  section 6).
- **`glyphs`**: every `GlyphName`. The intent stamps are square, the unread stamp is a dashed `?`, and the item icons
  follow the packet.
- **Stand-ins** for figures without a final are organic silhouettes in the packet's inks, never a figure built from
  boxes (LN9).
- **Tests** (`test/look.test.tsx`):
  - every glyph is drawn;
  - every named final exists on disk;
  - every enemy of the pack draws its three poses as a final or a stand-in.

### motion

- **`cues`**: the template's chassis beats, plus these:
  - `fired` is a hold while the block lights.
  - A card's hit on a foe is Wren's attack, then the hit. The swing is `raise`: the wind-up first, then the contact
    frame on the hit's cue (T3-course-screen).
  - `snapped` is the foe's attack on Wren, then its hit.
  - `shied` and `stoned` are the foe's beat.
  - `walled`, `dug` and `rang` are holds.
  - A told arrival shows the waiting figure. An arrival is an `arrive` beat.
  - A `RowEvent` flies the card between the hand and `block:<at>`.
  - On the Work, a laid card that leaves the hand flies from `block:<at>` to its pile. A built card does not fly: it
    stays as the built thing.
  - Weights come from the foe's role. Wren is `medium`.
- **Tests** (`test/beats.test.tsx`): a Work's log from the pack (a Pick's hit, a snap) gives attack and hit beats in
  order, and a lay gives a card beat from the hand to its block.

### frames

- **`facts`**:
  - `budgets` for the other pages;
  - `truth` for every `VALUE` field a page draws and every figure field;
  - `reach: ["hand"]`;
  - `pending` is null (no delve card opens a choice);
  - `staging`: Wren acts on the foes, by the names the screen gives them.
- **`frames.scripted`**, every state built through `engine` from a new run, by keys:
  - the title, its settings, the new-run page and the intro (`INTRO_TAG`);
  - the opening fight, empty, and with a full row laid and its forecast (`compose:fell`);
  - a wall standing, a flat spike wall standing again, and a drystone wall broken;
  - rime; the Fell's unread foe behind the front; a shy; a told arrival waiting;
  - the reward with the forge; the run layer (`compose:run`);
  - a Salt fight (`compose:salt`), and the Noon Hall at 6 blocks (`compose:hall-6`) and at 8 blocks with 10 cards
    (`compose:hall-8`);
  - the deck drawer;
  - the ending, won and lost;
  - the mechanic's worked example (synthesis section 9, `synthesis/example.txt`), turn by turn, where the pack's
    helpers can build its deck;
  - every encounter's first turn, tagged `case:<id>`, `act:<n>` and `staging`.
- **Tests** (`test/facts.test.tsx`):
  - every case of the pack has a frame;
  - each `COMPOSED` name has exactly one frame;
  - every save loads;
  - `truth` gives every field the frame's turn has.

### words

- **`index.tsx`**: `defineGame<Shape>` from the exports in the table in `shape.tsx`.
  - The title and hook come from the manifest, through the build's env.
  - `drawers`: the deck.
  - `keywords`, in a person's words: Guard, width, the five tiers, Rise, Ravenous, stands, used up, the seam, Work.
  - `audio` and `hooks` are null.
- **`intro.ts`**: the run's introduction (LN33), from the story's first scenes (`a1.intro`, `a1.call`).
  - Wren and the splinter come first. The night does not end. Aldous Stowe is named, as the call scene names him.
  - `who` and `doing` are what a newcomer should say.
  - It is rewritten to WORDS.md and read cold by one reader who sees only the title page and the lines. It changes
    until that reader says who Wren is and what she is doing.

### screens

- **`games/delve/art/screens.ts`**:
  - It serves a build and opens each frame tagged `compose:<name>` frozen, as `packages/shell/gfx/run.ts` does.
  - It photographs each frame at every size of `SIZE_GRID` into `final/print/screens/<name>-<w>x<h>.png`.
  - It writes each figure mask to `masks/<same name>`, white on black, from the stage's probe boxes and each picture's
    alpha.
  - It prints the art check's hue count and busyness beside the anchors.
  - It closes every browser and server it starts.
- **Order.** The unit proves the tool on the build in the lane now. That build is the template's, which has no
  `compose:` tags, so the proof selects its frames by `page:fight` and `page:run`. It cannot compose the final screens:
  those come from the integrator's build. The integrator runs the tool again on that build, then answers T3-course-screen and
  T3-course-screen-r2 from the unit's draft.

### packet

- **`packet-print.md`**: the format of `tools/art/packets.ts`, in `packet.md`'s words (LN31 (1)). `packet.md` stays as
  the record. The proof is that the catalog finds the packet by `art.style` and reads every block.
- **Then one batch** through `tools/art/codex_image.py`: `char.delve_wolf.idle`, `.attack` and `.hit`.
  - The wolf is the Starving Wolf, "thin as a rake", a night thing. The prompt describes it by its silhouette and
    never as built of boxes (LN9).
  - Check `pgrep` before the batch, keep at most three images at once, and run the art check before anything is kept.
  - If the image tool cannot run, the wolf stays a stand-in, and the report lists it.

## The order

1. **All nine units at once.** No unit waits on another's code: each one codes against `shape.tsx`. The screens and
   packet units touch no client file.
2. **The integrator**, from `yard/`:
   1. Gets `tsc -p games/delve/client` clean and the client tests green.
   2. Adds the wolf finals to `FINALS` if the packet unit kept them.
   3. Runs `pnpm gfx --game delve` (step 5), then `pnpm gfx:input --game delve` (step 7), on one build.
   4. Runs `node games/delve/art/screens.ts` on that build.
   5. Runs `pnpm yard check --stage T7 --game delve`.
   6. Answers T3-course-screen and T3-course-screen-r2.
3. **The build to play** is `pnpm client:build --game delve` into `packages/shell/dist/delve/`. Serve it from `yard/`
   with `node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860`. The owner's play servers hold
   ports 4832 to 4850. The lookers play it by mouse at 1440x900 and at 1024x768.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The row is the client engine's state: lay and lift are undoable steps, then one Work | The row in the slice's local state, with only Works as actions | The recorder keeps only keys. `play.spec` wants a drag and an undo in the first fight. The frames runner wants a control for each legal action. The mechanic's 6.1 calls laying the client's staging. The bench proved the shape. | Move the row into `Local`, and make `legal` the pack's rows |
| Staging follows the mechanic's 2.1: the course along the floor from Wren's feet toward the foes, Work at its far end, the hand under it | Depth staging (T3's draft-2) | T3 decided the course's place. It keeps "hero left, enemies right", which research row 68 ("Belongs to one game") names as the reference game's screen. | Fork K29, through T3 |
| T7 paints one batch: the wolf's three poses | All stand-ins; or the whole Act 1 cast now (LN22 gives the cast and the bosses to G1) | Every run opens on Wolves at the Fold, and the art run has no wolf | Drop the batch, or widen it |
| The kept finals are used under the content ids by an alias table | Paint them again under the content ids | They are the style stage's own pictures | G1 renames them |
| The slice plays the engine's whole run, all three acts, with no cut after Act 1 | A variant that ends after Act 1 | The brief: "the run layer shows as far as the engine has it" | Add a variant |
| No panel before the first fight. The shell's intro is the only one, and the fight's opening line is its scene's tooltip | Each cold open's line as a panel | LN34: "no page or step with one choice stands before the game" | Turn on `views.over` for openings |
| T4-fold-client is closed in delve's client alone. `packages/client`'s timeline is left as it is | Pass the table there too (one line) | The first game's table folds the same as the classic four: the same ids, behaviours and ticks (probe4) | Add the line |
| Course numbers (wall health, seam ore, built things) change when a Work settles. Only `fired` folds cue by cue | Fold a presented course by copying the module's rules; or ask gameplay to put `about` (card, block, foe) on mech events | Core's mech event carries `ev`, `n` and `told`, and no block | Ask gameplay, if a looker sees a pop |
| The composed screens are the client's own frames at all five sizes, the run layer among them; no home | The style stage's composed pictures | The brief: "every composed screen … with the mechanic's furniture on it". The home is A1's | Name other frames as `compose:` |

## Asks

- **Filed to harness:**
  - **T7-client-tests**: no loop runs a shell game's client tests.
  - **T7-play-first-fight**: `play.spec` plays one run from a random seed and needs every page kind. A naive greedy row
    player loses Wolves at the Fold on Regular on seeds 3, 17 and 19 of seeds 1 to 20, and such a run never reaches
    a reward or the run layer.
  - **T7-stop-play**: stop 1's page names `pnpm yard play --game delve --variant base`. That command does not exist,
    and neither does that variant.
- **This stage closes:**
  - T3-course-screen and T3-course-screen-r2: the integrator, from the screens unit's draft.
  - T5-course-screen-r3: fight.
  - T5-client-forge: pages, citing fight's intent flags and card widths.
  - T4-fold-client: engine.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.

- **LN5**: motion and look (idle, attack, hit).
- **LN7**: look and packet (no founder look). Every unit's names pass the "Belongs to one game" list.
- **LN9**: look and packet: no box creatures, and silhouettes in prompts.
- **LN22**: packet: one batch, with a stand-in if the plan ends.
- **LN25**: engine: `marks` and `opening` are kept, with plays from the row.
- **LN31**: (1) packet; (2) the asks are assigned above; (3) the fight opens on Wolves at the Fold, and the
  first-timer list is fight's.
- **LN33**: words (intro) and frames (the intro frame).
- **LN34**: words, with every unit's strings.
- The rest are other stages' rows, listed in the result.

## Open

- **Course numbers settle at a Work's end.** They do not move cue by cue, because course events name no block. A
  looker may see a pop.
- **`play.spec` may fail by chance** on a run that loses its first fight (ask T7-play-first-fight).
- **Busyness with the course in the figure band is not measured yet.** The style stage measured its fights with the
  row left out. The screens unit measures it.

## Left

- Recipe steps 5 to 9 and the gate: the integrator's.
- Every unit's work.
- The wolf batch, which depends on the image tool and the owner's plan (it ends 2026-12-12).
