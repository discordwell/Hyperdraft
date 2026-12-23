// A game with rules of its own, walked through its engine alone (own-walk.ts): a run that ends says so, and each way a
// person can be stopped has its name. The game here is one number against another: `hit` takes one off the foe, `end`
// lets it hit back.

import { describe, expect, it } from "vitest";
import type { E } from "./own-player.ts";
import { walkOwn } from "./own-walk.ts";

type Fight = { readonly you: number; readonly foe: number; readonly left: number };
type State = { readonly act: number; readonly place: { readonly at: "fight"; readonly fight: Fight } };
type Over = { readonly offers?: (f: Fight) => readonly string[]; readonly step?: (f: Fight, key: string) => Fight | null };

const next = (f: Fight, key: string): Fight => (key === "f:hit" ? { ...f, foe: f.foe - 1, left: f.left - 1 } : { ...f, you: f.you - 2, left: 3 });
const offered = (f: Fight): readonly string[] => (f.left > 0 ? ["f:hit", "f:end"] : ["f:end"]);

const toy = ({ offers = offered, step = next }: Over = {}): E =>
  ({
    profiles: { fresh: null },
    newRun: (): State => ({ act: 1, place: { at: "fight", fight: { you: 5, foe: 8, left: 3 } } }),
    observe: (s: State) => s,
    legal: (s: State) => offers(s.place.fight).map((key) => ({ key, action: { key, do: "fight", fight: { kind: key === "f:end" ? "end" : "hit" } } })),
    step: (s: State, key: string) => {
      const fight = step(s.place.fight, key);
      return fight === null ? { ok: false, reason: "not now" } : { ok: true, state: { act: 1, place: { at: "fight", fight } }, log: fight.foe <= 0 ? ["won"] : fight.you <= 0 ? ["lost"] : [] };
    },
    ended: (log: readonly string[]) => log[0] ?? null,
  }) as unknown as E;

const door = { forecast: (f: unknown) => next(f as Fight, "f:end"), value: (f: unknown) => (f as Fight).you - (f as Fight).foe };
const run = { player: "any", difficulty: "regular", seed: 1 } as const;

describe("a game walked by its own rules", () => {
  it("comes to an end, and one that looks ahead by the door to the fight wins it", () => {
    expect(walkOwn(toy(), { door: null }, run)).toMatchObject({ finding: null, act: 1 });
    expect(walkOwn(toy(), { door }, { ...run, player: "ahead" })).toMatchObject({ end: "won", finding: null });
  });

  it("is played by the game's own player too, whose keys the rules must take", () => {
    const pilot = (key: string) => ({ door: null, pilot: () => (s: unknown) => ((s as State).place.fight.left > 0 ? key : "f:end") });
    expect(walkOwn(toy(), pilot("f:hit"), { ...run, player: "pilot" })).toMatchObject({ end: "won", finding: null });
    expect(walkOwn(toy({ step: (f, k) => (k === "f:gone" ? null : next(f, k)) }), pilot("f:gone"), { ...run, player: "pilot" }).finding).toMatchObject({ kind: "refused" });
  });

  it("names what stops a person: nothing offered, an offer refused, a throw, a run with no end", () => {
    const kind = (o: Over, cap?: number) => walkOwn(toy(o), { door: null }, run, cap).finding?.kind;
    expect(kind({ offers: () => [] })).toBe("stuck");
    expect(kind({ step: () => null })).toBe("refused");
    expect(kind({ step: () => { throw new Error("no such foe"); } })).toBe("crash");
    expect(kind({ step: (f) => f }, 50)).toBe("no-end");
  });
});
