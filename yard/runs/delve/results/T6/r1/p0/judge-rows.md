# T6 r1 p0 judge-rows: report

Stage T6 (style) of `delve` (*The Buried Sun*), round 1. I judged the three drafts through one lens. The lens is the
owner's row this brief names (`L13-style`), the two checks of the stage's gate (`art.hue-spread` and
`art.vibrancy-and-busyness`), and the owner's rows behind those checks (L57: "I love the vibrancy of B, I just wish
it weren't so busy"; L58: "all of your designs are primarily orange/black"). I also read the late notes placed at T6
(LN9, LN15) and LN7's list, because late notes outrank the brief. LN15 sets the order of judgment: by eye first, then
the measures, then the cost.

Paths below are from the graphics lane's root. A line reference such as `draft-1.md:77` means
`docs/yard/delve/style/draft-1.md`, line 77.

## Ranking

1. **draft-1, the myth told in prints.** Pick it.
2. **draft-2, sea-glass and stone.** It has good parts to graft, but its look fails the owner's vibrancy row before
   it is graded in code.
3. **draft-codex.** Absent. It has no document and no pictures (`run/results/T6/r1/p0/draft-codex.md:7-11`; the lane
   has no `art-runs/yard-delve/style/draft-codex/`, and no codex process was running at 09:56Z). It has nothing to
   take.

## The gate

`pnpm yard check --stage T6 --game delve`, run in the lane at `3fcf73ed`, fails both checks on both drafts for the
same reason: "delve has no art run on disk", examined 0. `game.json` names no art run, and there is no
`references/delve.json`. So the gate cannot tell the drafts apart. (The run wrote `yard/runs/delve/verdicts/T6.json`
into the lane. I removed that file, because it was my side effect.)

The rules the gate will apply are in `yard/tools/art/check/rules.ts:99-160`:

- Hue: the cast's red plus orange must be at most the references' mean.
- Vibrancy: the cast's mean chroma must be inside the references' `summary.chroma` p10 to p90, and its strong colour
  must be at least the picked style's floor.
- Busyness: every plate's edge share in the figure band must be at most the accepted plates' most.

I measured every cast picture, plate and composed screen again with `yard/tools/art/check/measure.py`, unchanged.
Both drafts' own numbers came back exactly.

| Reading | draft-1 | draft-2 as made | draft-2 graded (what its screens use) | Line held to |
|---|---|---|---|---|
| Cast red + orange | 1.2% | 1.9% | 2.1% | references' mean 15.7%: both pass |
| Cast near-black | 8.4% | 0.0% | 0.0% | not led by it: both pass |
| Dominant hue | violet 22.7% (azure 21.8, blue 20.5) | blue 4.0% | azure 13.8% | not orange: both pass |
| Bands over the references' mean + 5 pts (advisory) | azure, blue, violet | none | azure, blue | decides nothing |
| Cast chroma | **28.3** | **10.4** | **17.1** | see below |
| Strong colour | 72.2% | 10.7% | 37.5% | floor set on the picked style; the first game's floor is 33.1% |
| Bare plates, figure band | 2.4 / 3.2 / 4.8% | | 1.0 to 4.1% | accepted plates 6.55%: both pass |
| Composed screens, figure band | 5.8 to 21.0% (fights 9.9 to 21.0) | | 3.5 to 8.2% (fights 4.0 to 7.4) | not read by the gate |

**The vibrancy band decides which draft passes, and neither draft has it settled.** In delve's `references.json`, the
summary is taken over the 43 sets' means: chroma p10 11.0, p90 28.7. That summary gives these results:

- draft-1 passes by 0.4 (`draft-1.md:61`, `:255`).
- draft-2 as made fails at 10.4, which is under 11.0.
- draft-2 graded passes at 17.1.

Each draft's own direction, measured at the same grain (set means), gives a different result:

