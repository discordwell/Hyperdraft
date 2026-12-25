// Part P-lode's tests (A3 r1): the seam's new ops S25 to S31 on a fake fight (test/pool/kit.ts), the ore beyond the seam's
// own (LN167 R5), and the lode road's cards written. The contract seat wrote the first nine failing (2026-12-12), but the
// one on loose ore, which the contract's work.ts already counts; P-lode built them in mechanics/course/ops/dig.ts and
// content/pool/lode.ts and added the rest (2026-12-12): the ore's books, each op's edges, the pack's lode cards fired,
// their words and leaf.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import type { CourseView } from "../../mechanics/course/words.ts";
import { COURSE } from "../../mechanics/types.ts";
import { TARGETS } from "../../../../harness/targets.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { DIG_OPS, FOE_HP_AT_LEAF, canDig, digWords, lodeTerm, oreBeyondOf, oreDugOf } from "../../mechanics/course/ops/dig.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import type { Board, Reading } from "../../mechanics/course/value.ts";
import { FOE_HP } from "../../mechanics/course/value.ts";
import { amountAt, sizeAt } from "../../mechanics/course/tiers.ts";
import { work } from "../../mechanics/course/work.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { courseCounts } from "../../mechanics/course/counts.ts";
import type { Say } from "../../mechanics/course/words.ts";
import type { CourseOp, CourseState, Tier } from "../../mechanics/types.ts";
import { BLUESILVER, ROOTS, WOOD, courseOf, eventsOf, fakeFight, hitsBy, lay, rulesOf } from "../helpers/fake-port.ts";
import type { Inline } from "./kit.ts";
import { M, built, inline, laid, move, size, stands, unwritten, workOnce } from "./kit.ts";

const digger = inline("digger", { kind: "edge", digs: 1, ops: [{ op: "hit", who: "front", size: size(1) }] });
/** The meadow's course is four blocks: block 4 (index 3) is the face; its seam is bluesilver (2), which stone digs. */
const FACE = 3;
const t = COURSE_TUNING;
/** D at stone: what the digger above digs on the face. */
const D = t.dig[1]!;

/** A card that puts D ore in the seam, as Digging Cairn does. */
const SEAM_ADD = move("seamadd", { op: "seamAdd", d: 1 });

/** The ore beyond the seam's own this fight (the count `oreBeyond`). */
const beyond = oreBeyondOf;

/** A pack card as the kit lays it. */
const pack = (key: KindKey): Inline => ({ card: kindId(key), data: KINDS[key].course });

