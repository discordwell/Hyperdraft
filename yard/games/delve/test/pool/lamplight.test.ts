// Part P-lamplight's tests (A3 r1): the lamplight road's new ops S35 and S39's reveal on a fake fight
// (test/pool/kit.ts), and its cards written, each played once on the Work. The contract seat wrote the first three failing
// (2026-12-12); P-lamplight built them in mechanics/course/ops/lights.ts and content/pool/lamplight.ts.
//
// The cards' tests read ops other families build: Light the Room's `tierPer`, the `light` count and Mirror Stone's
// `countDouble` (P-counts), Moonstone's and Bright as Day's statuses (P-quarry), Glowworm Jar's draw (P-neutral). Each
// says which, so a red one names the family it waits on until the integrator joins the pool. Their numbers are the
// decided pool's (synthesis 8.4, 10.1), and Light the Room's rise(L - 2) tiers, L the lights lit (from the third,
// 2026-12-22); Mirror Stone doubles every light, and a second doubles again (R3: copies add). The A3 r1 fixer made Light
// the Room no light (2026-12-12; bold.spike-proved); the owner made it a light again (A4 r2, 2026-12-18, LN442: "it
// should, itself, count as a light source"), so it counts itself and its copies in the lights lit.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyUid, Json } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { course } from "../../mechanics/course/index.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { lightPort, revealed } from "../../mechanics/course/ops/lights.ts";
import { NEXT_LEVEL, magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { courseText } from "../../mechanics/course/words.ts";
import type { Built, CourseState } from "../../mechanics/types.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import { callsOf, courseOf, dataOf, eventsOf, hitsBy, lay } from "../helpers/fake-port.ts";
import { M, inline, laid, move, size, unwritten, workOnce } from "./kit.ts";

const edge = inline("edge", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });

/** M at any tier, past roots-metal too (the ladder: wood 3, stone 5, bluesilver 8, lake-iron 12, roots-metal 24, then +12). */
const at = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);

/** A thing of the pack's kind `key` standing as the Work starts: on block `block`, or beside the course with -1. */
const standing = (uid: number, key: KindKey, block: number): Built => ({ uid, card: kindId(key), tier: 1, at: block, width: block < 0 ? 0 : 1, health: 0, flat: false, n: 0 });

/** `k` Lampstones set earlier this fight, standing beside the course (uids from 50). */
const lampsBeside = (k: number): Built[] => Array.from({ length: k }, (_, i) => standing(50 + i, "lamp", -1));

/** A course of the Old Country (six blocks) with no seam, so no card on the last block digs in place of its ops. */
const hall = (built: Built[] = []): Partial<CourseState> => ({ ...courseOf("hall"), seam: { metal: 3, ore: 0, start: 0 }, built });

