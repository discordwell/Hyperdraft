// The Shield-bearer (mechanics/course/foes/bearer.ts, his line in `says`; 2026-12-22). Each turn is played as it was shown
// (`asShown`), with his shield up on the right unless a test says otherwise.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { dataFn } from "../mechanics/course/data.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { digsAnywhere } from "../mechanics/course/ops/dig.ts";
import { lightsLit } from "../mechanics/course/ops/counts.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, press, stateOfFoe } from "./helpers/foe-fight.ts";

const BEARER: readonly FoePut[] = [{ key: "bearer" }, { key: "tender2" }];
/** His shield up over a half of the course, as he has it once he has moved. */
const up = (half: "left" | "right", more: (es: EncSim) => void = () => undefined) => (es: EncSim, c: CourseState): void => {
  Object.assign(c.foes![es.enc.enemies[0]!.uid]!, half === "right" ? { from: Math.floor(c.len / 2), to: c.len - 1 } : { from: 0, to: Math.ceil(c.len / 2) - 1 });
  more(es);
};
const fight = (row: Row, opts: { readonly foes?: readonly FoePut[]; readonly len?: number; readonly hard?: boolean; readonly over?: "left" | "right" | "none" } = {}) =>
  foeFight(opts.foes ?? BEARER, row, { len: opts.len ?? 6, hard: opts.hard ?? true, ...(opts.over === "none" ? {} : { before: up(opts.over ?? "right") }) });
type Fight = ReturnType<typeof fight>;
const at = (block: number, card: Row[number]): Row => [...Array.from({ length: block - 1 }, () => null), card];
const under = (s: Fight["s"], f: Fight) => {
  const me = stateOfFoe(s, f.foes[0]!);
  return [me!.from! + 1, me!.to! + 1];
};

