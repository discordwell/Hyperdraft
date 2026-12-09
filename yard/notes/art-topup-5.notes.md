# Style B pulp top-up 5: the motion's in-between paintings (recover, contact, defeat)

Run: 2026-12-07 (evening, local). Goal: the owner, BRIEF 5.16 (2026-12-07): "I'd like better animations for the detective
game that I have: some light idle animations and reaction animations for when they're being hit. Make it feel a little
bit more alive, and the same for attacking." The stage's motion (yard-anim) still cuts between paintings that are far
apart: the motion look's defect 7 (yard-anim notes/motion-look.md) measured a cut from hurt back to rest moving
Augie's head 30 px, and a Mugger's attack to idle 80 px, in one frame; motion-design.md §4.12 lists the paintings that
remove the cut. This run paints what is still missing from that list: a recover pose (halfway from the hurt pose back
to rest) for Augie, the Mugger, the Goon and the Pickpocket; a contact frame for every enemy whose attack painting
shows the weapon raised and has none yet; a fall (defeat) for each heavy that still drains in its hit painting (the
Bouncer, the Picket Captain, Gus, Penhallow, the Sandhog).

Method: art top-up 4's (notes/art-topup-4.notes.md). Paths owned: yard/tools/art/**, art-runs/yard-noir/** except
final/B-frozen-*, final/B-standin and review/, this file. Image calls: codex_image.py batch -j 3, one batch at a time on
the machine (pgrep before each). No client code changes.

