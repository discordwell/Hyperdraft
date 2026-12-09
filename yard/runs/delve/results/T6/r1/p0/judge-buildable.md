# T6 r1 p0: judge-buildable

The judge of stage T6 (style) for `delve` (*The Buried Sun*), round 1. My lens is whether a draft can be built in this
engine and proved by its checks. I wrote no code. The draft documents are `docs/yard/delve/style/draft-1.md` and
`draft-2.md`, and their art is under `art-runs/yard-delve/style/`. Both are in the graphics lane
(`yard-trunk-lanes/graphics`). The proof files are in my scratchpad, under `jb/`.

## Ranking

1. **draft-1, the myth told in prints.** It passes the art check on the pictures exactly as the generator made them.
   Its outline is in the picture itself, and its chips and stamps are the form the screen gates already read. Its
   staging fits the client's stage as it is. Its risks are file names, a narrow chroma margin under one way of
   recording the references, and the floor it would set for itself.
2. **draft-2, a painted tabletop.** Its pass depends on a colour grade in code. The finals tool has no grade step, and
   the grade's strength was tuned to this batch. As made, its cast fails vibrancy. As drawn, its status stacks fail the
   glyph gate. Its staging in depth needs a new layout in the client. Its motion is the easiest of the two to build.
3. **draft-codex.** Nothing exists. The lane has no `style/draft-codex/` folder and no document, and no codex process
   is running. Take nothing from it.

LN15 says to rank by eye first. As a first screen, both drafts read as their own game, and neither is led by orange or
near-black, so the eye rules out neither. The eye ranking belongs to the panel. The order above is measures, then cost
to build, as my lens reads them.

## The art check, run for real

`pnpm yard art check` with `--refs` pointed at a provisional file (`jb/delve-prov.json`). That file takes its band from
delve's T1 references, the 43 set means in `docs/yard/delve/research/references/references.json`. The picked floor,
the accepted plates and the discarded palettes are stand-ins borrowed from the first game, because delve has none
recorded. Each draft's cast and plates were copied under the catalog's names (`jb/d1`, `jb/d2`, `jb/d2raw`).

| Batch | Red + orange | Dominant | Chroma (band 11.0 to 28.7) | Strong colour (floor 33.1%) | Busiest plate (6.55%) | Verdict |
|---|---|---|---|---|---|---|
| draft-1 (20 cast) | 1.2% | violet | 28.3 | 72.2% | 4.8% | pass |
| draft-2, graded finals (16 cast) | 2.1% | azure | 17.1 | 37.5% | 4.1% | pass |
| draft-2, as made (16 cast) | 1.9% | blue | **10.4** | **10.7%** | not read | **fail** |

Each draft's own numbers reproduce exactly. Consistency passes for both, with no manifest. It lists `eel.hit` and
`stone.hit` from draft-1 in several pieces, which decides nothing.

**As named, the check reads neither batch fully.**
- `batch.ts` parses draft-1's `wren.idle.png`, `stone.idle.png` and `ground_fell.*` as "other". Pointed at draft-1's own
  folders, the check sees two model sheets as the whole cast and no plates.
- Draft-2's `char.<id>.<pose>` files and its `finals/` folder parse as the gate expects. Its `plate.*` files do not.
  The gate reads plates as `bg.*`.

**The band depends on a recording the synthesis has not made yet.** LN15 says each draft is measured beside its own
references, and the synthesis writes `references.json` in the first game's shape, which has one entry per picture.

