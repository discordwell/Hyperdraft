// Cards laid on a thing that stands (2026-12-24): any card on a Heaped Cairn, a tool on the Anvil, a Capstone on a Cairn.
// Every turn is held to what the page was given before it (helpers/foe-fight.ts `asShown`).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { dataFn, rowView, rowWords } from "../../mechanics/course/data.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { course } from "../../mechanics/course/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { fedCount } from "../../mechanics/course/ops/counts.ts";
import { guardKept } from "../../mechanics/course/ops/row.ts";
import { fitsBeside, grownInto, rowProblem } from "../../mechanics/course/row.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { courseIn, flat, read, work } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "../helpers/foe-fight.ts";

const TIERS = [0, 1, 2, 3, 4] as const;
type Opts = NonNullable<Parameters<typeof foeFight>[2]> & { readonly foes?: readonly FoePut[] };
type Set = { readonly f: FoeFight; readonly payload: string; readonly uid: CardUid; readonly things: readonly (CardUid | null)[] };
/** A row, and `card` laid on what stands from block `at` (from 0). */
function lay(row: Row, card: Thing, at: number, opts: Opts = {}): Set {
  const f = foeFight(opts.foes ?? [{ key: "tender2", hp: 500, full: 500 }], [...row, card], { len: Math.max(5, row.length), lit: true, ...opts });
  const uid = f.uids[row.length]!;
  const pairs = f.payload.split(",").map((p) => p.split("@").map(Number) as [number, number]).filter(([u]) => u !== uid);
  const payload = [...pairs, [uid, at] as [number, number]].sort((a, b) => a[1] - b[1]).map(([u, b]) => `${u}@${b}`).join(",");
  return { f, payload, uid, things: f.uids.slice(0, row.length) };
}
const turn = (x: Set) => asShown(x.f, x.payload);
const cairns = (s: GameState): number => fedCount(courseIn(s, game), dataFn(game), "cairn");
const fired = (x: Set, uid: CardUid | null) => preview(game, x.f.s, x.payload)!.fires.filter((y) => y.uid === uid).map((y) => y.tier);
const piles = (s: GameState) => read(s, game).enc.piles;
const uids = (cards: readonly { readonly uid: CardUid }[]) => cards.map((c) => c.uid);
/** Whether the card laid on the thing is out of the fight (what stands is in that pile too). */
const gone = (s: GameState, x: Set) => piles(s).exhausted.includes(x.uid);
/** Why this row is refused, or null. */
const no = (x: Set, ...row: { uid: CardUid; at: number }[]) => rowProblem(rowView(read(x.f.s, game), courseIn(x.f.s, game)), row, rowWords(read(x.f.s, game), courseIn(x.f.s, game)));
const places = (x: Set) => fitsBeside(rowView(read(x.f.s, game), courseIn(x.f.s, game)), [], rowView(read(x.f.s, game), courseIn(x.f.s, game)).hand.find((h) => h.uid === x.uid)!);
const text = (kind: KindKey, tier: number) => cardText(game, game.content.cards[kindId(kind)]!, tier);

