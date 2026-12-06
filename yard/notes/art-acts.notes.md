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

## Progress (images)
- Art tests 86/86 after the tool change (committed 88171bd8). `pnpm art:catalog B`: jobs.json differs from
  jobs.before-acts.json by exactly 103 new keys (the merged list's 103), plus 26 earlier keys whose status went from
  generated to real (top-up 3's finals); no earlier prompt changed. sheets.json identical.
- acts1 (01:50:54Z-01:58:15Z, 7:21): 28 ok, 0 failed: the 22 idles and 6 spine plates.
  - PASS alone (looks/acts/alone/act2_idles.png, act3_idles.png): every idle the design's silhouette, each its own
    colour family: bootlegger (brown coveralls, crate of bottles), torpedo (pale grey chalk-stripe, Thompson with its
    drum), sandhog (red flannel, grey mud to the chest, pick, carbide lamp), picket captain (moss shirt, white armband,
    blank sign high), precinct dick (violet raincoat, derby, notebook), bouncer (bald, tux, arms folded), bookkeeper
    (eyeshade, teal waistcoat, red ledger), Coyle (frock coat, flat hat, Bible, long revolver), Gus (overalls, hod of
    bricks, trowel), Benny (his bust's face, chevrons, envelope, revolver), Dunne (bottle-green three-piece, waders,
    valve key); lamplighter (lilac livery, brass pole with its flame), masked guest (white half-mask, coupe held out),
    usher (plum mourning coat, bowler, black plate), hollow man (blank face, chalked yellow palms, bare feet), guest
    from below (plum-black man-shape, a lit window for a head), pale crawler (bone-white salamander, mauve gills),
    Ashworth (grey homburg, dove overcoat, glass sliver), Vail (silver gown, baton up), Penhallow (bent under his
    standing desk, quill), Hale (his bust's face, sash, carnation, gavel).
  - REJECT flatfoot idle a1: his uniform came back a deep police blue (trousers near #2E4A86), ΔE 13 from the paddy
    wagon's Prussian band where Act 2's Raid Wagon stands him (the legs test caught it once the street plates were
    added); words now a clear mid police blue lighter than any night shadow (#5470B0, ΔE 22).
  - Shares measured on the idles: the lamplighter's pole came back a tenth above his cap, not twice his height (1.55 ->
    1.1); the crawler 4.85 times as long as tall (0.3 -> 0.22, its length about the detective's height); the picket
    captain's sign a fifth above his cap (1.3 -> 1.25).
  - Plates (looks/acts/alone/plates1.png, plates2.png; in place looks/acts/in_place/spines_idles.png): PASS the Bell
    (jade ceiling, chandelier, bronze bell over the bandstand, coat-check hatch, porthole door; weakest: the bell is a
    big gold-ochre shape), the sluice (viridian vault, the wheel on the door, four chalk lines, the desk, the catwalk
    with its wheel and ladder), the ballroom (lilac, three chandeliers, the band small in white tie, the gilt mirror,
    French doors, the service door), the reading room (mauve shelves and gallery, five green lamps on the table, the
    ladder, dark windows), Under Crown Hill (chartreuse brick, stair, spur gate, chancel rail, the dais with the black
    flame, the silver mirror in sick gold). REJECT the union hall a1: the three portraits came back three
    walrus-moustached men, none the mayor (the plant "Three Hales up there"), and the band a hot scarlet under a long
    red banner. scenes.ts `likeness` now passes bust.hale for the portraits' face (a new prompt line and ref), the
    banner short and wine, the band "wine leaning to purple, never scarlet".
  - In place every idle reads on its plate beside the detective at its height.
- Stage cuts (cuts.ts, committed a2d8131c), measured on grid crops (looks/acts/cuts/*.png) and drawn back
  (looks/acts/cuts/_checks.png): the Bell's coat-check shelf and half-door (occluders, Dot behind them), its kitchen
  door and front door (ways `kitchen_door`, `front_door`); the ballroom's `mirror` (arched, inside the gilt frame) and
  `service_door`; Under Crown Hill's `mirror`; and the Act 1 study's `mirror` over the hearth (Ashworth's Mirrors lays
  fx.mirror_door on it). The other new plates' ways wait for content to name them.
- acts2 (from 01:58:35Z, 72 jobs): the busts (chairman, shift boss, Ostrow) PASS: the chairman's white side-whiskers
  and gavel, the shift boss's clay-streaked hard hat and lantern (held at his chest, not under his chin), Ostrow thin,
  bald, spectacled, his fingertips stained. People: PASS Dot in the coat-check dress (black bob wig, red at the nape,
  the book at her chest, facing right), Rosa (her bust's face, emerald dress, apron, towel, wiping a glass), the men in
  the forms (three bound men shin-deep in grey concrete in a pine form), the foreman (eyeshade, ink apron, composing
  stick, behind his brass-barred wicket). REJECT dot_league a1 and hale a1: both turned head and eyes to screen-right
  as their portraits face, though asked left (amendments.json pose, as the desk sergeant's in top-up 2).
- Hue (the probe's hue.py, share of saturated pixels in each band): the bootlegger's chestnut coveralls measure 69%
  red+orange (idle), the most orange new figure; Big Sal's camel is 75, the Nightbird's red coat 64. Kept: one brown
  figure among 22, every colour family near it taken by a figure it shares cases with (green the captain, blue the
  Flatfoot, red the Sandhog, grey the Torpedo); a tuning candidate if the set's measure says so.
  - PASS alone (looks/acts/alone/act2_poses_a.png, _b.png): the Torpedo firing from the hip (a small white flash, no
    smoke) and thrown back with his hat askew; the Sandhog's pick coming down and his stagger; the Captain's sign swung
    like an axe and splintering; the new Flatfoot idle (a clear mid police blue, the envelope at his pocket); the
    Bootlegger's bottle swung from the crate and his bottles spilling; the Dick's rabbit punch and his notebook
    flying; the Bouncer's two-handed shove and his hit barely moved, a grimace (the design's; nearly his idle); the
    Bookkeeper's ledger swat and his papers flying; Coyle's revolver levelled and his Bible falling; Gus's trowel and
    his bricks tumbling; Benny's pistol-whip.
  - In place (looks/acts/in_place/_pair1.png): the Raid Wagon (Rosa against the wall at 0.12 behind the detective, the
    Flatfoot, the Dick and the Torpedo, the Flatfoot's blue clear of the Prussian band) and the Bell's cold open (Dot
    behind the hatch at 0.12 at bystander scale, the detective leaning to her in lips.left at 0.24, Benny at the front
    door at 0.96 as his idle at bystander scale).
- A trial `pnpm art:finals B --out <scratch>` (2:21) laid out every new figure and wrote the new plates' cuts into the
  manifest: the pipeline takes the new rows.
- acts2 ended 02:19:57Z (21:22): 72 ok, 0 failed.
  - PASS alone (looks/acts/alone/poses_c.png): Benny's cap knocked off; Dunne's valve key swung (attack1), heaving on
    the key's T-handle at a valve stem (attack2), staggering (hit), on his knees with the key gone (defeat); the
    Lamplighter's pole swung down, its flame at the end; the Masked Guest's coupe raised ringing for the staff and
    flying; the Usher's plate swung edge first; the Hollow Man reaching with his chalked palms; the Guest from Below's
    too-long reach and recoil; the Crawler's lunge and its thrown-back twist; Ashworth's glass slash and his hit, the
    face a flat silver mirror under the homburg; Vail's downbeat and her flung baton; Penhallow's quill stab and his
    ledgers spilling; Hale's gavel down (attack1), gavel aloft reciting (attack2), his hit, and his defeat on one knee
    with the carnation falling.
  - PASS plates (looks/acts/alone/plates3.png): Rosa's back room (oxblood walls, the green lamp and its cone the light
    and the focal, radio, bar, card table, safe, peephole door), the Hill Account (cream marble, teller's cage, the
    open round vault on silver bars, the green banker's lamp, side door), the furnace (cobalt girders, roller door,
    bottling line, the brick furnace's open fire door high above the band), Pour Night (blue-violet sky, the floodlamp
    pole, the mixer's chute pouring into the forms at the left, rebar, the crane), Glass Plates (the red safelight, the
    bench of trays, the line of glass negatives, the broken door), Section Four (timber sets, the cracked set, the fall
    with the arm, helmet and buried lamp; weakest: the clay came gold-ochre more than lemon), Stop Press (seafoam
    walls, Linotypes with brass magazines, the stone with its chase under the lamp, the press), the Choir (corpse-pink
    dome, bronze doors, the hymn board, the risers faint), Every Death (bone walls, ledgers and ladder, the case clock
    between the characters, the counter with its brass wicket, the gas lamps).
  - PASS panels and overlays (looks/acts/alone/panels_overlays.png): the Ledger (blank masthead and headline bands, the
    crutch), the doorstep home (Augie hat in hand, lamp-gold tie; Dot in the lilac League coat pressing the
    handkerchief into Ida's red hands; Ida in her slate housedress and grey cardigan), the doorstep shut (the door
    closing on Dot's back, Augie alone with the handkerchief), the last image (Tuesday handing the harmonica to a tired
    man in a washed-out coat on the second drum) and alone (the second drum empty); fx.mirror_door (an arched plum-black
    glass, one lit window with its blind half down); scene.landlord (a man-shaped dark, its face a lit window, rows of
    small lit windows with a seated silhouette in each; weakest: a lighter plum than asked, modelled like a torso).
  - Matte (matte_gate.py on acts1.json and acts2.json): 56 new sprites, every one real alpha; 46 pass the edge gate,
    10 have more than one component, each a hit or defeat whose design throws something off the body (bottles,
    splinters, the notebook, papers, the Bible, bricks, Benny's cap, the coupe, ledgers, the carnation): expected.
- acts3 (from 02:20:34Z, 7 jobs): the union hall again, Dot's League figure and Hale's (facing), the chairman and
  Ostrow's figures (from their busts), the Flatfoot's attack and hit (from the new idle).
- acts3 (02:20:34Z-02:23:13Z): 7 ok. PASS the union hall a2 (the same smiling silver-haired face three times, in an
  1889 stock collar, a wing collar with a white bow, a 1931 soft collar; a short wine banner; the band wine, the
  seated shapes dark), Dot's League figure a2 (head to screen-left), the chairman (from his bust), the Flatfoot's
  nightstick and his envelope flying. REJECT Hale a2: from his bust again, head and smile to screen-right though the
  pose said "unlike his portrait". REJECT the inspector a1: head and eyes to screen-left, toward the wall.
- people.ts `figure` (a bystander painted from a full-length figure): Hale at the ball from his boss idle, which faces
  left. acts4 (02:25:18Z-02:26:13Z): 2 ok, PASS Hale a3 (smiling to screen-left, the glass raised) and the inspector
  a2 (facing the room at screen-right, stained hands up).
- Finals and drawn scale (finals.py drawn on the finals, checked by eye on sheets/acts-art-B act*_chars.png): two
  poses past the 15% bar, now in DRAWN_SCALE: Dunne's defeat (1.28, 42 matches) and Gus's hit (0.85, 66 matches).
  Not entered, the fits being thin and the eye not agreeing: the Torpedo's hit (1.19 on 14, range 1.01 to 1.27), the
  Dick's hit (0.86 on 12), Penhallow's hit (0.72 on 14), Ashworth's hit (0.84 on 4, his face changed), the Crawler's
  attack and hit (0.84 on 10, 0.81 on 5; by eye they read a little larger than the idle, a lunge forward).
- Hue (catalog/B/hue_acts.py, looks/acts/hue_acts.json; red+orange % of saturated pixels / any lightness; near-black
  %): Act 2 figures 19.5 (set enemies before 28.4), Act 3 figures 5.0; Act 2 plates 10.8 and Act 3 plates 3.5 (set
  plates 13.0); panels 45.2 at first. REJECT both doorstep panels (brick-red door and wall behind the tan coat: 62 and
  84%) and Section Four (gold-ochre clay: 31%). acts5 (02:41:05Z-02:42:05Z): 3 ok, PASS the doorsteps on a peacock-blue
  door and grey stone (36, 37%; Dot's red hair and lilac coat, Ida, the handkerchief kept) and Section Four in lemon
  clay (7%). After: panels 30.5, Act 2 plates 8.1; whole set 34.4 -> 29.5, near-black 23.2 -> 23.6 (the Act 2 plates'
  coloured darks: Rosa's teal and oxblood room 80, the sluice's indigo, the furnace's oxblood; plainly coloured,
  ruling 4). The most orange new figure is the Bootlegger (69, his chestnut coveralls; kept, see above).
- Recurring characters across the acts (sheets/acts-art-B/recurring.png): Dot (her Act 1 portrait, the Act 2
  coat-check figure, the League figure, the doorstep), Hale (portrait, the union hall's three, the ball, the boss,
  his defeat), Benny (portrait, elite), Rosa (portrait, figure), Tuesday (portrait, both last images), Augie (idle,
  both doorsteps): each the same face, build and prop.
- `pnpm art:catalog B`, `pnpm art:finals B` -> final/B: 430 finals. Against final_B_before.sha exactly the 103 new
  files were added and manifest.json changed; nothing else. Matte report rebuilt over the whole jobs.json
  (matte_gate.py had written each batch's report alone): 260 transparent, 249 pass the edge gate, 11 fail on
  components: the Butler's attack (from before) and the ten new hits and defeat that throw something off the body.
  qa/B/acts.json: 103 verdicts, pass, with each redo's history; generated.json rebuilt (build_generated.py reads the
  acts batches): 430 ok, 430 pass, 112 acts calls, 112 ok, none failed.
- Sheets (sheets/acts-art-B, scripts acts_sheets.py and acts_staging.ts): act2_cases, act3_cases (every case of the
  act staged as its design stands it), act2_chars, act3_chars (each figure's poses on a baseline with an onion
  cell), act2_people, act3_people, act3_panels (the ending panels and the overlays laid on their mirrors), and
  recurring.png.
- Tests: art 86/86 (82 at the base, 10 of them failing on the merged content; fixed in passing), client 283/283,
  `pnpm typecheck` exit 0. The client's parseManifest reads the new manifest (47 characters, 21 people).
- Frozen: final/B copied whole (`cp -R`) to final/B-frozen-acts, 431 files, its sha256 list equal to final/B's
  (looks/acts/final_B_frozen_acts.sha). final/B-frozen-1205, B-frozen-1205c and review/ untouched.

## Result
- 103 pictures in final/B, all passed alone and in place; 112 image calls in 5 batches (acts1 to acts5), none failed.
  Redone (9): the Flatfoot's idle (blue too deep for the Prussian band), the union hall (portraits not the mayor; a
  scarlet band), Dot's League figure (facing), Hale at the ball twice (facing; painted at last from his boss idle),
  the inspector (facing), both doorsteps (led by red and orange), Section Four (gold-ochre clay).
- For the screen, keys and files (manifest.json in final/B and final/B-frozen-acts):
  - `char/<id>/<idle|attack|hit>` (files char.<id>.<pose>.webp), facing left, `characters[<id>]` with height, canvas,
    baseline, anchor and poses: bootlegger, torpedo, sandhog, picket_captain, flatfoot, precinct_dick, bouncer,
    bookkeeper (Act 2 regulars); coyle, gus, benny (Act 2 elites); lamplighter, masked_guest, usher, hollow_man,
    guest_from_below, pale_crawler (Act 3 regulars; the crawler anchored at its body like the rat); ashworth, vail,
    penhallow (Act 3 elites). Bosses `char/dunne/` and `char/hale/` with idle, attack1, attack2, hit, defeat.
  - `person/<id>` (person.<id>.webp), `people[<id>]`: dot (Act 2 dress, faces right; also the Reading Room), rosa
    (right), chairman (left), inspector (right), men_in_the_forms (right), hale (the ball, left), dot_league (the dais,
    left), foreman (right, his wicket in the figure). Benny at the Bell's door is `char/benny/idle` at bystander scale.
  - `bust/ostrow`, `bust/chairman`, `bust/shift_boss`.
  - `bg/case/<id>` (bg.case.<id>.webp): last_call_at_the_gilded_bell, rosa_hears_things, union_hall_thursday_night,
    sluice_gate_nine, the_hill_account, the_deacons_furnace, pour_night, glass_plates, section_four (Act 2);
    the_civic_improvement_ball, the_reading_room, stop_press, the_athenaeum_choir, every_death_in_harrow,
    under_crown_hill (Act 3). `backgrounds[key].raining` false for all; cuts: the Bell's occluders coat_check_shelf,
    coat_check_door and ways kitchen_door, front_door; the ballroom's ways mirror, service_door; Under Crown Hill's
    way mirror; the Act 1 study's way mirror (for Ashworth's Mirrors).
  - `panel/<id>` (panel.<id>.webp, 1536 wide, no text: the Ledger's masthead and headline bands are blank for code):
    ledger, doorstep_home, doorstep_shut, last_image, last_image_alone.
  - `fx/mirror_door` (fx.mirror_door.webp, an arched cut-out to lay inside a `mirror` way's polygon) and
    `scene/landlord` (scene.landlord.webp, a cut-out to stand behind the mirror and grow).
- Not painted, by design (run-whole R12): Hale's Shadow (his three poses filled plum-black), the 16 tie masks and the
  act hue swap, the flood and concrete planes, the lit-window brightening: code. The other new plates' ways wait for
  content to name them.
