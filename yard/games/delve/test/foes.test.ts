// What was decided of single foes (KEPT.md, rulings 27 to 41 and 52; 2026-12-22 to 12-24), one case for each, every turn held to
// what was shown before it (`asShown`). The wiki's proofs play rulings 30, 31 and 42 (questions/against.ts).

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { GOLD, HOUSE, KING, act3FightId } from "../content/act3/index.ts";
import { BADGER } from "../content/act1/foes.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS } from "../mechanics/course/kinds.ts";
import type { CourseCardData, CourseState, FoeSign } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

type Opts = Parameters<typeof foeFight>[2];
type Before = (es: EncSim, c: CourseState) => void;
/** A fight on Hard on six blocks, she with health for all of it. */
const fight = (foes: readonly FoePut[], row: Row, before: Before = () => {}, opts: Opts = {}): FoeFight =>
  foeFight(foes, row, { len: 6, hard: true, lit: true, ...opts, before: (es, c) => { es.run.hp = es.run.maxHp = 500; before(es, c); } });
const wall = (health: number) => ({ stands: { kind: "wall", health } }) as const;
/** What a turn says of these kinds, by what each is on. */
const on = (t: { readonly signs: readonly FoeSign[] }, ...kinds: readonly FoeSign["kind"][]) => t.signs.filter((s) => kinds.includes(s.kind)).map((s) => s.on);
const wallsOf = (s: FoeFight["s"]) => courseIn(s, game).built.map((b) => b.health);
const firstOf = (es: EncSim) => es.enc.enemies[0]!;
/** The fight these foes open, first to last. */
const roomOf = (...foes: readonly string[]): string => Object.values(game.content.cases).find((c) => foes.every((key, i) => c.enemies[i]?.enemy === `delve_${key}`))!.id;

