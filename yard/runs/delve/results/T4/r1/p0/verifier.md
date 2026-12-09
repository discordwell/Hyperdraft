# T4 r1 p0 verifier: the course and the noise, checked

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, at `ac68d8bc`. Paths are from the lane's root. I
changed nothing in the lane: every break below was made in a copy of the lane's `yard/` and `docs/` in my scratch
folder, and the copy was put back after each one.

## Verdict

The stage meets its bar. The gate passes, delve's tests pass, the plan, the screen marks and the forks file are
whole, and every break that section 16.3 names has a test that catches it. The code is right on every rule I tested.

The tests are thinner than the promises they name. I made 149 breaks of my own; 28 of them get past every test
(two more passed for good reasons). Each of those breaks a rule of the synthesis or a fork's switch, and the code as
built is right on each, so they are test gaps, not wrong behaviour. Three of them can make a T5 reading wrong without
any test failing. One fork arm changes two things at once. These are the findings below.

## What I ran

- `pnpm yard check --stage T4 --game delve` in the copy: `mechanic.contract` **pass**, 7 examined.
- Delve's fast tests (`vitest --project 'game*' games/delve/test`): 13 files, 188 passed, 10 todo.
- Delve's soak (`game.soak.test.ts`): 4 of 4 passed. `tsc -p games/delve`: clean.
- `bible/screens.json` read through `harness/reference/parity.ts`: 32 marks over the two tables (15 and 17 lines);
  `unmarkedLines` and `strayMarks` are both empty.
- `bible/plan.ts`: defining `course`, risk `noise`, five growth systems, four archetypes, the hub's four places, 23
  promises; counts `{acts 3, places 3, people 10, bosses 3, archetypes 4, spikes 4, seamsPerFight 1, promises 23}`.
- `bible/forks.json`: nine forks, 26 arms; each has a measure, a direction that is not a win rate, a player and a
  population; each fork that reads digs carries a `waits` line. LN23's three forks hold the arms LN23 asks for.
- Every pack name I could find (cards, foes, fights) against research.md's "Belongs to one game" list: none is on it.
- I did not run `pnpm game`: the integrator runs the whole-game loop.

## The plan's breaks (16.3)

Each of the sixteen has a test titled `break: ... caught by ...`. I read each: each plants the defect it names and
fails at the check it names. The first hand of three is planted through the `firstHand` switch, not in code; that is
fair, since the switch is the fork's.

## My breaks

One rule broken in one place, then delve's fast tests and the gate. 149 breaks over the Work, the row, the ladder,
the course module, its data and port, the noise, the tunings, the pack, the plan and the forks' measures. 119 were
caught. Of the 30 that passed, two are not findings: dropping one of the plan's five growth systems leaves four (L9
needs three), and `starterTier` is not read until X4b lands.

The gate caught only data faults (a `rime:N` the parser stops reading; a kind the noise sends with rime; a plan with
no risk module). Everything else is caught, or not, by delve's own tests.

The 28 that passed, with the rule each breaks:

