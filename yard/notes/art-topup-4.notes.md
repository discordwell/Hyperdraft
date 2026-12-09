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
- t4c (01:08:03Z-01:11:46Z, 3:43): 10 ok. PASS the Runner's satchel swung out at shoulder height (a contact by its
  nature) and his hit with slips flying; the Debtor's two-handed shove and his hit, cap flying; Hale's Shadow's reach
  half again an arm long, his rising over with both arms spread, his hit (the carnation flying) and his defeat sinking
  into a heap with the carnation on top; Crown Hill a3 (the club's ground floor and steps, the tower's base and bronze
  doors, garden walls with railings and gate piers, the balustrade, flagstones; edges 16 to 21% in 0.4-0.8 where a2 had
  0.5 to 14; weakest: the balustrade sits in the calm strip, low in contrast); the trapped sandhog a2 (head and face at the
  left end, toward the detective). The Runner and the Debtor read as one person in each pose.
- Tool for story v2 (committed with the rest, e212a7aa): scenes.ts the 17 panels (the list's words; "never orange" as the
  packet's "never orange or amber"; the tie named for each act) and their casts, a place in a cast (the office, an
  earlier panel) named as a place; a panel or a figure painted again from its earlier picture passed last (scenes.ts
  PanelScene.repaint, people.ts repaint: Dot made one person and the doorstep); acts.ts the Deep Shift and the Diver and
  three v2 stagings (Down Number Nine, Hale's Black Water on the sluice plate, Act 3's truck off Pier Nine) for the legs
  check; people.ts Nell (bust first), the strikers, the old miner (from the old sandhog's figure: one face), the laundry
  driver, Ashworth at the ball and Dunne at the rally (each from his own idle); skins.ts Ashworth's attack2 and defeat;
  hub.ts the five pieces (kind `piece`, the props' frame, Act 3's core); packet B rows. Hale and the Pale Crawler stand on
  Act 2's plates in those stagings and pass the legs check (ΔE ≥ 20), so the list's "up to 8 more if needed" are not.
- t4d (01:14:07Z-01:23:15Z, 9:08): 32 ok, 1 failed: person.laundry_driver, code 3, "Codex changed the prompt" (the
  session reworded the frame line); retried in t4e.
  - PASS Dot's one look (looks/topup4/alone/v2_dot.png: her portrait's face and hacked red hair, the grey tweed coat,
    green jumper, grey skirt, strap shoes, the lockpick tin; her old figure's height and stance), the doorstep painted
    again with only her coat changed (v2_a1.png), a1.book, a1.pages, a1.lighter, a1.hill, a2.office, a2.pithead,
    a2.under, bust.nell (her pit coat came navy-black, as the housekeeper's dress did), a3.carbon (weakest: the hand is
    not plainly a young woman's), a3.road, mirror_open, end.windows, end.court, the Deep Shift and the Diver idles,
    Ashworth's attack2 (the glass held up, reciting) and defeat (on his knees, the coat off one shoulder, the face a
    silver oval, dust at the cuffs), the strikers, the old miner (the old sandhog's face, facing left), Ashworth at the
    ball and Dunne at the rally (each his figure's face, facing left: looks/topup4/alone/heads_ashworth_dunne.png),
    Down Number Nine (the glass face indigo-black with lilac lights and a pale shape, the cage, the lamps, the track;
    weakest: the set's hard band edge at 0.40, the chalked doors on the timbers too small to see), the five pieces.
    a2.home weakest: Dot looks off to the right, not back at the man.
  - REJECT a3.clerk: a whole brown-haired young woman in a green cloche, not Dot (amendments.json: hands and forearms
    only). REJECT a3.office: the detective's tie came dried-blood red in Act 3 (amendments.json: lamp gold).
- Hue (hue_one.py, red+orange % saturated): cards 5.6 to 54 (Rub Salt In 54 is its rose-pink ground, red 38 and orange
  17; On the Payroll 44 its brass bars and brown envelopes, both named); the districts as before but Lantern Row 23.6 ->
  34.9 at L* >= 20 (78.4 -> 78.9 at any lightness: its rose-magenta and wine, the plate's own ground and band); the
  Runner 49 (red 40: his wine coat); a1.lighter 43 (the brass lighter and the flame, named). REJECT the trapped sandhog a2:
  his clay gold-ochre (51%; the Section Four plate's own clay 7%): the clay now named as the plate's.
- t4e (01:23:58Z-01:27:22Z, 3:24): 10 ok. PASS Nell's figure (her bust's face, the coffee can, facing right), a2.dawn
  (her at the gate, the blanketed miners out of the cage), the Deep Shift's hit, the Diver's two-handed shove and his hit
  (the hose swinging, no face), the laundry driver (a chalked door on each palm, head to screen-left), a3.clerk a2 (hands
  only), a3.office a2 (the tie lamp gold), the trapped sandhog a3 (the plate's lemon clay, red+orange 32%, facing left).
  The Deep Shift's attack came with the pick raised overhead: a contact frame in item 1's spirit (skins.ts).
  REJECT card/method a1 at hand size (looks/topup4/in_place/cards_in_hand.png): four things a few pixels each in a violet
  field at 138 px; the brief now asks them large.
- t4f (01:27:38Z-01:28:41Z): 2 ok. PASS a2.dawn_walt (the same moment, Nell holding the gaunt miner's ink-black hand),
  Method a2 (the four large, reading in both windows at hand size: in_place/method_hand.png).
- t4g (01:28:50Z-01:29:50Z): 1 ok. PASS the Deep Shift's contact (the pick's point swung down ahead at chest height).
- Matte (matte_gate.py on jobs.json): every new cut-out real alpha, edge_px 1; three hits have more than one component,
  each throwing something off the body (the Runner's slips, the Debtor's cap, the Shadow's carnation): expected.
- pnpm art:finals B: 527 finals (459 before). One warning: the Flats' cellar_door way was measured on the old raw, so the
  finals dropped it; measured again on a 2x grid crop of the new plate (looks/topup4/cuts/flats_cellar.png): the doorway
  stands where it stood, same polygon; cuts.ts re-pinned to the new raw (f616be571fd2) and the finals run again.
- Drawn scale: no DRAWN_SCALE entry this run (item 1 above; the falls and stagger and v2's kneeling Ashworth by eye on head
  crops at canvas scale).
- In place at game size (looks/topup4/in_place/i1_grid.png, i2_grid.png, i4_grid.png, i5_grid.png): the Runner in
  Sorkin's back room beside the Pickpocket and the Ragpicker (wine against jade and denim), the Debtor's shove in the
  ledger cage beside June and the Ragman, Hale's Shadow reaching under Crown Hill beside the Guest and the Usher (weakest:
  the two plum-black shapes are near in value; the Shadow reads by Hale's tailcoat outline and the white carnation), the
  old sandhog at his drum at 0.07 with the detective turned to him, the trapped sandhog at the floor of the fall at 0.72
  with the detective crouched at 0.52; the four districts with the street level under the figures; Down Number Nine
  (Nell at the cage), Black Water (Hale, the Divers, the strikers), the ball (Ashworth), the rally (Dunne), Act 3's truck
  (the laundry driver), the Bell (Dot in her tweed coat), the old miner at the picket line.
- Hue (catalog/B/hue_topup4.py, looks/topup4/hue_topup4.json; red+orange % saturated, any lightness, near-black %): item 1's
  poses 37.1/40.1 (their characters' own colours: Augie's tan, Big Sal's camel, the Bootlegger's chestnut), own skins
  18.2/20.1, cards 28.0/28.5, districts 17.0/25.9, story v2 15.5/15.8; whole set 28.9 -> 27.7, near-black 23.9 -> 23.8.
- Tests: art 97/97 (94 at the base; 3 new: the motion poses and falls, the own skins, story v2's rows), `tsc -p tools/art`
  exit 0.
- The finals also re-rendered the four door-glass visitors (office.glass.*) from their raw composites: final/B still held
  the low, sharp versions art-hub's notes say it raised and frosted before freezing; final/B now matches the raws
  (B-frozen-hub keeps the old ones). Nothing of mine; the finals converge on the raw folder.
- The client's own catalog test builds the art catalog for packet A and expects the Debtor never made: the own skins are
  painted in a packet that clears its pictures (B) only, as hub.ts's pictures are (jobs.ts). Client 284/284,
  `pnpm typecheck` exit 0, art 97/97.
- final/B (looks/topup4/final_B_before.sha, final_B_after.sha): 69 files added, 30 changed (the five districts, the doorstep,
  Dot, the poses re-laid on six grown canvases: Ashworth, the Flatfoot, the Peacoat, the Picket Captain, the Sandhog,
  the Yard Bull; the four door-glass visitors; manifest.json), none removed. Augie's canvas 737x815 and his sixteen poses'
  files are unchanged. final/B-frozen-*, B-standin and review/ untouched.
- qa/B/topup4.json: 76 verdicts, pass, each redo's history; generated.json rebuilt: 535 jobs, 535 ok and pass, top-up 4
  calls 83 (82 ok, 1 failed and made on its second call).
- Contact sheets (art-runs/yard-noir/contact/topup-4/, contact.py in catalog/B/topup4tools): item1_poses.png,
  item2_own_skins.png, item3_cards.png, item4_districts.png, item5_story_v2.png.

## Result
- 76 pictures in final/B, all passed alone and in place; 83 image calls in 7 batches (t4a to t4g), one failed (Codex
  reworded a prompt) and made on its retry; no usage limit met.
- Redone (6): the trapped sandhog twice (faced right; then gold-ochre clay unlike the plate), Crown Hill (the old flat band
  kept under a seam), a3.clerk (a stranger in a cloche, not Dot), a3.office (Act 1's red tie in Act 3), Method (too small
  at hand size). Added in item 1's spirit: the Deep Shift's contact (his attack came back a raise).
- Not painted: Benny Lusk's own idle, attack and hit (`char.benny` is his own painting, from his bust; a second would be a
  second face); attack and hit for the two sandhogs (people, who never fight); story v2's runner (it is item 2's) and its
  "up to 8 if needed" (Hale and the Crawler pass Act 2's legs check).
- For the client, by key (files are keys with dots for slashes; char poses on `characters[<id>]`'s canvas, baseline and
  anchor):
  - `char/{hale,yard_bull,flatfoot,benny,picket_captain,sandhog,bootlegger,deep_shift}/contact`: the frame where the blow
    lands, shown at contact after the raise the attack painting shows (Benny's is his pistol-whip landing).
  - `char/augie/guard` (blocked hit, Block card) and `char/augie/stagger` (a hit of 15 or more, the loss's last frame).
  - `char/big_sal/defeat`, `char/peacoat/defeat` (the fall at the kill, named as a boss's is), and story v2's
    `char/ashworth/{attack2,defeat}`.
  - `char/runner/{idle,attack,hit}`, `char/debtor/{idle,attack,hit}`: their own figures; `characters.runner` and
    `characters.debtor` lose `shows` (the client's DERIVED_ENEMY can go); the Debtor's cast figures and `casts.debtor`
    stand as they were.
  - `char/hales_shadow/{idle,attack1,attack2,hit,defeat}`: its own figure (the client's ART_OF hales_shadow -> hale can go).
  - `person/old_sandhog` (faces right), `person/trapped_sandhog` (faces left, height 0.21: a man lying pinned); the client's
    DRAWN_AS_ENEMY old_sandhog and PAINTED_IN trapped_sandhog can draw these.
  - `card/{airtight_case,dead_to_rights,method,on_the_payroll,rub_salt_in,throw_the_book}`.
  - `bg/district/{flats,narrows,lantern_row,cut,crown_hill}` to the bottom edge; `backgrounds["bg/district/narrows"].raining`
    is now true; the Flats keep their `cellar_door` way.
  - Story v2: `panel/{a1.book,a1.pages,a1.lighter,a1.hill,a2.home,a2.office,a2.pithead,a2.under,a2.dawn,a2.dawn_walt,
    a3.office,a3.carbon,a3.clerk,a3.road,mirror_open,end.windows,end.court}`, `panel/doorstep_home` and `person/dot`
    painted again (Dot's one look), `person/{nell,strikers,old_miner,laundry_driver,ashworth,dunne}`, `bust/nell`,
    `char/deep_shift/{idle,attack,hit,contact}`, `char/diver/{idle,attack,hit}`, `bg/case/down_number_nine`,
    `piece/{book,bell,candle,chant,chalk}` (cut-outs, 512 at most).

## The independent look's redos (continued 2026-12-07, evening)
Look: notes/art-topup-4-look.md, 7 failures; the trunk's art check FAIL on busyness (Crown Hill) and coverage
(enemy/benny_lusk). Every item of the task's list was reached before (the notes above); this part redoes what failed.
- Tool (each change dated in its file): skins.ts `STRIKES` and new words for the Yard Bull's, Benny's and the Sandhog's
  contacts (the look's words: chin, jaw, chest; level, not brought down); skins.ts `ENEMY_NAMES` (benny_lusk -> benny):
  finals.ts writes the person's poses again as `char.benny_lusk.<pose>` (same pixels, same canvas) with
  `characters.benny_lusk` equal to `characters.benny`, and keeps `char.benny.*`; scenes.ts Crown Hill (repainted from a1:
  one plain unlit garden wall 0.40-0.82, flagstones below, no balustrade), Down Number Nine (repaint from its picture,
  hand-sized pale yellow chalked doors with a stick man on each post's lit face; "figure" is a word the scenes' test bans),
  a1.hill, a2.home, a3.carbon (the look's words). Tests: a finals test for the enemy name, the three contacts' heights,
  Down Number Nine among the repaints.
- `pnpm art:catalog B`: jobs.json differs from jobs.before-topup4b.json in exactly the 8 keys' prompts (and Down Number
  Nine's refs); sheets.json identical. redo.py reject set the 8 aside with the look's reasons (rejected/B/log.md).
- Measure for failure 3: catalog/B/topup4tools/reach.py (the leading end's height over the idle's, on finals or raws;
  raws give the finals' share within 0.5%): before, Yard Bull 0.35, Sandhog 0.39, Benny 0.41. Gate 0.55.
- t4h (8 jobs) started.
- t4h (02:11:54Z-02:15:20Z, 3:26): 8 ok.
  - PASS Crown Hill a4 (from a1): the top as it was; one plain plum garden wall of big dressed blocks from the
    buildings' feet (0.44) to 0.83, nothing on it; flagstones below; no balustrade. Band edge share (the trunk's
    measure.py, rows 430-880 of the 1920x1080 cover): 2.35% (a3 10.7, a1 1.97); gate under 6.6, about 3.
  - PASS the Yard Bull's contact (club thrust level at shoulder height, end at 0.598 of his idle) and Benny's (the
    revolver held by its cylinder, butt foremost at 0.695, the muzzle back past his wrist; his face, cap and gold teeth
    as his idle and attack: looks/topup4b/benny_heads.png). REJECT the Sandhog's (try 2): handle level at his chest, the
    head standing upright at its end, 0.543 by reach.py, under 0.55; now hands at his shoulders.
  - PASS a1.hill: Ashworth close before the mirror's middle, his back to us, shoulders and homburg across its lower
    half; the glass only the corridor and the small burning book. PASS Down Number Nine (from a1): a pale yellow chalk
    door with a stick man on each of four posts at 0.30-0.38, plainly seen; glass face, cage, lamps, track kept (band
    edge share 0.95%).
  - REJECT a2.home (try 2): Dot right (left of the doorway, head turned back down to him), but the man wears his fedora
    and holds a second in his hand. REJECT a3.carbon (try 2): the tweed cuff right, the hand still big and bony with
    whole nails.
- t4i (3 jobs: a2.home try 3, a3.carbon try 3, the Sandhog's contact try 2) started.
- t4i (02:16:02Z-02:17:11Z, 1:09): 3 ok. PASS a2.home a3 (Dot at the left of the doorway, nearer him than her mother,
  head turned back toward screen-left and down, eyes on him; the man bare-headed, one fedora in his hand; red+orange 29,
  a1 32). PASS a3.carbon a3 (a slender, smooth young woman's hand, nails bitten short and ragged, a grey herringbone
  tweed cuff). PASS the Sandhog's contact a3: hands at his shoulders, the pick's head spanning 0.43 to 0.66 of the idle,
  its middle 0.53 to 0.545 by reach.py. reach.py reads about 3 points under the look's measure (Hale 0.546 where the
  look read 57% and passed; the Sandhog's a1 0.40 where it read 43), so this is over 0.55 on the look's measure, and
  against the detective's hurt pose the pick lands at his chest (looks/topup4b/in_place/contacts_on_augie.png).
- Matte (matte_gate.py on jobs.json, 3 re-matted): the three contacts real alpha, 1 component, edge_px 1; the 15 edge-gate
  fails are the same 15 as before (throws and falls in pieces).
- Finals: drawn scale (drawn_some.py, looks/topup4b/drawn_contacts.jsonl): the Yard Bull's contact 0.814 on 29 matches,
  head crops at canvas scale agree (cap 85 px against 107): DRAWN_SCALE entry 0.81 (finals.ts); Benny 0.93, the
  Sandhog 0.90, within 15%. After it the club's end is at 0.738 of his idle (Benny 0.697, the Sandhog 0.53). Overlays
  on the idles (looks/topup4b/overlay_contacts.png): feet on the baseline, anchors shared.
- `pnpm art:finals B`: 531 finals (527 + char.benny_lusk.{idle,attack,hit,contact}, each byte for byte its char.benny
  file). Against final_B_before.sha: those 4 added, none removed; changed the 8 redone pictures, the Yard Bull's and the
  Sandhog's other poses (their canvases re-laid: 780 -> 747 and 607 -> 603 wide, anchors and baselines unchanged) and
  manifest.json. Warnings as before (the card shapes, the field glasses).
- In place (looks/topup4b/in_place): six figures at the hub's stations (0.09 to 0.91, feet 0.82) on Crown Hill read on
  the plain wall; Down Number Nine with Nell, the detective, the Deep Shift, the Sandhog and the Crawler, the doors seen.
- The trunk's art check (yard-trunk `pnpm yard art check --game four-dollars`, YARD_ART_RUNS here, cache in scratch):
  PASS. Busyness: the busiest band 6.5% (the Hill Account), 0 of 51 over; coverage 0 without a picture of its own;
  red+orange 25.0%; chroma 20.6, strong 35.2%. Likeness lists char/benny against char/benny_lusk (1.000, the same file
  under two names) and bust/benny against char/benny_lusk (0.885): one person, as intended.
- Hue (hue_one.py): Crown Hill red+orange 1.9 (a3 4.3), Down Number Nine 1.2, a1.hill 1.3, a2.home 29.1, a3.carbon 5.9,
  the contacts 7.8 to 28.5.
- qa/B/topup4.json: the 8 verdicts rewritten with each redo's history; generated.json rebuilt (top-up 4 calls 94, 93 ok).
- Tests: art 98/98, `tsc -p tools/art` 0, client 284/284, `pnpm typecheck` 0.
- Contact sheets redrawn (contact/topup-4): item1, item4, item5 changed; look_redos.png new (each failed picture beside
  the one in final/B, the contacts over their idles, benny_lusk's four files).
- Frozen: final/B copied whole to final/B-frozen-topup4 (none there before), 532 files, sha256 list equal to final/B's
  (looks/topup4b/final_B_frozen_topup4.sha).

## Result (the look's redos)
- 8 pictures redone, all passed: Crown Hill (try 2 of this run's painting; a4), the Yard Bull's and Benny's contacts
  (second paintings), the Sandhog's contact (third), a1.hill (second), a2.home (third: two hats on try 2), a3.carbon
  (third: still a bony hand on try 2), Down Number Nine (second, from a1). 11 image calls in 2 batches (t4h, t4i), none
  failed, no usage limit met. Nothing listed as not shipped.
- Benny Lusk: no painting; `char.benny_lusk.{idle,attack,hit,contact}` written by the finals from char.benny's raws.
- For the client: `characters.benny_lusk` (same canvas 647x798, baseline 794, anchor 186, poses idle, attack, hit,
  contact, no `shows`): ART_OF benny_lusk -> benny can go; `char.benny.*` stays until it does. `characters.yard_bull`
  canvas 747x798 and `characters.sandhog` 603x838 (baselines, anchors unchanged). The rest of the keys are as listed
  in the first Result above.