describe("P-lode: the seam's ops (synthesis 12.2 S25 to S31)", () => {
  it("S25 faceAt: after Follow the Vein the next card digs as if it were on the face", () => {
    const follow = move("follow", { op: "faceAt", at: "next" });
    const { f } = workOnce([laid(1, follow, 0), laid(2, digger, 1)]);
    expect(eventsOf(f.calls, "dug").length).toBe(1);
  });

  it("S26 digAll: Strip the Seam digs every ore left in the seam", () => {
    const { c } = workOnce([laid(1, move("gad", { op: "digAll" }), 0)]);
    expect([c.seam.ore, c.dug]).toEqual([0, c.seam.start]);
  });

  it("S27 seamAdd: adds D ore to the seam", () => {
    const { c } = workOnce([laid(1, SEAM_ADD, 0)]);
    expect(c.seam.ore).toBe(c.seam.start + 2);
  });

  it("S28 oreExtra: with Ore Cart standing each seam ore dug puts one more in the pack, unheard and not counted as dug", () => {
    const cart = stands("cart", { op: "oreExtra", n: 1 });
    const { c, f } = workOnce([laid(2, digger, FACE)], { cards: [cart], course: { built: [built(1, cart, 0)] } });
    expect([c.dug, c.extra ?? 0, eventsOf(f.calls, "dug")]).toEqual([2, 2, [2]]);
  });

  it("S29 oreAgain: with Mother Lode standing each seam ore dug counts again as ore beyond the seam's own", () => {
    const mother = stands("mother", { op: "oreAgain", n: 1 });
    const { c } = workOnce([laid(2, digger, FACE)], { cards: [mother], course: { built: [built(1, mother, 0)] } });
    expect([c.dug, c.beyond ?? 0]).toEqual([2, 2]);
  });

  it("S30 deep: a Deep Drill digs a seam of any metal (a stone digger on roots-metal)", () => {
    const auger = inline("auger", { kind: "edge", digs: 2, deep: true, ops: [{ op: "hit", who: "front", size: size(1) }] });
    const { f } = workOnce([laid(1, auger, FACE)], { course: { seam: { metal: 4, ore: 8, start: 8 } } });
    expect(eventsOf(f.calls, "dug").length).toBe(1);
  });

  // Waits on the Work (work.ts, P-roads's): a digger's `onFace` ops fire after its dig (ops/dig.ts `faceOps`; the
  // integrator joins it, results/A3/r1/p1/author-8-p-lode.md).
  it("S31 onFace: a digger's onFace ops fire as it digs (Rock Drill's; here a Guard)", () => {
    const drill = inline("drill", { kind: "edge", digs: 1, onFace: [{ op: "guard", size: size(1) }], ops: [{ op: "hit", who: "front", size: size(1) }] });
    const { f } = workOnce([laid(1, drill, FACE)]);
    expect([eventsOf(f.calls, "dug").length, f.guard]).toEqual([1, M()]);
  });

  it("LN167 R5: Struck Lode's loose ore is ore beyond the seam's own, and a Pick's dig is not", () => {
    const lode = { card: kindId("lode"), data: KINDS.lode.course };
    const { c } = workOnce([laid(1, lode, 0), laid(2, digger, FACE)]);
    expect([c.loose, c.beyond ?? 0, c.dug]).toEqual([1, 1, 2]);
  });
});

