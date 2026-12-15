# T7 r10 p0: architect

Stage T7 (the slice) of `beast` (*Everybody Back In*), round 10, a following round after T1 and T3 were done again
(LN170 to LN180, LN187). Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`), at the trunk's
`51f0d2431`. My changes there are uncommitted. Paths are from the lane's `yard/` folder unless they start with `docs/`,
`art-runs/` or `run/`.

**In one line.** The trunk holds no client for beast: the combo join dropped round 9's 37 files because they were built
on the pen. So this round builds the slice again on the cage. The client template is copied in, and each part is ported
from the client the owner played (the tag `beast-v0.5`, `d6710594b`). What does not involve the pen is kept, the pen's
parts are drawn again on the cage, and the code-built 3D Site and cast are the stage (LN367). Twelve units with disjoint
paths. Their contract is `games/beast/client/shape.tsx`.

## The base

- **What "the last result" holds.** Round 9 (a look-fix round) was orphaned when the owner sent the run back
  (journal row 893). It left no commit and has no result folder. Its base, round 8's lane, is the client at
  `d6710594b` minus `client/skin/` (the 3D files Codex added; `git diff d6710594b yard/beast/T7-carried-r10 --
  yard/games/beast/client`). The combo join (`a8e760e0b`, `yard/notes/combo-plan.md`, "The Beast") took the trunk's
  cage whole and took none of the 37 client files: 14 of them import `mechanics/pen`, which is gone. It also left out
  `art/{screens.ts,art.test.ts,vitest.config.ts}`, the readers, the lane's 93 new finals and its packet changes.
- **What carries.** The owner said the story, the style and the look stand as built (LN192). Round 9's gate passed
  every gate check, and only the band `art.screens` failed (`run/verdicts/T7.json`, 2026-12-12). So the run pages,
  the dress, the cover, the look, the words, the intro, the motion and the frames carry, less the pen. The fight's
  page and its turn are drawn again on the cage.
- **What the cage asks of the screen.** It is in `docs/yard/beast/mechanic/synthesis.md` sections 2.1 to 2.9, 5 and
  9, and in the asks this stage must close (`T3-cage-screen`, `T3-noise-count`) and those beside them (`T4-cage-marks`,
  `T5-chalk-shown`). The cage view is `mechanics/cage/words.ts` `CageView`.
  - **Gone from the screen:** the door switch, the held door, the days on the door, the pot and the rattle.
  - **New on the screen:** one open cage that things run into in the middle of a turn, its plate showing bars over
    push, a nerve bar that runs past its end for panic, two ends of the turn when the cage is short (hold, or burst),
    Cornered, the cage's marks (Spooked, a prize, Hiding), the big noise, the picks of Last One In and A Hundred Days,
    and the topdeck pause of Read Me the Rules.
- **The gameplay lane is ahead of the trunk** (`yard/beast/T5`, round 8, not merged). It adds `CageView.chalk`,
  `DoorForecast.holdOff` and `.takes`, an `idle` event, and `content/intro.ts` (core `Content.intro`). The client is
  typed on the module's own types, not copies of them, so their merge reaches the client as type errors to follow.
  No unit waits for that merge.

## What is in the lane now

- **Recipe steps 1 to 3** (`notes/harness-X5.md`, "A game's T7"):
  - the template is copied to `games/beast/client/`;
  - `games/beast/game.json` names `"client": "yard/games/beast/client/index.tsx"`;
  - `tsc -p games/beast/client` and `tsc -p games/beast/client/test` are clean.
- **`client/shape.tsx`**, the contract (below). It typechecks. `client/test/shape.test.tsx` holds its names (3 tests,
  passing).
- **`client/vitest.config.ts`** aliases `three` beside React, as round 1's did, for the 3D files.
- **`client/intro.ts`** reads the pack's `content.intro`. Until the pack has one, it uses round 1's three screens word
  for word, so the copy loads on the trunk's pack (the template's throws without one). The words unit owns the file
  from here.
- **The copy on beast's pack:** it loads and scripts 109 frames. The template's `test/frames.test.tsx` fails on one
  line, the frame id `rest`, because beast's Rest is a stop of one thing or another (LN125). That is the frames unit's.
- **The art handoff** (the brief: first, on the content as it stands): `pnpm art:handoff --game beast --out run/`
  wrote `run/art-handoff.json` and `run/art-handoff.md`. It lists 176 keys: 46 with a final and 130 with nothing. There
  was no handoff before it. The integrator writes it again at the round's end, once the look unit has restored the
  finals.
- **Not run:** step 4 (the build) and later steps. They are the integrator's.

## The shape

All of it is in `shape.tsx`. Here is what each part is for.

- **State and actions.** `BeastState` is core's `GameState`, `BeastAction` is core's `Action`, and the keys are the
  pack's own. Nothing is staged in the client (decision 1).
  - Both ends of the turn are legal actions of the pack: `endTurn:press` always, and `endTurn:hold` while the cage is
    short and holding would not end the run (cage `endTurn.menu`).
  - Each end is its own control: the play disc (`CONTROL.endTurn`) presses, and `CONTROL.holdDoor` holds.
  - The template's `legal` drops every end-turn payload but `""`. Beast's engine keeps both payloads.
- **Observation.** `BeastObs = Observation & { turn, block, inCells, wonLast, owed, fallen }`. It is an intersection,
  so every template page reads it unchanged.
  - **`turn: CageTurn | null`** exists only while a fight waits on the player. It holds:
    - `cage`: the cage's view;
    - `dare`: the dare's view;
    - `ends: EndOffer[]`: each end, read from core `endTurnPlan` and `endTurnNames` and the cage's forecast. Each
      offer gives its name, what the door does, the health it takes, who it catches or lets out, whether it clears
      the room, the hits after it, and the dares it judges;
    - `previews`: each legal play's effect on the cage, read by playing it on a copy. They give the bars, the push,
      the forecast, his Block, Hype and the big noise, who runs in, and each thing's Fright, panic, push and place;
    - `played`;
    - `chalk`: `CageView.chalk` once the module carries it, and 0 until then.
  - **`block: BlockCell[]`**: his cells from the cage's run state, each with its heads, kinds, classes and days. The
    days are the plan's rows climbed since the cell was shut, plus a hundred for A Hundred Days (synthesis 5).
  - **`fallen: Fallen[]`**: the people on the floor of this room (LN203 to LN208). The data is
    `games/beast/art/fallen.ts` `fallenIn(runSeed, act, row, caseId)`.
- **Local and Model.** These are round 1's, with `restSeen` added to `Msg` as the template has it.
- **Shared names.**
  - Figures: `HERO`, `thingFigure(uid)`, `fallenFigure(n)`.
  - Zones: `ZONE`, which adds `exhausted` for cards that are "Used up".
  - Places: `WHERE`. A thing is `loose`, in the `cage` or `shut`.
  - `DROP`: loose things only. A thing in the cage is no target (2.4).
  - Controls: `CONTROL`.
  - Numbers: `VALUE`. It covers the cage's bars, push, short, Hype, noise, chalk, cells and caught; each thing's
    Fright, nerve, panic, push and out; each end's takes and lets; the dares; the hits; the bell; and the block's
    cells and days.
  - Glyphs: `GLYPHS` (a closed list; the pen's are gone, the cage's are added), plus `CLASS_GLYPH` and `MARK_GLYPH`.
  - Art: `THING_ART` (the eight things, unchanged), `HERO_ART`, and `ART`, which adds `fallen(role)`.
  - Frame tags: `COMPOSED` and `SCENES_SHOWN`. Their names are kept, because the references and the band read them.
- **The layout** (`Layout`, `layoutOf`). The fight, the cage, the fallen and the facts read one layout:
  - the stage, his place, the open cage and its plate;
  - each thing with how it stands (`loose`, `cage`, `shut`);
  - the fallen, the hand, the ends and the piles.

  One cage stands on the floor between him and the room. A thing that reaches its nerve is laid inside it from that
  step on, and the stage walks a re-laid figure to its new place (`stage/director.ts`, the feet that moved). That is
  T3-cage-screen (6). A shut thing stays down in its own cage (packet 9; LN40), clear of the open cage.
- **The cage's parts** (`cage.tsx`). Their props are in the shape: `CagePlateProps`, `ThingLineProps`, `EndsProps`,
  `CageCountsProps` and `DareChipsProps`. `fight.tsx` places them, so the cage unit and the fight unit work at once.
- **`Look`.** `cage` (the open cage, drawn in code), `cell`, `cagePainted`, `tally` (the days on his block), `camera`,
  `figureArt`, `backdrop` and `cardArt`. The pen's `heldDoor` is gone.
- **Exports by file.** A table near the end of `shape.tsx` lists them. `index.tsx` wires them. `engine.tsx`
  re-exports `Model` and `Shape` from the shape, because the template's tests import them from there.

## The units

No two units share a path. Each unit:

- reads `shape.tsx`, the recipe, the packet, the synthesis's sections 2, 5 and 9, and round 1's version of its own
  files (`git show d6710594b:yard/games/beast/client/<file>`);
- ports what does not involve the pen and draws the rest again on the cage;
- typechecks only its own files: `node_modules/.bin/tsc -p games/beast/client 2>&1 | grep '^games/beast/client/<file>'`
  (and likewise for the test project, `-p games/beast/client/test`);
- runs only its own tests: `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/<file>`;
- never runs `pnpm gfx`, `pnpm gfx:input` or the gate, which are the integrator's;
- holds every string a player reads to `docs/yard/harness/WORDS.md`, B5.22 (the Site's own way of talking) and the
  send-up lines (LN12, B5.26);
- makes no new flat picture and runs no image batch (LN193, LN200). Where something needs a picture, the unit uses the
  nearest one the game has, or a stand-in drawn in code in the packet's inks, and lists it for the 3D redo;
- changes `shape.tsx` only by asking for the change in its report;
- gives every defect it finds a regression test that fails without its fix;
- writes nothing outside its paths, and files an ask (`run/asks.jsonl`) for a need in another lane's paths or in the
  shell.

`client/` below is `games/beast/client/`.

| Unit | Paths | Delivers | Answers |
|---|---|---|---|
| engine | `client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/test/engine.test.tsx`, `client/test/rest-seen.test.tsx` | `engine`, `turnOf`, `slice`, `healedBefore` | LN155, LN156 on the cage |
| cage | `client/cage.tsx`, `client/test/cage.test.tsx` | `CagePlate`, `ThingLine`, `Ends`, `CageCounts`, `DareChips` | T3-cage-screen (1) to (5), T3-noise-count (1) and (3), T4-cage-marks, T5-chalk-shown |
| fight | `client/table.tsx`, `client/fight.tsx`, `client/gestures.tsx`, `client/test/fight.test.tsx`, `client/test/hand.test.tsx` | `layoutOf`, `sceneOf`, `encounterOf`, `Fight`, `fightKeys`, `endTurnKey`, `gestures` | T3-cage-screen (6), T3-noise-count (2), LN185 (1), LN165 (1) |
| fallen | `games/beast/art/fallen.ts`, `client/fallen.tsx`, `client/test/fallen.test.tsx` | `fallenIn`, `FALLEN_ROLES`, `fallenFigures`, `FallenSpots` | LN203 to LN208 |
| pages | `client/views.tsx`, `client/grid.tsx`, `client/behind.ts`, `client/test/pages.test.tsx`, `client/test/run-pages.test.tsx`, `client/test/ahead.test.tsx`, `client/test/removal-ends.test.tsx` | `viewsOf`, `route`, `removalEnds`, `layerOf`, `mapGlyphs`, `MARKS` | LN21 to LN23, B5.27, LN169 (1), LN185 (2), LN171 off the fight |
| dress | `client/dress.tsx`, `client/cover.tsx`, `client/test/dress.test.tsx` | `DRESS`, `DiscFace`, `Cover` | LN17, LN18, LN24 to LN27, LN19's captions |
| look | `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/skin/world.ts`, `client/skin/cast.ts`, `client/skin/theatre.tsx`, `games/beast/art/tables.ts`, `art-runs/yard-beast/final/gloss/*.png`, `art-runs/yard-beast/final/gloss/*.webp`, `art-runs/yard-beast/final/gloss/manifest.json`, `art-runs/yard-beast/catalog/**`, `client/test/look.test.tsx` | `art`, `stage` (renderer `Theatre`), `look`, `skins`, `PALETTE`, `CHALK`, `glyphs` | LN367, LN193, LN200, LN28 (restored) |
| motion | `client/beats.tsx`, `client/test/beats.test.tsx` | `cues` | |
| frames | `client/facts.tsx`, `client/test/facts.test.tsx`, `client/test/frames.test.tsx`, `client/test/frame-claims.test.tsx`, `client/test/sweep-sample.test.tsx`, `client/test/unclaimed.test.tsx` | `facts`, `frames` | |
| words | `client/index.tsx`, `client/intro.ts`, `client/credits.ts`, `client/hard.ts`, `client/audio.ts`, `client/test/words.test.tsx`, `client/test/tips.test.tsx` | the client's wiring, `words`, `INTRO`, `CREDITS` | LN230, LN356, LN119, LN160 (kinds) |
| screens | `games/beast/art/screens.ts`, `games/beast/art/tsconfig.json`, `games/beast/art/vitest.config.ts`, `games/beast/art/art.test.ts`, `art-runs/yard-beast/final/gloss/screens/**`, `art-runs/yard-beast/final/gloss/scenes/**`, `docs/yard/beast/style/references.json` | the screens tool, the composed screens, LN29's and LN34's records | LN383 (the carried screens) |
| packet | `docs/yard/beast/style/packet-gloss.md`, `games/beast/style/poses.json` | the packet's slice sections, drawn on the cage | T3-cage-screen's packet half |

The integrator owns what is left:

- `games/beast/game.json`;
- `client/shape.tsx`, `client/tsconfig.json`, `client/test/tsconfig.json`, `client/vitest.config.ts` and
  `client/test/shape.test.tsx`;
- `games/beast/readers/**`, the cold read's answers.

### engine

- **`engine: Engine<Shape>`**, the template's over core's state with no wrapper. `schema` is core's `SCHEMA`. A
  round 1 save (a wrapped state, schema `SCHEMA * 100 + 1`) is refused and not migrated: it is the pen's game, and the
  pinned shelf build still plays it.
  - `legal`: every legal action of the pack, both end-turn payloads included.
  - `observe`: `{ ...observe(game, state), turn: turnOf(game, state), block, inCells, wonLast, owed, fallen }`.
    `fallen` is `fallenIn` on the run's seed, the act, the plan's row and the case, in a fight; otherwise it is empty.
  - `name`: protocol `spokenName`, with each end by its `endTurnNames` entry.
  - The rest is the template's.
- **`turnOf`** (`turn.tsx`):
  - It is null off a fight's player turn and during a pending choice.
  - `ends`: for each payload the pack offers, read from `endTurnPlan` (its `mech` events give who is shut and who
    gets out), from the cage's `DoorForecast`, and from the hits after the end.
  - `previews`: step each legal play on a copy and read the cage view and his Block after it.
  - `chalk`: `(cage as { chalk?: number }).chalk ?? 0`, until the module's type carries it.
- **`slice`**: the template's without `dug`. `healedBefore` is kept, because `test/rest-seen.test.tsx` reads it.
- **Tests** (`test/engine.test.tsx`):
  - Keys recorded from a new run (plays, both ends, a stop, a reward) replay to the same final state.
  - Each end's offer is what its press does: on a shut, on a short cage held, and on a short cage burst.
  - A preview is the cage after the play.
  - LN155 and LN156's instance on the new rules (The Tenant, Hard, run seed 3919102971). A moth frightened past its
    nerve is offered both ends, each with its price. After the burst, the moth is loose at half its nerve and
    Cornered once, and the fight is played on to its end.

### cage

The fight's own parts, drawn by `fight.tsx` at the layout's rects. Each count's hover is the sentence of synthesis
2.9's table: what raises it and what it does (LN172, LN174).

- **`CagePlate`** (T3-cage-screen (1)): "6 / 7", meaning bars over push, all turn. When the cage is short it is drawn
  in the Site's hazard yellow with the `short` glyph, never in red (the packet). While a card is held or hovered, the
  plate shows the preview's numbers.
- **`ThingLine`**, drawn under each thing:
  - T3-cage-screen (2) and (3): the nerve bar that Fright fills, which runs past its end in his chalk for panic; and
    the class mark with the thing's push.
  - (5): Cornered as a chip with its count.
  - T4-cage-marks: Spooked, a prize and Hiding, each as a chip with the hover from `MARKS`.
  - T3-noise-count (3): the pick mark, on the thing that Last One In or A Hundred Days would take, while such a card
    is held. The card itself is greyed with the pack's reason when nothing fits.
  - The intent stays the shell's chip.
  - The plates are drawn as the kept style drew them: a pill under the figure, so that the rows under the feet stay
    calm. That is LN185 (1) and the cause named by round 8's premise.
- **`Ends`** (T3-cage-screen (4)):
  - The play disc (`CONTROL.endTurn`, drawn with `DiscFace` from `dress.tsx`) presses. Its tooltip and accessible
    name are its offer's name, and its label says "End turn" (LN24, L61).
  - While the pack offers `hold`, a second control stands beside it (`CONTROL.holdDoor`), with its own name and the
    health it takes.
  - Under each end: the hits after it, and who it catches or lets out.
- **`CageCounts`**: Hype on his plate, once a card names it (LN175: as built). The big noise is a number on the
  speaker by the cage, in a deck that reads it (T3-noise-count (1)). The Stick of Chalk's waiting Fright is drawn while
  `chalk > 0` (T5-chalk-shown). The powers down are listed in a card's words, behind a hover.
- **`DareChips`**: each open dare's bet, forfeit and pay, and each forfeit due or owed.
- **Not drawn:** the pot, the days, the door switch, energy. The tin of chalk is gone.
- **`data-tip-clear`** goes on every count a card changes (LN230).
- **Tests** (`test/cage.test.tsx`):
  - every number drawn is the view's or the turn's, by `data-value-of`;
  - the short plate reads `short`;
  - two ends are drawn only while `hold` is offered, each named by its offer;
  - the pick mark shows only on the picked thing while its card is held;
  - every chip has its tooltip;
  - no ink on these parts is red or orange.

### fight

- **`layoutOf`** gives the `Layout`. It must fit three loose things, three in the cage, the cells shut this fight, his
  plate and nine cards inside 1024 by 768 with nothing clipped or overlapping, at every size of the grid. The tallest
  figure stands at least half the figure band (`screen.figure-size`), and the words at rest stay within
  `screen.words-at-rest-fight`.
  - The furniture under the figures' feet stays calm (round 8's premise; `cells` had 0.3 of a point of room at 1920).
    Read each step with the premise's probe (`run/results/T7/r8/p0/premise.md`) and say in the report what it moved.
  - The boss (LN165 (1)) is drawn with dread by his size in the frame and the light (the theatre's rim), without a
    new face.
- **`sceneOf`**:
  - the Beast (`HERO_ART`, facing right);
  - each thing by its stand: loose in the room; in the cage inside `Layout.cage`; shut as `down` from
    `observation.screen.caged`, so a reload shows the cells (LN40);
  - the fallen as bystanders (`fallenFigures`);
  - the backdrop `look.backdrop(case)`, and `bandTop`.
- **The fight page**:
  - the stage, then `look.cage` over the open cage (bars in front of what is in it), and the cage unit's parts at
    their rects;
  - the hand with the shell's `handRow` (`wholeLeast` 96, `wholeMost` 7; LN160);
  - the piles `draw`, `discard`, `played` and `exhausted`, each a `data-zone`;
  - an aimed card dragged onto a loose thing (`DROP.thing`), and any other card dragged onto the stage;
  - the previews while a card is held or hovered;
  - `FallenSpots`;
  - the pending choice of the hand: Read Me the Rules' topdeck, as the shell draws it, with one line saying the card
    comes back first next turn (T3-noise-count (2)). It never hides the hand and never looks like the turn's end
    (L100).
  - Nothing of the fight is drawn before the view holds it, and no plate or intent before its figure stands.
- **`fightKeys`**: E presses and H holds, each key named in its control's tooltip.
- **`gestures`**:
  - a drag for a play: onto its target, or onto the stage;
  - a click on `[data-control="end-turn"]` for `endTurn:press`, and on `[data-control="hold-door"]` for
    `endTurn:hold`;
  - a click on its `data-action-key` for everything else.
- **Tests** (`test/fight.test.tsx`, and the template's `test/hand.test.tsx`, kept):
  - the layout fits at the grid's sizes;
  - every legal action of the worked example's first turn (synthesis 11) has a gesture whose target is on the page;
  - a thing in the cage has no drop target;
  - a thing that runs in is laid in the cage on the next scene;
  - a reload draws the shut things down.

### fallen

- **`fallenIn`** (`games/beast/art/fallen.ts`):
  - It is a pure function and the same every time for the same run seed, act, row and case.
  - Most fallen are in the run's first rooms, with now and then one later (LN203).
  - Roles are D-class, scientist and soldier. Each person carries how many of his videos they liked and whether they
    subscribed (LN205).
  - No rule, card, count or check of play reads it (LN206, LN208).
- **`fallenFigures`**: each person is a `bystander` figure lying on the floor (`ART.fallen(role)`), clear of every
  fighter's place.
- **`FallenSpots`**: a hover target over each person (`data-fallen`, not a control, no action). Its tooltip gives
  their viewer status in words a person would say. No text a player reads says that they change nothing (LN207).
- **Their pictures** are listed for the 3D redo through the look unit's art tables (LN208).
- **Tests** (`test/fallen.test.tsx`):
  - the same input gives the same people;
  - over many seeds, the first rows hold more people than the later ones;
  - a fight's steps are the same with the fallen and without them;
  - the tooltip says the two facts.

### pages

Ported from round 1's `views.tsx` and `grid.tsx`, less the pen.

- **The run on the Site's plan** (LN21 to LN23, B5.27):
  - the shell's `RunMap` with the plan's inks (LN124);
  - the marks of a room walked past, in this game's glyphs (LN40);
  - each stop's kind seen ahead (LN22, L20);
  - a Hard stop shows what it pays, a trophy, before it is taken (B5.24-harder-shown).
- **Other pages:** the reward, with a trophy offered (`ThingOffer`); Rest or study (one stop of either kind, LN125);
  Stores; the ending, won or lost; the drawers; `title: Cover`.
- **Nan's shop** says why the last Put Up Bars, Duck and Hello, Everybody! are never taken out (cards marked
  `kept`; LN169 (1), LN185 (2)). The test plays to a shop.
- **His block between fights:** each cell, with its heads and its days as his chalk tally, and "cells N" on the run
  line. The days live there and nowhere in a fight (synthesis 5; LN171, LN181).
- **Money:** prize money on every page of a run (`BarItem valueOf="gold"`; LN294).
- **Tests:** the template's (`pages`, `ahead`, `removal-ends`) are kept. Round 1's `run-pages` is ported, less the pen,
  with the shop's kept cards and the block's days added.

### dress

- **`DRESS`**, round 1's, kept as it was, with the dated comments on the owner's examples LN17 and LN18:
  - the player window;
  - the bar: the host's face, the counts, and the dress's eye, thumb and bell. The bell is `inCells`, and each count
    has its `DressItem.tip` (LN230);
  - the chapter;
  - the captions: the old thing's line to him, at most twelve words (LN19);
  - the play disc's drawing, and the like-and-subscribe joke beside it in his chalk (LN27).

  It must read as a video louder than a thin line and one bar (LN26), and never cost a control its plain words (LN24,
  L61-dress, LN24-controls).
- **`DiscFace`** is exported here. The cage's `Ends` and the cover both draw it.
- **`cover.tsx`**: round 1's title page as his video's cover, on the 3D `Broadcast` (`skin/theatre.tsx`), free of the
  pen. It has "Like & shut the door" and a tooltip on every control.
- **Tests:** round 1's dress tests, less the pen.

### look

- **`skin/world.ts`, `skin/cast.ts`, `skin/theatre.tsx`**: taken byte for byte from `d6710594b` (LN367). `stage.renderer`
  is `Theatre`. The shell keeps the 2D stage for no WebGL2, for `?nowebgl` and for a stage that throws, and the screen
  checks read the 2D stage.
- **The finals.** Restore from `d6710594b` the finals round 1's look holds that the trunk lacks (decision 4):
  - 21 added and 9 changed under `art-runs/yard-beast/final/gloss/`: the rooms, the drain hands, the thousand eyes,
    the guard caged, LN28's repainted attacks and the intro's second picture;
  - its `manifest.json`;
  - `art/tables.ts`;
  - `catalog/gloss/jobs.json`.

  Not `raw/`, `rejected/`, `batches/` or `jobs/`. The pictures are in Git LFS, and the lane's are real files.
  Restore them with LFS smudging on (`git checkout d6710594b -- <paths>`), because the build and the 2D stage read
  them. Check that every file the manifest names is on disk before the unit ends.
- **`art`**: every final by its name; stand-ins in the packet's inks for every key with no final. `fallen/<role>`:
  - on the 2D stage, a figure lying, drawn in code;
  - in the 3D cast, the nearest rig laid flat (the office guard for a soldier).
- **`look`**: `cage`, the open cage drawn in code (packet 9: a steel base and top, four thick bars and his pink tag,
  never mesh across a figure); `cell`, `cagePainted`, `tally`, `camera`, `figureArt`, `backdrop` and `cardArt`.
- **`skins`**: the packet's palette (section 1). Nothing on a fight's frame is red; his pink is his alone.
- **`glyphs`**: every `GlyphName`.
- **`art/tables.ts`**: the fallen and the Site's damage, as subjects listed for the 3D redo (LN208), so the handoff
  names them.
- **Tests:**
  - every glyph is drawn;
  - every final the tables name exists;
  - every thing draws idle, attack, hit and defeat as a final or a stand-in;
  - no 2D skin token is red, orange or near black. The 3D world's own palette is Codex's and the owner's, and is not
    held to this.

### motion

The cage's public events (`CageEvent`) as the shell's beats.

| Event | Beats |
|---|---|
| `ran` | the thing's pose as it runs, after the card's own beats; the next scene lays it in the cage |
| `shut` | a `defeat` beat for each caught thing, which stays |
| `held` | a hit on him for the price, not blocked |
| `burst` | each thing out, with a Cornered status beat |
| `locked` | one `defeat` beat |
| `calmed`, `found`, `prized`, `panicked`, `counted` | status beats |
| `cut` | the guard's attack, then a hold on the plate |
| `barsUp`, `barsDown`, `hypeUp`, `hypeSpent`, `power`, `megaphone`, `louder` | holds on their numbers |
| `arrived` | `arrive` |

- **A scare** is his attack, then the hit of each frightened thing. Fear is painted, never a move made in code
  (packet 10).
- **Cards** fly from the hand to `played`, from `played` to the discard as the turn ends, and to `exhausted` when used
  up.
- **Weights** are set by role. The Beast is `medium`.
- **Tests:**
  - a press that shuts on two gives two defeat beats, and both stay;
  - a run-in comes after the card's beats;
  - a burst gives Cornered beats;
  - a held door hits him for its price;
  - a scare gives his attack, then its hit.

### frames

- **`facts`**: `budgets`, `truth` (every `VALUE` the page draws), `where` (`WHERE`), `reach: ["hand"]`, `pending`,
  `staging`, `figures` and `scenes`.
- **`frames.scripted`**. Each state is built through `engine` from a new run, by keys. The frames are:
  - the title, its settings, and the new run;
  - the intro's screens (`intro`, `intro-screen:<n>`, `scene:intro-<n>`);
  - each case's first turn;
  - the composed screens:
    - `compose:cells`: a moth in the cage, the bars short, both ends offered;
    - `compose:eyes`: the worked example's first turn;
    - `compose:caged`: a door just shut;
    - `compose:boss`: the boss, with his line;
    - `compose:run`: the plan;
  - a run-in in the middle of a turn; a burst with Cornered things; a held door; Read Me the Rules' topdeck pause;
  - an open dare; Hype and the big noise drawn; A Hundred Days' pick;
  - a room with the fallen;
  - his block with days; a reward with a trophy; Stores; the shop with the kept cards; Rest; study;
  - a hand of nine; the deck drawer; the act's close (`scene:act1-close`); the ending, won and lost.
- **Tests:** the template's (`frames`, `frame-claims`, `sweep-sample`, `unclaimed`), with a frame for the rest page
  that `frames.test` names. `test/facts.test.tsx` checks:
  - every case of the pack has a frame;
  - each composed screen and scene has exactly one frame;
  - every save loads;
  - `truth` gives every field the frame's page draws.

### words

- **`index.tsx`**: `clientWith(DRESS)` with the game's skin, art, glyphs, gestures, facts and frames, and these words:
  - the title and the hook come from the manifest through the build's env;
  - `kinds` (LN160);
  - `keywords` in a person's words for every term the cards and plates say: Fright, nerve, panic, push, bars, Loud,
    Quiet, Hype, the big noise, Cornered, Spooked, Starstruck, prize, Hiding, cell, Safe, Euclid, Keter, dare,
    forfeit, Used up and Block;
  - `credits`, `hard` and `rarityRoom` (LN230).

  `audio` stays null. The ambient beds are G5's (LN202).
- **`intro.ts`**: the pack's intro when it has one, round 1's three screens until then. The call is told once, as the
  third picture (LN119). If row 1's scene in the content tells the call again, file an ask to gameplay.
- **`credits.ts`**: each of the bible's `credits/` strings as written (`credits/entries/scp-3125`), the SCP Wiki's line
  (ask T1-credits), and "What the game makes from it is shared under the same licence." (LN356).
  `page.credits-shown` gates it.
- **Tests:**
  - the intro is two or three screens, each with a picture and one or two lines;
  - every keyword is a term that some card or plate says;
  - the credits hold the bible's strings as written;
  - the template's `tips` test is kept.

### screens

- **`games/beast/art/screens.ts`**: round 1's tool from `d6710594b`, with its `tsconfig.json`, `vitest.config.ts` and
  `art.test.ts`, made to run on the current harness. It serves a build and photographs each `compose:` frame at every
  size of `SIZE_GRID` into `final/gloss/screens/`, and each `scene:` frame into `final/gloss/scenes/`. It closes every
  browser and server it starts. Prove it on a template build into scratch.
- **The carried patch is dropped** (LN383, decision 3). Its 27 files are the pen's page at round 8. The integrator's
  build writes this round's screens over them.
- **LN29 and LN34**, from the checkout's root, before the gate: the `record.ts --style-screens`, `--carry-scenes` and
  `--style-scenes` lines that round 1's report gives, into `docs/yard/beast/style/references.json`.

### packet

- **`packet-gloss.md`**: the packet says that the slice's parts "come to the trunk with the slice's next round". Bring
  round 1's slice sections (`git show d6710594b:docs/yard/beast/style/packet-gloss.md`) less the pen, and add:
  - the cage on the fight screen, in the style's words: the open cage, things running in, the plate showing bars over
    push, the nerve bar past its end, Cornered, the two ends. This is T3-cage-screen's packet half;
  - the 3D stage (LN367), and where the 2D fallback stands;
  - the fallen staff and the Site's damage, listed for the 3D redo (LN203 to LN208, LN193);
  - that the tin of chalk is gone, because the game spends no energy.

  No look changes (LN192).
- **`style/poses.json`**: unchanged, unless the fallen need a pose named there.

## The order

1. **All twelve units at once.** No unit waits on another's code, because each one codes against `shape.tsx`. The
   look unit restores the finals first, so the others' local renders draw pictures.
2. **The integrator**, from `yard/`:
   1. Gets `tsc` clean on `games/beast/client` and on `games/beast/client/test`, and the client's tests green.
   2. Adds `art.screens` to `games/beast/game.json` once the screens unit has written the tool.
   3. Runs `pnpm gfx --game beast` (step 5), then `pnpm gfx:input --game beast` (step 7), on one build. Reads the
      recorded-run spec again (LN169 (1)).
   4. Runs `node games/beast/art/screens.ts` on that build.
   5. Writes `node packages/shell/bin/stage-sample.ts --game beast --out run/results/T7/r10/p0/stage-sample.json` and
      names it in the report.
   6. Writes `pnpm art:handoff --game beast --out run/` again and names its changes.
   7. Runs `pnpm yard check --stage T7 --game beast`.
   8. Runs the cold read last: `node harness/readers/stage.ts --game beast --question words`.
   9. Answers T3-cage-screen and T3-noise-count with `pnpm yard ask --answer`, from the fight's page, the cage's parts
      and the packet's section. Answers T4-cage-marks and T5-chalk-shown where the work met them.
3. **The build to play**: `pnpm yard play --game beast --build`. The lookers play it by mouse at 1440 by 900 and at
   1024 by 768. LN185 (3) asks two readings of them, each under its own heading:
   - the first-timer says what each count does, before reading any tip and again after the run;
   - the rules looker plays the safest slow line he can find.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Both ends of the turn are the pack's own keys, each its own control: the play disc presses, and a second control holds while the pack offers it. Nothing is staged in the client | Round 1's door switch and one disc | Synthesis 2.6: "the control offers two ends, each with its price"; T3-cage-screen (4); cage `endTurn.menu` offers `hold` only when the cage is short. The frames runner fails a legal action with no control | Put a staged payload back in `BeastState` and draw one disc |
| 2 | The slice is ported from round 1's client (`d6710594b`) onto the copied template, the pen's parts drawn again on the cage | Build every page fresh from the template | LN192: the look stands as built. Round 9's gate passed every gate check but the band. The combo plan names `d6710594b` as where the cage's T7 starts | Drop the port instructions from the units |
| 3 | The carried patch (LN383) is dropped whole | Apply it | Its 27 files are composed screens and scenes of the pen's page at round 8. The page they show is gone, and the band reads screens of the build it is given | `git apply run/results/T7/r10/carried.patch` in the lane |
| 4 | The finals round 1 holds and the trunk lacks (21 added, 9 changed) are restored from `d6710594b` with their manifest, art tables and catalog | Stand-ins for every one of them | LN200: build "with the pictures it has"; these are painted pictures of the look the owner accepted, not new ones. The combo plan kept them out only because it followed the trunk's art run, and keeps them reachable at `d6710594b` | Take those paths out of the look unit |
| 5 | The fallen staff are stage bystanders with hover targets drawn by the page. Their data is `games/beast/art/fallen.ts` | Data in the pack (the gameplay lane), or props built into the 3D world | LN208: "the game's data says which rooms hold whom", and no rule reads it. The 3D canvas takes no input, so a hover must be the page's. Dress data in the graphics lane needs no ask | Move `fallenIn` to `content/` by an ask to gameplay |
| 6 | One cage stands on the floor, and a thing that runs in is laid inside it, so the stage walks it there | Round 1's door drawn over each thing where it stood | T3-cage-screen (6): "drawn running into the cage in the middle of the turn". Synthesis 2.4: one cage | Lay in-cage things where they stood, and draw `look.cage` over each |
| 7 | A shut thing stays on the stage, down in its own cage, clear of the open cage | It leaves the stage | Packet 9 ("a caged figure is drawn at its full size"); LN40 (draw the caged from `screen.caged`); defeat look `stays` | Give the shut things defeat look `fade` |
| 8 | A round 1 save is refused, not migrated | Migrate it | Its state is the pen's (`{ inner, door }`) and its content hash is another game's. The shelf's pinned build still plays it (LN186) | Add a `migrateSave` |
| 9 | The intro reads the pack's own when there is one, and round 1's three screens until then | Wait for the gameplay lane's `content/intro.ts` | The template throws without one, and the trunk's pack has none. B5.24-intro-pictured gates the intro at this stage | Delete the fallback once the pack has the intro |
| 10 | No sound in the slice | Wire a sound table | LN202 is held at G5 and J1. Beast has no audio stage's work yet | An ask to G5 |

## Asks

- **This stage closes** T3-cage-screen and T3-noise-count. The integrator closes each from the units' work. T4-cage-marks,
  T5-chalk-shown, T2-credit-3125 and T1-credits are met by the cage and words units, and the integrator answers them
  where the work does.
- **No new ask from me.**
- **T7-pen-source** (to the harness) asks a source for the pen's own Fright. It is moot, because the cage names its
  card (`mechanics/cage/port.ts`).
- **Gameplay asks still open, about lines in the content:** T7-loss-report, T7-tenant-moth, T7-close-true,
  T7-ruth-cold, T7-room-lines, T7-won-speaker, T7-act1-wall and T7-cell-nine-line. They are not this round's to mend.

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 115 rows each time, LN6 to
LN383, the same as the brief's launch list. The result lists each row as taken or not mine. In short:

- **Taken by the units:**
  - fight and cage: LN152, LN153 and LN170;
  - engine: LN155 and LN156;
  - pages: LN171, LN181, LN169 (1) and LN185 (2);
  - cage: LN173, LN182, LN175, LN179 and LN184, by what the screen shows;
  - fallen: LN203 to LN208;
  - look: LN367, LN193 and LN200;
  - dress: LN17, LN18 and LN24 to LN27;
  - words: LN230, LN356, LN119 and LN160;
  - screens: LN29 and LN34;
  - me: LN383 (decision 3).
- **Not mine:** LN43 and LN115 name the pen's module, which is gone, so they are not mine. The rows placed at other
  stages are theirs.

## Done and open

Done:

- The base was read and stated: the trunk holds no client, and round 1's is at `d6710594b`.
- Recipe steps 1 to 3 are in the lane. The contract `shape.tsx` is written and holds by its test, and the copy loads
  on beast's pack.
- The art handoff is written to `run/art-handoff.json` and `run/art-handoff.md`.
- The split into twelve units with disjoint paths, the order, and ten decisions.

Open:

- The Stick of Chalk's waiting Fright is drawn only once the module's `CageView` carries `chalk`. That is in the
  gameplay lane, not yet on the trunk. Until then the client reads 0.

Left:

- Every unit's work.
- Recipe steps 4 to 9, the screens, the stage sample, the art handoff again, the gate and the cold read: the
  integrator's.
- The lookers' play by mouse at two sizes, with LN185 (3)'s two readings.
- `art.screens`: the furniture under the feet (round 8's premise), and the 11 scenes under the hue line, which were
  never probed. Both are read again only on this round's screens.
