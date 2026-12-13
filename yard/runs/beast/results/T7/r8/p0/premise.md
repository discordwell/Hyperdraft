# T7 r8 p0: premise

Stage T7 (the slice) of `beast`, round 8, a premise round. Lane: graphics (`yard-trunk-lanes/graphics`, branch
`yard/beast/T7`, at `7464bbf61`). I changed nothing in the lane. The probe's scripts, pictures and readings are in my
scratch folder, `yard-trunk-lanes/beast/scratch/T7/r8/p0/premise/`.

## In one line

The assumption is false, and it is this stage's own. The cage bars are not what puts `art.screens` over its line.
The page's furniture under the figures' feet is. No earlier stage's work is at fault, so I ask for no step back.

## The gate that failed

Every gate check has passed since round 5. What has failed each round since round 3 is the band `art.screens`: all
25 composed screens over the figure-band line, and 11 scenes under the scenes' hue line.

## The assumption

Rounds 4 to 7 all took round 4's cause as settled:

> The band is over the line because of the cage bars drawn on caged figures, with the plates and the ground. Cages
> are the game's subject and the figures are the kept style's paint, so the band cannot be mended here. It is carried.

LN169 turned the same belief round: the line was read off screens with no cage drawn, so it may be the wrong line for
a game about cages.

Nobody had taken the cage bars out. Round 4's "cages" arm hid `[data-cage-drawn]` and `[data-cage-of]`, and neither is
on any composed screen. The bars on `cells` are `[data-held-door]`. The cage on `caged` is painted into the figure.

## The probe

`probe.sh` composes the slice's five screens at the five sizes with parts hidden
(`games/beast/art/screens.ts --out <scratch> --no-check --hide <selectors>`, the build `index.html a0b7fd644190`).
`table.py` reads each with the check's own measure (`tools/art/check/measure.py`). The whole table is `table.txt`.

| Arm | What is hidden | Inside the line, of 25 |
|---|---|---|
| none | nothing | 0 |
| doors | the cage bars the page draws (`[data-held-door]`) | 0 |
| LN169's | the cage bars and the plates | 7 |
| bare | plates, cage bars, hand, captions, chips, pen, the rule: the stage alone | 18 |

At 1920 wide, where the line is 10.5%:

| Screen | As drawn | Plates | Cage bars | Hand, chips, pen, rule | Stage alone | Room under the line |
|---|---|---|---|---|---|---|
| boss | 13.0 | 2.0 | 0.0 | 2.7 | 8.2 | 2.4 |
| caged | 13.3 | 1.2 | 0.0 | 2.7 | 9.5 | 1.1 |
| cells | 16.3 | 2.4 | 1.3 | 2.3 | 10.2 | 0.3 |
| eyes | 12.3 | 1.6 | 0.0 | 1.7 | 9.0 | 1.5 |

## What it showed

- **The cage bars are not the cause.** `boss`, `eyes` and `run` hold no cage and are over the line at every size.
  Hiding the held doors moves `cells` by 1.1 to 1.9 points and moves nothing else. The painted cage on `caged` reads
  inside the line once the furniture is hidden.
- **LN169's test fails.** With the cage bars and the plates off, 18 of 25 screens are still over. So the probe does
  not show the line to be wrong for a game about cages, and recording the line again "with caged figures" would not
  mend the band.
- **The furniture is the cause.** What the page draws in the band carries 2.2 to 7.1 points on a fight screen. The
  plates are the largest part: 1.1 to 4.6. The fight screens are over by 1.2 to 6.9.
- **The kept style fits.** The stage alone, its figures and ground, is inside the line on 18 of 20 fight screens.
  `cells` is over at 1024 and at 1440, with three moths on the stage.
- **Why the furniture counts.** The band is rows 430 to 880 of the cover crop. On the shell's page the figures' feet
  stand at rows 635 to 718, so 161 to 244 of the band's 450 rows are under them: the plates, the rule and the hand's
  top. On the first game's accepted screens the figures stand to about row 870.
- **Why T6 passed.** The kept style's own fight screens read 9.2% to 11.8% and passed by 0.2 to 2.9 points. They are
  drawn by the style's compositor, with a small pill under each figure and the hand lower. Rows 730 to 880 read 3.4%
  to 6.9% there. On the slice they read 7.9% to 20.3%.
- **The run page is over on its own**, by 0.0 to 1.3 points. It holds no cage and no plate. Its part is the plan
  sheet's own lines.