- Direction B's four sets give 14.9 to 23.4, and draft-1's 28.3 fails.
- Direction A's six sets give 21.8 to 29.2, and draft-2's 17.1 fails.

draft-2's verdict (`draft-2.md:202`) holds its cast to A's *picture* spread, 16.6 to 35.6 (`:177`). That is a
different grain from the all-43 row printed under it (`:178`) and from the summary that `rules.ts` reads. At picture
grain, B's spread is 11.7 to 33.7, and draft-1 passes it too. The synthesis must choose the references file and its
grain before it picks, because the choice flips the verdict for both drafts.

## By eye

**draft-1** (`contact/all.png`, the five screens):

- Bold flat inks in cool blues, violets and sea-glass, with one indigo keyline.
- The figures are large, clear and vibrant, and they keep their edge on every ground.
- Wren and Stowe are one face each across five pictures.
- The creatures are organic single silhouettes. Nothing is built from boxes.
- It looks like its own game. Nothing in it reads as the founder's.
- Two weaknesses:
  - The drawn grounds and the house are plainer than the printed figures, so the screen shows two finishes.
  - The card pictures are densely cut. That is where the screens' edge share comes from.

**draft-2** (`review/contact.raw.png`, `review/contact.screens.png`):

- As made, the cast is pastel and greyed: soft carved toys on round bases. They read as the common 3D-toy render
  more than as a world of their own.
- The boards are calm and the screens are the quieter of the two.
- Wren and Stowe stay washed out on every screen.
- The run screen (`screens/run.fell.1440x900.png`) is an 8 by 6 grid of bevelled rounded squares. It is the one
  screen in either draft that reads as a block grid. research.md's "Belongs to one game" list asks for "a dig grid of
  our own design" and lists "grey bevelled inventory slots".

**Would the owner want to play it?** The owner loved vibrancy, disliked busy screens and disliked orange on black.
draft-1 is vibrant, cool and clean in its layout. draft-2 is calm but pale, and it gets its colour from a grade in
code.

## L13-style: the style exists before the mechanic

Both drafts meet the row, and neither presumes T3's rules.

- draft-1 calls its left-and-right staging a placeholder. Its stamps, chips and bars work in any staging
  (`draft-1.md:224-225`).
- draft-2 stages the figures in depth on a board as a proposal and leaves position to T3 (`draft-2.md:154-157`).

The row holds only if the synthesis picks before T3 runs.

## draft-1: take and drop

**Take:**

- The style block word for word (`draft-1.md:77`). Its "soft and a little chalky" sentence brought chroma inside the
  all-43 band (`:256-258`, `:354-356`).
- The indigo keyline instead of black (`:12-13`, `:43`). The outline is lost on at most 2.2% of the edge samples on
  any screen (`:264-278`).
- The ink table, with gold kept to the sun's heart (`:41-54`, `:81`). LN15 asks for exactly this.
- The cross-section as rounded pockets and carved passages on strata, with no grid (`:30`, `:219`). It keeps clear of
  the founder's block grid. Use it over draft-2's run screen.
- The grounds as plain strata. They have the lowest plate edge share of the six measured (`:242`).
- The pose plan: a painted wind-up and a painted contact for anyone with a weapon (`:310-311`), and "stone again" as
  the stones' defeat (`:316`). It is the first game's late lesson, taken from the start.
- The cost, counted from the story's own cast: about 263 to 300 calls (`:330-347`).
- Two prompt guards: "No person is seen anywhere" (`:351-353`) and `jobs.py --check` against the four words (`:30`).
  I scanned all 37 prompt sidecars and found none of the four words in any of them.

**Drop or fix:**

- Chroma has only 0.4 of headroom (`:61`, `:255`, `:379-380`), and it fails B's own set band. The heat-hungry runs at
  35.6 to 37.6. Give bright creatures paler skins, as the draft says. Better still, bring the cast down to about 24 so
  that it passes under either grain.
