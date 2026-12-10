# T4 r3 p0 fixer: the verifier's five findings, fixed

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, head `73975ee62`. My work is uncommitted in the lane,
as the brief asks: the gate's checkpoint commits it. Paths are from the lane's root. Scratch:
`yard-trunk-lanes/delve/scratch/T4/r3/p0/fixer`.

## Read this first: the lane takes the trunk at the gate

LN67's member, content `movesShown`, is core's since harness unit HO (`264ce843b`). The trunk holds HO and the lane
does not. The brief forbids a commit, so I did not merge the trunk into the lane. The gate does it: `advance` commits
the round's work, then merges the trunk, then reads the checks (`trunkAtGate`, `harness/cmd/advance.ts`).

- The merge is clean. `git merge-tree` of the lane's head and the trunk has no conflict. Since the lane's base, the
  trunk changes no file under `yard/games/delve/` or `docs/yard/delve/`, and no dependency: it adds one script line
  to `yard/package.json`.
- In the lane alone, before that merge, `tsc -p games/delve` reports 2 errors and 1 test fails. All three come from
  the missing member: `movesShown` is not in core's `Content` yet, and the text game prints no "Moves:" line.
- I verified everything on a scratch copy of the lane merged with the trunk (`m/` in my scratch). After each run that
  copy's `games/delve` and `docs/yard/delve` matched the lane's (`diff -rq`).

## What I changed

| Finding | The fix | Its test |
|---|---|---|
| 1. LN67: the content does not set `movesShown` | `movesShown: true` in `content/index.ts`, with a dated comment naming LN67. The text game now lists each foe's moves in order after its line. Stale lines corrected: the comment at the head of promise 27's block in `test/course.test.ts`, the comment on `light.order` in `mechanics/course/index.ts`, synthesis 16.1 item 4, 16.2 row 27 and 19 item 7. | `course.test`: "promise 27: in the Old Country the text game lists each foe's moves in order, lit or not, and marks the next only while its intent is read". It reads every foe of the six Old Country fights, unlit and with a Lampstone standing. The break: "a pack that does not make the order public (no `movesShown`)". |
| 2. The leaf's term is held only by "on or off" and "the deck holds a Drive Home" | Four examples on the term's position. In each, the searching player lays two Chisels. Count: a Lampstone in hand where the Cairn was. Share: a deck of eighteen. Horizon: the Great Tor at 40 health. Weight: the Tor at 28. Each has a break. Count, share and horizon are planted copies of `value.ts`. The weight's break uses `Leaf.driveTerm` at 0.5 and at 1. | `value.test`: the four examples, four breaks, and a check that an unchanged planted copy passes every example. |
| 3. The rule text of `light.order` and `course.stands` is held only in part | Both rules' texts are now held whole. | `course.test`: "promise 27: the rule is the course's, in 2.11's words" (now whole), and "the rule for things that stand says a Lampstone leaves its block after its Work, and names no place". |
| 4. `risingAdds` has no caller | Deleted. `value.ts` keeps `risingTimes(n) - risingTimes(0)`. `risingTimes`'s comment, `value.ts`'s comments and 6.1 now name that sum. | None needed: the dead function is gone, so B05 has nothing to plant. |
| 5. `value.ts`'s weight comment says more than 13.13 shows | Corrected to 13.13: at a half the shipped expert's Act 1 falls, at the whole both shipped players' fall, and with the mend the first minute holds at every weight. 6.1's sentence is corrected the same way, with 13.13's numbers. | Comments and words only. |

- New helper: `test/helpers/planted.ts` (`plantedCopy`) is the planted-copy loader that `work.test` had inline.
  `work.test` and `value.test` both use it now, and `work.test`'s copy is deleted.
- New rows in synthesis 16.3: the term's four breaks, the pack without `movesShown`, and the two rules' words. Item 5
  of 16.1 names the term's four examples.

## Runs

| Run | Where | Result |
|---|---|---|
| `tsc -p games/delve` | merged copy | clean |
| delve's fast tests, 2 slots of the worker lock | merged copy | 21 files, 388 pass (376 before, 12 new) |
| delve's two soak files, 2 slots | merged copy | 8 pass |
| the gate, `pnpm yard check --stage T4 --game delve` | the lane, and the merged copy with `--runs` in my scratch | both: `mechanic.contract` pass (7), `mechanic.scales` pass (22), both advisories pass |
| `tsc -p games/delve` and the fast tests | the lane, before the trunk merge | 2 errors and 1 failure, all three from `movesShown` (above) |

I did not run the whole-game loop, which is the integrator's. My change moves no number a measure reads, so I did not
read the first minute or the routes measure again. No player reads the new `moves` list (`grep` of `packages/sim`,
`players`, `discover`), and the module's behaviour is unchanged.

## Deliberate breaks

These are the verifier's eight missed breaks, less B05 (its function is gone), plus one for LN67. Each one is a find
and replace on one file of the merged copy, followed by `tsc` and every delve fast test, then a restore. The runner is
`tools/run-breaks.ts` and the record is `logs/breaks.jsonl` in my scratch.

| Break | Caught by |
|---|---|
| W06: `light.order` loses its random pick and lost move | the rule's whole text |
| W07: `course.stands` says "On the meadow" | the rule for things that stand |
| V01: the term counts every built thing | the count's example (lays Lampstone and Chisel) |
| V02: the deck's share is 1 | the share's example (Cairn and Chisel) |
| V03: the term is paid over six Works | the horizon's example (and the weight's) |
| V06, V07: `DRIVE_TERM` 1, 0.5 | the weight's example, and the horizon's and the share's |
| M01: no `movesShown` | the text game's half of promise 27 |

