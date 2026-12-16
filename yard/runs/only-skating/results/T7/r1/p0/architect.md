# T7 r1 p0: architect

Stage T7 (the slice) of `only-skating` (*Only Skating*), round 1. Lane: graphics (`yard-trunk-lanes/only-skating/graphics`,
branch `yard/only-skating/T7`), on 93fc65fc8. My changes are uncommitted. Paths are from the lane's root.

**In one line.** The client is the shell over the chassis with the game's pack, unwrapped: the line is the pack's, a
landing is the pack's own `endTurn:land:<uid>` (the line dragged onto a foe, or a click on that foe's landing mark), and
a ride is `endTurn:ride` (the kicktail sticker, which says "Ride on" while a line is open and "End turn" while it is
empty). The engine adds two readings to the pack's observation: every end of the turn priced by the engine's own step
on a copy, and the run's debts. The gods' offer is drawn wherever it is legal. No picture is painted (LN372): finals by
key, stand-ins drawn in code. The work splits into nine units with disjoint paths. Their contract is
`yard/games/only-skating/client/shape.tsx`.

## What is in the lane now

- **Recipe steps 1 to 4** (`yard/notes/harness-X5.md`, "A game's T7").
  - The client template is copied to `yard/games/only-skating/client/`.
  - `yard/games/only-skating/game.json` names `"client": "yard/games/only-skating/client/index.tsx"`.
  - `tsc -p games/only-skating/client` and `tsc -p games/only-skating/client/test` are clean.
  - `pnpm client:build --game only-skating` builds `packages/shell/dist/only-skating/`. It failed at first: the pack had
    no intro, and the client's `intro.ts` throws without one.
  - I did not run step 5 (`pnpm gfx`). That baseline is the integrator's.
- **The pack's intro** (the fix for the build). `yard/games/only-skating/content/intro.ts` is new: the bible's opening
  scene `a1-intro` as three pictured screens, one for each of the scene's pictures, with the bible's own lines. The
  pictures are `panel/intro_city` (painted), `panel/intro_zine` and `panel/intro_road` (stand-ins). `content/index.ts`
  gains `intro: INTRO`. The game's pack, story, data and map tests pass (81). The regression test is in
  `client/test/shape.test.tsx`; it fails without the field.
- **The manifest's graphics lane** now also names `bible/story.ts`, `bible/screens.json`, `content/intro.ts`,
  `content/index.ts`, `test/story.test.ts` and `test/map.test.ts`, all in `yard/games/only-skating/`, for LN282's
  story unit. The guard reads a game's lane paths at the stage's end too, inside the game's own folder
  (`yard/harness/run/guard.ts` `lanesAtEnd`).
- **The contract**, `client/shape.tsx`, and `client/test/shape.test.tsx`: 5 tests, passing.
- **The art handoff**, written twice: `run/results/T7/r1/p0/art-handoff.json` and `art-handoff.md`. Content as it
  stood: 206 keys, 33 with a final, 173 with nothing. After the intro: 208 keys; added `panel.intro_zine` and
  `panel.intro_road`, which the art tables have no words for yet (the look unit writes them).
