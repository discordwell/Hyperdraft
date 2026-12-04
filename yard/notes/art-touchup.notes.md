# Style B pulp touch-up: four plates on new bands, Walk It Off, relic Calling Card

Run: 2026-12-03. Goal: fewer repeats in the pulp set. Four plates move off the navy band (Ashworth oxblood, Big Sal
teal, Ragman's cart bottle green, Fulton peacock blue), Walk It Off gets a new ground and view, relic Calling Card
recast. Paths owned: yard/tools/art/** (scenes.ts, subjects, tests), docs/yard/noir/style/packet-B.md,
art-runs/yard-noir/** (not style/), this file. Not touched: yard/packages/**.

## Plan
1. Read packet B, the redo notes, the tools; baseline tests.
2. Edit scenes.ts + packet B table (bands, legs/shoes test, neighbour ground test), cards.json walk_it_off,
   relics.json calling_card. Tests.
3. `pnpm art:catalog B`; jobs.json should differ only in the six keys.
4. Move the six current raws to rejected/B with log lines; batch -j 3 on the six; matte the relic.
5. Look at each new image full size and at game size; stage plates; up to 3 tries, recast once.
6. qa/B verdicts, generated.json; `pnpm art:finals B`; contact sheets; look; commit.

## Progress
- Baseline: art tests 62/62. Bands measured on the old plates (scratchpad bandmeasure.py, band = 45-80% of height):
  navy family hue 270-302 on 12 plates; Fulton #012E50 hue 272 (peacock #0B5A6E is hue 231; the teal plates 194-207).
- Colours: oxblood #721C22 (new band, hue 26, browner than wine #6A1E33; ΔE 24.3 from Augie's #4A2822 shoes, the
  tightest pair), Big Sal teal #145A55, Ragman's cart bottle #1D5A34, Fulton peacock #0B5A6E kept, its family
  "blue" -> "blue-green" and the scene names peacock blue, never navy. All four of the maintainer's colours pass; none changed.
- Walk It Off: bottle green (G). Spread check (pulp_briefs.py's tables predate the redo's amendments, so a scratch
  check_current.py runs its checks on subjects/*.json): before and after, the same 6 pre-existing problems (redo
  wordings: follow_the_trail 'orange', violet x2, grifter C x3, bluff on cream, telegraphed on yellow), none new;
  cards per ground max 15 of a fifth 22.2; detective cards per ground max 3.
- Calling Card relic: a small white card on a round silver salver (press_card is already a card in a hatband).
- scenes.ts, packet B (palette, table, dated touch-up paragraph), cards.json, relics.json edited. Tests 62/62.
  Mutation: oxblood at #5E1A1E fails the legs test on Augie's shoes (ΔE 16.5); restored.
- `pnpm art:catalog B`: jobs.json differs from before in exactly the six keys' prompts; sheets.json identical.
- Six current raws moved to rejected/B with log lines (ashworth a2, big_sal a1, ragman a2, fulton a1, walk_it_off a2,
  calling_card a1 + matte). catalog/B/touchup1.json: 6 jobs.
- 20:33:46Z touchup1 started (batch -j 3, 6 jobs, log catalog/B/touchup1.log)
- touchup1 done 20:35:35Z (1:49): 6 ok, 0 failed. relic matted (matte_gate.py jobs.json: only calling_card's entry
  changed; real alpha, RGBA, components 1, edge_px 1). Looks (scratchpad look.py: plates at 1280 with the case's
  pair and with Butler, Ragpicker, Yard Bull; card in the 2:1 window at 138 and 276 beside Dutch Courage; relic on the
  paper tile at 128/64 beside Blank Check and Press Card):
  - PASS ashworth_study: band #3F070A hue 25 (oxblood), teal wall, window, gilt mirror, bookcases right; fireplace dark
    red marble at the band's value, not pale. Detective slot behind-heads p95 158 (old 72): the window's light patch
    meets the band's top beside his hat, not behind his face. Every figure reads, Augie's shoes on the red carpet too.
  - PASS big_sals_back_office: band #002E31 hue 205 (deep teal), nothing red in it; plum wall, shark, safe, desk, hat
    stand kept. Weakest: the shark's plaque comes down to ~39%, behind Big Sal's hat crown (unlit wood; he reads).
  - PASS fulton_street_at_dawn: band #013543 hue 232 (peacock #0B5A6E is 231; old band 272), clearly unlike the Flats'
    navy (282); yellow dawn, sun, wire, lit storeys, shutters, newsstand kept; shadow line level at ~41%.
  - PASS relic/calling_card: a round silver salver with a beaded rim and a blank white card, corner folded; reads at
    64 px apart from Blank Check (yellow slip) and Press Card (hat); partial alpha 0.6% (edge only), no halo.
  - REJECT the_ragmans_cart_act1 (try 1): band bottle green hue 159, Ragpicker and Yard Bull read; but the heap is lit
    to 51% in the detective's column (passed a2: 46%) and the cart starts at 18% of the width. Same wording, try 2.
  - REJECT walk_it_off (try 1): back view on green reads apart from Dutch Courage, but buttons, brass button and red
    tie show on his back; hat at 15-35% of a 3:2 canvas. Recast (the one recast): what a back view shows and hides,
    hat at mid-height. Catalog: only walk_it_off's prompt changed. Spread check: the same 6 old problems.
- 20:39:00Z touchup2 started (2 jobs)
- 20:41:30Z touchup2 done (1:03): 2 ok. Ragman's cart try 2 PASS (band #012413 hue 157, behind_heads_p95 71 vs 233 and the passed a2's 223); walk_it_off try 2 (recast) PASS: plain coat back, collar up, hat crooked, taped hand at the neck; departure: tape on the right-sleeve hand. qa/B verdicts written (before_touchup + touchup history); generated.json: 268 ok/pass, made_in_touchup 6, touchup calls 8 ok 0 failed.
- `pnpm art:finals B`: 268 finals; against a sha256 snapshot of final/B only the six changed (manifest.json identical,
  raining = packet B's four). Contact sheets (scripts/sheets.py, frames.py) rebuilt: backgrounds, cards, cards_2x,
  relics, chars (the Butler and Big Sal stand on the changed plates there), battle_dawn and battle_back_office changed;
  busts, panels, battle_court and battle_roofs_rain byte-identical (the scripts are deterministic). Looked at
  backgrounds.png and cards.png: the four plates and Walk It Off are in, every other cell as before; relics.png shows
  Calling Card on the tile beside Blank Check.

## Result
- Six images changed, all passed by my look: Ashworth's study on oxblood red #721C22 (new band), Big Sal's office on
  deep teal #145A55, the Ragman's cart on bottle green #1D5A34, Fulton Street on peacock blue #0B5A6E (painted at hue
  232 now, navy 272 before), Walk It Off on bottle green from behind, relic Calling Card a white card on a silver salver.
- Generated 8 images in 2 batches (touchup1: 6, 1:49; touchup2: 2, 1:03), 0 failed calls. Tries: the Ragman's cart 2
  (same wording), Walk It Off 2 (one recast), the other four 1. Set aside in rejected/B with log lines: the six passed
  originals and the two first tries.
- Departure kept: Walk It Off's taped hand is the right-sleeve one (the sheet tapes the left); the model raised the
  near-right arm in both back views and the side does not read at hand size.
- Bands after (table and measured agree): navy 8 (Prussian 4, indigo 4; was 12), teal 5, green 6 (bottle 5, sea 1),
  plum 4 (plum 3, bruised 1), red 3 (wine 2, oxblood 1), peacock 1.
- Tests 62/62 (tools/art), `pnpm typecheck` exit 0. art-runs (not in git): catalog/B touchup{1,2}.{json,log,time,err},
  build_generated.py (reads touchup<N>.log), generated.json, matte_report.json, qa/B places/cards-3/relics-1 (each
  touched entry keeps before_touchup and a touchup history), final/B, review/act1-art-B sheets.
