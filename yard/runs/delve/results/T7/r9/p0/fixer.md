# T7 r9 p0: fixer

Stage T7 (the slice) of `delve` (*The King Below*), round 9, after the owner's send-back (LN44, LN48, LN70). Lane:
graphics, at `yard-trunk-lanes/words`, branch `yard/delve/T7`, head `3bf9d80f3`. My changes are uncommitted, for the
stage's end. Paths are from the lane's `yard/` folder unless they start with `art-runs/`. `fx/` is my scratch folder,
`yard-trunk-lanes/delve/scratch/T7/r9/p0/fixer/`.

**In one line.** The verifier's three holes in the tests are closed, each by a test that fails on its break, and the
one control of delve's pages with no tooltip now has one. The gate still fails on `screen.harder-way` alone, which is
content (ask T7-elite-pay, A4's).

## The build to play

From the lane's `yard/` folder (the gate built `packages/shell/dist/delve`, client build `f29fbf7fc59e`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

I left no server or browser running.

## The findings

| Verifier's finding | What I did | Test (fails on the break) |
|---|---|---|
| 2. No test holds "a tooltip on everything" | A probe rendered every scripted frame through the shell's Page, with the game's drawer open where the frame opens one. Only one control of delve's own pages had no tooltip: the ending's "Back to the title". It now has one (`client/views.tsx` `Ending`). The shell's title and new-run controls have none: ask **T7-tip-every-control** to the harness, which also asks for the check every game needs | `test/tips.test.tsx` "anchors a tooltip, on every scripted frame at every size of the grid" |
| 3. Two Tempers are never tested | When two Tempers stand beside the course, the Work counts exactly one: the first to fire. This holds today, so the test catches `counts: true` now. With one Temper beside the course and one set this Work, both read as counted. That is the module's gap (ask T7-temper-counts), so its test is `it.fails` and is marked as waiting on the ask. I checked that it fails at its own assertion ("expected 1, got 2") and not in its setup | `test/engine.test.tsx` "with two Tempers beside the course, counts one: the first to fire"; waiting: "with a Temper beside the course and a second set this Work, counts exactly one" |
| 6. Work's plain word is held only by the gate | A client test now reads the Work control's own words at every size of the grid | `test/rendered.test.tsx` "shows Work's plain word on its control, never a picture in its place" |

I applied each break, ran its test, and put the file back (`fx/mutate.py`, `fx/mutate.log`). 4 of 4 failed, each at
its own assertion:

- every Temper counted;
- Work's tooltip removed;
- the ending's tooltip removed (my fix undone);
- WORK drawn as a glyph.

Two things my test holds beyond the finding:

- **The frames.** The second test in `tips.test.tsx` checks that the frames still hold Work, a lay, a lift, the
  reward's take and skip, the forge, a way on, the deck and the ending. Without them, the sweep could pass by reading
  too little.
- **The tooltip's words** ("Back to the title. This run is over. Start a new one from there.") follow WORDS.md. They
  name no title, rule or workshop term.

## The loops and the gate, on one build

- `tsc -p games/delve/client` and `tsc -p games/delve/client/test`: 0 errors.
- The client suite: 11 files, 347 pass and 1 expected fail (the waiting test), in 210 s (`fx/suite.log`).
- `pnpm gfx --game delve`: green in 246 s (59 frames, 71 pictures, 0 failing). The budget is 6 minutes
  (`fx/gfx.log`).
- `pnpm gfx:input --game delve`: 36 pass and 1 fails. The red one is `play.spec`'s "a figure flashes when hit" at
  LIGHT, the same as the integrator's run (ask T7-flash-turn). The 12 steps after it in that spec are skipped
  (`fx/gfx-input.log`).
- `pnpm yard check --stage T7 --game delve --record --runs fx/runs` at `3bf9d80f3+dirty` (`fx/gate.log`,
  `fx/runs/delve/verdicts/T7.json`):
  - **Pass:** every gate but one: `page.every-card-renders` (9,760), `page.says-true` (108,970), `screen.clipping`,
    `dress`, `figure-size`, `glyphs`, `hand-veiled`, `intro-pictured`, `pending-choice`, `resize-sweep`,
    `text-contrast`, `text-size`, `truth` and `words-at-rest-fight`. `art.screens` (band) passes on 40. The gate
    composed the screens and scenes in `art-runs/yard-delve/final/voxel/` again for this build.
  - **Fail:** `screen.harder-way`, on `run-elite` at all 5 sizes: "The Ice Cave pays nothing beyond a plain way that a
    word could draw (card choices 1)".
  - **Advisories that fail:** `page.look-alike` and `words.cold-read-list` (examined 0).
- The cold read, run last (`node harness/readers/stage.ts --game delve --question words`, `fx/coldread.log`): 215
  lines on the route. It failed with only claude-haiku seated: opus, codex and sonnet were each replaced for passing
  the 72-word speech plant. It read no line (ask T7-cold-read-seat-2).

## What I kept, and why

The integrator's build and the units' work, whole. No finding of the verifier's touched the engine, the layout, the
look or the motion. The gate's numbers at this build match the integrator's and the verifier's. I kept these
decisions of the integrator's:

- **No restore for the run page's dug rows.** The run page's frame draws its dug rows as the tunnel down the middle.
  In play, and over a reload, the way taken is drawn as dug.
- **The keyline, the Stair's frame, the run section and `MARKS_LEAST`.** Nothing this round disproved them.

## Asks filed

- **T7-tip-every-control** (to the harness, `yard/harness/checks/screen/`): a gate that fails a recorded page where a
  control anchors no tooltip, for every game. Also, the shell's title (NEW RUN, SETTINGS) and new-run page (BACK,
  START) have no tooltips.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The ending's way back to the title has a tooltip | Leave a self-explaining button bare | The slice's text: "a tooltip on everything". It was the one control of delve's pages with none | Drop the `useTip` in `Ending` and narrow `tips.test.tsx` |