| How the references are recorded | Chroma band | draft-1 (28.3) | draft-2 graded (17.1) | draft-2 as made (10.4) |
|---|---|---|---|---|
| All 43 sets, one mean each (T1's summary) | 11.0 to 28.7 | pass, 0.4 under the top | pass | fail |
| All 253 pictures | 7.2 to 34.6 | pass | pass | pass on chroma |
| Own direction, by picture (B 23, A 36) | B 11.7 to 33.7; A 16.6 to 35.6 | pass, 5.4 room | pass, 0.5 over the bottom | fail |
| Own direction, by set mean (B 4, A 6) | B 14.9 to 23.4; A 21.8 to 29.2 | **fail** | **fail** | fail |

Red plus orange passes for both under every recording. Both stay under 3%, and every line is at least 14%.

**The floor each draft would set if picked.** The first game's rule is the picked style's own cast mean, less two
standard errors.
- draft-1 would set **66.7%**. Wren's own five pictures average about 60% (0.55 to 0.66). A later batch heavy in
  people would fail the floor that this draft set.
- draft-2 graded would set **20.6%**. That is loose, because its cast splits in two: the cage-tender, Keld and the
  stone are at 60 to 88%, and Wren, Stowe and the eel are at 2 to 22%.

**Outline (ask `T6-outline`; no check reads it yet).** I ran draft-2's `outline()` method, the one the ask proposes, on
draft-1's own figure masks.
- draft-1: median ΔE 28.7 to 47.5, with at most 11.7% of an edge under 10.
- draft-2, on its own screens: lowest median 16.5, with up to 15.9% under 10.
- draft-1's dark-ink arrival is left out of its masks. Read from its placement alone, it is median 18.9 with 42% under
  10. Placement misreads by about two times: Wren read 18.5% that way against 9.6% from her mask. The arrival is
  still draft-1's weakest outline.

## draft-1: take and drop

**Take:**
- `draft-1.md:77`, the style block's "soft and a little chalky ... paper's grain ... showing through". It holds
  chroma at the source, and the check reads the generator's own output (`:255-258`, `:354-356`).
- `draft-1.md:12` and `:43`: one indigo keyline in every picture, and the code's ink at L* 23.5, over the near-black
  line. The outline is proved from the pictures alone, on any ground the client draws.
- `draft-1.md:197-199`: intent stamps as a glyph and a number, a dashed `?` for an unread intent, and status chips
  with a count under the owner. This is the form `screen.glyphs` reads from frame facts (`[data-status]` with a
  numeral).
- `draft-1.md:200-203`: rarity by shape and by ink, and a card with no picture shown as its glyph on a slate window.
- `draft-1.md:222-225`: Wren on the left, the enemies on the right. This is the client's row as it stands
  (`layout/encounter.ts`: a hero and one enemy row with one scale), so the stage needs no new layout.
- `draft-1.md:309-314`: painted wind-up and contact frames for anyone with a weapon, a painted contact frame for
  creatures, and anticipation and recovery in code. The Pixi stage already has these channels: breath scale, lean,
  lunge, and a flash toward a colour (`stage/rig.ts`, `motion.ts`, `effects.ts towardMatrix`).
- `draft-1.md:334-344`: calls for each kind of picture (creature 3, weapon-bearer 5, non-fighter 3) as the batch plan,
  about 263 calls, or about 300 with redos.
- `draft-1.md:351-352`: "No person is seen anywhere" in every picture without a person.
- `scripts/jobs.py --check` (`draft-1.md:30`), the prompt lint.

**Drop or fix:**
- The file names (`raw/wren.idle.png`, `sprites/stone.idle.png`, `screens/ground_*.png`). Rename to `char.<id>.<pose>`
  and `bg.<place>.<id>` before the gate reads them.
- `draft-1.md:309`, "scarf or coat lag". The stage draws one sprite for each pose, with no mesh. Keep the breath, drop
  the lag.
- `draft-1.md:315`, inks slipping out of register. A flat picture cannot be split back into inks. Build it as two
  tinted copies of the sprite, offset, and say so.
- `draft-1.md:277-278`, the arrival left out of the outline measure. Once the reading in `T6-outline` becomes a
  check, this figure is the one at risk. Graft draft-2's moonlight rim onto it (`draft-2.md:139`, `:218-220`).
- `draft-1.md:255-258`: room 0.4 under T1's set-mean band, with the heat-hungry at 35.6 to 37.6 alone. Paler creature
  skins (`:380-381`) are needed if that recording is the one chosen.

## draft-2: take and drop

**Take:**
- `draft-2.md:13`: catalog names and a `finals/` folder, the layout the gate reads (`final/<style>`).
- `draft-2.md:323-333`: the motion of a carved toy (bob, rock on the base, tip back, lunge, squash, lift and fade).
  Every beat is a transform the stage already has, and it covers the weak limbless poses honestly.
- `draft-2.md:139` and `:218-220`: the moonlight rim on figures past the light, for draft-1's arrival.
- `scripts/measure_all.py outline()`, the outline reading I used on both drafts.
- `draft-2.md:221-223`: how the plate's busyness was fixed (larger stones, no grain, grout near the stone's value).
- `draft-2.md:36`: the prompt lint also refuses the founder's name and "lego". Add both to draft-1's list.
- `raw/` as made (chroma 10.4, strong colour 10.7%): delve's own dull batch, ready as a plant. Today the art plants
  point at the first game's folders (`raw/C`, `style/B/raw`), which delve's art run does not have.