describe("P-lode: the ore's books (LN167 R5; ops/dig.ts `take`)", () => {
  it("the seam's own ore dug on the face is no ore beyond it: the starter's Pick feeds the count none", () => {
    const r = rulesOf("fell");
    const c = courseOf("fell");
    for (let i = 0; i < 2; i++) work(c, [lay(10 + i, "pick", FACE)], fakeFight().port, r);
    expect([c.dug, c.seam.ore, beyond(c)]).toEqual([c.seam.start, 0, 0]);
  });

  it("ore put in the seam counts as beyond only once the seam's own is dug out, and is paid as dug ore", () => {
    const r = rulesOf("fell");
    const c = courseOf("fell");
    // Ore put in, then a Pick on the face: the seam's own ore comes first.
    work(c, [laid(1, SEAM_ADD, 0), lay(2, "pick", FACE)], fakeFight().port, r);
    expect([c.seam.ore, c.dug, beyond(c)]).toEqual([c.seam.start, D, 0]);
    work(c, [lay(3, "pick", FACE)], fakeFight().port, r);
    expect([c.dug, beyond(c)]).toEqual([2 * D, 0]);
    // The seam's own is out: what is dug now is beyond it.
    work(c, [lay(4, "pick", FACE)], fakeFight().port, r);
    expect([c.seam.ore, c.dug, beyond(c)]).toEqual([0, 3 * D, D]);
  });

  it("ore put in opens the face of a seam dug out, and every ore dug from it then is beyond the seam's own", () => {
    const r = rulesOf("fell");
    const c = courseOf("fell", { seam: { metal: 2, ore: 0, start: 4 }, dug: 4 });
    const f = fakeFight();
    work(c, [laid(1, SEAM_ADD, 0), lay(2, "pick", FACE)], f.port, r);
    expect([eventsOf(f.calls, "seamed"), eventsOf(f.calls, "dug"), beyond(c), hitsBy(f.calls, 2)]).toEqual([[D], [D], D, []]);
  });

  it("seamAdd adds its D at the tier it fires: three ore at bluesilver", () => {
    const { c, f } = workOnce([laid(1, SEAM_ADD, 0, BLUESILVER)]);
    expect([c.seam.ore - c.seam.start, eventsOf(f.calls, "seamed")]).toEqual([t.dig[BLUESILVER], [t.dig[BLUESILVER]]]);
  });

  it("each Mother Lode standing counts every seam ore dug once more (copies add, the referee's finding 9)", () => {
    const mother = pack("motherlode");
    const { c } = workOnce([laid(3, digger, FACE)], { course: { built: [built(1, mother, 0), built(2, mother, 1)] } });
    expect([c.dug, beyond(c)]).toEqual([D, 2 * D]);
  });

  it("each Ore Cart standing puts its ore in the pack for every seam ore dug, counted as neither dug nor beyond", () => {
    const cart = pack("cart");
    const { c } = workOnce([laid(3, digger, FACE)], { course: { built: [built(1, cart, 0), built(2, cart, 1)] } });
    expect([c.dug, c.extra ?? 0, beyond(c)]).toEqual([D, 2 * D, 0]);
  });

  it("a dig along Follow the Vein is all beyond the seam's own, and a Mother Lode built to its right in the same Work does not ride it", () => {
    const { c } = workOnce([laid(1, pack("follow"), 0), laid(2, digger, 1), laid(3, pack("motherlode"), 2)]);
    expect([c.dug, beyond(c)]).toEqual([D, D]);
  });

  it("beside a dig along Follow the Vein, a Pick's dig on the face is the seam's own", () => {
    const { c, f } = workOnce([laid(1, pack("follow"), 0), laid(2, pack("pick"), 1), laid(3, pack("pick"), FACE)]);
    expect([c.dug, beyond(c), eventsOf(f.calls, "dug")]).toEqual([2 * D, D, [D, D]]);
  });

  it("Strip the Seam's ore is all beyond the seam's own, ore put in the seam counted once", () => {
    const { c } = workOnce([laid(1, SEAM_ADD, 0), laid(2, pack("gad"), 1, 1, 2)]);
    expect([c.dug, beyond(c)]).toEqual([c.seam.start + D, c.seam.start + D]);
  });

  it("the counts' books from a fight's state: oreDug the seam's ore dug and the loose, oreBeyond the beyond (Mother Lode's second count is its alone)", () => {
    const c: CourseState = courseOf("fell", { seam: { metal: 2, ore: 0, start: 4 }, dug: 6, loose: 1, beyond: 9 });
    expect([oreDugOf(c), oreBeyondOf(c), oreBeyondOf(courseOf("fell"))]).toEqual([7, 9, 0]);
  });
});

