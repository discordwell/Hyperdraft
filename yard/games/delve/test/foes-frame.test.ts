// The frame a foe's question stands on (mechanics/course/foes; 2026-12-22): each hook is asked at its place in the turn,
// with a foe made up for the test in the table, and what it says before Work is what it does.

import { afterEach, describe, expect, it } from "vitest";
import { addEnemy, arrivalOrigin, changeStacks, enemyId, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import { rowView } from "../mechanics/course/data.ts";
import type { Foe } from "../mechanics/course/foes/foe.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, shown, stateOfFoe } from "./helpers/foe-fight.ts";

const table = FOES as Record<string, Foe>;
const was = { ...table };
afterEach(() => {
  for (const k of Object.keys(table)) if (was[k] === undefined) delete table[k];
  Object.assign(table, was);
});

/** A hod-carrier with a question of the test's, making a blow of 11 this turn. */
const asks = (foe: Partial<Foe>, row: Row, more: readonly FoePut[] = [], stilled?: true) => {
  table["hod"] = { says: () => "It asks.", ...foe };
  return foeFight([{ key: "hod", move: "Tip the Hod", ...(stilled === undefined ? {} : { stilled }) }, ...more], row);
};

describe("a foe's hooks", () => {
  it("are asked in the turn's order, an empty block's among them, and those of its move not when it has lost it", () => {
    const said: string[] = [];
    const say = (w: string) => void said.push(w);
    const foe: Partial<Foe> = {
      before: (_x, at) => say(`before ${at.block + 1}${at.card === null ? " empty" : ""}`),
      lets: (_x, hit) => (say(`lets ${hit.amount} from ${hit.block + 1}`), hit.amount),
      landed: (_x, _hit, dealt) => say(`landed ${dealt.lost}`),
      fired: (_x, at) => say(`activated ${at.block + 1}`),
      counted: (_x, done) => say(`counted ${done.laid.length} laid, ${done.tally.length} hit, noise ${done.noise}`),
      acts: () => say("acts"),
      after: () => say("after"),
    };
    press(asks(foe, ["pick", null, "brace"]));
    expect(said).toEqual(["before 1", "lets 5 from 1", "landed 5", "activated 1", "before 2 empty", "before 3", "activated 3", "before 4 empty", "before 5 empty", "counted 2 laid, 1 hit, noise 0", "acts", "after"]);
    said.length = 0;
    press(asks(foe, ["pick", null, "brace"], [], true));
    expect(said, "a foe that has lost its move is only what it is").toEqual(["lets 5 from 1", "landed 5"]);
  });

  it("what it says and does is shown before Work: a stopped hit, a blow in the Work, a counted move, one in its move's place", () => {
    const foe: Partial<Foe> = {
      lets: (x, hit) => {
        if (x.me.own?.["let"] !== undefined && x.me.own["let"] !== hit.card) return x.sign("stops", { card: hit.card }), 0;
        x.me.own = { let: hit.card };
        return hit.amount;
      },
      fired: (x, at) => {
        if (at.block !== 1) return;
        x.strike("spear", { card: at.card! });
      },
      counted: (x, done) => {
        x.me.n = done.laid.length;
        x.sign("shakes", { block: 0, to: 2 }, done.laid.length);
      },
      blow: (x, as) => ({ amount: as.amount + (x.me.n ?? 0), times: 2 }),
      beside: { n: [4, 4], flags: ["reach"] },
    };
    const f = asks(foe, ["pick", "pick", "pick"]);
    const turn = asShown(f);
    expect(turn.hits).toEqual([[f.foes[0], 5]]);
    expect(turn.signs.map((s) => [s.kind, s.n])).toEqual([["stops", undefined], ["spear", 4], ["stops", undefined], ["shakes", 3]]);
    expect(turn.said[1]).toBe("Hod-carrier's spear answers Pick for 4.");
    expect(turn.lost, "4 in the Work, then 9 and 3 twice").toBe(4 + 2 * 12);
    const instead = asks({ beside: { n: [9, 9], flags: [] }, acts: (x) => (x.strike("bite", { block: 0 }), true) }, ["pick"]);
    expect(asShown(instead).lost).toBe(9);
  });

  it("its place, the line and a block it holds: the row is refused there, a hit goes past it, and the page sees where it is", () => {
    const foe: Partial<Foe> = {
      enters: (x) => void (x.me.at = 2),
      shuts: (me) => [me.at!],
      line: (x, line, _who, from, to) => (from <= x.me.at! && x.me.at! <= to ? line : line.filter((f) => f !== x.foe)),
      after: (x) => {
        x.me.at! -= 1;
        x.sign("comes", { block: x.me.at! });
      },
    };
    const f = asks(foe, ["pick"], [{ key: "hod", move: "Shore Up" }]);
    const [first, second] = f.foes as [number, number];
    expect(rowView(read(f.s, game), courseIn(f.s, game)).free).toEqual([true, true, false, true, true]);
    const v = observe(game, f.s).screen;
    expect(v.view === "encounter" && (v.mech!["course"] as unknown as { foes: { ask?: string; at?: number }[] }).foes.map((e) => [e.ask, e.at])).toEqual([["hod", 2], ["hod", 2]]);
    const turn = asShown(f);
    expect(turn.hits, "neither is over block 1").toEqual([]);
    expect(stateOfFoe(turn.next, first)?.at).toBe(1);
    expect(stateOfFoe(turn.next, second)?.at).toBe(1);
  });

  it("one foe may stop a hit on any foe, and nothing rides on it; it takes its place anew as each turn of hers starts", () => {
    const turns: number[] = [];
    const foe: Partial<Foe> = {
      readies: (x) => void turns.push(x.es.enc.turn),
      stops: (x, hit) => hit.block === 1 && (x.sign("stops", { card: hit.card }), true),
    };
    const f = asks(foe, ["pick", "pick", "hail"], [{ key: "hallminer" }]);
    const turn = asShown(f);
    expect(turn.hits.map(([on]) => f.foes.indexOf(on)), "the Pick on block 2 strikes nobody, Hail strikes both twice").toEqual([0, 0, 1, 0, 1]);
    expect(turn.signs.map((s) => [s.kind, "card" in s.on && f.uids.indexOf(s.on.card as never)])).toEqual([["stops", 1]]);
    expect(turns.length, "once for the turn that starts, in the copy and in the fight").toBeGreaterThan(0);
  });

  it("a foe that comes in has its state at once, one of an older save as the next turn starts, and it goes as the foe falls", () => {
    const falls: number[] = [];
    const f = asks({ enters: (x) => void (x.me.at = x.nth), falls: (x) => void falls.push(x.foe) }, [{ kind: "pick", tier: 4 }]);
    const later = edit(f.s, (es, c) => {
      const id = enemyId("delve_hod");
      addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
      expect(Object.values(c.foes!).map((me) => me.at)).toEqual([0, 1]);
      es.enc.enemies[0]!.hp = 1;
    }, game);
    const turn = press({ ...f, s: later });
    expect(falls).toEqual([f.foes[0]]);
    expect(Object.keys(courseIn(turn.next, game).foes!)).toHaveLength(1);
    const old = edit(f.s, (_es, c) => void delete c.foes, game);
    expect(stateOfFoe(press({ ...f, s: old }, "").next, f.foes[0]!)).toMatchObject({ ask: "hod", at: 0 });
    expect(shown(f).signs).toEqual([]);
  });

  it("is ready as each of Wren's turns starts, the first too, knows its order's move beside the one it shows, and makes either in the Work", () => {
    const ready: string[] = [];
    const foe: Partial<Foe> = {
      readies: (x) => {
        ready.push(`${x.es.enc.turn} ${x.order} open ${x.open().map((b) => b + 1).join("")}`);
        x.show("Shore Up");
      },
      before: (x, at) => {
        if (at.block === 1) x.sign("bite", { block: 1 }, x.lands()), x.make("Tip the Hod");
      },
      acts: () => true,
    };
    const f = asks(foe, [{ stands: "wall" }]);
    const turn = asShown(f);
    expect(ready[0]).toMatch(/^1 .* open 2345$/);
    expect(turn.lost).toBeGreaterThan(0);
    press({ ...f, s: turn.next });
    expect(ready.map((r) => r[0])).toEqual(expect.arrayContaining(["1", "2", "3"]));
  });

  it("a wall its blow brings down in the Work is off the course, and does not fire at its block", () => {
    const foe: Partial<Foe> = { beside: { n: [30, 30], flags: [] }, before: (x, at) => (at.block === 0 ? x.strike("bite", { block: 0 }) : undefined), acts: () => true };
    const f = asks(foe, [null, { stands: { kind: "wall", health: 3 } }]);
    const turn = asShown(f);
    expect(courseIn(turn.next, game).built).toEqual([]);
    expect(turn.lost).toBe(27);
  });

  it("sees another foe fall, and one that came in this turn, before the Work or in it, has no move there", () => {
    const seen: number[] = [];
    const foe: Partial<Foe> = { sees: (_x, fallen) => void seen.push(fallen.was.uid as number), beside: { n: [1, 1], flags: [] }, before: (x, at) => (at.block === 4 ? x.strike("bite", { block: 4 }) : undefined), acts: () => true };
    const f = asks(foe, ["pick"], [{ key: "hod" }]);
    const late = edit(f.s, (es) => {
      const id = enemyId("delve_hod");
      addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
      es.enc.enemies[0]!.hp = 1;
    }, game);
    expect(asShown({ ...f, s: late }).lost, "the second alone, not the one just in").toBe(1);
    expect(seen).toContain(f.foes[0]);
  });

  /** The statuses of each foe after the turn, by name. */
  const statuses = (f: ReturnType<typeof asks>) => read(asShown(f).next, game).enc.enemies.map((e) => e.statuses as Record<string, number>);

  it("a foe that hangs over a block is the front foe from under it and in no line for any other: a card, a thing that stands, a hit back", () => {
    const hangs: Partial<Foe> = {
      enters: (x) => void Object.assign(x.me, { at: 2, hangs: true }),
      line: (x, line, _who, from, to) => [...(from <= 2 && 2 <= to ? [x.foe] : []), ...line.filter((f) => f !== x.foe)],
    };
    const miner: FoePut = { key: "hallminer", stilled: true };
    expect(statuses(asks(hangs, ["wedge"], [miner])).map((s) => (s["cracks"] ?? 0) > 0)).toEqual([false, true]);
    expect(statuses(asks(hangs, [null, null, "wedge"], [miner])).map((s) => (s["cracks"] ?? 0) > 0)).toEqual([true, false]);
    // Get Behind the Wall strikes from beside the course as her next turn starts: the first foe that stands in the line.
    const behind = asks(hangs, ["getbehind", "brace"], [miner], true);
    expect(asShown(behind).hits.map(([on]) => behind.foes.indexOf(on))).toEqual([1]);
    const alone = asks(hangs, ["getbehind", "brace"], [], true);
    expect(asShown(alone).hits).toEqual([]);
    // It strikes the wall, and the Bounce Back reaches it only from under it.
    const wall = { stands: { kind: "wall", tier: 4, health: 60 } } as const;
    const buttress = { stands: "buttress" } as const;
    expect(asShown(asks(hangs, [buttress, wall])).hits).toEqual([]);
    expect(asShown(asks(hangs, [null, null, buttress, wall])).hits).toHaveLength(1);
  });

  it("a foe may stop a hit back in its own turn too, and what rides on a stopped hit is lost with it", () => {
    const shut: Partial<Foe> = { lets: () => 0 };
    const wall = { stands: { kind: "wall", tier: 4, health: 60 } } as const;
    expect(asShown(asks(shut, [{ stands: "buttress" }, wall])).hits).toEqual([]);
    expect(asShown(asks(shut, ["getbehind", "brace"], [], true)).hits).toEqual([]);
    // What an Undercut puts on rides on its hit; a Wedge's Cracks need none.
    expect(statuses(asks({}, ["adze"]))[0]!["exposed"]).toBeGreaterThan(0);
    expect(statuses(asks(shut, ["adze"]))[0]!["exposed"] ?? 0).toBe(0);
    expect(statuses(asks(shut, ["wedge"]))[0]!["cracks"]).toBeGreaterThan(0);
    // A Shatter spends the Cracks as its hit lands: a foe that stops it keeps them.
    const cracked = (foe: Partial<Foe>) => {
      const f = asks(foe, ["shatter"]);
      return statuses({ ...f, s: edit(f.s, (es) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 4), game) })[0]!["cracks"] ?? 0;
    };
    expect([cracked({}), cracked(shut) > 0]).toEqual([0, true]);
  });
});
