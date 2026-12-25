// A hand that does not do what is asked of it says why. Somebody new brought a container to a ship, the hand sprang back
// without a word, and they took it for broken (2026-12-23).

import { expect, test } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { step } from "../fight/engine.ts";
import { K } from "./board.ts";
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