describe("P-lode: each op at its edges", () => {
  it("Follow the Vein digs past a covered face, while the seam holds ore", () => {
    const post = stands("post", { op: "guard", size: size(1) });
    const { f } = workOnce([laid(1, pack("follow"), 0), laid(2, digger, 1)], { cards: [post], course: { built: [built(9, post, FACE)] } });
    expect(eventsOf(f.calls, "dug")).toEqual([D]);
  });

  it("Follow the Vein before a seam dug out digs nothing, and the digger fires its own ops", () => {
    const { f } = workOnce([laid(1, pack("follow"), 0), laid(2, digger, 1)], { foes: [{ hp: 99 }], course: { seam: { metal: 2, ore: 0, start: 4 }, dug: 4 } });
    expect([eventsOf(f.calls, "dug"), hitsBy(f.calls, 2)]).toEqual([[], [M()]]);
  });

  it("Follow the Vein before a card that does not dig finds nothing, and says so", () => {
    const { f } = workOnce([laid(1, pack("follow"), 0), laid(2, move("brace", { op: "guard", size: size(1) }), 1)]);
    expect([eventsOf(f.calls, "dug"), eventsOf(f.calls, "nothing")]).toEqual([[], [1]]);
  });

  it("Follow the Vein does not dig a seam the next card is too soft for; a Deep Drill after it digs any metal", () => {
    const roots = { seam: { metal: ROOTS as Tier, ore: 8, start: 8 } };
    const soft = workOnce([laid(1, pack("follow"), 0), laid(2, digger, 1)], { course: roots });
    const deep = workOnce([laid(1, pack("follow"), 0), laid(2, pack("auger"), 1)], { course: roots });
    expect([eventsOf(soft.f.calls, "dug"), eventsOf(deep.f.calls, "dug")]).toEqual([[], [2 * D]]);
  });

  it("a Pick on a roots-metal face is too soft to dig and hits; a Deep Drill there digs", () => {
    const roots = { seam: { metal: ROOTS as Tier, ore: 8, start: 8 } };
    const pick = workOnce([laid(1, pack("pick"), FACE)], { foes: [{ hp: 99 }], course: roots });
    const auger = workOnce([laid(1, pack("auger"), FACE)], { foes: [{ hp: 99 }], course: roots });
    expect([eventsOf(pick.f.calls, "dug"), hitsBy(pick.f.calls, 1), eventsOf(auger.f.calls, "dug"), hitsBy(auger.f.calls, 1)]).toEqual([[], [M()], [2 * D], []]);
  });

  it("canDig: a deep digger reaches any metal, another by the tuning's reach, a card that does not dig none", () => {
    const auger = KINDS.auger.course;
    const pick = KINDS.pick.course;
    expect([canDig(auger, WOOD, t, ROOTS), canDig(pick, WOOD, t, ROOTS), canDig(pick, BLUESILVER, t, BLUESILVER + t.digReach), canDig(KINDS.follow.course, ROOTS, t, WOOD)]).toEqual([true, false, true, false]);
  });

  it("Strip the Seam digs the whole seam whatever its metal and the card's tier, heard as one dig", () => {
    const { c, f } = workOnce([laid(1, pack("gad"), 0, WOOD, 2)], { course: { seam: { metal: ROOTS as Tier, ore: 8, start: 8 } } });
    expect([c.seam.ore, c.dug, beyond(c), eventsOf(f.calls, "dug")]).toEqual([0, 8, 8, [8]]);
  });

  it("Strip the Seam after a Muffle digs quietly", () => {
    const { f } = workOnce([laid(1, pack("muffle"), 0), laid(2, pack("gad"), 1, 1, 2)]);
    expect([eventsOf(f.calls, "dug"), eventsOf(f.calls, "quiet")]).toEqual([[], [4]]);
  });

  it("Strip the Seam on a seam dug out does nothing", () => {
    const { c, f } = workOnce([laid(1, pack("gad"), 0, 1, 2)], { course: { seam: { metal: 2, ore: 0, start: 4 }, dug: 4 } });
    expect([c.dug, eventsOf(f.calls, "dug"), eventsOf(f.calls, "quiet")]).toEqual([4, [], []]);
  });

  it("Strip the Seam's ore rides what stands: Struck Lode's ore hits, Mother Lode's count, Ore Cart's ore", () => {
    const { c, f } = workOnce([laid(4, pack("gad"), 2, 1, 2)], {
      foes: [{ hp: 999 }],
      course: { built: [built(1, pack("lode"), 0), built(2, pack("motherlode"), 1)] },
    });
    // Struck Lode's 1 loose, Strip the Seam's 4, Mother Lode's 4 again; and Struck Lode, a card of hers, counts each ore twice too (2026-12-24).
    expect([c.dug, beyond(c), hitsBy(f.calls, 1).at(-1)]).toEqual([4, 1 + 4 + 4, 3 * 4 * 2]);
    const carted = workOnce([laid(4, pack("gad"), 1, 1, 2)], { course: { built: [built(1, pack("cart"), 0)] } });
    expect(carted.c.extra).toBe(4);
  });
});

