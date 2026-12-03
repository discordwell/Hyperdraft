# Style B pulp: the catalog on the pulp palette, and the 16 model sheets

Run: 2026-12-03. Paths owned: yard/tools/art/** (not subjects/), docs/yard/noir/style/packet-B.md,
art-runs/yard-noir/** (not style/**, not final/B-standin/, nothing of C), this notes file.

## Plan
1. Set the orange run's images aside (raw, matte, rejected, review, catalog logs) as B-orange.
2. packet-B.md: blocks.md's pulp blocks word for word, the four rulings written in, a dated section quoting the owner.
3. Catalog: pulp prompts for every kind; recast from cast.md; ground and band per scene (Acts 2, 3 extended);
   `raining` on cast.md's four; raining stage line; Act 3's low light pale.
4. Tests: legs and shoes against every band a character can stand on (dE76 >= 20); pulp words; rain only when raining.
5. Read ten prompts of each kind; fix what misleads.
6. 16 sheets: catalog, batch -j 3, judge each and all 16 together, hue.py red+orange share; at most 4 attempts each.

## Progress
- No batch running (pgrep empty). Moved raw/B, matte/B, rejected/B, review/B to <dir>/B-orange; catalog/B's logs,
  pilot lists, full.json, generated.json, matte_report.json and review/ to catalog/B-orange (copies of the old
  jobs.json and sheets.json kept there too). qa/B did not exist. New empty raw/B, matte/B, rejected/B.
  catalog/B keeps its two helper scripts (matte_gate.py, build_generated.py).
- 11:00-11:16Z packet-B.md rewritten as pulp: dated owner section, the four rulings, Act 3's pale light; blocks checked by
  script against blocks.md (8 of 8 word for word, stage lines with ruling 2's phrase only). Tables: Grounds and bands
  (27 plates), Legs and shoes (16 sheet characters). Character colours from cast.md (Augie golden tan per ruling 1;
  Pickpocket jade green leaning blue; Mack and Peacoat "lighter than any night shadow"; Chorister's cassock seafoam,
  since plum on Crown Hill's bruised-plum band measured dE 0). "detective idle" pose words (the probe's ready stance).
- Code: packets.ts (stage by act and weather, raining picture closing, Act 3 raining throws), scenes.ts (Band type,
  ground + band per scene, rain on the four, pale light everywhere, darkBelow names the band), jobs.ts (weather on
  plates, Augie's idle from the packet, a note for any card brief naming no ground). Another run rewrote
  subjects/*.json for pulp meanwhile (every card brief now names its ground), so a card-ground table I first wrote
  was dropped as dead code.
- Tests 48/48, tsc clean. Legs check proved by mutation: the plum cassock on Crown Hill fails with dE 0.0.
- Mistake caught: a Python edit turned a regex's \b into backspace characters in jobs.ts; fixed, grep finds none.
- `pnpm art:catalog B`: 268 jobs + 16 sheets, all drawn (nothing on disk), briefs 111/111 and 56/56.
- 17:17:47Z sheets batch 1 started: codex_image.py batch catalog/B/sheets.json -j 3 (16 jobs), log catalog/B/sheets1.log
- 17:25:57Z sheets batch 2 started (5 jobs: augie, butler, mack, mugger, yard_bull; lines amended), log catalog/B/sheets2.log
- 17:22:35Z batch 1 done: 16 ok, 0 failed, 37-57 s wall each. Verdicts (each read full size):
  - APPROVED attempt 1: big_sal (camel coat nearly cream as a cape, wine three-piece, slate tie, gold chain and rings,
    pearl-grey fedora; shoes came wine, line says black), chorister (Act 3 stipple; bone surplice over a seafoam cassock
    hiding the feet, mauve hymnal with ochre edges, singing; hymnal at the chest, not "high"), goon, jungle_buzzard
    (1774x887), nightbird (cigarette high left, clutch low right, fox stole, grey cloche), peacoat (cobalt open, dark
    round buttons, laughing), pickpocket (jade coat leaning blue, not olive; reach and watch, other hand in pocket),
    professor (dusty violet gown with holes, black mortarboard, yellow tassel, pointer raised), ragman (fifty coats,
    ledger chained left, hook pole right), ragpicker (denim coat, sack above the head; trousers came taupe, line says
    light grey), sewer_rat (2172x724). All face as asked; three views at one scale; no floor or text.
  - REJECTED (rejected/B/log.md): augie (amber-ochre coat, hue 31 sat 0.78, against ruling 1), butler (navy coat,
    green waistcoat), mack and mugger (prop in the right hand in all views, line said left), mugger and yard_bull
    (teal and sea green read as one family with the Pickpocket's jade, and they share Fulton, Ninth, the corner and
    the paddy wagon).
  - Set (review/B/sheets1/sheets.png, hue.py --key auto): red 10.0% + orange 15.4% = 25.4% (old orange sheets 60.2%
    measured the same way here; covers 34%). hue.py counts flesh and cream in orange.
- Amended lines (packet B): Augie's coat "the pale tawny colour of a lion's hide, soft rather than bright, plainly a
  colour and plainly not yellow, mustard or orange"; Butler "true black, never navy or blue" with each white piece
  named; Mack and Mugger name no hand; Mugger crimson; Yard Bull a true black oilskin. New Main column in Legs and
  shoes, and a test that enemies one case stages together differ in Main (proved: Mugger "green" fails on Fulton,
  Ninth and the corner). Tests 50/50.
- 17:29:43Z batch 2 done (5 ok). APPROVED attempt 2: butler (true black tailcoat, white front, waistcoat and bow tie, grey striped trousers, gloves, tray), mack (razor low in one hand, consistent in all views), mugger (crimson jacket, mustard cap, pipe overhead in one hand), yard_bull (true black oilskin, Prussian cap, brass lantern left with pale glass, club right). augie a2 set aside (rejected/B/log.md); batch 3: augie attempt 3, log catalog/B/sheets3.log
- batch 3: augie attempt 3 APPROVED (coat a soft golden tan, median #BA793D, HSV saturation 0.67 against 0.74 and 0.78
  before; tape left, brass button top of the right-front row, dark horn below, crushed brown fedora with a cream band,
  red tie, dove-grey suit, oxblood shoes, stoop; three views facing right). a2 superseded, in rejected/B.
## Result
- 16 of 16 sheets approved in art-runs/yard-noir/raw/B/sheet.<id>.png; 22 generations (16 + 5 + 1), 0 failed calls.
  Attempts: augie 3, butler 2, mack 2, mugger 2, yard_bull 2, the other 11 one each. 16 of 16 sidecars carry the
  catalog's current prompt. Contact sheet: art-runs/yard-noir/review/B/sheets/sheets.png; hue: review/B/sheets/hue.json.
- Set measure (hue.py --key auto, mean over the 16): red 11.7% + orange 15.8% = 27.4% (the orange run's sheets 60.2%,
  re-measured here the same way; covers 34%). hue.py counts flesh, cream and tan in orange, and most of the blues and
  greens on a sheet's grey key read as muted (C* under 20), so the cool bands are undercounted (azure 2.6%).
- By eye as a set: tan, wine and cream, black and white, white and seafoam, white and grey, blue-grey with a red
  blanket, slate blue, crimson, red, cobalt, jade green, violet, patchwork, denim, grey, black: no two enemies a case
  stages together share a family (now a test), and the detective's tan is nobody else's.
- Known small departures, not blocking: Big Sal's shoes came wine (line: black); the Ragpicker's trousers taupe
  (line: light grey); the Chorister's hymnal at the chest (story: "high"); the Yard Bull's cap carries a small brass
  badge; Mack's razor and the Mugger's pipe are in the right hand in all views (lines name no hand).
- Tests 50/50; pnpm typecheck exit 0.

# Style B pulp pilot (prove the prompts on every kind before the full batch)

Run: 2026-12-03, from about 11:35 local. Paths owned: yard/tools/art/** (subjects/ only to fix a failing brief),
docs/yard/noir/style/packet-B.md, art-runs/yard-noir/** (not style/**, not final/B-standin/, nothing of C), this file.
Raw in raw/B, mattes in matte/B (review.py), rejects to rejected/B with a log line.

## Progress
- Step 1: `pnpm art:catalog B` -> 268 jobs + 16 sheets (all generated); jobs.json identical to the one on disk; card
  briefs 111/111 and relic 56/56, each verbatim in its prompt (script: 0 missing; relic prompts carry no ground sentence).
- Brief fixes (subjects/cards.json, before any image): three briefs still named the cast's pre-sheet colours: jab's yard
  bull "long sea-green oilskin slicker" -> "long black oilskin slicker"; rough_up's mugger "short teal wool jacket" ->
  "short crimson wool jacket"; gumshoe's pickpocket "light bottle-green overcoat" -> "light jade-green overcoat"
  (packet B Character colours). Catalog rerun; tests 50/50.
- Pilot 1 (catalog/B/pilot1.json, 32 filtered from jobs.json): char augie idle, boot (attack), hurt (hit); goon idle +
  attack; mugger idle + hit; chorister idle + attack (Act 3); ragman attack1 (boss); bust augie, rosa; plates the_roofs
  (raining, cobalt), closing_time_at_the_anchor (chrome yellow), wine_cellar (cream, wine band), district lantern_row
  (Act 2, rose-magenta, wine band), crown_hill (Act 3, lilac), narrows (sea green); panel ending; cards rough_up (Y,
  Attack), shot_of_rye (C, drink), telegraphed (R, Attack), jab (R, Attack, fixed brief), bad_temper (K, Habit),
  crime_scene (T), haymaker (P, Attack), mean_drunk (M, Habit), snoop (G); relics little_black_book, rap_sheet,
  lamp_pin, mouthguard.
- 17:36Z pilot 1 started (batch -j 3, log catalog/B/pilot1.log)
- 17:45:53Z pilot 1 done: 32 ok, 0 failed, 13 of 13 transparent calls RGBA, 35-70 s wall each.
- Pilot 1 verdicts (each looked at full size; sprites matted and stood on all six plates by review.py; cards at 300 and
  138 px in the 3:1 window; relics at 64 and 48 px and large on grey; four screens composed with the probe's compose.py
  through catalog/B/compose_pilot.py, which writes only to review/B/<run>/):
  - PASS char augie idle (fists up, taped left, brass top button, golden tan coat as the sheet), boot (bare right fist
    forward, taped left at the jaw), hurt (doubled over, taped hand on the stomach, other on the knee, grimace, hat on);
    goon idle (fists on hips) and attack (big punch to screen-left); mugger idle (crimson jacket, mustard cap, pipe
    high) and hit (head back, eyes shut, mouth open, arm flung out); chorister idle (hymnal at the chest, singing);
    ragman attack1 (hooked pole swung to screen-left, ledger chained left). All real alpha, 1 component, edge_px 1,
    facing as asked. Weakest: chorister attack holds the hymnal low and forward (the end of a downswing, not a club
    raised); the detective's coat is cut in angular facets, as on his approved sheet.
  - PASS bust augie (faces right, button, tie, stubble), rosa (dark auburn waves, emerald beaded dress, white apron,
    towel on the shoulder; the cut touches the canvas bottom, margins 16 px).
  - PASS plates the_roofs (raining: painted streaks, wet floor with long reflections, cobalt sky, a plain indigo parapet
    across the band), closing_time_at_the_anchor (chrome yellow wall, bottle-green band, anchor focal, counter and
    chairs low and dark), lantern_row (Act 2: rose-magenta sky, wine band; the marquee's lit underside ends just above
    the detective's hat and its lit pillar stands left of him: weakest pass), crown_hill (Act 3: lilac, chartreuse
    stone, plum band, blank clock face), narrows (sea-green sky, teal band, crane focal, door dark in the band).
    Every figure kept its outline on every plate, legs and shoes included. review.py's behind_heads_p95 reads 171-202
    on the anchor, narrows and crown_hill because their band starts at 42-44%, so rows 38-42% are lit ground; by eye
    no lamp, window or lit wall is behind a head.
  - PASS panel ending (a hand slides a manila file between red, blue and green spines under a brass lamp; led by
    orange 32%, the named manila).
  - PASS cards telegraphed (the sailor came in a white sailor's cap: the brief names none), jab (black slicker,
    Prussian cap, taped fist on the chin), bad_temper (three holes, lath inside, the wall is the peacock ground),
    crime_scene (chalk figure on teal boards, crushed hat), haymaker (goon's head snaps, spit not blood, Prussian),
    mean_drunk (plum), snoop (bottle green, taped hand on the brick; a flat cut and strip of ground below the figure,
    outside the 3:1 window).
  - PASS relics little_black_book, rap_sheet (smudged lines, nothing legible), lamp_pin (reads as a brass lamp with a
    red flame), mouthguard (red rubber, tooth marks); all read at 64 and 48 px.
  - FAIL bg wine_cellar, card rough_up, card shot_of_rye (reasons in rejected/B/log.md).
- Screens (review/B/pilot1/battle_*.png; hue.py): anchor leads yellow 24% (orange 16), C* 38.6; roofs (raining,
  code rain over the plate as the client lays it) azure 19%, C* 39.6; lantern red 17% (orange 13), C* 37.4; crown
  rose 27%, C* 30.4. Lightest 3% #F3EDDA to #F6EFDB (L* 94, C* 10-12) on all four; the probe's three: azure, emerald,
  yellow, C* 27.9-33.7. Plates alone: wine_cellar led by orange 30% (fail), panel ending 32% (named manila).
- Round 2 changes: scenes.ts wine cellar (bulb with a clear, cool white light; bottle-green door mid-stage with its foot
  above the band; no stain; wine press); a paperCream() helper for all five cream grounds (wine cellar, the Cut,
  Sorkin's vault, the Gray Homburg, the Ragman's cart): "a pale cream like fresh paper: ..., never peach or apricot";
  packet B's table row for the wine cellar. Briefs rough_up (two taped and bare fists from the left edge, cut at the
  wrists; mustard cap) and shot_of_rye (no hand; green glass bottle). Tests: briefs dress a cast member in its sheet's
  colour (fails on the three stale briefs at HEAD); cream grounds as paper and no lantern light (fails on HEAD's
  scenes). 52/52, tsc clean.
- Pilot 2 (catalog/B/pilot2.json, 7): wine_cellar, district cut (the cream kind, and a second Act 2 plate), rough_up,
  shot_of_rye, and three of the brief writer's least sure not yet seen: canvass (door on chrome yellow), elementary
  (white chalk on cream), night_shift (lantern flame on teal).
- 17:52:06Z pilot 2 started (batch -j 3, log catalog/B/pilot2.log)
- 17:54:03Z pilot 2 done: 7 ok, 0 failed.
- Pilot 2 verdicts:
  - PASS bg wine_cellar v2 (pale cream vault under a caged white bulb, bottle-green door mid-stage above the band, stair
    and racks dark wine, press far right, casks far left; calm). hue.py says orange 28% leads, but hue.py counts every
    pixel under L* 20 as black, and the wine band is L* 16: at any lightness (catalog/B/hue_any_l.py) it is red 62%,
    orange 32%, the same split as attempt 1 (67/31). What changed is the vault: attempt 1's upper 36% median C* 41 at
    hue angle 59 (apricot), attempt 2's C* 23 at 83 (cream, like the probe's kept cream card, C* 21 at 78). The
    orange share is the shaded cream, which hue.py files under orange (as the sheets run noted for flesh and tan).
  - PASS cards rough_up v2 (two fists from the left edge, the left taped; mugger crimson with the mustard cap, which
    reads darker than the lemon ground; pipe falling. The sleeves came navy with white cuffs, the model's default
    man's sleeve), shot_of_rye v2 (green bottle, amber rye, scarred red-brown bar on cream; reads strong, no hand),
    canvass (door on its chain painted teal, not yellow; wary woman's eye; knuckles raised), elementary (the chalk
    burst reads grey-white on cream at 300 and 138 px; the tassel came teal and the mortarboard navy-black: the
    brief names only "black mortarboard"), night_shift (flat white flame, no glow; grey coat on teal).
  - WEAK, amended: bg district cut (cream sky held: upper 36% median C* 28 at 95, no peach; but the lit timber
    cross-brace came down to 45-50% and runs behind every head; figures still read). Round 3 for the Cut only.
- Pilot 3 (catalog/B/pilot3.json, 1): district cut with the amended scene.
- 17:56:46Z pilot 3 started
- 17:57:42Z pilot 3 done: 1 ok.
- Pilot 3 verdict: PASS bg district cut v2 (cream sky held, L* 91 C* 28 at hue angle 88; the far wall of the trench is a
  plain unlit indigo across the band; derrick, masts and the union hall above it; every figure reads). hue.py: orange
  27% (the lit timber derrick, which the scene names) with the indigo band under L* 20; at any lightness blue 58%.
- Set judgement (review/B/final/battle_*.png, the hand now with rye v2 and rough_up v2): anchor yellow 24% C* 38.6,
  roofs azure 19% C* 39.7, lantern red 18% C* 37.4 (the three screens: three leading hues, none orange, C* >= 28,
  lightest 3% L* 94 C* 10-12); cellar orange 30% by hue.py / red 49% at any lightness, C* 26.8 (a cream ground is low
  chroma by nature); cut C* 31.1; crown rose 21% C* 30.5; narrows cyan 22% C* 24.0. Narrows is the weakest by eye
  too: beside the probe's court its sea green and teal read duller (plate C* 22.4; sky #026A54 C* 32, band #003C3B
  L* 22 C* 18). Passed, flagged for the full batch's first look.
- Pilot 4 (catalog/B/pilot4.json, 2): the other plates the paperCream change touches and the stopped run's vault that
  never passed: sorkins_vault (cream loft, teal band, round vault door mid-stage), the_gray_homburg (cream warehouse,
  indigo band).
- 18:00:33Z pilot 4 started
- 18:01:31Z pilot 4 done
- Pilot 4 verdicts (2 ok, 0 failed; review/B/pilot4_stage/):
  - PASS bg sorkins_vault (the stopped run's vault that never passed): cream loft, empty coats high, the round steel
    door mid-stage with its upper half lit above the band and its lower half teal in the band; the first enemy's slot
    overlaps only the hinge edge; every figure reads. C* 19.2: its teal band measures muted (C* < 20), as the band's
    own hex does (#145A55 is C* about 21).
  - PASS bg the_gray_homburg: cream warehouse wall and trusses (upper 36% L* 85 C* 31 at 87, no peach), indigo crate
    stack dark in the band, the lit open crate high at the right; calm. Any lightness: azure 67%, orange 28%.

## Result
- 42 generations of 38 subjects (pilot 1: 32, pilot 2: 7, pilot 3: 1, pilot 4: 2), 0 failed calls, 13 of 13
  transparent calls RGBA, mattes all real alpha, 1 component, edge_px 1. 34 passed as first made, 4 on their second
  attempt (wine_cellar, the Cut, rough_up, shot_of_rye); their first attempts are in rejected/B with log lines.
  38 approved images in raw/B (sprites and relics matted in matte/B); every sidecar's prompt equals jobs.json's
  (script check), and jobs.json now lists 38 generated, 230 still to make.
- Fix rounds used: plates 2 (wine cellar and every cream ground; the Cut), cards 1 (rough_up, shot_of_rye, after the
  brief fixes made before any image), sprites, busts, panels and relics 0.
- Changed: subjects/cards.json (jab, rough_up, gumshoe to the sheets' colours; rough_up's hands; shot_of_rye without
  a hand), scenes.ts (wine cellar; paperCream for the five cream grounds; the Cut), catalog.test.ts (two tests, each
  proven to fail on HEAD's data), packet-B.md (wine cellar row; a dated "pulp pilot" paragraph). Tests 52/52, tsc 0.
- Ready for the full batch. Hold back nothing. Look first in the full batch at: the teal-band plates (narrows plate
  C* 22.4, screen 24.0; sorkins_vault 19.2; the school and the pier not yet seen), lantern_row's marquee underside at
  hat height, the Chorister's attack and hit (the attack holds the hymnal low, not raised), cards that show only the
  detective's hands (sleeves come navy) and cards whose cast member's cap or tassel the brief leaves unnamed (the
  Peacoat came in a white sailor's cap, the Professor's tassel teal).

# Style B pulp finals: `pnpm art:finals B` into final/B, contact sheets, the switch for the client

Run: 2026-12-03, from about 13:55 local. Paths owned: yard/tools/art/** (only to fix the finals command, with a
test), art-runs/yard-noir/final/B/, art-runs/yard-noir/review/act1-art-B/, this notes file.
Inputs: raw/B 268 approved images (qa/B 268 of 268 pass; rejected after regeneration: none), matte/B 127 mattes.

## Plan
1. `pnpm art:finals B` -> final/B; look at a sample of each kind; fix the command with a test if a pose jumps,
   floats or is cut. Bytes per kind and overall.
2. `pnpm art:catalog B`: every approved key real; manifest raining scenes = packet B's.
3. Sheets in review/act1-art-B: cards at hand size, relics 64/128, poses on a baseline over a real plate, plates
   with three sprites in the band, busts in a row, four composed battle frames (one raining); look; hue.py.
4. What the client's maintainer does to switch from B-standin to final/B. Commit tracked paths.

## Progress
- 13:56-13:58 local: `pnpm art:finals B` -> final/B: 268 finals in 121 s, all WebP (no sprite's alpha changed), mattes
  127 from matte/B, 0 made; Act 1 missing 0. 25.11 MB: card 111 13.70 MB, bgCase 22 3.02, char 55 3.45, relic 56
  1.92, bust 16 1.69, bgDistrict 5 0.74, panel 3 0.59. Raining in the manifest: the_roofs, a_truck_off_pier_nine_act1,
  two_drunks_swinging_act1, the_paddy_wagon_act1 = packet B's four. Warnings: 62 cards not 3:1 (kept whole, known);
  relic/field_glasses touches its raw canvas's bottom edge (to look at).
- Sheets script review/act1-art-B/scripts/sheets.py (+ content.ts -> content.json). chars.png looked at row by row:
  every pose on the feet line (none floats or sinks), none cut, no flip. Size jumps: augie lens drawn ~1.34x the idle
  (hat brim 195 px vs 145), ragpicker attack ~0.79 (head, sack), jungle_buzzard attack ~0.78 (head, feet).
  SIFT similarity fit pose vs idle (scratch posescale.py, 15 RANSAC seeds): lens 1.342 (24 inliers), ragpicker attack
  0.784 (41), buzzard attack 0.779 (34); next largest reliable: pickpocket attack 1.12, mack 0.89, mugger 0.89,
  chorister 0.90, big_sal 0.92, peacoat 0.92 (within a lunge's foreshortening; not corrected).
- Fix: finals.ts DRAWN_SCALE per style (ratio, raw sha256 prefix, why); layoutCharacter divides a pose's scale by its
  ratio; an entry whose raw image changed is skipped with a warning; finals.py `drawn` measures ratios on a finals dir.
- Tests: 5 new in finals.test.ts (a drawn pose divided by its ratio, feet on baseline and anchor, a property; the idle
  refuses a ratio; every DRAWN_SCALE entry names a real non-idle pose with raw, ratio >= 15% off and a reason; the
  command on painted images draws a half-scale pose at the idle's size; a stale raw hash leaves it and warns; entries
  for an idle, the Debtor or a bust throw). Mutation (ignore the ratio): 2 fail. 62/62, tsc -p tools/art clean.
- ~14:09-14:11 `pnpm art:finals B` again: 268 finals, no warning but field_glasses' (it reads whole on the paper tile:
  the binoculars' round bottoms are intact, margins even). `finals.py drawn` on the new finals: ragpicker attack
  1.006 (47 inliers), buzzard attack 0.994 (40); lens fit unstable (0.92, range 0.91-1.01, 22 inliers) but by eye the
  hat brims now match (110 px both). char 55 files 3.47 MB; total 25.13 MB.
- `pnpm art:catalog B`: sheets.json identical; jobs.json differs only in status generated -> real on all 268 (counted
  per key); qa/B's 268 approved keys = 268 real. Manifest raining = packet B's table's four (script check); the 5 cases
  staged on the Flats and bg/act/1-3 dry.
- 14:13:28 someone's sync-art (a client dev/build/e2e run, not me) copied final/B into packages/client/public/art/B:
  status.json source art-runs/yard-noir/final/B, 268 real, manifest identical to final/B's. sync-art prefers final/B
  over final/B-standin as soon as final/B holds an image.
- Sheets (review/act1-art-B): chars.png, backgrounds.png, cards.png (+ cards_2x.png), relics.png, busts.png,
  panels.png; battle_court, battle_roofs_rain (raining), battle_dawn, battle_back_office (scripts/frames.py imports
  B3's compose.py with -B, writes nothing into style/). All looked at.
- Set reading: navy bands on 12 of 27 plates (hue 270-302, L* 9-19: Flats, Ashworth, Big Sal, Fulton (peacock blue
  came out navy), coal cellar, Shell Game, Tar Street, Gray Homburg, Paddy Wagon, Ragman's Cart, Roofs, the Cut), 17 of
  32 case backgrounds with the Flats' staged five; Dutch Courage and Walk It Off look alike at hand size (red ground,
  the detective three-quarter in tan, hand at the face); Blank Check and Calling Card are near-blank cream paper that
  fades into the paper tile at 64 px; the Ragman (canvas 0.50 of the stage height wide) at 0.92 overlaps the 0.77 slot;
  black Butler and Yard Bull hold their outline on navy and teal bands by white shirt-front, face and lantern only.
- hue.py over all 268 finals (per-image mean): red 11.7, orange 24.3, yellow 3.9, lime 0.5, green 0.6, emerald 3.5,
  cyan 4.5, azure 3.7, blue 0.2, violet 0.0, magenta 0.4, rose 1.7; saturated 55.0, muted 9.6, neutral 12.0, black
  22.4, white 1.0; C* 31.7. Led by orange 118 (busts 15/16, chars 33/55, cards 40/111, relics 23/56, plates 6/27):
  hue.py files flesh, tan, wood, brass and cream in orange. At any lightness (bands no longer black): plates azure
  19.1, blue 10.5, emerald 10.8, red 10.2, orange 9.1, rose 9.1; whole set red+orange 38.9. Frames vs probe screens:
  court C* 30.5 (probe 27.9), dawn 36.9 (33.7), rain 39.5 (alley rain 28.2).

## Result
- final/B: 268 finals (every approved key; nothing rejected: none left) + manifest.json, all WebP, 25.13 MB.
- Fix: finals.ts DRAWN_SCALE (augie lens 1.34, ragpicker attack 0.79, jungle_buzzard attack 0.78), finals.py
  `drawn`, 5 tests. 62/62.
- Switch for the client's maintainer: nothing to change in code. sync-art.ts takes YARD_ART_OUT, else
  art-runs/yard-noir/final/B whenever it holds an image, else final/B-standin; `pnpm client:art` (and every
  `dev`/`build`) copies the finals and manifest into public/art/B and writes status.json. It already ran at 14:13:28.
  To pin the stand-ins for a test: YARD_ART_OUT=<repo>/art-runs/yard-noir/final/B-standin. No client test compares
  against stand-in pixels; e2e/skins.spec.ts writes photos to shots/skin-b/, which now show the finals: look again.
