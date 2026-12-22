# T7 r1 p0 architect: the shape of Pelagic's slice

The architect of the slice, round 1, 2026-12-20, in the graphics lane of pelagic. This page gives the contract the
units code against, the turn's gestures, the split into units with paths that never overlap, the integrator's list,
the asks, the decisions, the late notes, and what is open and left. Here `client/` means `yard/games/pelagic/client/`.

## What was done

1. **The art handoff, first.** `pnpm art:handoff --game pelagic` on the content as it stands, written to
   `run/results/T7/r1/p0/art-handoff.json` and `art-handoff.md` (at the lane's commit 16f04d8c7). Style `lime-mat`, 221
   keys: 72 cards, 22 keepsakes, 104 poses, 20 places, 3 intro panels. 3 have a final, 0 a raw, 0 a stand-in, and 218
   nothing. 54 finals name no key. There was no handoff before this one, so it records no changes. Under LN2033, LN2035
   and LN2038 no unit paints a picture. Every key is answered by a drawing made in code (unit `look`). The integrator
   writes the handoff again if a round changes content.
2. **Steps 1 to 4 of the recipe** ("A game's T7, step by step", `yard/notes/harness-X5.md`):
   - The client template `yard/harness/scaffold/client` was copied whole to `client/`.
   - `yard/games/pelagic/game.json` now names `"client": "yard/games/pelagic/client/index.tsx"`. Core's manifest
     reader takes it.
   - tsc is clean on `client/tsconfig.json` and on `client/test/tsconfig.json`.
   - `pnpm client:build --game pelagic` builds (about 21 s). The template draws Pelagic's pack.
   - The template's own tests on Pelagic's pack: 11 of 29 pass and 18 fail. This is expected: the hand, aim and page
     tests assume the chassis's cards. The units replace them.
3. **The contract**, `client/shape.tsx`, with `client/test/shape.test.tsx` (6 tests, all pass). It holds the types every
   unit codes against and the names the units share. Its last comment is the table of what each file exports.
4. **One ask filed**, `T7-face-head` (graphics to harness, `yard/packages/shell/src/game.ts`): the shell's `CardFace`
   has one cost number. Pelagic needs a cost made of colour marks and a follower's body, so it asks for an optional head
   field (section "Asks").
5. Probes on the pack (seed 7), so the shape is built on what the pack really gives:
   - A run opens on the board. Its legal actions are `travel:1a`, `travel:1b`, `travel:1c` and `mech:fall:button`. The
     settings `setting:fall:add|remove:<colour>`, each with its `now`, are never in `legal`. The hub's line reads "You
     hold 6 sources; the button says 5."
   - The first fight's legal actions are `play:N`, `endTurn:` and `endTurn:;bite`. A hand face carries `head` (as "1
     mana, trick"), and its `cost` is null.
   - The map's kinds are fight, unknown, shop, rest, treasure, hard and last: 29 stops and no map scenes. The intro is
     three screens `panel/intro_1..3` made from the bible's `a1-intro`, 63 words, with no villain.
   - Core's `legalAction` takes an end-of-turn payload that is not on the menu (`endTurn:;ink` is ok).
     `endTurnPlan(game, state, payload)` gives `total`, `afterBlock` and `unknown`, plus the module's events, each with
     its `about`.

## The shape

The client is the shell over the chassis with Pelagic's pack, as the template is. What changes is the fight's turn.
Pelagic's turn ends with a payload of orders (`<id>:<s|g|e|t|w>[><strike>],...;ink;bite;spend:a.b`,
`mechanics/types.ts` `payloadText`/`parsePayload`). Each part is a choice the player makes on the page before END
TURN.

- **The state wraps the pack's** (`PgState`), as Last Train's and delve's clients do:
  - `inner`: the pack's `GameState`.
  - `draft`: the turn's end being set. It starts as the fall's proposal (`FallView.proposed`), and `redraft` keeps the
    player's orders across a step of the pack.
  - `ring`: the follower whose orders are open.
  - `spending`: the spend step (synthesis 3.2 step 6).

  `PackBridge.state` hands on `inner`, and `enter` wraps a pack state (needed by `page.every-card-renders` and
  `page.says-true`).
