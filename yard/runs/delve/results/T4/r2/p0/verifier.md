# T4 r2 p0 verifier: X4b wired, checked

The lane is `yard-trunk-lanes/gameplay` at `dc99cb5f9`, with the fix's 30 files on top and not committed. Paths are
from the lane's root. I changed nothing in the lane. I made every break in a copy of the lane's `yard/` and
`docs/yard/` in my scratch folder, and put each file back after each break. After the last run, the copy's
`games/delve` matched the lane's file for file, and the lane's `git diff --stat` was the same as when I started.

## Verdict

The stage meets its bar. The gate passes, delve's tests and its soak pass, and LN26 is done:

- `mechanics/x4b.ts` is gone, and no `WAITS` name is left in delve.
- Each X4b part is core's own member or verb.
- Every example that waited is now a real test.
- `dig-price` has a population, and no chunk file of it waits (`run/jobs/` holds only `T6`).
- The cut in `yard/notes/x4b-check-tools/cut` was not copied: it is one file per module, and delve's are its own.
- The code is right on every rule I tested.
- The pack's slate words for all twenty kinds say what section 3 says.

The new members are tested thinly where T5 will lean on them. I made 38 breaks. 15 were caught. 23 passed every
test and the gate, and one of those 23 (H9) passes for a good reason. The rest are findings. The worst are these:

- The plumbing of `dig-price` can break with no test failing. Three of its breaks make T5 read four identical
  policies, or acts that never forge, while every test passes.
- The forge can stop reaching roots-metal in the Hall. Then the ladder's jump, a growth system the plan counts
  (L9), is dead, and every test still passes.

I also found two things the code does against the document: ore carries no metal from one act to the next, and a
slate starter shows "+" on every card in the text game.

## What I ran

- `tsc -p games/delve`: clean.
- Delve's fast tests (`vitest --project 'game*' games/delve/test`): 13 files, 229 passed, 1 todo. That is the
  same count as the fix's report. The todo is promise 17, kit.test, which waits on an operation that mends an enemy.
- I ran the no-break baseline 17 times: it passed each time.
- `pnpm yard check --stage T4 --game delve`, run in the copy: `mechanic.contract` **pass**, 7 examined.
- Delve's soak (`game.soak.test.ts`) under one slot of the worker lock: 4 of 4 passed.
- Every pack card's words at every tier through core's `cardTextAt`. I checked the slate words of all twenty kinds
  against the table in section 3, and the Mattock's 2M+2 and 2D at every tier: each matches.
- The text game's first screen of a pack run, and the forge's offers on an Act 3 board.
- `dig-price`'s plumbing through `playUnits`: acts with and without the forge, and the four policies on the Fell's
  first fight.
- I did not run `pnpm game`: only the integrator runs the whole-game loop.

## My breaks

Each break is one rule broken in one place. After each, I ran delve's fast tests and the gate. The list is
`breaks.json` beside my runner (scratch `t4r2v/tools/`), and the results are in `results2.jsonl`.

My first full run counted catches that later runs did not repeat. A process from an aborted run overlapped it, and
that aborted run left one file planted in the copy, which I restored from the lane. I discarded the first run. Each
break whose result differed passed again when I ran it alone.