| The tooltip sweep reads delve's own pages and the game's drawers. It leaves out the shell's title and new-run pages | Fail delve's suite on the shell's buttons | Those pages are the harness's (`packages/shell`). A failing test there could only be fixed in another lane, so the gap went to the harness as an ask | Answer T7-tip-every-control, then drop the shell-page exception in `rendered()` |
| A control anchors a tooltip if it, or anything it stands in, carries `data-tip` | Ask for `data-tip` on the control itself | A hover anywhere on such a control opens a tooltip, for example a forge tile's button inside its tile | Change `anchorsTip` |
| The two-Tempers defect is held by an `it.fails` test that waits on T7-temper-counts | Leave it untested until the ask lands; or copy the module's `edgeTiers` rule into the client to name the counted Temper | The architect's rule and the ask: the client copies no rule of the module's. `it.fails` keeps the suite green and turns red once the defect is mended, so the marker cannot be forgotten | Delete the test, or answer the ask |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing. It held LN1 to LN114 each
time, and no row came while I worked. Each row is in the result.

## Open, worst first

1. **`screen.harder-way` fails the gate** (worst 4). The Ice Cave, Act 1's harder way, pays one card choice, as a
   plain fight does. The page draws "Harder" and the mark, but no pay exists to draw beside it. This waits on
   T7-elite-pay (A4, LN45 (3)). One more check gap waits behind it: once an elite pays a named thing that carries its
   fight's name, it waits on T7-pay-title too.
2. **The input loop is not green** (worst 2). `play.spec` checks the flash on a first Work where no blow lands
   (T7-flash-turn).
3. **The cold read reads no line** (worst 2). One reader is seated (T7-cold-read-seat-2). The new tooltip, the intro
   and the round's new tooltips are unread cold.
4. **With a Temper beside the course and one set this Work, both read as counted** (worst 2). This waits on
   T7-temper-counts. The waiting test holds it.
5. **No harness check holds a tooltip on every control, and the shell's title and new-run controls have none**
   (worst 1). This waits on T7-tip-every-control. Delve's own pages are held by `tips.test.tsx`.
6. **`page.look-alike`** (advisory, worst 1): 187 pairs open "Width N." (T7-width-opening).
7. **A run page's frame draws its dug rows as the tunnel down the middle, not the columns dug** (worst 1). This is
   kept, as the integrator decided (above).

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768, with a dull turn reported as a finding.
- The cast beyond the built batch: the stone, the Digger, the bear, Act 2's and Act 3's kinds, Keld's poses and the
  act-seam pictures. These are G1's and are stand-ins until then.
- The run layer as a map that can be planned ahead, if A1 makes one (LN22, LN28).
- The harness asks still open from the units: T7-browser-slot, T7-pay-title and T7-card-metal.