## Plan
1. Baseline tests. Look at every attack painting in final/B; list which show the weapon raised.
2. Tool: skins.ts EXTRA_POSES (recover for the three Act 1 regulars, the contacts, the five falls), jobs.ts AUGIE_POSE
   and rows.ts EXTRA_AUGIE_POSES (Augie's recover); a catalog test for the new rows.
3. `pnpm art:catalog B`; jobs.json differs from the run before only by the new keys.
4. Batches; looks alone, over the idle, in place at game size; redo with reasons (at most three tries).
5. Matte gate, finals, drawn scale, hue, tests, the trunk's art check, contact sheets (contact/topup-5/), qa verdicts,
   generated.json, commit.

## Progress
- Baseline: art tests 98/98 (`pnpm exec vitest run --config tools/art/vitest.config.ts`).

## Decisions
- **Which attack paintings show the weapon raised.** Every attack painting in final/B was laid beside its idle
  (catalog/B/topup5tools/attacks.py, looks/topup5/attacks/sheet_1..10.png and zoom_doubtful.png). Raised, with no
  contact frame yet: the Chorister (the hymnal overhead), the Bookkeeper (the ledger drawn back by his head), the
  Professor (the pointer up), Penhallow (the quill at his face), Dunne's attack1 (the valve key cocked over his
  shoulder; his attack2 turns a valve at the floor, which the motion design pairs with attack1 as its "down", but it is
  not a blow landing on anyone). Raised and already covered: Hale (both), the Yard Bull, the Flatfoot, Benny, the
  Picket Captain, the Sandhog, the Bootlegger, the Deep Shift. Landed or not a blow: every other attack painting (the
  Goon's, Mack's, the Mugger's, the Pickpocket's, the Ragpicker's, the Ragman's two, the rats', the Crawler's, Coyle's
  and the Torpedo's shots, the Usher's plate, Vail's baton, the Lamplighter's pole, Gus's trowel sweep, the Hollow Man's,
  the Guest's and the Shadow's reaches, Big Sal's grab, the Peacoat's punch, the Bouncer's, the Diver's and the
  Debtors' shoves, the Runner's satchel, Ashworth's slash). Not blows, so no contact: the Masked Guest raises his coupe
  to ring for the staff, the Nightbird whistles, the Butler feeds the fire (none of the three does damage in content);
  Ashworth's attack2 recites with the glass held up and Hale's Shadow's attack2 looms with its arms spread, neither a
  weapon raised. The Lamplighter's pole lands at ankle height: landed, so not in this list, but low.
- **Recover means the frame between the hit painting and rest** (the task's words: "halfway between the hurt pose and
  rest: straightening, weight coming back over the feet"). The motion design's item 9 also says "the blow pulled back"
  for the three enemies, and the look's defect 7 names the Mugger's attack-to-idle cut (80 px); a recover between hit and
  rest does not shorten that cut. Named `recover` in the manifest, a single word as the other poses are.
- **The gate for a recover**, measured (catalog/B/topup5tools/halfway.py): laid on the character's one canvas with the
  feet on the baseline, the head (the alpha's top 12% of the idle's height) and the upper body (its alpha above half
  the idle's height), each as a share of the way from the hit painting (0) to the idle (1). A recover passes at 0.3 to
  0.7 for the head, so neither cut is more than 70% of the old one.
- **The gate for a contact**, the look's (art-topup-4-look.md, failure 3): the leading end at 55% or more of the idle's
  height (topup4tools/reach.py). The words strike "high and nearly level" (skins.ts STRIKES) at the other man's head,
  face, jaw or chest.
- **The falls** in the packet's DOWN words (no blood, still facing screen-left), each dropping what the figure carries:
  the Picket Captain's sign face down, Gus's hod and bricks, Penhallow's desk tipped forward and its ledgers spilled, the
  Sandhog's pick. Three come in pieces (the sign, the papers, the pick lie apart from the body), as top-up 4's throws and
  falls did; the matte's edge gate counts them (18 now, 15 before).

## Images
- t5a (03:08:58Z-03:14:13Z, 5:15): 14 ok.
  - Alone (looks/topup5/alone/recover.png, recover2.png, contacts.png, contacts2.png, defeats.png, defeats2.png): each
    the same person as the character's other poses (faces, clothes, props, colours); Penhallow's spilled papers are
    blank (alone/penhallow_defeat_full.png). Matte: every one real alpha, edge_px 1; components 1 except the Picket
    Captain's (2), Penhallow's (3) and the Sandhog's (2) falls.
  - `pnpm art:finals B`: 545 finals (531 before). Over the idle (looks/topup5/overlay/recovers.png, contacts.png,
    defeats.png): feet on the baseline (bottoms within 1 px), anchors shared.
  - PASS the Pickpocket's recover (head 0.59 of the way; the cuts 31 and 24 px at game size where hit to idle is 48).
    REJECT the Augie (head 0.81, upper body 0.70), Mugger (0.76, 0.88) and Goon (1.15, 1.10) recovers: at rest again,
    the cut from the hit painting as big as before.
  - Contacts by reach.py: the Chorister 0.687, the Bookkeeper 0.744, the Professor 0.608: PASS. REJECT Penhallow's
    (0.476: bent double, his shoulder is low) and Dunne's (0.508: the bar at his belt).
  - PASS the five falls. Drawn scale (finals.py drawn, looks/topup5/drawn_a1.jsonl): the Bouncer's fall 1.150 on 22
    matches; at canvas scale his bald head is 145 px wide against 118 and the bow tie plainly bigger
    (overlay/bouncer_heads.png): DRAWN_SCALE entry 1.15 (finals.ts). The rest within 15%, or a thin fit with heads that
    agree by eye at canvas scale (overlay/scale_a1.png, scale_b.png: the Professor 0.86, Penhallow's fall 0.86 on 5).
- t5b (03:22:38Z-03:24:51Z, 2:13): 5 ok (the three recovers with words naming the lean that is left, skins.ts
  RECOVER_HALF; the two contacts higher).
  - PASS the Mugger's recover (head 0.59, upper 0.61; the cuts 53 and 38 px where hit to idle is 86) and the Goon's
    (0.64, 0.62; 81 and 46 where it is 127). PASS Penhallow's contact (his fist above his head, the quill at the other
    man's face, 0.647) and Dunne's (the bar at his shoulders, the T-handle foremost, 0.622). Drawn scale 0.91, 1.01,
    0.91, 1.01 (looks/topup5/drawn_b.jsonl).
  - REJECT Augie's recover try 2: the hurt pose again, as bent and further toward screen-right (head -0.36).
- t5c (03:30:18Z-03:31:25Z, 1:07): 1 ok. Augie's recover try 3 ("about thirty degrees from upright, plainly more upright
  than a man doubled over"): by eye more upright, the hand off his knee, but on his canvas the head and upper body sit
  where the hurt pose's do (head 0.03, upper body 0.01; overlay/three_c.png); the cut to rest stays 39 of 40 px. Third
  try failed: moved to rejected/B (a1 to a3), not in final/B.
- In place at game size (looks/topup5/in_place): the hallway (Ninth Street Shakedown) in three frames, hit, recover,
  idle (hallway_grid.png): the Mugger, the Pickpocket and the Goon each read as coming back between the two. Each
  contact on its own plate beside its attack and idle (choir, school, rosa, harrow, sluice, pour), and against the
  detective's hurt pose (contacts_on_augie.png): the hymnal, the ledger, the pointer, the quill and the valve key land
  on his chest or shoulder. The falls beside their standing figures (rosa, harrow, sluice, pour): each reads as down.
- Hue (hue_one.py, red+orange % saturated): each new pose within a few points of its character's other poses, except Gus's
  fall 49.5 (idle 37.8: more of his bare arms and the spilled bricks) and the Bouncer's 12.1 (idle 6.2: his head and
  hands larger in the frame). The art check's cast: 24.8% (25.0 after top-up 4).
- `pnpm art:finals B` after the reject and the DRAWN_SCALE entry: 544 finals; "removed (no raw image now):
  char.augie.recover.webp"; "Act 1 has no final for 1 images: augie.recover". Against looks/topup5/final_B_before.sha:
  13 added; changed the poses of the five characters whose canvases grew (the Bookkeeper 474 to 530 wide, anchor 169 to
  225; the Chorister 499 to 618, anchor 180 to 299; the Professor 577 to 625, anchor 345 to 393; Gus 731 to 859 and
  Penhallow 751 to 803, anchors unchanged; baselines unchanged) and manifest.json; none removed. The Bouncer, Dunne, the
  Picket Captain, the Sandhog, the Mugger, the Goon, the Pickpocket and Augie keep their canvases and old files.
- Tests: art 99/99 (98 at the base; one new: top-up 5's rows; finals.test's DRAWN_SCALE check now allows a jump of
  exactly 15%, which 1.15 - 1 misses in floating point), `tsc -p tools/art` 0, `pnpm typecheck` 0, client 284/284.
- The trunk's art check (yard-trunk `pnpm yard art check --game four-dollars`, YARD_ART_RUNS here, cache in scratch,
  read only; looks/topup5/art_check.out): PASS. Hue spread 24.8%, vibrancy chroma 20.5 and strong 34.8%, busyness 6.5%
  (0 of 51 over), coverage 0 without a picture, consistency 234 figures 0 faults (19 in several pieces, listed),
  likeness as after top-up 4.
- qa/B/topup5.json: 14 verdicts (13 pass, Augie's recover reject with its three tries). generated.json rebuilt
  (build_generated.py reads t5 batches): 549 jobs, 548 ok and pass, 1 failed (Augie's recover); top-up 5 calls 20, all
  ok.
- Contact sheets (art-runs/yard-noir/contact/topup-5/, catalog/B/topup5tools/contact.py): recover.png (the three
  recovers between hit and idle, tinted silhouettes, and Augie's three tries), contacts.png (each over its idle, and
  each blow against the detective's hurt pose), defeats.png.
- final/B is not frozen this run (final/B-frozen-* is outside this run's paths).

## Result
- 13 pictures delivered in final/B, all passed alone, over the idle and in place: the recovers of the Mugger (second
  painting), the Goon (second) and the Pickpocket; contacts for the Chorister, the Bookkeeper, the Professor, Penhallow
  (second) and Dunne (second); falls for the Bouncer, the Picket Captain, Gus, Penhallow and the Sandhog. 20 image
  calls in 3 batches (t5a, t5b, t5c), none failed, no usage limit met.
- Not shipped: Augie's recover. Three tries (rejected/B/char.augie.recover.a1..a3.png) came back at rest, as the hurt
  pose, and as the hurt pose with the hand moved; none halves the cut on his canvas. A fourth way, not tried: pass his
  hurt and idle paintings as references and ask for the pose between (a tool change in jobs.ts).
- Not asked here, still open: the Mugger's attack-to-idle cut (look defect 7's 80 px); the Lamplighter's pole lands at
  ankle height.
- For the client, by key (files are keys with dots for slashes; every pose on `characters[<id>]`'s canvas, baseline and
  anchor; all face left):
  - `char/{mugger,goon,pickpocket}/recover`: between the hit painting and rest; shown after the hit's hold, before idle.
  - `char/{chorister,bookkeeper,professor,penhallow,dunne}/contact`: the frame where the blow lands, after the raise the
    attack painting shows (Dunne's after attack1).
  - `char/{bouncer,picket_captain,gus,penhallow,sandhog}/defeat`: the fall at the kill, named as a boss's is.
  - Manifest fields that changed: `characters.bookkeeper` canvas 530x775, anchor 225; `characters.chorister` 618x833,
    anchor 299; `characters.professor` 625x802, anchor 393; `characters.gus` 859x825 (anchor 384); `characters.penhallow`
    803x838 (anchor 338); every baseline unchanged; `poses` lists gain the new names.
