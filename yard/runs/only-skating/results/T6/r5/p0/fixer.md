# T6 r5 p0 fixer: the referee's three gate findings, mended

Stage T6 (style) of `only-skating`, round 5 (an amend-packet round), seat `fixer`, 2026-12-20. Work is in the graphics
lane, uncommitted. Paths are from the lane's root unless they start with `run/`.

**In one line.** The referee's three gate findings are mended, each with a test that failed at the base. The Last
Park's banks carry no joint line now. Her four changes read at the size she stands in a fight. The Receiver wears a
Bailiff's horns and a long coat open over her legs, and holds the hooked blade low. The Codex agent drew all of it in
three turns. The gate passes.

## The findings and what changed

Every test is in `yard/games/only-skating/client/test/vigil.test.tsx`, in the describe block "the look as the referee
of T6 r5 read it". All three failed at the base.

| Finding | What changed, and where | Test (it begins) | At the base, and now |
|---|---|---|---|
| 1. The Last Park's joint lines hang Scuff, Velvet and a Bailiff on wires | `park()` in `client/skin/collection.ts` draws no `seam` cords. These were four joints down the far bank. The fourth one also ended at the left Bailiff's hook. The coping, the rails and the stair's posts stay | "keeps the Last Park's concrete unmarked" | A thin, near-upright line ended within 5 pixels above a figure of the mask at 0.18, 0.42 and 0.86 of the width (1024 x 768), and at 0.59 (2560 x 1440). Now there is none at either size, and none on screen 11 either |
| 2. What a blessing does to her does not show in a fight | `client/skin/changes.ts`, drawn bolder at the stage's detail than close up. The cut has a black heart, two violet lips and a soft light on the sleeve. The eyes are violet points whose light fills the sockets. The crust is a matte grey shell in broad lumps that spreads past the elbow and the knee, with violet hairline cracks. The fingers are a joint too long, thin, past her gloves, black with violet at the knuckles | "shows each blessing's change on her at the size she stands in a fight at 1024 x 768" | Pixels of hers a change moves (dE 20 or more), on the slate and on the concrete. Cut: 45, 45, now 80, 80. Crust: 62, 59, now 269, 230. Eyes: 5, 5, now 74, 74. Fingers: 10, 13, now 145, 156. Violet: cut 41, eyes 57 and 66, crust 57 and 59. Fingers outside her outline: 141 and 150. The unblessed check moves 0 |
| 3. The Receiver's outline is a film's horned villainess | `client/skin/receiver.ts`, `heads.ts` (the Bailiffs' horn curve, shared; every Bailiff picture is byte for byte the same) and `costume.ts`. She has her own cropped head with a Bailiff's horns. Her long coat is fitted at the waist and open from it to mid-calf, over two legs that run down into the shadow pool. The hooked blade is held low and forward, its point to the foe | "draws the Receiver as the collectors' kin, not a robed horned queen" | Her horns' rise over her head, in head units: 37.5 against a Bailiff's 28.6, now 28.2. Blade top: above the foot of her head, now under it (-0.04 against 0.18). Blade: it stood taller than its length, now it lies longer (0.59 by 0.38). Rows of her low band with ground between her legs: 0%, now 100% |

**The measuring frame for finding 2** is the seat's, so the drawing agent could not move it. It is a new proof,
`proof/panel.changes_fight`, set out in `client/skin/render/sizes.ts` (`CHANGES_AT_FIGHT`), drawn by
`client/skin/render/page.ts` and kept by `keep.py`. It shows Scuff as a composed fight sizes her at 1024 x 768: about
135 pixels tall, in her riding pose, at the stage's detail. She stands on the two grounds she is seen against (the slate
behind her in Acts 1 to 3, the Last Park's concrete), in seven copies: unblessed, each change, unblessed again, and all
four. The copies stand a whole number of pixels apart, so two of them differ only where their changes do. The second
unblessed copy stands in the middle, where the print's dark corners differ most from the first, and the test holds it
to 3 pixels moved. The thresholds come from the referee's reading. At 59 to 62 pixels the crust read (as a pad); at 45
the cut was "a faint line". So each change must move 60. The cut and the eyes must show 30 pixels of strong violet, and
the crust 10. The fingers must move 30 pixels past her outline.

## How it was made

The Codex agent (`gpt-6.3-astra`, reasoning `xhigh`) drew every change in three turns on one fresh thread, the most
LN526 (3) allows a seat. The briefs are `codex/brief-f1.md`, `-f2.md` and `-f3.md` in the seat's scratch.

- **f1** (13 min) made all three mends.
- **f2** (16 min) fixed four faults the seat saw. The no-pass panel now follows the fights. My f1 brief had listed it
  as a picture to keep, and Codex kept it with a special case in `fight()`; that special case is gone. The Receiver's
  coat had read as shorts. The crust had read as white ice. The cut had read as a strip light up close.
- **f3** (13 min) fixed one: the crust had read as fur. It is now a hard grey shell.

A render service in the scratch ran the pinned `render.ts` for Codex, whose hash never changed. It is stopped, and no
browser or agent is left. Codex wrote only in `client/skin/`, with no test edit and no git change. I opened the Receiver
in three poses, the lineup, both proofs and screens 2 and 9, and the crust and the cut close up.

49 of 142 renders changed: `bg.park.last`; the Receiver's three poses; `panel.lineup`, `panel.changes`,
`panel.changes_fight` and `panel.no_pass`; screens 1 to 3 and 6 to 11 at every size, and the masks of screens 2, 3 and
7 to 11. Everything else is byte for byte the same: every other figure, Scuff unblessed in `char.player.*`, the home,
the run page, the cards, the gift and both scenes.

## Measured

- **The gate** (`pnpm yard check --stage T6 --game only-skating`, in the lane): `art.hue-spread` pass (64),
  `art.public-paths` pass (200), `art.vibrancy-and-busyness` pass (70).
- **Kept pictures:** `keep.py --check` exits 0. `refs.mts` wrote `docs/yard/only-skating/style/references.json` again.
  Its lines barely moved: the cast's strong colour is 12.2% (floor 10.9%), the kept screens' least strong colour 6.9%,
  and the outline line is unchanged (median 25.2).
- **Screens** (Codex's measures, 1024 x 768 / 2560 x 1440): screen 1's figure band is 11.83% / 10.46%, under its
  lines of 12.1% / 10.7%. Screen 9's stage is at L* 28.8 / 26.6. All 42 kept figure outlines pass.
- **Code:** `tsc` is clean for the client and its tests. `page.ts` and `sizes.ts` typecheck too, apart from the
  font CSS imports they already had. The client tests pass 256 of 256 (253 before, 3 new). `pnpm gfx --game
  only-skating` is green. `belongs.py check` exits 0 on the packet, the test, every file of `client/skin/`, `page.ts`,
  `sizes.ts` and `keep.py`.
- **Packet:** `docs/yard/only-skating/style/packet-vigil.md` now says what changed. It covers the Last Park's bare
  banks, the four changes as drawn and their fight-size proof, and the Receiver in the cast table, its paragraph and its
  colour line. A row in "Belongs to one work" holds off the film's dark fairy. Section 11 records the three Codex turns
  and what the tool did badly.

## What I kept, and why

All of round 5's revise stands apart from the three findings: the four gods and their shapes, the offer, the debts,
the bar, the feat, Act 4's two places, Velvet's poses, the Bailiff's sign, the drop ships and every earlier figure.
The referee found no gate fault in them. Its later-stage findings (4 to 6) and its readings for the owner are not a
fixer's, and I did not touch them.

## For the round's checkpoint

`docs/yard/only-skating/style/references.json` is the one trunk file this seat changed beyond the revise. Its `Kept:`
line in the revise's command becomes: `LN518: the picked style is vigil, so its cast, screens, scenes and outline lines
are recorded again; LN613: Act 4's two kept screens are among them; T6 r5 referee findings 1 to 3: the screens and the
Receiver the mends redrew are measured again`. Every other file this seat changed is new in the lane. Ask
`T6-kept-result` still stands.

## Decisions

1. **The crust carries the gods' light in its cracks.** The story gives the crust no light. The referee asked only
   that it not pass for a pad. Violet hairline cracks, like a board's, make it plainly the gods' and not gear. To
   overrule: drop the `grind` violet expectation from the test, and Codex removes the cracks.
2. **A change is drawn bolder at the stage's detail than close up.** The other way was one drawing at every size, too
   loud close up or lost in a fight. To overrule: give `changes.ts` one drawing and lower the test's floor.
3. **The Receiver's horns are the Bailiffs' own curve, shared through `heads.ts`.** The referee asked for exactly this.
   The test holds the rise over her head to a Bailiff's. The curve's shape I judged by eye. To overrule: give her horns
   of her own under the same rise.
4. **Thresholds of 60, 30 and 10 pixels.** They come from the referee's own reading of what reads and what is faint at
   this size. To overrule: change the numbers in the test.

## Done

- The three gate findings are mended, each with a test that failed at the base. The gate passes, and so do the
  client's 256 tests, `pnpm gfx` and the names check.
- The fight-size proof, the packet and the references are current.

## Open

1. The finest crack branches in the crust are hard to follow at 1024 x 768 against the slate. The crust's patches and
   their violet read; the branches do not.

## Left

- Screen 1's figure band at 2560 wide is 10.46% against its line of 10.7%, the closest of any screen. It did not move
  this round.
- The referee's findings 4 to 6 are for T3, T7 and G1, and its six readings are for the owner.
- The research's row for the film's dark fairy waits on ask `T6-belongs-horned` (to words). The packet's table holds
  it off until then.
- The merged head was not built here. The gate merges the trunk first.

## Late notes

I read the file at the start, at each append to my notes and before this report. It had 208 rows, LN257 to LN636.
LN636 arrived while I worked; it is placed at T3. The result lists every row.
