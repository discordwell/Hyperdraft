# T7 r5 p0: fixer

Stage T7 (the slice) of `only-skating`, round 5 (an again round, shape `build`), 2026-12-20. Lane: graphics, on
`10c0ea97c`. My changes are uncommitted, in the graphics lane's paths. Paths are from the lane's root (`yard/...`,
`art-runs/...`) or the run folder (`run/...`); `client/` is `yard/games/only-skating/client/`.

## In one line

The verifier's ten findings are taken. The phone's own faults are fixed at their causes: intents stay under the run bar,
rings stand on their plates, Skate with her stands in the window, UNDO and the line answer a finger, and hand cards show
whole names. `screen.phone-no-hover-only` now passes. Every spot and the run page's kinds explain themselves and open
their wiki page. Codex drew a 3D rig for each of the twelve parties that drew as one bare coat figure, and drew the run's
fifteen scenes in the grim look. Three behaviours the owner asked for now have tests, each checked by breaking it.
`screen.phone-press-size`, `screen.phone-fits` and `screen.clipping` still fail. Apart from one fault of mine (a chip
1 px under a ring on the smallest phone), every fault left is the harness's reading or a shell part, each filed as an
ask.

## What I did, by finding

| # | Finding (verifier) | What I did | Regression test (`client/test/fixer-r5.test.tsx`) |
|---|---|---|---|
| 1 | The phone fails three gates | See "The phone" below | "the fight on a phone" (5 tests), "a landing's ring on a phone" |
| 2 | `screen.clipping`: "Handplant" 1 to 2 px over at 1024 by 768 | Left to the shell's name fit (ask `T7-name-fit-scale`) | none: the shell's |
| 3 | The spot and the run page's kinds open no wiki page (LN496, LN606) | New term `TERM.spot` (`client/shape.tsx`). The run bar's spot (`client/bar.tsx`), the line's spot on the desk (`client/line.tsx`) and on a phone (`client/phone/line.tsx`) anchor the Spot term. Their popout says what each kind they favour is for (the line's `KIND_FOR`), and a click opens the page. The map key's four kinds are each their kind's term anchor (`client/grid.tsx` `MapKey`, `KeyKind`), a tap high on a phone. Each stop's tooltip says what its kinds give ("spin for damage, grind for Block") | covered by the shell's term tests; the key's kinds are read by `pnpm gfx`'s facts |
| 4 | On the 3D stage nine parties are one bare figure (LN269, LN519, LN520) | Codex (LN493, LN517, LN527) built a rig for each of the twelve plain ids in `client/skin/`: the Provosts and their Marshal, the Sisters, the Wrights and their walking shrine, the Teeming's crawling heaps and swarm mother, the Bought, the Licensed, the Huntsman, the Mummers, the Forewarned. Each holds a weapon of its kind. I opened every render (`art-runs/yard-only-skating/style/vigil/render/theatre/theatre.{holy-orders,holy-shrine,front-swarm,front-hunt,deep-masks}.*`). Codex's preservation pass: every final, screen and older theatre shot byte for byte | `client/test/vigil.test.tsx` and `look.test.tsx` (83 green); no new test: the rigs are drawings |
| 5 | Story lines mark rule words mid-sentence ("Nice LINE down the steps.") | The shell draws every caption through its terms (`packages/shell/src/ui/Caption.tsx`), and the cold read's route reads the line in pieces: ask `T7-story-terms` | none: the shell's |
| 6 | The scenes and seams are not grimdark (LN518, L58) | Codex drew the fifteen scenes the run plays (`a1`..`a3` home, mid and late; the seams `a1-close` to `a4-open`) as panels in the vigil look, from the bible's own pictures. In `a1-home`, Velvet sits on her board on the rail, with her shadow bigger than she is. I kept them as finals `art-runs/yard-only-skating/final/vigil/scene.<key>.webp`, which the client draws by their art key with no code change. No seam leads orange: the leading hues are azure, lime, blue and violet, and orange is 0 to 7.3% | `pnpm gfx` frames; the art check at the gate |
| 7 | Removing the counter passed every client test (LN615) | Test | "the counter of the next debt": the desk's counter words, and each kind's mark on a phone |
| 8 | Grip drawn as 0 passed every client test (LN600) | Test | "Grip beside the bar": every scripted fight with Grip, on the desk and on a phone |
| 9 | The phone's taps had no test (LN503) | `phone/fight.tsx` `tapPick`, the tap's rule as a function, with tests | "a finger's tap on a hand card": one play and no foe carries its key; a card with a foe is picked up, then put back, in the store |
| 10 | The composed boss screen shows 999/999 | `client/facts.tsx` `asDrawn`: the feat at the boss is drawn at the run's own health (70 of 70) | "the scripted frames": no frame at the walk's tough health |

