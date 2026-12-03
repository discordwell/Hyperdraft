# Client stage for style B (whole-picture stage, rain, poses)

Run: 2026-12-03. Paths: yard/packages/client/** (skin files only for what the stage needs). Notes: this file.

## Plan
1. Art source: sync-art from final/B, else final/B-standin, status.json says which; copy manifest.json; no mirroring
   of real art; a wrong-way stand-in is drawn in code; code drawings stay for every key with no file.
2. Whole-picture stage at 1440x900, 1280x720, 1024x768: picture behind everything, heads 0.40, feet 0.82, detective
   0.17, enemies 0.62/0.77/0.92 (+ slots for 4-6), hand over the bottom edge; heights/anchors from the manifest;
   backings for everything that sat on flat ink; WCAG contrast vs the worst background.
3. Rain layer (Pixi) for manifest `raining` backgrounds; reduced motion still; DOM fallback; < 2 ms/frame with 6.
4. Poses: catalog vs client vs manifest.
5. Look at normal, six rats, elite, boss, guided cellar, raining at 3 sizes vs composed screens; typecheck, unit,
   build, full e2e on its own port.

## Log
- Read README, client README, sync-art, resolve, catalog, layout, stage app/actors/rig/plate/scene, finals.ts,
  review.py, B2/B3 compose. B3/mock exists (battle_alley_rain/dry, court, dawn): newer palette, case band without
  "THE CASE", B's pennant and burst recoloured. Colours here follow B3 where the stage needs one (rain = warm
  white light, B3 RAIN_RGB 236,232,220).
- Layout budget (measured from the tables): the figure is 0.42 x 0.5628 x W tall (340 px at 1440, 302 at 1280,
  242 at 1024). Run bar + case band + lane + figure + plates + hand must fit the height. At 1440x900 with the picture
  top at 0 the feet land at 664 and the cards start at 676, so the plates (68 px) cannot go under the feet; above
  the heads they do not fit at 1024 (80 px between band and heads). Decision below.
- Decision (layout): picture = screen width at 941/1672, top = min(0, feet - 0.82 h) where feet is as low as the
  plates allow above the hand's slot numbers. Crop: 0 at 1024x768, 87 px (10.7%) at 1440x900, 99 px (13.7%) at
  1280x720 (design 1280x768). Plates under the feet; lane under the case band, over the heads; Scene plaque in the
  gap between Augie's reach and the first slot; in-play rail and margin notes keep the left margin (16..216 at
  1440), so a shown panel overlaps Augie's back by ~30 px. Bottom band starts at the hand's slot numbers.
- Slots 4-6: centres evenly from 0.48 to 0.92 (spacing 0.147/0.11/0.088 W). Overlap rule is pairwise (rowFit):
  the enemies' row shrinks as one until no neighbours overlap by more than a fifth of the narrower; a width-vs-slot
  rule failed the test because a rat's reach is lopsided (189 px ahead of its feet, 53 behind, at 1440).
- Ceiling: enemies are capped so a one-line bubble never covers a face (Big Sal 1.2 -> 1.06 at 1440, 1.14 at 1024;
  Peacoat 1.5 likewise). Cause: the 148 px case band; a slimmer band (as in the composed screens) lifts the cap.
- Built: sync-art (final/B else final/B-standin, status.source, manifest copied, folder converges), resolver
  without mirror (wrong-way character stand-in -> drawn; non-figure stand-ins have no facing), manifest placement
  in actors (canvas, anchor, baseline, spritePxPerUnit), `turned` removed (fled enemies back off unmirrored),
  whole-screen canvas (`backdrop`) + logical `stage` region, plate fit (drawn 1440x424 plates on their feet line),
  shade under the bottom band, rain layer (2 scrolled tiles + 9 splashes, add blend, clock-driven), DOM fallback
  with CSS rain, panels (`--panel`) behind title, left column, clip, IN PLAY, staged ghost; stage tokens in skin.
- First looks (1440/1280/1024: S1, six rats, boss, elite, guided, rain): figures on the floor line, plates under
  feet, nothing overlaps; probe frame max 0.1-1.5 ms.
- Contrast (WCAG, scratch contrast.py over all 22 B-standin backgrounds at 3 sizes, brightest 0.5% under each panel,
  shade and panel composited in sRGB): with panels, worst paper 12.26 (title over the_gray_homburg), worst act-1 spot
  6.36; without panels the title was 1.01, IN PLAY 1.13, left column 4.33 (fail), clip 11.4 and staged ghost 8.8
  (the shade alone carries them). Unit test: panel over pure white keeps paper >= 4.5 and each spot >= 3.
- Frame cost (M4 Max via Metal, 1440x900, six rats + rain via a scratch manifest): draw median 0.0 / p95 0.1 ms,
  whole tick (draw + render submit) median 0.2 / p95 0.3 ms, gl.finish after render p95 0.1 ms; rain off the same.
  Timer resolution 0.1 ms. Under SwiftShader (headless default) rain drops the page to ~11 fps (tick p95 15.9 ms):
  two full-screen add-blended tiles in software.
- Poses: client, catalog, manifest and jobs agree for every character (boss: attack1, attack2, defeat); the Debtor has
  no jobs by design (shows the Mugger). Director asks only idle/hit/hurt/defeat/attack/attack1/attack2 + Augie's 7.
- e2e fallout fixed: S4's plaque-touch check was one-sided (assumed the plaque right of the bubbles) -> both axes;
  S18 failed because the real panel/room9 is an empty room -> Strand's bust at the desk over it; selected card's
  controls covered the plates -> moved onto the card's foot. Rain bed: raining encounters play the "rain" ambience.
- Removed the rig's `fit` channel and `turned` (unused after rowFit / no mirroring).
- Full e2e (port 4571): 59 passed, 1 failed: the won run's driver clicked a card's left strip while the card under
  the resting pointer stood raised over it (the PLAY control now sits on the card's foot, so the pointer rests over
  the hand after a play). Driver now moves off the hand before pointing at a card (stated in drive.ts); act1.spec
  rerun: 4 passed (won run 5.8 min, death 5.0, every example incl. client-pier-nine with rain 9.8, census).
- Looked at S12 (enemy turn, hand bare): the picture's bottom edge showed as a hard line at 1440. Shade now reaches
  solid at the picture's edge (stage/shade.ts, regression test test/stage/shade.test.ts); fallback gradient keeps its
  colour in var(--stage-shade) via color-mix (a hex in markup tripped guided.test's /#\d/ check).
- Unit: 135 of 136 pass; the one failure is tools/art's in-progress story/packet change (catalog.test "builds a
  prompt": Augie's prompt no longer says "cupping a match"), not a client path.
- Final: full client e2e on ce82c072 (port 4574): 63 passed in 28.5 min. pnpm typecheck clean. Build ok.
