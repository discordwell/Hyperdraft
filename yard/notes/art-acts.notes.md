# Style B pulp: Acts 2 and 3 painted (first pass)

Run: 2026-12-05 (started). Goal: paint Act 2 (Dry Work) and Act 3 (The Long Night) for a first pass of the whole run,
to the finished set's standard and by its pipeline (top-up 2 and 3's notes are the method), painting ahead of content
with the art tool's own rows, then freeze final/B whole at final/B-frozen-acts. List: yard-acts worktree
docs/yard/noir/bible/acts/act2-staged.md §10, act3-staged.md §8, run-whole.md §7 (merged, 103 painted). Paths owned:
yard/tools/art/**, docs/yard/noir/style/packet-B.md (tables only), art-runs/yard-noir/** except final/B-frozen-1205,
final/B-frozen-1205c and review/, this file. Image calls: codex_image.py batch -j 3, one batch at a time.

## Plan
1. Read the method notes, packet B, BRIEF 5.1, story §7/§10/§13, the staged acts' art lists. Baseline tests.
2. Tool: an acts module (like debtors.ts) with the Act 2/3 figures, people, busts; scenes for 15 plates, 2 overlays, 5
   panels; packet B's tables (Legs and shoes, ...); finals and manifest for the new rows.
3. Batches in the paint order: bosses and rooms, cold opens, midpoints, elites, pool plates, people, busts.
4. Looks alone and in place; redo with reasons. Hue. Finals. Sheets per act. Tests. Commit. Freeze.

## Progress
- Baseline art tests: 72/82, 10 failing before any change of mine: the merge of yard-screen (fe383356) brought content
  a new Act 1 enemy, the Runner (no packet rows, no ENEMY_KIND, no height), one card fewer (113 -> 112), and moved a
  staged way the cuts test reads. Fixed in passing at the end (tools/art is mine), not painted: the Runner is no ask of
  this run.
- Content (this worktree and yard-acts) has no Act 2 or 3 enemy, case or person yet; the parallel acts-build (yard-acts
  notes/acts-build.notes.md) has named no ids. So everything is painted ahead, under ids of the designs' names:
  enemies bootlegger, torpedo, sandhog, picket_captain, flatfoot, precinct_dick, bouncer, bookkeeper, coyle, gus, benny,
  dunne; lamplighter, masked_guest, usher, hollow_man, guest_from_below, pale_crawler, ashworth, vail, penhallow, hale;
  plates by the designs' case ids; people dot, rosa, chairman, inspector, men_in_the_forms, hale, dot_league, foreman;
  busts ostrow, chairman, shift_boss; panels ledger, doorstep_home, doorstep_shut, last_image, last_image_alone;
  overlays fx/mirror_door, scene/landlord.

## Decisions
- Tool: acts.ts holds the 22 figures (look, pose words, size), the 15 plates' acts, each case's staging (ACT_CASES, for
  checks and looks) and the two overlays; people.ts gains the eight people (fields `face`: painted from another bust for
  the face alone; `act`: the core) and VOICES (bust-only); rows.ts adds their rows; jobs.ts paints them; scenes.ts has
  15 plate scenes, 5 panel scenes and PANEL_CAST (sheets and busts passed by path to the ending panels); finals.ts sizes
  them and crops the overlays; packet B gains 15 Grounds rows and 29 Legs rows.
- Figures as the Debtors were made (top-up 3), not by model sheets: the idle first (from the client's bust for Benny
  and Hale), every other pose from that idle. 22 sheet calls saved; the poses stay one person.
- Dot in each act's dress (story §7): Act 2's coat-check dress and black bob wig over her red hair, holding the book;
  Act 3's League coat too big for her with the lockpick tin; both painted from bust.dot for the face alone
  (FACE_REFERENCE), so the face and the red hair carry over and the clothes are the act's. Act 1 paints none (traces).
- Act 3's figures and people in Act 3's core (pastels, light from below); the Tenants (Guest from Below, the Landlord,
  the mirror door) a deep plum-black, the only near-black things, each with one lit window; the League's servants carry
  light (the Lamplighter's flame, the brightest thing on him).
- Lights moved to B's key where a design put one elsewhere: the furnace's fire (focal, flat white and lemon flames, not
  the light), the Rosa room's lamp (upper left of the middle, the light and the focal), the sluice's sodium lamps
  (cream-white, packet: never amber). The darkroom keeps its red safelight: the design's "only red-lit plate in the act",
  and nothing else in it red; the plate test's light rule names it as the one exception.
- Ending panels painted in the pulp core of Acts 1 and 2, not Act 3's: the Long Night is over (my choice; the design
  said Act 3's block for every piece).
- Benny at the Bell's door and the old sandhog are their enemy idles at bystander scale (run-whole R12): no new art.
- Not painted, derived in code (run-whole R12): Hale's Shadow's three poses (Hale's filled plum-black), the 16 tie masks.
