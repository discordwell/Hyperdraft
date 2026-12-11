# T7 r1 p0: unit-8-frames

The architect's unit "frames" of beast's slice. Lane: graphics (`yard-trunk-lanes/graphics`). My paths, uncommitted:
`yard/games/beast/client/facts.tsx` and `yard/games/beast/client/test/facts.test.tsx`. Notes:
`run/notes/T7-r1p0-unit-8-frames.md`. Scratch: `yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-8-frames`.

## Done

- **`facts`**, to the contract (`shape.tsx`):
  - `truth` gives every `VALUE` field the pages draw and the plate fields: his health and Block, prize money, trophies,
    deck, the hard rooms left behind, the draw and discard piles, each thing's plate, the pen (bars, holds, push, push at
    the press, days, pot, Hype, cells, caught), each thing's Fright, nerve, panic, push and rattle, each open dare's bet,
    forfeit and pay, and the hits after the press with the door in force. The pen and the dares come from `turn` while
    the fight waits on the player, else from the observation.
  - `figures` states each figure's statuses by the glyph its chip is drawn with (`data-status`; the Counting Man's
    Grit-keyed count is `counted`) and each intent as the chips synthesis 2.8 draws: unread while hidden, the rattle
    for a held thing, `lost` for a move lost, else a blow, a status, `cut`, `shuts` or `opens`. It reads the
    observation, apart from the fight's `table.tsx intentOf`, which draws the same convention, so `screen.truth` holds
    one to the other.
  - `staging`: the Beast acts on the loose things by their kinds' names. `scenes`, `pending` and `reach` as the
    template's.
  - `budgets`: title 36 (title 3 words, hook 28, the shell's controls 4), new run 30 and ending 20 as delve's, the rest
    the template's.
- **`frames`**: 107 frames, about 0.7 s a variant, made once a page. Nothing is missed under "as decided" or "count up".
  - The title, its settings and the new-run page. The opening fight bare (the resize sweep's first fight), the intro's
    three screens (`intro`, `intro-screen:<n>`, `scene:intro-<n>`), the call's two pictures, the deck and map drawers,
    and a Surprise! picked up (`aim:<uid>`).
  - A run of Act 1 on the Site's plan (seed 8), won by `turnBy`, along the route that meets the most kinds of room: the
    plan at every stop (`compose:run` from the middle room on), every row scene's pictures (11 frames, 5 scenes), the
    card reward, the Stores trophy, a Hard fight's trophy, the shop, Read, and the ending won.
  - The rest page over the plan, from a Rest stop with two ways on (seed 4).
  - Synthesis 9 turn by turn on the real module (A Thousand Eyes, starter and Last to Leave, seed 2670): every number
    the synthesis gives matches. `compose:eyes` is turn 1 after the three scares and Last to Leave. `compose:caged` is
    turn 3, the moth caged beside the eyes. Its reward offers a trophy, then the card.
  - A moth held with the next runner set (`compose:cells`). A burst: its forecast, the press held at the moment the
    Riled things hit him (`moment:endTurn:hold`), and the next turn with the bursts counted. The Hall Monitor's Shut
    the Door intent, then its forced shut offered alone with a guard in the pen. The Counting Man's room
    (`compose:boss`) and his count on. A Hard hand with Dead Air. A hand of nine among three things. The ending lost.
  - Every case's first turn (25). The eight measured fights also hold his first scare where it lands at each motion
    level (`staging`, `moment:<key>`, `motion:<level>`): 24 frames.
  - `place` handles `rest:<n>`, `scene-past:<k>` and `aim:<uid>`. The shell handles drawers, the intro and moments.
- **Tests** (`test/facts.test.tsx`, 28, green against the module unit's current mends):
  - every moment is reached under each variant;
  - the ids are unique;
  - every case has a first turn tagged with its id and act;
  - each `COMPOSED` and `SCENES_SHOWN` name is on exactly one frame;
  - the intro frames are in order;
  - the first frame of each page kind is the plain one;
  - every save survives JSON and observes the same;
  - every row scene has one frame a picture;
  - synthesis 9 turn by turn;
  - `truth` has every drawn field, and only contract fields;
  - `figures` matches the observation;
  - `staging` and `place` work;
  - both endings are reachable without the run.

Run: `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/facts.test.tsx` from `yard/`. My
files typecheck clean in both projects.

## Found, outside my paths

1. **The rest page is not shown on most plans.** A Rest stop with one way on goes straight into the next room (core
   `days.ts`: no page with one choice). On seed 8, both Rest stops have one way on. `views.tsx route` draws the rest page
   only over a board, so after resting the player lands in a fight and never sees the heal. `slice.tsx` sets `rest`
   correctly. The pages unit or the integrator decides where the heal is shown.
2. **`played` has no truth.** Core keeps the cards played this turn in the discard pile (`turnState.out`), and neither
   the observation nor the presented view marks them. Shape ask for the integrator: `PenTurn` gains `played` (the uids
   out this turn, read by `turnOf`). With it, `truth` gives `VALUE.played` and the discard less those cards.
3. **`in-cells` is outside the contract.** `dress.tsx` draws the bell's count under `in-cells` and reads an `inCells`
   that the observation does not have. If the integrator adds both to the contract, `truth` gives it in one line.
4. **A run on a map ignores its cold open.** The plan deals the first row's case on the seed, not `run.coldOpen`. Seed
   8 with `coldOpen: beast_guards` opens on the moths, and the profile records the guards as seen. Filed to the
   harness as `T7-cold-open-plan`.
5. `statusGlyph` and the intent-chip convention are in both `table.tsx` and `facts.tsx`. `shape.tsx` could hold
   `statusGlyph`.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Row-scene pictures are placed by a tag of my own, `scene-past:<k>` | The template's `scene:<n>` | `shape.tsx` gives `scene:<name>` to pictures shown whole, which the screens tool composes into `scenes/`. `scene:0` would be composed as a scene named "0". | Rename `SCENE_TAG` in `shape.tsx` and use `scene:<n>` |
| 2 | Staging frames are moment frames, for the eight measured fights at three motion levels; all 25 cases get an at-rest first turn | Staging on every case at rest, as delve | `page.ts`: "A frame tagged `staging` should be one of these" (a moment). The eight fights hold every kind of thing. | Tag each `encounter-<id>` with `staging` |
| 3 | The run is played by `turnBy`, a policy that scores each play by the press's plan, not by a recorded key list | Hard-coded keys | The module unit is changing the rules now, and a key list breaks on any change. The policy wins seed 8's act in about 0.5 s and loses seeds 1 to 3 and 5 to 7. | Swap `RUN_SEED`, or replace `turnBy` |
| 4 | No forced-status or forced-choice frames (the template's) | Keep them | No beast card opens a hand choice. Shaken, Riled and the count all occur in real frames (the example's turn 2, the burst moment, `boss-2`). | Add a `withEncounter` frame |
| 5 | Budgets: title 36, new run 30, ending 20 | The template's 16, 16 and 12 | The manifest's hook alone is 28 words. Delve had to raise its title for the same reason. | Edit `facts.budgets` |
| 6 | The ending won comes from the run, with a fallback: the Counting Man's room with six Steel Bars, three Take Cover and Found You! | A state edit to the boss | The fallback deck wins on seeds 1, 2 and 8 at full health. A deck of four Steel Bars lost on seed 8. | Edit `WINNING_DECK` |

## Open

- The rest page after a Rest stop with one way on (found 1): pages or integrator.
- `played` truth (found 2) and `in-cells` truth (found 3): shape changes for the integrator.
- `T7-cold-open-plan` (found 4): harness.

## Left

- `pnpm gfx`, `pnpm gfx:input`, the screens, the gate, the cold read and the lookers' play: the integrator's. The
  budgets are unchecked against drawn pages until `pnpm gfx` runs.
