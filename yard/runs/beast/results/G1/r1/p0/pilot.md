# G1 r1 p0: pilot (the cast, and a pilot batch)

Stage G1 of `beast`, round 1, in the graphics lane at `5e3c89b62`. Nothing is
committed: the stage's end does it. Scratch files are in the seat's scratch folder (`stage scratch G1 --round r1
--part p0 --seat pilot`).

## In one line

Nothing was painted (LN193, LN200). The art tables now name every enemy, person, card and trophy of the pool by its
content id, each with words, and the handoff for the 3D redo carries them. The raw folder was mended so the finals
tool makes the kept finals again. The gate passes every gate check. Two bands stay out, `art.screens` and
`art.outline`, and are carried with their measured cause.

## The gate

`pnpm yard check --stage G1 --game beast --record`, at `5e3c89b62+dirty`, client build `653de59efa3e`:

| Check | Class | Result |
|---|---|---|
| art.built, art.consistency (41), art.public-paths (119), story.one-face-one-person (8) | gate | pass |
| art.hue-spread (41), art.vibrancy-and-busyness (57) | band | pass |
| art.likeness (3) | advisory | pass; one pair listed: the night guard and the kennel dog, 0.174 |
| art.outline (92) | band | fail, 88 faults |
| art.screens (45) | band | fail, 36 faults: 25 of 25 screens, 11 of 20 scenes |

## What was done

- **The packet where the catalog reads it.** `yard/games/beast/style/packet-gloss.md`, copied from
  `docs/yard/beast/style/packet-gloss.md`. Amended: section 7 keys each enemy by its content id and adds the three
  stand-ins; decisions 14 and 17; colour lines for the Night Guard, the Office Chair, the Rat Swarm and the Hall
  Monitor.
- **The art tables** (`yard/games/beast/art/tables.ts`):
  - The five painted enemies move to the pool's ids: `beast_moth`, `beast_guard` (the Night Guard, drawn as the kept
    office guard), `beast_hands`, `beast_eyes`, `beast_counting`.
  - New rows for the three things the style left as stand-ins: `beast_chair`, `beast_rats`, `beast_monitor`. None is
    an old thing, so none is afraid of him.
  - The Counting Man's `contact` frame of the pose plan, held to his attack's lean and light (LN28, LN165).
  - Three faces: Ruth, Nan and the Director.
  - `REDO_ONLY` lists the poses that only the redo paints.
- **The briefs.** `art/subjects/cards.json` has 54 briefs and `art/subjects/relics.json` has 15, one for each card
  and trophy of content. The three cards the style painted ahead carry their kept words. No real name or brand is
  used, and no colour the core block forbids.
- **The plan and the jobs.** `pnpm art:catalog --game beast --plan`: 146 pictures, 0 waiting for words (it was 61
  made and 105 waiting). The jobs are written to `art-runs/yard-beast/catalog/gloss/jobs.json`.
- **No batch.** LN193 and LN200 hand the pictures to the 3D redo, so `codex_image.py` was not run.
- **The finals.** The kept pictures moved with their rows: the raws were renamed and `pnpm art:finals` wrote the
  finals. All 55 are byte-identical to the old ones, and the manifest is equal under the new ids. The 20 finals under
  the old names were removed. The client's `THING_ART` now names the content ids, and so do `art.tsx` and its tests.
  The 3D cast reads the key after `beast_`, so it is unchanged.
- **The handoff.** `pnpm art:handoff --game beast` wrote `run/art-handoff.json` and `run/art-handoff.md` beside the
  earlier ones. It has 169 keys and 56 finals. Every card, trophy, pose and panel has words.
- **Measured.** `pnpm yard art check` on `final/gloss` passes hue spread (0.0% red plus orange, against the
  references' 12.5%), vibrancy (chroma 16.6, strong colour 30.2%), busyness (6.5% against 6.6%) and consistency (41
  figures, 0 faults). Coverage is G3's check. It lists 41 keys with no picture of their own: 13 poses, 3 faces and
  25 places, all of them the redo's.
- **The screens.** Composed again on the current build: 25 screens and 20 scenes, with masks. The gate's `--record`
  composed them again for its own stamp.

## The defect fixed

**The raw folder did not match the finals.** The kept finals equal the pinned build's (`d6710594b`). But
`raw/gloss` held older raws of the Counting Man's and the Thing from the Bottom's attacks. It held no raw at all for
the drain hands (4), the thousand eyes (4) or the guard's cage. So `pnpm art:finals --game beast` would:

- rewrite both attacks back to their pre-LN165 paintings (canvas 834x1027 to 1023x893, and 1008x528 to 1107x528);
- drop the drain hands and the thousand eyes from the manifest.

The 11 raws are restored from the pin. With them, the tool remakes all 55 finals and the manifest byte for byte.

Regression tests in `yard/games/beast/art/art.test.ts`, "the raw folder makes the kept finals (G1)". Both fail on
the old raw folder and pass on the mended one:

