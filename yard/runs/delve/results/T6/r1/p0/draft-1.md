# T6 r1 draft-1: the myth told in prints

Stage T6 (style) of `delve` (*The Buried Sun*), round 1, draft-1. This is direction B, as LN15 assigns it: deep blue
inks on cool paper, bold flat organic creatures, the run staged as direction E's cross-section. Work was done in the
graphics lane (`yard-trunk-lanes/graphics`). Nothing is committed.

## Where it is

- **The treatment document:** `docs/yard/delve/style/draft-1.md`. It holds the style paragraph, why the look is its
  own, the inks, each place's ground, dark and light, the prompt blocks word for word, the 28 pictures with a verdict
  by eye, what is drawn in code, the screens, the measures, one face a person, the pose plan, the cost, what the tool
  did badly, and what is open.
- **The art:** `art-runs/yard-delve/style/draft-1/`
  - `raw/`: 28 kept pictures with their sidecars; `raw/v1`, `raw/v2` and `raw/rejected` hold the 9 calls not kept
  - `sprites/`: matted figures and relics
  - `screens/`: 5 screens at 1440x900 and 1024x768, each place's ground alone, figure masks
  - `contact/all.png`: every picture on one sheet
  - `measure/measures.md` and `measure/measures.json`: every measure
- **Scripts** (`scripts/`):
  - `jobs.py`: every prompt from the blocks; `--check` fails on blocky, voxel, cube or pixel
  - `run_batch.sh`: waits on `pgrep` for the other drafts, then runs one batch at `-j 3`
  - `print_kit.py` and `places.py`: the drawn parts
  - `compose.py`: the screens
  - `measure_all.py`: imports `yard/tools/art/check/measure.py` unchanged, adds the orange split, the outline reading
    and likeness
  - `contact.py`: contact sheets

## What it is

Every picture is a hand-pulled colour relief print, chalky flat inks on cool paper. One indigo keyline outlines every
figure; there is no black and nothing glows. Prussian blue and azure lead on the Fell, sea-glass and brine cyan in the
Salt, violet and lilac in the Noon Hall. Soft gold appears only at the heart of the splinter and the caged sun.
Creatures are single organic silhouettes:

- a risen stone that leans like a worn tooth
- a salt-eel coiled in an S
- a blind, violet mole-thing with a star of feelers

All are made through `yard/tools/art/codex_image.py` (37 calls, -j 3, after `pgrep` each time). The 28 kept pictures:

- Wren: sheet, idle, wind-up, contact, hit
- Stowe: sheet, idle, wind-up, contact, hit
- One enemy for each act (risen stone, salt-eel, heat-hungry), each in idle, attack and hit
- Keld, as the bystander
- Four cards across the three places
- Two keepsakes
- The intro's well with the splinter
- The *Down Through the Throat* panel

Drawn in code: grounds and strata, lights, the night sky, item icons, the card frames and their rarity convention
(by shape and ink), intent stamps (glyph and number; a dashed `?` for what is unread), status chips, bars, the
cross-section and the Hanging House.

## The measures (the art check's own measure, beside `references.json`)

| | This treatment | References (all 43) | Direction B (4) |
|---|---|---|---|
| Cast red + orange | **1.2%** (brown 0.0, tan 1.1, vivid 0.0) | 15.7% (the line) | 14.2% |
| Cast near-black | **8.4%** | 31.0% | 15.9% |
| Cast dominant hue | **violet**; azure and blue close behind | warm-led | blue, yellow, azure, orange |
| Cast chroma | **28.3** | band 11.0 to 28.7 | 19.4 |
| Strong colour | 72.2% | 37.5% | 35.3% |
| Grounds alone, edge share in the figure band | **2.4%, 3.2%, 4.8%** | accepted plates at most 6.55% | |
| Composed screens, figure band | 5.8% to 21.0% | screens 6.4% to 22.1% | 22.1% |

- **Outlines:** every figure keeps its outline on its ground. At most 2.2% of edge samples are under dE 10 on any
  screen. This is the same kind of reading the ask `T6-outline` (from draft-2) asks the harness to make standard.
- **Faces:** by eye, Wren and Stowe are each one face across their sheet and poses. The likeness measure mostly agrees
  (same-person pairs 0.25 to 0.53, cross pairs 0.07 to 0.28), but it loses the profile idles at the bottom of the
  same-person range.
- **Words at rest:** 14 or 15 on the fight screens, against the budget of 30.

## Decisions

Each one is a choice the owner might have made instead, in `decisions` with its evidence and how to overrule it:

- inks softened to stay inside the chroma band
- the risen stone as Act 1's enemy
- gold only at the sun
- rarity shown by shape as well as ink
- creature poses made from their idle, with no model sheet
- a placeholder left-and-right staging
- the five content redos, and Keld's spanner left as is

## Done, and open

**Done:** all eight items of LN15 for direction B, as listed under "Where it is".

**Open, worst first:**

1. The stage's gate cannot read a treatment yet. `pnpm yard check --stage T6 --game delve` fails both checks with "no
   art run on disk": `game.json` names none (the synthesis's job), and there is no references file for delve (ask
   `T1-refs`). The verdict is kept in `measure/gate-T6-verdict.json`.
2. Vibrancy has only 0.4 of room under the band's top.
3. The image tool adds unasked people (2 of 10 pictures that are not figures).
4. Amos and the Great Tor came out bearded like Stowe.
5. The staging waits on T3.
6. No looker has been asked "which existing game does this look like?" yet.
7. The ask `T1-art-poses` is left to a stage that changes code.
