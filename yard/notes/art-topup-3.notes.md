# Style B pulp top-up 3: Augie facing left and watching, the Debtors, Study's tile; then a frozen copy

Run: 2026-12-05. Goal: paint what the stage and the board still need, to the finished set's standard and by its
pipeline (top-up 2's notes are the method), then freeze final/B whole at final/B-frozen-1205c for the client's
builders. Paths owned: yard/tools/art/**, docs/yard/noir/style/packet-B.md (tables only), art-runs/yard-noir/** except
final/B-frozen-1205 and review/, this file. Read only: yard/packages, the yard-screen and yard-core2 worktrees. Image
calls: codex_image.py batch -j 3, one batch at a time.

## Plan
1. Read top-up 2's notes, packet B, BRIEF 5.1, the screen's asks (yard-screen screen-art-asks.md), the staged cases
   (yard-screen content-noir act1) and their first turns (yard-screen shots/v2/m3). Baseline tests.
2. Tool: rows for `char.augie.book.left`, `lens.left`, `look`, `look.left`; the Debtor figures (rows, prompts, finals,
   the manifest's cast map); Study's tile picture. Packet B's Legs and shoes rows for the Debtor figures.
3. `pnpm art:catalog B`; jobs.json differs only by the new keys; batches; matte gate.
4. Look at each alone and in place at game size; redo with a recorded reason.
5. Finals, hue, sheets, tests, commit; copy final/B to final/B-frozen-1205c.

## Findings from reading
- The screen's asks (yard-screen screen-art-asks.md, newest item 5, 2026-12-05) want four left poses; top-up 2 made
  lips.left, force.left and boot.left, so `book.left` (The Gray Homburg's bill of lading) is the one left undelivered,
  and it is item 1 of this run. Item 6 (Sneaky Pete) was delivered by top-up 2. Items 1 to 3 (ways, occluders, the
  rat's size and anchor) were delivered by top-up 2 into final/B's manifest; the screen saw them missing only because
  it runs on final/B-frozen-1205, which predates them. The new freeze carries them.
- Ten of the 27 first turns (m3/stage.json) stand Augie in `lens`, the crouch: the coat lining, the study's search,
  the mark by matchlight, spot the dips, which one has it, what they took, watch the shells, find her, which cart,
  through the payday crowd.
- Rest and Fence on the board (yard-screen run/Board.tsx OffDuty) are `bust/doc` and `bust/rosa`: transparent
  1024-px squares, the figure cut by a straight line at the bottom, shown on the paper-coloured tile (`.duty-face`,
  `background: var(--paper)`). Study's tile is a code-drawn book mark.
- Debtors (content boss.ts DEBTOR_FACES): June Lacey, Leon Hatch (Night Court), Fritz Haller (the Anchor), Stanley
  Kowalczyk (the School on Cable Street), fallback "a yard man". Core's castName (engine/encounter.ts) never shows a
  name twice among standing enemies, so each named Debtor is one at a time; the fallback can repeat, and up to three
  Debtors stand (Open the Ledger up to 3; Sorkin's Vault opens on three). A run whose cold open was not Night Court
  and that closed neither the Anchor nor the School meets three yard men at once.

## Decisions

## Progress
- Asked of the Debtor screen (my reading, for the report): each Debtor is drawn as a person; a named one from that
  person's bust (bust.june, bust.leon, bust.haller, bust.stanley in raw/B) so the figure is the face on its disc; the
  attack and hit from the figure's own idle; three yard men, no two alike; one woman (June) and six men.

## Decisions (made)
- Debtor figures (yard/tools/art/debtors.ts), seven, each `char/<figure>/<idle|attack|hit>` facing left, in the art's
  rows after the Debtor's own (which still show the Mugger's art until the screen draws the figures): debtor_june (the
  task's woman in a thin coat and cloche, her bag held up like a shield), debtor_leon (his slate pinstripes, hands up
  open, no razor), debtor_haller (white undershirt, red braces, his cap crushed in his hands: the task's man in braces),
  debtor_stanley (singlet, taped hands, a bad guard: fists up badly), debtor_yard_man_1 (thin, fifties, green-and-cream
  striped shirt, braces, hat crushed in his hands), debtor_yard_man_2 (short clerk in brown tweed and bowler, fists up
  badly), debtor_yard_man_3 (lanky youth, light grey overcoat, hands empty). Their hit is packet B's hit words, as every
  enemy's. Heights 0.88 to 1.03 of the detective. Legs and shoes in packet B's table (seven rows), each 20 or more ΔE
  from every band a Debtor can stand on (the test now stands the figures wherever content stands a Debtor).
- Manifest `casts.debtor`: cast name -> figure ids in the order the screen takes them (finals.ts casts). The screen's
  rule: a Debtor showing name N is drawn as the first figure in casts.debtor[N] no other standing Debtor is drawn as;
  with no list or every figure in use, the Debtor's own art (the Mugger's, characters.debtor `shows: mugger`).
- Study's tile: `duty/study` (a new art kind, `duty`; file duty.study), square and transparent like the Rest and Fence
  busts, centred on a 1024 square by the finals as a bust is; its own background line (DUTY_BACKGROUND), because the
  objects' line forbids a table or surface.
- Augie: `book.left`, `lens.left`, `look`, `look.left` (rows.ts EXTRA_AUGIE_POSES, jobs.ts AUGIE_POSE words), all from
  his sheet. `look`: standing, weight on one leg, hat brim low, eyes narrowed across the room, the far hand in his coat
  pocket and the near hand at his chin.

## Progress (2)
- Tests 76 -> 82 (6 new: the four poses' words, the Debtor cast coverage, the Debtor prompts, Study's tile, the finals'
  casts and Debtor geometry). `pnpm art:catalog B`: jobs.json differs from jobs.before-topup3.json by exactly the 26
  new keys, nothing else changed; sheets.json identical. Committed fc4d4726.
- topup7 (10:00:22Z-10:04:05Z, 3:43): 12 ok, 0 failed. Matte: every one real alpha, 1 component, edge_px 1.
  - PASS alone: book.left (head bowed to the left over the notebook), lens.left (crouch, the match low in the taped
    near hand), look and look.left (standing, hand at the chin, the other in the pocket, eyes across the room); June,
    Leon, Haller, yard men 1 and 2 (looks/topup3/alone/debtor_idles.png).
  - REJECT debtor_stanley idle: face, eyes and guard to screen-right as his bust faces (amendments.json pose, as the
    desk sergeant's in top-up 2). REJECT debtor_yard_man_3 idle: my words "glance back over his shoulder" turned his
    face to screen-right (debtors.ts reworded). REJECT duty/study a1: red-brown desk, orange-tan cork, brass lamp,
    yellow pencil, 47.7% of pixels saturated red or orange (Rosa's bust 49.7, Doc's 34.7): a picture led by brown and
    orange; reworded to cool walnut, Prussian-blue felt, a nickel lamp, a black pencil.
- topup8 (13 jobs): 13 ok. PASS Stanley a2 (guard and face to screen-left), yard man 3 a2, the five figures' attack and
  hit except: REJECT yard man 1's hit: his hat back on his head, though idle and attack hold it crushed (amendments.json
  replace). PASS duty/study a2: green-shaded lamp on a nickel stem, the open notebook with a black pencil, a white cup,
  four index cards on Prussian-blue felt; red+orange 24.1% (from 47.7), near-black 40.7 (the walnut and the felt, both
  plainly coloured, packet B ruling 4).
- topup9 (5 jobs): 5 ok. PASS Stanley's and yard man 3's attack and hit, yard man 1's hit a2 (hat in his hand).