describe("the King", () => {
  const HIM: FoePut = { key: "stowe" }, MINER: FoePut = { key: "hallminer", hp: 1 };

  it("27: takes the card that hurt most, and its block", () => {
    const f = fight([HIM], [null, { kind: "pick", tier: 3 }, "pick"]), t = asShown(f);
    expect(on(t, "takes")).toEqual([{ card: f.uids[1] }, { block: 1 }]);
    expect(read(t.next, game).enc.piles.hand.map((h) => h.uid)).not.toContain(f.uids[1]);
    expect(courseIn(t.next, game).len).toBe(5);
  });

  it("28: a Miner felled in front of him falls on him", () => {
    const f = fight([MINER, HIM], ["pick"]), t = asShown(f);
    expect(on(t, "topples")).toEqual([{ foe: f.foes[1] }]);
    expect(t.hits.at(-1)).toEqual([f.foes[1], firstOf(read(f.s, game)).maxHp]);
  });

  it("29: at a notch a Miner steps in front of him in the middle of her Work, onto the last block that has not fired", () => {
    const f = fight([HIM], ["pick", "pick", null, null, "pick"], (es) => void (firstOf(es).hp = Math.floor((firstOf(es).maxHp * (KING.parts - 1)) / KING.parts) + 1), { len: 5 });
    const t = asShown(f), man = read(t.next, game).enc.enemies[0]!.uid;
    expect([on(t, "steps"), on(t, "stops")]).toEqual([[{ block: 4 }], [{ card: f.uids[4] }]]);
    expect(t.hits.map(([foe]) => foe)).toEqual([f.foes[0], man]);
  });

  // Regression (2026-12-23): in the dark the block said 14 and Work said that nothing would be lost.
  it("30: his staff on a block is in what Work says she will lose, in the King's Country's dark too", () => {
    const f = fight([{ ...HIM, move: "Blow" }], [], (es, c) => {
      Object.assign(c, { place: "hall" });
      c.foes![firstOf(es).uid]!.at = 2;
    }, { lit: false });
    expect(asShown(f).lost).toBeGreaterThan(0);
  });

  it("32: in gold he loses nothing to a small hit, and his blow is as hard as what is left on him", () => {
    const turn = (row: Row) => asShown(fight([{ key: "kinggold", move: "First Blow" }], row, (es, c) => void Object.assign(c.foes![firstOf(es).uid]!, { n: 20, whole: 20 })));
    const t = turn(["pick"]), chip = t.signs.find((s) => s.kind === "chips")!;
    expect([chip.n! < 20, firstOf(read(t.next, game)).hp]).toEqual([true, GOLD.hp[1]]);
    expect([turn([]).lost, t.lost]).toEqual([20, chip.n]);
  });

  // Asked for on 2026-12-28, as whoever beat him lost nothing: he strikes back at the card that brings him to a notch, and where her Guard lies says what she loses.
  it.each([["stowe", KING], ["kinghouse", HOUSE], ["kinggold", GOLD]] as const)("strikes back at once at the card that brings him to a notch, and the Guard laid to its left meets that (%s)", (key, { parts }) => {
    const turn = (row: Row) => {
      const f = fight([{ key }], row, (es, c) => { if (key === "kinggold") Object.assign(c.foes![firstOf(es).uid]!, { n: 12, whole: 12 }); firstOf(es).hp = Math.floor((firstOf(es).maxHp * (parts - 1)) / parts) + 1; }), t = asShown(f);
      return { at: on(t, "answers"), by: f.uids, lost: t.blows.reduce((n, [, kind, lost]) => n + (kind === "answers" ? lost : 0), 0) };
    };
    const pick = { kind: "pick", tier: 4 } as const, [bare, before, after] = [turn([pick]), turn(["brace", pick]), turn([pick, "brace"])];
    expect(bare.at).toEqual([{ card: bare.by[0] }]);
    expect([before.lost < bare.lost, after.lost]).toEqual([true, bare.lost]);
  });

  // Regression (2026-12-28, counted on Regular): one of 46 fights with his house broke off, as it struck back over a block she had burnt and that felled it.
  it.each(["stowe", "kinghouse", "kinggold"])("may be felled as he strikes back over a block she burnt (%s)", (key) => {
    const f = fight([{ key, full: 40, hp: key === "kinggold" ? 36 : 31 }], [{ kind: "bridge", tier: 4 }, "pick"], (es, c) => { if (key === "kinggold") Object.assign(c.foes![firstOf(es).uid]!, { n: 1, whole: 1 }); });
    expect(on(asShown(f), "answers")).toContainEqual({ card: f.uids[1] });
  });

  it("in his house: the piece a card knocks off stands where that card lay, under a foot if one of its blocks is", () => {
    const f = (row: Row) => fight([{ key: "kinghouse", move: "Step" }], row, (es, c) => { es.enc.turn = 3; Object.assign(c.foes![firstOf(es).uid]!, { own: { past: 1, stepped: 0, first: 3 } }); firstOf(es).hp = firstOf(es).maxHp / 2 + 1; });
    const stood = (row: Row) => on(asShown(f(row)), "sheds"), pick = { kind: "pick", tier: 4 } as const;
    expect([stood([null, pick]), stood([null, null, null, null, pick]), stood([pick])]).toEqual([[{ block: 1 }], [{ block: 4 }], [{ block: 0 }]]);
  });
});

// As asked, 2026-12-24. Regression: the ice stayed where it had been counted from, beside the block that had been frozen.
it("52: what lies on a block goes with it when the King takes it, and stays where it is when the Mason pushes the row", () => {
  const lies: Before = (es, c) => void Object.assign(c, { marks: { 1: 1, 2: 2, 4: 4 }, rime: { n: 2, until: es.enc.turn + 1, at: [1, 4] } });
  const left = (foe: FoePut, row: Row) => {
    const { built, marks, rime } = courseIn(asShown(fight([foe], row, lies)).next, game);
    return [marks, rime.at, built.map((b) => b.at)];
  };
  expect(left({ key: "stowe" }, ["brace", null, { kind: "pick", tier: 3 }])).toEqual([{ 1: 1, 3: 4 }, [1, 3], []]);
  expect(left({ key: "maren", move: "Break" }, [null, null, { stands: "cairn" }])).toEqual([{ 1: 1, 2: 2, 4: 4 }, [1, 4], [3]]);
});