- **What the pack does, from probes** (my scratch; nothing written to the lane):
  - A run opens on a cold open fight: on seed 7, three Troopers of the Levy on the stairs.
  - A fight's legal actions are the plays and `endTurn:` while the line is empty. Once a trick is played, the ends
    are `endTurn:land:<uid>` for each foe and `endTurn:ride`. Their names are in `endTurnNames` ("Land on Trooper 1 for
    12", "Ride on").
  - The client template's `legal` drops every end of the turn with a payload. Unchanged, it would offer no landing.
  - A trick goes to the discard pile as it is played. The line keeps its number (the line's `trick` event names the
    card). A landing is the `endTurn` block's `landed`, then `hit` and `hp` events, carrying on to the next foe.
  - The gods' offer (`screen.hub`: `mech:debt:take:<gift>`, `mech:debt:walk`) is legal on the reward after the first
    fight, on the opening stash (two parts, take one, beside the wrapped gift) and on the board, until she walks on.
    The template draws no hub (ask `T3-hub-at-stop` is open), so the client draws it.
  - Between fights the observation carries no debts (only `run.carried`). The run's debts are in the state,
    `run.mech.debt`.
  - The map has 9 rows. Its stops are `first`, `fight`, `again`, `hard`, `stash`, `rest`, `shop` and `last`. Each fight
    stop carries its name, its marks (party and spot: "The Levy", "Stairs"), what it pays and its words.
- **T5's lane is not merged here.** Its commits change the line's view: they add `raw` and `ends` (each end priced) and
  drop `held`. They also add an intro of lines to `content/index.ts`. The client never reads `held`. It prices the ends
  itself. Merging the two lanes keeps our pictured intro (decision 5).

## The shape

All of it is in `shape.tsx`. What each part is for:

- **State, actions, events, view: the pack's.** No staging and no `pack` mapping. A sim player plays this engine as it
  is, and undo is the template's.
- **Keys.** `END.land(uid)`, `END.ride`, `END.empty` and `readEnd`. `HUB.take(gift)`, `HUB.walk` and `readHub`.
- **Observation.** `SkateObs = Observation & { turn, owed }`. The pack's observation is untouched, so the template's
  reward, rest, shop and ending pages read it unchanged.
  - `turn: LineTurn | null`. It exists only while a fight waits on the player, with no pending choice. `ends` lists
    every end open now. `sticker` is the end the kicktail carries: the ride while a line is open, the empty end while
    it is empty, and null while neither is legal. `noRide` says why she cannot ride (Grabbed, Whistled), in a person's
    words.
  - Each `End` is priced by stepping a copy of the state with its key and reading the step's own log up to her next
    turn. It holds what a landing deals and spins, the health it takes off each foe and who falls (`took`), and
    whether a 720 lets a debt go (`letsGo`). It holds what their turn then takes off her and the coin a loot takes, and
    what a riding line meets: a bail at whose hit, a Hold spent, or Marble Bearings' save. `after` is null when an
    intent of their turn is hidden (core `endTurnPlan` `unknown`: the Forewarned on a ride). The page then says it
    cannot know, and the copy reveals nothing.
  - `owed: Owed` holds the debts owed (oldest first, each with its gift or none) and the gifts let go. It reads the
    fight's list while a fight stands and the run's otherwise, so the run bar shows the cracks on every page.
- **Local.** `{ aim, rest, scene }`: the template's without `dug`, because the run is travelled on the map.
- **Readings.** `pageObs`, `mechOf` (the fight's `LineView` and `DebtView`), `offerOf` (the hub acts on a page),
  `partyOfMark` (a stop's or case's first mark to the bible's party).
- **Figures (LN331).** Scuff is figure `hero` with art `player`. A foe is `e<uid>`, one id while it stands; a Bailiff
  who comes in has the uid the pack gives him. `ART` names each key: a foe is `enemy/<id>`, a card `card/<id>`, a
  part `relic/<id>`, a fight's plate `bg/city/stair`, `bg/front/trench` or `bg/dome/plinth` by act, the home
  `bg/city/rail`, and the map `map/act<n>`. `cardSlug` and `SEVEN_TWENTY` give the pose beats' names.
- **Page hooks.** `ZONE` (with `line`, where a trick flies), `DROP` (`stage`, `e<uid>`), `CONTROL` (with `line`, where
  the landing's drag starts), `SEL` and `VALUE` (`line`, `spin`, `ridden`, `hold`, `sand`, `debts`, `lands:e<uid>`).
- **Glyphs.** `GLYPHS` is a closed list: the run bar, the line, each gift, each status and mark, the intents by party
  want, the map's stops and the seven spot shapes. `PARTY_FACES` gives one face for each party of the bible.
- **Composed screens.** `COMPOSED`: `fight`, `hard`, `boss`, `run`, `home`, each one frame tagged `compose:<name>`.
- **Exports by file**, with each export's signature: `TurnOf`, `OwedOf`, `SceneOf`, `Keys`, `FightLayout` and
  `LayoutOf`, `RunBarProps`, `OfferProps`, `StandIn`, `Look`, `FaceOf`. The table is at the end of `shape.tsx`.

## The gesture table

| Action | Gesture | Where |
|---|---|---|
| `play:<uid>` with no target | drag the card onto the stage | `SEL.handCard(uid)` to `[data-drop="stage"]` |
| `play:<uid>` aimed (Pressure Flip, Carve) | drag the card onto the foe | `SEL.handCard(uid)` to `[data-drop="e<uid>"]` |
| `endTurn:land:<uid>` | drag the line onto the foe; a click on the foe's landing mark too | `[data-control="line"]` to `[data-drop="e<uid>"]` |
| `endTurn:ride`, `endTurn:` | click the sticker; the E key too | `[data-control="end-turn"]` |
| `mech:debt:take:<gift>`, `mech:debt:walk` | click | `[data-action-key="<key>"]` |
| every other action (travel, take, skip, leave, buy, remove, rest, fix) | click | `[data-action-key="<key>"]` |

The line's drag uses the shell's `startDrag` (`uid` 0, `from` `ZONE.line`, `card` the line's box). The `DragLayer`
draws its ghost through the fight's `faceOf` (the line as a taped cut-out). The play spec gets its drag and its undo
in the first fight.

## The units

No two units share a path. Each unit:

- reads `shape.tsx`, the recipe, the packet (`docs/yard/only-skating/style/packet-hot-rose.md`), the mechanic page
  (`docs/yard/only-skating/mechanic/synthesis.md`, sections 2 to 4, 9 to 11) and `docs/yard/harness/WORDS.md`;
- typechecks only its own files (`node_modules/.bin/tsc -p games/only-skating/client 2>&1 | grep '<file>'`; the test
  project with `-p games/only-skating/client/test`) and runs only its own tests
  (`node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/<file>`);
- never runs `pnpm gfx`, `pnpm gfx:input` or the gate, which are the integrator's;
- imports its types from `shape.tsx`, never from another unit's file except the exports the table names;
- holds every string a player reads to WORDS.md and the belongs lists (B5.26-send-up, LN266, LN281): no name, look
  or design of Warhammer 40,000's;
- changes `shape.tsx` only by asking in its report;
- names every defect it finds with a regression test that fails without its fix.

`client/` below is `yard/games/only-skating/client/`.

| Unit | Paths | Delivers |
|---|---|---|
| story | `yard/games/only-skating/bible/story.ts`, `yard/games/only-skating/bible/screens.json`, `yard/games/only-skating/content/intro.ts`, `yard/games/only-skating/content/index.ts`, `yard/games/only-skating/test/story.test.ts`, `yard/games/only-skating/test/map.test.ts`, `docs/yard/only-skating/story/synthesis.md`, `docs/yard/only-skating/research/research.md`, `docs/yard/only-skating/research/names/searched.json` | LN282's mends in the bible; the intro's words |
| engine | `client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/test/engine.test.tsx` | `engine`, `turnOf`, `owedOf`, `slice` |
| fight | `client/table.tsx`, `client/fight.tsx`, `client/line.tsx`, `client/gestures.tsx`, `client/test/fight.test.tsx`, `client/test/hand.test.tsx` | `sceneOf`, `layoutOf`, `Fight`, `fightKeys`, `gestures`, the line, the landing marks, the sticker |
| pages | `client/views.tsx`, `client/grid.tsx`, `client/behind.ts`, `client/bar.tsx`, `client/offer.tsx`, `client/test/pages.test.tsx`, `client/test/ahead.test.tsx`, `client/test/removal-ends.test.tsx`, `client/test/rest-seen.test.tsx`, `client/test/offer.test.tsx` | `viewsOf`, `route`, `layerOf`, `RunBar`, `Offer`, the zine page |
| look | `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/standins.tsx`, `client/test/look.test.tsx`, `yard/games/only-skating/art/tables.ts`, `yard/games/only-skating/style/poses.json`, `docs/yard/only-skating/style/packet-hot-rose.md` | `art`, `stage`, `look`, `skins`, `PALETTE`, `glyphs`, `standIn`; the packet |
| motion | `client/beats.tsx`, `client/test/beats.test.tsx` | `cues` |
| frames | `client/facts.tsx`, `client/test/facts.test.tsx`, `client/test/frames.test.tsx`, `client/test/frame-claims.test.tsx`, `client/test/sweep-sample.test.tsx`, `client/test/unclaimed.test.tsx`, `client/test/tips.test.tsx` | `facts`, `frames` |
| words | `client/index.tsx`, `client/intro.ts`, `client/dress.tsx`, `client/credits.ts`, `client/audio.ts`, `client/hard.ts`, `client/test/words.test.tsx` | the client's wiring and `words` |
| screens | `yard/games/only-skating/art/screens.ts`, `yard/games/only-skating/art/tsconfig.json`, `art-runs/yard-only-skating/final/hot-rose/screens/**`, `art-runs/yard-only-skating/final/hot-rose/scenes/**`, `docs/yard/only-skating/style/references.json` | the composed screens and their tool |

The integrator owns what is left: `yard/games/only-skating/game.json`, `client/shape.tsx`, `client/tsconfig.json`,
`client/test/tsconfig.json`, `client/vitest.config.ts` and `client/test/shape.test.tsx`; and the run folder's
`run/results/T7/r1/p0/art-handoff.{json,md}` and `stage-sample.json`. Nothing writes `client/skin/`: it is Codex's
(LN329, LN343).

### story (LN282, LN358)

- **The intro.** `content/intro.ts` stands as I wrote it: the bible's `a1-intro`, three pictured screens. The unit
  holds its words to WORDS.md: the hook, who she is, and what stands against her. If the third screen should be
  the Levy's call (`a1-call`, the theme's first party) rather than Wheels's warning, the bible's scene changes, never
  the intro file. In `content/index.ts` it touches only the intro's import and field.
- **LN282**, at the causes T2's referee names (`run/results/T2/r1/p0/referee.md`):
  - finding 3: one rule for the opening choice. `bible/screens.json`'s "Neow" mark says what the pack does: two
    things, take one, and the wrapped gift beside them, taken as well or left.
  - finding 4 with LN281: the Unbending in the intro's first picture (the first line's `when`), and their glance cue
    written from the trope's free parts with none of LN281's cues;
  - finding 5: Lord Alabaster's `a3-boss` line;
  - finding 6: the six lines, in a person's words;
  - finding 7: Gristle the Cook renamed in `cast`. The name reaches the fight through `castName`. The unit searches
    the new name with `yard/tools/research/names.py search` (LN358) and records `taken` for both names. It amends
    `research.md`'s names table and `names/searched.json`, and `test/map.test.ts`'s names list.
  - finding 8, in the bible only: the helper `withTheZine` renamed for its role. The string paths and the party key
    reach the mechanics and the content, so they are ask `T7-story-ids` to gameplay.
  - The story synthesis's sentences these make false (its section 14's cost among them) are amended, each named in
    the checkpoint (`--amends`).
- **Tests**: `test/story.test.ts` holds the opening rule in both places, the renamed name nowhere, and the six lines.
  Loop: the game's story, map, pack and data tests (`node_modules/.bin/vitest run games/only-skating/test/<file>`).

### engine

- **`engine: Engine<Shape>`**, the template's with these changes:
  - `observe` returns `{ ...observe(game, state), turn: turnOf(state), owed: owedOf(state) }`;
  - `legal` keeps every end of the turn (no payload is dropped);
  - `name` reads `endTurnNames` for an end, protocol `spokenName` otherwise.
  - The rest is the template's.
  - `engine.tsx` re-exports `Shape`, `Model`, `Local` and `Msg` from `shape.tsx`, so the template's files still
    compile while the units replace them.
- **`turnOf`** (`turn.tsx`): as `shape.tsx` `End` says. Each number comes from the copy's own log. A loot's coin is
  the `gold` events of their turn. The foe a bail names is the `enemyAct` block it stands in, matched to
  `endTurnPlan`'s `actors` in order. A hidden intent sets `after` to null. `noRide` is in WORDS.md's words.
- **`owedOf`**: from the fight's debt state while a fight stands, from `run.mech.debt` otherwise.
- **`slice`**: the template's without `dug` and `kept`.
- **Tests** (`test/engine.test.tsx`):
  - the plan's example turn 3 (synthesis 9: Wind Up, Kick Turn, 360) prices its landing at 28, with `letsGo`;
  - each end's `took` and `after.takes` equal what stepping that key does;
  - a ride into a hit past Block names the bail and the foe; a ride with Hold names the Hold;
  - a ride past the Forewarned has `after: null`;
  - `legal` offers every landing and the ride;
  - keys recorded from a new run replay to the same state.

### fight

- **`layoutOf`** and **`sceneOf`** (`table.tsx`):
  - Scuff at the left facing right; foes at the right facing left, feet on one line (packet 4: 0.62 of the plate). A
    trooper stands a head over her; a brute, an Attendant and one of the Unbending half again her height. The
    tallest figure is at least half the figure band (`screen.figure-size`).
  - The line sits under her feet, whole inside the box at every size. Three foes and ten cards fit 1024 by 768 with
    nothing clipped or covered.
  - The backdrop is `look.backdrop(case, act)`. `bandTop` is set. The figures are `FIG` ids with `ART` keys and the
    look's lifts.
- **The fight page** (packet 4; synthesis 3; L74, LN172):
  - **The line** (`line.tsx` `Line`), under her feet: one chip a trick (its kind's glyph and what it adds, the name
    behind a hover), the count (`VALUE.line`), the spin dial in degrees with its × (`VALUE.spin`; a 720 marked),
    Ridden (`VALUE.ridden`), Hold pips (`VALUE.hold`), the sand it will lose (`VALUE.sand`), the spot's shape and
    whether it is open. It is `data-zone="line"` and `data-control="line"`: the landing's drag starts on it.
  - **A landing mark on each foe it can land on** (`LandMark`): a rose ring with what it deals on that foe
    (`VALUE.lands`), carrying the key `endTurn:land:<uid>`. Its claims (`data-says`) say `hits` on each foe it takes
    health from (`End.took`) and `costs` on her health (`End.after.takes`). A 720 that lets a debt go shows the
    gods' crack opening. Only the grabber's mark is live while she is Grabbed.
  - **The sticker** (`Sticker`): the kicktail cut, lettered "Ride on" or "End turn" (decision 2). It carries
    `turn.sticker`, says `costs` on her health and draws what a ride meets (a bail and whose hit, a Hold, the save).
    While she cannot ride with a line open, it is drawn off, with `noRide` behind its hover, and the landing marks are
    the way on. It is never dead.
  - **Her plate**: health, Block, and chips for her marks (Grabbed, Roped, Whistled, Winded) and her debts (one
    crack chip with the count, edged violet). Foes' plates carry Rattled, Slowed, Ridden (`closing`), the strongbox
    and Dues as chips. Intents are a glyph by the party's want and a number; sentences sit behind hovers.
  - **The hand**: cost in a rose ring, the pack's text (a reader's "(15 now)" is the pack's), rarity as stars;
    `data-zone` piles; Energy as the skate wheel. Nothing of the fight is drawn before the presented view holds it.
  - **The run bar** is the pages unit's `RunBar`.
- **`fightKeys`**: E presses the sticker. **`gestures`**: the table above.
- **Tests** (`test/fight.test.tsx`; `hand.test.tsx` kept): the layout at the grid's sizes; every legal action of the
  example's first turn has its gesture's target on the page; each landing mark's claims are `turn`'s; the sticker's
  words are "Ride on" with a line and "End turn" without.

### pages

- **`viewsOf(dress)`**: the template's pages kept where they work: reward, Rest (rest or fix), the Shop (Wheels's
  cart), the ending won and lost, the deck and map drawers, `over` (a row's scene and an act's seam).
- **The run on the zine's page** (B5.27-run-page; packet 5; LN20, LN22, LN314 finding 3):
  - the shell's `RunMap` over `ART.map(act)`;
  - each fight stop as its party's face (`partyGlyph(partyOfMark(marks[0]))`) in an inked ring over its spot's shape;
    a hard fight bigger and ringed twice, its pay drawn before it is taken (`screen.harder-way`);
  - a Stash as a marker X, a Rest a sleeping bag, a Shop a rose wheel, the boss big at the far edge;
  - her rose pen line behind her, dotted pencil ahead, scribble over what is gone;
  - the key in plain words along the bottom. No words cross a stop, a line or the skyline.
- **`Offer`** (`offer.tsx`; LN262, LN317, LN321): wherever `offerOf` is not empty (the reward, the opening stash, the
  board, a Rest):
  - each gift in its own place, its glyph, what it gives and "a debt" as its price, carrying its take key;
  - Walk on apart, plainly a way past;
  - the gods' line for the place (the bible's `gods/offer/act-N`) as a caption, not a control.
  - She may take either, both or neither.
