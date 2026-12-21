# T7 r5 p0: architect

Stage T7 (the slice) of `only-skating`, round 5 (an again round, shape `build`), 2026-12-20. Lane: graphics
(`pnpm yard stage where T7 --game only-skating`), on `b970a9691`. My changes are uncommitted. Paths are from the lane's
root (`yard/games/...`) or the run folder (`run/...`).

**In one line.** The client T4 r4 brought to the new rules stays the base. This round puts the kept `vigil` look on it
(the Theatre Codex drew as the stage's renderer, vigil's finals and stand-ins as the 2D fallback, vigil's inks on every
page), lays every page out on a phone too, hands the shell the game's terms so every rule word opens its popout and its
wiki page, peeks a card's upgrades on a right click, makes a card playable by a click as well as a drag, and draws Act
4's Last Park and the gods' offer at a Rest as composed screens. Seven units with disjoint paths, then the integrator.
The contract is `yard/games/only-skating/client/shape.tsx`.

## What I did in the lane

- **The contract**, `client/shape.tsx` (round 5 section in its header). New: `PLACES`, `PLATE`, `placeOfFight`,
  `SET`, `FEET_DROP`, `DRAWN_SHARE`, `heroArt`, `heroGodsOf`, `FORMS_LAID`, `PhonePages`, `TERM`, `UpgradesOf`,
  `PeekHandle`. Changed: `ART.plate(act, caseId)` by place (Act 3's plate is now vigil's `bg/dome/pool`),
  `LayoutOf` takes the fight's place, `COMPOSED` adds `last` and `offer` under `final/vigil/screens/`, the file table.
- **Stubs with the declared names**, so units that import each other compile from the start: `client/phone/table.ts`
  (`phoneLayoutOf`, the desk's until built), `client/phone/fight.tsx` (`PhoneFight`, the desk's), `client/phone/pages.tsx`
  (`PHONE_PAGES`, none), `client/peek.tsx` (`usePeek`, no peek), `client/turn.tsx` `upgradesOf` (none).
- **Contract tests**, `client/test/shape.test.tsx`: four new, 10 of 10 pass. `tsc` is clean on `client/` and
  `client/test/`.
- **The manifest**: `yard/games/only-skating/game.json` `lanes.graphics` names `yard/games/only-skating/wiki/terms.ts`
  (decision 4).
- **The art handoff, first** (content as it stands): `run/results/T7/r5/p0/art-handoff.json` and `art-handoff.md`.
  Style `vigil`: 235 keys, 51 with a final, 184 with nothing, 27 finals no key names. No handoff before it in this style.
- **Three asks to the harness**, filed in `run/asks.jsonl`: `T7-held-tips` (LN536, LN537), `T7-upgrade-peek` (LN528
  for every game), `T7-removal-back` (LN539).

## The base, and what this round carries and drops

The last result (`run/results/T7/r2/`) drew round 2's rules in hot-rose. T4 r4's unit `client` then rewrote the client
to the T3 r5 rules, and T6 r5 put the vigil look's code in `client/skin/`. Both are on the trunk and in this lane.

- **Carried:** the client T4 r4 left (the bar of four kinds, Grip, the counter, every end of the turn priced by its own
  step on a copy with its claims, the landing marks, the kicktail, Skate with her, the gods' eight places on the run
  bar, the offer by god, the gods said over the stage, the seams, the rest page, the beats, the walked run of frames and
  its suites); the pictured intro; the screens tool (`art/screens.ts`, which reads `art.style` and so writes vigil's
  folder); the stage sample tool; T6's look code, packet and pose plan.
- **Dropped:** every hot-rose final and the dark-ground veil over them (`art.tsx` `VEILED`, `darkKey`), since LN527
  retires that style; the plate `bg/dome/plinth`; the hot-rose packet as the client's look (it stays on disk). The r2
  screens in `final/hot-rose/` are no longer read.

## What changes in the shape