describe("P-lamplight: the lights' ops (synthesis 12.2 S35, S39)", () => {
  it("S35 spread: after Cast the Light the next card's hit strikes every foe", () => {
    const cast = move("cast", { op: "spread", at: "next" });
    const { f } = workOnce([laid(1, cast, 0), laid(2, edge, 1)], { foes: [{ hp: 999 }, { hp: 999 }] });
    expect(callsOf(f.calls, "hit").map((h) => [h.foe, h.amount])).toEqual([[100, M()], [101, M()]]);
  });

  it("S35 spread reaches the next card alone: the card after it strikes only the foe it names", () => {
    const cast = move("cast", { op: "spread", at: "next" });
    const { f } = workOnce([laid(1, cast, 0), laid(2, edge, 1), laid(3, edge, 2)], { foes: [{ hp: 999 }, { hp: 999 }] });
    expect([hitsBy(f.calls, 2).length, hitsBy(f.calls, 3).length]).toEqual([2, 1]);
  });

  it("S35 spread before an empty block does nothing, and the Work says so", () => {
    const cast = move("cast", { op: "spread", at: "next" });
    const { f } = workOnce([laid(1, cast, 0), laid(2, edge, 2)], { foes: [{ hp: 999 }, { hp: 999 }] });
    expect([eventsOf(f.calls, "nothing"), hitsBy(f.calls, 2).length]).toEqual([[1], 1]);
  });

  it("S39 reveal: Night Eyes shows every foe's next move this turn", () => {
    const eyes = move("eyes", { op: "reveal" });
    const { f } = workOnce([laid(1, eyes, 0)], { foes: [{}, {}] });
    expect([callsOf(f.calls, "pool").filter((c) => c.verb === "reveal").length, eventsOf(f.calls, "revealed")]).toEqual([1, [2]]);
  });

  it("S39 reveal on the real port marks the course for the rest of the fight, which the course's intentHidden reads", () => {
    const c = courseOf("hall");
    const es = { enc: { mech: { course: c } } } as unknown as EncSim;
    expect(revealed(c)).toBe(false);
    lightPort(es).reveal();
    // The mark is the course's own state, so it is saved, cloned for a search and replayed with the fight.
    expect([revealed(c), revealed(structuredClone(c))]).toEqual([true, true]);
  });

  // The course's intentHidden (course/index.ts, P-rules's) reads ops/lights.ts `revealed`: the integrator's join.
  it("S39 reveal: in the Old Country's dark no foe's move is hidden once Night Eyes has fired", () => {
    const c = courseOf("hall");
    const es = { game, run: { relics: [] }, enc: { mech: { course: c }, enemies: [] } } as unknown as EncSim;
    const hidden = (): boolean => course.intentHidden!(es, c as unknown as Json, 100 as EnemyUid);
    expect(hidden()).toBe(true);
    lightPort(es).reveal();
    expect(hidden()).toBe(false);
  });
});

