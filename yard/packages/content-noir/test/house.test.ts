// The Ashworth House (story v2 C10, Her Mark 4c): ten boss cases built from the kit (rules 189 to 193), each played by the
// game's own rules where the check is play: the rite's beat of one step per piece, eight symbols; the glass opening on
// Ashworth; his Reflection on his 7th action unless the chant answers it; the chalk's start on the way back; one form for
// every kit the deal and the top-up can leave; lints 16 and 17 with every swap each kit makes.

import { describe, expect, it } from "vitest";
import type { CaseDef, Condition, EnemyDef, GameState, PieceKind, RunState } from "@yard/core";
import { caseSteps, createLog, encSim, forecastTurn, observe, runCondition } from "@yard/core";
import { content, noir } from "../src/index.ts";
import { HOUSE_KINDS, HOUSE_KITS, houseFor, houseId } from "../src/act3/house.ts";
import type { HouseKind } from "../src/act3/house.ts";
import { kitFaults } from "./encounter-lints.ts";
import { edit, enc, end, start } from "./verify/helpers.ts";

const houses = HOUSE_KITS.map((kinds) => ({ kinds, def: content.cases[houseId(kinds)]! }));
const ashworth: EnemyDef = content.enemies["ashworth" as never]!;
/** A starter card for each symbol a piece's step takes (rule 193's kinds): Jab, Snoop, Sweet Talk, Duck. */
const CARD_FOR: Readonly<Record<HouseKind, string>> = { bell: "jab", candle: "snoop", chant: "sweet_talk", chalk: "duck" };
const STEP_FOR: Readonly<Record<HouseKind, string>> = { bell: "ring_the_bell", candle: "light_the_candle", chant: "say_the_words", chalk: "chalk_a_door" };
const LIPS = Array<string>(14).fill("sweet_talk");

/**
 * A house case started with its kit (the book and `kinds`) and beat 1 filled but one symbol short on its last piece's
 * step, with a deck of the card that fills it: the one card spent opens beat 2 by the game's own rules (rule 183).
 */
function atTheGlass(kinds: readonly HouseKind[]): GameState {
  const last = HOUSE_KINDS.filter((k) => kinds.includes(k)).at(-1)!;
  const s0 = start(noir, { case: houseId(kinds), deck: Array<string>(14).fill(CARD_FOR[last]), hp: 900, kit: ["book", ...kinds] });
  return edit(s0, (c) => {
    for (const st of enc(c).progress.beats[0]!.steps) {
      const size = st.def.goals.find((g) => g.goal === "symbols")!.count;
      if (st.key === STEP_FOR[last]) st.placed = size - 1;
      else st.filled = true;
    }
  });
}

describe("the ten forms (rules 107, 193)", () => {
  it("are the book and two or three of the four, each its own case named The Ashworth House on the chamber", () => {
    expect(houses.map((h) => h.def.id)).toEqual(HOUSE_KITS.map((k) => `the_ashworth_house_${k.join("_")}`));
    expect(new Set(houses.map((h) => h.def.name))).toEqual(new Set(["The Ashworth House"]));
    expect(new Set(houses.map((h) => h.def.place.plate))).toEqual(new Set(["bg/case/under_crown_hill"]));
    expect(houses.every((h) => h.def.tier === "boss" && h.def.act === 3 && h.def.find === undefined)).toBe(true);
  });

  it("each has one step per piece in its first beat, the book first and the others in rule 1's order, asking 8 symbols", () => {
    for (const { kinds, def } of houses) {
      const rite = def.beats[0]!.steps;
      expect(rite.map((s) => s.piece), def.id).toEqual(["book", ...HOUSE_KINDS.filter((k) => kinds.includes(k))]);
      const asks = rite.map((s) => s.goals.reduce((n, g) => n + (g.goal === "symbols" ? g.count : 0), 0));
      expect(asks.reduce((a, b) => a + b, 0), def.id).toBe(8);
      expect(asks, def.id).toEqual(kinds.length === 2 ? [2, 3, 3] : [2, 2, 2, 2]);
      // Along the dais from the book toward the glass.
      const xs = rite.map((s) => (typeof s.at === "number" ? s.at : s.at.x));
      expect([...xs].sort((a, b) => a - b), def.id).toEqual(xs);
      // Regression (Her Mark 4c, the integrator's graphics loop): with the last spot at 0.52, Augie working a step with
      // the key and the first Usher painted over each other; his reach with the key is the widest a rite step takes.
      expect(Math.max(...xs), def.id).toBeLessThanOrEqual(0.46);
      // The pieces stand on the dais's front, which starts near 0.35 of the plate (each set 0.035 toward the glass).
      expect(Math.min(...xs) + 0.035, def.id).toBeGreaterThanOrEqual(0.34);
    }
    const names = Object.fromEntries(caseSteps(houseFor(["bell", "candle", "chant"])).concat(caseSteps(houseFor(["chalk", "bell"]))).map((s) => [s.key, s.name]));
    expect(names).toMatchObject({ read_the_names: "Read the names", ring_the_bell: "Ring the bell", light_the_candle: "Light the candle", say_the_words: "Say the words", chalk_a_door: "Chalk a door" });
  });

  it("each matches exactly one kit the deal and the top-up can leave, and no other kit is matched (an enumeration)", () => {
    const run = (kinds: readonly PieceKind[]): RunState => ({ kit: kinds.map((kind) => ({ kind, name: kind, from: "carried", elite: false })) }) as unknown as RunState;
    const holds = (when: readonly Condition[], kinds: readonly PieceKind[]) => when.every((c) => runCondition(noir, run(kinds), c));
    const boss = content.acts[2]!.boss;
    const every = [0, 1, 2, 3, 4].flatMap((n) => subsets(HOUSE_KINDS, n));
    for (const kinds of every) {
      const matched = boss.variants.filter((v) => holds(v.when, ["book", ...kinds])).map((v) => v.case);
      // Rules 189 and 192: two or three besides the book, never fewer (the top-up) or more (the cap).
      expect(matched, kinds.join(",")).toEqual(kinds.length === 2 || kinds.length === 3 ? [houseId(kinds)] : []);
    }
    expect(boss.variants).toHaveLength(10);
    expect(HOUSE_KITS.map(houseId)).toContain(boss.fallback);
    expect(boss.topUp).toEqual({ bell: "The gate bell", candle: "A hall candle", chant: "The servants' hymn", chalk: "Tuesday's mark on the gate" });
  });

  it("lints 16 and 17 hold on every form with every swap its kit makes", () => {
    expect(houses.flatMap(({ kinds, def }) => kitFaults(content, def, ["book", ...kinds]))).toEqual([]);
  });
});