describe("the Shield-bearer covers half the course", () => {
  it.each([[false, 215, [10, 20, 24]], [true, 423, [11, 21, 24]]] as const)("on Hard %s: %i health, and moves of %j", (hard, hp, blows) => {
    const f = fight([], { hard, foes: [{ key: "bearer" }] });
    expect(read(f.s, game).enc.enemies[0]!.hp).toBe(hp);
    expect(["Set the Shield", "Bash", "Shove"].map((move) => asShown(fight([], { hard, foes: [{ key: "bearer", move }] })).lost)).toEqual(blows);
  });

  it("her first Work has the whole course, then it is over the half that did more harm, the right one if neither did, and nowhere while he has lost his move", () => {
    expect([1, 2, 3, 4, 5, 6].map((b) => asShown(fight(at(b, "pick"), { over: "none" })).hits.length)).toEqual([1, 1, 1, 1, 1, 1]);
    for (const [row, on] of [[at(2, "pick"), [1, 3]], [at(5, "pick"), [4, 6]], [[], [4, 6]]] as const) {
      const f = fight(row, { over: "none" });
      const turn = asShown(f);
      expect(turn.signs.filter((x) => x.kind === "turns")).toEqual([{ foe: f.foes[0], kind: "turns", on: { block: on[0] - 1, to: on[1] - 1 } }]);
      expect(under(turn.next, f)).toEqual(on);
    }
    const still = fight(["pick"], { over: "none", foes: [{ key: "bearer", stilled: true }] });
    expect(stateOfFoe(asShown(still).next, still.foes[0]!)!.from).toBeUndefined();
  });

  it("a hit from under it is stopped, whichever foe it was for, and said once a card", () => {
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

  /** All the fight is after a turn that one card or thing could have changed: her side, the foes, and the course but for `uid`. */
  const left = (s: GameState, uid: number | null) => {
    const { enc, run } = read(s, game);
    const { built, seam, dug, ...c } = courseIn(s, game);
    return { hp: run.hp, guard: enc.player.block, on: enc.player.statuses, foes: enc.enemies.map((e) => [e.hp, e.block, e.statuses]), built: built.filter((b) => b.uid !== uid), len: c.len, lights: lightsLit(courseIn(s, game), dataFn(game)), seam, dug };
  };
  const wounded = { before: up("right", (es) => void (es.run.hp = 60)) };
  const kinds = Object.keys(KINDS) as KindKey[];
  const digs = (k: KindKey) => dataFn(game)(kindId(k)).ops.some(digsAnywhere);
  /** Three plain cards on the open left, and `put` alone in the middle of the covered half of ten blocks: no card digs on the face from there. */
  const beside = (put: Row, stilled?: true): FoeFight => foeFight([{ key: "bearer", ...(stilled === true ? { stilled } : {}) }, { key: "tender2" }], ["wall", { kind: "drive", tier: 2 }, "temper", null, null, ...put], { hard: true, len: 10, ...wounded });

  /** A card of its own on an empty block: one never laid is in no row, and one on what stands lies with that (pool/last-job.test.ts). */
  const lies = (k: KindKey) => ((d) => d.unlaid !== true && d.on === undefined)(dataFn(game)(kindId(k)));
  it.each(kinds.filter((k) => !digs(k) && lies(k)))("%s laid under it does nothing, and says so", (kind) => {
    const f = beside([kind]);
    const turn = asShown(f);
    const uid = f.uids.at(-1)!;
    expect(turn.signs.filter((x) => x.kind === "stops")).toEqual([{ foe: f.foes[0], kind: "stops", on: { card: uid }, n: 0 }]);
    expect(left(turn.next, null)).toEqual(left(asShown(beside([])).next, null));
  });

  it.each(kinds.filter((k) => dataFn(game)(kindId(k)).kind !== "move" && dataFn(game)(kindId(k)).kind !== "edge" && !digs(k)))("%s standing under it does nothing and counts for nothing, and stays as it was", (kind) => {
    // He has lost his move, so the shield stays where it is for the Mender's.
    const f = beside([{ stands: { kind, health: 9 } }], true);
    const uid = f.uids.at(-1)! as number;
    const was = courseIn(f.s, game).built.find((b) => b.uid === uid)!;
    const turn = asShown(f);
    expect(left(turn.next, uid)).toEqual(left(asShown(beside([], true)).next, null));
    expect({ ...courseIn(turn.next, game).built.find((b) => b.uid === uid), under: true }).toEqual({ ...was, under: true });
  });

  it("a card that digs still digs under it, on the seam's face or from anywhere, and does nothing else", () => {
    const dug = (row: Row) => {
      const f = foeFight(BEARER, row, { hard: true, len: 6, ...wounded });
      const turn = asShown(f);
      const { dug: ore, seam: _seam, ...rest } = left(turn.next, null);
      return { ore, rest, stops: turn.signs.filter((x) => x.kind === "stops").length };
    };
    const none = dug([]);
    // The Rock Drill's Cracks ride on its dig: they are no dig. A Digging Cairn is not built.
    for (const row of [at(6, { kind: "pick", tier: 3 }), at(6, { kind: "drill", tier: 3 }), ...kinds.filter(digs).map((k) => at(4, { kind: k, tier: 3 }))]) {
      const did = dug(row);
      expect([did.ore > 0, did.rest, did.stops], JSON.stringify(row.at(-1))).toEqual([true, none.rest, 0]);
    }
    const stands = foeFight([{ key: "bearer", stilled: true }], [null, null, null, null, { stands: { kind: "claimcairn", tier: 3 } }], { hard: true, len: 6, before: up("right") });
    expect(courseIn(asShown(stands).next, game).dug, "one that stands digs on").toBeGreaterThan(0);
  });

  it("what stands works again once he turns the shield, and in the same Work once he falls", () => {
    const row: Row = [{ kind: "pick", tier: 3 }, null, null, { stands: { kind: "wall", health: 90 } }, { stands: { kind: "lode", tier: 3 } }];
    const wall = (s: GameState, f: Fight) => courseIn(s, game).built.find((b) => b.uid === f.uids[3])!.health;
    const f = fight(row, { foes: [{ key: "bearer" }] });
    const first = asShown(f);
    // The right was covered as he struck, so his blow met no wall; then he turned the shield to the Pick.
    expect([first.hits.length, first.lost, wall(first.next, f), under(first.next, f)]).toEqual([1, 11, 90, [1, 3]]);
    const second = asShown({ ...f, s: first.next, payload: "" });
    expect(second.hits.length, "Struck Lode strikes").toBeGreaterThan(0);
    expect(wall(second.next, f), "the wall heals 5, and the 11 of his Bash of 21 that comes from in front batters it (behindFrom 2)").toBe(73);
    const felled = fight(row, { foes: [{ key: "bearer", hp: 5 }, { key: "tender" }] });
    const turn = asShown(felled);
    expect(turn.hits.map(([foe]) => foe), "the Pick on him, then Struck Lode on the Mender").toEqual(felled.foes);
    expect(turn.signs.filter((x) => x.kind === "stops")).toEqual([]);
  });

  it("he sets it over the half that did more harm, to any foe, lowers it with any other move, but on Hard with his Shove alone, and leaves it as it is while he has lost his move", () => {
    const f = fight(["pick"]);
    const turn = asShown(f);
    expect(turn.signs).toEqual([{ foe: f.foes[0], kind: "turns", on: { block: 0, to: 2 } }]);
    expect(under(turn.next, f)).toEqual([1, 3]);
    const back = fight(at(5, "pick"), { over: "left" });
    expect(under(asShown(back).next, back)).toEqual([4, 6]);
    for (const [move, hard, stays] of [["Bash", false, false], ["Shove", false, false], ["Bash", true, true], ["Shove", true, false]] as const) {
      const g = fight(["pick"], { hard, foes: [{ key: "bearer", move }] });
      const turn = asShown(g), him = `${move}, on Hard ${hard}`;
      if (stays) expect([turn.signs.filter((x) => x.kind === "lowers"), under(turn.next, g)], him).toEqual([[], [4, 6]]);
      else expect([turn.signs, stateOfFoe(turn.next, g.foes[0]!)!.from], him).toEqual([[{ foe: g.foes[0], kind: "lowers", on: { block: 3, to: 5 } }], undefined]);
      const still = fight(["pick"], { hard, foes: [{ key: "bearer", move, stilled: true }] });
      expect(under(asShown(still).next, still), `${him}, lost`).toEqual([4, 6]);
    }
  });

  // 2026-12-22: it was up from his first move to his fall, so a course filled on the first turn did half its work all fight.
  // 2026-12-23, as asked for Hard: the Work before his Shove is under it too.
  it.each([[false, false], [true, true]] as const)("on Hard %s: covers the Work before his Bash, the one before his Shove %s, and she sees each coming by his move", (hard, shove) => {
    let f = fight([], { hard, over: "none", foes: [{ key: "bearer" }] });
    const seen: unknown[] = [];
    for (let turn = 0; turn < 6; turn++) {
      seen.push([headOf(f, f.foes[0]!)!.name, stateOfFoe(f.s, f.foes[0]!)!.from !== undefined]);
      f = nextTurn(f, edit(asShown(f).next, (es) => void (es.run.hp = 70), game), []);
    }
    const round = [["Set the Shield", false], ["Bash", true], ["Shove", shove]];
    expect(seen).toEqual([...round, ...round]);
  });

  it("36 dealt from the open left turns him to it", () => {
    const first = fight([{ kind: "capstone", tier: 2 }, { kind: "drive", tier: 3 }, { kind: "pick", tier: 3 }, { kind: "wall", tier: 2 }, { kind: "brace", tier: 2 }]);
    const turn = asShown(first);
    expect(turn.hits.reduce((n, [, amount]) => n + amount, 0)).toBe(36);
    expect(under(turn.next, first)).toEqual([1, 3]);
  });

  it("is gone the moment he falls: the rest of the row strikes", () => {
    const f = fight(["pick", null, null, "pick"], { foes: [{ key: "bearer", hp: 5 }, { key: "tender" }] });
    expect(asShown(f).hits.map(([foe]) => foe)).toEqual(f.foes);
    // On Hard his own Mender has him up at once (foe-tender.test.ts), without it: what lies under it still strikes, and he is who it meets.
    const up = fight(["pick", null, null, "pick"], { foes: [{ key: "bearer", hp: 5 }, { key: "tender2" }] }), turn = asShown(up);
    expect([turn.hits.map(([foe]) => foe), turn.signs.filter((x) => x.kind === "stops")]).toEqual([[up.foes[0], up.foes[0]], []]);
  });

  it("a Bounce Back under it hits nobody back", () => {
    const row: Row = [{ stands: "buttress" }, null, { stands: { kind: "wall", health: 40 } }];
    const foes: readonly FoePut[] = [{ key: "bearer", move: "Bash" }];
    expect(asShown(fight(row, { foes })).hits.length).toBe(1);
    expect(asShown(fight(row, { foes, over: "left" })).hits).toEqual([]);
  });
});
