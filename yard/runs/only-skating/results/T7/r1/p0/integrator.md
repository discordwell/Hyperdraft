# T7 r1 p0: integrator

Stage T7 (the slice) of `only-skating`, round 1. Lane: graphics, branch `yard/only-skating/T7`, from 93fc65fc8 to
fa961dc02 and the readers' checkpoint after it. Paths are from the lane's root; `client/` is
`yard/games/only-skating/client/`.

**In one line.** The nine units' work is joined and committed. The drawing loop is green on the final build. Every gate
of T7 passes but `screen.glyphs`, which fails only on on/off status chips (ask `T7-onoff-count`, to the harness). The
input loop passes 42 of 43 specs; the one failure is a first-replay warm-up in the shell's 2D stage (ask
`T7-stage-warmup`, to the harness). I fixed five defects, each with a regression test.

## What was joined

One checkpoint for each unit's result, then one for each of my fixes:

| Commit | Unit | Notes |
|---|---|---|
| bc8f3fbfc | architect | manifest (`client`, `art.screens`), `shape.tsx`, tsconfigs, `test/shape.test.tsx` |
| 62d4b0c25 | story | with three `--amends` (synthesis, research, searched names), as the unit asked |
| 73f13b234 | engine | |
| 87815dfe5 | fight | |
| 4335ea707 | pages | |
| cfc1cabb5 | look | |
| 91ae3278f | motion | |
| 1ca44d316 | frames | with my `facts.paid` fix (below) |
| fad48e679 | words | |
| 88ff56b83 | screens | the tool; the composed screens are in fa961dc02 |
| 159cb0848 to 67e4ae2d2 | integrator | the fixes below; the packet's and VOICE.md's Cook renamed |
| fa961dc02 | screens composed | 25 screens and 135 scenes from the final build (LFS) |

## Defects fixed, each with its test

| Defect | Fix | Regression test (fails without the fix) |
|---|---|---|
| Ask Them's cost mark claimed "costs 0 of energy". The sweep read Energy from 3 to 5 (it gains 2), and `page.says-true` failed. | `facts.paid` reads the play's own pay event | `test/pages.test.tsx`, `test/frame-claims.test.tsx` (both failed on the merged client) |
| A landing that fells a foe claimed `hits` on him. He leaves the fight, so 466 claims were unread and `page.says-true` failed. | `line.tsx claimsOf` claims only on foes left standing; the tooltip still says he falls | `test/fight.test.tsx` "claims what the engine's own step does": now fails an unread claim, and fells a trooper |
| The offer read `--game-gods`, which the skin never wrote, so every gift was drawn in rose (Scuff's ink) and not the gods' ultraviolet. | `skin.tsx` writes `gods: PALETTE.uv` | `test/look.test.tsx` "writes every game token a page of the client reads": every `var(--game-*)` a client file reads must be written |
| The beats weighed a foe by role alone, and the scene by role and size, so a Sentry stood heavy and swung like a man. | `beats.tsx` uses `table.tsx weightOf` | `test/beats.test.tsx` "swings a big foe as heavy as its figure stands" |
| A foe's place depended on the foes folded in so far. At motion off, the first foe of a fight stood where one foe stands, then jumped aside when the next came in (`gfx/input/start.spec.ts`, failed at 1440 by 900 and 1024 by 768). | `table.tsx layoutFor`: a place for every foe of the page's observation; only standing foes are drawn | `test/fight.test.tsx` "keeps a foe's place while the next walks in" |
| The sticker was disabled while she was Grabbed or Whistled, and only its tooltip said why (`screen.pending-choice`, 10 faults). | A paper tag over it, "Grabbed: land on him" or "Whistled: no riding", named by its `aria-describedby` | `test/fight.test.tsx` "draws why it is off beside it" |
| Card names that filled a small face ("Brace+", "Boneless") were cut at 1920 and 2560 wide (`screen.clipping`, 10 faults on the fix page and the Shop). | Small faces are 108 wide, eight to a row (`views.tsx SMALL`) | `screen.clipping` over the gfx facts, which now passes at every size. The shell's fit is the cause: ask `T7-name-fit-scale` |
| `land` and `bail`, which the beats name on her, were in no pose plan. | `style/poses.json` code poses gain them | `test/look.test.tsx` "plans a pose made in code" now holds the beats' poses |

I also brought `shape.tsx`'s docs for `Took` and `after.takes` in line with what `turn.tsx` reads (the engine unit's
ask), and named `intentOf` in its export table. I renamed the Cook to Suet in packet section 12 and in VOICE.md.