describe("the glass opens (rule 183): beat 2 brings Ashworth through it", () => {
  it("his Ushers go, the house takes over from the glass, and he says the table's line in the room", () => {
    const s = end(noir, atTheGlass(["bell", "chant"]), [1]);
    const e = enc(s);
    expect(e.progress.beats[0]!.steps.every((x) => x.filled)).toBe(true);
    expect(e.enemies.map((x) => x.enemy)).toEqual(["ashworth"]);
    expect(e.scene?.intent?.action ?? null).toBe("the_house_wants_you");
    const def = content.cases[houseId(["bell", "chant"])]!;
    expect(def.beats[1]!.line).toEqual({ who: { by: "enemy", enemy: "ashworth" }, says: "Come in, Mr. Sloane. One of those windows is yours." });
    expect([def.beats[1]!.panel, def.beats[1]!.place?.mirror]).toEqual(["panel.mirror_open", true]);
  });

  it("Ashworth is the boss, 260 HP, as v2 builds him", () => {
    expect([ashworth.name, ashworth.role, ashworth.hp]).toEqual(["Alderman Ashworth", "boss", 260]);
    const name = (id: string) => ashworth.pattern.actions.find((a) => a.id === id)!.name;
    expect(ashworth.pattern.then.kind === "cycle" ? ashworth.pattern.then.order.map(name) : []).toEqual([
      "His Reflection Stirs", "Shuts a Window", "Hide in the Dark", "His Reflection Stirs", "Make You Look", "Call a Guest",
    ]);
    expect(ashworth.pattern.swaps.map((s) => [s.when, name(s.from), name(s.to)])).toEqual([
      [{ swap: "piece", kind: "chant" }, "His Reflection Stirs", "The Hymn Holds It Back"],
      [{ swap: "piece", kind: "candle" }, "Hide in the Dark", "The Candle Finds Him"],
      [{ swap: "stepFilled", step: "open_the_windows" }, "Shuts a Window", "Glass Edge"],
      [{ swap: "piece", kind: "bell" }, "Call a Guest", "The House Is Quiet"],
    ]);
  });
});

// The wiki's own check, 2026-12-23: he comes with the second beat, so what the windows do to him was in no sentence.
it("the windows say what they do to Ashworth before he has come through the glass", () => {
  const s = atTheGlass(["bell", "candle"]);
  const screen = observe(noir, s).screen;
  const windows = screen.view === "encounter" ? screen.beats[1]!.steps.find((x) => x.key === "open_the_windows") : undefined;
  expect(windows?.onFill).toBe("When it fills, Alderman Ashworth's Shuts a Window becomes Glass Edge.");
});

// The defect this answers (the players' reading of 2ae7125d2): with everybody beaten and one step left, nothing in the room
// hurt, so a player who put nothing on it stood there for ninety turns.
describe("the house presses", () => {
  it("with everybody beaten and nothing spent, every turn costs 4 more than the last", () => {
    let s = edit(end(noir, atTheGlass(["bell", "candle"]), [1]), (c) => {
      const e = enc(c);
      e.enemies.length = 0;
      for (const st of e.progress.beats[1]!.steps) st.filled = true;
    });
    const house: number[] = [];
    for (let i = 0; i < 3; i++) {
      const now = forecastTurn(encSim({ game: noir, state: s, log: createLog(false) }));
      house.push(now.bySource.find((x) => x.actor === null)?.hits ?? 0);
      s = end(noir, s);
    }
    expect(house).toEqual([8, 12, 16]);
  });
});