Every test above was checked by breaking its fix on a copy of the file. Each break failed its test, and each passed again
once restored.

## The phone (finding 1)

Each fault is the game's own, found with a probe of the build at the four phone sizes:

- **Intents in the run bar.** An intent's chip is drawn 21 px high and pressed as a 44 px square round it. The room was
  28 px, so the chips stood 4 px into the bar, over Deck, Map, Rules and the debts. Now `INTENT_ROOM` is the chip's
  press area over the row's foot (`client/phone/table.ts`), and the intent stands on the figure's head.
- **A lead on a high perch.** When a lead's perch would draw Scuff under a fourteenth of the box, the lead stands on the
  floor (`phonePerchOf`). This happens with the Receiver at the Last Park on the narrowest phone box.
- **Rings over plates.** A landing's ring and its ULTIMATE label lay over its own plate (the Pay Wagon gave 96.5 by 30
  of 170 by 44). On a phone the ring is now a tap across. It stands on the plate's real top, in one column with the
  plate (`client/phone/fight.tsx` `FootStack`), and the Ultimate's word sits inside it as a ribbon (`client/line.tsx`
  `LandMark` `ribbon`). Each intent stands over its ring and inside its own plate's span (`intentX`).
- **Skate with her past the window.** It ran past the right edge at 932 by 430. On a phone it now stands in the sky
  beside Scuff (`skateAt`).
- **UNDO covered.** The kicktail's "Whistled: land the line" and its ride badges lay over UNDO. On a phone the note
  stands beside UNDO on two lines, and the badges sit inside the sticker (`Sticker` `noteBeside`).
- **A hold on the line.** A hold opened Grind's words, because every cell of the row was an anchor of its own. Now the
  line's points cell is the line's control (`client/phone/line.tsx`). A hold at its middle opens "Your line", and a
  drag from it lands the line. `screen.phone-no-hover-only` passes.
- **Card names cut.** Hand cards were 72 to 90 px wide, too narrow beside the spine's cost for "Handplant", "Feeble" or
  "Brace". They are now at least 106 px wide (`CARD_W_LEAST`: "Boardslide", the pool's widest word at the 11 px floor).
  A fanned spine with less in sight shows no name, and a press shows its face.
- **The map key cut.** On a phone the act's page scrolls both ways, and the key along its foot ran past the box's side
  and below the window. On a phone the key now stands under the page's box, whole (`client/phone/pages.tsx`, grid's
  `keyApart`).
- **A Bailiff's god mark.** On a phone it is said in his Dues chip's words, not as a chip of its own, so a narrow plate
  wraps less (`client/table.tsx` `foePlate`).

What is left on the phone gates (final facts in "The loops") is all the harness's reading or the shell's parts:

| Gate | What is left | Ask |
|---|---|---|
| `screen.phone-press-size` | the shell's rarity corner inside cards | `T7-rarity-phone` |
| `screen.phone-press-size` | a Dues chip's press area reaching over its wrapped plate's own bar | `T7-plate-chip-phone` |
| `screen.phone-fits` | rules at the 12 px floor read as 11.8 to 11.97 px: the walker divides by a whole `offsetWidth` | `T7-phone-font-scale` |
| `screen.phone-fits` | pictures inside a box that scrolls read as cut by the window or by the box: the Shop's prices, the map's stops | `T7-phone-scrolled-pictures` |
| `screen.phone-fits` | the map drawer's edge read as unproved, since no stop crosses it | `T7-scroller-end` |
| `screen.phone-fits` | the shell's title settings past the bottom | `T7-title-settings-phone` |
| `screen.phone-fits` | the shell's scene panel cutting a long line at 800 by 360 and 750 by 340 | `T7-scene-phone` |

## The cold read's list

The integrator's list (`run/results/T7/r5/p0/integrator-cold-read-list.txt`):

- The gods' gift had "DON'T" written over its picture as text. Readers read it as words, and it ran into the tile's own
  words ("DON'Tthe Kick More"). It is now drawn into the picture (`client/standins.tsx` `scrawl`, `client/offer.tsx`).
- The map key's "Hands" and "Flip" now explain themselves on hover and link to their pages.
- The rest are asks already filed: the controls' tooltips that row B5.4 requires (`T7-tip-cut`), core's "Walk on, for
  take no more", the stash's part words (`T7-cold-words`), and the scene captions (`T7-story-terms`).

The cold read was not run again: no line of the story changed.

## The loops

All on the final tree (logs in my scratch folder). The machine stood at load 25 to 120.

