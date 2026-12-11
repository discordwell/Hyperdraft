# T7 r1 p0: architect

Stage T7 (the slice) of `beast` (*Everybody Back In*), round 1. Lane: graphics (`yard-trunk-lanes/graphics`, branch
`yard/beast/T7`), on 27572b3a3. My changes are uncommitted. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`.

**In one line.** Beast's client is the shell over the chassis with beast's pack, as the client template is, with one
thing of its own: the pen's door. A fight is the chassis's turn (cards played one at a time, an aimed card dragged onto
its thing), then one press of the play disc, which ends the turn with the door as the player set it. The work splits
into eleven units with disjoint paths. Their contract is `games/beast/client/shape.tsx`. LN43 adds a twelfth part of
the stage's work, the pen's rules and words mended in the game's module before the page shows them: that is the
`module` unit, and the manifest now lets this lane write those paths.

## What is in the lane now

- **Recipe steps 1 to 4** (`notes/harness-X5.md`, "A game's T7").
  - The template is copied to `games/beast/client/`.
  - `games/beast/game.json` names `"client": "yard/games/beast/client/index.tsx"`.
  - `tsc -p games/beast/client` is clean.
  - `pnpm client:build --game beast` builds `packages/shell/dist/beast/` (the template draws beast's pack with
    stand-ins).
  - I did not run step 5 (`pnpm gfx`). That baseline is the integrator's.
- **The manifest's graphics lane** now also names `yard/games/beast/mechanics/**`,
  `yard/games/beast/content/statuses.ts`, `yard/games/beast/content/relics.ts` and `yard/games/beast/test/**`. The
  guard reads a game's lane paths at the stage's end too, inside the game's own folder (`harness/run/guard.ts`
  `lanesAtEnd`), so the module unit's mends end with the stage (LN43).
- **The manifest does not name a screens tool yet.** It refuses a tool that does not exist (`packages/core/src/
  manifest.ts:145`), and every command reads the manifest. The integrator adds `"art": { ..., "screens":
  "yard/games/beast/art/screens.ts" }` once the screens unit has written it.
- **`games/beast/client/shape.tsx`**: the contract. It typechecks.
- **The client's test project**: `client/tsconfig.json` now leaves `test/` out, `client/test/tsconfig.json` gives the
  tests Node's types, and `client/vitest.config.ts` runs `test/**/*.test.tsx` (as delve's; `pnpm gfx` runs it by rule).
  `client/test/shape.test.tsx` holds the contract's names: 3 tests, passing.
- **What the pack does, from probes** (my scratch, `probe1.ts`, `probe3.ts`; nothing written to the lane):
  - A run opens on a cold open fight (two Night Guards on seed 7), with the Site's plan already in `run.map`.
  - The fight's legal actions are plays and `endTurn:hold`. `endTurn:shut` is offered only while someone is in the
    pen or runs in at the press. `endTurnNames` is absent while only one end is offered.
  - `observation.screen.mech` holds `pen` (`PenView`, `mechanics/pen/words.ts`) and `dare` (`DareView`).
  - `endTurnPlan(game, state, payload)` answers for each offered door and is null for one not offered.
  - Hard adds Dead Air to the hand, which has no legal play.
  - A map's rest stop is a `travel` that heals at once (`core run/map.ts`).
  - The sim's greedy player loses the first fight on every seed tried (it plays every card): the play spec must use the
    harness's listed runs (`loops/play-plan.ts`, answer of T7-play-first-fight).

## The shape

All of it is in `shape.tsx`. Here is what each part is for.

- **State.** `BeastState = { inner: GameState; door: Door }`. The door is the client's staging for the coming press;
  the pack takes it only as the end-turn payload. Every step that is not a door step sets it back to "hold".
- **Actions.** `BeastAction = Action | { t: "door"; door }`, not wrapped, so the template's pages keep reading
  `action.t` as the pack's. Keys: `door:<door>` is the client's own; the press is the pack's own `endTurn:<door>`;
  every other key is the pack's, unchanged.
- **Legal in a fight turn.** The pack's plays; `door:<d>` for each door the menu offers other than the one in force;
  and one press, `endTurn:<door in force>`. Off a fight, the pack's legal actions unchanged.
- **Events.** One event is the client's own: `{ e: "door", door }` in a block named `door`. The presented view does
  not fold it.
- **Observation.** `BeastObs = Observation & { door, turn }`: the pack's observation untouched and the turn beside it,
  so the template's reward, map, rest, shop and ending pages read it unchanged. `turn: PenTurn | null` exists only
  while a fight waits on the player. It holds:
  - `pen` (`PenView`, plus `burstsSoFar` once the module unit adds it for S21) and `dare` (`DareView`);
  - `menu`, the doors offered, and `door`, the one the press uses;
  - `plans`: for each offered door, core's `endTurnPlan` read into who runs, who the pot lures, who is caught, who is
    held, a burst, the lock, whether it clears the room, the hits after it, and the play disc's name with the head
    count ("End turn: shut the door on two"; ask T4-door-heads, met on the screen);
  - `previews`: for each legal play, the pen's numbers and his Block after it, read by playing it on a copy (M1, LN43:
    the push a thing will have is on the screen before the play that pushes it past its nerve). A card that draws
    shows nothing of what it would draw.
- **Local.** `{ aim, rest, scene }`. No `kept`: the plan is the observation's.
- **Shared names.** `HERO` and `thingFigure(uid)`; `ZONE` (with `played`, the cards out until the turn ends); `DROP`;
  `CONTROL` (the play disc is the shell's `end-turn` and carries the press's key); `VALUE` (the pen's numbers, each
  thing's Fright, nerve, panic, push and rattle, the dares, the hits); `GLYPHS`, a closed list; `THING_ART`, the art id
  of every thing of the pack; `ART` (the host's face, the plan `map/act<n>`, the places, the intro panels);
  `COMPOSED` and `SCENES_SHOWN` with their tags.
- **Exports by file.** A table near the end of `shape.tsx` lists them. `index.tsx` wires them.

## The units

No two units share a path. Each unit:

- reads `shape.tsx`, the recipe and the packet;
- typechecks only its own files: `node_modules/.bin/tsc -p games/beast/client 2>&1 | grep '^games/beast/client/<file>'`
  (the test project likewise with `-p games/beast/client/test`);
- runs only its own tests: `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/<file>`;
- never runs `pnpm gfx`, `pnpm gfx:input` or the gate, which are the integrator's;
- holds every string a player reads to `docs/yard/harness/WORDS.md` and the send-up lines (LN12, B5.26, the research's
  belongs list);
- changes `shape.tsx` only by asking for the change in its report;
- names every defect it finds with a regression test that fails without its fix.

`client/` below is `games/beast/client/`. A copied template file a unit replaces imports its types from `shape.tsx`, not
from `engine.tsx`.

| Unit | Paths | Delivers | Closes |
|---|---|---|---|
| module | `games/beast/mechanics/**`, `games/beast/content/statuses.ts`, `games/beast/content/relics.ts`, `games/beast/test/**`, `docs/yard/beast/mechanic/synthesis.md` | LN43: S21, then S22 to S26, S28, S29, M1 to M6, M10, M11, each at its cause with a regression test | the module half of LN43 |
| engine | `client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/test/engine.test.tsx` | `engine`, `turnOf`, `slice` | T4-door-heads on the screen |
| fight | `client/table.tsx`, `client/fight.tsx`, `client/pen.tsx`, `client/gestures.tsx`, `client/test/fight.test.tsx` | `sceneOf`, `Fight`, `fightKeys`, `gestures`, the pen's plate | T3-pen-screen, T3-pen-cage, T3-pen-push (the screen) |
| pages | `client/views.tsx`, `client/grid.tsx`, `client/behind.ts`, `client/test/pages.test.tsx` | `viewsOf`, `route`, `layerOf`, the run on the Site's plan | LN21, LN22, LN23, B5.27 on the screen |
| dress | `client/dress.tsx`, `client/test/dress.test.tsx` | `DRESS`: the video | LN17, LN18, LN24 to LN27 |
| look | `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/test/look.test.tsx` | `art`, `stage`, `look`, `skins`, `glyphs` | |
| motion | `client/beats.tsx`, `client/test/beats.test.tsx` | `cues` | |
| frames | `client/facts.tsx`, `client/test/facts.test.tsx` | `facts`, `frames` | |
| words | `client/index.tsx`, `client/intro.ts`, `client/test/words.test.tsx` | the client's wiring, `words`, `INTRO` | |
| screens | `games/beast/art/screens.ts`, `games/beast/art/tsconfig.json`, `art-runs/yard-beast/final/gloss/screens/**`, `art-runs/yard-beast/final/gloss/scenes/**`, `docs/yard/beast/style/references.json` | the composed screens and their tool; LN29's and LN34's records | |
| packet | `docs/yard/beast/style/packet-gloss.md`, `games/beast/art/tables.ts`, `games/beast/style/poses.json`, `art-runs/yard-beast/catalog/**`, `art-runs/yard-beast/raw/**`, `art-runs/yard-beast/rejected/**`, `art-runs/yard-beast/jobs/**`, `art-runs/yard-beast/batches/**`, `art-runs/yard-beast/final/gloss/*.webp`, `art-runs/yard-beast/final/gloss/*.png`, `art-runs/yard-beast/final/gloss/*.json` | the packet's pen furniture; one batch | the packet half of T3-pen-*; LN28 |

The integrator owns what is left: `games/beast/game.json`, `client/shape.tsx`, `client/tsconfig.json`,
`client/test/tsconfig.json`, `client/vitest.config.ts` and `client/test/shape.test.tsx`.

### module (LN43)

LN43 sends T5's round-4 defects in the pen's rules, words and menu to this stage, to be mended at their cause in the
game's module, each with a regression test, before the page shows them. The words of each are T5's round-4 reports
(`run/results/T5/r4/p0/looker-screen.md` S21 to S29, `looker-first-timer.md` M1 to M12), which name each cause.

- **S21 first: a fight ends by its own rules.** On Hard, seed 1001515, Cell Nine bursts every turn from turn 2, with
  the Fright kept and Block covering every hit. Make each burst of a fight cost more than the last, without limit:
  what bursts out hits harder, or holds harder, every time. Write the theory first and try both in the simulation
  before picking; never a turn limit, a cap, or a control that skips the fight. It stays under the decided fork arm
  `stays`: no fork moves. Price it in `pen/value.ts` so the reference player reads it. Add `burstsSoFar` (this fight's
  bursts) to `PenView`, which the fight draws. Test: from the board after step [123] of that run, the reference player
  ends the fight within a bound the unit names.
- **Then the lines and the menu**, each at the cause the reports name: S22 (`penView` `walksOut` and `scareNext`
  under the Ceiling; the Ceiling's words in `content/relics.ts`), S23 (`endTurn.menu` offers the shut alone when the
  door locks at the press, as for the Hall Monitor's forced shut: the two payloads stay "hold" and "shut"), S24 and M11
  (Riled's note and its count, `content/statuses.ts`), S25 (each trophy that changes a number names itself in the
  line where it changes), S26 (a won dare's gold told once, `dare/index.ts` `TELLS.won`), S28 (`penSayIn`'s "0 bars"),
  S29 (`endTurn.read` takes "end turn" when one end is offered and names both when two are), M1 (the push a thing will
  have is said before the play, and the first screen says the pen's rules), M2 (the burst note's "against no bars"),
  M3 (a shut takes the bars down the stair, said before the shut), M4 (the pot's pay comes off the push, and the pot
  and Hype start each fight at 0), M5 (the next turn's rattle and its days forecast), M6 (the Hall Monitor's shut
  explained before the press it acts at), M10 (a dare's stakes on the card before it is played).
- **Contract with the client.** `PenView` and `DareView` keep every field they have now; the unit may add fields, never
  rename or remove one. `Door` stays `"hold" | "shut"`.
- **Its loop**: the game's fast tests and soak test, and `tsc` for the game (`pnpm game --game beast` is the
  integrator's). Write the as-built note for S21's rule in `docs/yard/beast/mechanic/synthesis.md` (2.4).
- **Not this unit's** (LN43): S27, M9's chassis half and M12 are the shared engine's, filed as asks to the harness
  (below). LN44's tuning data is A2's.

### engine

- **`engine: Engine<Shape>`**, as the template's over `inner`, with the door:
  - `schema` is `SCHEMA * 100 + 1`. `contentHash` and `variants` are the template's lines.
  - `newRun` returns `{ inner: core newRun(game, …), door: "hold" }`.
  - `observe` returns `{ ...observe(game, inner), door, turn: turnOf(game, state) }`.
  - `legal`: in a fight turn, the pack's plays, a `door:<d>` for each other door the menu offers, and the press
    `endTurn:<turn.door>`; elsewhere the pack's legal actions as they are.
  - `step`: a door step returns `{ inner, door }` and its `door` block; anything else is core's `step` on `inner`, with
    the door back to "hold".
  - `present`, `fold`, `differ`, `shown`: the template's over `inner`; a door event folds into nothing.
  - `name`: a door step as "Hold the door" or "Shut the door"; the press as `turn.plans[door].name`; anything else by
    protocol `spokenName`.
  - `narrate`: protocol `narrate` over the pack's blocks, and one line for a door step.
  - `own` and `undoable`: the template's, with the door step in both.
  - `ended`, `closesChunk`, `seedIfOver`, `profiles`, `marks` (`coreMarks` over the pack's blocks) and `opening`: the
    template's, over `inner`.
  - `pack`: `state` is `s.inner`; `route` puts `door:<d>` before a pack key `endTurn:<d>` whose door is not in force,
    and passes every other key through.
- **`turnOf`** (`turn.tsx`): null off a fight's player turn and during a pending choice. `menu` from the pack's legal
  end-turn keys; `plans` from `endTurnPlan` for each, reading the `mech` events' `about` (`ran`, `lured`, `shut`,
  `locked`, `burst`, `held`); the name with the head count in WORDS.md's words; `previews` by stepping each legal play
  on a copy and reading the pen's view and his Block after it.
- **`slice`**: the template's without `dug` and without `kept`. A step that takes a Rest stop and heals him opens the
  rest page with what it healed.
- **Tests** (`test/engine.test.tsx`): a door step undoes; `pack.route` of the pack's `endTurn:shut` reaches the pack's
  state; keys recorded from a new run (plays, a door, presses, a stop, a reward) replay to the same final state; each
  offered door's plan is what the press does, on the worked example (synthesis 9) and on a burst; a preview is the pen
  after the play; the press's name says the head count.

### fight

- **`sceneOf`** (`table.tsx`): the Beast (`art: "hero"`, facing right) and each thing in the presented view
  (`look.figureArt`), loose and held as `fighter`, and each of `observation.screen.caged` as `down`, staying where it
  stood in its defeat pose (LN40: from the observation, so a save shows the cages). Backdrop `look.backdrop(case)`;
  `bandTop` set. No figure crosses the stage (2.8).
- **The fight page**, from synthesis 2.8, the asks T3-pen-screen, T3-pen-cage and T3-pen-push, and the packet:
  - **Each thing:** its nerve bar with Fright filling it in his chalk and running past its end when it panics; its
    class mark with what it will push with (its strain, its panic beside it, less what it took of the prize); its
    intent as a glyph and a number; a tick when it runs at the press with the door in force; statuses as chips under
    it; a hider's chip. A held thing keeps its place and idle with `look.heldDoor` over it, its rattle where its intent
    was. A caged thing shows its cell's days as one tally on its cage.
  - **The pen's plate**, by the play disc: its bars over the push at the press, the days as his tally, the pot and Hype
    (shown at 0 when the deck names them), the powers down, the bursts so far once `burstsSoFar` exists; a burst, the
    lock or a short pen as a glyph with its words behind a hover.
  - **The door's switch:** "Held" and "Shut" on the pen, each setting a control carrying `door:<d>` when the menu offers
    two; one setting drawn plain, with its reason behind a hover, when it offers one.
  - **The play disc:** `data-control="end-turn"`, carrying the press's key; its label chip says "End turn", its
    tooltip and accessible name the plan's name; `dress.endTurn` drawn beside it; the hits after the press under it.
  - **Open dares:** chips with the bet, the forfeit, the pay, and whether due this turn or next.
  - **The hand:** each card with its Loud number (the skin's cost slot); an aimed card dragged onto a thing
    (`DROP.thing`), another clicked; while a card is held or hovered, each plate and the pen show `turn.previews[key]`;
    a refused drop says why. The hand fans when it is wider than a row (`handRow`, ask T3-hand-fan: nine cards at
    seventeen).
  - **Piles:** draw, discard and played, each a `data-zone`.
  - **Left out:** energy (the game has none, and the packet's tin goes: decision 6), a timer, anything of the fight
    before the view holds it, a plate or intent before its figure stands in place.
  - **Fit:** three things and nine cards inside 1024 by 768 with nothing clipped; the tallest figure at least half the
    figure band (`screen.figure-size`); words at rest within `screen.words-at-rest-fight`.
- **`fightKeys`**: E presses; each key named in its control's tooltip.
- **`gestures`**: a drag for an aimed play with more than one thing to aim at; a click for every other play, for a door
  setting (`[data-action-key="door:<d>"]`), for the press (`[data-control="end-turn"]`) and for every other action.
- **Tests** (`test/fight.test.tsx`): the layout holds three things and nine cards in 1024 by 768 with no overlap; every
  legal action of the worked example's first turn has a gesture whose target is on the page; a caged thing from
  `screen.caged` is drawn down; each pen number on the page is `turn`'s.

### pages

- **`viewsOf(dress)`**: the template's, kept where it works: the run, the reward (cards, a trophy offered with its
  leave), Rest, the shop (`fence`: Nan's hatch), the study (Ruth's page), the Stores prize, the ending, the deck and map
  drawers, `route`, `over` (a row's scene, kept: LN40), `stage: sceneOf`, `keys`.
- **The run on the Site's plan** (LN21 to LN23, B5.27): the shell's `RunMap` over `ART.plan(act)`, every stop's kind by
  the guards' grease-pencil glyph (`mapGlyphs` by kind: `fight`, `hard`, `unknown`, `stores`, `rest`, `page`, `shop`,
  `boss`; the spine's rooms as a fight, named), the marks of a room walked past in his chalk (`MARKS`: `left`,
  `waits`), the way taken, the ways open and the course plotted as RunMap draws them in the skin's inks. A Hard stop is
  marked by its word and draws what it pays (a trophy) before it is taken (`screen.harder-way`).
- **The run bar**: health, prize money, trophies, deck, map and the hard rooms walked past, under the dress.
- **The ending**, won or lost, in the parity sheet's words (`bible/screens.json`): what this run caged.
- **Every legal action** on these pages has a control.
- **Tests** (`test/pages.test.tsx`): a stop for each `travel`; each kind's glyph is in `GLYPHS`; a walked-past Hard
  room shows its mark; every legal action of a reward page with a trophy has a control.

### dress

- **`DRESS`** (the template's `Dress`; the fixture `games/stub-frame/client/index.tsx` is the worked example), from
  packet section 2 and LN17, LN18, LN24 to LN27, built first as the owner gave it, with a dated comment:
  - the player window on the site's paper page;
  - the bar: the host's face (`ART.face`), the counts, the dress (an eye and 214 watching, his thumbs-up and 1, a bell
    and the subscribed, which is what this run has caged), the chapter in the middle ("Act 1 · The Deep Cells", the
    place alone when narrow), and the Route line of three parts filled by the act;
  - captions: the old thing's line to him over its fight (LN19), at most twelve words, clear of the fight's parts;
  - `endTurn`: the play triangle in his pink chalk on the riveted steel disc, and a like-and-subscribe joke beside it in
    his chalk (LN27), which is dress and never a control.
  - Louder than a thin line and one bar (LN26), and never at a control's cost: no item is pressable, no red, no real
    site's name, mark or layout (LN24).
- **Tests** (`test/dress.test.tsx`): no dress item is a button; every caption is twelve words or fewer; the end-turn
  words stay "End turn"; no dress ink is red or orange.

### look

- **`art`**: every final of `art-runs/yard-beast/final/gloss` by its name (an eager `import.meta.glob` of the folder, so
  the packet's batch is drawn as soon as it is kept); `hero: HERO_ART`; things by `THING_ART`; a stand-in for each key
  with no final, in the packet's inks, as an organic silhouette and never a figure of boxes. Drawn in code: `map/act1`
  (packet section 4: the plan on pale paper, slate-blue print, the title block, rows 0 to 12, columns A to G, the pins),
  `face/host`, and the places where no plate is kept. The kept plates are `bg/cells/hall`, `bg/cells/post`,
  `bg/block/home`.
- **`stage`**: poses idle, attack, hit and defeat (a boss adds contact); hit `flash`; defeat `stays` (a caged thing
  stays in its cage); the backdrop by key.
- **`look`**: `figureArt`, `backdrop` (Act 1's fights in the Deep Cells' hall), `cardArt` (the kept card pictures by the
  card they were painted for, where the pack has it), `heldDoor`, `tally`.
- **`skins`**: the packet's palette (section 1): the bottle-green ink, pool-tile cyan, institutional green, cream,
  slate blue, night blue, hazard yellow kept small; his hot magenta pink only on his things (the triangle, his chalk,
  his tallies, his route); no red, orange or black. The card's cost slot draws the Loud number as a speaker and a
  number; rarity as the punched tag. `PALETTE` for the drawn parts.
- **`glyphs`**: every `GlyphName`, in the packet's line.
- **Tests** (`test/look.test.tsx`): every glyph is drawn; every final the table names exists; every thing of the pack
  draws its four poses as a final or a stand-in; no skin token is red, orange or near-black.

### motion

- **`cues`**: the template's chassis beats, plus the pen's: a scare is his attack then the thing's hit; a Loud number
  is a hold with each loose thing's Fright popping (fear is painted, never a move made in code: packet section 10);
  `ran` and `held` show the open door over the thing, no figure crossing; `shut` and `locked` put each caught thing in
  its defeat pose to stay; `burst` lets each one out with a flash and its Riled chip; `rattled`, `chalked` and `cut` are
  holds on the pen's numbers; a card flies from the hand to `played`, and from `played` to the discard as the turn
  ends. Weights by role; the Beast is `medium`.
- **Tests** (`test/beats.test.tsx`): a press that shuts on two gives two defeat beats that stay; a scare gives his attack
  and its hit in order; a play flies to `played`.

### frames

- **`facts`**: `budgets`, `truth` (every `VALUE` field a page draws and every figure field), `reach: ["hand"]`,
  `pending`, `staging`, `figures`, and `scenes` from `run.map.scenes` (the template's, kept).
- **`frames.scripted`**, each state built through `engine` from a new run, by keys: the title, its settings, the new
  run; the intro's screens (`intro`, `intro-screen:<n>`, `scene:intro-<n>`); each cold open's first turn (`case:<id>`);
  a moth held with the forecast up (`compose:cells`); the worked example turn by turn (`compose:eyes` on its first
  turn); a shut cell, caged and staying (`compose:caged`); a burst with its Riled things; the Hall Monitor's forced
  shut; an open dare; the boss with his line (`compose:boss`); the plan (`compose:run`); Nan's home; the row scene;
  a reward with a trophy; Stores; the shop; Rest; a hand of nine; the deck drawer; the ending, won and lost.
- **Tests** (`test/facts.test.tsx`): every case of the pack has a frame; each `COMPOSED` and `SCENES_SHOWN` name has
  exactly one frame; every save loads; `truth` gives every field the frame's page has.

### words

- **`index.tsx`**: `clientWith(DRESS)` with this game's skin, art, glyphs, gestures, facts and frames; the title and
  hook from the manifest through the build's env (no line carries them, LN12); drawers; the plate's shield word
  ("Block"); `keywords` in a person's words for the terms the cards and plates say (Fright, nerve, bars, push, panic,
  Loud, held, shut, burst, cell, Hype, pot, days, Safe, Euclid, Keter, rattle, dare, forfeit, Shaken, Riled).
- **`intro.ts`**: three screens from the story's first scenes (`bible/story.ts` `a1-intro`, `a1-call`), pictures
  `ART.intro(1..3)`, each line said as its speaker says it: the hook, who he is (the Beast, an SCP who loves cages),
  what he is doing (locking every one of them back in rather than walking out), the Porter met. `who` and `doing` are
  what a newcomer should say.
- **Tests** (`test/words.test.tsx`): the intro has three screens, each with a picture key and one or two lines; every
  keyword is a term some card's or plate's words say.

### screens

- **`games/beast/art/screens.ts`**: delve's tool (`games/delve/art/screens.ts`) made beast's: it serves a build, opens
  each frame tagged `compose:<name>` frozen and photographs it at every size of `SIZE_GRID` into
  `final/gloss/screens/<name>-<w>x<h>.png` with its figure mask, and each frame tagged `scene:<name>` into
  `final/gloss/scenes/`; it prints the art check's readings; it closes every browser and server it starts.
  `art/tsconfig.json` gains the DOM's types.
- **Order.** Prove the tool on the template's build in the lane now (`--tag page:fight --limit 1 --out <scratch>`). The
  final screens come from the integrator's build, which runs the tool again.
- **LN29 and LN34** (from the checkout's root, before the gate): `node yard/tools/art/check/record.ts --style-screens
  art-runs/yard-beast/style/gloss/screens --into docs/yard/beast/style/references.json --what "the kept style gloss's
  own composed screens"`; then `--carry-scenes --into docs/yard/beast/style/references.json`, then `--style-scenes
  art-runs/yard-beast/style/gloss/scenes --into docs/yard/beast/style/references.json --what "the kept style gloss's
  own scenes"`.

### packet

- **The packet**: a section for the pen's furniture on the fight screen in the style's words, which answers T3-pen-screen,
  T3-pen-cage and T3-pen-push with the fight unit's drawing: the pen's plate, the door's switch, the open door over a
  held thing, the caged thing and its cell's mark, the nerve bar past its end in his chalk, the class mark with its
  push. The tin of chalk is struck (decision 6).
- **One batch** (the art tables' subjects, then `pnpm art:catalog --game beast gloss`, `python3
  yard/tools/art/codex_image.py batch <jobs>` with `pgrep` first and at most three at once under the machine's image
  lock, `pnpm art:finals --game beast gloss`, and `pnpm yard art check <folder> --game beast` before anything is kept):
  - LN28: the Counting Man's attack and the Thing from the Bottom's, painted again as their worst and dreadful, their
    idle and hit left afraid of him;
  - the drain hands (`drain_hands`), the cold open every third run meets: idle, attack, hit, caged;
  - the thing with a thousand eyes (`thousand_eyes`), the worked example's Hard fight, painted as an old thing (pale,
    one strong cold colour, its attack dreadful, its idle and hit afraid; LN19, LN28): idle, attack, hit, caged;
  - the office guard caged (`char.office_guard.defeat`), as the Night Guard is drawn as him;
  - the intro's second picture (`panel.intro_2`, story 8: the Porter at his door, "After you.").
  - Twelve pictures. If the image tool cannot run, the stand-ins stay, and the report lists them.
- **Stand-ins listed** (no picture this round): the office chair, the rat swarm and the Hall Monitor, drawn in the
  packet's inks.

## The order

1. **All eleven units at once.** No unit waits on another's code: each one codes against `shape.tsx`. The module,
   screens and packet units touch no client file.
2. **The integrator**, from `yard/`:
   1. Gets `tsc -p games/beast/client` and `tsc -p games/beast/client/test` clean and the client tests green; runs the
      game's fast tests over the module unit's work.
   2. Adds `art.screens` to `games/beast/game.json`.
   3. Runs `pnpm gfx --game beast` (step 5), then `pnpm gfx:input --game beast` (step 7), on one build.
   4. Runs `node games/beast/art/screens.ts` on that build.
   5. Runs `pnpm yard check --stage T7 --game beast`.
   6. Runs the cold read last: `node harness/readers/stage.ts --game beast --question words`.
   7. Closes T3-pen-screen, T3-pen-cage and T3-pen-push from the fight's page and the packet's section.
3. **The build to play** is `pnpm client:build --game beast` into `packages/shell/dist/beast/`. Serve it from `yard/`
   with `node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The owner's play servers hold
   ports 4832 to 4850. The lookers play it by mouse at 1440 by 900 and at 1024 by 768.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The door is the client engine's staging: a switch on the pen sets it, and one play disc presses with it | Two end-turn controls, one a door; or the door in the slice's local state | Synthesis 2.4: "the door's two settings, held and shut, sit by it on the pen, and the triangle names what it will do". A gesture is one click or drag (`page.ts` `Gesture`), and the frames runner fails a legal action with no control on the page, so a door in local state leaves `endTurn:shut` with no gesture. LN24: one control ends the turn and says so. The bench and delve keep their staging in the engine's state. | Drop `door` from `BeastState` and offer both `endTurn` keys, each its own control |
| 2 | LN43's mends are done in this stage by naming the game's module, two content files and its tests in the manifest's graphics lane | File each as an ask to gameplay for A1 | LN43 sends them to T7 and outranks the brief's paths; the guard reads a stage's end manifest inside the game's folder (`guard.ts` `lanesAtEnd`: "the slice stage's client and the paths it needs"); no gameplay stage of beast runs until T8 is done | Take the four globs out of `lanes.graphics` and file the items as asks to gameplay |
| 3 | The widening stays in the manifest after T7; A1, whose lane writes `game.json` too, takes it back out | Remove it at T7's end | The guard reads the end's manifest, so removing it at the end refuses the stage's own diff | Remove it in the next stage that writes `game.json` |
| 4 | The observation is the pack's with the door and the turn beside it (an intersection) | A wrapper with `inner`, as delve's | The template's reward, map, rest, shop and ending pages read an `Observation` and need no change | Wrap it and port every page |
| 5 | The screen previews each play's effect on the pen (M1) from the client, by playing it on a copy | Leave M1 to the text game's words | LN43: "before the page shows it"; 2.4: what is shown is what happens | Drop `previews` from `PenTurn` |
| 6 | The packet's tin of chalk goes: the game has no energy, and the days are his tally on the pen's door | The tin holds the days | T3-pen-screen leaves it open ("the tin holds the tally, the days on the door, or it goes"); fewer parts by the play disc keeps the fight's words at rest under budget | Draw the days in the tin in `pen.tsx` |
| 7 | The Night Guard is drawn as the kept office guard, with a caged pose painted for him | A night guard painted of his own | Packet section 7 dresses both in slate blue with a net, and one cold open in three is the two guards | `THING_ART.guard` |
| 8 | One batch of twelve pictures (LN28's two attacks, the drain hands, the thousand eyes, the guard caged, the intro's second); the chair, the rats and the Hall Monitor stay stand-ins | Every Act 1 thing now; or stand-ins only | LN28 is this stage's; the cold opens and the worked example are what the slice's first plays meet; the rest is G1's | Widen or drop the batch in the packet unit's list |
| 9 | The slice plays the pack's whole Act 1 on the plan, the cold open to the Counting Man, with no cut | A variant that ends after the first fight | The brief: a run to be played, a harder second where the pack has it, a reward that changes the next fight, an ending either way | Add a variant |
| 10 | S23's mend keeps the two payloads: at the lock the shut alone is offered, as at the Hall Monitor's forced shut | A third payload, "lock" | `Door` is read by the client, the dare and the sim's search seeds; the client names the press for the lock from its plan | Add a payload in `mechanics/types.ts` and handle it in the client |
| 11 | S21: each burst of a fight costs more than the last, the arm (hits harder or holds harder) picked on a theory tested in the simulation, under the closed arm `stays` | A fork | LN43 names both and forbids a limit; no fork has this axis | Move the fork in `bible/forks.json` (gameplay's) |
| 12 | The composed screens are the client's frames (`cells`, `eyes`, `caged`, `boss`, `run`) at the five sizes, and the intro's three pictures as scenes | The style stage's mock screens | `art.screens` reads `final/gloss/screens/` and holds the screens to be of the build | Name other frames `compose:` |

## Asks

- **Filed to harness** (LN43: the shared engine's lines):
  - **T7-draw-separator** (S27): one turn's draw told in two forms across a shuffle (`protocol/src/narrate.ts`
    `flushDraws`).
  - **T7-unknown-ahead** (M9, its chassis half): the "Ahead:" line says nothing of an Unknown stop
    (`protocol/src/text.ts`).
  - **T7-junk-words** (M12): Hard's junk card is never explained (`core/src/run/new-run.ts`).
- **This stage closes**: T3-pen-screen, T3-pen-cage and T3-pen-push (the integrator, from the fight's page and the
  packet's section). T4-door-heads stays open for the text game; the screen names the head count itself.
- **Not this stage's**: T1-credits (to graphics, for G1).

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN44 (LN43 and LN44 came after the brief).

- **LN43**: the `module` unit; the manifest's graphics lane widened (decision 2); three asks filed.
- **LN40**: pages (the scene panel, the marks with this game's glyphs, the trophy offer) and fight (the fanned hand,
  the caged drawn from `observation.screen.caged`).
- **LN26, LN27**: dress. **LN17, LN18, LN24, LN25**: dress, built first as given with a dated comment.
- **LN28**: packet, in the batch. **LN19**: dress (captions), packet and look (fear painted).
- **LN29, LN34**: screens, before the gate.
- **LN21, LN22, LN23**: pages and look (the plan). **LN12**: every unit's strings and pictures.
- **LN6 to LN9, LN11**: words (the intro and the keywords), dress and look. **LN7**: the days on the door drawn as his
  tally.
- The rest are other stages' rows, listed in the result.

## Open

- S27, M9's chassis half and M12 wait on the asks above.

## Left

- Every unit's work, the module's first.
- Recipe steps 5 to 9, the screens on the final build, the gate and the cold read: the integrator's.
- The batch, which depends on the image tool and the owner's plan.
- The lookers' play by mouse at two sizes.
