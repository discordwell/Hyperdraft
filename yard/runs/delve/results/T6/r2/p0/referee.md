# T6 r2 p0: referee

Stage T6 (style) of `delve` (*The Buried Sun*), round 2. I held the revise's result against every row this brief
names: the owner's row `L13-style`, the carried lines L139, P7, P13, P17, the late notes placed at T6 (LN9, LN15, and
LN16 ruling by ruling), the owner's late notes (LN1 to LN5, LN12), and the owner's two rows behind the gate's checks
(L57, L58). The result is uncommitted in the graphics lane (`yard-trunk-lanes/graphics`). Paths are from that lane's
root unless they start with `run/`. I changed no code.

**In one line.** The world is now drawn in blocks, and every screen clears the hue line. One finding stops the stage
whatever the art does: the open ask that blocked round 1's gate is still open, so round 2's gate blocks too. The
composed Salt and Noon Hall fights contradict the owner's "less busy". The "one step further" strength is almost
the same picture as the picked one.

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L13-style` (owner): the picked style exists before the mechanic is designed | partly | The pick stands and is amended: `docs/yard/delve/style/packet.md`, `art-runs/yard-delve/final/print/` (with round 2's three block grounds), and `game.json` `art`. T3 is `pending`, held "needs T6", in `run/state.json`. Missing: the gate cannot pass. Both checks read "examined 0" until the harness records `references/delve.json` (`T6-refs`). It also blocks on the open ask `T1-art-poses` (F1). |
| L139: judgment stages run on the strongest model | **contradicted** at this seat | This referee runs on Opus 5.5, the session's model. The ask is filed (`T6-strongest`). The fix is in the harness's paths. |
| P7: every real defect gets a regression test | answered | `art-runs/yard-delve/plants/partial-read/test_partial_read.py` fails today. I ran it: exit 1. The art check prints PASS on 2 of 8 pictures. The fix is in the harness's paths (ask `T6-partial`). |
| P13: art briefs name the existing tools and forbid new pipelines | answered | Packet section 10 names `codex_image.py`, `measure.py` and `pnpm yard art check`. The new scripts compose and measure. `screen_measure.py` calls `measure.py` unchanged. The probe went through `codex_image.py` (its sidecars carry the tool's fields). `keep.py` still stands in for finals (ask `T6-finals`). |
| P17: a report ends with done and open, no automation | answered | The revise ends with "Done, and open" and offers no automation. |
| LN9: colour from sky, water, stone and glow; red plus orange and near-black printed; terrain and icons in code; no box creatures; no cube words | answered | Red plus orange is at most 0.2% on every screen and near-black at most 0.3%, both printed (`style/packet/measure/screens.md`). Blocks, grounds, icons and stamps are drawn in `kit.py`. The two probe prompts carry none of blocky, voxel, cube, pixel, torch, flame or candle. Creatures are unchanged and organic. |
| LN15: what a style draft is | answered, as ruled | The synthesis's items stand. `refs.mts` rebuilds `references.json` byte-identical. `keep.py --check` passes. The third treatment is not made, by LN16 (5). |
| LN16 (1): the world is made of blocks | partly | Blocks appear on all five screens: fight grounds dug block by block, a drystone wall and lampstone set down as blocks, the run as a dig grid, the home raised in blocks, and the ladder by the block at the forge. Ore, lampstone, crust and salt-iron read at a glance. Ordinary slate and salt do not: their cut is 4 L* under the face, so by eye the Fell and Salt walls read as faint tile and the Noon Hall's as white wall tile. On the run, only lit cells show their material, and the rest are blank squares (reading R6). |
| LN16 (2): each screen holds more than one hue | answered by its own line, read another way on the line | All 20 screens hold 3.85 to 4.86 hues against the line of 3.83. The places lead blue, cyan and violet. My probe confirms the cast takes inks its ground lacks: on the Fell the figures are azure and blue, and the ground's strong pixels are violet and emerald. Two readings: the line is the least of the accepted screens, not their mean (R1). The Salt holds the line only with the placeholder card row (F4). At the step further, the Fell is led by emerald (29%), not the night blue the ruling names. |
| LN16 (3): busyness on composed fights, carved ground in place | answered as a measure; the result fails | All 12 composed fights are measured. The Salt (11.9%, 13.8%) and the Noon Hall (14.7%, 18.4%) are over the 10.55% line at both strengths (F2). |
| LN16 (4): the furniture is a placeholder | partly | No energy, cost seal, piles or End turn, and every fight's caption in `run/stops/1/look.json` says the turn is T3's. The row is not left free: five card faces sit in the hand's place (R4). |
| LN16 (5): two treatments, both cool; the print at two strengths | partly | The rendered stop page carries the statement in its first caption (I rendered it from a scratch copy: 15 figures). Both strengths are composed. The step further barely changes the screen (F3). |
| LN16 (6): asks for T6-poses and the finals stand-in; the partly-read defect filed with a plant | answered, with one gap | `T6-finals` and `T6-partial` are filed, with the plant and its failing test, and `T6-poses` is open to the harness. The source ask `T1-art-poses` is still `open` to graphics, and it blocks the gate (F1). |
| L57 (owner verdict): keep B's vibrancy, less busy, judged on a composed screen | **contradicted** on two of three fights; vibrancy read another way | Busy: the Salt and the Noon Hall are busier than every screen the owner accepted (F2). Vibrancy: the cast passes (chroma 28.3, strong colour 72.2%). On the screens, chroma is 13 to 25 against the accepted 40 to 41. Strong colour fell from round 1's 58 to 66% to 12 to 26% on the Noon Hall, the run and the home (R2). |
| L58 (owner): not orange and black; no one hue carries both the light and the clothes | answered | At most 0.2% red plus orange and 0.3% near-black, against the accepted screens' 20 to 37% and 46 to 52%. The light is green, cyan, white and gold. The clothes are blue and violet. |
| LN1 (owner): built through the harness's own stages and tools | answered, with the `keep.py` stand-in | As P13. |
| LN2 (owner): a turn unlike Slay the Spire | partly, T3's | The turn's furniture is gone. The staging (hero left, enemies right) and a row of five cards along the bottom remain, both disclaimed as T3's (R4). |
| LN3 (owner): no symbol-filling mechanic | not touched | The style adds no rule. |
| LN4 (owner): a block world of Minecraft's kind | answered, with LN16 (1)'s caveat | Round 1's reading (no block anywhere) is reversed. The block marks avoid the founder's look: no 16-pixel texture, no green cap, no crack overlay, no top-plus-two-sides cube, no cyan gem tier. I checked the "Belongs to one game" list. |
| LN5 (owner direction): figures idle, react and move | answered for delve's plan | Packet section 8 is unchanged. Four Dollars' own animation is not this stage's work. |
| LN12 (owner): no identifier carries the title or the hook | answered | No identifier carries them. Two docstrings name the title (`kit.py`, `screens.py`), which costs one edit each if the title changes. |

## The readings to overrule before they are built

1. **R1. The hue line is the least accepted screen, 3.83, not their mean, 4.98** (revise decision 1). The least is
   `screen_cleared_office.jpg`, which is led 44% by red, with red plus orange at 36.5%: the fault the owner named.
   No delve screen reaches the mean (the highest is 4.86). *Defensible in letter:* it is the lowest spread the owner
   accepted. *Weak in purpose:* the floor comes from the accepted screen most like what LN9 forbids. *To overrule:*
   use `hues_mean` in `measure_screens.py`'s check and rerun.
2. **R2. Grounds are calm (C\* under 20), and strong colour sits only on the things** (revise decision 3). This is
   how the hue count rose. Saturated pixels shrank to the cast, the cards and the lights, so their spread widened.
   It costs screen vibrancy, the owner's word. Screen chroma is 13 to 25 against the accepted 40 to 41, and strong
   colour is 12 to 45% against their 39 to 45%. The Noon Hall fell from 57.6% to 22.7%, the run from 66.4% to 25.3%
   and the home from 63.5% to 11.8%. *Defensible in part:* it keeps the ground under the busy line and the figures
   readable. The other reading (each ground in its place's own strong ink, the cast in inks the ground lacks) was not
   tried. *To overrule:* raise the ground inks' C\* in `kit.py` `_grounds()` and remeasure.
3. **R3. "One step further" moves the drawn parts only** (revise decision 5). See F3. *Not defensible as the offer
   LN16 (5) means.* The image tool was in use this round (the probe), so a few pictures could have been pulled
   without "soft and a little chalky".
4. **R4. The row is filled with five card faces as frame specimens, not left free.** LN15 asks for the rarity
   convention on a composed screen. LN16 (4), which is later, asks that the row be left free. *Defensible in part:*
   the frame has to be shown somewhere. But the screen still reads as a hand of five under a hero-left,
   enemies-right fight, and the Salt's hue pass rests on that row (F4). *To overrule:* show the frames on a specimen
   strip off the fight, and leave the row empty.
5. **R5. The tabletop is shown "kept whole".** Its five screens keep round 1's cost seals, piles and a "Ring"
   button, and hold 1.66 to 3.23 hues, all under the line. *Defensible:* LN16 says kept whole, and the captions say
   "placeholder furniture" and print the measures. Still, one of the owner's three choices shows the reference
   game's turn, which LN16 (4) removed from the others. *To overrule:* redraw the tabletop's furniture as the
   print's was.
6. **R6. On the run, a block's material reads only where the light falls.** Unlit cells are blank keylined squares.
   *Defensible:* it is the story's dark (LN14 (5): light is a thing the player spends). But LN16 (1) asks for every
   block's material at a glance, and most of the run screen is blank. *To overrule:* print unlit blocks' marks at
   low contrast in `kit.py`.
7. **R7. The busyness faults are left to batch 1's prompts** (revise decision 8). See F2. The cause is half tested.
8. **Defensible as stated:** the Noon Hall's running bond (decision 6), and writing the stop look into
   `run/stops/1/`, which is what `harness/stop/read.ts` says the stages before a stop write (decision 7).

## Findings for a fixer

Severity is `worst`, 1 to 5, higher is worse.

- **F1 (4). The gate blocks again on the same open ask.** Round 1's gate failed on `asks`: "an ask to this lane is
  open: T1-art-poses" (`run/journal.jsonl`, `gate|T6|r1`). `harness/run/state.ts:357` blocks a gate on every ask to
  the stage's lanes that is neither closed nor declined. `T1-art-poses` (words to graphics) is still `open` in
  `run/asks.jsonl`. The revise report does not name it. Round 2's gate will block for the same reason, whatever the
  art does. *Fix:* set `T1-art-poses` to `declined`, giving the reason: its change is in
  `yard/tools/art/check/game.ts`, which is in no lane's paths, and it went to the harness as `T6-poses`. Whoever owns
  an ask's status does this. Graphics cannot make the change.
- **F2 (3). Two of three composed fights are busier than any screen the owner accepted (L57).** The Salt is at 11.9%
  and 13.8%, and the Noon Hall at 14.7% and 18.4%, against 10.55%, at both strengths. The revise says the cause is in
  the figure prompts and "not the ground". My split of the band (picked, 1440x900, the same cover crop and Sobel as
  `measure.py`):

  | Fight | Band | Interiors | Outline rings | Ground and furniture | Figure area of the band |
  |---|---|---|---|---|---|
  | Fell | 9.9% | 2.9 | 1.5 | 5.5 | 9% |
  | Salt | 11.9% | 4.2 | 2.0 | 5.7 | 12% |
  | Noon Hall | 14.7% | 5.8 | 3.5 | 5.4 | 16% |

  The ground and furniture take over half the line on every fight. The Noon Hall stands three figures. The busiest
  pictures are the people: Wren's interior edges are 46%, Stowe's 50% and Keld's 39%. The probe kept "the paper's
  grain and small gouge marks showing through them" and "soft and a little chalky", and it pulled Stowe from his
  hatched model sheet. So the sentence the revise blames was never tested by dropping it. *Fix:* pull Wren and Stowe
  (two to four `codex_image.py` calls) with the grain and gouge clause dropped, and once from a plain prompt without
  the sheet. Then cut the block joints and the furniture in the band. Remeasure with `measure_screens.py`.
- **F3 (3). The step further cannot be told from the pick.** Per screen, against as picked: mean ΔE 0.6 to 2.5 and
  mean chroma up 0.6 to 2.5. Only 2 to 9% of pixels move by more than 10. On the Salt the step lowers the hue count
  from 4.42 to 3.86, because it concentrates cyan at 57%, and it moves the Fell's lead from blue to emerald. LN16 (5)
  offers this in place of a third treatment, so the owner's one choice of strength is no real choice. *Fix:* land
  the step on the screen. Print the grounds in their place's strong ink, as R2's other reading. Pull Wren and one
  figure a place without the chalky sentence, and measure.
- **F4 (2). The Salt's hue pass rests on the placeholder card row.** Without the row (a box over the cards; the
  method reproduces the whole-screen numbers exactly), the Salt holds 3.73 hues as picked and 3.13 further, under
  3.83. The Fell holds 4.31 and 4.69, and the Noon Hall 3.94 and 4.30. The accepted screens hold theirs without
  their cards (3.81 to 5.90). The row is T3's (LN16 (4)), so the Salt's place does not hold the line itself.
  *Fix:* measure every fight with the row out as well, and give the Salt's figure band a second strong ink (the
  sea-green crust or the madder salt-iron) until it passes without the row.
- **F5 (1). Wren's health disagrees on two screens.** The HUD says 38/50, but her bar says 31/50 on the Salt and
  42/50 on the Noon Hall. *Fix:* one number in `screens.py`.

## By eye

I opened all five picked screens at 1440x900, the Fell and Salt further, the Noon Hall at 1024x768, a tabletop
screen, and close crops of the Fell's wall and the run's tunnel. Each place now differs at a glance: night blue with
green light, pale cyan salt, and white with violet corners. That is a real gain on round 1's one-hue screens. The
figures keep their outlines; the measure agrees (at most 1.8% lost). Four things the measures do not say:

- The walls read as tile more than as carved blocks: the grid is visible, but the faces are nearly flat.
- The caged sun reads at first glance as a gunsight: a circle crossed by two lines over gold rings.
- The run's tunnel reads as soft grey pools of light more than as blocks taken out.
- Keld still holds a spanner on the home screen. The packet's tongs clause is still untested.

## What I ran

- `python3 style/synthesis/scripts/keep.py --check`: "final/print matches the table".
- `pnpm yard art check art-runs/yard-delve/final/print --game delve --refs docs/yard/delve/style/references.json
  --parts hue,vibrancy,busyness`: PASS, exit 0. Red plus orange 1.2%, chroma 28.3, strong colour 72.2%, busiest
  plate 3.6% against 6.6%.
- `pnpm yard check --stage T6 --game delve --runs <scratchpad>`: both checks fail with "examined 0". The trunk
  holds no `references/delve.json`.
- `node .../refs.mts --out <scratchpad>`: byte-identical to `docs/yard/delve/style/references.json`.
- `python3 art-runs/yard-delve/plants/partial-read/test_partial_read.py`: exit 1, as meant today.
- `pnpm yard stop 1 --game delve --runs <scratchpad copy>`: a 4.9 MB page with 15 figures. The first caption says
  that two treatments were made and both are cool.
- Probes in my scratchpad, each using `measure.py`'s own functions: hue spread with the card row out, on delve's
  fights and the three accepted screens; ΔE from picked to further; the figures' bands against the ground's; the
  band's edges split by region; every kept figure's interior edges. My whole-screen numbers match `screens.md`.
- I scanned the probe's prompts for the banned words. I searched the new files for home-directory paths and found
  none. I checked the new names and drawn parts against "Belongs to one game".

The lane's tree is as I found it.

## Late notes

LN1 to LN16, as the file stood at my last read.

| Row | Status | How |
|---|---|---|
| LN1 | taken | Held: answered, with the `keep.py` stand-in. |
| LN2 | taken | Held: partly. The staging and the row remain, both T3's (R4). |
| LN3 | not mine | It is T3's mechanic. The style adds no rule. |
| LN4 | taken | Held: answered, with LN16 (1)'s caveat. Checked against "Belongs to one game". |
| LN5 | taken | Held: answered for delve's pose plan. |
| LN6 | not mine | It is T1's research. |
| LN7 | taken | The new names and the block marks are checked against the list. |
| LN8 | not mine | It is T2's story. |
| LN9 | taken | Held: answered. Every screen's red plus orange and near-black was reread. The probe prompts were scanned. |
| LN10 | not mine | It is T3's. Cited only for the row left to a bench. |
| LN11 | not mine | It is T1's. |
| LN12 | taken | Held: answered. Identifiers searched; two docstrings name the title. |
| LN13 | not mine | It is T2's. |
| LN14 | not mine | It is T2's. Its lights and built things are cited for R6. |
| LN15 | taken | Held: answered as ruled by LN16 (5). |
| LN16 | taken | Held ruling by ruling: (1) partly, (2) answered with R1 and F4, (3) measured but failing (F2), (4) partly (R4), (5) partly (F3), (6) answered except F1. |

## Done, and open

**Done.** I held the result against 21 rows. I reran the kept style's art check, the gate, the references build,
the plant test and the stop page. I made five probes with the art check's own measure. I listed seven readings for
the owner and five findings for a fixer.

**Open, worst first:**

1. The gate blocks on `T1-art-poses` (F1) and fails "examined 0" until the harness records
   `references/delve.json` (`T6-refs`).
2. The Salt and the Noon Hall fights are over the busy line (F2).
3. The step further is near invisible (F3), and the screens' chroma is half the accepted screens' (R2).
4. The Salt's hue pass rests on the placeholder row (F4).
5. L139 is contradicted at the judgment seats (`T6-strongest`). The harness asks `T6-partial`, `T6-screens`,
   `T6-finals`, `T6-poses`, `T6-plant` and `T6-outline` are still open.
6. Keld's tongs are untested. The 1024x768 busy readings are scaled up by the measure.
