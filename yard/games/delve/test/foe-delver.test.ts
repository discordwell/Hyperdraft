// The Great Digger's question (2026-12-22, the foes' round): every second turn it is under the ground, and comes up
// through the block it cracked.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { ACT3_FIGHTS, act3FightId } from "../content/act3/index.ts";
import { ruleOf, saysOf } from "../mechanics/course/foes/index.ts";
import { courseIn, work } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, stateOfFoe } from "./helpers/foe-fight.ts";

const DIGGER: FoePut = { key: "delver", hp: 200, full: 200 };
const SMALL: FoePut = { key: "noonman", hp: 200, full: 200, stilled: true };
const turnOf = (f: FoeFight) => {
  const head = headOf(f);
  const t = asShown(f);
  const c = courseIn(t.next, game);
  return { ...t, f, head: head?.name, me: stateOfFoe(t.next, f.foes[0]!, game), struck: t.hits.map(([foe]) => f.foes.indexOf(foe)), built: c.built.map((b) => b.at), stones: Object.keys(c.stones ?? {}).map(Number) };
};
const up = (row: Row, foes: readonly FoePut[] = [DIGGER]) => turnOf(foeFight(foes, row, { meadow: true }));
/** It is under the ground, block 2 cracked or `at`. */
const under = (row: Row, opts: { readonly foes?: readonly FoePut[]; readonly at?: number; readonly stilled?: true } = {}) =>
  turnOf(
    foeFight((opts.foes ?? [DIGGER]).map((f, i) => (i === 0 ? { ...f, move: "Break Ground", ...(opts.stilled === undefined ? {} : { stilled: opts.stilled }) } : f)), row, {
      meadow: true,
      before: (es, c) => {
        Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at: opts.at ?? 1 });
      },
    }),
  );
const signsOf = (t: { readonly signs: readonly { readonly kind: string; readonly on: object }[] }) => t.signs.map((s) => [s.kind, "block" in s.on ? s.on.block : "card"]);

describe("the Great Digger", () => {
  it("Heaves for 15 and goes under, and block 2 cracks", () => {
    const t = up(["pick"]);
    expect([t.head, t.struck, t.lost, signsOf(t), t.me]).toEqual(["Heave", [0], 15, [["cracks", 1]], { ask: "delver", at: 1, under: true }]);
  });

  it("is out of reach while it is under: a hit goes to the next foe, and with none there it is lost", () => {
    expect(under(["pick", null, "chisel"]).struck).toEqual([]);
    expect(under(["pick", null, "chisel"], { foes: [DIGGER, SMALL] }).struck).toEqual([1, 1]);
    expect(under([null, "sledge"], { foes: [DIGGER, SMALL] }).struck).toEqual([1]);
  });

  it("comes up through the crack for 8 past walls: what stands there goes down, and a stone is left", () => {
    const t = under([{ stands: "wall" }, { stands: "cairn" }, { stands: "wall" }]);
    expect([t.head, t.lost, signsOf(t), t.built, t.stones]).toEqual(["Break Ground", 8, [["bursts", 1], ["throws", "card"], ["stone", 1]], [0, 2], [1]]);
    expect(t.me).toEqual({ ask: "delver", own: { next: 2 } });
    const bare = under(["brace"]);
    expect([signsOf(bare), bare.stones]).toEqual([[["bursts", 1], ["stone", 1]], [1]]);
  });

  it("leaves a thing lying flat there, and then no stone", () => {
    // The Heave of the one in front lays the Turf Wall flat, and then the other comes up under it.
    const f = foeFight([DIGGER, { ...DIGGER, move: "Break Ground" }], [null, { stands: { kind: "turf", health: 1 } }], {
      meadow: true,
      before: (es, c) => void Object.assign(c.foes![es.enc.enemies[1]!.uid]!, { under: true, at: 1 }),
    });
    const t = turnOf(f);
    expect([signsOf(t), t.built, t.stones]).toEqual([[["cracks", 1], ["bursts", 1]], [1], []]);
  });

  it("cracks the next block each time, and block 1 after the last", () => {
    const f = foeFight([DIGGER], [], { meadow: true });
    let s = f.s;
    const at = Array.from({ length: 5 }, () => {
      s = work(s, "", game).state;
      return stateOfFoe(s, f.foes[0]!, game)?.at;
    });
    expect(at).toEqual([1, undefined, 2, undefined, 3]);
    expect(under([], { at: 3 }).me).toEqual({ ask: "delver", own: { next: 0 } });
  });

  it("stays under when it loses its move, and strikes nothing", () => {
    const t = under([null, { stands: "cairn" }], { stilled: true });
    expect([signsOf(t), t.lost, t.built, t.me]).toEqual([[], 0, [1], { ask: "delver", at: 1, under: true }]);
  });

  it("says so", () => {
    expect(up([]).said).toEqual(["Great Digger goes under. Next turn block 2 breaks open, and it comes up there."]);
    expect(under([]).said).toEqual(["Great Digger comes up through block 2.", "Great Digger leaves a stone on block 2."]);
    expect(saysOf("delve_delver", false)).toBe("Every second turn it is under the ground, out of reach. On its next move it comes up through a block.");
    expect(ruleOf("delve_delver")).toHaveLength(5);
  });
});

// 2026-12-23, as asked, for a second fight in the middle of Act 3: "It asks what a block is worth."
describe("the King's Great Digger and his Hod-carrier, in The Low Gallery", () => {
  const FOES: readonly FoePut[] = [{ key: "delver2" }, { key: "hod" }];
  /** His two blows on Hard. */
  const [HEAVE, UP] = [22, 16];
  const gallery = (row: Row, more: Parameters<typeof foeFight>[2] = {}) => foeFight(FOES, row, { hard: true, lit: true, len: 5, room: act3FightId(307), ...more });
  const second = (row: Row) =>
    foeFight([{ key: "delver2", move: "Break Ground" }, { key: "hod", move: "Tip the Hod" }], row, {
      hard: true, lit: true, len: 5, room: act3FightId(307),
      before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at: 1 }),
    });

  it("is the two of them, on Hard as on Regular", () => {
    expect(ACT3_FIGHTS.find((f) => f.n === 307)).toMatchObject({ slot: "middle", foes: ["delver2", "hod"], hard: [] });
  });

  it("opens with his Heave, block 2 cracking, and a stone on each block she left empty, that one too", () => {
    const t = turnOf(gallery(["pick", null, { stands: "cairn" }, "pick", null]));
    expect([t.head, t.struck, signsOf(t), t.stones]).toEqual(["Heave", [0, 0], [["cracks", 1], ["stone", 1], ["stone", 4]], [1, 4]]);
    expect(t.lost).toBe(HEAVE);
  });

  it("then comes up past her walls through that block, throwing down what stands there, and only the Hod-carrier can be hit", () => {
    const f = second(["pick", { stands: "cairn" }, { stands: { kind: "wall", health: 90 } }, "pick", "brace"]), t = turnOf(f);
    expect([t.head, t.struck, signsOf(t), t.built, t.stones]).toEqual(["Break Ground", [1, 1], [["bursts", 1], ["throws", "card"], ["stone", 1]], [2], [1]]);
    // The Hod-carrier's 18 is the wall's; the Digger's is hers, and his sign says how much.
    expect([t.lost, t.signs[0]!.n]).toEqual([UP, UP]);
  });
});