describe("the Badger", () => {
  const FULL = 400, NOTCH = FULL / BADGER.parts;
  const badger = (hp: number, row: Row, asleep?: { readonly turns: number }): FoeFight =>
    fight([{ key: "badger", full: FULL, hp, ...(asleep === undefined ? {} : { move: "Sleep" }) }], row, (es, c) =>
      void Object.assign(c.foes![firstOf(es).uid]!, asleep === undefined ? { own: { dug: 0 } } : { own: { dug: 1 }, asleep: { heals: BADGER.heals, turns: asleep.turns, woken: 0 } }), { len: 4 });
  const asleep = (f: FoeFight, s: FoeFight["s"]) => stateOfFoe(s, f.foes[0]!)!.asleep !== undefined;

  it("33: digs in after his blow and not in place of it", () => {
    const high = badger(FULL, ["pick"]), low = badger(3 * NOTCH + 1, ["pick"]), t = asShown(low);
    expect([t.lost, asleep(low, t.next)]).toEqual([asShown(high).lost, true]);
    expect(t.lost).toBeGreaterThan(0);
  });

  it("33: comes up past her walls when he is woken, weaker the longer he has slept", () => {
    const lost = [BADGER.sleeps, BADGER.sleeps - 1, BADGER.sleeps - 2].map((turns) => asShown(badger(200, [wall(400), "pick"], { turns })).lost);
    expect(lost).toEqual([...new Set(lost)].sort((a, b) => b - a));
    expect(lost.at(-1)).toBeGreaterThan(0);
  });

  it("33: is woken by the noise of what stands, once there is enough of it", () => {
    const wakes = (row: Row): readonly string[] => {
      let f = badger(200, row, { turns: BADGER.sleeps });
      return Array.from({ length: BADGER.sleeps }, () => {
        const name = headOf(f)!.name;
        f = nextTurn(f, asShown(f).next, []);
        return name;
      });
    };
    expect(wakes([null, { stands: "fold" }])).toEqual([...wakes([]).slice(1), "Burst Up"]);
  });
});

describe("the King's men", () => {
  it("34: the Shield-bearer covers half the course in the turn before his blow, and not all fight long", () => {
    let f = fight([{ key: "bearer" }], []);
    const seen = Array.from({ length: 4 }, () => {
      const { from, to } = stateOfFoe(f.s, f.foes[0]!)!, name = headOf(f)!.name;
      f = nextTurn(f, asShown(f).next, []);
      return [name, from === undefined ? 0 : to! - from + 1];
    });
    expect(seen).toEqual([["Set the Shield", 0], ["Bash", 3], ["Shove", 3], ["Set the Shield", 0]]);
  });

  it("35: the Great Digger goes under the block with the most health, which wears his sign, and breaks out right after it has fired", () => {
    const foes: readonly FoePut[] = [{ key: "delver2" }, { key: "hod", stilled: true }], room = { room: act3FightId(307), len: 5 };
    const f = fight(foes, [wall(90), wall(400)], () => {}, room), one = asShown(f);
    expect([on(one, "cracks"), stateOfFoe(one.next, f.foes[0]!)?.at]).toEqual([[{ block: 1 }], 1]);
    // He is out of reach of what fires before him, and a Brace laid after him comes too late for his blow.
    const rises = (row: Row) => asShown(fight([{ ...foes[0]!, move: "Break Ground" }, foes[1]!], row, (es, c) => void Object.assign(c.foes![firstOf(es).uid]!, { under: true, at: 1 }), room));
    const late = rises(["pick", wall(400), "pick", "brace"]), early = rises(["brace", wall(400)]);
    expect([on(late, "erupts"), late.hits.map(([foe]) => foe === f.foes[0])]).toEqual([[{ block: 1 }], [false, true]]);
    expect([late.lost > early.lost, early.lost > 0]).toEqual([true, true]);
  });

  it("36: a King's Miner in the King's Country digs under her thickest wall on turns two and four, and says so a turn before", () => {
    let f = fight([{ key: "household" }], [null, wall(400), wall(90)], (_, c) => void Object.assign(c, { place: "hall" }));
    const seen = [1, 2, 3, 4, 5].map(() => {
      const { mines } = stateOfFoe(f.s, f.foes[0]!)!, t = asShown({ ...f, payload: "" });
      f = { ...f, s: edit(t.next, (es) => void (es.run.hp = 500), game), payload: "" };
      return mines;
    });
    expect(seen).toEqual(["next", f.uids[1], "next", f.uids[1], undefined]);
  });

  it("37: the elder Mender gets the Shield-bearer up once, the moment he falls", () => {
    const f = fight([{ key: "bearer", hp: 1 }, { key: "tender2" }], ["pick", "pick"]), t = asShown(f);
    expect([on(t, "raises"), t.hits.map(([foe]) => foe)]).toEqual([[{ foe: f.foes[0] }], [f.foes[0], f.foes[0]]]);
    const again = asShown(nextTurn(f, edit(t.next, (es) => void (firstOf(es).hp = 1), game), ["pick"]));
    expect([on(again, "raises"), read(again.next, game).enc.enemies.map((e) => e.uid)]).toEqual([[], [f.foes[1]]]);
  });

  it("38: with none of her lights lit the Lamp-thief takes her thickest wall, and she has it back as he falls", () => {
    const thief = (row: Row) => fight([{ key: "thief", move: "Slip Away" }, { key: "hound", stilled: true }], row, (es) => void (es.enc.turn = 2), { lit: false });
    const f = thief(["pick", wall(90), wall(400)]), t = asShown(f);
    expect(on(t, "takes")).toEqual([{ card: f.uids[2] }]);
    const lamp = thief([wall(90), wall(400), "lamp"]);
    expect(on(asShown(lamp), "takes"), "a light instead").toEqual([{ light: lamp.uids[2] }]);
    const last = asShown(nextTurn(f, edit(t.next, (es) => void Object.assign(firstOf(es), { hp: 1, block: 0 }), game), ["pick"]));
    expect(on(last, "gives")).toContainEqual({ card: f.uids[2] });
    expect(read(last.next, game).enc.piles.hand.map((h) => h.uid)).toContain(f.uids[2]);
  });
});

