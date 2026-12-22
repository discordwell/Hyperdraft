// The Shield-bearer (mechanics/course/foes/bearer.ts; 2026-12-22): "Nothing strikes from the half of your course his
// shield covers. He turns it to the half that hurt more." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, stateOfFoe } from "./helpers/foe-fight.ts";

const BEARER: readonly FoePut[] = [{ key: "bearer" }, { key: "tender2" }];
const fight = (row: Row, opts: { readonly foes?: readonly FoePut[]; readonly len?: number; readonly hard?: boolean; readonly left?: true } = {}) =>
  foeFight(opts.foes ?? BEARER, row, {
    len: opts.len ?? 6,
    hard: opts.hard ?? true,
    ...(opts.left === true ? { before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { from: 0, to: 2 }) } : {}),
  });
type Fight = ReturnType<typeof fight>;
const at = (block: number, card: Row[number]): Row => [...Array.from({ length: block - 1 }, () => null), card];
const under = (s: Fight["s"], f: Fight) => {
  const me = stateOfFoe(s, f.foes[0]!);
  return [me!.from! + 1, me!.to! + 1];
};

describe("the Shield-bearer covers half the course", () => {
  it.each([[false, 215, [10, 20, 24]], [true, 264, [15, 30, 34]]] as const)("on Hard %s: %i health, and moves of %j", (hard, hp, blows) => {
    const f = fight([], { hard, foes: [{ key: "bearer" }] });
    expect(read(f.s, game).enc.enemies[0]!.hp).toBe(hp);
    expect(["Set the Shield", "Bash", "Shove"].map((move) => asShown(fight([], { hard, foes: [{ key: "bearer", move }] })).lost)).toEqual(blows);
  });

  it("the right half as the fight opens: a hit from there is stopped, whichever foe it was for, and said once a card", () => {
    expect(under(fight([]).s, fight([]))).toEqual([4, 6]);
    expect([1, 2, 3, 4, 5, 6].map((b) => asShown(fight(at(b, "pick"))).hits.length)).toEqual([1, 1, 1, 0, 0, 0]);
    const f = fight(at(4, "hail"));
    const turn = asShown(f);
    expect(turn.hits, "Hail strikes neither of them").toEqual([]);
    expect(turn.signs).toEqual([{ foe: f.foes[0], kind: "stops", on: { card: f.uids[3] }, n: 0 }]);
  });

  it("a wide card partly under it is under it, and so is the middle block of an odd course, on either side", () => {
    expect(asShown(fight([null, "mattock"])).hits.length).toBeGreaterThan(0);
    expect(asShown(fight([null, null, "mattock"])).hits).toEqual([]);
    const five = fight(at(3, "pick"), { len: 5 });
    expect([under(five.s, five), asShown(five).hits]).toEqual([[3, 5], []]);
    const turned = press(fight(at(1, { kind: "pick", tier: 2 }), { len: 5 }));
    expect([turned.signs.map((s) => s.on), under(turned.next, five)]).toEqual([[{ block: 0, to: 2 }], [1, 3]]);
  });

  it("what is no hit works under it: Guard, and Cracks laid without a hit", () => {
    const row: Row = [null, null, null, "brace", "featherplug"];
    const turn = asShown(fight(row));
    expect(turn.lost).toBeLessThan(asShown(fight([])).lost);
    expect(read(turn.next, game).enc.enemies.some((e) => ((e.statuses as Readonly<Record<string, number>>)[CRACKS] ?? 0) > 0)).toBe(true);
  });

  it("he turns it after his move to the half that did more harm, to any foe, and leaves it where neither did or he has lost his move", () => {
    const f = fight(["pick"]);
    const turn = asShown(f);
    expect(turn.signs).toEqual([{ foe: f.foes[0], kind: "turns", on: { block: 0, to: 2 } }]);
    expect(under(turn.next, f)).toEqual([1, 3]);
    expect(under(asShown(fight([])).next, f), "no harm").toEqual([4, 6]);
    expect(under(asShown(fight(["pick"], { foes: [{ key: "bearer", stilled: true }] })).next, f), "no move").toEqual([4, 6]);
    const back = fight(at(5, "pick"), { left: true });
    expect(under(asShown(back).next, back)).toEqual([4, 6]);
  });

  // The design's own fight against him (its fight 18), turns 1 and 2.
  it("36 dealt from the open left turns him to it, and a Work that strikes nothing keeps the shield there", () => {
    const first = fight([{ kind: "capstone", tier: 2 }, { kind: "drive", tier: 3 }, { kind: "pick", tier: 3 }, { kind: "wall", tier: 2 }, { kind: "brace", tier: 2 }]);
    const turn = asShown(first);
    expect(turn.hits.reduce((n, [, amount]) => n + amount, 0)).toBe(36);
    expect(under(turn.next, first)).toEqual([1, 3]);
    const second = fight([{ stands: { kind: "capstone", tier: 2 } }, { kind: "cairn", tier: 2 }, { kind: "cairn", tier: 2 }, null, { kind: "brace", tier: 2 }], { left: true });
    expect(under(asShown(second).next, second)).toEqual([1, 3]);
  });

  it("is gone the moment he falls: the rest of the row strikes", () => {
    const f = fight(["pick", null, null, "pick"], { foes: [{ key: "bearer", hp: 5 }, { key: "tender2" }] });
    expect(asShown(f).hits.map(([foe]) => foe)).toEqual(f.foes);
  });

  it("a Buttress under it hits nobody back", () => {
    const row: Row = [{ stands: "buttress" }, null, { stands: { kind: "wall", health: 40 } }];
    const foes: readonly FoePut[] = [{ key: "bearer", move: "Bash" }];
    expect(asShown(fight(row, { foes })).hits.length).toBe(1);
    expect(asShown(fight(row, { foes, left: true })).hits).toEqual([]);
  });
});
