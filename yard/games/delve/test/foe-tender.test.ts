// The Mender's question, and the elder Mender's (mechanics/course/foes/tender.ts; 2026-12-22): "Each turn he gets a
// fallen foe up again, as good as new, once each, and strikes as well." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { changeStacks } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CRACKS, RISE } from "../content/statuses.ts";
import { foesOwn } from "../mechanics/course/foes/index.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, press, shown, stateOfFoe } from "./helpers/foe-fight.ts";

const line = (s: GameState) => read(s, game).enc.enemies;
const uids = (s: GameState) => line(s).map((e) => e.uid);
const at = (s: GameState, uid: number) => line(s).find((e) => e.uid === uid)!;
const has = (s: GameState, uid: number, status: string) => (at(s, uid).statuses as Readonly<Record<string, number>>)[status];
const two = <K extends string>(kind: K) => ({ kind, tier: 2 }) as const;
const raised = (t: { readonly signs: readonly { readonly kind: string; readonly on: object }[] }) => t.signs.filter((s) => s.kind === "raises").map((s) => (s.on as { foe: number }).foe);
/** The health of every foe he can still get up. */
const hope = (s: GameState) => foesOwn(read(s, game), courseIn(s, game)).raises.map((r) => r.health);

/** A Miner one Pick fells, who strikes nothing: he has lost his move. */
const MINER = { key: "household", full: 100, hp: 1, stilled: true } as const;
const fight = (foes: readonly FoePut[], row: Row = ["pick"]): FoeFight => foeFight(foes, row, { hard: true, lit: true });

