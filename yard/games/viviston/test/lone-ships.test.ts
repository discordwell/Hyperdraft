// The prison ships are met alone, and on Hard holding them is no longer the whole answer, asked for so on 2026-12-24.

import { describe, expect, it } from "vitest";
import { KINDS } from "../content/foes.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { step, start } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { tell } from "../fight/words.ts";
import { type Board, board, end, events, K, press } from "./board.ts";

/** That board, on Hard and on Regular. */
const both = (o: Board): readonly [State, State] => [board({ ...o, hard: true }), board(o)];
const shots = (s: State, id = "f1") => s.foes.find((f) => f.id === id)!.acts.filter((a) => a.t === "shot");
/** How many blows this ship lands as the turn ends. */
const lands = (s: State, id = "f1"): number => events(s, "end").filter((e) => (e as { t: string; by?: string }).t === "aim" && (e as { by?: string }).by === id).length;

describe("the Auditor", () => {
  const held = { hand: ["palm:9", "palm:9", "palm:9", "palm:9", "palm:9"], foes: ["thankYouForWaiting"], blood: 999 } as const,
    /** From its second turn on, for where its blows go is settled as a turn begins. */
    grabs = (s: State, n: number): State => { let x = end(s); for (const a of x.arms.slice(0, n)) x = press(x, `grab:${a.id}:f1`); return x; };

  it("strikes on Hard for each act too many though it is caught, and on Regular not", () => {
    const [hard, regular] = both(held).map((s) => grabs(s, 4)) as [State, State];
    expect([lands(hard), lands(regular)]).toEqual([2, 0]);
  });

  it("does nothing more where she did no more than it lets her", () => {
    expect(lands(grabs(board({ ...held, hard: true }), 2))).toBe(0);
  });
});

describe("the row of the Rank", () => {
  const row = { hand: ["palm", "palm", "palm"], foes: [{ kind: "turretA", hull: 1 }, { kind: "turretB", hull: 9 }] } as const;
  /** The first of them is broken by a hand that squeezes it, and the next one is in a hand as well. */
  const after = (s: State): readonly number[] => { const t = step(K, press(press(s, "grab:a0:f1"), "grab:a1:f2"), "end").state; return t.foes.map((f) => f.hull); };

  it("no more than one of them breaks in a turn on Hard", () => {
    const [hard, regular] = both(row).map(after) as [readonly number[], readonly number[]];
    expect(hard).toEqual([9]);
    expect(regular[0] ?? 0).toBeLessThan(9);
  });

  // What the board foretells is what happens (a promise of the game, 2026-12-25): on Regular the next one can be hurt in the same turn.
  it("in the turn one of them broke, the next one says that nothing hurts it where that is so", () => {
    const [hard, regular] = both({ hand: ["sling", "palm"], crates: 1, foes: [{ kind: "turretA", hull: 1 }, "turretB"], on: { a1: "f2" } }).map((s) => {
      const t = press(press(s, "grab:a0:c0"), "throw:c0:f1") as unknown as Fight, next = t.foes[0]!, then = rules.ends(t);
      return { says: rules.signs(t, next, then).icons.some((q) => q.icon === "limits"), hurt: then.state.foes[0]!.hull < next.hull };
    });
    expect([hard, regular]).toEqual([{ says: true, hurt: false }, { says: false, hurt: true }]);
  });

  it("the next one can be hurt the turn after", () => {
    const s = step(K, press(board({ ...row, hard: true }), "grab:a0:f1"), "end").state;
    expect(step(K, press(s, "grab:a1:f2"), "end").state.foes[0]!.hull).toBeLessThan(9);
  });
});

describe("the Curfew", () => {
  const pull = KINDS["lightsOutAtNine"]!.pull, foes = ["lightsOutAtNine"], palm = `palm:${pull}`;
  const on = (n: number): Readonly<Record<string, string>> => Object.fromEntries(Array.from({ length: n }, (_, i) => [`a${i}`, "f1"]));

  it("strikes on Hard where only the hands it puts to sleep caught it, and not where one more does", () => {
    const at = (n: number): State => board({ hand: [palm, palm, palm], foes, on: on(n), hard: true });
    expect([1, 2, 3].map((n) => [shots(at(n)).some((a) => a.always === true), lands(at(n)) > 0])).toEqual([[true, true], [true, true], [false, false]]);
    expect(lands(board({ hand: [palm], foes, on: on(1) }))).toBe(0);
  });

  it("lets a new hold go too, and that hand is there again the next turn", () => {
    const s = end(board({ hand: [palm, palm, palm], foes, on: on(3), hard: true })), a = (id: string) => s.arms.find((x) => x.id === id);
    expect([a("a0")?.on, a("a1")?.on, a("a2")?.on]).toEqual([null, null, "f1"]);
  });
});

it("one that comes back out of Appeal is as it is on Regular: no pieces, and its plain rule", () => {
  const s = start(K, { hard: true, seed: 3, group: "appeal", act: 3, rank: "boss", foes: ["appeal"], back: [{ kind: "lightsOutAtNine", blood: 0 }, { kind: "thankYouForWaiting", blood: 12 }], deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], places: ["plain", "plain", "plain"], blood: 70, max: 70, containers: 3, lights: 40, city: 0, hits: 1, hulls: 1, begins: [], carry: {} });
  let t = s; for (let i = 0; i < 6 && !["lightsOutAtNine", "thankYouForWaiting"].every((kind) => t.foes.some((f) => f.kind === kind)); i++) t = end({ ...t, blood: 70, wounds: s.wounds });
  for (const kind of ["lightsOutAtNine", "thankYouForWaiting"]) {
    const f = t.foes.find((x) => x.kind === kind)!, alone = board({ hand: [], foes: [kind], hard: true });
    expect(tell(K, t, f.id).words, kind).not.toMatch(/pieces|Caught or not/);
    expect(tell(K, alone, "f1").words, kind).toMatch(/Caught or not.*two pieces/);
  }
});
