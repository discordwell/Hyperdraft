// A hand and what it holds are one to whoever plays, and no word on the board is cut.

import { expect, test, vi } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { door as makeDoor } from "../fight/door.ts";
import type { State } from "../fight/types.ts";
import { BOOK, board } from "./board.ts";

const door = makeDoor(BOOK);




test("a note that stands there has been seen, also by one who goes away in the middle of it: it comes in no later run (asked for so, 2026-12-23)", async () => {
  const kept = new Map<string, string>(); vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
  try {
    vi.resetModules(); const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 1 }] }], crates: 3, turn: 3 }) as unknown as Fight, first = await import("../client/fight/teach.ts"); first.learnt("hand");
    expect(first.line(s, rules, null)?.what).toBe("cover"); first.saw("cover");
    // While it stands it stands on.
    expect(first.line(s, rules, null)?.what).toBe("cover");
    vi.resetModules(); const { line: next } = await import("../client/fight/teach.ts"); expect(next(s, rules, null)?.what).not.toBe("cover");
  } finally { vi.unstubAllGlobals(); }
});

test("after the first act of a run no note comes but of a wound, and of how a great ship is broken that is met there for the first time (asked for so, 2026-12-23)", async () => {
  vi.resetModules(); const { line: says, learnt } = await import("../client/fight/teach.ts"), at = (s: State, act: number) => says(s as unknown as Fight, rules, null, new Map(), false, act)?.what ?? null;
  const wounded = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 1 }] }], crates: 3, wounds: { 2: 13 }, turn: 3 }), last = board({ hand: ["palm"], foes: ["everythingInItsPlace", "station"], battle: true, lights: 9, turn: 1 });
  learnt("hand"); learnt("wound"); expect([1, 2, 3].map((act) => at(wounded, act))).toEqual(["cover", null, null]); expect(at(last, 3)).toBe("ship");
});

// Regression (reported 2026-12-26): two came to the end of act 2, and one stood before a wound of 39, and nothing had told either of them that a hand can lie on it: it was said in act 1 only, and never again once it had stood there.
test("that a hand can lie on a wound is said in every act, once a fight, for as long as no hand has ever lain on one", async () => {
  vi.resetModules(); const { line: says, learnt, saw, saidNow, fightBegins } = await import("../client/fight/teach.ts"), at = (s: State, act = 2) => says(s as unknown as Fight, rules, null, new Map(), false, act)?.what ?? null; learnt("hand");
  const hurt = (turn: number, on = {}): State => board({ hand: ["palm", "palm"], foes: [{ kind: "picket", hull: 90, acts: [{ t: "shot", n: 9, rib: 2 }] }], wounds: { 2: 39 }, turn, on });
  expect([1, 2, 3].map((act) => at(hurt(3), act))).toEqual(["wound", "wound", "wound"]); expect(at(hurt(3, { a0: "f1", a1: "f1" }))).not.toBe("wound");
  saw("wound"); saidNow("wound", 3); expect([at(hurt(3)), at(hurt(4))]).toEqual(["wound", null]);
  fightBegins(); expect(at(hurt(2))).toBe("wound");
  at(hurt(2, { a0: "w2" })); fightBegins(); expect(at(hurt(2))).toBe(null);
});

test("what is hers is counted as it is paid: a wreck in The Shy One twice", () => {
  const s = board({ hand: ["palm", "palm:9"], foes: [{ kind: "picket", hull: 3 }], things: [{ kind: "wreck", of: "boom", in: "a0" }], on: { a1: "f1" }, crates: 2, places: ["shyOne", "plain", "plain", "plain", "plain"], turn: 3 });
  const end = rules.ends(s as unknown as Fight).state, paid = door.result(end as unknown as State), keeps = rules.keeps(end);
  expect(end.over).toBe("won");
  const counted = keeps.reduce((n, id) => n + rules.pays(end, id), 0);
  expect(counted).toBe(paid.containers + paid.wrecks.length);
  expect(paid.wrecks.filter((w) => w.foe === "boom")).toHaveLength(2);
});