- **The look.** `stage.renderer` is `Theatre` from `client/skin/theatre.tsx` (LN369, LN527). The 2D stage stays the
  fallback the screen checks read (`?nowebgl`, no WebGL2). It draws vigil's finals by key and a stand-in in vigil's inks
  for every key with none. A fight stands in one of the look's six places (`placeOfFight`), drawn by `PLATE[place]`.
  The Theatre's world is chosen by that same key.
- **The sets' levels.** `SET` gives each fight place the point where Scuff's wheels touch what she rides, the foes'
  floor and the raised perches, as shares of the stage. The numbers are the packet's composed contacts (section 4). The
  fight's layout stands every figure there. Codex's world builds a rail, a floor and a perch at the same shares on every
  stage aspect, desk and phone. Neither waits on the other.
- **Scuff's changes.** Her art key carries the gods whose blessings she holds (`heroArt`: `player~spin~hands`). The cast
  draws each change. The 2D stage strips the suffix and draws `player`'s finals.
- **The phone.** `forms: FORMS_LAID` (desk, phone). `sceneOf` uses `phoneLayoutOf` on a phone box. Each view of
  `views.tsx` draws `PHONE_PAGES`' page on a phone box where one is given, and the desk's otherwise, which must then fit.
- **The terms.** `wiki/terms.ts` gives the shell `words.terms`. A rule word in any sentence the shell draws is then a
  popout and a page. A thing with a meaning and no sentence anchors its term by `TERM` id (a kind on the bar, Grip, a
  feat, a god's mark, a debt's crack, a Bailiff's sign).
- **The upgrade peek.** `usePeek(card)` on every offered or chosen card: on the desk a right click opens a panel of its
  upgrades, each drawn as the card it becomes; on a phone the hold that opens its words shows them as the words' extra.
- **Two composed screens more.** `last`: the Last Park with Velvet hanging at 1, Bailiffs for the debts Scuff owes and
  Skate with her, planted on the park's case, since core deals no fourth act. `offer`: two blessings held out at a Rest.

## The gesture table

| Action | Gesture | Where |
|---|---|---|
| `play:<uid>` that takes no foe | click the card (the spec's gesture); a drag onto the stage too | `SEL.handCard(uid)`; `[data-drop="stage"]` |
| `play:<uid>` that takes a foe | drag the card onto the foe (the spec's gesture); or click the card, then the foe or its plate. While it is held, the card stands raised and every foe it can go to wears a target ring | `SEL.handCard(uid)` to `[data-drop="e<uid>"]` |
| `endTurn:land:<uid>` | drag the line onto the foe; a click on the foe's landing ring too | `[data-control="line"]` to `[data-drop="e<uid>"]` |
| `endTurn:ride` | click the kicktail; the E key | `[data-control="end-turn"]` |
| `endTurn:skate:<uid>` | click Skate with her | `[data-action-key]` |
| `mech:debt:take:<id>`, `mech:debt:walk` and every other action | click | `[data-action-key="<key>"]` |
| no action: an upgrade peek | right click an offered or chosen card; on a phone, hold it | the card |

On a phone every click is a tap and a hold opens words. The fight's spec drag is the line's landing.

## The units

No two units share a path. Every unit:

- reads `client/shape.tsx`, the recipe (`yard/notes/harness-X5.md`, "A game's T7"), the packet
  (`docs/yard/only-skating/style/packet-vigil.md`), the mechanic page (`docs/yard/only-skating/mechanic/synthesis.md`)
  and `docs/yard/harness/WORDS.md`;
- typechecks its own files (`node_modules/.bin/tsc -p games/only-skating/client`, and `-p games/only-skating/client/test`)
  and runs its own tests (`node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/<file>`);
- never runs `pnpm gfx`, `pnpm gfx:input` or the gate, which are the integrator's;
- imports its types from `shape.tsx`, and from another unit's file only the exports it already has or the file table
  names; changes `shape.tsx` only by asking in its report;
- holds every string a player reads to WORDS.md, the voice page and the belongs lists (B5.26-send-up, LN266): no name,
  insignia or design of Warhammer 40,000's; any new name is searched with `yard/tools/research/names.py` (LN358);
- names every defect it finds with a regression test that fails without its fix;
- writes nothing under `art-runs/` but the paths it holds, and closes every browser and server it starts.

`client/` below is `yard/games/only-skating/client/`.

| Unit | Paths | Delivers |
|---|---|---|
| story | `yard/games/only-skating/bible/story.ts`, `yard/games/only-skating/bible/screens.json`, `yard/games/only-skating/content/intro.ts`, `yard/games/only-skating/test/story.test.ts`, `yard/games/only-skating/test/map.test.ts`, `docs/yard/only-skating/story/synthesis.md`, `docs/yard/only-skating/research/names/searched.json` | the words the slice shows, mended; the asks to graphics on the bible closed |
| look | `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/standins.tsx`, `client/spans.ts`, `client/skin/**`, `client/test/look.test.tsx`, `client/test/vigil.test.tsx`, `yard/games/only-skating/style/poses.json`, `yard/games/only-skating/art/tables.ts`, `yard/games/only-skating/art/spans/**`, `docs/yard/only-skating/style/packet-vigil.md`, `art-runs/yard-only-skating/final/vigil/*.webp`, `art-runs/yard-only-skating/style/vigil/**` | the vigil look in the client, the Theatre fitted to the real layout by Codex |
| fight | `client/table.tsx`, `client/fight.tsx`, `client/line.tsx`, `client/gestures.tsx`, `client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/beats.tsx`, `client/test/fight.test.tsx`, `client/test/hand.test.tsx`, `client/test/engine.test.tsx`, `client/test/seen.test.tsx`, `client/test/beats.test.tsx` | the fight on its set, the play gesture, the terms on the line, `upgradesOf`, the beats |
| pages | `client/views.tsx`, `client/grid.tsx`, `client/behind.ts`, `client/bar.tsx`, `client/offer.tsx`, `client/peek.tsx`, `client/test/pages.test.tsx`, `client/test/ahead.test.tsx`, `client/test/removal-ends.test.tsx`, `client/test/rest-seen.test.tsx`, `client/test/offer.test.tsx`, `client/test/looked.test.tsx`, `client/test/looked-r2.test.tsx`, `client/test/peek.test.tsx` | the pages between fights in vigil, the sinister offer, the upgrade peek, the phone routing |
| phone | `client/phone/**`, `client/test/phone.test.tsx` | the fight and every page on a phone held on its side |
| words | `client/index.tsx`, `client/intro.ts`, `client/dress.tsx`, `client/credits.ts`, `client/audio.ts`, `client/hard.ts`, `client/test/words.test.tsx`, `client/test/terms.test.tsx`, `yard/games/only-skating/wiki/terms.ts` | the game's terms, the client's wiring and words |
| frames | `client/facts.tsx`, `client/test/facts.test.tsx`, `client/test/frames.test.tsx`, `client/test/frame-claims.test.tsx`, `client/test/sweep-sample.test.tsx`, `client/test/unclaimed.test.tsx`, `client/test/tips.test.tsx`, `yard/games/only-skating/art/screens.ts`, `yard/games/only-skating/art/tsconfig.json`, `art-runs/yard-only-skating/final/vigil/screens/**`, `art-runs/yard-only-skating/final/vigil/scenes/**`, `docs/yard/only-skating/style/references.json` | the facts, the scripted frames, the seven composed screens |

The integrator owns what is left: `client/shape.tsx`, `client/tsconfig.json`, `client/test/tsconfig.json`,
`client/vitest.config.ts`, `client/test/shape.test.tsx`, `client/test/pack.tsx`, `yard/games/only-skating/game.json`,
`yard/games/only-skating/content/index.ts`, `yard/games/only-skating/readers/**`, and in the run folder the second art
handoff, the stage sample and asks. Nothing writes `yard/games/only-skating/look/**` (T6's drafts).

### story (LN494, LN578, LN631, LN554 to LN556, LN551, LN358; asks T3-park-bailiffs, T3-page-adds, T2-client-pins)

- **Read aloud every line the slice shows** (the intro, the home, the offers and answers, the seams, the endings, the
  Last Park). A line that stacks clauses with "and" and ends on a made-up saying is rewritten as a thing a person would
  say, or cut (LN494, LN505, LN506). A line that does not hang together with the one before it is mended (LN578,
  LN592). The intro, the cast and the story's places stand (the send-back's "did not fault").
- **LN631's five:** Wheels's `a2-home` line, so a cold reader does not read a slip; `a1-home`'s picture notes with
  Velvet on her board; `a2-mid`; `a4-open`'s "it" before anything is named; `a4-free`'s "them", which reads as four gods.
- **T3-park-bailiffs:** `a4-boss`'s note and lines, and synthesis 7.4: the Bailiffs on the rails come for her own debts.
- **T3-page-adds:** the Lantern Men's `parties` entry (a glance of the game's own, held to the belongs lists), then the
  two hard fights' `page` lines and scenes, only if the pack's own tests stay green with them (the pack makes a fight of
  every page line, and its rooms and foes are gameplay's). If they do not, the unit files one ask to gameplay with the
  exact lines and leaves them out.
- **LN551 with LN545:** `bible/screens.json`'s opening choice and `test/story.test.ts` say what the pack deals.
- **Synthesis sentences** these make false are amended, each named for the checkpoint (`--amends`).
- **Tests:** `test/story.test.ts` holds each mend. Loop: the game's story, map, pack and data tests.

### look (LN518 to LN520, LN524, LN527, LN369, LN372, LN617, LN638; ask T4-card-poses)

- **`art.tsx`:** `FINALS` from `final/vigil`; `stage.renderer = Theatre`; each figure's poses from vigil's finals;
  `backdrop` the place's plate; `look.figureArt` is `ART.foe(id)` for every foe (no final lent); `cardArt` for vigil's
  five cards. Scuff's keys with gods draw `player`'s finals on the 2D stage.
- **`skin.tsx`, `glyphs.tsx`:** vigil's inks by role (packet sections 1 and 6): dark iron and slate, bone letters, dull
  brass; rose is light alone; violet the gods' alone; each kind one ink and one symbol. The kinds' symbols and the
  gods' marks are the look's own drawings, imported from `client/skin/ui.ts`, so each is one drawing everywhere
  (LN617). Text contrast and size hold. No orange (L58).
- **`standins.tsx`, `spans.ts`:** every figure with no vigil final (the twelve plain parties and any the story adds) is
  a dark silhouette in vigil's inks with its party's prop from the packet's glance table, in idle, attack and hit.
  Spans measured again (`art/spans/measure.mjs`).
- **Codex** (LN493, LN517, LN527): the seat writes a brief and runs `codex exec --skip-git-repo-check -m gpt-6.3-astra
  -c model_reasoning_effort=xhigh` (or the strongest model the route serves, named in the report) on one fresh thread,
  three turns at most. Codex writes only in `client/skin/`. Its brief carries the packet's section 1, the belongs table,
  `SET` and `PLATE`, and the faults the seat sees in its renders. It asks for:
  - the world chosen by the client's plate keys (`bg/park/last` and the rest; world.ts matches dotted names now);
  - what she rides, the floor and each perch built at `SET`'s shares at the stage's aspect for 1024 x 768, 1440 x 900
    and the phone's narrowest and widest boxes;
  - Scuff's changes read off her key (`heroGodsOf`), and a Bailiff's sign read off his id (`bailiff_<kind>`);
  - Act 2's drop ships clear of the figures' band at the client's layout (LN638);
  - a pose for each of the 33 cards T4-card-poses lists, by its kind's move, in `poses.ts`, with `style/poses.json`.
  The seat runs the render script and `keep.py` itself (a sandboxed agent cannot start Chromium: ask
  `T6-sandbox-render`), opens every render, and sends Codex back with what it sees.
- **`art/tables.ts`**: words for the keys the handoff lists with none that the slice draws (Act 4's places, the
  Receiver). **The packet** gains a section on the slice: what the client draws, every stand-in by key.
- **Tests:** `look.test.tsx`: the renderer is the Theatre; no hot-rose final is named; every glyph and face is drawn;
  every foe of the pack draws idle, attack and hit as a final or a stand-in; every card's pose is planned.
  `vigil.test.tsx` kept.

### fight (LN503, LN508, LN606, LN501, LN502, LN509, LN600, LN611, LN615, LN620, LN621; L74, L61)

- **`layoutOf(box, foes, place)`:** Scuff at `SET[place].hero`; each foe on the floor or on a perch (a boss or a hard
  fight's lead on the first perch); `feet` and `height` by `FEET_DROP` and `DRAWN_SHARE`; the tallest figure at least
  half the figure band (`screen.figure-size`); plates on one row under the stage; nothing clipped or covered at
  1024 x 768 with four foes and ten cards. **`sceneOf`:** the place's plate, Scuff's art `heroArt(gods held)`, and
  `phoneLayoutOf` on a phone box.
- **The play gesture (LN503, LN508):** a click plays a card that takes no foe, and a drag onto the stage does too. A card
  that takes a foe, picked up by a click or a drag, stands raised, and every foe it can go to wears a target ring; a
  click or a drop on that foe plays it, and Escape or a click elsewhere puts it back. Regression tests: Pressure Flip
  played by a click and by a drag in a fight (the instance; it no longer takes a foe); the aim on a test copy of the
  pack where one card takes a foe, run, not skipped.
- **The terms on the line:** each kind on the bar opens its term's popout, which says in a line what the kind is for, as
  a small tutorial would, and a click opens its wiki page (LN606); Grip, the counter's feat, the closing-in hit, decay,
  the Ultimate stamp and the god tricks the same, by `TERM`.
- **The fight's parts in vigil** (packet section 6, the look's inks and glyphs): plates, intents as a symbol and a
  number, chips under their owner, the read-out with four pips a kind, Grip as a fist and a number, the feat plate with
  "N more", the kicktail saying END TURN with the ride's glyph while a line is open, the wheel for Energy, the hand's
  frames with rarity shapes, a card too dear dimmed with its cost ring dashed.
- **`turn.tsx` `upgradesOf`:** each next tier's face from the pack's card definitions.
- **`beats.tsx`:** the pose beats by card slug (LN331); Velvet's hang at 1 and the Receiver's coming (LN620); a Bailiff
  coming for a debt; Grip spent, a wipe-out, an Ultimate stamped.
- **Tests:** the layout on every set at the grid's sizes; every legal action of the first fight has its gesture's target
  on the page; the play gesture's tests; each kind's anchor names its term; `upgradesOf` on a card with tiers and one
  without; the beats.

### pages (LN577, LN597, LN528, LN539, LN545, LN538, LN555, LN612, LN616, LN617, LN638; B5.27-run-page, LN20, LN22)

- **The run page** (packet 7): the act's place as the zine's dark, worn double page; her pen line behind, the ways open
  dotted, a way shut scribbled over; each fight by its party's face with the symbol of each kind its spot helps, from
  the pack's own spot data (LN616, LN638); a hard fight ringed twice with its pay drawn before it is taken; the boss big;
  the key in plain words.
- **The top bar on every page:** the act and its place, the spot's kinds, health, coin (`valueOf="gold"`), parts, her
  debts as cracks in their gods' signs with the count, her blessings one mark a god with its count (LN612), the deck and
  the map. A mark opens its term.
- **The offer** (LN577, packet 7): each blessing held out in a long hand from the dark, wrapped in the torn page with
  DON'T on it (`relic.gift`'s final, the hand a stand-in), under its god's mark and name, with what it gives and its
  price as a picture, her board with one crack more; the god's line over it in lower case; no word names a price. Walk on
  stays, plainly a way past (LN597). At a Rest the Rest's own choices stand apart.
- **The home:** Velvet on the rail with her shadow bigger than she is, Wheels and her cart, the stash with the three
  parts the pack deals (LN545) and the wrapped blessing.
- **The Shop** offers every card the pack puts there (LN538). Its removal stays a row of the deck until core makes it a
  step (ask `T7-removal-back`); when core has the step, the page draws it, with its back.
- **The ending:** won, lost and secret by the over view's pictures and lines, and a lost run's line by act (`loss/act-3`,
  LN555); `looked.test.tsx`'s two assertions follow the bible (T2-client-pins).
- **`peek.tsx` `usePeek`** (LN528): on the reward, the Shop, the removal, the fix, the stash and the deck drawer.
- **The phone:** each view of `viewsOf` draws `PHONE_PAGES`' page on a phone box where one is given.
- **Tests:** a stop for each travel, with its party's face and its spot's kinds; every legal action of the reward, the
  stash, a Rest and the Shop has a control; the offer's blessings and Walk on are separate controls; a right click on an
  offered card opens its upgrades and a click outside closes it; a lost run in Act 3 shows its line.

### phone (LN4011 to LN4014; B5.13-resize, L140)

- **`phone/table.ts` `phoneLayoutOf`:** the stage, the figures on their set's levels, the line, the hand, the piles,
  Energy, UNDO and the kicktail in the phone's box (712 x 300 to 932 x 430, `FORMS.phone`), every pressable thing at
  least the phone's press floor (targets.ts `screen.phone-press`), words at the phone's floors (`screen.phone-text`,
  `screen.phone-rules`). Read the numbers there.
- **`phone/fight.tsx` `PhoneFight`:** every fight action by touch: a tap plays or picks up a card, the line is dragged
  onto a foe, a tap on a landing ring lands, a tap on the kicktail rides, a hold opens words. A card fanned to its
  spine shows whole while pressed. The worked example is `packages/shell/test/bench/phone/`.
- **`phone/pages.tsx` `PHONE_PAGES`:** the run's map, the reward, a Rest (with the offer), the Shop, the fix, the ending,
  the deck and the map drawers, each fitting the box with nothing past it and no sideways scroll; the money on every one.
- It reuses the pure helpers and parts other units export (`line.tsx`, `fight.tsx`, `table.tsx`, `views.tsx`, `offer.tsx`,
  `bar.tsx`, `peek.tsx`) and edits none: a part that cannot fit the phone is drawn here, or asked of its unit.
- **Tests (`test/phone.test.tsx`):** every page's layout inside the box at the phone grid's sizes; every press area at the
  floor; every legal action of the first fight and of each page has a control.

### words (LN496, LN606, LN495; B5.21-words, B5.26-licence)

- **`wiki/terms.ts`** from the scaffold's (`yard/harness/scaffold/wiki/terms.ts`): one term for every `TERM` id, with
  its name, forms, a `short` of one or two sentences (each kind's says what it is for: spin the damage, grind the
  Block, Hands the Grip that keeps her on the board, flip the decay it saves; LN604, LN607, LN609, LN610), its `page`,
  its rules, and its makers and readers by `rolesOf`. Every figure is read from the tuning, never typed. `names` is
  `thingNames(game)`. A card's text keeps the rule's own words and does not explain it (LN495).
- **`index.tsx`:** `words.terms`, `forms: FORMS_LAID`, the kinds' and Block's lines, the hard line, the credits.
- **`credits.ts`** for `page.credits-shown`. `intro.ts`, `dress.tsx` (`DRESS` stays null), `audio.ts` (no sound: J1's),
  `hard.ts` as they stand unless the pack's change asks.
- **Tests:** `terms.test.tsx`: each `TERM` id is a term and each keyword of the pack's rules text is a term or a thing's
  name; no short names a figure the tuning does not hold. `words.test.tsx` kept.

### frames (L57, LN281; B5.24-intro-pictured, B5.14-scene-shown)

- **`facts.tsx`:** `truth` for every number a page draws, `where`, `reach`, `pending`, `scenes`, `intro`, `figures`.
  Every frame loads on the phone too (the walker reads every frame at every phone size).
- **The seven composed frames**, one each: `fight`, `hard`, `boss`, `run`, `home`, `last` (planted on the park's case:
  Velvet at 1, a Bailiff on a rail for a debt she owes, eight blessings and Skate with her listed) and `offer` (a Rest
  with two blessings shown). If a state cannot be planted through the engine, the unit drops that tag from its frames,
  says why in its report, and asks the integrator to take it out of `COMPOSED`.
- **Frames for the new pages:** the upgrade peek open, a card picked up with its targets ringed, the Last Park, the
  pump room's Rest if it can be planted, the ending won and lost, the run's opening choice of three.
- **`art/screens.ts`:** shoots each `compose:` frame at every grid size into `final/vigil/screens/`, with the Theatre
  drawn (software GL, the SOFTWARE flags of `yard/loops/picture-diff.ts`) and the figure masks from the stage's boxes,
  and each intro screen into `final/vigil/scenes/`. Proved on a build with `--limit 1` into scratch; the final shots
  are taken on the integrator's build.
- **`references.json`:** `node yard/tools/art/check/record.ts --carry-scenes --into docs/yard/only-skating/style/references.json`
  until the owner accepts a scene of this game.
- **Tests:** each `COMPOSED` name has exactly one frame; every save loads; `truth` gives every field a page draws; the
  template's suites kept.

## The order

1. **All seven units at once.** Each codes against `shape.tsx` and the stubs. The look unit's Codex works to `SET` and
   `PLATE` while the fight unit works to the same numbers. The story unit's mends come before the cold read.
2. **The integrator**, from `yard/` in the lane:
   1. Merges the trunk if T5's tuning has landed (the slice waits on the mechanic, not the tuning: LN381); gets `tsc`
      clean on the client and its tests and the client's suite green; runs the game's fast tests over the story unit's work.
   2. Runs `pnpm gfx --game only-skating`, then `pnpm gfx:input --game only-skating`, on one build.
   3. Runs `node games/only-skating/art/screens.ts` on that build.
   4. Writes `node packages/shell/bin/stage-sample.ts --game only-skating --out <run>/results/T7/r5/p0/stage-sample.json`
      (LN331, LN343): the layout at 1440 x 900 and 1024 x 768, a whole turn, a multi-target landing and a multi-hit act.
   5. Runs `pnpm art:handoff --game only-skating --out <run>/results/T7/r5/p0` again and names what changed.
   6. Runs `pnpm yard check --stage T7 --game only-skating`.
   7. Runs the cold read last: `node harness/readers/stage.ts --game only-skating --question words`.
3. **The build to play** is `pnpm client:build --game only-skating`, served by `pnpm yard play --game only-skating
   --build`. Lookers play it by mouse at 1440 x 900 and 1024 x 768, and on a phone size by touch.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The Theatre is the stage's renderer; the 2D stage draws vigil's finals and vigil stand-ins; no hot-rose picture is drawn | Keep the 2D stage alone, or hot-rose as the fallback | LN369, LN527; the vigil finals are renders of the code, so the slice holds no generated image | `art.tsx` `stage.renderer` |
| 2 | Codex fits the kept look to the real layout and beats and plans the 33 cards' poses; the twelve plain parties stay stand-ins | Brief Codex to build the twelve parties' rigs now | LN372: the slice makes no picture batch of its own; LN493 puts the graphics at G1; the packet names them a later stage's | Add the parties to the look unit's Codex brief |
| 3 | Every page is laid out on a phone this round, the first game to do so | Desk only (the phone checks pass with nothing read) | The brief's "resizes ... to a phone, played there by touch"; LN4011 to LN4014 | Drop `"phone"` from `FORMS_LAID` |
| 4 | The game's terms are written here, at `wiki/terms.ts`, named in the graphics lane by the manifest, which answers ask T4-game-terms | Wait for the words lane (W1, after A4) | LN496 is a send-back row placed on T7; the words lane is free; the manifest named the bible and `look/**` the same way | Take the line out of `game.json`, delete the file; the client marks keywords only |
| 5 | The client draws the upgrade peek on its own pages now, and asks the shell for every game | Wait for the shell | LN528 is placed on T7; the shell has no such part | Drop `peek.tsx`'s handlers |
| 6 | Held and nested explanations and the removal step wait on the harness | Build a tooltip layer in the client; hide the legal removals behind a click | The shell owns tooltips; a hidden legal action fails the frames runner and the play spec | Answer `T7-held-tips` and `T7-removal-back` |
| 7 | A fight stands in its act's place on the composed screens' levels | A set for each case | 44 case plates have nothing; the packet composes six places | `placeOfFight`, `SET` |
| 8 | Scuff's gods ride on her art key | A new field on the shell's figure | The shell is the harness's; the cast is given the key alone | `heroArt` |
| 9 | `last` and `offer` are composed screens; `last` is planted | Five screens, no Act 4 | LN613, LN620, LN621, LN577; T6 kept both as screens; core deals no fourth act | `COMPOSED` |
| 10 | A click plays a card that takes no foe; the specs click it | A drag only | LN503: the gesture a person tries | `gestures.tsx` |
| 11 | Seven units: the engine and the motion folded into the fight, the screens into the frames | r1's nine | T4 r4 left the engine and the beats close to done | Split the units |

## Asks

- **Filed (harness):** `T7-held-tips` (LN536, LN537), `T7-upgrade-peek` (LN528 for every game), `T7-removal-back`
  (LN539).
- **To graphics, open, this stage's:** `T3-park-bailiffs` and `T3-page-adds` (story unit), `T2-client-pins` (pages
  unit), `T4-card-poses` (look unit). `T4-game-terms` (to words) is answered by the words unit.
- **Open elsewhere, which hold parts of the slice:** `T2-fourth-act` (no fourth act is dealt), `T7-act3-ending` (a won
  run's ending pictures), `T6-cinema-pose` (on the 3D stage every trick is one attack blend and Velvet does not hang),
  `T6-sandbox-render`, `T7-story-ids`.

## Late notes

Read at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669, none added while I
worked. Every id is in the result.

- **Placed on T7:** LN282 (carried from r1; ask `T7-story-ids`), LN314 (superseded by the vigil look, LN518 and LN527),
  LN329, LN331, LN343, LN369 (the Theatre is the renderer, the 2D stage the fallback, the stage sample), LN358 (story),
  LN372 and LN527 (look: no batch, Codex on the real layout), LN404 (carried: the client is green at the base), LN496 and
  LN606 (words, fight), LN503 and LN508 (fight), LN528 (pages; ask), LN536 and LN537 (ask), LN539 (ask; pages draws it
  when core has the step), LN554 to LN556 and LN631 (story; the cold read), LN593 and LN596 (withdrawn for this game by
  LN597), LN638 (look, pages).
- **The send-back's rows** (LN494, LN496, LN501 to LN503, LN518 to LN520, LN577, LN578, LN613, LN614, LN620 to LN622,
  LN624) are each taken by the unit named above.

## Open

1. No run reaches Act 4: core deals no fourth act (ask `T2-fourth-act`). The slice shows the Last Park on a planted frame.
2. A won run ends on Act 3's closing, with none of the story's ending pictures (ask `T7-act3-ending`).
3. An explanation cannot be held or nested (ask `T7-held-tips`).
4. The Shop's removal shows the deck before a click (ask `T7-removal-back`).
5. On the 3D stage every trick is one attack blend, and Velvet does not hang (ask `T6-cinema-pose`).
6. The shell's own offers peek no upgrade (ask `T7-upgrade-peek`).

## Left

- Every unit's work.
- The recipe's steps 5 to 9 on one build, the composed screens, the stage sample, the second art handoff, the gate and
  the cold read: the integrator's.
- The lookers' play at two desk sizes and on a phone size.