These breaks were caught: W7, W8 and W13 (a card's words); V1 and V1b (the ore's leaf price at a quarter and at four
times the rule's); N1, N3 and N6 (the noise's value); H3 (the forge's order); S1, S5 and S8 (shy and stone); U1 (a
case with a step again); U2 and U2b (the starter's tier). U1 is caught only through the noise's dig example. No test
names LN3 or the stepless case on the pack.

The 23 that passed:

| Break | The rule it breaks | Where |
|---|---|---|
| F1: every dig-price policy plays the module's own ore price | fork `dig-price`: four policies | `players/forks.ts` `seatsFor` |
| F2: dig-price's acts never forge | fork `dig-price`: the forge between fights | `forks.ts` `playUnits` drops `pop.forge` |
| F3: they forge, but the next fight plays the unraised deck | the same | `forks.ts` `playUnit` (`cards = after.deck`) |
| F4: they forge, but carry the unspent ore, so ore is spent twice | promise 23's price | `forks.ts` `playUnit` (`mech = after.mech`) |
| F5: a deck's four policies play different fight seeds | a paired comparison | `forks.ts` the `dig-price` units' `pair` |
| F6: between fights the forge takes the last offer, not the first | the sim's run policy | `forks.ts` `forged` |
| H1: the forge prices and caps by the Fell in every act | promise 23; 4.2 (6 ore in the Salt, 8 in the Hall) | `course/forge.ts` `forgeOf` |
| H1b: the Hall's forge stops at salt-iron | promise 23 (the place's metal); the ladder's jump (growth, L9) | `forge.ts` `forgeOf` |
| H6: the forge offers to raise Rubble | the forge raises cards the course lays | `forge.ts` `raisable` |
| H9: `apply` skips the price check | (passes for a good reason: the engine steps only a listed act) | `forge.ts` `forgeApply` |
| V6: a standing light is worth nothing on the Fell | value; 2.11; fork `fell-light` reads whether lights are laid | `course/value.ts` `opYield` |
| V7: ore is priced at the Fell's price in every place | value from the rules; 4.2 | `value.ts` `courseValue` |
| V8: the ore's price ignores how often a raised card is drawn | the contract's sizing of `value` | `value.ts` `orePrice` |
| V9: the horizon has no cap | value (six Works, as the sim's leaf) | `value.ts` `courseValue` |
| W1, W2, W4, W5, W6, W11: Sledge, Brace, Dazzle, Muffle, the spikes' per point, Topple: words that stop saying what the card does | section 3; X4b `cardText` | `course/words.ts` `opText` |
| W3: Read the Grain says "the next card" | 2.4, section 3 | `words.ts` |
| W15: a card's words read the default tuning, not the game's | `cardText` at the game's tuning (a variant's numbers) | `words.ts` `cardText` |
| S6: "shied" is said for a foe that lost no move | `shied` follows `hesitate`'s answer, as `stoned` does | `course/index.ts` `shy` |

For 20 of these I wrote an example in the copy, 13 tests in all (see the appendix). The 20 are W1 to W6, W11, W15,
V6, V7, V8, H1, H1b, H6, F1, F2, F3, F5, F6 and S6. All 13 tests pass on the code as built, and each break fails at
least one of them. So the code is right, and nothing holds it. V9 and F4 have no example: V9 is minor, and F4 cannot
be seen in any record (finding 4).

## Findings

1. **dig-price's plumbing is held by no test (F1, F2, F3; worst 3).** `forks.test` checks that the population
   names four policies and sets `forge: true`. It does not check that either reaches a played unit. If `seatsFor`
   stops applying `oreAt`, or `playUnits` stops passing `forge`, or `playUnit` drops the raised deck, the fork plays
   one policy four times or acts with no forge. T5 then reads a null difference. This is the dead-mechanism class
   that the round 1 verifier found for `spikeWidth` and `dead`. Tests like the appendix's two `playUnits` examples
   hold it.
2. **The forge is held only on the Fell (H1, H1b; worst 3).** Promise 23's examples all play on the Fell. The Salt's
   price of 6, the Hall's price of 8, and their metals are held by nothing. If the Hall's forge stops at salt-iron,
   the ladder's last step (the jump, LN20 (7)) can never be forged. That step is one of the plan's growth systems
   (L9), and the gate and every test still pass.
3. **Twelve kinds' words are held by nothing (W1 to W6, W11, W15; worst 2).** "The words follow section 3" pins Pick,
   Mattock, Chisel, Wall, Temper, Prop and Pail. The pack test compares `cardTextAt` with `courseText`, the same
   function, so it cannot see words that are wrong. Sledge's "every foe", Brace's +1, Dazzle's "lit", Read the Grain
   and Muffle's "to the right", Topple's "to the left" and the spikes' numbers can each drift from what the card does.
   Nothing ties the words to a variant's tuning either. The appendix's table of section 3 at slate holds them.
4. **An act record cannot show the forge (F4; worst 2).** `ActRecord` holds no count of tiers forged or ore spent.
   `sim.ts`'s act records `tiers` (`tiersForged`). So F4, ore spent twice and cards over-raised, is visible in no
   record and no test, and T5 cannot tell from `dig-price`'s output that the forge ran. Add the forged tiers to the
   act's record and hold them to ore over price.