- **A calmer plate is not enough.** With the plates on the page's dark ground (a rough arm, `calm`), a screen saves
  0.5 to 1.9 points and none comes inside the line.
- **Ruled out:** the accepted screens are JPEGs, and beast's screens saved as JPEG read within 0.15 of their PNGs. The
  second game passes the same line on the same shell (7.1% to 10.4% at its gate), so the shell's layout alone does not
  fail it.

## What follows

- **No step back.** The kept style's screens pass the line and the owner did not fault that look. The slice's page
  left them, in this stage's own files (the client's plates, held doors, hand skin and plan sheet).
- **The line stays.** I did not record it again. Only a screen the owner accepts replaces the first game's.
- **For a fix round**, with the probe to measure it:
  - The plates drawn as the kept style's screens drew them, a pill under the figure, are the first thing to try.
  - Then what stands in the rows under the feet: the hand's top, the pen's box and the rule.
  - `cells` has 0.3 of a point of room at 1920 and none at 1024 or 1440. It will not pass with any furniture unless
    the stage itself is calmer (smaller things, or a plainer wall behind three of them).
- **For the stop.** The owner is shown `cells` beside the kept style's fight. If the owner accepts it, it is
  recorded as beast's own line (`record.ts --screens`), which is what the references wait for.
- **The harness's part** is ask **T7-band-under-feet**: a style is passed at T6 on a page that is not the shell's, and
  the band does not say which rows are over.

The 11 scene faults are a separate part of the same band, with no cage in it. Three intro pictures hold from 3.46
hues against a line of 4.48, read from one picture (the Act 1 close). I did not probe it.

## LN169 (1): the three answered asks

The lane does not hold the trunk's `b2fa0ba08`, which adds `kept?: true` to a card def. I may not commit or merge, so
Duck is not marked kept in this round. It is the next round's first work, once the lane takes the trunk:

- mark Duck `kept: true`, say on the shop page why Duck is not on the take-out list, with a test that plays to a shop;
- run `pnpm gfx:input` again and read the recorded-run spec (T7-record-progress);
- T7-tip-orphan is the shell's and needs no work here.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | No step back to T6 | Send the style back, to be judged on the shell's page | The kept style's stage is inside the line on 18 of 20 fight screens, and its own screens pass. The furniture is this stage's | A late note that sends the run back to T6 |
| 2 | The line is not recorded again from beast's screens | Record the slice's caged screens as the line (LN169) | LN169's own test fails: 18 of 25 over with cages and plates off. No owner has accepted a beast screen | After the owner accepts one: `node yard/tools/art/check/record.ts --screens <it> --into docs/yard/beast/style/references.json` |
| 3 | Duck is not marked kept this round | Merge the trunk into the lane myself | The brief forbids a commit, and the field is not in the lane's core | The next round does it on the merged lane |
| 4 | Nothing in the lane changed | Restyle the plates now | The brief: test the assumption before anything else changes | A fix round, as above |

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 57 rows each time: LN6 to
LN44, LN115, LN116, LN119, LN124 to LN127, LN151 to LN156, LN160, LN161, LN163, LN165 and LN169. LN169 was in the file
at the start, though the brief's launch list ends at LN165. The result lists each row.

## Left

- The lookers have not played round 7's build.
- No loop and no gate was run: nothing in the lane changed. The probe's `none` arm reproduces the gate's 25 readings.
- LN169 (1), as above.
- The scenes' hue faults were not probed.

## Done and open

Done:

- The assumption written, and tested with a probe of five arms at five sizes.
- The cause of the band named by taking each part out: the furniture under the figures' feet, not the cages.
- One ask filed to the harness: T7-band-under-feet.

Open, worst first:

- Duck can still leave a deck at Nan's hatch. The ask is answered on the trunk, and the lane does not hold it yet.
- A Rest and the travel after it happen off screen (ask T7-rest-seen).
- Act 1 is flat until a wall, and the last boss does not threaten (asks T7-act1-wall, T5-card-now).
- `art.screens`, a band: 25 screens over the figure-band line for the furniture under the figures' feet, and 11
  scenes under the hue line.
- The recorded-run spec is to be read again on the merged lane (T7-record-progress, answered).
- Guards clump at lively motion (ask T7-step-clump). Card titles align two ways (ask T7-title-align).
- The lane's own, each small: the fight reads more as a game with counters than as a video (LN26), and the cold-read
  list (advisory) holds 136 entries.
- The lines round 7 listed that wait on open asks, less T7-tip-orphan, which is answered.