describe("the foes of the lake and the ravine", () => {
  it("39: the Climber on the Shell-Beast's back jumps at her as it falls, but not if something of hers hit him first in that Work", () => {
    const jumps = (row: Row) => asShown(fight([{ key: "shell", hp: 1 }, { key: "climber" }], row, () => {}, { room: roomOf("shell", "climber") })).blows.filter(([, kind]) => kind === "jumps").map(([, , lost]) => lost > 0);
    expect([jumps([wall(400), "pick", "chisel"]), jumps([wall(400), "chisel", "pick"])]).toEqual([[true], []]);
  });

  it("40: a standing wall takes the first hit of the Mason's Spear, the second comes through, and his jabs meet walls", () => {
    const meets = (move: string) => {
      const f = fight([{ key: "maren", move }], [wall(400)]), t = asShown(f);
      return { lost: t.lost, wall: wallsOf(asShown(fight([{ key: "maren", move, stilled: true }], [wall(400)])).next)[0]! - wallsOf(t.next)[0]! };
    };
    const spear = meets("Spear"), jab = meets("Stand and Jab");
    expect([spear.lost, jab.lost]).toEqual([spear.wall, 0]);
    expect([spear.wall > 0, jab.wall > 0]).toEqual([true, true]);
  });

  // A reader, 2026-12-25: laid over his number, a Struck Lode was no card too many. An Ore Cart was none either once a Pick dug.
  it("the Foreman counts a card that only shakes ore loose, or brings more of it, as any that does not dig", () => {
    const ops = Object.entries(KINDS).map(([k, kind]) => [k as KindKey, kind.course as CourseCardData] as const);
    const wins = ops.filter(([, c]) => c.digs === undefined && !c.ops.some((o) => o.op === "digAll" || o.op === "digSeam") && c.ops.some((o) => o.op === "loose" || o.op === "oreExtra")).map(([k]) => k);
    // He calls two, and a Pick digs on the last block.
    const lost = (third: KindKey | null) => asShown(fight([{ key: "foreman", move: "Sweep" }], ["cairn", "cairn", third, null, null, { kind: "pick", tier: 3 }])).lost;
    const over = lost("cairn");
    expect([over > lost(null), wins.includes("lode"), wins.includes("cart")]).toEqual([true, true, true]);
    expect(wins.map((k) => [k, lost(k)])).toEqual(wins.map((k) => [k, over]));
  });

  it("41: the Toad's gas goes off into the Guard that is up by then, and past every wall", () => {
    const blast = (row: Row) => asShown(fight([{ key: "toad", full: 1000, stilled: true }], row, (es, c) => void (c.foes![firstOf(es).uid]!.gas = [1, 2, 3, 4]), { room: roomOf("toad"), len: 5 })).lost;
    const bare = blast([null, "drive"]);
    expect([blast([wall(400), "drive"]), blast([null, "drive", "brace"])]).toEqual([bare, bare]);
    expect([blast(["brace", "drive"]) < bare, bare > 0]).toEqual([true, true]);
  });
});