5. **Two terms of the course's value are held by nothing (V6, V7, V8; worst 2).**
   - The light's worth on the Fell: fork `fell-light` reads whether the reference player lays a light, and this term
     decides that.
   - The ore's price by place: `dig-price`'s rows for the Salt and the Hall read it.
   - The draw share in `orePrice`.

   The value tests pin only the Fell's ore, a spike's horizon and the Hone below the wall.
6. **Ore carries no metal, so Fell ore buys roots-metal in the Hall (worst 2).** `CourseRun` is `{ ore }`, one count.
   `run.close` adds to it and nothing resets it at a new act. `forgeMenu` prices by the act alone. On an Act 3 board
   with 8 ore, the forge offers a salt-iron Pick to roots-metal, whatever seam the ore came from. Promise 23's words
   hold ("up to the place's metal"). Section 4.2 does not: "ore (bluesilver, salt-iron, roots-metal) can become one tier
   on any card, up to that metal's tier", and "Roots-metal comes only from the Roots' seams". A player who keeps the
   Fell's ore buys the jump without the Hall's loud dig. `dig-price` plays each act fresh, so its measure never sees
   this. Fix one of the two: the ore keeps its metal, or 4.2 says the pack carries plain ore.
7. **The text game shows "+" on every slate card (worst 1).** It reads "Pick+ #1", "Drystone Wall+ #9" on the first
   hand of a run. Core marks a card of tier 1 or more as `upgraded`, and `packages/protocol` `names.ts` and
   `narrate.ts` print "+" for it. With `starterTier` 1 (this round), the whole slate starter reads as upgraded. The fix's
   report leaves this open as a contract change, but no ask to the harness was filed.
8. **The contract's two remaining gaps have no ask (worst 1).** One is a core path for `won-fight`'s other arm. The
   other is an operation that mends an enemy, which promise 17's dew waits on. Section 19 and `forks.json` name both.
   LN23 (4) makes each "an ask to the harness with the promise it blocks", and `asks.jsonl` holds neither.
9. **The dig-price measure's "policy that never digs" is `ore-none`, and it digs (worst 1).** The fix's own reading
   has it taking 4.8% of the Salt's seam ore and 6.5% of the Hall's. The fork's measure says "the policy that never
   digs". Either word it as "ore priced at nothing", or make it a policy that lays no card on the face. The fix lists
   this choice with how to overrule it.
10. **Small gaps (worst 1).**
    - S6: "shied" can be said for a foe that lost no move. The appendix's Pail-and-Lampstone example holds it.
    - H6: Rubble can be offered at the forge.
    - F5: the four policies' seeds stay paired, but no test says so.
    - F6: nothing says the forge takes the first offer.
    - V9: the horizon's cap of six.

## The owner's rows

- **L9.** Met: the plan names five growth systems, and the gate reads three or more. One of them, the ladder's jump,
  is held only on the Fell (finding 2).