describe("Heaped Cairn", () => {
  it("takes any card laid on it: that card does nothing, is gone for the fight, and the Cairn counts as one more", () => {
    const own = [1, 1, 2, 3, 4];
    for (const t of TIERS) {
      const x = lay([{ stands: { kind: "heaped", tier: t } }], "pick", 0);
      expect([t, cairns(x.f.s)]).toEqual([t, own[t]]);
      const { next, hits } = turn(x);
      expect([t, cairns(next), hits, fired(x, x.uid), gone(next, x)]).toEqual([t, own[t]! + 1, [], [], true]);
    }
    expect(text("heaped", 1)).toBe("Lay any card on it. That is gone for the fight: +1 Cairn. Also a Cairn.");
  });

  it("promise 37: a Heaped Cairn with a card on it counts as two Cairns, in the same Work: a Drive Home to its right hits as with two", () => {
    const heap = turn(lay([{ stands: "heaped" }, "drive"], "brace", 0)).hits;
    const two = asShown(foeFight([{ key: "tender2", hp: 500, full: 500 }], [{ stands: "cairn" }, { stands: "cairn" }, "drive"], { lit: true })).hits;
    expect(heap.length).toBe(two.length);
    expect(heap.length).toBeGreaterThan(turn(lay([{ stands: "heaped" }, "drive"], "brace", 2)).hits.length);
  });

  it("keeps growing, one card a turn", () => {
    const x = lay([{ stands: "heaped" }], "pick", 0);
    const g = nextTurn(x.f, turn(x).next, [null, "brace"]);
    const then = asShown(g, `${g.uids[1]!}@0`).next;
    expect([cairns(then), courseIn(then, game).built.map((b) => b.n)]).toEqual([3, [2]]);
    const y = lay([{ stands: "heaped" }, "brace"], "pick", 0);
    expect(no(y, { uid: y.uid, at: 0 }, { uid: y.things[1]!, at: 0 })).toBe("Pick is already on block 1");
  });

  it("takes a wide card on its one block, and one with no other place to go", () => {
    const x = lay([{ stands: "heaped" }], "mattock", 0);
    expect(places(x)[0]).toEqual({ from: 0, to: 0 });
    expect(cairns(turn(x).next)).toBe(2);
    // Burn That Bridge on a row of three, which it may not make shorter.
    const y = lay([{ stands: "heaped" }, null, null], "bridge", 0, { before: (_, c) => void (c.len = 3) });
    expect([places(y), courseIn(turn(y).next, game).len]).toEqual([[{ from: 0, to: 0 }], 3]);
    expect(no(y, { uid: y.uid, at: 1 })).toMatch(/your row needs these three/);
  });

  it("does not take a card whose own words lay it on what stands", () => {
    const x = lay([{ stands: "heaped" }], "lastjob", 0);
    turn(x);
    expect(preview(game, x.f.s, x.payload)!.fires.filter((y) => y.uid === x.uid)).toHaveLength(1);
  });

  it("under the Shield-bearer's shield takes nothing: the card is not gone", () => {
    const x = lay([null, null, null, { stands: "heaped" }, null, null], "pick", 3, { foes: [{ key: "bearer" }], before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { from: 3, to: 5 }) });
    const { after } = preview(game, x.f.s, x.payload)!;
    expect([cairns(after), courseIn(after, game).built[0]!.n, gone(after, x)]).toEqual([cairns(x.f.s), 0, false]);
    turn(x);
  });

  it("thrown down by Landslide, gives a hit for each it counted as", () => {
    const x = lay([{ stands: "heaped" }, "landslide"], "brace", 0), plain = lay([{ stands: "cairn" }, { stands: "cairn" }, "landslide"], "brace", 3);
    expect(turn(x).hits.length).toBe(turn(plain).hits.length);
    expect(courseIn(turn(x).next, game).built).toEqual([]);
  });
});

describe("Anvil", () => {
  it("takes a tool: it does nothing this turn, and is back in the hand next turn, higher for the fight", () => {
    const up = [1, 2, 3, 4, 5];
    for (const t of TIERS) {
      const x = lay([{ stands: { kind: "anvil", tier: t } }], "pick", 0);
      const { next, hits } = turn(x);
      expect([t, hits, fired(x, x.uid), courseIn(next, game).kept?.[String(x.uid)], uids(piles(next).hand).includes(x.uid)]).toEqual([t, [], [], up[t], true]);
      expect(text("anvil", t)).toBe(`Lay a tool on it. That returns next turn, ${t === 0 ? "a level" : `${up[t]} levels`} higher all fight.`);
    }
  });

  it("the tool then hits at that level, and may lie on it again", () => {
    const x = lay([{ stands: "anvil" }], "pick", 0), { next } = turn(x);
    const plain = asShown(foeFight([{ key: "tender2", hp: 500, full: 500 }], [null, { kind: "pick", tier: 3 }], { lit: true })).hits.map(([, n]) => n);
    const f: FoeFight = { ...x.f, s: next };
    expect(asShown(f, `${x.uid}@1`).hits.map(([, n]) => n)).toEqual(plain);
    const twice = asShown(f, `${x.uid}@0`).next;
    expect(courseIn(twice, game).kept?.[String(x.uid)]).toBe(4);
  });

  it("takes a wide tool on its one block, and no card that is no tool", () => {
    const x = lay([{ stands: "anvil" }, "brace"], "mattock", 0);
    expect(places(x)[0]).toEqual({ from: 0, to: 0 });
    expect(uids(piles(turn(x).next).hand)).toContain(x.uid);
    expect(no(x, { uid: x.things[1]!, at: 0 })).toMatch(/^Anvil is on block 1, so lay Brace on block 2/);
    // The search finds the lay too.
    expect(grownInto(rowView(read(x.f.s, game), courseIn(x.f.s, game)), [])).toContainEqual([{ uid: x.uid, at: 0 }]);
  });

  it("does not count the tool for a Temper, which counts those that hit", () => {
    const x = lay([{ stands: "anvil" }, { stands: "temper" }, "pick"], "pick", 0), one = foeFight([{ key: "tender2", hp: 500, full: 500 }], [null, { stands: "temper" }, "pick"], { lit: true });
    expect(turn(x).hits.map(([, n]) => n)).toEqual(asShown(one).hits.map(([, n]) => n));
  });
});