describe("P-lode: the keepsakes the dig reads (keepsakes.ts points `dig` and `digs`)", () => {
  /** The Work's rules on the meadow with the run holding `held` (keepsakes.ts `KeepsakeCtx.held`). */
  const holding = (...held: string[]) => Object.assign(rulesOf("fell"), { held });

  // As asked, 2026-12-24: it paid for every dig, so a won fight was worth staying in.
  it("Pick Strap: a fight's first dig shakes two ore loose beside it, ore beyond the seam's own, heard as one ring; no later dig does", () => {
    const c = courseOf("fell");
    const f = fakeFight();
    work(c, [lay(1, "pick", FACE)], f.port, holding("delve_strap"));
    expect([c.dug, c.loose, beyond(c), eventsOf(f.calls, "loosed"), eventsOf(f.calls, "rang")]).toEqual([D, 2, 2, [2], [1]]);
    const g = fakeFight();
    work(c, [lay(1, "pick", FACE)], g.port, holding("delve_strap"));
    expect([c.dug, c.loose, eventsOf(g.calls, "loosed")]).toEqual([2 * D, 2, []]);
  });

  it("Pick Strap's ore is heard after a Muffle, which quiets the dig alone, and Strip the Seam, a dig from any block, shakes it loose too", () => {
    const c = courseOf("fell");
    const f = fakeFight();
    work(c, [lay(1, "muffle", 0), lay(2, "pick", FACE)], f.port, holding("delve_strap"));
    expect([eventsOf(f.calls, "quiet"), eventsOf(f.calls, "rang")]).toEqual([[D], [1]]);
    const g = courseOf("fell");
    work(g, [{ ...lay(3, "gad", 0), width: 2 }], fakeFight().port, holding("delve_strap"));
    expect([g.dug, g.loose]).toEqual([g.seam.start, 2]);
  });

  // A4 r2 (2026-12-18; LN449, LN456): the Stamp's Picks fire a tier higher, where they were worked, so the stone Pick
  // hits at bluesilver.
  it("Keld's Stamp: a Pick on the face no longer digs and hits instead, a tier higher; a Deep Drill still digs", () => {
    const c = courseOf("fell");
    const f = fakeFight([{ hp: 99 }]);
    work(c, [lay(1, "pick", FACE)], f.port, holding("delve_stamp"));
    const a = courseOf("fell");
    work(a, [lay(2, "auger", FACE)], fakeFight().port, holding("delve_stamp"));
    expect([c.dug, hitsBy(f.calls, 1), a.dug]).toEqual([0, [M(BLUESILVER)], 2 * D]);
  });

  it("with no keepsake held, a dig is a dig: no ore shaken loose", () => {
    const c = courseOf("fell");
    work(c, [lay(1, "pick", FACE)], fakeFight().port, rulesOf("fell"));
    expect([c.dug, c.loose]).toEqual([D, 0]);
  });
});