| Break | Rule | Where |
|---|---|---|
| W7: a dig takes more than the seam holds | 2.9, promise 7 ("up to what the seam holds") | `work.ts` `dig` |
| W8: a Muffle to the left does not quiet a seam dig | 2.10, `noise.heard` | `work.ts` `dig` |
| W12: Topple throws down walls to its right too | 2.4, section 3 | `work.ts` `topple` |
| W13: Topple throws down Raise the Fold | section 3 ("every drystone wall") | `work.ts` `topple` |
| W25: Temper raises edges to its left | 2.4 ("no card changes a card to its left") | `work.ts` `edgeTiers` |
| W47: Chisel hits the nearest foe | section 3 ("the farthest foe") | `work.ts` `foesOf` |
| W48: Brace's Guard ignores its tier | section 3, 2.7 | `work.ts` `guard` |
| C3: a reach hit meets the walls | 2.8, promise 6 | `course/index.ts` `beforeBlock` |
| C10: the chassis's extra draw is dropped | 6.1 `draw` | `course/index.ts` `draw` |
| C16: `progress` reads Struck Lode's loose ore | section 3, promise 22 | `course/index.ts` `progress` |
| C23: night things shy outside the Fell | 2.11, `light.fell-shy` | `course/index.ts` `shy` |
| C33: a case's own longer seam is ignored | 2.9 | `course/index.ts` `init` |
| D1: `spikeWidth` does not reach the module's row | fork `spike-bill`, arm `spike-two-blocks` | `course/data.ts` `widthOf` |
| D2: the `dead` control is ignored | fork `fell-light`, control "Lampstone never laid" | `course/data.ts` `handOf` |
| P2: a used-up card goes to the discard pile | 2.6, through the engine | `course/port.ts` `usedUp` |
| P3: a toppled wall goes to the exhausted pile | section 3 ("they go to the discard pile") | `course/port.ts` `toppled` |
| N4: an arrival's level ignores the level the fight opened at | 2.10, `noise.level`; LN23 (3)'s bill | `noise/index.ts` `turnEnd` |
| F1, F2: a wolf not a night thing; a Noonman a night thing | 2.11's list of night things | `content/foes.ts` |
| FI2: the Fell sends a bear | 6.2 (the Fell a wolf) | `content/fights.ts` `SENDS` |
| FI3: fight 5 fought in the Salt | the simulation's fights in their places | `content/fights.ts` |
| FI4: no fight gives warmth | the kit's stand-in | `content/fights.ts` |
| I1: the pack gives energy 3 | promise 2 ("no energy") | `content/index.ts` |
| I2: the pack's top tier is 3 | 2.7, 4.2 (the Hall's forge raises to roots-metal) | `content/index.ts` |
| K3, F4, F5, I4: Sledge two wide; the Fell's resize off; the Tor at 130; no heal between fights | the draft numbers the pack ports | `kinds.ts`, `content/*` |

For 15 of these (W7, W8, W12, W13, W25, W47, W48, C3, C16, C23, D1, D2, P2, P3, N4) I wrote an example in the copy
(appendix). All 15 pass on the code as built, and each fails on its break. So the code is right; nothing holds it.

Why some are worse than others:

- **D1 and D2 are switches whose module path no test reads.** `forks.test.ts` checks that each arm sets its path,
  not that the module acts on it; `work.test.ts` tests `spikeWidth` on the fake port, which sets the width itself. If
  `widthOf` or `handOf` stops reading the switch, `spike-two-blocks` and the "never laid" control play exactly as the
  rule as decided, T5 reads a null difference, and every test passes. This is the dead-mechanism class.
- **N4 is the act count's weight.** A fight that opens a level up and then passes a mark must tell an arrival at
  level 2. Nothing tests a fight with both. Fork `spike-bill`'s bill reads exactly this.
- **C3: promise 6's example does not show its reach part.** By the time the Stair Watch's reach hits, both walls lie
  flat, so a reach that met the walls gives the same numbers. The promise claims it; the example does not exercise it.
- **C16: promise 22's proof says "`progress` does not move".** `work.test.ts` checks `c.dug`, never `progress`.
- **W25 is 16.3's "a card that changes the card to its left".** The break tests catch it for `next` and for a JSON
  `at`; Temper's `edgeTier` is a third way left, and nothing catches it.

## Other findings

1. **Fork `course-length`'s arm `four-four-five` changes two things.** The pack bakes the Salt's and the Hall's foe
   resize (1.25 health, 1.2 hits) into the foes. `sim.ts` `foeScale` resizes them only when their course is longer
   than four and five blocks, so the simulation's round-1 arm played them unresized (synthesis section 18: "Leave them
   ... `--set resize=false`"). On the module the arm plays a shorter course against foes sized for the longer one, and
   T5 would read the resize as the length's effect. The fork needs the resize as an arm's content path, or its
   measure must say the resize is held.
2. **Ravenous is 2 in the course's tuning; `sim.ts` adds 3** (`foesTurn`, `hungry`). The architect's tuning says it
   is at the simulation's draft numbers. Every Salt reading (forks `walls`, `won-fight`, `seam-pay`, `course-length`)
   plays a lighter dark than the simulation it is compared with.
