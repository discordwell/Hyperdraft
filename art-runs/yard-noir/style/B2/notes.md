# B2: style B made less busy (quiet and poster treatments)

Goal: keep B's vibrancy (hot chrome-yellow/orange light against ultramarine/violet shadow, no black, no grey) and lose its busyness. Owner, 2026-12-03: "I love the vibrancy of B I just wish it weren't so busy". This probe decides the prompt blocks for the ~270-image run.

Start: 2026-12-03T13:45:32Z.

## What is busy in B's battle_act1 (looked at full size)
- Brush texture at full strength everywhere; every brick drawn; painted rain streaks; steam; crates, bins, fire escape, ship + crane, awning, pipe, door, bulb.
- B's stage line puts "detail at the left and right edges", and the mock stands the figures exactly there: the detective in front of crates and the lamp's yellow cone, the hoodlums in front of the hottest red-orange brick and the lit door. Warm figures on warm ground.
- The mock adds its own busyness in code: 420 rain streaks over the whole frame, rippled wet reflections under each figure, a ragged painted strip behind the hand.
- Interface: scribbled gouache texture on every panel, starbursts (cost, energy, attack intent, current case step, card backs), tilted case bar and ribbons, offset-shadow lettering.

## Plan
1. blocks.py builds quiet/poster prompts from B's blocks (character blocks, poses, frame and reference sentences imported from B's own blocks.py, so they are word for word). Quiet and poster share their scene text; they differ only in the style block. B differs from both in scene text, stage line and style block.
2. Pilot: alley in quiet, poster, and B's own style block with the quiet scene (separates "fewer things" from "calmer paint").
3. Stage 1: sheets, backgrounds, rye, flask. Stage 2: poses and haymaker (they need the sheets).
4. Calm composition: same layout and sprite scales as B's mock.py, flat interface, no code rain, no rippled reflection.
5. measure.py, review folder.

## Log
- 13:47:11Z pilot batch start (5 jobs)
- 13:48:48Z pilot done: 5 ok, 0 failed, 96.8 s wall for the batch.
  - quiet alley: one focal area (lamp, lit upper-left wall, floor pool), walls as flat planes, crane at the alley end, band behind the figures dark violet. Kept.
  - poster alley: same layout with hard-edged flat shapes, gable roofs and chimneys. Kept.
  - diagnostic, B's own style block over the quiet scene and stage: brushwork and drawn bricks and cobbles stay, but the clutter is gone. B's brush is not by itself the problem; the clutter and the warm wall behind the figures are most of it.
  - poster detective sheet: plaster on his right cheek in 3/3 views, watch right wrist 3/3, brown hat with dark band. Kept.
  - quiet detective sheet: REJECT r1, front view puts the plaster on his left cheek (mirrored); 3/4 and profile correct. Hat also drifted to orange-tan. Regenerate (1 of 2).
  - Blocks unchanged after the pilot.