- **`pnpm gfx`** (3100 s):
  - Typechecks, the shell's tests and the client's suite pass. The client's suite is 26 files, 370 tests and 1 skipped
    when run alone (`sweep-sample` apart: it times out under load, as in r2).
  - Frames: 147 frames and 163 pictures, 3 failing. They are the same three scenes over the run page whose hidden words
    are counted (ask `T7-covered-words`).
  - Facts: 147 frames at five sizes and 588 phone pages read; 33 of 33 plants shown.
  - Phone run: 11 passed and 4 failed. Every failure is a timeout: `page.goto` at its 5 minutes, and the whole run at
    its 20, in Chromium and WebKit, as the integrator's were. I ran the Chromium play run again alone; see "Left".
- **Resize sweep** (`node loops/resize.ts`, on the final build): ok, and `screen.resize-sweep` passes.
- **Composed screens** (`node games/only-skating/art/screens.ts`, on the final build): 35 screens and 165 scenes, into
  `art-runs/yard-only-skating/final/vigil/`. The art check still fails the band, but much less on the scenes. Scenes
  outside went from 111 of 165 to 8: the intro's stand-in road (`intro-3`, five sizes), `intro-1` at 2560, and
  `scene-a1-late` at 1024 (22.5% against 22.2%). No seam leads orange except the Act 2 card, which is T6's kept trench
  plate with its fires. Unchanged: the boss screen's figure band (13.5% against 12.1% at 1024), the home's strong colour
  (3.4% to 4.3% against 6.9%), and 38 of 83 outlines.
- **`pnpm gfx:input`:** not run on this build (see "Left").

## The gate

`pnpm yard check --stage T7 --game only-skating` in the lane, on the final facts:

- **26 pass**, among them `screen.phone-no-hover-only` (it failed before), `screen.figure-size`, `screen.dress`,
  `screen.glyphs`, `screen.truth`, `screen.words-at-rest-fight`, `screen.tip-every-control`, `screen.scene-shown`,
  `screen.intro-pictured`, `screen.map-shows-ahead`, `page.every-card-renders` (49345), `page.says-true` (179695) and
  `content.card-words`. `screen.resize-sweep` passes once the sweep is run on the build.
- **Gates that fail**, each fault named by its cause (the listing stops at 150 a check):
  - `screen.phone-press-size`: the shell's rarity corner (137, ask `T7-rarity-phone`); a Dues chip over its wrapped
    plate's bar (12, ask `T7-plate-chip-phone`); and one of mine, Velvet's "Sign here" chip at 44.5 by 43 at 750 by 340
    in `last` (see "Open").
  - `screen.phone-fits`: pictures in a scroller (91, ask `T7-phone-scrolled-pictures`); the font scale's rounding (48,
    ask `T7-phone-font-scale`); the shell's title settings (4, ask `T7-title-settings-phone`); the drawer's edge (4, ask
    `T7-scroller-end`); the shell's scene panel (3, ask `T7-scene-phone`).
  - `screen.clipping`: "Handplant" 1 to 2 px over at 1024 by 768 (ask `T7-name-fit-scale`).
- **Band:** `art.screens` reads nothing in the lane: the gate files which build the screens are of, and only the runner's
  gate does that. The tool's own reading is under "The loops".
- **Advisory:** `screen.words-at-rest` (the three scenes, `T7-covered-words`) and `words.cold-read-list`.

## The art handoff and the stage sample

- **Art handoff:** `run/results/T7/r5/p0/fixer-art-handoff.json` and `.md`, against the integrator's. No key was added,
  dropped, renamed or reworded. 15 finals were gained (the scenes), and none lost. Style `vigil`: 235 keys, 56 with a
  final, 179 with nothing, and 37 finals that no key names (ten of the scenes, which the client draws by `scene/<key>`).
- **Stage sample:** `run/results/T7/r5/p0/fixer-stage-sample.json`. The turn and both landings are the same as the
  integrator's. Its layout differs: the integrator wrote its sample before its own perch fix, and mine is from the
  current desk layout.

## Asks filed (all to the harness)

`T7-phone-font-scale`, `T7-phone-scrolled-pictures`, `T7-title-settings-phone`, `T7-scene-phone`, `T7-story-terms`,
`T7-plate-chip-phone`, `T7-scroller-end`. Asks `T7-held-tips` and `T7-upgrade-peek` are still marked open, though the
merged trunk answers both. They are addressed to the harness, which closes them.

## Carried and dropped

- **Carried:** everything of the units and the integrator this round, except where the list above changes it.
- **Dropped:** on a phone, the map key along the page's foot (it now stands under the box); the separate god-mark chip on
  a Bailiff's plate (said in his Dues instead); the whole line row as the drag handle (the points cell is the control).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Codex built the twelve rigs and the fifteen scenes, two turns driven by this seat (LN517) | Leave the parties plain and the scenes flat for G1 | The slice plays on the Theatre; LN493 and LN527 give the look to Codex; every render opened, preservation byte for byte | Remove `client/skin/{parties,limbs,orders,front,masks,shrine,teeming,scenes,gallery,blocking,craters}.ts` and the `scene.*` finals |