describe("Capstone", () => {
  it("sends the Cairn beside the blocks after this Work: its block is free, it counts still, and lifts every card", () => {
    const x = lay([null, { stands: "cairn" }, "pick"], "capstone", 1);
    expect(fired(x, x.things[2]!)).toEqual([2]);
    const { next } = turn(x), c = courseIn(next, game);
    expect([c.built.map((b) => [b.uid, b.at]), cairns(next), gone(next, x)]).toEqual([[[x.things[1]!, -1]], 1, true]);
    const g = nextTurn(x.f, next, ["pick", "pick"]);
    expect(preview(game, g.s, g.payload)!.fires.filter((y) => y.at >= 0).map((y) => y.tier)).toEqual([2, 2]);
    asShown(g);
    expect(text("capstone", 1)).toBe("Lay it on a Cairn, which goes beside the blocks. Once a fight.");
  });

  it("raised, makes it a level higher for the fight, from level 2 on", () => {
    expect(TIERS.map((tier) => ((x) => courseIn(turn(x).next, game).kept?.[String(x.things[0])] ?? 0)(lay([{ stands: "cairn" }], { kind: "capstone", tier }, 0)))).toEqual([0, 0, 1, 2, 3]);
    expect(text("capstone", 2)).toBe("Lay it on a Cairn, which goes beside the blocks, a level higher. Once a fight.");
  });

  it("lies on a Cairn and nothing else, and says why", () => {
    const x = lay([{ stands: "throughstone" }, { stands: "wedgecairn" }, { stands: "wall" }], "capstone", 1);
    expect(places(x)).toEqual([{ from: 1, to: 1 }]);
    expect([no(x, { uid: x.uid, at: 0 }), no(x, { uid: x.uid, at: 2 })]).toEqual(["Cairn Wall is a wall, and a wall keeps its block", "no Cairn stands on block 3, so lay Capstone on block 2"]);
    const none = lay([{ stands: "anvil" }], "capstone", 0);
    expect([places(none), course.endTurn!.problem(read(none.f.s, game), none.payload)]).toEqual([[], "no Cairn stands on your row"]);
  });

  it("a Heaped Cairn keeps its cards there, a Standing Stone the half of the Guard, and Landslide throws them down from there", () => {
    const heap = lay([{ stands: "heaped" }], "capstone", 0, { before: (_, c) => void (c.built[0]!.n = 2) }), { next } = turn(heap);
    expect(cairns(next)).toBe(3);
    const g = nextTurn(heap.f, next, ["landslide"]), fell = asShown(g);
    expect([fell.hits.length > 1, courseIn(fell.next, game).built]).toEqual([true, []]);
    const stone = courseIn(turn(lay([{ stands: "standing" }], "capstone", 0)).next, game);
    expect([stone.built.map((b) => b.at), guardKept(stone, dataFn(game), 20)]).toEqual([[-1], 10]);
  });

  it("a Capstone that stands by itself, in a fight saved before, does nothing and harms nothing", () => {
    const f = foeFight([{ key: "tender2", hp: 500, full: 500 }], [{ stands: "cairn" }, { stands: "capstone" }, "pick"], { lit: true });
    const { next } = asShown(f);
    expect(courseIn(next, game).built.map((b) => b.at)).toEqual([0, 1]);
    expect(flat(work(f.s, f.payload, game).events).filter((e) => e.e === "mech" && e.ev === "beside")).toEqual([]);
  });
});

// As asked (2026-12-24): none of the three ends an ordinary fight of the later acts by itself on turn two.
it("none of the three hits by itself", () => {
  for (const x of [lay([{ stands: "heaped" }], "pick", 0), lay([{ stands: "anvil" }], "pick", 0), lay([{ stands: "cairn" }], "capstone", 0)]) expect(turn(x).hits).toEqual([]);
});
