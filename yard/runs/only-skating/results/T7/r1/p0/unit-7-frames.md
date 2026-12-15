# T7 r1 p0: unit-7-frames (the frames unit)

Stage T7 (the slice) of `only-skating`, round 1, the architect's unit "frames". Lane: graphics. My changes are
uncommitted. `client/` is `yard/games/only-skating/client/`.

## What I did

- **`client/facts.tsx`**: `facts` and `frames`, written against `client/shape.tsx`.
  - `truth`: the run bar (health, coin, deck, `debts` from `SkateObs.owed`) on every page; her plate and each foe's
    (`valueField` of `FIG.hero` and `FIG.foe(uid)`); Energy and the piles; the line's `line`, `spin` (in degrees, as
    `line.tsx` draws it), `ridden`, `hold` and `sand`; `lands:e<uid>` from the line's own `lands` (promise 3); and
    `rest-heal` from the board's `restHeals`, which the Rest page draws. `left-behind` is gone: the map has no `passed`.
  - `where`: hand, discard (a trick goes there as it joins the line), exhausted, and a card a module stands on its board.
  - `figures`: each figure's statuses as the plates draw them (`data-status` is the chip's glyph): hers, her marks
    (`grabbed`, `roped`, `whistled`, `winded`) and the crack `debt` with its count. A foe's statuses, its `seized`
    tricks and the gift a Bailiff stands for. Intents come from `client/table.tsx` `intentOf`, so the glyph held is the
    glyph drawn.
  - `pending`, `scenes` (the map's nine scenes; the acts have no seam scenes), `staging` (Scuff, on the foes by name).
  - `budgets`: see decision 3.
- **The frames.** `script()` makes 136 frames in about half a second, with none missed. `scriptOnce` caches them per
  variant. Each state is built by keys through `engine.step` and `engine.newRun`, from a new run (seed 22, a new
  player's profile). A moment that needs other cards enters its fight with core's `startEncounter` and a deck of five,
  which the first hand deals whole. Only section 9's fight plants hands, as `test/example.test.ts` does.
  - The shell's pages: title, settings, new run. The intro's three screens (`intro`, `intro-screen:<n>`).
  - The cold open (the Levy, Boots on the Stair): `fight`, its deck and map drawers, a hand of ten, `fight-line` (a
    line of three, `compose:fight`), and the landing as a moment at each motion level. Hard's first hand with the
    Pebble.
  - The run walked from that seed:
    - the cold open's reward, and the opening stash with the wrapped gift (`compose:home`);
    - the map with the offer still open; the a1-home scene's three pictures; the board (`run`) and its deck;
    - from row 1's stops: a Rest with two gifts and Walk on, the rest it gives, the fix, a Stash, the Shop;
    - then toward the nearest hard fight: `run-harder` (Act 1, a hard fight beside a plain one and a Stash,
      `compose:run`) and the part it pays;
    - Act 1's boss with the stash's Bailiff; Acts 2 and 3's first boards; every scene of the map; the run won.
  - The run lost: the cold open with nothing played.
  - Section 9's boss fight:
    - its opening (the Bailiff for Speed beside the wagon, Scuff Winded);
    - turn 3 with Wind Up, Kick Turn and 360 played, a 720 to land (`compose:boss`), and its landing as a moment;
    - the let-off.
  - The line: a 360 spinning; a ride over the Sentry's plate (`line-open`, `line-ridden`, Ridden on his hammer); Hold
    spent to keep the line through the hammer.
  - A bail while she owes: before the ride, the bail as a moment, then the Bailiff standing and Scuff Winded.
  - Her marks, each by the foes' own act: Whistled (`a1_poster`), Roped (`a1_marble`), Grabbed (`a2_larder`, two
    Greedyguts, one grabbing). A trick seized by a Wright. Lord Alabaster's sand. Rattled and Slowed on the troopers; a
    card aimed. The Unbending Captain with a line of three kinds (`compose:hard`).
  - Every fight of the pack at its first turn (`case:<id>`). For the first fight of each party and each boss, the
    landing as a moment (`staging`, `motion:light`).
- **Tests**, from `yard/` with `node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts`:
  - `test/facts.test.tsx` (new, 11 tests): none missed; every moment the plan names is framed; each composed screen
    is one frame, in the place the plan says; the offer is drawn at the stash and at a Rest; every fight is framed by
    its id; every save loads into the shell's store; every `data-value-of` a frame's page draws is a field `truth`
    gives; every status, mark and debt a figure holds is drawn under it (a planted status fails it, 75 frames); and the
    mark frames say their mark.
  - `test/unclaimed.test.tsx`: rewritten on the cold open's plays, because the pack has no choice from the hand.
  - `test/sweep-sample.test.tsx`: `whole` reads two places and the named places three (decision 6).
  - `test/frames.test.tsx`, `test/frame-claims.test.tsx` and `test/tips.test.tsx`: the template's, kept as they are.
  - Result on the client as the other units left it at 19:20: 19 of 20 pass. Typechecks are clean for
    `tsc -p games/only-skating/client` and for my test files.
- **The T5 merge, checked.** In my scratch I laid T5's lane (its core and its content) under this client's files. The
  script missed nothing. Only `intro-2` and `intro-3` drop out, because T5's intro is lines; the architect keeps ours.
  For that check:
  - the cold open's reward is framed as `reward` whether or not the pack stands the offer there (T5 does not);
  - the map with the offer open is framed only where the pack keeps the offer;
  - Hold spent is read as Hold left, because T5's line view drops `held`.

## For other units and the integrator

- **The fight unit: Ask Them's cost claim is false.** `client/fight.tsx` `costSays` claims "costs 0 of energy" on every
  card, Ask Them among them. Ask Them gains 2 energy, so the sweep reads energy going from 3 to 5. This happens 10 times
  in the cold open's place, for Ask Them and Ask Them+. `test/frame-claims.test.tsx` "are read and held" fails on it,
  and `page.says-true` will fail at the gate. The fix is the fight unit's: claim the net change, or leave out a cost
  claim on a card whose own words change energy.
- **shape.tsx's export table** should name `intentOf` among `table.tsx`'s exports. `facts.tsx` imports it, so the
  intent glyphs the facts hold are the ones the fight draws.
- **The stage sample** (`packages/shell/bin/stage-sample.ts`) starts at the first fight frame, which is `fight`: the
  cold open, three troopers. Its whole turn is the line of tricks and a landing, and a landing that kills its trooper
  and carries on is the multi-target action. No foe of Act 1 hits more than once, so its multi-hit search may report
  none. Act 2's crawlers have one (`encounter-a2_first_swarm`: Chew 2×2).
- **The title's hook is 54 words**, so the title's budget is 64. A shorter hook is the words unit's.
- The whole page sweep is about 3 minutes at the gate: 44 places, about 4 s each.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Intent chips in `figures` come from `table.tsx` `intentOf` | A mapping of their own in facts | `screen.truth` compares the glyphs held with those drawn, so two mappings would drift apart | Write the mapping in `facts.tsx` `figures` |
| 2 | Her marks, the debt crack, a foe's seized tricks and a Bailiff's gift are statuses in `figures` | The core's statuses only | The plates draw each one as a `data-status` chip; only declared statuses are held to the page | Drop `marks` and `holds` in `figures` |
| 3 | Budgets are set at the pages' count plus about a tenth: run 48, reward 64, rest 68, service 30, ending 20, title 64, new run 30 | The template's 40/30/20 | Counts on the markup: map 12 (44 with the offer), reward 38, stash 58, Rest 56, rested 61, Shop 21. The gods' caption and gift lines are most of it | `facts.budgets`, or cut the offer's words |
| 4 | A moment frame for each party's first fight and each boss, at one motion level; the cold open at all three | The template's three levels for every fight (176 frames) | The loop draws every frame at five sizes; 136 frames as built | `blow` in the fights loop |
| 5 | The walk takes the stash's wrapped gift, so later pages carry a crack and Act 1's boss brings its Bailiff | Walk on | Debts are drawn on every page of a run; the run won pays it at the boss | The `HUB.take` line in "the run walked" |
| 6 | `sweep-sample` reads `whole` on two places | Whole on all 44 | Whole timed out at 300 s (about 4 s a place) | The test's `places` |
| 7 | No frame of a choice from the hand; `unclaimed` reads the plays | Plant a choice, as the template did | No card of the pack opens one (ask T4-pick-shown) | Add a planted `fight-choice` |
| 8 | `compose:run` is the first map with a hard fight beside a plain one: Act 1, row 6 | "Three rows walked" (shape.tsx's note) | `screen.harder-way` wants that page; seed 22 offers it at row 6 | The walk's choice of stops |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added while I
worked. The rows this unit takes are LN262, LN263, LN264, LN281, LN314, LN317, LN321, LN329, LN331, LN343 and LN372;
how each is taken is in my result. The rest are other stages' rows or other units'.

## Open

- `test/frame-claims.test.tsx` fails on the fight unit's Ask Them claim (above).
- The budgets are SSR counts, to be read again on the first `pnpm gfx` run.
- The stage sample's multi-hit action may be "none" from the cold open.

## Left

- The integrator runs `pnpm gfx`, `pnpm gfx:input`, the composed screens, the stage sample and the gate on the
  assembled build. I ran none of them (the plan's order).