**Drop or fix:**
- `draft-2.md:13` and `:213-214`, `grade.py` as a step in production. `finals.py` has no grade, and P13 forbids new
  pipelines. K was fit so that this batch lands inside the band (`:372-373`), so the vibrancy check would measure K
  and not the art. The fix at the source (`:72-76`) is untested: the trial measured 12.4 chroma and 21.8% strong colour,
  and Wren 10.8, under the 11.0 bottom.
- `draft-2.md:134-135`, statuses as a stack of discs whose height is the count. `screen.glyphs` fails a status with no
  numeral ("shows no count"), and the screens show none (`fight.fell`: Wren's stack and the stone's disc). Put the
  count on the stack.
- `draft-2.md:357-359`, Keld mirrored in code, against "nothing is mirrored" (`finals.py`, `actors.ts`). Also, by my
  look, `char.eel.hit` faces right while its idle and attack face left, so a pose swap flips the figure. Consistency
  holds facing once for each character, so the check would not catch this. Redo both.
- `draft-2.md:154-157`, staging in depth (nearer and farther, larger and smaller). The client's row has one scale for
  the enemies (`rowFit`). Keep it until T3 says position matters, and cost it as a layout change.
- `draft-2.md:119-120`: bake the tilt-shift into the plates. The client has no tilt-shift filter, and
  `pixi-filters` is not a dependency.

## Cost

The two drafts cost about the same for each call: 54 to 58 s, about 30 s of it in the tool. Both draw every place in
code. draft-1 kept 28 pictures from 37 calls. draft-2 made 27, with 1 refused and 2 trials.

- draft-2 adds a model sheet for each subject, remade in the vivid words (`:342`). While the grade stays, it also adds
  a grade fitted for each batch.
- draft-1's full count (`:334-344`) leaves out sheets for creatures, which its pose method does not need.

## Done, and open

**Done:**
- Read both documents whole and looked at both contact sheets and one fight screen from each.
- Ran the real art check on staged copies of both, and the outline reading on both by one method.
- Checked each draft's chips, staging, motion and colour grade against the client's stage, the glyph gate and the
  finals tool.
- Ranked the drafts and said what to take and drop.

**Open, worst first:**
1. The T6 gate reads no draft yet. `game.json` names no art run, and delve has no references recorded. How
   `references.json` is recorded (by set or by picture, all 43 or one direction) decides both drafts' vibrancy
   verdicts. It should be fixed before the pick, not chosen to pass the winner.
2. The vibrancy floor would be recorded on about 20 style pictures. Under draft-1 that floor (66.7%) is above Wren's own
   pictures. The sample the floor is set on is the harness's call.
3. No check reads outline (ask `T6-outline`, open).
4. Delve's art plants point at the first game's folders, so `ledger check` cannot plant delve's art checks.
5. Consistency reads facing once for each character, not for each pose.
6. draft-codex was never made.