describe("P-lode: the lode road's cards", () => {
  it("every card the skeleton gives P-lode is written (content/pool/lode.ts)", () => {
    expect(unwritten("P-lode")).toEqual([]);
  });

  it("Burst the Vein shakes one ore loose and reads the ore beyond the seam's own once the row has fired, each ore for 0.4 M more than the one before (LN167 R5; 2026-12-22)", () => {
    expect(KINDS.burst.course.ops).toEqual([{ op: "loose", n: 1 }, { op: "hitPer", who: "every", count: "oreBeyond", per: { m: 0.4, plus: 0 }, after: true, climbs: true, burns: true }]);
  });

  it("each of the lode's own-op cards fires as laid in a fight: Ore Cart, Follow the Vein, Mother Lode, Strip the Seam", () => {
    const r = rulesOf("fell");
    const c = courseOf("fell");
    const fight = () => fakeFight([{ hp: 999 }]).port;
    // Work 1: an Ore Cart stands; Follow the Vein has a Pick off the face dig, beyond the seam's own, and the cart's ore
    // rides it.
    work(c, [lay(1, "cart", 0), lay(2, "follow", 1), lay(3, "pick", 2)], fight(), r);
    expect([c.dug, c.extra, beyond(c)]).toEqual([D, D, D]);
    // Work 2: a Mother Lode stands.
    work(c, [lay(4, "motherlode", 1)], fight(), r);
    expect([c.seam.ore, beyond(c)]).toEqual([c.seam.start - D, D]);
    // Work 3: Strip the Seam takes all that is left, beyond the seam's own, and Mother Lode counts it again.
    const left = c.seam.ore;
    work(c, [{ ...lay(6, "gad", 2), width: 2 }], fight(), r);
    expect([c.dug, c.seam.ore, beyond(c), c.extra]).toEqual([D + left, 0, D + 2 * left, D + left]);
  });
});

describe("P-lode: the words and the leaf of the dig's ops, and the lode's term (their lines: client/test/pool-lines.test.tsx)", () => {
  const say = (tier: Tier): Say => ({ spike: false, grows: 0, beside: false, each: "", edges: "Pick", starter: 1, tier, own: tier, t, n: (s) => amountAt(t, s, tier, tier) });
  const words = (op: CourseOp, tier: Tier = 1): string => (DIG_OPS[op.op as keyof typeof DIG_OPS].words as (op: CourseOp, s: Say) => string)(op, say(tier));

  it("each op says what it does at its tier, seamAdd its ore by D", () => {
    expect(words({ op: "faceAt", at: "next" })).toBe("if the next card digs, it digs where it lies");
    expect(words({ op: "digAll" })).toBe("dig all the ore that is left, from any block");
    expect([words({ op: "seamAdd", d: 1 }, 1), words({ op: "seamAdd", d: 1 }, 4)].map((w) => w.split(";")[0])).toEqual(["the seam gains 2 ore", "the seam gains 7 ore"]);
    expect(words({ op: "oreExtra", n: 1 })).toBe("each ore you dig brings one more, silently");
    expect([1, 2, 3].map((n) => words({ op: "oreAgain", n }))).toEqual(["twice", "3 times", "4 times"].map((x) => `your cards count each ore you dig ${x}`));
  });

  it("the cards whose ops are all the dig's read whole, each within the words a face holds (target cards.words)", () => {
    for (const key of ["follow", "gad", "dowsing", "cart", "motherlode"] as const) {
      const text = courseText(KINDS[key].course, 1, t);
      expect([key, text.split(/\s+/).length <= TARGETS["cards.words"].value, /not built/.test(text)]).toEqual([key, true, false]);
    }
  });

  it("a digger's sentence says a deep digger digs any metal, and what it does as it digs", () => {
    const opWords = (op: CourseOp): string => (op.op === "guard" ? `you gain Guard ${M()}` : op.op);
    expect(digWords(KINDS.auger.course, 4, "if it is no more than one metal softer than the seam", opWords)).toBe("Laid on the last block, it digs 4 ore instead from a seam of any metal");
    expect(digWords({ kind: "edge", digs: 1, onFace: [{ op: "guard", size: size(1) }], ops: [] }, 2, "if it is hard enough", opWords)).toBe(`Laid on the last block, it digs 2 ore instead if it is hard enough, and you gain Guard ${M()}`);
  });

  it("the leaf: Ore Cart is worth its ore while the seam holds ore and nothing once it is out; Mother Lode and the moves nothing standing", () => {
    expect(FOE_HP_AT_LEAF).toBe(FOE_HP);
    const b: Board = { foes: 2, night: 0, threat: 10, m: 5, step: 3, ore: 5 };
    const read = (c: CourseState): Reading => ({ c, t, b, data: () => ({ kind: "move", ops: [] }), fold: null });
    const thing = built(1, pack("cart"), 0);
    const full = read(courseOf("fell"));
    const out = read(courseOf("fell", { seam: { metal: 2, ore: 0, start: 4 }, dug: 4 }));
    expect([DIG_OPS.oreExtra.worth({ op: "oreExtra", n: 1 }, 0, thing, full) > 0, DIG_OPS.oreExtra.worth({ op: "oreExtra", n: 1 }, 0, thing, out)]).toEqual([true, 0]);
    expect([DIG_OPS.oreAgain.worth({ op: "oreAgain", n: 1 }, 0, thing, full), DIG_OPS.faceAt.worth({ op: "faceAt", at: "next" }, 0, thing, full), DIG_OPS.digAll.worth({ op: "digAll" }, 0, thing, full), DIG_OPS.seamAdd.worth({ op: "seamAdd", d: 1 }, 0, thing, full)]).toEqual([0, 0, 0, 0]);
  });

  it("the lode's term: nothing with no Burst in the deck; with one, the ore beyond so far and each Mother Lode's count to come, on every foe", () => {
    const b = { foes: 2, deals: (n: number) => 5 * n };
    const data = (card: string) => (card === kindId("motherlode") ? KINDS.motherlode.course : KINDS.pick.course);
    const counted = courseOf("fell", { beyond: 4 });
    const mother = courseOf("fell", { built: [built(1, pack("motherlode"), 0)] });
    const both = courseOf("fell", { beyond: 4, built: [built(1, pack("motherlode"), 0)] });
    const term = (c: CourseState, share: number) => lodeTerm(c, t, data, b, share, 4);
    expect([term(counted, 0), term(mother, 0), term(courseOf("fell"), 0.5)]).toEqual([0, 0, 0]);
    expect(term(counted, 0.5)).toBeCloseTo(4 * 0.5 * FOE_HP * 5 * 2 * 4);
    expect([term(mother, 0.5) > 0, term(both, 0.5)]).toEqual([true, term(counted, 0.5) + term(mother, 0.5)]);
    // Mother Lode's count to come is bounded by the seam's ore left: none once the seam is out.
    expect(term(courseOf("fell", { seam: { metal: 2, ore: 0, start: 4 }, dug: 4, built: [built(1, pack("motherlode"), 0)] }), 0.5)).toBe(0);
  });
});