- **`RunBar`** (`bar.tsx`): health, coin (`valueOf="gold"`, every page of a run), parts, the debts as the crack chip
  with its count (`VALUE.debts`), the deck, and the map labelled "Map", never "zine" (VOICE.md). The fight draws it
  too.
- **Tests**: a stop for each `travel`; each kind's glyph and each party's face exists; every legal action of a reward
  with the offer has a control; Walk on and both gifts are separate controls.

### look

- **`art`**: every final of `art-runs/yard-only-skating/final/hot-rose` by its name; `hero: "player"`, drawing
  `hero` and `player` alike.
  - `figureArt`: `enemy/<id>`, except the Unbending Sentry, which is `enemy/unbending` (the figure painted for the
    Unbending, decision 7). No other final is lent to another foe.
  - `backdrop`: the case's plate where one exists, else `ART.plate(act)`.
  - `cardArt`: the six card finals are not the pack's ids (`drop_in`, `grind`), so only `kickflip`, `ollie` and
    `carve` match.
  - `map/act<n>` drawn in code: the act's skyline in its inks (the cathedral city for Act 1), old pencil streets, the
    gutter.
- **`standins.tsx`**: every figure, plate and picture with no final, drawn in code in the packet's inks.
  - Each party has its own silhouette and prop (packet 3's table), never a figure of boxes.
  - The metal dead are silver, not bone (LN314 finding 4).
  - Each stand-in has idle, attack and hit.
- **`stage`**:
  - poses idle, attack and hit; a boss adds contact and defeat; hit `flash`; defeat `split`;
  - Scuff's lifts (the pop);
  - `RENDERER` stays null, the one line to set when a Codex commit is merged (LN343, LN369).
  - The fight's ground is dark with a paper rim round each figure where the shell can draw it (LN314 finding 1). If
    the 2D stage cannot, the unit files an ask to harness naming the shell's file.
- **`skins`** and **`PALETTE`**: the packet's inks in one place, so the owner's pick of finish (`T6-finish-pick`) is
  one swap.
  - The key is slate, never black; the light is paper.
  - Hot rose is Scuff's alone (Energy, End turn, a card's cost, her health); ultraviolet is the gods' alone.
  - Nothing is orange, red, gold, brown or warm (L58).
  - Text contrast and size hold (`screen.text-contrast`, `screen.text-size`).
