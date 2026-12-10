# T6 r5 p0: revise

Stage T6 (style) of `delve` (*The King Below*), round 5. LN61 sets the round: the seven findings of round 4's referee
and nothing else. All seven are fixed in the graphics lane (`yard-trunk-lanes/graphics`), uncommitted. Paths are from
that lane's root unless they start with `run/`.

**In one line.** F1 to F7 are fixed, each with a test that fails when its fault is planted. The gate's two checks
pass, and the art check passes all 20 screens. One final was rebuilt (`bg.home.day`); the other 43 are byte for byte
as they were.

## What changed, finding by finding

| Finding | What changed | Where |
|---|---|---|
| F1 (3), the dark against its rule | The meadow fight has no light laid: the lampstone is gone from beside the row, and the Lampstone waits in the hand. The Old Country fight has a Lampstone standing on the row, so its three intents are read by rule. The same fault was on the third fight: the Stair had a Lampstone on the row and two Ravenous crawlers, so the two fang chips are gone. `dark_faults` now holds every composed fight to the rule. | `FIGHTS`, `DARK`, `dark_faults` in `compose/screens.py` |
| F2 (2), one blue stone under every hand | The last stratum of each place is its own ground colour: deep green `#2b7d58` under the meadow (`#2f8458` at home), deep teal `#107a8c` under the Stair, deep violet `#5c3a98` under the Old Country. | `GROUND` in `compose/screens.py` |
| F3 (2), the seam as flecks | The seam is one vein: a band of joined slabs across its block, with one glint. The asked step's run drew the same flecks in its ore faces; they are a lump, and a band on the harder way. | `VEIN`, `vein`, `block`, `run_screen` in `compose/screens.py` |
| F4 (1), inks named for the title | `kingskin`, `kingdeep`, `kingeye` are `villainskin`, `villaindeep`, `villaineye`. The King's renders did not change by a pixel. | `palette.vox`, `figures/delve_stowe.vox` |
| F5 (1), the core block names what it forbids | The block says what the look has: "each head a rounded mass of cubes ... The moon is a round disc in a clear sky." | `docs/yard/delve/style/packet-voxel.md`, Core block |
| F6 (1), the asked step's run and home | The run's layer and its hill are centred on the page, so "Home" sits on the house's hill at both sizes. The run's house and the whole home screen are drawn as blocks from the world script's own numbers; trees are heaps of cubes. | `run_screen`, `run_home_chip`, `heap`, `flat_home` in `compose/screens.py` |
| F7 (1), the forge behind Wren | The forge stands nine voxels to the right, with the anvil a step nearer at its corner, and its warm light moved with it. Wren stands between the door's lampstone and the forge; Keld stays past the anvil. No figure covers either. | `FORGE_X`, `home` in `compose/world.py`; `HOME_STANDS` in `compose/screens.py`; `bg.home.day` rebuilt |

The packet follows in sections 3, 4, 6, 7, 8, 11 and 12: the ink under each hand, the dark's rule on the screens, the
vein, the ore block in the list of the founder's signs, the home's standing places, and the new measures.

## The measures

`pnpm yard check --stage T6 --game delve --runs <scratch>` in the lane: `art.hue-spread` pass (examined 30),
`art.vibrancy-and-busyness` pass (examined 35). No verdict file was written in the lane. The readings of the finals
are as round 4's; only the screens' readings moved. They are in `art-runs/yard-delve/style/voxel/measures/`.

| Built screen | Hues, round 4 | Hues now | Lead hues now | Lowest fifth leads | Figure band at 1024 wide |
|---|---|---|---|---|---|
| The Long Meadow fight | 4.77, 4.98 | 4.69, 4.77 | azure 35%, emerald 32% | emerald | 9.8% |
| The King's Stair fight | 4.69, 4.85 | 4.15, 4.22 | cyan 46%, azure 30% | cyan | 11.7% (was 12.0%) |
| The Old Country fight | 4.42, 4.38 | 4.38, 4.20 | violet 43%, blue 24% | violet | 11.3% (was 11.4%) |
| The home | 4.48, 4.43 | 4.26, 4.19 | emerald 42%, violet 22% | emerald | 2.6% |
| The run | 5.03, 4.86 | unchanged | azure, blue, emerald | unchanged | 2.7% |

