// A hand that does not do what is asked of it says why. Somebody new brought a container to a ship, the hand sprang back
// without a word, and they took it for broken (2026-12-23).

import { expect, test } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { book } from "../content/index.ts";
import type { State } from "../fight/types.ts";
import { HABITS } from "../players/captain.ts";
import { fighter } from "../players/fighter.ts";
import { pilot, play } from "../players/run.ts";

type Began = Parameters<typeof book.door.start>[0];

/** Every fight that a few runs came to, as it began. */
function fights(seeds: readonly number[]): Began[] {
  const out: Began[] = [], door = book.door, { start } = door, seen = door as { start: typeof start };
  seen.start = (o) => { out.push(structuredClone(o)); return start(o); };
  try { for (const seed of seeds) play(seed, "hard", pilot({ ...HABITS, day: 9 }, "QUICK", seed), 3); } finally { seen.start = start; }
  return out;
}

test("whatever a hand is brought to and cannot do, it says why", () => {
  const { door } = book, silent = new Set<string>();
  let asked = 0;
  for (const began of fights([1, 2, 3])) {
    const next = fighter("QUICK", began.seed);
    for (let f = door.start(began), i = 0; i < 200 && door.over(f) === null; i++) {
      const s = f as State, may = new Set(door.legal(f).map((l) => l.key.split(":").slice(1, 3).join(":")));
      const all = [...s.foes, ...s.things, ...s.arms].map((q) => q.id).concat(s.wounds.map((_, r) => `w${r}`));
      for (const a of s.arms) for (const to of all) {
        if (to === a.id || a.on === to || a.also.includes(to) || may.has(`${a.id}:${to}`) || may.has(`${a.on}:${to}`)) continue;
        asked++;
        const on = s as unknown as Fight, no = (a.on === null ? null : rules.refuses(on, a.on, to)) ?? rules.refuses(on, a.id, to);
        if (!no?.text) silent.add(`${began.group}, turn ${s.turn}: ${a.id} (${a.card}) holding ${a.on}, brought to ${to}`);
      }
      f = door.step(f, (door.read(f, next(f)) ?? door.read(f, "end")) as NonNullable<ReturnType<typeof door.read>>).state;
    }
  }
  expect(asked).toBeGreaterThan(5000);
  expect([...silent]).toEqual([]);
}, 60_000);