- every kept figure pose has its raw;
- the raw each drawn scale names has the hash it was measured on.

## The bands, carried (LN385, LN403)

**art.screens, the figure band.** All 25 screens are over the line, as at T7. Each arm below was composed again and
read by the check. Readings at 1920 wide, where the line is 10.5%:

| Screen | As drawn | Plates hidden | No fallen (a scratch build) | Neither |
|---|---|---|---|---|
| boss | 15.9 | 13.6 | 15.2 | 12.9 |
| caged | 18.7 | 16.9 | 16.9 | 15.0 |
| cells | 17.3 | 14.6 | 15.4 | 12.8 |
| eyes | 13.1 | 11.3 | 12.4 | 10.6 |
| run | 11.0 | 11.0 | 11.0 | 11.0 |

The fight page's furniture under the figures' feet lifts the band:

- the plates: 1.4 to 2.3 points;
- the fallen drawn in code (LN208, added at T7 round 10): 0.6 to 1.9 points;
- the rest: the hand's top, the rule and the open cage.

With both the plates and the fallen gone, 23 of 25 screens are still over. So no single part makes a cheap fix, and
none was made. The 2D stage is the fallback: the game plays on the 3D stage, which no band reads. A real fix lays out
the page under the feet, which belongs to the fight screens.

**art.screens, the scenes.** 11 of 20 scenes are out. The three intro pictures read 3.45 to 4.34 hues, against a line
of 4.48 taken from Act 1's close alone. These are painted pictures, and this run paints none.

**art.outline.** 88 faults, read for the first time at G1. They cover every figure on every fight screen: the hero
on 20 of 20, the things 40 times, and the fallen drawn in code 27 times. So the cause is the 2D stage's figures
against its ground, not one picture. No fix was tried this round.

## Asks

- Filed **G1-handoff-words**, to the harness. `handoff.ts` (`findKeys`) adds the tables' place scenes before the
  content's place keys exist. So all 25 fight places read "the art tables have no words for it", though the tables
  give each its room and its damage (LN204). It also never uses a person's look as their face's subject.
- **A1-nine-crowd**, an ask to graphics, stays open. In this lane, Cell Nine's scene still names only the tally marks.
  A1's words ("rats and grey hands have moved in") are not on the trunk yet. Drawing the rats and hands now would show
  things the scene's words do not name.

## Tests

- `vitest --config games/beast/art/vitest.config.ts`: 18 pass.
- The client suite: 292 of 292 pass. The look test that failed on the redo's poses is mended with `REDO_ONLY`.
  `sweep-sample` timed out at 300 s in the whole suite while the load average was 36 to 65 on 16 cores. Run alone,
  it passed in 221 s.
- `tsc` is clean for `games/beast/art`, `games/beast/client` and `games/beast`.
- `pnpm gfx` and `pnpm game` were not run. The worker lock was full (8 of 8 slots held by the lab), and only an
  integrator runs the whole-game loop.

## Decisions the owner would have been asked

| What | Instead of | Evidence | To overrule |
|---|---|---|---|
| Paint nothing, and hand the words to the redo | The brief's pilot batch | LN193, LN200 | A late note asking for flat pictures |
| Move the five painted enemies, with their pictures, to the content ids | Keep the art ids, so the coverage and the handoff ask for pictures that already exist | The tables' own header gives this move to the art stage; finals byte-identical; manifest equal | Rename back: raws, table keys, `THING_ART` |
| Restore 11 raws from the pin | Leave the raw folder stale | The finals tool would have regressed two attacks | None needed: the bytes are the kept finals |
| Places stay drawn in code, and their words go through the harness ask | Drop `drawn.place` and write a stage line and closing for flat rooms | Flat places are not this run's (LN200) | Write the packet's backgrounds blocks and drop `drawn.place` |
| The three stand-ins and the Director in G1's words: a swivel chair that bounds like a dog; one heap of rats moving as one animal; the Hall Monitor as a very tall faceless thing in a guard's cap far too small for it; the Director in a long slate-blue coat with a steel key | Leave them without words | The story's lines (synthesis 680, 679, 691, 214) | Their rows in `art/tables.ts`, their colour lines in the packet copy |
| Carry the two bands with their measured cause | A fix round on the fight page's furniture | The probe table above | A round that lays out the page under the figures' feet |

## Done and open

Done: the packet copy, the tables (every enemy, person, card and trophy has words), the jobs, the finals under the
content ids, the raw folder mended with its regression tests, the handoff, the screens composed again, and the gate
(every gate check passes).

Open:

- The figure band of `art.screens`: the page's furniture under the feet.
- `art.outline` on every figure of the 2D stage.
- The scenes' hues: the intro pictures.
- The handoff's missing place and face words (ask G1-handoff-words).
- A1-nine-crowd, until A1's words land.
- Every picture the redo paints (LN193).