## The loops, on one build (client build c93999d2f053)

- `pnpm gfx --game only-skating`: green, 253 s. 136 frames, 152 pictures, none failing; facts at five sizes; 26 of 26 plants shown. The log is in my scratch.
- `pnpm gfx:input --game only-skating`: the resize sweep passes (8 screens, 3 plants) and writes the record the gate reads. 42 specs pass and one fails: `stage-contract.spec.ts` "a replay draws the same twice", at frame 0.
  - I reproduced it with a scratch script that takes the spec's steps three times on one page. Replays 2 and 3 are pixel-equal. Replay 1 differs from both by one pixel (43 of 765) at a foe's shadow edge, at frames 0, 8 and 16. The probe's figures are equal.
  - The 2D stage draws the first replay after the page opens slightly differently. This is the shell's (ask `T7-stage-warmup`).
  - `start.spec.ts` fails before my layout fix and passes after it (all six runs).
- `node games/only-skating/art/screens.ts`: 25 screens (`fight`, `hard`, `boss`, `run`, `home` at five sizes) and 135 scenes (the intro's three, and each row scene) go to `art-runs/yard-only-skating/final/hot-rose/`.
  - LN314 finding 5: `home-1024x768.png` has a figure band of 4.0%, under the accepted screens' busy line of 12.1%.
- `pnpm yard check --stage T7 --game only-skating`, at fa961dc02:
  - Gates: every gate passes but `screen.glyphs`. Its 75 faults are all on/off chips (Winded, Grabbed, Roped, Whistled, Rattled, Slowed, and a Bailiff's gift), which the shell draws by glyph alone (ask `T7-onoff-count`).
  - Bands: `content.card-words` passes. `art.screens` reads nothing under `yard check`, because no gate has filed which build the screens are of. The stage gate makes and files them (the manifest names the tool).
  - Advisories: `page.look-alike`, `research.*`, `screen.covered` and `screen.words-at-rest` pass. `words.cold-read-list` fails (below).
- Client suite: 18 test files and 136 tests pass. The game's own tests pass, except two in `test/words.test.ts` (gameplay's file). They run `page.look-alike` on a fixture game, and the check now sweeps the client, whose engine observes with the real pack (`unknown enemy fx_plain`). Ask `T7-lookalike-fixture` is filed to gameplay.

## The cold read

`node harness/readers/stage.ts --game only-skating --question words`. 330 lines are on the route: 136 recorded pages and
the telling of one dealt run. Three readers are seated (claude-opus, codex, claude-sonnet).

- At first it refused to run: VOICE.md listed "bail", which a control says (Marble Bearings; "bail" is the line's own keyword). VOICE.md says T7 takes such a word off its list, so I did (`--amends`).
- Four runs read every line (965 answers, in `yard/games/only-skating/readers/answers.jsonl`, checkpoint df9abd44e).
  One run stopped once when the claude CLI exited 143 on one call; the next run finished it.
- `words.cold-read-list` (advisory): 239 lines read by two or more readers; 91 not passed and 96 the readers would cut,
  187 entries. Most are on the Shop (13), the map with the offer (11), the reward (10), the fight (9) and the boss with
  its Bailiff (7). Several are the shell's own words ("Close", "NAMES", "Deck 10").
- That list is the fixer's.

## For Codex (LN329, LN331, LN343, LN369, LN372)

- No picture was painted. Stand-ins are drawn in code, in the packet's inks. Packet section 12 lists them all: 23 foes, the intro's zine and road, the map pages, case plates, scene pictures, card and part pictures.
- The art handoff is `run/results/T7/r1/p0/art-handoff.json` and `art-handoff.md`, written at 159cb0848. It has 208 keys: 33 with a final and 175 with none.
  - Changes since the architect's write: `panel.intro_zine` and `panel.intro_road` reworded (their briefs from the bible), and "Gristle the Cook" is now "Suet the Cook" in 8 rows.
  - No content changed after it.
- The stage handoff file that LN369 names gives no commit for this game. `RENDERER` stays null, `client/skin/` is unwritten, and the 2D stage is what the checks read.
- The stage sample is `run/results/T7/r1/p0/stage-sample.json`.
  - It gives the layout at 1440 by 900 and 1024 by 768, with figures `hero` (art `player`), `e1`, `e2` and `e3`, their feet and boxes.
  - The whole turn: Boneless, Ollie, Ollie, each a `pose` with the card's slug before the trick flies to `line`, then "Land on Trooper 1 for 16".
  - That landing carries on to a second foe, so the tool reports it as both the multi-target and the multi-hit action.
- A foe's own multi-hit act (the crawlers bite twice) is in `run/results/T7/r1/p0/stage-sample-swarm.json`. A scratch wrapper of the shell's `stageSample` made it from frame `encounter-a2_first_swarm` (ask `T7-sample-from`).
- Beats and poses the 3D stage needs:
  - On `hero`: each card's slug, `seven_twenty`, `land` and `bail`. Each carries an `as` the 2D stage has. `land` and `bail` are now in `style/poses.json`.
  - Swings: `blow`, `bite`, `shot`, `sweep`, `throw`.
  - Stamps: grabbed, roped, whistled, sand, winded, debt, seized, gold, bail, hold, relic.
  - Not emitted: a foe's pose before its attack, named by how its act is done.

## The slice as built

- **The turn by gestures.** A card is dragged to the stage, or to its foe. A landing is the line dragged onto a foe, or a click on that foe's landing mark. A ride or an empty end is the sticker or the E key. Every other act is a click. Intents are a glyph and a number; statuses are chips under their owner; sentences sit behind hovers. The fight's most words at rest are 13, against a budget of 30.
- **The style on composed screens.** The packet's palette is used, on a dark ground with a paper rim round each figure (LN314 finding 1). The finals have idle, attack and hit. Stand-ins cover the rest.
- **The story's first minute.** The title, then three pictured intro screens (`panel/intro_city` painted, the other two stand-ins).
- **A run to play.** A new run on Regular or Hard, the cold open, harder fights marked on the map, rewards and the gods' offer, the Shop, Rests, all three acts, and an ending won or lost. The input loop's play spec reached title, newRun, fight, reward, run, service, rest and ending on two seeds.
- **Alive.** Figures idle, step in and react. A fight's start pops nothing at any motion level. Resizing passes the sweep.
- **Recorded.** The play spec records a run and sends it.

## Found, for a fixer

- At 1440 by 900, a second Greedygut stands partly past the window's right edge (`grabbed@1440x900`: 144 px of his body on the last column). Wide figures at 1.5 of Scuff's height at 0.86 of the width run off. `table.tsx` places foes by height only.
- The intro's zine and road stand-ins, and the party stand-ins (the Unbending Captain, the Pay Wagon, the Bailiff), are flat and plain beside the painted finals. Codex paints them (LN372).

## Asks filed

- `T7-lookalike-fixture` to gameplay: `test/words.test.ts`'s two `page.look-alike` tests.
- `T7-name-fit-scale` to harness: the Card name fit (CSS px) against `screen.clipping` (window px).
- `T7-stage-warmup` to harness: the stage contract's first replay differs by a pixel.
- `T7-sample-from` to harness: `stage-sample.ts --from <frame>`.

The units filed `T7-story-ids`, `T7-cook-name`, `T7-hold-word`, `T7-hard-junk`, `T7-frame-twice`, `T7-onoff-count`,
`T7-faces`, `T7-cost-slot` and `T7-map-face`. VOICE.md's line for `T7-cook-name` is now mended in the lane, so the
words lane can close that ask.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| A landing claims `hits` only on the foes it leaves standing | Keep the claim on a felled foe | His number is gone after the step, so the claim cannot be read; the tooltip says he falls | `line.tsx claimsOf` |
| The off sticker says why in a few words over it | Leave the reason in the tooltip | `screen.pending-choice` (L100); the fight has room (13 words of 30) | `line.tsx offWords` |
| Small card faces are 108 wide, eight to a row | 96 wide, nine to a row | Names at 96 were cut at the grid's large sizes | `views.tsx SMALL` |
| Room on the stage for every foe of the fight from its start | Re-centre the foes as each walks in | Re-centring made a pop at motion off | `table.tsx layoutFor` |
| "bail" off VOICE.md's period list | Reword every card that says "bail" | It is the line's keyword, on cards and controls; VOICE.md tells T7 to take it off | VOICE.md's list |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added. How each is
taken is in my result.

## Done and open

**Done.** The units are joined. The fixes above have their tests. The drawing loop is green. The composed screens, art
handoff and stage samples are written. The cold read has run.

**Open.**

- `screen.glyphs` fails on on/off chips until `T7-onoff-count` is answered.
- `stage-contract` fails on the first-replay warm-up until `T7-stage-warmup` is answered.
- `art.screens` is read at the stage gate.
- The cold read's list goes to the fixer.
- `words.test.ts`'s two tests wait on `T7-lookalike-fixture`.
- The Greedygut past the right edge.
- The finish pick (`T6-finish-pick`) is the owner's.