- **`glyphs`**: every `GLYPHS` name and every `PARTY_FACES` face, in the packet's line.
- **`art/tables.ts`**: the words of `panel.intro_zine` and `panel.intro_road` from the story's `when`, so the handoff
  gives Codex a brief.
- **The packet**: section 4 as built (the line, the landing marks, the sticker, the offer), the stand-ins listed, and
  LN314's notes for Codex. `style/poses.json` gains the code poses the beats name.
- **Tests**: every glyph and face is drawn; every final named exists; every foe of the pack draws its three poses as
  a final or a stand-in; no skin ink is red, orange or near black.

### motion

- **`cues`**: the template's chassis beats, plus the line's and the debt's:
  - **a trick**: a `pose` beat on `hero` with `cardSlug(card)` (as `play`), then its card flies from `hand` to
    `line`. The pack's move of the card to the discard pile is silent.
  - **a landing**: a `pose` beat with `SEVEN_TWENTY` when the landing spun four half turns or more, else the line's
    last trick's slug. Then an `attack` from `hero` at every foe it reaches, a `hit` on each, and a `defeat` on each
    that falls.
  - **a ride**: a hold with Ridden stamped on each foe.
  - **`held`** spends a pip, **`bailed`** knocks her (a `hit`) and drops the line, and **`saved`** is a hold.
  - **a Bailiff**: told is a hold; coming in is `arrive` from the right.
  - **a let-off**: a hold with the gods' line, then his `defeat` as `flee`.
  - **`paid`** is a hold, and **Winded** is a `status` beat.
  - Weights by role: Scuff is `small`, the bosses `boss`.