describe("P-lamplight: the lamplight road's cards", () => {
  it("every card the skeleton gives P-lamplight is written (content/pool/lamplight.ts)", () => {
    expect(unwritten("P-lamplight")).toEqual([]);
  });

  it("Light the Room is B3 the referee's other way: a spike set beside the course, grows by nothing, rings, and reads the lights from the third (LN167 R2; 2026-12-22); promise 12", () => {
    const d = KINDS.lightroom.course;
    // A4 r2 (2026-12-18, LN442): it is a light, so its first op lights.
    expect([d.kind, d.beside, d.spike, d.ops]).toEqual(["spike", true, { grows: 0, ring: "ring" }, [{ op: "light" }, NEXT_LEVEL, { op: "tierPer", at: "right", count: "light", per: "rise", from: 3 }]]);
  });

  // Regression (A4 r2, 2026-12-18, LN442 fault 2: "it should, itself, count as a light source"). The A3 r1 fixer had
  // made it no light, so beside the course it counted no light of its own and three copies with one Lampstone lifted
  // nothing. It is a light now: each copy counts in the lights lit, its own among them.
  it("Light the Room is a light (LN442): three beside the course with one Lampstone are four lights lit, and each lifts by all four", () => {
    const rooms = [standing(1, "lightroom", -1), standing(2, "lightroom", -1), standing(3, "lightroom", -1)];
    const pick = (lamps: number): number => hitsBy(workOnce([lay(9, "pick", 0)], { place: "hall", course: hall([...rooms, ...lampsBeside(lamps)]), foes: [{ hp: 99999 }] }).f.calls, 9)[0]!;
    // One Lampstone: four lights, rise(4 - 2) = 3 tiers from each of the three, 9 in all; three: six lights, 10 each, 30. And the next card's tier from each.
    expect([pick(1), pick(3)]).toEqual([at(1 + 9 + 3), at(1 + 30 + 3)]);
  });

  // The Work fires its `tierPer` (P-counts).
  it("Light the Room leaves its block after the Work it is laid in, as the page says, and still lights and rings from beside the course (LN87; P-counts)", () => {
    const first = workOnce([lay(1, "lightroom", 0)], { place: "hall", course: hall(), foes: [{ hp: 999 }] });
    expect([first.c.built.map((b) => [b.uid, b.at]), eventsOf(first.f.calls, "beside")]).toEqual([[[1, -1]], [1]]);
    const second = workOnce([], { place: "hall", course: { ...first.c, built: first.c.built.map((b) => ({ ...b })) }, foes: [{ hp: 999 }] });
    expect([second.c.built.map((b) => [b.uid, b.at]), eventsOf(second.f.calls, "rang")]).toEqual([[[1, -1]], [1]]);
  });

  // work.ts `reach` (P-roads's) gives a thing beside the course every block to its right: the integrator's join.
  it("Light the Room beside the course lifts every card laid, the first block's too, a count that needs no block (LN167 R2); promise 33", () => {
    const course = hall([standing(1, "lightroom", -1), ...lampsBeside(3)]);
    const { f } = workOnce([lay(2, "pick", 0), lay(3, "pick", 4)], { place: "hall", course, foes: [{ hp: 9999 }] });
    // Three Lampstones and itself (A4 r2, 2026-12-18, LN442): four lights, rise(4 - 2) = 3 tiers on every card of the row, and one more on the first.
    expect([hitsBy(f.calls, 2), hitsBy(f.calls, 3)]).toEqual([[at(5)], [at(4)]]);
  });

  // Family `counts` (P-counts): `tierPer`, the `light` count.
  it("Light the Room lifts every card to its right rise(L - 2) tiers, L the lights lit, itself among them (P-counts; LN442)", () => {
    const pickAfter = (lights: number): number => {
      const { f } = workOnce([lay(1, "lightroom", 0), lay(2, "pick", 2)], { place: "hall", course: hall(lampsBeside(lights)), foes: [{ hp: 9999 }] });
      return hitsBy(f.calls, 2)[0]!;
    };
    // It is a light itself (A4 r2, 2026-12-18, LN442), so with no Lampstone it is one light: nothing; one more: nothing
    // (2026-12-22); two more: a tier; three: three; five: ten (synthesis 10.1's rise, counted over every light lit).
    // The next card has its own tier on top, whatever is lit.
    expect([pickAfter(0), pickAfter(1), pickAfter(2), pickAfter(3), pickAfter(5)]).toEqual([at(2), at(2), at(3), at(5), at(12)]);
  });

  // Regression (a count of first fights on Hard, 2026-12-24): it gave nothing before the third light, so a run that began with it lost twice
  // what the same deck lost with two plain cards in its place.
  it("Light the Room gives the next card a level from its first Work on, with no other light, and only the next", () => {
    const { f } = workOnce([lay(1, "lightroom", 0), lay(2, "pick", 2), lay(3, "pick", 3)], { place: "hall", course: hall(), foes: [{ hp: 9999 }] });
    expect([hitsBy(f.calls, 2), hitsBy(f.calls, 3)]).toEqual([[at(2)], [at(1)]]);
  });

  it("Light the Room counts a light built to its left this Work, not one laid to its right, and lifts nothing to its left (P-counts)", () => {
    const row = [lay(1, "pick", 0), lay(2, "lamp", 1), lay(3, "lamp", 2), lay(4, "lightroom", 3), lay(5, "pick", 5), lay(6, "lamp", 6)];
    const { f } = workOnce(row, { place: "hall", course: { ...hall(), len: 7 }, foes: [{ hp: 9999 }] });
    // Two Lampstones and itself (A4 r2, 2026-12-18, LN442): three lights, rise(3 - 2) = a tier, and the next card's.
    expect([hitsBy(f.calls, 1), hitsBy(f.calls, 5)]).toEqual([[at(1)], [at(3)]]);
  });

  it("Mirror Stone doubles every light Light the Room counts, and a second Mirror Stone doubles them again (P-counts)", () => {
    const pickAfter = (mirrors: number): number => {
      const course = hall([...lampsBeside(3), ...Array.from({ length: mirrors }, (_, i) => standing(70 + i, "mirror", i))]);
      const { f } = workOnce([lay(1, "lightroom", mirrors), lay(2, "pick", mirrors + 2)], { place: "hall", course, foes: [{ hp: 99999 }] });
      return hitsBy(f.calls, 2)[0]!;
    };
    // Three Lampstones and itself (A4 r2, 2026-12-18, LN442), count four, then eight, then sixteen: rise(4 - 2),
    // rise(8 - 2) and rise(16 - 2) tiers, and the next card's.
    expect([pickAfter(0), pickAfter(1), pickAfter(2)]).toEqual([at(1 + 3 + 1), at(1 + 21 + 1), at(1 + 105 + 1)]);
  });

  it("Lamp in the Eyes hits the front foe once, M for each light; after Cast the Light it hits every foe (B5; P-counts)", () => {
    const alone = workOnce([lay(1, "ineyes", 0)], { place: "hall", course: hall(lampsBeside(3)), foes: [{ hp: 999 }, { hp: 999 }] });
    expect(callsOf(alone.f.calls, "hit").map((h) => [h.foe, h.amount])).toEqual([[100, 3 * M()]]);
    const cast = workOnce([lay(1, "cast", 0), lay(2, "ineyes", 1)], { place: "hall", course: hall(lampsBeside(2)), foes: [{ hp: 999 }, { hp: 999 }] });
    expect(callsOf(cast.f.calls, "hit").map((h) => [h.foe, h.amount])).toEqual([[100, 2 * M()], [101, 2 * M()]]);
  });

  // Regression (a fresh player on Hard, 2026-12-22: "Not a fight"): with the starter's one Lampstone the pair of the first
  // morning, each card raised once, hit for 48 in his second fight, since two lights lifted every card a tier.
  it("the first morning's pair with the starter's one Lampstone hits by its own tiers alone; the third light lifts it", () => {
    const eyes = (lamps: number): number => hitsBy(workOnce([lay(1, "lightroom", 0, 2), lay(2, "ineyes", 2, 2)], { place: "hall", course: hall(lampsBeside(lamps)), foes: [{ hp: 999 }] }).f.calls, 2)[0]!;
    // Two lights: the two tiers a raised Light the Room gives the next card, and no more; three: a tier more, and a light more.
    expect([eyes(1), eyes(2)]).toEqual([2 * at(4), 3 * at(5)]);
  });

  it("Moonstone is a light that keeps its block and blinds the front foe at every Work (P-quarry's status)", () => {
    const first = workOnce([lay(1, "moonstone", 0)], { place: "hall", course: hall(), foes: [{}, {}] });
    expect(callsOf(first.f.calls, "pool").filter((c) => c.verb === "status").map((c) => c.args.slice(0, 3))).toEqual([[100, "blinded", 1]]);
    expect(first.c.built.map((b) => [b.uid, b.at])).toEqual([[1, 0]]);
    const second = workOnce([], { place: "hall", course: { ...first.c, built: first.c.built.map((b) => ({ ...b })) }, foes: [{}, {}] });
    expect(callsOf(second.f.calls, "pool").filter((c) => c.verb === "status").length).toBe(1);
  });

  it("Glowworm Jar draws a card next turn as it is built, then stands beside the course still lighting, and draws no more (P-neutral's drawNext)", () => {
    const first = workOnce([lay(1, "glowworm", 0)], { place: "hall", course: hall(), foes: [{}] });
    expect(callsOf(first.f.calls, "pool").filter((c) => c.verb === "drawNext").map((c) => c.args)).toEqual([[1]]);
    expect(first.c.built.map((b) => [b.uid, b.at])).toEqual([[1, -1]]);
    const second = workOnce([], { place: "hall", course: { ...first.c, built: first.c.built.map((b) => ({ ...b })) }, foes: [{}] });
    expect(callsOf(second.f.calls, "pool").filter((c) => c.verb === "drawNext")).toEqual([]);
  });

  // A4 r3 (2026-12-19; LN468, the owner's example as given: "lamp niche makes it that adjacent walls gain a persistent
  // light (instead of staying)"). Before it, the niche kept its block as a light of its own, and no wall held a light.
  // 2026-12-22: it lifts no card; it gives the walls beside it health (test/pool/walls-stones.test.ts).
  it("Lamp Niche keeps no block, is no light and lifts nothing", () => {
    const { f, c } = workOnce([lay(1, "niche", 0), lay(2, "pick", 1)], { place: "hall", course: hall(), foes: [{ hp: 999 }] });
    expect([hitsBy(f.calls, 2), c.built.map((b) => [b.uid, b.at]), lightsLit(c, dataOf)]).toEqual([[at(1)], [], 0]);
  });

  it("Lamp Niche between two walls laid in one Work lights both, for as long as they stand: two lights lit", () => {
    const { f, c } = workOnce([lay(1, "wall", 0), lay(2, "niche", 1), lay(3, "wall", 2)], { place: "hall", course: hall(), foes: [{ hp: 999 }] });
    expect([c.built.map((b) => [b.uid, b.at, b.lamp === true]), lightsLit(c, dataOf)]).toEqual([[[1, 0, true], [3, 2, true]], 2]);
    // The left wall takes it as the niche fires, the right one as the Work builds it.
    expect(eventsOf(f.calls, "lamped")).toEqual([1, 1]);
    // The next Work, with no niche laid, the walls still light every foe.
    const next = workOnce([], { place: "hall", course: { ...c, built: c.built.map((b) => ({ ...b })) }, foes: [{ hp: 999 }] });
    expect(lightsLit(next.c, dataOf)).toBe(2);
  });

  it("Lamp Niche lights a wall that stood beside it from an earlier Work, and nothing that is not a wall", () => {
    const course = hall([standing(7, "wall", 0), standing(8, "cairn", 2)]);
    const { c } = workOnce([lay(1, "niche", 1)], { place: "hall", course, foes: [{ hp: 999 }] });
    expect(c.built.map((b) => [b.uid, b.lamp === true])).toEqual([[7, true], [8, false]]);
    expect(lightsLit(c, dataOf)).toBe(1);
  });

  it("a wall's light goes dark while it lies flat, and comes back as it stands again", () => {
    const lit = (flat: boolean): Built => ({ ...standing(7, "turf", 0), health: flat ? 0 : 10, flat, lamp: true });
    expect([lightsLit(courseOf("hall", { built: [lit(false)] }), dataOf), lightsLit(courseOf("hall", { built: [lit(true)] }), dataOf)]).toEqual([1, 0]);
  });

  it("Lamp Niche's words say what it does: the walls beside it, a light, for as long as they stand (L52, L102)", () => {
    expect(courseText(KINDS.niche.course, 1, COURSE_TUNING)).toBe("Walls beside it become lights, and gain 5 health per light.");
  });

  it("Dazzle hits every lit foe for M+1: with a light standing, every foe", () => {
    const { f } = workOnce([lay(1, "dazzle", 0)], { place: "hall", course: hall(lampsBeside(1)), foes: [{ hp: 999 }, { hp: 999 }] });
    expect(hitsBy(f.calls, 1)).toEqual([M() + 1, M() + 1]);
  });

  it("False Dawn stops every night thing for a move and hits it for 2M, sized by its tier (cap 6)", () => {
    const stone = workOnce([lay(1, "pail", 0)], { place: "hall", course: hall(), foes: [{ hp: 999, night: true }, { hp: 999 }] });
    expect([callsOf(stone.f.calls, "stone").map((s) => s.foe), hitsBy(stone.f.calls, 1)]).toEqual([[100], [2 * M()]]);
    const blue = workOnce([lay(1, "pail", 0, 2)], { place: "hall", course: hall(), foes: [{ hp: 999, night: true }] });
    expect(hitsBy(blue.f.calls, 1)).toEqual([2 * at(2)]);
  });

  it("Night Eyes and Cast the Light say what they do, in a person's words (L52, L102)", () => {
    const t = COURSE_TUNING;
    expect(courseText(KINDS.eyes.course, 1, t)).toBe("See every foe's next move, all fight. The next card gains a level.");
    expect(courseText(KINDS.eyes.course, 3, t)).toBe("See every foe's next move, all fight. The next card gains a level, +2 per foe in the dark.");
    expect(courseText(KINDS.cast.course, 1, t)).toBe("What the next card does to one foe, it does to all.");
  });

  it("the lights that keep their block open with other words than the lights that leave it (T12; B5.29-look-alike)", () => {
    const t = COURSE_TUNING;
    const opening = (key: KindKey): string => courseText(KINDS[key].course, 1, t).split(". ")[0]!;
    // A4 r3 (LN468): Lamp Niche keeps no block now; Moonstone is the light that does.
    const stays = (["moonstone"] as const).map(opening);
    const leaves = (["lamp", "glowworm"] as const).map(opening);
    for (const s of stays) for (const l of leaves) expect([s, l, s === l]).toEqual([s, l, false]);
  });
});
