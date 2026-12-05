# Style B pulp top-up 2: the cases' and the screen's asks

Run: 2026-12-04 (from about 22:00 local). Goal: paint what the written cases and the redrawn combat screen asked for,
to the finished set's standard and by its pipeline, so it drops into the game, and write the picture facts the screen
asked for into the manifest. Asks: yard-core2 `yard/notes/art-topup-2.md`, yard-screen
`yard/notes/screen-art-asks.md` items 1 to 4. Paths owned: yard/tools/art/**, docs/yard/noir/style/packet-B.md
(tables only), art-runs/yard-noir/** except final/B-frozen-1205 and review/, this file. Read only: yard/packages, the
yard-core2 and yard-screen worktrees. Image calls: codex_image.py batch -j 3, one batch at a time.

## Plan
1. Read top-up 1's notes, packet B, BRIEF 5.1, both ask lists, the tools; dump yard-core2's staging (every case's
   places, ways, people, waiting figures). Baseline tests.
2. Tool: art-ahead rows for what this worktree's content does not list yet (card/sneaky_pete, the new people, Augie's
   left-facing poses), bust rows for the voices, the plate repaints as reference-passing jobs, stage cuts (occluders
   and ways, each pinned to its plate's raw sha) written by the finals into the manifest, the rat's height and anchor.
3. `pnpm art:catalog B`; jobs.json differs only by the new keys; batch; matte.
4. Look at each alone and in place; redo with a recorded reason.
5. Measure occluders and ways on every staged plate, draw them back; finals; contact sheets; hue; commit.

## Decisions
- This worktree's content (read only) has none of the written cases' additions, so the art paints ahead of it as top-up
  1 did (rows.ts): `card/sneaky_pete` (EXTRA_CARDS, its brief in subjects/cards.json), the seven new people
  (people.ts), Augie's left-facing poses (EXTRA_AUGIE_POSES), and busts for people the client has none for.
- The voices get a bust each (people.ts `bust: "first"`, the figure painted from it): the screen draws a speaker's face
  from `bust.<id>` (yard-screen shared/ui/Face.tsx PersonFace), so the bust is what lets a line show a face; the
  `person.<id>` figure asked for is painted from it, so a later staging can stand them in the picture. The housekeeper
  is a voice (Ashworth Study's opening line), so she is painted too. Two people who also speak a line and have no bust
  get one: the landlady (her figure came first in top-up 1, so her bust is painted from it, `bust: "fromFigure"`) and
  the drifter. The driver says nothing, so no bust.
- Left-facing poses: the screen asked for `boot.left` for Down the stairs, but content (yard-core2 and yard-screen)
  stages Down the stairs as a `force` step, so `force.left` is painted as well; `boot.left` is painted as asked
  (no step uses it today). Every left pose names his near taped left hand, the brass button on the far side and the
  light still at the upper left.
- Sneaky Pete shows the Jungle Buzzard (whose drink it is) chest-up holding out the bottle, with his sheet passed:
  the cases' sentence ("a grimy hand in fingerless gloves holds out a bottle") is nearly Rotgut's brief (a grimy hand
  in a fingerless glove holding up a tin cup, deep teal), and two cards alike at hand size is a fault the touch-up
  fixed twice; the fire's warm light is dropped (packet B: the light is never orange).
- The two plates are painted again from their earlier pictures, passed by path (scenes.ts `repaint`, jobs.ts
  REPAINT_REFERENCE); `redo.py reject` set the old raws aside first, to rejected/B/<stem>.a1.png, with the reason in
  rejected/B/log.md: restoring that file to raw/B undoes the change.

## Progress
- Baseline: art tests 68/68.
- Tool: rows.ts (art-ahead busts, cards, left poses), people.ts (seven people, `bust`), jobs.ts (busts for art
  people, from the figure for the landlady; a person drawn from an art bust; left-pose words with LEFT_LIGHT; art
  cards from their brief; plate repaints), scenes.ts (`repaint` and the two scenes rewritten), packet B Legs and
  shoes (seven rows), amendments.json (Sneaky Pete passes sheet.jungle_buzzard). Tests 70/70 (2 new).
- `pnpm art:catalog B`: jobs.json differs from before (jobs.before-topup2.json) in exactly 18 new keys and the two
  repainted plates' prompt and refs; sheets.json identical.
- topup4 (04:25:08Z-04:29:29Z, 4:21): 13 ok, 1 failed: char/augie/boot.left refused by moderation ("violence",
  request 34e85535-a8e6-41f8-b484-bce4de1d192f); the same prompt passed on its retry in topup5.
- Matte (matte_gate.py jobs.json): every new sprite real alpha, components 1, edge_px 1 (fringe 2 or 3, the known
  gouache ring; packet B gates on edge_px).
- Looks, alone (looks/topup2/alone) and in place (looks/topup2/*):
  - PASS the seven busts: landlady (hair net, sage print, apron, hand at collar: her figure's face), drifter (green
    cap, wet grey greatcoat, stubble), desk sergeant (navy cap with a silver badge, grey walrus moustache, pale blue
    shirtsleeves, chevrons, braces, pencil at the ear), brakeman (hickory cap, oil-brown jacket, striped overalls),
    motorman (grey cap and uniform, clipped moustache, changer strap), super (bald, undershirt, braces, scared),
    housekeeper (iron-grey bun, high white collar, keys; weakest: the black dress came out navy-black, as the
    Butler's first tailcoat did). In the screen's face disc (PersonFace's crop) at 56 and 112 px every face reads
    and none is another's (looks/topup2/face_chips.png).
  - PASS lips.left, force.left, boot.left: taped left hand near, brass button on the far edge, face lit from the upper
    left, the likeness of the other nine; at game size beside their right-facing twins the hats stand level and the
    heads match (looks/topup2/augie_left_in_place.png). finals.py drawn cannot fit a figure turned the other way (4
    inliers); drawn_left.py (the final flipped for the measurement only) gives lips.left 1.01-1.02, boot.left
    0.95-1.01, force.left 1.04 against the idle: no DRAWN_SCALE entry (the bar is 15%). Weakest: lips.left leans in
    less than lips. In place: Calm her (wine cellar, Bridget behind the barrels at his left) and Down the stairs
    (Dot's room, shouldering out by the new doorway) both read.
  - PASS card/sneaky_pete: the Jungle Buzzard of his sheet (wild white hair and beard, red blanket, blue-grey rags),
    grinning, holding out a squat green bottle with its label half torn, fingerless grey glove, on a deep blue (the
    brief's Prussian came out ultramarine, #032C5A, L* 18 C* 33: plainly blue, packet B ruling 4). In a hand of drink
    cards at 138 and 276 px it reads and is unlike Rotgut (looks/topup2/card_in_hand.png).
  - PASS person/driver: heavy young man in wet baker's whites, teal neckerchief, one arm limp, the other hand closed
    at shoulder height, head lolling. In place on the repainted pier: at 0.14 by the ladder he reads; at 0.56 lift
    0.16 (beats 1, 2) he stands small on the pier's top, not in the cab (see the truck below).
  - PASS bg/case/somebodys_been_in_her_room: the same room (edge fit of the bed and the window: shift 0, 0), an open
    door at the left edge (leaf 0-0.044, opening 0.048-0.135, lintel 0.405) with a stair rail going down beyond. The
    landlady at 0.04 stands in front of the open door at the doorway's side and reads as in the doorway.
  - REJECT bg/case/a_truck_off_pier_nine_act1 try 2, keep try 1: try 1 (the earlier quay plate passed as reference)
    hung the truck nose-down down the pier's teal face into the water, ladder at the left, crane, ship, lamp and rain
    kept; its cab window is at x 0.47-0.52, y 0.60-0.67. The driver is staged in the cab at 0.56 lift 0.16, and a
    staged figure's head stays on the 40% line whatever its lift (yard-screen stand.ts), so no standing figure can be
    in a window that low. Try 2 asked for open water and the window at head height; it came back with the wall, the
    truck flatter and the window still at 62-70%. Premise checked and dropped: a cab half under water at the floor's
    edge cannot hold its window at head height. Try 1 restored (rejected/B/log.md), its prompt the prompt of record.
- topup5 (04:34:02Z-04:37:05Z, 3:03): 8 ok (six figures from the new busts, boot.left's retry, the truck's try 2).
  - PASS drifter (hands up open at the shoulders, bindle at his feet, faces right; on the paddy wagon's stoop),
    brakeman, motorman (calling down the car, hand cupped, controller with a brass crank), super (dead match held
    up, thumb in a brace), housekeeper (navy-black dress as her bust). Each stood on its case's plate beside the
    detective and the enemies reads at its size (looks/topup2/voices/_grid.png).
  - REJECT desk_sergeant try 1: head and eyes turned to screen-right as his bust faces, though asked left (manifest
    says left). Amended (amendments.json pose).
- The Flats have no cellar door where the School on Cable Street's Professor comes in (0.08, bg/district/flats):
  brick wall only. Painted from its own picture like Dot's room (scenes.ts repaint; old plate rejected/B a1).
- topup6 (2 jobs): 2 ok. PASS bg/district/flats (cellar doorway at 0.022-0.129, 0.535-0.848, plank door open, steps;
  viaduct, tenements and lamp unmoved: edge fit shift 0, 0, correlation 0.99). PASS desk_sergeant try 2 (head and
  eyes to screen-left, the bust's likeness).
- Finals tool: `HEIGHTS.sewer_rat` 0.25 (0.105 of the plate) with `anchor: "body"`; finals.py measures body_x (the
  alpha's middle) and the finals anchor such a character there (rat canvas 439x260, anchor 207). cuts.ts holds the
  plates' occluders and ways, each pinned to its raw plate's sha; finals write `backgrounds[key].occluders` (a list
  of polygons) and `ways` (by way id), and drop a plate's cuts with a warning when its raw image changed. Tests 76/76.
- Cuts measured on 2x to 5x crops with a grid (crop_grid.py, levels stretched in the dark bands), drawn back over each
  case with its figures (stage_look.py --outline --fit; looks/topup2/drawback, looks/topup2/cuts/_checks.png): 14
  plates. Occluders: Big Sal's desk, the barrels (screen T2's, checked), the bed (head, mattress, foot) and the torn
  blind, the paddy wagon's and the shell game's lamp posts, Ninth Street's telephone pole. Ways: window, drain, arch,
  yard_office (the office's window), warehouse_door, coal_hatch, cellar_door, chute (the coal bin), coal (the heap),
  wagon (its rear door), trolley_door, and cab_window (not a content way). No cut where nothing stands in front:
  June (night court: the bar rail is behind her), Tuesday (both jungles), Lottie, Sorkin (his own counter beside the
  plate's desk), the Peacoat (above the stair rail), the Ragman's cart's bull, Bridget on the stairs.
- Hue (hue_topup2.py, looks/topup2/hue_topup2.json, red+orange % of pixels saturated / any lightness, near-black %):
  new busts 31.1/31.6 (set 42.8/44.2), new people 15.3/21.5 (top-up 1's 28.7/32.4), Augie left 61.9 (his nine
  63.7), Sneaky Pete 26.8 (cards 36.9), repainted plates 17.2 (their earlier pictures 16.3); whole set 34.5 -> 34.3.
  Near-black (L* < 20) rises only on coloured darks (Sneaky Pete's blue ground, black_C 27; the sergeant's walnut
  desk, 24) and the housekeeper's black dress; whole set 22.8 -> 22.9.
- `pnpm art:catalog B` then `pnpm art:finals B` -> final/B: 301 finals. Against a sha256 snapshot
  (looks/topup2/final_B_before.sha, final_B_after.sha) exactly the 18 new files were added, and the three repainted
  plates, the rat's three poses (story size, body anchor) and manifest.json changed; Augie's canvas did not grow
  (737x815, anchor 360), so his nine poses are byte for byte as they were. final/B-frozen-1205 and review/ untouched.
  The screen's parseManifest (yard-screen catalog.ts) reads the new manifest: 13 people, occluders on 6 plates;
  it does not read `ways` yet.
- The client's own test builds ArtPaths without the new rejected folder, so `rejectedDir` is optional (default
  rejected/<skin> beside raw/<skin>); client tests 165/165, art tests 76/76, `pnpm typecheck` exit 0.
- Sheets (art-runs/yard-noir/sheets/act1-art-B, scripts copied from review/act1-art-B/scripts, which stays the
  owner's): chars (Augie's row with his three left poses), backgrounds (35 plates, the three repainted among them),
  people (13), cards (Sneaky Pete among the drinks), relics, busts (23), panels. Second look on the real finals:
  looks/topup2/sheet_backgrounds_changed.png, the busts row.
- qa/B/topup2.json: 21 verdicts (pass, each redo's history); generated.json rebuilt: 301 ok, 301 pass, top-up calls
  44 (24 this run: 23 ok, 1 refused by moderation and made on retry).

## Result
- 21 pictures in final/B, all passed alone and in place: card.sneaky_pete; person.driver, drifter, desk_sergeant,
  brakeman, motorman, super, housekeeper; bust.landlady, drifter, desk_sergeant, brakeman, motorman, super,
  housekeeper; char.augie.lips.left, force.left, boot.left; bg.case.somebodys_been_in_her_room,
  bg.case.a_truck_off_pier_nine_act1, bg.district.flats (repainted, earlier pictures in rejected/B as a1). 24 image
  calls in 3 batches. Redone: the truck (try 2 rejected, try 1 kept), desk_sergeant (facing), boot.left (moderation).
- Manifest: `backgrounds[key].occluders` and `.ways` on 14 plates; `characters.sewer_rat` height 0.105, anchor 207 of
  439 (its body's middle); `people` gains 7; `characters.augie.poses` gains lips.left, force.left, boot.left.
- Left for the screen and content: a way's figures drawn at the way's spot a step upstage miss several openings
  (the drain's gap is at 0.79-0.85, below where an upstaged rat stands); the driver cannot be in the cab window by
  standing (cab_window is there for a clipped draw); Calm her and the drifter's story (Augie 0.22, the drifter at
  0.12 at his left) can use lips.left; Down the stairs uses force.left.
