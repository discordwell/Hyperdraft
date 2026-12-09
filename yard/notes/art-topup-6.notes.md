# Style B pulp top-up 6: the third story's pictures (Her Mark)

Run: 2026-12-08 (00:45 to 01:15 local). Goal: paint the ten pictures the third story needs
(docs/yard/noir/story-v3/art-list.md, BUILD.md A8): three new (`panel.intro.stove`, `office.prop.blotter`, `relic.float`)
and seven repaints (`panel.intro.desk` from `panel.intro.four_dollars`, `panel.a1.pages`, `panel.a1.hill`,
`panel.a3.clerk`, `panel.a2.home`, `panel.end.court`, `panel.doorstep_home`). The four dollars leave every picture;
words on a picture are set by the client over a painted blank. Method: top-up 4's (notes/art-topup-4.notes.md). Paths
owned: yard/tools/art/**, art-runs/yard-noir/** except final/B-frozen-* (but the new B-frozen-story3), final/B-standin
and review/, this file. Image calls: codex_image.py batch -j 3, one batch at a time on the machine (pgrep before each).

## Plan
1. Read the list, BUILD A8, STORY, packet B, top-up 4 and 5's notes; look at every picture the list rules on. Baseline.
2. Tool: hub.ts (INTRO_SCENES gains `repaint`; `four_dollars` -> `desk`, `stairs` out, `stove` new; prop `dollars` ->
   `blotter`), scenes.ts (six panel repaints), relics.json (`four_dollars` -> `float`), rows.ts (the relic painted ahead
   of content, the retired relic row), hubspots.ts and hub.design.json (`four_dollars` -> `blotter`), tests.
3. Set the six panels' current raws aside (redo.py reject), `pnpm art:catalog B`, slice, one batch of ten.
4. Look alone and in place at game size; redo with reasons (three tries at most).
5. Finals, matte gate, hue, tests, the trunk's art check, contact sheet (contact/topup-6/), qa verdicts, generated.json,
   freeze final/B to B-frozen-story3, commit.

## Decisions
- **No model sheets.** No figure is new and no person's look changes (the list's ruling), so no sheet, palette or legs
  check. Every repaint passes its earlier picture last by path, as top-up 4's doorstep did.
- **The intro's repaint** (hub.ts `IntroScene.repaint`, dated): `from` is the earlier picture's raw, relative to the raw
  folder. The desk's is `panel.intro.four_dollars.png`, the retired key's raw, which stays where it was painted. Its
  reference sentence names Ida's portrait first and the earlier picture last.
- **A repaint that passes no people** (a1.pages) names its one reference "The reference image", not "The last"
  (jobs.ts castReference). No earlier prompt changes: before this run only the doorstep was a repaint, with a cast.
- **Retired, not deleted.** hub.ts drops `four_dollars` (now `desk`), `stairs` and the prop `dollars` (now `blotter`).
  The client row `relic/four_dollars` is in rows.ts `RETIRED`: the art's rows leave it out, so the finals neither paint
  it nor remove its file (finals.ts removes only a file a row names). The catalog names it among the skipped with why,
  so every client row is still accounted for (the client's catalog test). `relic/float` is painted ahead of content
  (rows.ts `EXTRA_RELICS`, from its brief), as EXTRA_CARDS are. The four old files stay in final/B and in
  B-frozen-story3: `panel.intro.four_dollars`, `panel.intro.stairs`, `office.prop.dollars`, `relic.four_dollars`.
- **The office spot** `four_dollars` is `blotter` in hubspots.ts and hub.design.json, same box (BUILD A8). The prop
  `blotter` keeps the bills' place (0.393, 0.705) and is drawn at height 0.06, a third taller than the bills' 0.045:
  at 0.045 the carbon was a 40 px white-and-lilac speck on the office at 1440 x 900; at 0.06 the lilac paper reads
  (looks/topup6/in_place/office_blotter_heights.png).
- **The Packet A panel words** (jobs.ts PANEL doorstep_home) no longer say "four dollars"; B's catalog is unchanged by it.

## Images
- Baseline: art tests 99/99 (`pnpm exec vitest run --config tools/art/vitest.config.ts`).
- Set aside (redo.py reject, rejected/B/log.md): panel.a1.pages.a1, a1.hill.a2, a3.clerk.a2, a2.home.a3, end.court.a1,
  doorstep_home.a3, each the picture its repaint is painted from.
- `pnpm art:catalog B`: jobs.json differs from jobs.before-topup6.json in the six repaints' prompts and refs, four keys
  out (relic/four_dollars, panel/intro/four_dollars, panel/intro/stairs, office/prop/dollars) and four in
  (relic/float, panel/intro/desk, panel/intro/stove, office/prop/blotter); sheets.json identical; order kept.
- t6a (06:47:45Z-06:52:01Z, 4:16): 10 ok, no failure, no usage limit. Looked at alone (looks/topup6/alone):
  - PASS `panel.intro.stove`: a printed form on a board on the stove's top, a lilac carbon edge under it, its middle
    plain cream; a dove-grey kid glove holds out a black fountain pen from the right, the other glove holds a grey
    homburg's brim at the top right; a bare, untaped hand in a dark blue tunic cuff with one brass button reaches from
    the left; no face; cream window light, plum wall, Prussian-blue stove. Weakest: the cuff lies at the left edge
    against the plum wall and the stove's edge, not across the form as the brief asked; it still reads as a uniform
    cuff by its lit blue edge and brass button at 820 px (alone/stove_cuff_crop.png).
  - PASS `panel.intro.desk`: the bills gone, a lilac-grey carbon folded in thirds lies opened flat in the handkerchief,
    no marks; hands, cuffs, knot, lamp and blotter as painted.
  - PASS `panel.a1.pages`: one stroke group per row at the left, a straight ruled line down each page right of its
    middle, a blank column beside every row; rows even; the curling marks kept.
  - PASS `panel.a1.hill`: his right hand in a dove-grey kid glove on the right side of the gilt frame at shoulder
    height, fingers spread, plainly a glove; the rest as painted.
  - PASS `panel.a3.clerk`: the carbon in the open handkerchief, the young woman's sleeve grey herringbone tweed; hands
    and forearms only; the rest as painted.
  - PASS `office.prop.blotter`: a white handkerchief with its knotted corners half undone, the carbon folded in thirds,
    one fold lifted. PASS `relic.float`: a thick roll of sage-green bills, a red rubber band; weakest: its open end is a
    loose coil, not a tight wad.
  - PASS `panel.a2.home` (the carbon on the open handkerchief across his palm), `panel.end.court` (held out across the
    rail on the open handkerchief, Dot's hand coming up), `panel.doorstep_home` (pressed into Ida's hands on the open
    handkerchief; weakest: small, about a tenth of the width, half under Dot's fingers, cooler in the morning light,
    but a folded paper: alone/doorstep_paper_crop.png).
- The carbon's colour (median of the paper): L* 65 to 72, a* 8 to 16, b* -8 to 0 in all six pictures that show it, the
  lilac-grey of panel.a3.carbon (L* 67, a* 16, b* -8).
- Matte (matte_gate.py on jobs.json): the blotter and the float real alpha, RGBA, 1 component, edge_px 1 (the packet's
  edge gate passes); the 18 edge-gate fails are the 18 of before (throws and falls in pieces).
- `pnpm art:finals B` (twice: after the batch, then after the prop's height): 544 finals. Against
  looks/topup6/final_B_before.sha: added office.prop.blotter, panel.intro.desk, panel.intro.stove, relic.float; changed
  the six repainted panels and manifest.json; none removed. Warnings as before (the card shapes, the field glasses,
  Augie's recover with no final).
- Manifest: only `hub["office/base"]` changed against B-frozen-topup4 outside `characters`: `hotspots.four_dollars` ->
  `hotspots.blotter` (same polygon), `props.dollars` -> `props.blotter` (at 0.393, 0.705, height 0.06), `arrivals.dollars`
  -> `arrivals.blotter` ("office/prop/blotter").
- In place at the client's sizes (looks/topup6/in_place; a panel is min(1100 px, 80% of the window) wide, so 820 at a
  1024 window and 1100 at 1440):
  - The intro's four in order (intro_four.png): city, desk, Dot, stove, each on its own ground; the stove reads small.
  - The words the client sets, in the painted blanks (catalog/B/topup6tools/bands.py, witness.py): the desk's carbon's
    middle third holds IDA PRUITT, HER X MARK / WITNESS A. SLOANE in two lines at 820 px; the stove's clean middle holds
    an X and WITNESS between the hands' shadows; "A. Sloane" in all 25 rows of the pages reads at 820 px.
  - The office at 1440 x 900 with the prop at its spot; the relic at 64 and 128 px beside the Retainer.
- Hue (hue_one.py, red+orange % saturated; looks/topup6/hue_new.txt, hue_before.txt): stove 9.9, desk 29.2 (33.8
  before: the bills gone), pages 31.3 (23.8: warmer paper), hill 1.0 (1.3), clerk 30.7 (30.5), blotter 0.6 (the bills'
  prop 40.2), float 13.5 (the old relic 4.6: the red band), a2.home 28.9 (29.1), court 27.1 (25.5), doorstep 29.8 (30.0).
- The trunk's art check (yard-new `pnpm yard art check --game four-dollars`, YARD_ART_RUNS here, YARD_ART_CACHE in
  scratch, read only; looks/topup6/art_check.out): PASS. Red+orange 24.8%, chroma 20.5, strong 34.8%, busyness 6.5% (0
  of 51 over), coverage 341 keys and 0 without a picture (the trunk's content still asks relic.four_dollars, whose file
  stays), consistency 234 figures 0 faults. yard-new's working tree unchanged.
- Tests: art 102/102 (99 at the base; 3 new: the list's ten pictures and their references, one carbon in every picture
  that shows it with only blanks for the client's words, the retired rows and the renamed spot), `tsc -p tools/art` 0,
  `pnpm typecheck` 0, client 284/284 (one failure on the way: the client's catalog test wants every client row in the
  art's jobs or skipped; a retired row is now skipped with why, not dropped).
- qa/B/topup6.json: 10 verdicts, all pass. generated.json rebuilt (build_generated.py reads t6 batches): 549 jobs, 548 ok
  and pass, 1 failed (Augie's recover, top-up 5); top-up 6 calls 10, all ok.
- Contact sheets (contact/topup-6/, catalog/B/topup6tools/contact.py): story_v3.png (each picture beside the one it
  replaces), in_place.png (the intro's four, the office, the set words, the witness column, the relic row).
- Frozen: final/B copied whole to final/B-frozen-story3 (none there before), 549 files, sha256 list equal to final/B's
  (looks/topup6/final_B_frozen_story3.sha).

## Result
- All ten delivered in final/B on their first painting, each passed alone and in place: `panel.intro.stove`,
  `panel.intro.desk`, `panel.a1.pages`, `panel.a1.hill`, `panel.a3.clerk`, `office.prop.blotter`, `relic.float`,
  `panel.a2.home`, `panel.end.court`, `panel.doorstep_home`. 10 image calls in one batch (t6a), none failed, no usage
  limit met. Nothing redone; nothing listed as not shipped.
- For the client, by key (files are keys with dots for slashes):
  - `panel/intro/stove` (new, 1672 x 941): the intro's fourth panel in place of `panel/intro/stairs`. Its words go in
    the form's clean middle, (0.431, 0.515, 0.173, 0.223) of the picture: an X in black ink, WITNESS below it.
  - `panel/intro/desk` (1672 x 941) replaces `panel/intro/four_dollars`. The carbon's middle third, between its folds,
    is (0.389, 0.616, 0.254, 0.128): IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. fits there in two lines;
    at 820 px the band is about 208 x 59 px.
  - `panel/a1.pages`: the witness column. Rows on the 1672 x 941 picture at y 65, 106, 142, 179, 220, 261, 300, 349,
    394, 439, 481, 525, 568, 607, 649, 687, 730 (left page; its ruled line runs from x 710 at y 45 to x 650 at y 775)
    and y 110, 144, 181, 220, 256, 293, 327, 365 (right page; its line at x 1170 to 1160); "A. Sloane" starts about
    16 px right of the line (catalog/B/topup6tools/witness.py).
  - `panel/a1.hill`, `panel/a3.clerk`, `panel/a2.home`, `panel/end.court`, `panel/doorstep_home`: same keys and sizes,
    new pictures.
  - `office/prop/blotter` replaces `office/prop/dollars`: final 773 x 512 (PROP_ASPECT 773 / 512); manifest
    `hub["office/base"].props.blotter` = { at: [0.393, 0.705], height: 0.06 }, `arrivals.blotter` =
    "office/prop/blotter", `hotspots.blotter` = the old `four_dollars` polygon. `props.dollars`, `arrivals.dollars` and
    `hotspots.four_dollars` are gone from the manifest.
  - `relic/float` (512 x 512) replaces `relic/four_dollars`.
  - Retired, files kept in final/B: `panel.intro.four_dollars`, `panel.intro.stairs`, `office.prop.dollars`,
    `relic.four_dollars`. The client's catalog.gen.ts (`pnpm client:art`, not this run's path) needs the new keys
    once content renames the relic and the office thing.