- **Every change to the draft is a key of the client's own**: `ring:<id>`, `ring:off`, `order:<id>:<kind>[>strike]`,
  `ink:on|off`, `bite:on|off`, `spend:open`, `spend:back` and `spend:<card>` (`KEY`, `readKey`). This is so that:
  - each change has a control on the page drawn now. The frames runner fails any legal action whose control is not on
    the page (`packages/shell/gfx/run.ts` `controlsMissing`). The trunk lacks LN2089's "click behind a control"
    gesture, so an order cannot sit inside a closed ring.
  - undo takes a change back.
  - the run's record replays it ("Recorded").

  END TURN sends the pack's own `endTurn:<payload of the draft>` (`KEY.endTurn`). If the hand is over its limit and
  the spend step is shut, END TURN sends `spend:open` instead.
- **The client's legal list** holds the pack's legal actions, with the pack's `endTurn:*` variants replaced by the one
  END TURN key. To that it adds:
  - `ring:<id>` for each follower that can be given an order.
  - while a ring is open: `ring:off` and that ring's orders.
  - the ink and Bite toggles when the module allows them.
  - in the spend step: `spend:<card>` and `spend:back`.
  - between fights: the settings (ask T4-settings-client), so each one has its control.

  `engine.step` takes any client key the module allows. That is how a drag sends an order to a follower whose ring is
  shut.
- **The observation adds what the page draws** (`PgObs`):
  - `turn: TurnView`: the draft, each follower's `RingChoice`s (refused choices carry the module's own `why`), the ink
    and the Bite with the Bite's price, the spend step, END TURN's key and name, and the `Outcome`.
  - `gang: GangView`: the settings with their `now`, and the button (`HubView`, its one line).

  The `Outcome` is read only from core's `endTurnPlan` of the draft (LN2061d's preview, `page.says-true`). The client
  does not work any of it out again.
- **The fight's numbers** come from the fall's own view (`mechOf(o).fall`, `FallView`; ask T4-fall-view). Each page
  reads them from `pageObs(m)`, the observation it is presenting.
- **A card's head** (`CardHead`: the words, the cost as `ManaCost`, the kind, a follower's body) is read from the pack's
  card data at its tier, never parsed from the words. It rides on the shell's face as `PgFace` until ask T7-face-head
  lands.