3. **`CourseState.lightSet` is written and never read.** The Work sets it; the module's shy reads `lightStands`.
   Remove it or read it.
4. **`stoned` is emitted although nothing turns to stone.** The Work emits it after `port.stone`, which does nothing
   until X4b's `hesitate`; the course module emits `shied` only when `hesitate` returns true. The narration and the
   forks' event counts will show stones that never happened.
5. **forks.json says the reference player "never digs" until `value` lands.** Unit forks' own one-seed reading was
   the seam touched in 12.5% of fights. The waits lines should say "rarely" and give the reading, or T5 will treat a
   non-zero dig share as an error.

## The owner's rows

- **L9.** Met: the plan names five growth systems and the gate reads three or more. Of the five, the course's
  length, the ladder, and keepsakes with the house grow over a run. "The row" and "what stands" are a turn's
  combinatorics, and the deck itself (card rewards) is not named, though the chassis gives it. That is section 7's
  wording, not a T4 defect.
- **L17.** Met: `course` is the one defining module; the pack is a probe at draft numbers and holds no content
  design.
- **L2, P7, P17.** No core change by me. The integrator's core change (the fold reads the game's status table) has
  regression tests. My findings are test gaps, and the appendix holds an example for each that fails on its break.

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN25.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Checked: three acts and three places in the plan and the pack. |
| LN2 | taken | Checked: no energy in the pack, `canPlay` refuses every card, the turn is one row; fork `fell-turn` measures the budget turn. |
| LN3 | taken | Checked: `course.check` refuses `blocks` on a card and a case (its break test). The never-filling step is X4's stand-in and waits on X4b. |
| LN4 | taken | Checked the four verbs in the modules: the dig on the face, built things, the forge's menu, each place's dark. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Checked the pack's names against the list; none is on it. I added no name. |
| LN8 | not mine | The story's run layer; not built in T4. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Checked: width is the face's cost on both faces; built things keep their blocks. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No identifier I read carries the title or the hook; `story.test.ts` passes. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Checked (3) built things, (4) the forge, (5) each place's dark in the modules. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing is worked round by hand: X4b's parts wait by `WAITS` name. My findings ask for tests, not workarounds. |
| LN18 | not mine | T6. |
| LN19 | taken | Checked the noise billed later on the real module, through the forks job's populations. |
| LN20 | taken | Checked its lines in `fell-turn`'s and `spike-bill`'s directions; finding N4 bears on (3). |
| LN21 | taken | I stopped for nothing; each choice below says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | taken | Checked (1) to (3) as forks with the arms, measures and directions LN23 names; (4) and (5) in the synthesis. Findings D1, D2 and N4 bear on (2) and (3). |
| LN24 | taken | Checked: modules on the contract as it stands, X4b in `x4b.ts`, todos named by `WAITS`, a `waits` line on each fork that reads digs (finding 5 on its wording). |
| LN25 | not mine | The client's reader hooks are T7's. |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Breaks made in a scratch copy of the lane, restored after each | Planted copies loaded from a temp folder, as `work.test.ts` does | The brief: I change no code. `diff -r` of the copy against the lane after the run: no difference | none needed |
| A failure only in `work.test.ts`'s planted-copy block does not count as caught | Count it | Those tests fail when a break touches the line they plant, whatever the behaviour | Count them |
| An untested rule whose code is right is a finding, not a defect | Leave it out | The brief: "report every break that still passes as a finding" | Drop the test-gap rows |
| Severity: 3 for a gap that lets a T5 reading go wrong silently, 2 for a promise whose example does not show it, 1 for the rest | One level for all | D1, D2, N4 and the resize confound feed `forks.json`'s measures | Re-rank |

## Done

- Read the brief, worker.md, the late notes, all eight T4 reports, the synthesis (sections 1 to 12, 16 to 19), the
  X4 contract and its T4 steps, the gate's check, and every module, pack and measure file.
- Ran the gate, delve's fast tests, its soak and its typecheck in a copy of the lane; read the screen marks through
  the parity reader.
- Made 149 breaks and recorded which tests caught each; wrote 15 examples that each pin one uncaught rule.

## Open, worst first

