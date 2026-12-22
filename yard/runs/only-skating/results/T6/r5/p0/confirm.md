# T6 r5 p0 confirm: the referee's gate findings, read again

Stage T6 (style) of `only-skating`, round 5 (an amend-packet round), 2026-12-20. I am the second reader. I fixed
nothing and add no finding. Paths are from the graphics lane's root unless they start with `run/`.

**In one line.** All three of the referee's gate findings are mended, each held by a test that failed at the base.
Nothing goes back open.

## What I opened and ran

- The referee's result: its three `of: "gate"` findings (1 to 3, worst 2 each). Its findings 4 to 6 are `of:
  "tuning"` for T3, T7 and G1, and its six readings are the owner's: not this seat's. Then
  `run/results/T6/r5/p0/fixer.md`, and the lane as it now stands.
- `pnpm yard check --stage T6 --game only-skating`, in the lane: `art.hue-spread` pass (64), `art.public-paths` pass
  (200), `art.vibrancy-and-busyness` pass (70).
- `yard/games/only-skating/client/test/vigil.test.tsx`: 49 of 49 pass. The client's tests: 256 of 256. `tsc` on the
  client and on its tests: exit 0.
- `python3 art-runs/yard-only-skating/style/vigil/keep.py --check`: exit 0. No file of `client/skin/` is newer than
  the renders, so the kept pictures the tests read are the current code's.
- `belongs.py check` on the packet, the test and every `.ts` of `client/skin/` and `client/skin/render/`: exit 0.
- The base run of the three new tests, kept in the fixer's scratch: all three failed there.
- By eye: `final/vigil/bg.park.last`; screen 9 at 1024 x 768 (whole and 4x on Scuff), 1280 x 720 and 2560 x 1440;
  screen 11 at 2560 x 1440; screen 3 at 1024 x 768; `proof/panel.changes_fight` whole and 4x; `proof/panel.changes`;
  the Receiver's `idle`, `attack` and `hit`; `proof/panel.lineup`, whole and cropped on the Bailiffs and the Receiver.
- The fight-size measure, run again with the test's own script: the same counts as the fixer's report.

## The findings, one by one

| # | Referee's finding (worst) | Verdict | Where, and the test that holds it |
|---|---|---|---|
| 1 | The Last Park's joint lines hang Scuff, Velvet and a Bailiff on wires (2) | Mended | `park()` in `yard/games/only-skating/client/skin/collection.ts` draws no joint cords; the file has no `seam` left. `final/vigil/bg.park.last` shows bare banks: coping, rails and the stair's posts only. On screen 9 at all three sizes and on screen 11, no line runs down the banks to a head, and Velvet hangs with nothing above her. Test: "keeps the Last Park's concrete unmarked, so no line runs down its banks to end at a figure". It reads screen 9 at 1024 x 768 and 2560 x 1440. At the base it found lines ending at figures at 0.18, 0.42 and 0.86 of the width. Screen 11 is checked by eye only |
| 2 | What a blessing does to her does not show in a fight (2) | Mended | `yard/games/only-skating/client/skin/changes.ts` draws each change bolder at the stage's detail. On screen 9 at 1024 x 768, at the size a player sees: violet eyes, a violet cut on the forearm, and long dark fingers past the gloves that change her outline. The crust is a lumpy grey growth past the right elbow and the knee, with violet in its cracks. It no longer passes for a tidy pad. Test: "shows each blessing's change on her at the size she stands in a fight at 1024 x 768", on the rendered proof `proof/panel.changes_fight`. That proof is Scuff at a fight's size, on the fights' slate and on the Last Park's concrete. Moved pixels, slate and concrete: cut 80 and 80, crust 269 and 230, eyes 74 and 74, fingers 145 and 156; the unblessed check moves 0. At the base the eyes moved 5. The test reads the proof, not screen 9 itself; screen 9 and screen 3 I read by eye |
| 3 | The Receiver's outline is a film's horned villainess (2) | Mended | `yard/games/only-skating/client/skin/receiver.ts`, `heads.ts` and `costume.ts`. Her own cropped head wears horns of a Bailiff's curve, which spread outward. Her long coat is fitted at the waist and open over two legs that run into the shadow pool. The hooked blade is held low and forward. In the lineup beside the Bailiffs she reads as their kin, a horned shadow in a coat. Nothing is left of the robe to the floor and the upright staff. Test: "draws the Receiver as the collectors' kin, not a robed horned queen". At the base her low band showed ground between her legs on 0% of rows. The research's row for the film waits on ask `T6-belongs-horned` (to words). The packet's "Belongs to one work" table holds it off until then, and `belongs.py check` exits 0 |

## Open

None. No finding goes back for a look round.

## Done

- Read the referee's three gate findings and the fixer's report, and checked each against the lane as it now stands,
  by eye and with its test.
- Ran the gate, the look's tests, the client's tests, the typecheck, the finals' currency check and the names check
  again: all pass.

## Left

- The fixer's own open line stands: the finest crack branches in the crust are hard to follow at 1024 x 768. The
  crust's patches and their violet read. It is no gate finding.
- Screen 11 has no test of its own for the joint lines; I read it by eye.
- Asks open around this stage, none this seat's to close: `T6-belongs-horned` (words), `T6-kept-result` and
  `T6-look-near` (harness), and `T2-client-pins` and `T2-gods-answer` (to graphics).
- The merged head was not built here. The gate merges the trunk first.

## Late notes

I read the file at the start, at each append to my notes and before this report: 208 rows, LN257 to LN636. No row
was added while I worked. The result lists each one.