- **L17.** Met: `course` is the one defining module. The pack is a probe at draft numbers.
- **L2, P7, P17.** I made no core change. The fix's regression tests each fail without their fix: I did not re-run
  its 13 plants. My own break W13 (no words for a card that stands) is caught by the gate and by three tests.

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN26.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Checked the pack's three acts and places, and the forge by act (finding 2 and finding 6). |
| LN2 | taken | Checked: no energy, Drunk or spend limit on the pack's screen (`unused`), and no card shows a cost in energy. |
| LN3 | taken | Checked: every case has no step (`beats: []`). Break U1 (a typed symbol step put back) is caught only through the noise's dig example. |
| LN4 | taken | Checked dig (value, the forge), craft (the forge by act; finding 6), build (the first hand, walls) and the night (shy, stone, each place's dark) on the real verbs. |
| LN5 | not mine | It is about Four Dollars' figures. |
| LN6 | not mine | It is T1's research. |
| LN7 | taken | I added no name. The pack's names are unchanged from round 1, which was checked against the list. |
| LN8 | not mine | It is the story's run layer, which T4 does not build. |
| LN9 | not mine | It is T6's look. |
| LN10 | taken | Checked: width is the only cost, built things keep their block, and the forge's tiers are the ladder. The ladder's jump is held only on the Fell (finding 2). |
| LN11 | not mine | It is T1's second round. |
| LN12 | taken | No identifier I read carries the title or the hook. `story.test` passes. |
| LN13 | not mine | It is the shape of a story draft. |
| LN14 | taken | Checked (3) built things, (4) the forge as the act between fights (findings 2 and 6), and (5) each place's dark with the real `hesitate`. |
| LN15 | not mine | It is the shape of a style draft. |
| LN16 | not mine | It is T6's rulings. |
| LN17 | taken | Nothing is worked round by hand. The two gaps left need asks to the harness (finding 8). |
| LN18 | not mine | It is T6's. |
| LN19 | taken | Checked the forks' populations on the real modules. `dig-price`'s plumbing is held by no test (finding 1). |
| LN20 | taken | (4): the forge is played between an act's fights, but no test holds it (findings 1 and 4). (7): the jump is held only on the Fell (finding 2). |
| LN21 | taken | I stopped for nothing. Each choice below says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | taken | (1) to (3): the forks' reference player reads both values. The light's value term behind `fell-light` is held by nothing (finding 5). (4): two gaps lack their asks (finding 8). |
| LN24 | taken | Checked the modules on the contract as it now stands. No example waits on X4b. |
| LN25 | not mine | The client's reader hooks are T7's. |
| LN26 | taken | Checked: `x4b.ts` is deleted, each stand-in is core's member, each `WAITS` example is real, no `dig-price` chunk file waits, the waits lines were read again (only `won-fight` waits), and the cut was not copied. |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Breaks made in a scratch copy of the lane, restored after each | Plant in the lane, as the fix's runner did | The brief: I change no code. The lane's `git diff --stat` is unchanged, and the copy's `games/delve` matched the lane's after the last run. | none needed |
| My first full break run discarded, and run 2 taken as the record | Keep run 1's extra catches | Run 1 overlapped a process from an aborted run. Each break whose result differed passed alone, and 17 baseline runs passed. | Re-run `breaks.json` |
| H9 is not a finding | Report it | The engine steps a `mech` act only when its key is listed, so `apply` never sees a payload the menu did not offer | Report it as a test gap |
| An untested rule whose code is right is a finding | Leave it out | The brief: "report every break that still passes as a finding" | Drop the rows that are only test gaps |
| Ore without metal (finding 6) is a finding, not a blocking defect | Block the stage on it | Promise 23's words hold. Section 4.2 does not, and the run layer that carries ore between acts is not T4's | Make it a defect for the fixer |
| Severity: 3 for a gap that lets a T5 reading or a growth system go dead silently, 2 for an unheld term or words a player reads and for a rule the code breaks, 1 for the rest | One level for all | Findings 1 and 2 feed `forks.json`'s measures and L9 | Re-rank |

## Done

- I read the brief, worker.md, the late notes, the fix's report and notes, round 1's verifier and fixer reports, the
  contract and its T4 steps, the gate's check, and every changed module, pack, player and test file.
- I ran the typecheck, the fast tests, the gate, the soak, every card's words and the text game, all in the copy.
- I made 38 breaks and recorded which tests caught each. I wrote 13 examples that together pin 20 of the uncaught
  breaks.

## Open, worst first

1. Findings 1 and 2: `dig-price`'s plumbing and the forge's prices and metals outside the Fell, each with a test
   (the appendix's, or ones like them).
2. Findings 3 to 5: the words of every kind, an act record that shows the forge, and the value's light, place and
   draw terms.
3. Finding 6: decide whether ore keeps its metal, or 4.2 says it does not.
4. Findings 7 and 8: asks to the harness, for a tier's word in the text game and for the two remaining contract gaps.
5. Finding 9's wording and finding 10's small gaps.
6. Carried, not mine to judge: the Salt is cleared in no act at dev seeds 0 and 1 (the fix's open 1). The first
   reading of `fell-turn` (a) on the valued player is T5's.

## Appendix: the 13 examples

I ran them as `games/delve/test/zz-verifier.test.ts` in the copy. All pass on the code as built, and each break
named above fails at least one of them.

```ts
// The T4 r2 verifier's scratch examples (never in the lane): each pins a rule that a deliberate break got past delve's
// own tests. Each passes on the code as built and fails on its break (tools/breaks.json).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, newRun, seed } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import { forgeMenu } from "../mechanics/course/forge.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { course } from "../mechanics/course/index.ts";
import { courseValue, orePrice } from "../mechanics/course/value.ts";
import type { Unit } from "../players/forks.ts";
import { POPULATIONS, fightsOf as packFights, forged, playUnits } from "../players/forks.ts";
import type { ActRecord, FightRecord } from "../players/record.ts";
import { courseEvents, courseIn, deckOf, edit, fightOf, fixture, inHand, raise, read, withTuning, work } from "./helpers/course-fixture.ts";

const BRACES = ["brace", "brace", "brace", "brace", "brace"] as const;

describe("words: every kind at slate says what section 3 says", () => {
  const SECTION_3: Readonly<Record<KindKey, string>> = {
    pick: "Hit 5. On the seam's face, dig 2 in place of the rest.",
    mattock: "Hit 12. On the seam's face, dig 4 in place of the rest.",
    sledge: "Hit every foe 12.",
    chisel: "Hit the farthest foe 5. The next card gains a tier.",
    brace: "Guard 6.",
    swing: "The next card fires twice.",
    grain: "Every card to the right gains a tier.",
    prop: "The course gains a block for this fight. Used up.",
    wall: "Stands. When it first fires it stands as a wall with health 10; each time it fires after that it mends 5. Hits on you strike walls first. At no health it lies flat and keeps its block.",
    lamp: "Stands. Every foe is lit.",
    hone: "Stands. The next card gains a tier.",
    topple: "Throw down every drystone wall to the left: hit the front foe for their health. They go to the discard pile and their blocks are free.",
    dazzle: "Hit every lit foe 6.",
    pail: "Every night thing turns to stone for a turn (it loses its next move) and takes 10. Used up.",
    muffle: "Digs to the right make no noise this Work.",
    burst: "Hit every foe for the ore dug this fight.",
    temper: "Stands. At each Work its number grows by 1, with no top; every edge to the right fires that many tiers higher. Rings.",
    fold: "Stands. At each Work its number grows by 1, with no top; every wall mends 4 more for each point of its number and hits the front foe for what it mends. When it first fires it stands as a wall with health 10; each time it fires after that it mends 5. Hits on you strike walls first. At no health it lies flat and keeps its block. Rings.",
    lightroom: "Stands. At each Work its number grows by 1, with no top; every foe takes 5 for each point of its number. Every foe is lit. Rings.",
    lode: "Stands. At each Work its number grows by 1, with no top; every foe takes 3 for each point of its number; one ore is shaken loose into the pack. While it stands, every ore dug from the seam also hits every foe for 3. Its ring is that ore falling.",
  };
  it("each kind's words at slate", () => {
    for (const k of Object.keys(KINDS) as KindKey[]) expect([k, course.cardText!(pack, pack.content.cards[kindId(k)]!, 1)]).toEqual([k, SECTION_3[k]]);
  });
  it("the words read the game's tuning: a variant's magnitude reaches them", () => {
    const g = withTuning({ magnitude: [3, 6, 9, 12, 24] });
    expect(course.cardText!(g, g.content.cards[kindId("pick")]!, 1)).toBe("Hit 6. On the seam's face, dig 2 in place of the rest.");
  });
});

describe("the forge by act (promise 23, 4.2)", () => {
  const runAt = (act: number, tiers: Readonly<Record<string, number>>) => {
    const r = cloneState(fightOf("pack", ["pick", "mattock", "brace"])).run;
    r.act = act as never;
    for (const c of Object.values(r.deck)) r.deck[c.uid] = { ...c, tier: tiers[c.card.replace(/^fx_|^delve_/, "")] ?? c.tier };
    return r;
  };
  it("the Salt: six ore a tier, up to salt-iron", () => {
    const r = runAt(2, { pick: 2, mattock: 3, brace: 2 });
    expect(forgeMenu(fixture, r, { ore: 5 })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: 6 }).map((o) => [o.name.replace(/ #\d+/, ""), o.price])).toEqual([["Raise Pick to salt-iron", "6 ore"], ["Raise Brace to salt-iron", "6 ore"]]);
  });
  it("the Noon Hall: eight ore a tier, up to roots-metal", () => {
    const r = runAt(3, { pick: 3, mattock: 4, brace: 3 });
    expect(forgeMenu(fixture, r, { ore: 7 })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: 8 }).map((o) => o.name.replace(/ #\d+/, ""))).toEqual(["Raise Pick to roots-metal", "Raise Brace to roots-metal"]);
  });
  it("never a card the course does not lay (Rubble on Hard)", () => {
    const r = newRun(pack, { seed: seed(2), difficulty: "hard" }).run;
    const rubble = Object.values(r.deck).filter((c) => c.card === "delve_rubble").map((c) => `raise:${c.uid}`);
    expect(rubble.length).toBeGreaterThan(0);
    expect(forgeMenu(pack, r, { ore: 99 }).filter((o) => rubble.includes(o.payload))).toEqual([]);
  });
});

describe("the course's value, by place and by draw", () => {
  const value = (s: GameState, game = fixture) => courseValue(read(s, game), courseIn(s, game));
  it("an ore dug in the Noon Hall is worth the Hall's price, not the Fell's", () => {
    const s = fightOf("halltor", BRACES);
    const dug = edit(s, (_es, c) => void ((c.dug = 2), (c.seam.ore -= 2)));
    expect(orePrice(fixture, s.run, "hall")).not.toBeCloseTo(orePrice(fixture, s.run, "fell"), 3);
    expect(value(dug) - value(s)).toBeCloseTo(2 * orePrice(fixture, s.run, "hall"), 9);
  });
  it("an ore is worth less in a deck that draws its raised card less often", () => {
    const small = fightOf("tor", ["pick", "pick", "pick", "pick", "pick", "pick", "pick", "pick", "pick", "pick"]).run;
    const big = fightOf("tor", Array.from({ length: 20 }, () => "pick" as const)).run;
    expect(orePrice(fixture, big, "fell")).toBeLessThan(orePrice(fixture, small, "fell"));
  });
  it("on the Fell a standing light is worth more than the block it holds, against a foe in the dark", () => {
    const s = fightOf("pack", ["lamp", ...BRACES]);
    expect(value(edit(s, (es, c) => raise(es, c, deckOf(s, "lamp")[0]!, 0)))).toBeGreaterThan(0);
  });
});

describe("a shy is said only when the foe lost a move", () => {
  it("a Pail and a Lampstone in one Work: both wolves turn to stone, and none is said to shy", () => {
    const s = fightOf("pack", ["lamp", "pail", ...BRACES]);
    const ev = courseEvents(work(s, `${inHand(s, "lamp")[0]}@0,${inHand(s, "pail")[0]}@1`).events);
    expect([ev.filter((e) => e === "stoned:1").length, ev.filter((e) => e.startsWith("shied")).length]).toEqual([2, 0]);
  });
});

describe("fork dig-price's population", () => {
  const pop = POPULATIONS["dig-price"]!;
  it("every policy of a deck and seed plays the same fights (one pair)", () => {
    const units = pop.units(pack, [7]);
    for (const u of units) expect(units.filter((v) => v.place === u.place && v.deck === u.deck).every((v) => v.pair === u.pair)).toBe(true);
  });
  it("between fights the forge's first offer goes to the card that does the most with a tier (a Mattock first)", () => {
    const end = cloneState(newRun(pack, { seed: seed(5), difficulty: "regular" }));
    end.run.mech = { ...end.run.mech, course: { ore: 4 } };
    expect(forged(pack, end).deck.filter((c) => c.tier === 2).map((c) => c.card)).toEqual([kindId("mattock")]);
  });
  it("each policy reaches the player: on the Fell's first fight the policy that prices ore at nothing digs less than the one that prices it twice", () => {
    const first = packFights(pack, "fell")[0]!;
    const units = (["ore-none", "ore-twice"] as const).flatMap((control) => [11, 12, 13].map((s): Unit => ({ kind: "fight", place: "fell", caseId: first.id, deck: "edge", control, seed: s, pair: "edge" })));
    const recs = playUnits(pack, pop, units) as FightRecord[];
    const dug = (c: string) => recs.filter((r) => r.control === c).reduce((n, r) => n + r.turns.reduce((m, t) => m + t.dug, 0), 0);
    expect(dug("ore-none")).toBeLessThan(dug("ore-twice"));
  }, 300_000);
  it("an act with the forge plays differently from the same act without it", () => {
    const unit: Unit = { kind: "act", place: "fell", caseId: null, deck: "lode", control: "ore-twice", seed: 21, pair: "lode" };
    const withForge = playUnits(pack, pop, [unit]) as ActRecord[];
    const without = playUnits(pack, { ...pop, forge: false }, [unit]) as ActRecord[];
    expect(JSON.stringify(withForge)).not.toBe(JSON.stringify(without));
  }, 600_000);
});
```