- **Tests**: a landing gives the pose before its attack; a 720 landing's pose is `seven_twenty`; a landing that
  carries on hits two foes; a trick flies to `line`.

### frames

- **`facts`**: `budgets`, `truth` (every `VALUE` field a page draws and every figure field), `where`, `reach`,
  `pending`, `scenes` (the template's), `intro`.
- **`frames.scripted`**, each state built through `engine` from a new run by keys:
  - the title, its settings and the new run;
  - the intro's screens (`intro`, `intro-screen:<n>`);
  - each Act 1 cold open's first turn (`compose:fight` on the Levy's, with a line of three);
  - a spinning line; a ride with Ridden on the intents; Hold spent; a bail and the Bailiff told; a Bailiff standing
    and Winded;
  - the example's turn 3 before its 720 (`compose:boss`) and after it (the let-off);
  - Grabbed, Whistled and Roped; the Unbending Captain (`compose:hard`);
  - the reward with the offer; the opening stash with the wrapped gift (`compose:home`); the board; a Rest with two
    gifts; the Shop;
  - the map (`compose:run`); the `a1-home` scene; a hand of ten; the deck drawer; the ending won and lost.
- **Tests**: each `COMPOSED` name has exactly one frame; every save loads; `truth` gives every field the frame's page
  has (the template's suites kept).

### words

- **`index.tsx`**: `clientWith(DRESS)` with this game's parts, `gestures` from `gestures.tsx`, the title and hook from
  the manifest through the build's env, drawers "Deck" and "Map", and the plate's shield word ("Block").
  - `keywords` in a person's words for every term a card, chip or plate says: line, land, ride on, spin, 720,
    Ridden, Hold, bail, Grabbed, Roped, Whistled, Winded, Rattled, Slowed, debt, Bailiff, the five gifts, sand, seized.
  - `kinds`: a trick goes into the line; a card that is not a trick does what it says.
- **`intro.ts`**: the template's (it reads the pack's). **`dress.tsx`**: `DRESS` null (decision 8).
- **`credits.ts`**: one line for each of the bible's `credits/` strings and each bed of the audio table; none if
  there are none (`page.credits-shown`). `audio.ts` and `hard.ts`: the template's, reading the pack.
