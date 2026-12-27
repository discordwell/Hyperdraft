// A hand that does not do what is asked of it says why. Somebody new brought a container to a ship, the hand sprang back
// without a word, and they took it for broken (2026-12-23).

import { expect, test } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { board, press, K } from "./board.ts";
import { FIGHTS, keysOf, on } from "./boards.ts";

test("whatever a hand is brought to and cannot do, it says why", () => {
  const silent = new Set<string>(); let asked = 0;
  // Each of them, and what comes of it a few acts and a turn later.
  for (const [i, { group, s: first }] of FIGHTS.entries()) for (const s of [first, on(first, i, 2), on(step(K, first, "end").state, i, 2)]) {
    if (s.over !== null) continue; const may = new Set(keysOf(s).map((k) => k.split(":").slice(1, 3).join(":"))), all = [...s.foes, ...s.things, ...s.arms].map((q) => q.id).concat(s.wounds.map((_, r) => `w${r}`)), at = s as unknown as Fight;
    for (const a of s.arms) for (const to of all) {
      if (to === a.id || a.on === to || a.also.includes(to) || may.has(`${a.id}:${to}`) || may.has(`${a.on}:${to}`)) continue;
      asked++; const no = (a.on === null ? null : rules.refuses(at, a.on, to)) ?? rules.refuses(at, a.id, to);
      if (!no?.text) silent.add(`${group}, turn ${s.turn}: ${a.id} (${a.card}) holding ${a.on}, brought to ${to}`);
    }
  }
  expect(asked).toBeGreaterThan(1500); expect([...silent]).toEqual([]);
});

// 2026-12-27: a Shutter Trap that had had its blow was brought to another, and was told "There is nothing to hold here."
test("a part that has done what it does once says so, and one that asks something of a bay or a hand says what", () => {
  const no = (s: State, who: string, to: string): string | undefined => rules.refuses(s as unknown as Fight, who, to)?.text, foes = [{ kind: "picket", hull: 90, acts: [{ t: "shot", n: 6, rib: 1 }] }];
  const trap = (posted: object): State => { const s = board({ hand: ["letterbox:5", "palm"], foes }); return { ...s, arms: s.arms.map((a, i) => (i === 0 ? { ...a, ever: posted } : a)) } as State; };
  expect(no(trap({ posted: 1 }), "a0", "xf1.0")).toBe("Not again in this fight.");
  expect(no(trap({}), "a1", "xf1.0")).toBe("There is nothing to hold here.");
  expect(no(press(board({ hand: ["burningGlass:5"], foes, on: { a0: "f1" }, lights: 20 }), "use:a0:f1"), "a0", "f1")).toBe("Not again in this fight.");
  const told = press(board({ hand: ["bilgePump", "palm", "bilgePump"], foes }), "grab:a1:f1", "grab:a0:a1", "drop:a1");
  expect(no(told, "a2", "a1")).toBe("Not again this turn: that hand has had its order.");
  const gland = board({ hand: ["thickSkin", "palm"], foes, things: [{ kind: "crate", n: 7, in: "a1", rib: 1 }] });
  expect([no(gland, "a0", "r1"), no(gland, "a0", "r2")]).toEqual(["Something stands in front of this bay already.", "No blow comes to this bay."]);
});

// What somebody asks for is seen before it happens, where one would do it (asked for so, 2026-12-27).
test("where somebody aboard is in the way of it, the hand is told who and until when", () => {
  const no = (s: State, who: string, to: string): string | undefined => rules.refuses(s as unknown as Fight, who, to)?.text, foes = [{ kind: "picket", hull: 60, pull: 5 }, { kind: "picket", hull: 60, pull: 99 }];
  expect(no(board({ hand: ["palm"], foes, crates: 1, people: ["breshka"] }), "a0", "c0")).toBe("Breshka lets your hands take nothing but ships on the first turn.");
  const caught = press(board({ hand: ["palm:9"], foes, people: ["moira"] }), "grab:a0:f1"), at = caught as unknown as Fight;
  expect(no(caught, "f1", "f2")).toBe("Moira Finch is still inside it. It can't be thrown before the next turn is over.");
  expect(rules.signs(at, at.foes[0]!, null).icons.map((q) => q.icon)).toContain("noThrow");
});