- **Shared names**, one place each:
  - `FIG`: the figure ids. `hero` for Maren, `f<id>` for a follower, `e<uid>` for a foe.
  - `ART`: the art keys (`maren`, `card/<id>`, `relic/<id>`, `panel/intro_<n>`, `bg.<depth>.<place>`, `map/act<n>`).
  - `THING`: the `data-thing` wiki page keys (`c:`, `r:`, `e:`, `k:` and a term's id).
  - `ZONE`: where cards fly from and to: hand, draw, discard, exhausted, floor, sources, fall.
  - `DROP`: where a drag lands: `stage`, `e<uid>`, `fall`, `guard:<strike>`.
  - `CONTROL`: the controls (`data-control`).
  - `VALUE`: every number the page draws (`data-value-of`).
  - `GLYPHS`: a closed list. One mark for one thing (LN2088).
  - `STOP_KINDS`: the map's kinds of stop.
  - `COMPOSED`: T6's nine composed screens, each a frame tagged `compose:<name>`.
  - `FightLayout`: one shape for the desk form and the phone form.

Rule for every unit: a test reads what the content declares and never fixes the content. T5 tunes and adds cards
beside this stage (LN381), so a test that names a card, a foe or a number reads it from the pack.

## The turn, by its gestures

Every action of the plan's worked encounter (synthesis section 9) has a control and a gesture. On a phone the same
controls are tapped and the drags are made with a finger. A hold on anything that shows words opens them, and no word
is reached by a resting pointer alone (LN2009, LN4012).

| Action | Key sent | Control or drop (`data-control` / `data-drop`) | Gesture |
|---|---|---|---|
| Lay a source, play a follower, play an untargeted trick | pack `play:N` | the card (`data-card-uid`), dropped on `stage` | drag onto the stage, or click the card and then the stage |
| Play a card aimed at a foe | pack `play:N:e<uid>` | the card, dropped on `e<uid>` | drag onto the foe, or click the card and then the foe; while the card is held, every foe it can go to is marked (LN2061c, both gestures tested) |
| Open a follower's orders | `ring:<id>` | `follower:<id>` (the follower's anchor) | tap the follower |
| Strike, eat, tend or wait | `order:<id>:s`, `:e`, `:t`, `:w` | `order:<kind>` in the open ring | tap; the ring shuts |
| Guard a shown strike | `order:<id>:g>h` or `order:<id>:g><kin uid>` | `guard:<strike>` (the strike's intent chip, lit while a ring is open) | tap the chip; or drag the follower onto the chip (`data-drop="guard:<strike>"`) |
| Eat, by drag | `order:<id>:e` | follower dropped on `fall` | drag the follower onto the fall |
| Shut the ring with no change | `ring:off` | `ring-off` (the floor behind the ring) | tap the floor |
| Ink, or not | `ink:on` / `ink:off` | `ink` (the toggle, its bill on it) | tap |
| Bite, or not | `bite:on` / `bite:off` | `bite` (the toggle, its price on it) | tap |
| End the turn | pack `endTurn:<payload>` (or `spend:open` when the hand is over its limit) | `end-turn` | tap; the outcome strip shows before it is pressed |
| Mark a card to spend | `spend:<card>` | `spend:<card>` (the hand card in the spend step) | tap |
| Back out of the spend step | `spend:back` | `spend-back` | tap |
| Done spending | pack `endTurn:<payload with spend>` | `end-turn` (named DONE) | tap |
| Add or remove a basic source, between fights | pack `setting:fall:add|remove:<colour>` | `setting:<key>` | tap |
| The button | pack `mech:fall:button` | `button` | tap |
| Travel, pick a reward, buy, rest, choose at an Unknown or a treasure | pack keys | `data-stop`, or `data-action-key` on the shell's buttons | tap |
| Open the shop's clean-out list, and back | Local `removal` | `removal`, `back` | tap; the list stays Local, and its frames failure stands (LN2089) |

## The units

Their paths never overlap. Each unit works against `client/shape.tsx` as it stands. A unit that needs a change there
writes it in its report, and the integrator makes it. Each unit runs its own tests on its own paths and runs tsc on
both client configs. None of them runs `pnpm gfx`, `pnpm gfx:input` or the gate: those are the integrator's.

| Unit | Paths | Answers |
|---|---|---|
| engine | `client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/test/engine.test.tsx`, `client/test/turn.test.tsx` | the turn's keys, "Recorded", LN2061d's preview (data) |
| fight | `client/table.tsx`, `client/fight.tsx`, `client/cards.tsx`, `client/gestures.tsx`, `client/test/fight.test.tsx`, `client/test/hand.test.tsx`, `client/test/aim.test.tsx`, `client/test/cards.test.tsx` | T4-fall-view, T4-card-head (with look), LN2052, LN2061c, `screen.figure-size` |
| run | `client/views.tsx`, `client/grid.tsx`, `client/bar.tsx`, `client/behind.ts`, `client/test/pages.test.tsx`, `client/test/ahead.test.tsx`, `client/test/rest-seen.test.tsx`, `client/test/run.test.tsx` | B5.27, `screen.map-shows-ahead`, `screen.harder-way`, `screen.money-always-shown`, LN2016 |
| stops | `client/stops.tsx`, `client/gang.tsx`, `client/shop.tsx`, `client/test/removal-ends.test.tsx`, `client/test/gang.test.tsx`, `client/test/shop.test.tsx`, `client/test/stops.test.tsx` | T4-settings-client, LN2064b and c, LN2045's boss relic choice |
| look | `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/flat.tsx`, `client/test/look.test.tsx`, `yard/games/pelagic/skin/**`, `yard/games/pelagic/style/**`, `yard/games/pelagic/art/skin.test.ts`, `yard/games/pelagic/art/packet.test.ts`, `yard/games/pelagic/art/pen.ts`, `yard/games/pelagic/art/vitest.config.ts`, `docs/yard/pelagic/style/packet-lime-mat.md` | T4-snow-word, T4-card-head's marks, LN2035, LN2038, LN2048, LN2049, LN2054, LN2056, LN2088 |
| frames | `client/facts.tsx`, `client/beats.tsx`, `client/test/facts.test.tsx`, `client/test/beats.test.tsx`, `client/test/frames.test.tsx`, `client/test/frame-claims.test.tsx`, `client/test/sweep-sample.test.tsx`, `client/test/unclaimed.test.tsx`, `client/test/tips.test.tsx` | "Alive", `screen.truth`, `screen.installed-card-seen`, `screen.intro-pictured`'s frames, `compose:<name>` frames |
| words | `client/index.tsx`, `client/intro.ts`, `client/dress.tsx`, `client/credits.ts`, `client/hard.ts`, `client/audio.ts`, `client/words.ts`, `client/test/words.test.tsx`, `client/test/intro.test.tsx`, `yard/games/pelagic/audio/**` | the first minute, forms desk and phone, LN2061a, LN2064d, LN2087, `screen.dress`, `page.credits-shown` |
| screens | `yard/games/pelagic/art/screens.ts`, `docs/yard/pelagic/style/references.json` | `art.screens`, LN2038's one command |

### engine

Builds `engine` (`Engine<Shape>` with `pack: PackBridge<Shape>`), `redraft`, `turnOf`, `outcomeOf`, `gangOf`, `slice`
and `cancel`, typed as the table at the end of `client/shape.tsx` gives them.

- `legal`: as "The shape" says. Every client key it lists must have its control on the page drawn now. The fight unit
  draws them, and the engine lists no key a page does not draw.
- `step`: a pack key steps `inner` and then redrafts. A client key changes `draft`, `ring` or `spending` only after the
  module's `problem` for the changed payload is null. A refused key leaves the state as it was.
- `observe`: adds `turn` and `gang`. Each `why` is the module's own words.
- Tests:
  - every key `legal` lists steps without error;
  - END TURN's key is the pack's `endTurn:` of the draft;
  - `redraft` keeps an order the player set on a follower that still stands;
  - undo takes back an order;
  - a run with orders, ink, a Bite and a spend step replays from its record to the same final state;
  - `Outcome` equals `endTurnPlan` on the same payload.

### fight

The fight page is drawn from `mechOf(pageObs(m)).fall`. It shows:

- The floor in two rows (`row`, `place`). Each follower shows its numbers (`VALUE.power`, `VALUE.toughness`) with the
  grown part marked, its statuses under it with counts (`screen.glyphs`), and new and rested.
- The hunter and each kin, with their intents: the strike's number and its marks (Through, Beckon, Gape, Twice, At
  glow), and a dark hunter's hidden number.