- **Tests**: every keyword is a term some card's or plate's words say; no control's words hold a word on VOICE.md's
  list.

### screens

- **`art/screens.ts`**: delve's tool (`yard/games/delve/art/screens.ts`) made this game's.
  - It serves a build and opens each frame tagged `compose:<name>` frozen.
  - It photographs each at every size of `SIZE_GRID` into `final/hot-rose/screens/<name>-<W>x<H>.png`, with its
    figure mask, and each `intro-screen:<n>` into `final/hot-rose/scenes/`.
  - It prints the art check's readings and closes every browser and server it starts.
  - `art/tsconfig.json` gains the DOM's types.
- **Order.** Prove the tool on the template's build now (`--tag page:fight --limit 1 --out <scratch>`). The final
  screens come from the integrator's build.
- **References**, from the checkout's root, before the gate:
  `node yard/tools/art/check/record.ts --carry-scenes --into docs/yard/only-skating/style/references.json`, until the
  owner accepts a scene of this game. The home at 1024 by 768 is read against the busy line (LN314 finding 5).

## The order

1. **All nine units at once.** Each codes against `shape.tsx`. The story, screens and look units' first parts touch
   no client file the others write. The story unit's mends of the words come before the integrator's cold read.
2. **The integrator**, from `yard/`:
   1. Gets `tsc` clean on the client and its tests, and the client's tests green. Runs the game's fast tests over
      the story unit's work.
   2. Adds `"screens": "yard/games/only-skating/art/screens.ts"` to the manifest's `art`.
   3. Runs `pnpm gfx --game only-skating` (step 5), then `pnpm gfx:input --game only-skating` (step 7), on one build.
   4. Runs `node games/only-skating/art/screens.ts` on that build.
   5. Writes `node packages/shell/bin/stage-sample.ts --game only-skating --out <run>/results/T7/r1/p0/stage-sample.json`
      (`<run>` the trunk's run folder, `run/` of the brief). Its report names it: the layout at
      1440 by 900 and 1024 by 768, a whole turn, a landing that carries on (multi-target) and a multi-hit act. This
      is LN331's and LN343's JSON for Codex.
   6. Runs `pnpm art:handoff --game only-skating --out <the report folder>` again and names what changed.
   7. Re-reads the stage handoff file LN369 names. If it names a commit for this game, merges it and sets
      `RENDERER`. With none, it does not wait.
   8. Runs `pnpm yard check --stage T7 --game only-skating`.
   9. Runs the cold read last: `node harness/readers/stage.ts --game only-skating --question words`.
3. **Merging with T5's lane.** `content/index.ts` meets T5's inline intro of lines. Keep the import from
   `content/intro.ts` and drop T5's block. After the merge the line's view has `ends` and no `held`; `turnOf` keeps
   pricing by the copy's step, so its numbers are the same.
4. **The build to play** is `pnpm client:build --game only-skating`, served by `pnpm yard play --game only-skating
   --build`. Lookers play it by mouse at 1440 by 900 and at 1024 by 768.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A landing and a ride are the pack's own ends of the turn, each its own control; no client staging | Stage the landing's foe in client state and press one END TURN (beast's door) | The pack names each end (`endTurnNames`); a landing is one act with one foe; the frames runner fails a legal action with no control; the sim plays the engine unchanged | Wrap the state as beast's `door` and offer one press |
| 2 | The sticker says "Ride on" while a line is open and "End turn" while it is empty | Always "End turn", the ride in its tooltip | Pressing it with a line open rides into their turn, the risk the mechanic is built on (LN350: riding is rarely chosen); "Ride on" is the pack's name for that end (synthesis 11.1); `screen.dress` asks words, not those words | `line.tsx` `Sticker`'s label |
| 3 | A landing is the line dragged onto a foe, and each foe's landing mark is clickable too | A click on a foe alone | An aimed card is dragged onto its foe; the play spec needs a drag | `gestures.tsx` |
| 4 | Every end is priced by stepping a copy of the state | Wait for T5's `ends` in the line's view | T5's lane is not merged; the copy's step is the engine's own, which `page.says-true` holds the page to; a hidden intent is never read | `turn.tsx` reads `mech.line.ends` once it lands |
| 5 | The intro is the pack's, as three pictured screens built from the bible, written in this lane | Ask gameplay, which holds the lane and wrote an intro of lines | The client cannot build without `content.intro`; `screen.intro-pictured` gates T7 on pictured screens; a list of lines fails it | Take `content/intro.ts` out of the graphics lane and ask gameplay |
| 6 | LN282 is mended in the bible by widening the graphics lane; the identifiers that reach the mechanics are ask `T7-story-ids` | Do all of it here, or ask all of it | LN282 places it on T7; `mechanics/debt/observe.ts` reads `gods/let-off` for the owner's line, so a half rename loses it, and T5 is writing that file | Move the ask's items into the story unit |
| 7 | No picture is painted; finals by key; party stand-ins in code; the Unbending Sentry drawn by the `unbending` final; no final lent to another foe | One small batch (the brief's default); the trooper lent to the sergeant and others | LN372 and LN314; the owner's rule against reused enemy art | `look.figureArt` and the batch list |
| 8 | No dress: `DRESS` null | A zine-page window | No owner row dresses this window; the packet's bar and speech strip are the shell's bar and captions | `dress.tsx` |
| 9 | The slice plays the pack's whole run, all three acts, with no cut; the frames script Act 1 | A variant that ends after Act 1 | The brief: a run to be played, a harder second, a reward, an ending either way | Add a variant |
| 10 | Five composed screens (`fight`, `hard`, `boss`, `run`, `home`) and the intro's three pictures as scenes | The style stage's mock screens | `art.screens` holds the screens to be of the build; LN281 wants the Unbending at full size; LN314 names the home | `COMPOSED` in `shape.tsx` |
| 11 | Scuff is figure `hero` with art `player` | The template's id `player` | Codex's convention for both games (LN331; last-train's slice) | `FIG.hero` |
| 12 | A fight stands on its act's kept plate until its case has its own | A drawn ground for every case | 44 `bg.case.*` keys have nothing; three plates are kept | `ART.plate`, `look.backdrop` |

## Asks

- **Filed to gameplay: `T7-story-ids`** (LN282 finding 8). The string paths `gods/*` become `sellers/*`, with the
  lookup in `mechanics/debt/observe.ts`. The party key `collectors` becomes another key, in the bible, the content,
  `mechanics/debt/fight.ts`, `players/measures.ts` and the tests. `test/story.test.ts` gathers string paths. The
  hub's RNG key is left alone, because renaming it moves every seed.
- **Open, not this stage's to close:** `T3-hub-at-stop` (the client draws the offer itself), `T3-cans` (no can on
  the bar), `T2-ending-by-fact` (one ending picture), `T4-pick-shown` (Scout the Spot takes the best),
  `T4-follow-marks` (a follow-up stop shows no party until it is reached), `T6-finish-pick` (the owner's).

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added while I
worked.

- **LN282**: the story unit, and ask `T7-story-ids`.
- **LN314**: no picture is painted. The pages unit draws the run page's shapes and the city with no words crossing
  (finding 3). The look unit's stand-ins draw the metal dead silver (finding 4); the bone-white final is noted for
  Codex in the packet. The screens unit reads the home at 1024 by 768 (finding 5). The look unit makes the dark
  ground and paper rim in code where the shell can (finding 1). `T6-finish-pick` stays the owner's.
- **LN329, LN343, LN369**: the renderer slot stays open. `client/skin/` and `theatre.tsx` are left unwritten. The 2D
  stage is the fallback the checks read. No Codex commit is named for this game, so nothing is merged; the integrator
  looks again before the end.
- **LN331**: the pose beats by card slug and `seven_twenty`; stable ids; Scuff's art `player`; the integrator's
  stage sample.
- **LN372**: no batch; the screen, controls, beats and fallback stage; the art handoff and the stage sample for
  Codex.
- **LN358**: the story unit searches the Cook's new name.
- The trope and look rows (LN258 to LN274, LN281) are held by the fight, look and pages units. The rest are other
  stages' rows, listed in the result.

## Open

- LN282 finding 8's identifiers wait on `T7-story-ids`.
- The slice lacks cans, the ending by a fact, Scout's pick and a follow-up stop's marks until their asks to the
  harness are answered.

## Left

- Every unit's work.
- Recipe steps 5 to 9, the composed screens on the final build, the stage sample, the second art handoff, the gate
  and the cold read: the integrator's.
- The lookers' play by mouse at two sizes.