- 13:49:53Z stage1 batch start (9 to make, 3 skip)
- 13:53:40Z stage1 done: 9 made, 0 failed, 157 s wall.
  - quiet detective sheet: REJECT r2, front view shows a plaster on both cheeks (B's own sheet failed the same way twice). Regenerate (2 of 2, last).
  - quiet hoodlum sheet: pipe left hand, bandage right, swollen left ear, cap, braces, stripes. Kept.
  - poster hoodlum sheet: same features kept; the pipe came back brown and bent like an elbow fitting (the block's "no grey anywhere" against the appearance block's "dull grey lead pipe"). Not a fault; noted.
- 13:52:54Z quiet detective sheet attempt 3 start
- 13:57:30Z quiet detective sheet attempt 3: no doubled plaster; 3/4 and profile carry one white plaster on the right cheek, watch right wrist 3/3. The front view shows no distinct white plaster, only warm lit planes on both cheeks. Kept (last allowed attempt); poses use the 3/4 view, which is right. Hair greying at the temples is barely visible.
  - offices: both are one window, a slanted shape of hot light, a hanging teal lamp, a shelf; bare floor. Calm, but an empty room: my scene text said "no desk, no chairs", which applies to both treatments. Kept.
  - rye cards: one glass against two or three flat colour shapes in both. Kept.
  - flasks: both came back brass-orange, not pewter. Cause: the core's "no grey anywhere" plus the hot key. REJECT r1 both (wrong material). Added GREY_METAL to the object closing only (blocks.py), so no other block changes. Regenerate (1 of 2).
  - poster hoodlum's pipe is brown for the same reason; recorded, not regenerated (the sheet and poses must share one block).
- 13:54:19Z flask regen + stage2 batch start (2 + 8 jobs)
- 13:58:36Z flask regen (2) + stage2 (8) done, 0 failed, all transparent calls RGBA
- 13:59Z sprites matted: 8 of 8 real alpha, 1 piece each, fringe 1 to 3 px (quiet flask 3; B's own sprites were 2 to 3).
  - identity by eye on 3x head crops: quiet and poster detective idle keep the plaster on the right cheek and the watch on the right wrist; both hoodlums keep the pipe in the left hand, bandage on the right fist, slate cap, braces, stripes; poster ear is a clear cauliflower, quiet's is swollen but plainer. Poster pipe is brown and bent, as on its sheet.
  - flasks r2 (with GREY_METAL): pewter blue-violet with a cream highlight, dent and hinged cap read at 64 px in both. Kept.
  - haymaker cards: both keep the watch on the punching wrist and the flat cap; background two or three flat shapes.
- 14:00Z screens composed (compose.py), measured (measure.py, controls 5/5 pass). Numbers in mock/numbers.json.
  - edge share: B shown 21.8%, B calm UI 19.2% (code rain kept: 19.6%), quiet 9.3%, poster 9.3%. Interface is ~a fifth of the drop; the art is the rest.
  - backgrounds alone: B alley 15.1%, B paint on the quiet scene 4.2%, quiet alley 0.9%, poster alley 1.3%. Most of the alley's busyness was its contents and layout, not the brush.
  - chroma C*: B screens 40.5, quiet 56.7, poster 57.6. Vibrancy went up.
  - figure-ground lost-edge share: B 15-19%; quiet 0-10% (detective 9.8%: the lamp's lit wall comes down behind his head and shoulders); poster 0-3%.
  - sprite interior edges at 400 px: B 35-40%, quiet 22-30%, poster 21-28%. Figures calmed least: folds became many hard facets.
  - noise floor: three sheets from one prompt spread 7.5-8.9% (B) and 6.0-6.5% (quiet).
- 14:03Z review folder built: art-runs/yard-noir/review/b-quiet/index.html (41 images, 6.0 MB, no broken images; 390 px phone viewport has no sideways scroll, checked in Playwright). blocks.md written for both; all 20 kept sidecar prompts equal the job prompts and appear in blocks.md.

## Totals
- 25 images generated: 20 kept (10 per treatment), 1 test alley (B's paint on the quiet scene), 4 regenerations (quiet detective sheet twice: plaster mirrored, then doubled; both flasks once: brass instead of pewter). 0 failed calls; 10 of 10 transparent calls RGBA.
- Generation 13:47:11Z to 13:58:02Z (about 11 min including review between batches; 1265 s of session time at 3 at once, mean 50.6 s per image). Whole run 13:45:32Z to about 14:05Z.

## Recommendation
Quiet. Same busyness and colour as poster by the numbers, but it still reads as painted gouache; poster reads as modern flat vector art and drifted materials more. Fixes before the full run: keep the hot light out of the figure band (band in fractions or code), move the grey-metal sentence into the core, let scenes hold 3 to 5 things above the band, and expect small asymmetric details to need retries.

# Round 2: treatment "cleared" (coordinator, 2026-12-03)
B's own paint, each picture cleared out. Paint changes only: broad unhurried strokes, texture strongest in the light; grey-metal sentence in the core. Backgrounds: one light source, one focal thing, 3 to 5 named things above or beside the figure band, band given as fractions. Figures: large cloth shapes, clean face and hands. New checks: a third background (rooftop) and a second enemy (the nightbird: adult woman, cloche, fox stole, faces screen-left).
- 14:07Z found while planning: the game's stage (client stage/app.ts fitPlate, layout/encounter.ts) cover-fits a plate into a 1440x424 stage, so a 16:9 plate shows only rows 24% to 76%, and figures stand from about 32% (heads) to 66% (feet) of the plate. The mock shows the whole plate with figures at 40% to 82%. Probe uses the mock's fractions (the screens compare in mock layout); the full run needs the client's. Will preview the cleared plates in the client crop too.
- 14:09:14Z cleared stage1 batch start (8 jobs: 3 sheets, alley, office, rooftop, rye, flask)
- 14:11:50Z cleared stage1 done: 8 ok, 0 failed (batch about 2.5 min).
  - alley: lamp + lit brick in the top third, fire escape upper right, crane and liner funnel at the alley end, band dark violet, one warm streak on the floor in the middle. Kept.
  - office: window and slanted light across the upper wall, steel safe upper right (cool lilac-grey, the grey-metal sentence held), coat stand at the far left edge, desk with lamp in the middle in shadow. The safe's lower edge comes down to about 41%, just into the band. Kept.
  - rooftop: moon upper left with hot clouds, water tower lit, two chimneys, parapet across the band. The moon's reflection on the harbour sits at 39% to 43% on the left, at the band's top edge, near where the detective's head will be. Kept; check in the composite.
  - hoodlum sheet: pipe left, bandage right, cauliflower ear, cap, braces, stripes; the pipe came back bent (an elbow fitting) and steel grey. Kept.
  - nightbird sheet: adult, plum cloche, russet fox stole, red belted coat, cigarette in her right hand and clutch in her left in 3/3 views, facing screen-left. Kept.
  - rye: one glass, close, B's paint, two areas behind. Kept.
  - detective sheet: REJECT r1, front view has a plaster on both cheeks (fifth front-view plaster fault across B, quiet and cleared). Regenerate (1 of 2).
- 14:12:07Z cleared detective sheet attempt 2 start
- 14:14:15Z detective sheet r2 accepted (one plaster on the right cheek in 3/3 views, watch right 3/3, greying temples). Hoodlum idle/attack and nightbird idle made in the same batch (4 ok). Stage2 rest start: detective idle, haymaker.
- 14:15:51Z detective idle, haymaker made (2 ok). Mattes: 4 of 4 real alpha, 1 piece, fringe 2 to 3. REJECT hoodlum idle r1: pipe in his right hand and bandage on his left (swapped). Regenerate (1 of 2).
- 14:17:03Z hoodlum idle r2: pipe on his left shoulder in his left hand, bandage right, ear; matte real, 1 piece, fringe 2. Kept. Detective idle: plaster right cheek, watch right wrist. Nightbird idle: cigarette right hand, clutch left, faces screen-left. Kept.
- 14:18Z composed cleared (alley), cleared_office and cleared_rooftop (nightbird in both); measured (controls pass); client-stage previews in cleared/measure/client_stage_*.png; review rebuilt (63 images, 9.6 MB, phone 390 px no sideways scroll, 0 broken); cleared/blocks.md written (13 kept prompts match their sidecars; Act 3 blocks written, not generated).

## Round 2 results
- Band rule held 3 of 3 in the mock layout: band edge pixels 0.2% / 0.4% / 0.75% (B 15.8%), band L* 12.7 / 12.1 / 11.5 (B 34.8), light behind heads 0% / 0% / 2.3% (rooftop: the harbour's moon reflection beside the detective's hat).
- Screens: edge pixels cleared 12.3% / 12.0% / 10.7% vs B 21.8% and quiet 9.3%; in the figure band 10.5% / 9.8% / 9.9% vs B 23.8% and quiet 10.2%. Chroma 41.8 / 41.0 / 41.3 vs B 40.5 (B's colour kept; quiet and poster pushed it to 57).
- Figures: enemies lose 0 to 6% of their outline; the detective loses 8.5 to 14.9%, all in his lower legs (navy trousers on the dark band). B lost 15 to 19%, around heads and coats.
- Still busy: the detective's coat (interior edges 32.8% at 400 px, B 35.5%): "texture where the hot light falls" plus a lit tan coat keeps the coat textured; hoodlum 27%, nightbird 23%. Lit brick and the rooftop sky carry heavy strokes, above the band as asked. Haymaker card 34.7% at 300 px (B 44.6%, quiet 29.9%).
- Flask: lilac-grey pewter body, but its lit side glows orange; the grey-metal sentence held only partly.
- Client stage: with mock fractions, feet land on the wall (no floor shows), the lit wall sits behind the detective's head in the alley and office, and the nightbird stands on the desk. The full run needs the client's fractions or a different plate fit.
- Round 2 images: 15 generated (13 kept, 2 regenerated: detective sheet r1 doubled plaster, hoodlum idle r1 swapped hands), 0 failed, 800 s session time; generation 14:09 to 14:17Z.
