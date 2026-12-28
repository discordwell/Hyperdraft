// The prison ships are met alone, and on Hard holding them is no longer the whole answer, asked for so on 2026-12-24.

import { describe, expect, it } from "vitest";
import { KINDS } from "../content/foes.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { step } from "../fight/engine.ts";
import { onHard, type State } from "../fight/types.ts";
import { harderAt } from "../rules/siege.ts";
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
  // Let out by Appeal in the dark it struck twelve times for 68, and two runs of five that were lost there ended by it (found 2026-12-27).
  it("what the dark city and Appeal add is on its first blow only", () => {
    const s = board({ ...held, hard: true, lights: 0 }), f = s.foes[0]!, n = (x: State): readonly (number | undefined)[] => shots(x).map((a) => a.n), plain = n(grabs(board({ ...held, hard: true, lights: 40 }), 4))[0]!;
    expect(n(grabs({ ...s, foes: [{ ...f, memo: { ...f.memo, harder: 50 } }] }, 4))).toEqual([plain + harderAt(0) + 50, plain, plain]);
  });

});

describe("the Old Khan and his sons", () => {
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

});

describe("the Curfew", () => {
  const pull = onHard(KINDS["lightsOutAtNine"]!).pull, foes = ["lightsOutAtNine"], palm = `palm:${pull}`;
  const on = (n: number): Readonly<Record<string, string>> => Object.fromEntries(Array.from({ length: n }, (_, i) => [`a${i}`, "f1"]));

  it("strikes on Hard where only the hands it puts to sleep caught it, and not where one more does", () => {
    const at = (n: number): State => board({ hand: [palm, palm, palm], foes, on: on(n), hard: true });
    expect([1, 2, 3].map((n) => [shots(at(n)).some((a) => a.always === true), lands(at(n)) > 0])).toEqual([[true, true], [true, true], [false, false]]);
    expect(lands(board({ hand: [palm], foes, on: on(1) }))).toBe(0);
  });

});

