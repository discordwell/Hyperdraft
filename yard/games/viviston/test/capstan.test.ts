// The Capstan and its chain: what holding it does, what letting go costs, and what waits at its end.
import { describe, expect, it } from "vitest";
import type { State } from "../fight/types.ts";
import { allowed, ask, board, end, K, press as press_ } from "./board.ts";

const at = (grips: readonly number[], more: Partial<Parameters<typeof board>[0]> = {}): State => board({ hand: grips.map((n) => `palm:${n}`), foes: ["capstan", "chain"], blood: 200, ...more });
const ship = (s: State) => s.foes.find((f) => f.kind === "capstan")!, chain = (s: State) => s.foes.find((f) => f.kind === "chain")!, pull = (s: State): number => ask(s).pullOf(chain(s));
const letGo = (turns: number): State => { let s = at([9, 9]); for (let i = 0; i < turns; i++) s = end(s); return s; };
/** What strikes the bay with the hook as this turn ends. */
const press = (s: State): readonly number[] => ship(s).acts.filter((a) => a.t === "shot" && a.if !== undefined && a.rib === chain(s).memo["rib"]).map((a) => a.n ?? 0);

describe("the Capstan", () => {
  it("can't be grabbed itself, and its chain can", () => {
    const s = at([9]);
    expect([allowed(s, "grab:a0:f1"), allowed(s, "grab:a0:f2")]).toEqual([false, true]);
  });
  // Its line says "What hands squeeze on the chain tears at the Capstan": also what a hand squeezes before the turn ends (2026-12-24).
  it("is torn at by a hand that squeezes at once, as soon as that has the chain", () => {
    const s = at([], { hand: ["greatArm+metal"] }), after = press_(s, "grab:a0:f2");
    expect(ship(after).hull).toBeLessThan(ship(s).hull);
    expect(chain(after).hull).toBe(chain(s).hull);
  });
  it("held, its chain hauls nothing in, all that is squeezed on it tears at the ship, and it pulls harder next turn", () => {
    const s = at([9, 5], { on: { a0: "f2", a1: "f2" } }), least = pull(s), after = end(s);
    expect(chain(after).hull).toBe(chain(s).hull);
    expect(ship(after).hull).toBe(ship(s).hull - 14);
    expect(pull(after)).toBe(least + K.foes.get("chain")!.n["more"]!);
  });
  it("too weak to catch it, hands still tear at the ship, and a length comes in", () => {
    const s = at([3], { on: { a0: "f2" } }), after = end(s); expect(pull(s)).toBeGreaterThan(3);
    expect([ship(after).hull, chain(after).hull]).toEqual([ship(s).hull - 3, chain(s).hull - 1]);
  });
  it("let go, it hauls her in one length and pulls as at first", () => {
    const s = end(at([9, 5], { on: { a0: "f2", a1: "f2" } })), first = pull(at([9]));
    const after = end({ ...s, arms: s.arms.map((a) => ({ ...a, on: null })) });
    expect([chain(after).hull, pull(after)]).toEqual([chain(s).hull - 1, first]);
  });
  it("says from the first turn on how many lengths are left before the press", () => {
    const loads = (s: State) => ship(s).acts.filter((a) => a.t === "load").map((a) => a.in);
    expect(loads(letGo(0))).toContain(4); expect(loads(letGo(2))).toContain(2);
  });
  it("with the last length in, its press shuts on the bay with the hook, and the chain runs out again", () => {
    const s = letGo(4); expect(chain(s).hull).toBe(1); expect(press(s)).toHaveLength(1);
    const was = s.blood, after = end(s); expect(was - after.blood).toBeGreaterThanOrEqual(press(s)[0]!); expect(chain(after).hull).toBe(chain(after).max);
  });
  it("held at the last length, the press does not come", () => {
    const s = letGo(4), held = { ...s, arms: s.arms.map((a, i) => ({ ...a, on: i < 2 ? "f2" : a.on })) };
    expect(s.blood - end(held).blood).toBeLessThan(press(s)[0]!); expect(chain(end(held)).hull).toBe(1);
  });
  it("is won with the ship gone, and the chain goes with it out of our hands", () => {
    const s = at([9, 9], { foes: [{ kind: "capstan", hull: 5 }, "chain"], on: { a0: "f2", a1: "f2" } }), after = end(s);
    expect([after.over, after.foes, after.arms.some((a) => a.on === "f2")]).toEqual(["won", [], false]);
  });
});