// Regression (the integrator, 2026-12-12; P-lode's join 5): the course's view read a digger's reach by its tier alone,
// so the hand's Deep Drill, which digs a seam of any metal, was never offered on the face of a seam harder than stone reaches.
describe("the course's view reads a digger as the Work digs", () => {
  it("in the caves a stone Deep Drill is offered on the face, and a stone Pick is not", () => {
    const s = encounterState(game, { caseId: fightId(9), difficulty: "regular", soured: false, deck: (["auger", "pick", "brace", "brace", "brace"] as const).map((k) => ({ card: kindId(k), upgraded: false, tier: 1 })), relics: [], flags: [], hp: 70 }, 1);
    const v = observe(game, s).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    const reach = (v.mech![COURSE] as unknown as CourseView).reach.map((r) => r.name);
    expect(reach).toEqual(["Deep Drill"]);
  });
});


// A4 r2 integrator (2026-12-19; the band content.counts-explained): play shows the ore dug beyond the seam's own felling
// foes through Burst the Vein, most of all, and its sentence said only that Burst hits.
describe("A4 r2: the count of ore beyond the seam's own says what play shows of it", () => {
  it("it says Burst the Vein can fell the foes, and claims it", () => {
    const beyond = courseCounts().find((c) => c.id === "beyond")!;
    expect(beyond.says).toMatch(/fell/);
    expect(beyond.claims.does.map((d) => d.move)).toContain("out");
  });
});