describe("his Reflection (rules 61, 139, 193)", () => {
  /** Ashworth's actions from his first: the meter's boxes after each, and whether his Reflection is in the room. */
  function sevenActions(kinds: readonly HouseKind[]): { meter: number; reflection: boolean }[] {
    let s = end(noir, atTheGlass(kinds), [1]);
    const out: { meter: number; reflection: boolean }[] = [];
    for (let i = 0; i < 7; i++) {
      s = end(noir, s);
      const e = enc(s);
      out.push({ meter: e.progress.meter?.filled ?? 0, reflection: e.enemies.some((x) => x.enemy === "ashworths_reflection") });
    }
    return out;
  }

  it("without the chant he stirs it on his 1st and 4th actions, and it steps out on his 7th", () => {
    const seen = sevenActions(["bell", "candle"]);
    expect(seen.map((x) => x.reflection)).toEqual([false, false, false, false, false, false, true]);
    expect(seen.slice(0, 6).map((x) => x.meter)).toEqual([1, 1, 1, 2, 2, 2]);
  });

  it("with the chant the meter never advances, and it never steps out", () => {
    const seen = sevenActions(["candle", "chant"]);
    expect(seen.map((x) => [x.meter, x.reflection])).toEqual(Array(7).fill([0, false]));
  });

  it("is Ashworth's Reflection on Hale's Shadow's numbers: 70 HP, Lunge 16 and 1 Grit, then Stand Over You", () => {
    const r = content.enemies["ashworths_reflection" as never]!;
    expect([r.name, r.role, r.hp, r.pattern.actions.map((a) => [a.name, a.effect])]).toEqual([
      "Ashworth's Reflection", "boss", 70,
      [["Lunge", [{ op: "attack", amount: 16, times: 1 }, { op: "applyStatus", status: "grit", stacks: 1, target: { sel: "self" } }]], ["Stand Over You", [{ op: "applyStatus", status: "exposed", stacks: 3, target: { sel: "player" } }]]],
    ]);
  });
});

describe("Back through the glass (rule 193): the chalk's start", () => {
  const back = (kinds: readonly HouseKind[]) => enc(start(noir, { case: houseId(kinds), deck: LIPS, kit: ["book", ...kinds] })).progress.beats[2]!.steps[0]!;
  it("starts at 2 with the chalk and at 0 without, of 4 of boot or key", () => {
    expect(back(["bell", "chalk"]).placed).toBe(2);
    expect(back(["bell", "candle"]).placed).toBe(0);
    expect(back(["bell", "chalk"]).def.goals).toEqual([{ goal: "symbols", accepts: ["boot", "key"], count: 4 }]);
  });
});

describe("the old boss is gone (task item 1)", () => {
  it("no case is the Long Stair or the Spur; no enemy is Hale's Act 3 kind or his Shadow; no step talks Dot down", () => {
    for (const id of ["the_long_stair", "the_spur"]) expect(content.cases[id as never], id).toBeUndefined();
    for (const id of ["hale", "hales_shadow"]) expect(content.enemies[id as never], id).toBeUndefined();
    const steps = Object.values(content.cases).flatMap((c: CaseDef) => [...caseSteps(c).map((s) => s.key), c.optional?.key]);
    for (const k of ["talk_dot_down", "smash_the_black_lamp", "serve_the_subpoena"]) expect(steps, k).not.toContain(k);
    for (const f of ["dot_willing", "rent_roll_read", "mirror_broken", "hymn_broken", "october_struck", "column_pulled"]) expect(Object.keys(content.flags), f).not.toContain(f);
    expect(Object.values(content.cases).flatMap((c) => c.beats.flatMap((b) => [...(b.people ?? [])]).concat(c.people)).filter((p) => p.figure === "person.dot_league")).toEqual([]);
  });

  it("carries Act 1's chalk into the kit as Act 3 starts: Tuesday's mark, else the mark in the notebook", () => {
    expect(content.acts[2]!.carried).toEqual([
      { when: [{ cond: "flag", flag: "tuesday_taught", set: true }], find: { kind: "chalk", name: "Tuesday's mark" } },
      { when: [{ cond: "flag", flag: "mark_copied", set: true }], find: { kind: "chalk", name: "A mark in the notebook" } },
    ]);
  });
});

function subsets<T>(xs: readonly T[], n: number): T[][] {
  if (n === 0) return [[]];
  return xs.flatMap((x, i) => subsets(xs.slice(i + 1), n - 1).map((rest) => [x, ...rest]));
}