- Each guard's line, and the kin's blocks as red bars (`FallView.blocks`).
- The fall and the count put down. The sources as colour marks, mana now, the ink's bill, the Bite's price, the hand
  with its limit beside it, `dealtAgain` and `kitWaiting`. `rivalSources` where a fight has the deck foe.
- The outcome strip before END TURN, with `data-says` claims read from `Outcome`.

Its other parts:

- `data-thing` on every thing with a meaning (LN2064a).
- `layoutOf` for both forms (`box.form`). `sceneOf` gives the stage's figures by `FIG` id, sized for
  `screen.figure-size`.
- `cards.tsx`: `faceOf`, `headOf` from `mechanics/fall/data.ts`, `headOfFace` (the one cast), and `upgradesOf`
  (LN2064a, the kit's working name).
- `gestures.tsx`: the table above.
- No handler of the game's own takes a right click or a hold on an offered card, the three.js stage included.
- Tests:
  - every `FallView` field the page draws equals the truth;
  - every targeted card of the pool is played by both gestures, and every foe it can go to is marked while it is held
    (LN2061c);
  - every card of the pool, at both tiers, shows its head with one mark a colour.

### run

- `viewsOf`: the routing, the drawers and the ending, either way.
- The run page: the slope as a thing of the sea (B5.27). It shows the way taken, the ways open and the ways shut, each
  stop's kind ahead (`RunMap` or its `data-stop` attributes), and the harder way.
- The run bar: the catch, health, depth, the gang, and the keepsakes as the things held, not a count out of a set
  (LN2016). `gold` is on every page.
- The run unit moves the template's stop pages out of `views.tsx` and imports them from `stops`. It may rewrite or
  delete the template's dig grid in `grid.tsx`.

### stops

- The reward, rest, Unknown, treasure and shop pages. `GangStrip`: the settings with their `now`, and the button with
  its line, on the board, reward and shop pages. `GangDrawer`.
- The shop shows its wider stock (LN2064c). Its clean-out shows the deck on a click and has a way back that removes
  nothing and costs nothing (LN2064b, `data-control="back"`).
- The boss's keepsake choice is reached by touch (LN2045).
- If a way's button shows "snow" (LN2045), file ask `T7-snow-stop` to gameplay.
- Tests: each setting's control sends its key, and `now` is drawn; the clean-out's way back removes nothing; every
  page's controls fit the phone box.

### look

Codex builds the look in code, by LN2035, LN2036, LN2038 and LN2055 (Codex's model from the installed `models.json`;
LN2055's sandbox setting for a browser). It builds it on the real layout (`layoutOf`) and the real beats.

- `stage.renderer` is the skin's `Theatre` (`yard/games/pelagic/skin/theatre.ts`). No late note names a stage commit
  from elsewhere, so the renderer stays in the lane.
- `flat.tsx` draws the same figures flat for a browser without WebGL2 (LN2049).
- The places are forms with depth, under a slow drift of the view (LN2056b). Lime leads every screen (LN2056a).
- The frame time is no worse than T6 measured (LN2048).
- Drift's mark is redrawn so it is not read as Magic's colourless mark (LN2054). One mark for one thing (LN2088), and
  every `GLYPHS` name has a glyph.
- The stand-in cards in `skin/ui.ts` are drawn from the pool's real cards at both tiers, with no "Falling snow"
  (T4-snow-word).
- The packet is kept at `docs/yard/pelagic/style/packet-lime-mat.md`.
- Renders go to the unit's scratch only, never to `final/lime-mat/screens` or `scenes`.

### frames

- `facts`: the truth of every `VALUE` field, `where` for cards on the floor and the sources, and `clockWords: []`
  (LN2055).
- `frames`: an intro frame for each screen (`intro`, `intro-screen:<n>`), and a frame tagged `compose:<name>` for each
  `COMPOSED` name.
- `cues`: figures idle, step in to strike, and react when hit, at each motion level. Nothing pops in.
- It replaces the template's frames, claims, sweep, unclaimed and tips tests with Pelagic's.

### words

- `index.tsx`: the client, with `forms: ["desk", "phone"]`, the game's keywords from `wiki/terms.ts` (read only,
  LN2087), and `WORDS` (every string a control or a page says at rest, in one table).
- The title says the hook alone (LN2064d).
- The intro is two or three screens: the hook, who Maren is, and the villain as the first scene has him. They are
  made from the bible's own lines, said in a breath (LN2045, LN2061a). If the client's intro then differs from the
  pack's, file ask `T7-intro-lines` to gameplay so the text game matches.
- The dress (`screen.dress`), the credits (`page.credits-shown`) and the Hard line.

### screens

- `yard/games/pelagic/art/screens.ts`, after Last Train's and delve's: every `compose:<name>` frame at every size of the
  grid goes to `art-runs/yard-pelagic/final/lime-mat/screens/`, and every intro screen to `.../scenes/`. Figure masks
  come from `__yard.stage()`. It closes every browser and server it starts.
- It records the scene readings in `docs/yard/pelagic/style/references.json` (`record.ts --carry-scenes` until the
  owner accepts a scene).
- The unit proves the script with `--out` to its scratch. The integrator makes the finals.

## The integrator's list

The integrator owns `yard/games/pelagic/game.json`, `client/shape.tsx`, `client/tsconfig.json`,
`client/test/tsconfig.json`, `client/vitest.config.ts`, `client/test/shape.test.tsx`,
`yard/games/pelagic/art/tsconfig.json`, `art-runs/yard-pelagic/final/lime-mat/screens/**` and
`art-runs/yard-pelagic/final/lime-mat/scenes/**`. In order:

1. Merge engine, fight, run, stops, look, frames, words and screens, in that order. Run tsc on both client configs
   and the client's tests after each merge.
2. Add `"screens": "yard/games/pelagic/art/screens.ts"` to the manifest's `art`.
3. Write `pnpm art:handoff --game pelagic` again if content changed.
4. Write `node packages/shell/bin/stage-sample.ts --game pelagic --out run/results/T7/r1/p0/stage-sample.json`.
5. Run `pnpm gfx --game pelagic` and `pnpm gfx:input --game pelagic` on one build. Time `pnpm gfx` from start to end and
   say whether it ended green (LN2090).
6. Make the screens with `node games/pelagic/art/screens.ts`.
7. Run the gate, `pnpm yard check --stage T7 --game pelagic`.
8. Run the cold read last: `node harness/readers/stage.ts --game pelagic --question words`.
9. Answer T4-snow-word, T4-settings-client, T4-fall-view and T4-card-head with `pnpm yard ask --answer`, naming the
   files.

## Asks

- **To close at this stage:**
  - T4-fall-view: fight.
  - T4-card-head: fight and look.
  - T4-settings-client: engine (legal) and stops (`GangStrip`).
  - T4-snow-word: look.

  The integrator answers all four once the build is green. None is answered yet: the shape does no drawing.
- **Filed:** `T7-face-head` (to harness).
- **For units to file if their work finds the need:** `T7-intro-lines` (words, to gameplay) and `T7-snow-stop` (stops,
  to gameplay).
- **Read and not this stage's:** T3-follower-aim. No card aims at a follower yet, so `DROP` holds foes only. A card
  aimed at a follower would add `DROP.follower`.

## Decisions

1. **The ring and the draft live in the engine's state, not in `Local`.** The frames runner needs each legal action's
   control on the page at rest, and the trunk lacks LN2089's behind-gesture. To overrule: once that gesture lands, move
   `ring` to `Local` and list orders only as the pack's end of the turn.
2. **The client's legal list adds the settings.** Core keeps them out of `legal`. With them in, each setting has a
   control and the frames runner drives them. To overrule: drop them from `legal`; the gang strip still sends them by
   key.
3. **The clean-out list stays `Local`, and LN2089's failure stands, named in open.** LN2089 says not to work round it.
4. **The page draws the pack's `View`, and the fight's numbers come from the presented observation**, not from the
   newest one.
5. **`Outcome` is read only from core's `endTurnPlan`**, never worked out in the client (`page.says-true`).
6. **`PgFace` widens the shell's face, with one cast**, until T7-face-head lands.
7. **No picture files.** The art is drawn in code, and Codex builds the look in the `look` unit (LN2033, LN2035,
   LN2038).
8. **`COMPOSED` is T6's nine screen names**, so the build is read against the style's own renders.
9. **The client's intro is made from the bible's lines in the words unit**, and an ask to gameplay matches the pack's
   intro to it. The alternative was to widen this lane to `bible/story.ts`, which is gameplay's while T5 runs.
10. **`data-thing` keys follow the wiki's own model** (`packages/wiki/src/model.ts`), behind one helper (`THING`), so
    the kit's final form is a one-place change.
11. **The manifest names the client now.** Core's reader takes it, and the build reads it.

## Late notes

Every row was read: 91 rows, LN2001 to LN2091, with none added while this seat worked. Each row's mark is in the
result's `late_notes`.

- **Rows placed at T7**: LN2009, LN2010, LN2016, LN2035, LN2038, LN2045, LN2048, LN2049, LN2052, LN2054, LN2055,
  LN2056, LN2061, LN2064, LN2086, LN2087, LN2088, LN2089 and LN2090. Each is taken into a unit's brief above, or into
  the integrator's list.
- **Every-game rows**: LN2001, LN2002, LN2003 and LN2027 are taken as the frame the screens hold to.
- **Other stages' rows** are not this seat's.

## Open

1. LN2089: the shop's clean-out list is shown on a click, so its `removeCard:N` actions are legal with no control on the
   page drawn at rest, and the frames runner fails them. This failure stands until the harness's behind-gesture lands.
   No ask: the trunk is building it.
2. T7-face-head: until the shell's face has a head field, `cards.tsx` reads it back with one cast.

## Left

- The client is the template, with Pelagic's pack under it. 18 of its 29 template tests fail on this pack until the
  units replace them.
- The eight units are not built. The integrator's merge, loops, screens and gate are not done.
- The four T4 asks are not answered yet. The integrator answers them on a green build.
- The phone form's layouts in the 300 px high box are not tried.
- `pnpm gfx` is not timed on this machine (LN2090, LN2048).