1. The findings above, for a fixer: the 15 examples in the appendix (or ones like them) in delve's tests, and a pack
   test for the night things, the kinds each place sends, the fights' places, energy 0 and the top tier.
2. Fork `course-length`'s resize confound (finding 1).
3. LN23 (1)'s line of 44.8% was read under the simulation's leaf; the module's leaf prices a tier near 2 health
   (unit forks: 7.8% at one seed). T5 may find no `fell-turn` arm meets (a) for that reason alone.
4. X4b is not in the lane: value, hub, hesitate, an arrival's health, card words and the stepless case all wait.
5. Promise 3's "the forecast says so" is shown only on the fake port's `fired` calls; the real port ignores `fired`,
   and no production path shows a block's forecast yet (the client's, T7).

## Appendix: the 15 examples

They were run as `games/delve/test/zz-verifier.test.ts` in the copy. All pass on the code at `ac68d8bc`; each fails
on the break named in its title.

```ts
// The T4 verifier's scratch examples (not in the lane): each pins a rule of the synthesis that a deliberate break got
// past delve's own tests. Each passes on the code as built and fails on its break (scratchpad/mut).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, startEncounter } from "../../../packages/core/src/index.ts";
import { course } from "../mechanics/course/index.ts";
import { handOf } from "../mechanics/course/data.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { work as theWork } from "../mechanics/course/work.ts";
import { noise } from "../mechanics/noise/index.ts";
import type { CourseState } from "../mechanics/types.ts";
import { BLUESILVER, SLATE, callsOf, courseOf, eventsOf, fakeFight, hitsBy, lay, rulesOf } from "./helpers/fake-port.ts";
import { courseIn, deckOf, edit, fightOf, fixture, inHand, raise, read, withTuning, work } from "./helpers/course-fixture.ts";
import * as nf from "./helpers/noise-fixture.ts";

const plain = (over: Partial<CourseState> = {}): CourseState => courseOf("fell", { seam: { metal: 0, ore: 0, start: 0 }, ...over });
const BRACES = ["brace", "brace", "brace", "brace", "brace"] as const;

describe("the Work", () => {
  it("W7 2.9: a dig takes what the seam holds and no more", () => {
    const c = courseOf("fell");
    const f = fakeFight();
    theWork(c, [lay(1, "mattock", 2, BLUESILVER)], f.port, rulesOf("fell"));
    expect([eventsOf(f.calls, "dug"), c.seam.ore, c.dug]).toEqual([[c.seam.start], 0, c.seam.start]);
  });

  it("W8 2.10: a Muffle to its left quiets a seam dig: no dug event, a quiet one", () => {
    const c = courseOf("fell");
    const f = fakeFight();
    theWork(c, [lay(1, "muffle", 0), lay(2, "pick", 3)], f.port, rulesOf("fell"));
    expect([eventsOf(f.calls, "dug"), eventsOf(f.calls, "quiet")]).toEqual([[], [2]]);
  });

  it("W12 2.4: Topple throws down the walls to its left, not a wall to its right", () => {
    const c = plain();
    theWork(c, [lay(1, "wall", 2)], fakeFight().port, rulesOf("fell"));
    const f = fakeFight();
    theWork(c, [lay(2, "topple", 0)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "toppled")).toEqual([]);
    expect(c.built.map((b) => b.uid)).toEqual([1]);
  });

  it("W13 section 3: Topple throws down drystone walls, not Raise the Fold", () => {
    const c = plain();
    theWork(c, [lay(1, "fold", 0)], fakeFight().port, rulesOf("fell"));
    const f = fakeFight();
    theWork(c, [lay(2, "topple", 1)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "toppled")).toEqual([]);
  });

  it("W25 2.4: Temper raises no edge to its left, in a later Work either", () => {
    const c = plain();
    theWork(c, [lay(1, "temper", 1)], fakeFight().port, rulesOf("fell"));
    const f = fakeFight();
    theWork(c, [lay(2, "pick", 0)], f.port, rulesOf("fell"));
    expect(hitsBy(f.calls, 2)).toEqual([5]);
  });

  it("W47 section 3: Chisel hits the farthest foe", () => {
    const f = fakeFight([{}, {}]);
    theWork(plain(), [lay(1, "chisel", 0)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "hit").map((x) => x.foe)).toEqual([101]);
  });

  it("W48 section 3: Brace's Guard is M+1 at its own tier", () => {
    const f = fakeFight();
    theWork(plain(), [lay(1, "brace", 0, BLUESILVER)], f.port, rulesOf("fell"));
    expect(f.guard).toBe(9);
  });
});

describe("the course module", () => {
  it("C3 promise 6: a reach hit passes a STANDING wall", () => {
    const s = fightOf("three", [["wall", 0], ...BRACES]);
    const [w] = deckOf(s, "wall");
    const s0 = edit(s, (es, c) => {
      raise(es, c, w!, 0, { health: 50 });
      es.enc.player.block = 0;
    });
    const hp = (x: GameState) => x.run.hp;
    // Noonman 8 and the Cage-Tender's batter 8 meet the wall; the Stair Watch's reach 6 passes it and lands.
    expect(hp(s0) - hp(work(s0, "").state)).toBe(6);
  });

  it("C16 section 3 / promise 22: progress does not read Struck Lode's loose ore", () => {
    const c = { ...courseOf("fell"), loose: 2 };
    expect(course.progress!(undefined as never, c as never)).toBe(0);
  });

  it("C23 2.11: no night thing shies outside the Fell (the course asks nothing)", () => {
    const s = fightOf("salt", ["lamp", ...BRACES]);
    const lamp = inHand(s, "lamp")[0]!;
    const after = work(s, `${lamp}@0`).state;
    expect(courseIn(after).shied).toEqual([]);
  });

  it("D1 fork spike-bill: spikeWidth reaches the module's row (a spike two blocks wide in the hand)", () => {
    const g = withTuning({ spikeWidth: 2 });
    const s = fightOf("tor", ["temper", ...BRACES], { game: g });
    expect(handOf(read(s, g), courseTuning(g)).find((h) => h.card === kindId("temper"))?.width).toBe(2);
  });

  it("D2 fork fell-light: the dead control keeps the Lampstone out of every row", () => {
    const g = withTuning({ dead: [kindId("lamp")] });
    const s = fightOf("pack", ["lamp", ...BRACES], { game: g });
    expect(handOf(read(s, g), courseTuning(g)).some((h) => h.card === kindId("lamp"))).toBe(false);
  });

  it("P2 2.6 through the engine: a used-up Prop leaves the fight, not to the discard pile", () => {
    const s = fightOf("tor", ["prop", ...BRACES]);
    const prop = inHand(s, "prop")[0]!;
    const piles = read(work(s, `${prop}@0`).state).enc.piles;
    expect([piles.exhausted.includes(prop), piles.discard.includes(prop)]).toEqual([true, false]);
  });

  it("P3 section 3 through the engine: a toppled wall goes to the discard pile", () => {
    const s = fightOf("tor", [["wall", 1], "topple", ...BRACES]);
    const [w] = deckOf(s, "wall");
    const s0 = edit(s, (es, c) => raise(es, c, w!, 0, { health: 10 }));
    const t = inHand(s0, "topple")[0]!;
    const piles = read(work(s0, `${t}@1`).state).enc.piles;
    expect(piles.discard.includes(w!) || piles.unseen.includes(w!) || piles.hand.some((h) => h.uid === w)).toBe(true);
    expect(piles.exhausted.includes(w!)).toBe(false);
  });
});

describe("the noise", () => {
  it("N4 2.10: an arrival comes at the fight's level, the level it opened at plus its marks", () => {
    const game = nf.withRisk(noise);
    const won = nf.work(nf.fight("first", 7, game), "dug:12,hit:99", game).state;
    const s: GameState = { ...cloneState(won), screen: { screen: "board" } };
    startEncounter({ game, state: s, log: createLog(true) }, { caseId: caseId("scaffold_pair"), soured: false, street: null });
    expect(nf.noiseOf(s, game).level0).toBe(1);
    const { events } = nf.work(s, "dug:3", game);
    expect(nf.mechEvents(events)).toContain("noise.told:2");
  });
});
```
