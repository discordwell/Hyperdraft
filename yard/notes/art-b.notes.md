# Style B art: the cleared treatment in the catalog, and the 16 model sheets

Run: 2026-12-03, from 14:26Z. Paths owned: yard/tools/art/** (not subjects/), docs/yard/noir/style/packet-B.md,
art-runs/yard-noir/** (not style/**, nothing of style C), this notes file.

## Plan
1. packet-B.md: the cleared blocks from art-runs/yard-noir/style/B2/cleared/blocks.md word for word (cores, closings,
   stage lines, background and no-text lines), a "what changed" section with the owner's words, B's palette, key
   colour and light rules kept; settle Act 3's low light against the stage line. Character lines in B's palette for
   the story's people (not the probe's sample thugs).
2. packets.ts + jobs.ts: B's recipe builds every kind from the packet; plates take the packet's stage line and a
   written scene (one light, one focal thing, 3 or 4 other things above the band or beside the figures). C's
   catalog output must stay byte-identical (its run is generating from it).
3. Print ten prompts of each kind; fix what misleads; tests for B.
4. 16 sheets: `pnpm art:catalog B`, batch sheets.json -j 3, judge each by eye, at most 4 attempts.

## Progress
- 14:30Z packet-B.md rewritten: cleared blocks word for word (checked by script against blocks.md: every
  block present except Act 3's stage line, whose light sentence is the ruling, and the relic frame, which
  takes its brief after it). What-changed section with the owner's words; palette, key colour, light rules
  kept; new rule "a figure reads against the band"; Character colours for the 16 sheet characters and the
  8 recurring people, in B's palette, no black or grey; enemies hold their main prop in the left (near) hand.
- Act 3 ruling: the sick light is one low source just out of frame at the lower left, below the feet,
  raking upward; Act 3's stage line says so in place of "the one light source ... sit above the band".
- Code: packets.ts packetB reads cores, closings (core + " " + closing), stage lines, relic frame,
  background and no-text lines, Character colours; Recipe gains `cleared` (stage line by act, relic
  frame), null for A, C, D. jobs.ts: plates on a cleared packet = stage line + scenes.ts scene + style;
  panels = panel frame + scene + core(act) + card closing; relics = relic frame + "Object:" + brief.
  scenes.ts: 27 plate scenes (one light, one focal, 3-4 others, floor) and 3 panel scenes.
  A, C, D prompts byte-identical before/after (HEAD code vs new code on the same briefs).
- 14:38Z another run rewrote subjects/ for B cleared (a0498507); dropped my card brief line (would have
  contradicted "one curl of steam"). Fixed withDetective's case-sensitive match ("The detective ..." got
  no look; reported by that run) with a test; B cards that show the detective pass his sheet (19 cards).
- Read 10+ prompts of each kind. Fixed: lights placed literally "at the upper left" (window/lantern lines
  said "high in the left wall"); scene places that named people ("teaches young men", "a young woman's
  room"); loft coats "like a forest of empty people" -> empty coats with no heads, hands or faces.
- Tests: tools/art 24/24; pnpm typecheck passes.
- 14:42:36Z sheets batch 1 started: codex_image.py batch catalog/B/sheets.json -j 3 (16 jobs), log catalog/B/sheets1.log
- review.py: a plate whose prompt carries "Stage layout" is composed whole at 1440 wide, heads 40%, feet
  82% (detective x 0.17, enemies 0.62/0.77/0.92), and reports band_lum (rows 38-82%) and
  behind_heads_p95 (rows 38-60% at each slot). Tried on copies of the probe's alley and office: figures
  stand as in the owner's composed screens (office band_lum 33, behind_heads_p95 77).
- sheet big_sal: APPROVED attempt 1 (huge, jowled; camel coat draped as a cape, sleeves empty; chocolate
  three-piece, red tie, gold watch chain, rings; cream fedora; three views one scale, faces left).
- sheet augie: APPROVED attempt 1 (tape on the left knuckles only: screen-right hand in front, far hand in
  3/4, bare right hand in profile; brass button top of the right-front row, brown below; crushed dark-brown
  fedora; open oversized tan coat; loosened red tie; stoop, long arms; blue-violet stubble; faces right.
  Coat textured, as the probe predicted, no more than the probe's kept sheet).
- sheet butler: APPROVED attempt 1 (tall, thin, white hair, umber-rust tailcoat, cream front and waistcoat,
  white gloves, silver tray of papers in both hands; faces left). Bow tie came umber, the line says cream.
- sheet chorister: APPROVED attempt 1 (Act 3 pastels: bone surplice, plum cassock, corpse-pink skin, mauve
  hymnal with ochre edges, singing; faces left). Hymnal at chin height, not "high".
- sheet goon: APPROVED attempt 1 (ultramarine flat cap, cream collarless shirt, sleeves rolled, red braces,
  umber trousers, fists on hips, wide stance; faces left).
- sheet jungle_buzzard: APPROVED attempt 1 (crouched, long beard, wild hair, rags tan/orange/teal, oxblood
  blanket, broken brown bottle in the left hand; faces left; tool chose 1774x887). Trousers a muted
  umber-taupe; ragged edges are the subject.
- sheet mack: APPROVED attempt 1 (slicked dark hair with a shine, oxblood double-breasted cream pinstripe,
  yellow tie, two-tone shoes, open razor low in the left hand in all three views; faces left).
- sheet mugger: APPROVED attempt 1 (oxblood knit cap, heavy brow, flattened nose, stubble, teal jacket over
  cream undershirt, umber trousers rolled at the ankle, hunched, pipe raised high in the left hand, pipe
  cool blue-violet; faces left).
- sheet nightbird: APPROVED attempt 1 (adult; plum cloche, auburn bob, red lips, russet fox stole with head,
  red coat closed to the throat and belted, cigarette high in the left hand, no smoke, cream clutch low in
  the right; faces left).
- sheet professor: APPROVED attempt 1 (frail, bent, white hair and whiskers, wire spectacles, plum
  mortarboard, yellow tassel, faded scarlet gown with moth holes, umber suit, wing collar, pointer raised;
  faces left).
- sheet pickpocket attempt 1: REJECT for consistency, not looks. Cap, long orange coat, teal scarf, reach
  with the watch all right; but the 3/4 view (the one poses use) reaches with his far (right) arm while the
  line says left. Amend: "One arm reaches ... his other hand is in his coat pocket" (no hand pinned).
- sheet peacoat attempt 1: REJECT for consistency. Laughing giant, blue pea coat open, cream roll-neck and
  bell-bottoms, red watch cap all right; buttons came silver, line says brass (the core's grey-metal
  sentence ends "never brass, copper or gold", which seems to pull a named brass detail cool). Amend:
  "with big round buttons" (no metal named).
- 14:48:15Z batch 1 done: 16 ok, 0 failed (catalog/B/sheets1.log). Approved 14; pickpocket and peacoat moved to rejected/B (log.md). Batch 2: the two, lines amended.
- sheet ragman: APPROVED attempt 1 (heap of fifty coats, wider than tall, sly stubbled face, umber cap,
  oxblood ledger chained to the left wrist, hook pole in the right hand; faces left; 1774x887).
- sheet ragpicker: APPROVED attempt 1 (huge patched cream sack above his head, patched orange coat, umber
  cap, rag-wrapped boots, hook pole in the left hand; faces left).
- sheet sewer_rat: APPROVED attempt 1 (fat, low and wide, umber fur in clumps with a cream shine, pink belly,
  feet and tail; faces left; 2172x724).
- sheet yard_bull: APPROVED attempt 1 (mustard oilskin slicker, ultramarine peaked cap, brass lantern with
  amber glass, no glow, in the left hand, club in the right; faces left).
- Batch 2 (sheets2.log): 2 ok, 14 skipped. pickpocket: APPROVED attempt 2 (same reach in front and 3/4,
  watch, cap, orange coat, teal scarf). peacoat: APPROVED attempt 2 (big round buttons, laughing giant).
- Result: 16 of 16 sheets approved in art-runs/yard-noir/raw/B/sheet.<id>.png (where the jobs' refs point),
  18 generations, 0 failed calls; every sidecar prompt equals the catalog's prompt of record. Contact sheet:
  art-runs/yard-noir/review/B/sheets.png. Rejects and reasons: art-runs/yard-noir/rejected/B/log.md.
- Rule added to packet B's Character colours: where the hand does not matter, a line names none; a metal
  that must read warm is not called brass beside the core's "never brass, copper or gold".

# Style B pilot (prove the prompts on every kind before the full batch)

Run: 2026-12-03, from about 15:00Z. Paths owned: yard/tools/art/** (subjects/ only to fix a failing brief),
docs/yard/noir/style/packet-B.md, art-runs/yard-noir/** (not style/**, nothing of C), this notes file.
Raw in raw/B, mattes in matte/B (review.py), rejects to rejected/B with a log line. final/B left to the full run.

## Progress
- Step 1: `pnpm art:catalog B` -> 268 jobs + 16 sheets (all generated); card briefs 111/111, relic 56/56;
  every card and relic prompt contains its brief verbatim (script, 0 missing). jobs.json identical to the
  one on disk before the run.
- Pilot 1 (catalog/B/pilot1.json, 23 jobs filtered from jobs.json): char augie idle + boot, mugger idle +
  attack, nightbird idle + hit, ragman defeat (boss); bust augie, dot; bg case the_paddy_wagon_act1 (lamp
  post street), the_ledger_cage (bulb, loft coats), smoke_over_tar_street (fire), district crown_hill
  (Act 3, low-left light); panel ball (Act 3, people); cards jab (Attack, detective + sheet), needle_beer
  (drink), case_board (Habit), peephole (Skill), hangover (Junk); relics press_card, loaded_dice,
  lead_pipe (grey metal), typewriter (no letters).
- 14:53-14:59:47Z pilot 1 done: 23 ok, 0 failed, 13 of 13 transparent calls RGBA. review.py -> catalog/B/review/pilot1/.
- Pilot 1 verdicts (each looked at full size, sprites stood on all four plates, cards at 300 and 138 px in the
  client's 3:1 cover window, relics at 64 and 48 px and large on slate):
  - PASS char augie idle (match cupped in both hands, tape left, brass button top of row, faces right), augie boot
    (bare right fist forward, taped left at the jaw), mugger attack (pipe overhead in both hands, faces left),
    nightbird idle (cigarette high in the left hand, clutch low right, fox head, faces left), ragman defeat
    (slumped heap, pole in the right hand, ledger chained left, no blood, faces left).
  - PASS bust augie (faces right, button, tie, stubble; tool chose 1536x1024), bust dot (adult, hacked orange-red
    hair, boy's tweed coat, lockpick tin at chest height, faces right; left margin 15 px).
  - PASS plates the_ledger_cage (band_lum 32, behind_heads 94: the cage's lilac mesh and shelf sit behind the
    third enemy slot but every figure reads), smoke_over_tar_street (band 35, behind_heads 48: fire and
    wallpaper above the band, plain violet wall in it), crown_hill (Act 3: blank clock face, grotesques and
    unlit lamps above the band, chartreuse light from the lower left on the floor; band_lum 62, lighter by
    design in the pastel act, still darker than a lit coat).
  - PASS panel ball (Act 3 stipple, chandelier, three masked adults cut at the shoulders, light from the lower
    left), cards needle_beer (an awl-like steel needle through the cork, not a syringe), case_board (four blank
    cards, red string pin to pin, one running off), peephole (fisheye circle on violet; it overflows the 3:1
    window top and bottom but reads), hangover (ice bag, eyes shut, morning-sun ground); relics press_card
    (fedora with a blank press card, no letters), loaded_dice (red pips, the drilled ring shows large), lead_pipe
    (cool blue-violet, crimped end, taped grip), typewriter (dark green, blank keys, blank sheet).
  - FAIL mugger idle (stray white block in the canvas corner: 2 components), nightbird hit (a calm strut, not a
    hit), card jab (open-hand grip, not a punch), the_paddy_wagon_act1 (wagon lit pale down through the band:
    behind_heads 143).
  - Edges: matte fringe_px reads 3 on 8 of 13 transparent images, but ring alpha medians are ~115 / 247 / 249:
    one translucent pixel, then two rings 96% opaque that miss the 250 snap. Same profile as the probe's kept
    sprites. No halo over the band violet at 2x. review.py now reports edge_px (rings with median alpha < 224):
    the gate for B, written into packet B's Key colour.
- Round 2 changes (B only; A, C, D catalogs byte-identical except card/jab, whose brief is shared):
  - packet B "## Pose words": hit = head knocked back, eyes shut, mouth open in pain, thrown back off balance,
    arm or forepaw flung out, no blood. packets.ts Recipe.pose, jobs.ts enemyPose(def, pose, own).
  - scenes.ts darkBelow(): paddy wagon, Sorkin's vault door, coal-cellar boiler, night-court bench, pawnshop
    cabinet say only their upper part is lit and the rest stays in the band's shadow.
  - subjects/cards.json jab: "taped left fist, closed tight, lands a short straight punch square on the chin".
  - Tests: 26/26 (two new); tsc on tools/art clean.
- Pilot 2 (catalog/B/pilot2.json, 17): retry mugger idle; hit poses nightbird, mugger, sewer_rat (new words, a
  man and an animal); card jab; plates paddy wagon, sorkins_vault, rats_in_the_coal_cellar_act1, night_court,
  sorkin_writes_everything_down; the briefs writer's least sure cards every_angle, theory,
  process_of_elimination, mutual_friend, sacramental_wine, crowd_control; panel room9 (Act 1 panel).
- 15:06:33Z pilot 2 started (batch -j 3, log catalog/B/pilot2.log).
- 15:11:01Z pilot 2 done: 17 ok, 0 failed. Review over all pilot images: catalog/B/review/pilot_all/.
- Pilot 2 verdicts:
  - PASS mugger idle v2 (1 component, edge 1), hit poses nightbird v2, mugger, sewer_rat (head knocked back,
    eyes shut, mouth open, arm or forepaw out, thrown back off balance, face still left, no blood; the rat
    rears on its hind legs, colours as its sheet), card jab v2 (closed taped fist on the chin, head knocked
    back), paddy wagon v2 (body dark in the band, roof and lamp lit; band 28, behind_heads 38), night_court
    (bench top and chair lit, front dark; 97: the lit panelling ends just above the detective's hat),
    sorkin_writes_everything_down (upper drawers lit, lower dark, blank card holders, blank clock; 57),
    panel room9 (bare bulb over an empty table, green walls, no clock).
  - PASS the least-sure cards: every_angle (the punch three times in a three-panel mirror), theory (hat off,
    seltzer, ashtray and telephone at once; the dial has no digits), process_of_elimination (two turned away,
    one sweating face front on cream), mutual_friend (grinning man in a loud check hauling a scowling man and
    a scowling woman, adults), sacramental_wine (two glass cruets on linen, water and the dregs of red wine;
    reads as two glass jugs, the name does the rest), crowd_control (chair leg through two handles).
  - FAIL sorkins_vault (the lit vault wheel behind the second enemy's head, 137), rats_in_the_coal_cellar
    (a lit chute behind the detective's head, 130).
- Round 3 for plates (the last): a tall thing that rises through the band stands in the middle, between the
  detective and the enemies, and darkBelow() marks the lower part of every such thing unlit. sorkins_vault:
  door to the middle, bales low right; rats: no chute, coal heap low in the middle, "a small square hatch";
  big_sals_back_office: safe set high in the wall as in the probe's office; gray_homburg (crate stack),
  wine_cellar (stair), ashworth_study (bookcases), dips_on_the_trolley (car body): lower parts unlit.
  darkBelow agrees with a plural part (the pawnshop cabinet's prompt changes "stays" to "stay": its approved
  image was made with the old word). Tests 26/26, tsc clean, A/C/D unchanged but for card/jab.
- Pilot 3 (catalog/B/pilot3.json, 8): the 7 plates the round-3 change touches, and chorister idle (the
  pilot's only Act 3 figure).
- 15:14:23-15:17:03Z pilot 3 done: 8 ok, 0 failed.
- Pilot 3 verdicts:
  - PASS rats_in_the_coal_cellar v2 (no chute, coal heap low mid, boiler body dark; 41), big_sals_back_office
    (shark focal above the band, safe high on the wall, desk low mid; 43), the_gray_homburg (crate stack dark
    below the lit top crate; 50), wine_cellar (door above the band, stair dark; 63: the door's lit foot ends
    behind the third slot's hat), ashworth_study (gilt mirror dark glass, fireplace low mid, bookcases dark
    below; 57), dips_on_the_trolley (roof lit, body and windows dark; the rails are two pale lines at the feet).
  - PASS chorister idle (Act 3 core: bone surplice, plum cassock, mauve hymnal at the chest, singing, faces
    left; 1 component, edge 1). On Crown Hill beside the Act 1 cast every figure reads. Watch in the full
    run: the surplice has a fine crinkle texture and the face is smoother and more lifelike than the Act 1
    figures'.
  - HOLD BACK sorkins_vault v2 (door mid-stage, but lit lilac-grey down through the band: 123). Plates used
    their three rounds; moved to rejected/B, scene not changed again. Proposed: the door wholly above the
    band, high on the back wall in the middle, like the probe office's wall safe.
- Sidecars: 41 of 42 kept pilot images carry the catalog's current prompt; sorkin_writes_everything_down was
  made with "Its lower drawers stays" (now "stay").

## Pilot result
- 48 generations (23 + 17 + 8), 0 failed calls, 18 of 18 transparent calls RGBA; 41 approved in raw/B
  (char 10, bust 2, case plates 11 + district 1, panels 2, cards 11, relics 4; matte/B holds the sprite and relic
  mattes), 7 in rejected/B with log lines. Batch time: 23 in 6.8 min, 17 in 4.5, 8 in 2.7 (about 17 s per
  image at -j 3), so the remaining 227 take about 65 min plus retries.
- Rounds used per kind: char 2 (hit words; one artefact retry), bust 1, plates 3 (darkBelow, then placement),
  panel 1, cards 2 (jab brief), relics 1.
- Ready for the full batch, holding back bg/case/sorkins_vault. After the batch, run
  `python3 yard/tools/art/review.py art-runs/yard-noir/catalog/B/jobs.json` and look at every stage.*.png:
  passing plates measured behind_heads_p95 38 to 97, failing ones 123 to 143. Gate sprites on edge_px <= 2
  and components, not fringe_px.
- Weakest passes, to look at first: the_ledger_cage (lilac cage mesh in the band behind the third slot, 94),
  night_court (lit panelling ends just above the detective's hat, 97), crown_hill (Act 3 band 62 by design),
  card peephole (the circle overflows the strip), card sacramental_wine (reads as two glass jugs).
- Not seen in the pilot: plates with something tall on the right that the rounds did not touch
  (closing_time_at_the_anchor's bar, the_school's chalkboard, the_ledger_cage's kind); Act 2 plates; the
  Chorister's attack and hit; boss attack poses in B; Act 1 district plates.