- Card pictures measure 42 to 46% edges (`:239`), and the fight screens 9.9 to 21.0% in the figure band (`:243`,
  `:260-262`). Cut the cards' gouge lines to large flat shapes, using draft-2's "one strong colour on each large part;
  small parts plain" (`draft-2.md:360-361`).
- The cast is led by three nearly equal cool bands, all over the advisory margin (`:252-254`). It decides nothing, but
  it is a monotone of a different colour. Keep the moss green and the brine cyan visible on the screens.
- Amos and the Great Tor came out bearded like Stowe (`:297-299`). Give each a sheet that sets him apart.
- Keld's spanner (`:174`, `:361`): fix it at her sheet.

## draft-2: take and drop

**Take:**

- The moonlight rim drawn in code on any figure past the light (`draft-2.md:139`, `:218-220`), so a dimmed figure
  keeps its outline. draft-1's unread arrival is deliberately left out of its own outline measure (`draft-1.md:277`).
- The busyness fix: larger stones, no grain, and grout near the stones' own value (`:221-223`). Its composed screens
  are the calmer ones (`:293-297`). Use this as the rule for draft-1's drawn grounds and card pictures.
- The prompt rule "one strong colour on each large part; small parts plain" (`:360-361`).
- Rarity read without colour, by frame paint plus pips (`:123-127`). draft-1's shape convention (`draft-1.md:200-202`)
  does the same, so keep one of them.
- The explicit names check against "Belongs to one game" (`:380-386`). The synthesis should run it on draft-1's
  names too.
- The outline measure across the whole edge (`:225-241`), for the ask `T6-outline`.

**Drop:**

- The grade (`draft-2.md:210-217`). It multiplies chroma by 1.7 after the picture is
  made. As made, the cast is at 10.4, under every band (`:169`). The vivid words that would replace the grade
  (`:72-76`) were tried on two pictures, and Wren stayed at 10.8 (`:216`, `:280`).
- Its verdict on vibrancy (`:202`), for the grain mismatch described under "The gate".
- The pale principals. Even graded, Wren measures 11.2 to 12.3 chroma with 6 to 12% strong colour, and Stowe 9.8 to
  10.9 with 11 to 12% (`:264-269`). The cast's mean is carried by the cage-tender at about 30 (`:277-279`). On their
  own, the heroine and the villain are under the first game's strong-colour floor.
- The run screen's bevelled square grid (`:151`; `screens/run.fell.1440x900.png`).
- The anvil in the home (`:152`). "The anvil" is on research.md's "Belongs to one game" list, as the founder's upgrade
  station. A smith's anvil is generic, but the synthesis should check it before keeping it.
- The cost line, which quotes research's 445 to 515 and adds a sheet per subject and remade sheets (`:337-346`). It
  does not count this treatment's own cast.
- Keld mirrored in code against the finals tool's rule (`:357-359`).

## Done, and open

**Done:**

- I read both drafts' reports and documents and the draft-codex seat's report.
- I opened the contact sheets and eight composed screens.
- I re-measured every cast picture, plate and screen with `measure.py`, and computed each direction's band from
  `references.json` at both grains.
- I ran the stage's gate, and I scanned 64 prompt sidecars against LN9's words.
- The ranking is draft-1, then draft-2, then draft-codex (absent).

**Open, worst first:**

1. **The vibrancy band is unsettled.** Under the summary's grain at each draft's own direction, both drafts fail.
   Under all 43 sets, or at picture grain, both pass. The synthesis's references file decides the band.
2. **The gate cannot read a treatment** until `game.json` names the art run and `references/delve.json` exists
   (ask `T1-refs`).
3. **draft-1's 0.4 of headroom** at the band's top. Batch 1 can drift over it.
4. **draft-1's screens are busier than draft-2's** at 9.9 to 21.0% in the figure band. The gate reads plates, so this
   does not fail, but the owner's busyness row is about what is on screen.
5. **No blind looker** has been asked which existing game either draft looks like.
6. **draft-codex was never made.**