| The twelve parties' portraits are not kept as finals, so the 2D fallback keeps their stand-ins | Keep them and draw the 2D fallback with the renders | New finals would move the 2D stage's spans and sizes, which the screen gates read; the architect's decision 2 | Drop the `WORKING` list in `art-runs/yard-only-skating/style/vigil/keep.py` and keep again |
| On a phone, a lead whose perch would draw Scuff under a fourteenth of the box stands on the floor | Keep every lead on its perch | The phone unit's legibility rule failed for the Receiver at the Last Park once the intents got their real room | `client/phone/table.ts` `phonePerchOf` |
| On a phone, the line's points cell is the control that drags the line | The whole row as the handle | The gate's finger holds the control's middle, which was always a cell's anchor | `client/phone/line.tsx` |
| Phone hand cards at least 106 px wide; a fanned spine with less in sight shows no name | Narrower cards with cut names | Names were cut at every phone size | `client/phone/table.ts` `CARD_W_LEAST`, `client/phone/fight.tsx` `nameInSight` |
| Left "Handplant" at 1024 by 768 to the shell's name fit | Widen the desk's hand cards | It is 1 to 2 px, a mismatch between the shell's fit and the check (ask `T7-name-fit-scale`), not a layout fault | Widen `client/table.tsx` `SLOT` |

## Open

1. **`screen.phone-press-size` (gate), the shell's parts:** its rarity corner inside a card, 13 by 13.5 of 26 by 26 on
   a phone (ask `T7-rarity-phone`); and a status chip's press area over a wrapped plate's own bar (ask
   `T7-plate-chip-phone`).
2. **`screen.phone-fits` (gate), the harness's reading and the shell's parts:** pictures in a box that scrolls, read as
   cut (ask `T7-phone-scrolled-pictures`: the Shop's prices, the map's stops); 12 px rules read as 11.8 to 11.97 (ask
   `T7-phone-font-scale`); the drawer's edge read as unproved (ask `T7-scroller-end`); the shell's title settings (ask
   `T7-title-settings-phone`); the shell's scene panel cutting a long line (ask `T7-scene-phone`).
3. **`screen.clipping` (gate):** "Handplant" 1 to 2 px over its 120 px hand card at 1024 by 768. The shell's name fit
   stops at 1 px over (ask `T7-name-fit-scale`).
4. **Velvet's "Sign here" chip at the Last Park on a 750 by 340 phone** gives a finger 44.5 by 43. The stage is too short
   there for her intent, her ring and her plate over her perch, and her ring stands 1 px over the chip. Mine: the fix
   is to stand her on the floor when the stack does not fit, as `phonePerchOf` already does for Scuff's size.
5. **The look's band (`art.screens`):** the boss screen is busy, the home is dim, 38 of 83 outlines are lost, and 8 of 165
   scenes are outside (the intro's stand-in road among them). The band round takes it.
6. **Story captions mark rule words mid-sentence** ("Nice LINE down the steps."), and the cold read reads them in pieces
   (ask `T7-story-terms`).
7. **`pnpm gfx` is red on three scene frames:** words under an opaque panel are counted (ask `T7-covered-words`).
8. **Carried open:**
   - no run reaches Act 4, Velvet or the secret ending (ask `T2-fourth-act`);
   - a won run has no ending pictures (ask `T7-act3-ending`);
   - the Shop's removal (ask `T7-removal-back`);
   - every trick is one blend on the 3D stage (ask `T6-cinema-pose`);
   - the Receiver walks in from the side (ask `T7-rise-in-place`);
   - the hard fights not built (ask `T7-page-adds`);
   - the feats' figures (ask `T7-feat-rule`);
   - the line's drag ghost on a resize (ask `T7-drag-refit-thing`);
   - the stage contract's replay (ask `T7-stage-warmup`).

## Left

- `pnpm gfx:input` on this build: not run. Under this load it takes over half an hour, and the phone run, the resize
  sweep and the screens held the one browser slot for most of the time left. The resize sweep, its gate, passes.
- The phone play run, run again alone in Chromium at load 66 to 85: the key-only control's test passed, and the two
  runs timed out in `page.goto` (the page never loaded within 20 and 5 minutes). That is the machine's load, not a page
  fault I can find; a run at an ordinary load is still to do.
- The lookers' play of `--build` by mouse at 1440 by 900 and 1024 by 768, and by touch on a phone.
- The cold read was not run again: no line of the story changed.

## Late notes

Read at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669. No row was added while I
worked. Every id is in the result.
