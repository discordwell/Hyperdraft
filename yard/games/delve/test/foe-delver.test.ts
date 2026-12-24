// The Great Digger's question (2026-12-22, the foes' round): every second turn it is under the ground, and comes up
// through the block it cracked.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { ACT3_FIGHTS, act3FightId } from "../content/act3/index.ts";
import { ruleOf, saysOf } from "../mechanics/course/foes/index.ts";
import { courseIn, edit, read, work } from "./helpers/course-fixture.ts";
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

// 2026-12-23, as asked, for a second fight in the middle of Act 3: "It asks what a block is worth." He goes under her
// biggest pile and breaks out in her Work, right after that block has activated: after the whole Work his blow met all her
// Guard, and took 1 health a meeting from the strongest decks.
describe("the King's Great Digger and his Hod-carrier, in The Low Gallery", () => {
  /** His two blows on Hard. */
  const [HEAVE, UP] = [22, 28];
  const room = { hard: true, lit: true, len: 5, room: act3FightId(307) } as const;
  const gallery = (row: Row, foes: readonly FoePut[] = [{ key: "delver2" }, { key: "hod" }]) => turnOf(foeFight(foes, row, room));
  /** He is under block `at`, and the Hod-carrier strikes nobody. */
  const rises = (row: Row, at: number, more: Partial<FoePut> = {}) =>
    turnOf(foeFight([{ key: "delver2", move: "Break Ground", ...more }, { key: "hod", stilled: true }], row, { ...room, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at }) }));
  const wall = (health: number) => ({ stands: { kind: "wall", health } }) as const;

  it("is the two of them, on Hard as on Regular, he with 600 health and 300", () => {
    expect(ACT3_FIGHTS.find((f) => f.n === 307)).toMatchObject({ slot: "middle", foes: ["delver2", "hod"], hard: [] });
    expect([true, false].map((hard) => read(foeFight([{ key: "delver2" }], [], { ...room, hard }).s, game).enc.enemies[0]!.hp)).toEqual([600, 300]);
  });

  it("opens with his Heave, and goes under the block where the most health of hers stands, of two alike the one further right", () => {
    const alone: readonly FoePut[] = [{ key: "delver2" }, { key: "hod", stilled: true }];
    const under = (row: Row) => { const t = gallery(row, alone); return [t.head, t.lost, signsOf(t), t.me?.at]; };
    expect(under([wall(400), null, wall(500), wall(90)])).toEqual(["Heave", 0, [["cracks", 2]], 2]);
    // The one in front meets the Heave first.
    expect(under([wall(500), null, wall(500 + HEAVE), "pick"])).toEqual(["Heave", 0, [["cracks", 2]], 2]);
    expect(under([{ stands: "cairn" }, null, { stands: "cairn" }])).toEqual(["Heave", HEAVE, [["cracks", 2]], 2]);
    expect(under(["pick"]), "nothing stands").toEqual(["Heave", HEAVE, [["cracks", 1]], 1]);
  });

  it("then comes up in her Work right after that block: his blow passes walls and meets the Guard she has by then, and what is right of it hits him", () => {
    const t = rises(["pick", wall(400), "pick", "brace"], 1);
    expect([t.head, t.struck, signsOf(t), t.built, t.stones]).toEqual(["Break Ground", [1, 0], [["erupts", 1], ["throws", "card"], ["stone", 1], ["cracks", 1]], [], [1]]);
    expect([t.lost, t.signs[0]!.n], "the Brace comes too late").toEqual([UP, UP]);
    const guard = UP - rises(["brace", wall(400), "pick"], 1).lost;
    expect(guard, "Guard from the left of him").toBeGreaterThan(0);
    expect(UP - rises([null, "brace", "pick"], 1).lost, "and from the card on the block he comes up through").toBe(guard);
  });

  /** Turn by turn with nothing laid: the block he is under as the turn opens, or null while he is up, and what he takes. */
  const inTurn = (hard: boolean, row: Row = []) => {
    let s = foeFight([{ key: "delver2" }], row, { ...room, hard }).s;
    const { hp } = s.run;
    return Array.from({ length: 7 }, () => {
      const me = Object.values(courseIn(s, game).foes!)[0]!, next = work(s, "", game).state, lost = hp - next.run.hp;
      s = edit(next, (es) => void (es.run.hp = hp), game);
      return [me.under === true ? me.at! : null, lost];
    });
  };

  // As asked, 2026-12-24: "the Digger on turns 2 and 3 ... It has to be told: the block he comes up under wears the sign before she presses WORK."
  it("on Hard goes back down the hole he came up through, breaks out there once more, and then Heaves", () => {
    expect(inTurn(true)).toEqual([[null, HEAVE], [1, UP], [1, UP], [null, HEAVE], [1, UP], [1, UP], [null, HEAVE]]);
    const t = rises(["pick", wall(400), null, wall(300)], 1);
    expect([signsOf(t).at(-1), t.me?.at, t.built], "the crack is on that block for her next Work, and her other wall stands").toEqual([["cracks", 1], 1, [3]]);
  });

  it("on Regular strikes once, is up for her next Work, and goes under again as he Heaves", () => {
    expect(inTurn(false)).toEqual([[null, 16], [1, 19], [null, 16], [1, 19], [null, 16], [1, 19], [null, 16]]);
  });

  it("stays under when he loses his move, and strikes nothing", () => {
    const t = rises([null, wall(90)], 1, { stilled: true });
    expect([signsOf(t), t.lost, t.built, t.me]).toEqual([[], 0, [1], { ask: "delver2", at: 1, under: true }]);
  });

  it("says so", () => {
    const f = foeFight([{ key: "delver2", move: "Break Ground" }], [null, null, wall(90)], { hard: true, len: 5, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at: 2 }) });
    expect(turnOf(f).said).toEqual([`Great Digger comes up through block 3 for ${UP}.`, "Great Digger throws down Drystone Wall.", "Great Digger leaves a stone on block 3.", "Great Digger goes under. Next turn block 3 breaks open, and it comes up there."]);
    expect(saysOf("delve_delver2", true, undefined, 2)).toBe("It is under block 3, out of reach. In your Work it comes up there, right after that block activates, and only the Guard you have by then meets its blow.");
    expect(ruleOf("delve_delver2")).toHaveLength(7);
  });
});