I picked each example's position from a scan of the Tor's health against the real leaf and each plant
(`logs/term-scan.txt`). The real leaf's margin for two Chisels over the third thing is 1.1 to 4.6 HP at the four
positions, and each plant's margin the other way is 1.8 to 10.0 HP.

## What I kept, and why

Everything the round built that the findings do not name: the rules, the starter, the forks and their job, the keys
and ids, the meadow's sizes, `STAND_CAP` and `DRIVE_TERM` as numbers, the routes measure's reading and the first
minute. The brief keeps the last result as the base, and LN64 reopens no reading of round 4. Lines 105 and 2247 of the
synthesis still name `T3-text-moves`. Those are T3's record of what it decided, so I left them as written.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Leave the trunk merge to the gate, and verify on a merged scratch copy | Merge the trunk into the lane myself (`merge(delve T4): the trunk into the lane`) | The brief: "Do not commit". `advance` merges the trunk after the round's checkpoint and before the checks. The merge is clean and touches no delve path | Merge the trunk into the lane before the gate. The result is the same |
| Correct 6.1's weight sentence as well as `value.ts`'s comment | Leave 6.1 as round 4 wrote it (the verifier's choice) | It states a fact that 13.13's own table contradicts. The quarter weight, which is the reading, is unchanged | Revert the sentence in 6.1 |
| Delete `risingAdds` | Call it from `value.ts` as a sum over ranks | It had no caller. The sum it would make is `risingTimes(n) - risingTimes(0)`, which `value.ts` computes now | Restore it and sum it in `value.ts` |
| The weight's example pins a quarter by behaviour (the Tor at 28) | Hold only the count, share and horizon | The verifier asked for all four. A2 fits the leaf, and a change of weight is then made on purpose in that test | A2 moves the example with the weight |
| One planted-copy loader shared by `work.test` and `value.test` | A second copy of the loader in `value.test` | Same code, two callers | Inline it again |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN69. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place in the pack. Unchanged. |
| LN2 | taken | The course's turn is unchanged. My change moves no rule. |
| LN3 | taken | Drive Home counts what stands, of any kind. The term's count example holds it at the leaf too. |
| LN4 | taken | Building is what the scaler counts. The term's examples price building. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | No new name. The text game's new "Moves:" lines use the pack's own move names. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Each built thing is a block and a count. The term counts only those on the course (V01 caught). |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No key, id or tuning key changed. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Its (5): the Old Country's dark is unchanged. Its order is now read in the text game. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Checked through the harness's gate and tests under the worker lock. No stage work was done by hand around the harness. |
| LN18 | not mine | T6's. |
| LN19 | taken | The course and its noise are unchanged. |
| LN20 | taken | The base stands. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | Painting. |
| LN23 | taken | The forks are unchanged. |
| LN24 | taken | `movesShown` is the contract's member (core content). Nothing works round it. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in and no `it.todo`. The text game's half of promise 27 is a real example now. |
| LN27 | not mine | T5 round 2's work. The first minute is unchanged by this change. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | taken | The first minute's lines are not moved: no rule or number changed. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5 round 3's. No size changed. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | The text game's new line is the harness's wording of the pack's move names. No workshop word reaches it. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. `T7-lamp-place` stays open at A1. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | not mine | A3's and A2's. No size changed. |
| LN44 | taken | The term that prices Drive Home's partners is now held in all four parts. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | The rules stand, and no name changed. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | Rules kept. Words corrected only where they stated something false. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's (LN66). |
| LN53 | taken | The order of a foe's moves now reaches a player through the text game, and `light.order`'s whole text and the every-place Lampstone rule are held (W06, W07 caught). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | `scales` is unchanged. `mechanic.scales` passes. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. No process of mine outlives the seat. I ran the merged copy's gate with `--runs` in my scratch. |
| LN62 | not mine | T3's round 4. |
| LN63 | not mine | A3's. |
| LN64 | taken | The leaf's term is held by four examples and their breaks, and the weight's stated reason now matches 13.13. No reading is reopened. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | taken | The content sets `movesShown`. The text game's example and its break are in `course.test`. The lane gets the member when the gate takes the trunk. |
| LN68 | not mine | T7's art floor and intro. |
| LN69 | not mine | G1's provenance paths. |

## Done

- Fixed the verifier's five findings at their cause, in the lane, uncommitted.
- Added 12 tests. Nine are for the term: four examples, four breaks, and the check on an unchanged copy. One is for
  the rule for things that stand, and two are for the text game. `light.order`'s rule test now holds the whole text.
  All of them pass on the lane merged with the trunk.
- Showed each of the eight breaks caught. Ran `tsc`, the fast tests, the soaks and the gate.

## Open, worst first

1. The game's client fails `tsc` on `case "follow"`, and draws nothing for Drive Home's op. Ask `T4-drive-op`
   (graphics).
2. Promise 27 is on no fight screen: the plate that lists a foe's moves. Ask `T3-moves-order` (graphics).
3. The client's tier glossary names the old ladder. Ask `T4-tier-names` (graphics).
4. The client's words, intro and tests use the dropped story's names. Ask `T4-pack-names` (graphics).

## Not done

- In the lane, LN67's work is red until the gate takes the trunk: 2 `tsc` errors and 1 test. The merge is clean and the
  gate makes it.
- The open asks to gameplay placed at A1: `T7-lamp-place`, `T7-variant-titles`, `T7-prop-on-fell`, `T7-lamp-words`,
  `T7-spike-words`, `T7-dig-words`, `T7-forge-one-piece`, `T7-wall-mend-words`.
- Drive Home at the tool's seeds 1 to 12 and the second and third arranged routes are A3's (LN63). The order line on
  confirm seeds and the Ice Cave are T5's (LN65). The first hand is A2's (LN66).