Hues are at 1024 wide, then 2560 wide. The art check's lines for a screen's hues and figure band are in
`yard/harness/targets.ts` and printed in `measures/screens.txt`; all 20 screens are inside both. The least is the
asked step's Old Country fight at 2560 wide, 3.95 hues (3.94 in round 4). Strong colour is 71% to 89% of a built screen
and near-black at most 1.8%. All 56 figures keep their outline (weakest median 17.6).

The lead hue now differs by place, as LN16 (2) asks: azure on the meadow with emerald three points behind, cyan on the
Stair, violet in the Old Country. In round 4 azure and blue led all three.

## Tests

`art-runs/yard-delve/style/voxel/compose/test_screens.py` holds one new check for each finding. Each was run against a
scratch copy of the style's files with the old fault planted, and each named it:

| Finding | The check | What it said of the planted fault |
|---|---|---|
| F1 | `the dark`: `dark_faults()` is empty, and it sees three planted faults | "meadow: foe 2 is unread with a light standing" |
| F2 | `the grounds`: the lowest fifth of each built fight leads in a hue of its own, by the art check's measure | "the lowest fifths lead in ['blue', 'blue', 'azure'], not three hues" |
| F3 | `the seam`: the ore drawn on a block is one piece, wider than tall | "the seam's ore is 6 pieces on its block, not one vein" |
| F4 | `the names`: no ink, model or part holds a word of the title | "colour kingskin carries a word of the title" |
| F5 | `the prompts`: no prompt block names a sign of one game | 'a prompt block names "square"' |
| F6 | `the run's Home`: the chip's box is on the page and under the bar, both sizes, both strengths | "the Home chip's box (1288, -24, 1402, 27) is off the page or on the bar" |
| F7 | `the forge`: no figure's mask is over the forge or the anvil on any home screen | "a figure stands over 51 px of the forge and the anvil's 176" |

Also run and passing: `world.py --check` (inside the test), `refs.mts --check` (the references file is what it
writes), `pnpm yard art check` on the 20 screens. The art check on `final/voxel` fails on coverage alone, as a style
stage's does (87 of 132 keys unmodelled), with every other part as round 4 printed it.

## Choices made

1. **The Stair fight was fixed with F1.** The referee named two fights; the third broke the same rule (a light
   standing, two crawlers Ravenous). The other way: take the Lampstone off the Stair's row and mark all three Ravenous.
2. **The Old Country shows the lit state.** A Lampstone stands on its row and every intent is read. The other way the
   referee gave: the two folk unread. LN53 asks for an answer a player can see, and the meadow already shows the dark
   unanswered. Its row holds four cards, not five: with five the figure band read 12.4% at 1024 wide, over its line.
3. **Each place's plate keeps the lampstone on its post beside Wren.** It is read as the place's own light, the
   reason the meadow's front foe is read; a laid light is a Lampstone on or beside the row. The packet says so. The
   other way: plates with no lampstone, so nothing on a stage glows until a light is laid.
4. **Deep green under the meadow, with three rows of violet soil kept over it.** Violet all the way down would give
   the meadow and the Old Country the same lead. Two rows of soil made emerald lead the meadow but took the home to
   3.88 hues, near its line, so three stay and the meadow leads azure with emerald next. The run's layer still shows
   blue stone under the soil; its plate was not a finding and is unchanged.
5. **F7 moved the forge, not Wren.** Wren one step left would cover the lampstone by the door or a window.
6. **F5 changed only the founder's signs.** "No flame, no orange light, no black" stays: it is the owner's colour
   rule, not a sign of one game.