describe("the Mender gets a fallen foe up, and strikes as well", () => {
  it("the Menders' Yard, by hand: 66, then both Miners in one Work with him 24 short: one is up whole and without a crack, his Hammer falls too, and the third Work wins it", () => {
    const f = foeFight([{ key: "household", full: 100, move: "Pick" }, { key: "household", full: 100, move: "Two Blows" }, { key: "tender", full: 200 }], [two("brace"), two("brace"), two("wall"), null, two("wedge"), two("hail")], { hard: true, lit: true });
    const [first, second, mender] = f.foes as readonly [number, number, number];
    const one = asShown(f);
    expect([one.next.run.hp, f.foes.map((uid) => has(one.next, uid, CRACKS)! > 0)]).toEqual([66, [true, true, true]]);

    // Eight Cracks more on each before either Work, which Freeze and Thaw gave a turn until 2026-12-24.
    const cracked = (s: GameState): GameState => edit(s, (es) => es.enc.enemies.forEach((e) => void changeStacks(es, { unit: "enemy", uid: e.uid }, CRACKS, 8)), game);
    const g = nextTurn(f, cracked(one.next), [null, "brace", null, { kind: "featherplug", tier: 3 }, two("split")]);
    expect(headOf(g, mender)).toMatchObject({ name: "Hammer", text: "Hammer 17 (batters your walls twice as hard; half of it from behind)" });
    const then = asShown(g);
    expect([then.next.run.hp, raised(then), then.said.at(-1), uids(then.next), at(then.next, mender).hp]).toEqual([55, [first], "Mender gets King's Miner up.", [first, mender], 24]);
    expect([at(then.next, first).hp, has(then.next, first, CRACKS), stateOfFoe(then.next, mender)?.lying]).toEqual([100, 0, [second]]);

    const last = nextTurn(g, cracked(then.next), [null, two("spalling"), { kind: "featherplug", tier: 3 }, null, two("split")]);
    expect([last.s.run.hp - shown(last).lost, press(last).next.screen.screen]).toEqual([37, "reward"]);
  });

  it("where it lay, as good as new; it makes no move that turn", () => {
    const f = fight([{ ...MINER, stilled: undefined as never, move: "Strike" }, { key: "eel", stilled: true }, { key: "tender", move: "Hammer" }]);
    const risen = { ...f, s: edit(f.s, (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 5), game) };
    const t = asShown(risen);
    expect([raised(t), uids(t.next)]).toEqual([[f.foes[0]], f.foes]);
    const up = at(t.next, f.foes[0]!);
    expect([up.hp, up.block, has(t.next, up.uid, RISE), up.intent !== null]).toEqual([100, 0, 0, true]);
    expect(t.lost).toBe(14);
  });

  it("each foe once, the one that has lain longest first", () => {
    const f = fight([MINER, { ...MINER, hp: 6 }, { key: "tender" }], ["pick", "pick", "pick"]);
    const [first, second, mender] = f.foes as readonly [number, number, number];
    expect([hope(f.s), stateOfFoe(f.s, mender)?.n]).toEqual([[200], 2]);
    const one = asShown(f);
    expect([raised(one), hope(one.next)]).toEqual([[first], [100]]);
    const down = (s: GameState) => edit(s, (es) => void ((es.enc.enemies[0]!.hp = 1), (es.run.hp = 70)), game);
    const next = asShown(nextTurn(f, down(one.next), ["pick"]));
    expect([raised(next), uids(next.next), hope(next.next), stateOfFoe(next.next, mender)]).toMatchObject([[second], [second, mender], [0], { n: 0, lying: [] }]);
    const third = asShown(nextTurn(f, down(next.next), ["pick"]));
    expect([raised(third), uids(third.next)]).toEqual([[], [mender]]);
  });

  it("one that falls to its Cracks earlier in the same foes' turn is got up in it", () => {
    const f = fight([MINER, { key: "tender" }], [null]);
    const t = asShown({ ...f, s: edit(f.s, (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 5), game) });
    expect([raised(t), uids(t.next)]).toEqual([[f.foes[0]], f.foes]);
  });

  it("nobody while he has lost his move, or once he has fallen, and never another Mender", () => {
    const still = asShown(fight([MINER, { key: "tender", stilled: true }]));
    expect([raised(still), uids(still.next).length]).toEqual([[], 1]);
    expect(raised(asShown(fight([MINER, { key: "tender", hp: 1 }, { key: "eel" }], ["pick", "pick"])))).toEqual([]);
    const elder = asShown(fight([{ key: "tender", hp: 1 }, { key: "tender2" }]));
    expect([raised(elder), uids(elder.next).length]).toEqual([[], 1]);
  });

  it("the elder Mender does the same for the Shield-bearer on Regular, and with both down in one Work the room is won", () => {
    const row: Row = ["pick", "pick"], on = (foes: readonly FoePut[]) => foeFight(foes, row, { lit: true });
    const t = asShown(on([{ key: "bearer", hp: 1 }, { key: "tender2" }]));
    expect([raised(t).length, t.hits.map(([foe]) => foe)]).toEqual([1, uids(t.next)]);
    expect(press(on([{ key: "bearer", hp: 1 }, { key: "tender2", hp: 1 }])).next.screen.screen).toBe("reward");
  });

  // As asked, 2026-12-24: "one who gets up again". The strongest had both down by his second Work for nothing.
  describe("the elder Mender on Hard", () => {
    const BOTH: readonly FoePut[] = [{ key: "bearer", hp: 1 }, { key: "tender2", hp: 1 }];

    it("has the Shield-bearer up the moment he falls to her Work, whole, and her next hit is on him; he makes no move that turn", () => {
      const f = fight([{ key: "bearer", hp: 1, move: "Bash" }, { key: "tender2", move: "Tongs" }], ["pick", "pick"]), [him, mender] = f.foes as readonly [number, number];
      const t = asShown(f), whole = at(t.next, him).maxHp;
      expect([raised(t), t.hits.map(([foe]) => foe), uids(t.next)]).toEqual([[him], [him, him], [him, mender]]);
      expect([at(t.next, him).hp, t.lost]).toEqual([whole - t.hits[1]![1], 24]);
    });

    it("each once: the second time he falls he stays down", () => {
      const f = fight(BOTH, ["pick", "pick"]), one = asShown(f), [him, mender] = f.foes as readonly [number, number];
      const again = asShown(nextTurn(f, edit(one.next, (es) => void ((es.enc.enemies[0]!.hp = 1), (es.run.hp = 70)), game), ["pick"]));
      expect([raised(one), raised(again), uids(again.next)]).toEqual([[him], [], [mender]]);
    });

    it("nobody once he has fallen himself, so whoever fells him first has the room with the other", () => {
      expect(press(fight([BOTH[1]!, BOTH[0]!], ["pick", "pick"])).next.screen.screen).toBe("reward");
    });

    it("one who falls to its Cracks after her Work he gets up on his turn, as on Regular", () => {
      const f = fight([{ key: "bearer", hp: 1, stilled: true }, { key: "tender2" }], [null]);
      const t = asShown({ ...f, s: edit(f.s, (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 5), game) });
      expect([raised(t), uids(t.next)]).toEqual([[f.foes[0]], f.foes]);
    });
  });

  it("in the dark his move stays hidden and whom he gets up is told", () => {
    const f = fight([MINER, { key: "tender", move: "Hammer" }]);
    const dark = { ...f, s: edit(f.s, (_es, c) => void Object.assign(c, { place: "hall", litAlways: false }), game) };
    expect(headOf(dark, f.foes[1]!)).toBeNull();
    expect([raised(shown(dark)), raised(press(dark))]).toEqual([[f.foes[0]], [f.foes[0]]]);
  });
});
