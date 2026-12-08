# Style B pulp top-up 4: contact frames and falls, the last own skins, six cards, the districts to the bottom, story v2

Run: 2026-12-07 (from about 18:30 local). Goal: paint what the game still lacks while the owner's image plan lasts (to
2026-12-12), in the task's order, so what matters most exists if the run is cut: (1) the motion study's poses
(yard-anim notes/motion-design.md §4.12), (2) the six enemies with no painting of their own, (3) six cards with no
picture, (4) the five district plates painted to the bottom edge (notes/art-hub-asks.md §1), (5) story v2's pictures
(docs/yard/noir/story-v2/art-list.md). Method: top-up 2 and 3's and art-acts' notes. Paths owned: yard/tools/art/**,
docs/yard/noir/style/packet-B.md (tables only), art-runs/yard-noir/** except final/B-frozen-*, final/B-standin and
review/, this file. Read only: yard/packages, every other worktree. Image calls: codex_image.py batch -j 3, one batch
at a time on the machine (pgrep before each).

## Plan
1. Read the method notes, packet B, BRIEF 5.1/5.14/5.16, the motion study, the hub asks, story v2's art list and
   people, the newest content (yard-join content-noir). Baseline tests.
2. Tool: a module for this run's figures and poses (contact frames, Augie's guard and stagger, the two falls, the
   own skins), rows and jobs for them; cards' briefs; the district repaints; story v2's rows (panels, figures, people,
   busts, plate, pieces).
3. Batches in the task's order; looks alone and in place, overlay on the idle; redo with reasons.
4. Finals, hue, contact sheets per item (contact/topup-4/), tests, commit.

## Progress
- Baseline: art tests 94/94. No notes file before this run.

## Decisions
- Pose names, as the existing ones are named: `contact` (the frame where the blow lands; the attack painting stays the
  raise), `defeat` for the two falls (the name of the frame a boss falls in at the kill), and Augie's `guard` and
  `stagger` (single words, as boot, lens, hurt, force are).
- The poses live in skins.ts EXTRA_POSES (Act 1 enemies from their model sheets, acts.ts figures from their idles, as each
  one's other poses were painted) and rows.ts EXTRA_AUGIE_POSES; rows.ts adds a row per pose after every other row,
  facing as that character's rows face. Benny's contact is his pistol-whip landing: he carries no baton.
- Benny Lusk: content's `benny_lusk` is drawn from `char.benny` (yard-join client ART_OF), and `char.benny` was painted as
  Benny Lusk himself (art-acts, from his bust). A recurring person keeps one face, so no second painting; his own skin
  exists, and the contact frame is `char/benny/contact`.
- The Runner and the Debtor: skins.ts OWN_SKINS, painted as an acts.ts figure is (idle first, the rest from it); rows.ts
  drops their rows' parent (the Pickpocket's, the Mugger's) as it does a background's with a picture of its own. The
  Runner wears story v2's patched livery coat in wine red, not its dull green: he shares Sorkin's back room with the
  Pickpocket's jade green (packet B: one colour family per case). The Debtor is a fourth yard man, unlike the seven cast
  figures and the Mugger: grey beard, mulberry cardigan, pockets turned out, the debt tag the first catalog gave him.
- Hale's Shadow: acts.ts, Act 3 boss (content's role: the client asks five poses): Hale's outline stretched a fifth taller,
  plum-black, the sash's edge wine and the carnation white, leaning from the ankles; painted from words, not Hale's idle.
- The old sandhog and the trapped sandhog are people (content PersonDef), so one painting each, no attack or hit. The
  old sandhog takes story v2's old miner's look (the same man renamed there), facing right as content stands him at 0.07
  with the detective at 0.16 turned to him; the trapped sandhog is one of the four men under the fall, at the floor at
  0.72, facing the detective at 0.52 (the plate's own fall shows another's arm high in the earth).
- Districts (art-hub-asks §1): painted again from their pictures (scenes.ts repaint, rejected/B a1 or a2), the street
  level in the band's shade to the bottom edge, a calm floor strip 0.70-0.88; the Narrows rains (the ask: "Rain only on
  the Narrows"), packet B's table says so; its prose ("no district plate rains") is the packet's, not mine to change, and
  is now behind the ask.

## Images
- t4a (00:48:07Z-00:52:10Z, 4:03): 11 ok. Matte: every one real alpha, 1 component, edge_px 1.
  - PASS alone (looks/topup4/alone/item1_*.png): Hale's gavel at the end of its swing at shoulder height ahead, scowling
    (his purple coat, sash and carnation); the Yard Bull's club out low ahead, lantern kept; the Flatfoot's nightstick
    out at shoulder height, envelope kept; Benny's revolver swung down and forward, chevrons, gold tooth; the Captain's
    blank board down low ahead; the Sandhog's pick driven low; the Bootlegger's arm out empty, crate on his hip; Big Sal
    on his knees, the camel coat fallen behind, his hat on the floor; the Peacoat on one knee, fist down, cap fallen;
    Augie's guard (forearms up by the brim) and stagger (one knee, hand flat, taped hand at his middle).
  - Overlay on the idle (looks/topup4/overlay/item1_*.png): feet on the baseline (bottom within 1 px), anchors shared;
    Augie's canvas stays 737x815 (his poses' files unchanged); five canvases grow to take the reach (the Yard Bull 663 to
    780 wide, the Peacoat 835 to 969), every pose re-laid on the new one.
  - Drawn scale (finals.py drawn on these poses, looks/topup4/drawn_item1.jsonl): Hale's contact 0.79 (12 inliers) and
    the Captain's 1.26 (12): head crops at canvas scale (overlay/heads_scale*.png) show the same head size, so no
    DRAWN_SCALE entry (the eye over a thin fit, as art-acts ruled); the rest within 15%; the falls and the stagger by eye.
  - In place at 1440 (looks/topup4/in_place/i1_grid.png): every weapon forward toward the detective, the falls beside
    their standing figures, guard and stagger read at game size.
- t4b (00:52:26Z-00:56:58Z, 4:32): 16 ok: item 2's idles and people, item 3's cards, item 4's plates.
  - PASS the Runner (patched wine coat, rope belt, satchel of slips, bare-headed, eyes left), the Debtor (grey beard,
    black cap, mulberry cardigan, pockets out, the tag), Hale's Shadow (L* median 16 against Hale's 26 and the Guest's
    18: the Tenants' plum-black; Hale's outline, tails, wine sash, white carnation), the old sandhog (walrus moustache,
    black cap, tin cup over the drum, coffee pot, facing right).
  - REJECT the trapped sandhog a1: his head at the right end and his face up to screen-right (amendments.json pose).
  - PASS the six cards (looks/topup4/alone/item3_cards.png).
  - Districts (looks/topup4/alone/item4_districts.png; flatness.py, edge share by tenth of the height, 0.5 to 0.8):
    Flats 6/4/5 to 6/6/11 (stoops, cobbles), Narrows 1/1/1 to 8/7/6 (bays, morgue door, bollards, rope, rain, wet
    planks), Lantern Row 1/1/3 to 5/3/6 (shopfronts, awning, barber's pole, setts), the Cut 4/3/2 to 6/5/4 (shores, a
    ladder, a plank walk): PASS, each top kept. REJECT Crown Hill a2: balustrade and flagstones at 0.70 to 1.0, but the
    old flat plum band kept from 0.44 to 0.70 (0.5 and 1.5%) under the hard seam: the band now holds the buildings' feet.