To overrule 1 to 4: `FIGHTS` and `GROUND` in `compose/screens.py`, and the `lampstone(...)` lines of `*_near` in
`compose/world.py`; then `world.py`, `pnpm art:build --game delve`, `screens.py`, `test_screens.py`.

## Late notes

LN1 to LN61, as the file stood at my last read (61 rows). LN61 came after the brief was made and set the round.

| Row | Status | How |
|---|---|---|
| LN1, LN17 | taken | Everything was made with the harness's tools: `pnpm art:build`, `pnpm yard art check`, `pnpm yard check`. |
| LN2, LN3, LN10, LN19, LN20, LN23, LN24, LN26, LN50 to LN52, LN57 | not mine | The mechanic's stages. |
| LN4 | taken | Craft's place (the forge) stands clear, and dig's seam is a vein (F7, F3). |
| LN5 | not mine | The first game's motion. |
| LN6, LN11 | not mine | The research's. |
| LN7 | taken | The seam no longer draws one game's ore block; the core block names none of its signs (F3, F5). |
| LN8, LN13, LN14 | not mine | The story's. |
| LN9 | taken | Its kept part held: no screen is led by red, orange or near-black after the new strata. |
| LN12 | taken | The three inks no longer carry a word of the title, and a test holds it (F4). |
| LN15 | taken | Screens measured with the art check's own measure after every change; every picture opened and looked at. |
| LN16 | taken | Ruling (2): the three places now differ in lead hue (F2). |
| LN18 | taken | The stop's screens are composed again in `style/voxel/screens/`; references still named by path. |
| LN21 | taken | Each choice above names the other way and how to overrule it. |
| LN22 | not mine | G3's; nothing here is painted. |
| LN25, LN27 to LN33, LN35 to LN42, LN44, LN46, LN49, LN54 to LN56, LN58, LN59 | not mine | Other stages' (T4, T5, T7, A1 to A4, G1). |
| LN34 | taken | No new words on a screen; "Home" is now on the page at every size. |
| LN43, LN53 | taken | The dark and its answer are drawn by the rule on all three fights (F1). |
| LN45 | taken | The King's call and his folk in front are kept on the Old Country fight. |
| LN47 | not mine | G1's pictures; none changed. |
| LN48 | taken | Both strengths composed again; the asked step's run and home are blocks (F6). |
| LN60 | not mine | For round 4's codex draft. |
| LN61 | taken | The seven findings and nothing else; no process outlives this seat; the gate ran with `--runs` set to scratch. |

## Done, and open

**Done.** F1 to F7 fixed in the lane; one plate rebuilt; 20 screens composed again; the packet amended; seven checks
added to the style's test and each seen to fail on its planted fault; the measures recorded; the gate's two checks
passing.

**Open.**

1. No check reads a composed screen's strong colour (ask `T6-screens-strong`, open to the harness).
2. `pnpm art:build` drops a scene it cannot place without a line (ask `T6-built-skip`, open to the harness).

**Left.**

- I did not run `pnpm gfx`: no file of the client changed, and the stage's end runs it at the merged head.
- On the asked step at 2560 wide the flat strata are four tall rows, so the last stratum does not reach the hand on
  the meadow and the Old Country; the ink there is the place's own second stratum, shared with no other place.
- `yard/games/delve/art/built/draft-1/` still names `kingskin`, `kingdeep` and `kingeye`: it is a draft's record.
- The meadow's second wolf carries a rime chip on its plate; the mechanic keeps rime on the row. Not a finding of
  round 4; the cards' words and marks are stand-ins until the mechanic stage goes round.
- The Stair fight at 1024 wide is 0.4 points inside its busy line (0.1 in round 4).
- The referee's ten readings (R1 to R10) are the owner's to overrule; none was changed.
- Thirteen enemy kinds, three people, the keepers, 18 card pictures and the other intro and seam pictures are a later
  art stage's. The slice's client still draws the print.
